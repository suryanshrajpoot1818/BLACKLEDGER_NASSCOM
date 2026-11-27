"""
BLACKLEDGER — Fraud Analytics Pipeline Service
===============================================
Orchestrates raw data ingestion, cleaning, outlier evaluation, multi-rule detection,
and persistence into the active relational database (Oracle / SQLite).
"""

import os
import pandas as pd
import numpy as np
from typing import Dict, Any, Tuple, Optional

from python.data_cleaning import clean_transaction_data, audit_dataset
from python.outlier_detection import detect_outliers
from python.fraud_detection import evaluate_fraud_rules, FraudEngineConfig
from python.metrics_evaluator import evaluate_fraud_performance
from python.data_quality import generate_data_quality_report
from backend.app.database.connection import db_manager

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))
DATASET_CLEANED_DIR = os.path.join(BASE_DIR, "dataset", "cleaned")
REPORTS_DIR = os.path.join(BASE_DIR, "reports")
os.makedirs(DATASET_CLEANED_DIR, exist_ok=True)
os.makedirs(REPORTS_DIR, exist_ok=True)

class FraudService:
    _instance = None
    
    def __init__(self):
        self.current_dataframe: Optional[pd.DataFrame] = None
        self.current_summary: Dict[str, Any] = {}
        self.data_quality_summary: Dict[str, Any] = {}
        self.current_config = FraudEngineConfig()
        self.active_dataset_name: str = "None Loaded"
        self._load_default_pipeline()

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def _load_default_pipeline(self):
        """
        Loads and processes the default card velocity dataset if available, or generates it.
        """
        raw_velocity_path = os.path.join(BASE_DIR, "dataset", "raw", "card_velocity_transactions.csv")
        if not os.path.exists(raw_velocity_path):
            try:
                from python.generate_benchmark_datasets import generate_card_velocity_dataset, generate_european_benchmark_sample
                generate_card_velocity_dataset()
                generate_european_benchmark_sample()
            except Exception as e:
                print(f"[FraudService] Could not pre-generate datasets: {e}")
                return

        if os.path.exists(raw_velocity_path):
            self.process_raw_dataset(raw_velocity_path, dataset_name="card_velocity_transactions.csv")

    def process_raw_dataset(self, file_path_or_df, dataset_name: str = "Uploaded Dataset", config: Optional[FraudEngineConfig] = None) -> Dict[str, Any]:
        """
        End-to-End Pipeline:
        Raw -> Clean -> Outlier Detection -> Fraud Rule Engine -> DB Ingestion -> Metrics
        """
        if config:
            self.current_config = config

        if isinstance(file_path_or_df, str):
            raw_df = pd.read_csv(file_path_or_df)
        else:
            raw_df = file_path_or_df.copy()

        # 1. Clean & Validate
        cleaned_df, dq_summary = clean_transaction_data(raw_df)
        self.data_quality_summary = dq_summary
        
        # Write data quality report markdown to reports/
        dq_report_path = os.path.join(REPORTS_DIR, "data_quality_report.md")
        generate_data_quality_report(dq_summary, output_path=dq_report_path)

        # 2. Run Multi-Rule Detection & Outliers
        flagged_df, fraud_summary = evaluate_fraud_rules(cleaned_df, config=self.current_config)

        # 3. Save cleaned & flagged CSV for Power BI and persistence
        clean_csv_path = os.path.join(DATASET_CLEANED_DIR, "processed_flagged_transactions.csv")
        flagged_df.to_csv(clean_csv_path, index=False)

        # 4. Ingest into Relational Database (Oracle or SQLite local)
        self._sync_to_database(flagged_df)

        self.current_dataframe = flagged_df
        self.current_summary = fraud_summary
        self.active_dataset_name = dataset_name

        return {
            "status": "SUCCESS",
            "dataset_name": dataset_name,
            "total_records": len(flagged_df),
            "flagged_records": fraud_summary.get("flagged_transactions", 0),
            "data_quality_score": dq_summary.get("data_quality_score", 0.0),
            "fraud_summary": fraud_summary,
            "config": self.current_config.to_dict(),
        }

    def _sync_to_database(self, df: pd.DataFrame):
        """
        Syncs dataframe records into the relational database schema.
        """
        try:
            # Wipe and reload FACT tables for clean idempotent analytics
            db_manager.execute_non_query("DELETE FROM FACT_FRAUD_DETECTION")
            db_manager.execute_non_query("DELETE FROM FACT_TRANSACTIONS")
            
            amount_col = "Amount" if "Amount" in df.columns else ("amount" if "amount" in df.columns else "amount")
            label_col = "Class" if "Class" in df.columns else ("actual_fraud" if "actual_fraud" in df.columns else "actual_fraud")
            
            # Populate DIM_CARD in bulk
            cards = [(c,) for c in df["card_id"].unique()]
            db_manager.execute_batch(
                "INSERT OR IGNORE INTO DIM_CARD (card_id, card_type, card_tier) VALUES (?, 'CREDIT', 'STANDARD')",
                cards
            )

            # Prepare batch lists
            txn_batch = []
            det_batch = []
            for _, row in df.iterrows():
                tx_id = str(row.get("transaction_id", f"TX-{_}"))
                card_id = str(row.get("card_id", "CARD-UNASSIGNED"))
                tx_time = str(row.get("transaction_timestamp", f"2026-11-25 12:00:00"))
                amt = float(row.get(amount_col, 0.0))
                cat = str(row.get("merchant_category", "retail"))
                act_fraud = int(row.get(label_col, -1))
                out_flag = int(row.get("outlier_flag", 0))
                frd_flag = int(row.get("fraud_flag", 0))
                
                txn_batch.append((tx_id, card_id, tx_time, amt, cat, act_fraud, out_flag, frd_flag))
                det_batch.append((
                    tx_id,
                    int(row.get("high_amount_flag", 0)),
                    int(row.get("velocity_flag", 0)),
                    int(row.get("rapid_high_value_flag", 0)),
                    out_flag,
                    float(row.get("outlier_score", 0.0)),
                    str(row.get("fraud_reason", "No rules triggered"))
                ))

            # Batch insert
            db_manager.execute_batch(
                """
                INSERT INTO FACT_TRANSACTIONS 
                (transaction_id, card_id, transaction_time, amount, merchant_category, actual_fraud, outlier_flag, fraud_flag)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                txn_batch
            )
            db_manager.execute_batch(
                """
                INSERT INTO FACT_FRAUD_DETECTION
                (transaction_id, high_amount_flag, velocity_flag, rapid_high_value_flag, outlier_flag, outlier_score, fraud_reason)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                det_batch
            )
            print(f"[FraudService] Successfully synced {len(df)} transactions to relational schema.")
        except Exception as e:
            print(f"[FraudService] Error syncing to DB: {e}")

    def get_summary_kpis(self) -> Dict[str, Any]:
        """
        Calculates all 8 KPI card values strictly from the loaded dataset.
        """
        if self.current_dataframe is None or len(self.current_dataframe) == 0:
            return {
                "total_transactions": 0,
                "actual_fraud_count": 0,
                "flagged_transactions": 0,
                "legitimate_count": 0,
                "fraud_rate_pct": 0.0,
                "flag_rate_pct": 0.0,
                "precision": 0.0,
                "recall": 0.0,
                "f1_score": 0.0,
                "total_gross_amount": 0.0,
                "total_outliers": 0,
                "rule1_high_amount_triggers": 0,
                "rule2_velocity_triggers": 0,
                "rule3_rapid_high_triggers": 0,
            }

        df = self.current_dataframe
        total = len(df)
        label_col = "Class" if "Class" in df.columns else ("actual_fraud" if "actual_fraud" in df.columns else "actual_fraud")
        amount_col = "Amount" if "Amount" in df.columns else ("amount" if "amount" in df.columns else "amount")
        
        actual_fraud = int((df[label_col] == 1).sum()) if label_col in df.columns else 0
        legit = int((df[label_col] == 0).sum()) if label_col in df.columns else 0
        flagged = int((df["fraud_flag"] == 1).sum())
        
        # Evaluation metrics
        perf = evaluate_fraud_performance(df)
        comb = perf.get("combined_model", {})
        
        return {
            "total_transactions": total,
            "actual_fraud_count": actual_fraud,
            "flagged_transactions": flagged,
            "legitimate_count": legit,
            "fraud_rate_pct": round((actual_fraud / max(total, 1)) * 100, 2),
            "flag_rate_pct": round((flagged / max(total, 1)) * 100, 2),
            "precision": comb.get("precision", 0.0),
            "recall": comb.get("recall", 0.0),
            "f1_score": comb.get("f1_score", 0.0),
            "total_gross_amount": round(float(df[amount_col].sum()), 2),
            "total_outliers": int(df["outlier_flag"].sum()),
            "rule1_high_amount_triggers": int(df["high_amount_flag"].sum()),
            "rule2_velocity_triggers": int(df["velocity_flag"].sum()),
            "rule3_rapid_high_triggers": int(df["rapid_high_value_flag"].sum()),
        }

    def get_performance_report(self) -> Dict[str, Any]:
        if self.current_dataframe is None:
            return {"has_labels": False, "error": "No dataset loaded"}
        return evaluate_fraud_performance(self.current_dataframe)

fraud_service = FraudService.get_instance()

"""
BLACKLEDGER — Analytical Patterns & Intelligence Service
========================================================
Computes rich analytical distributions, trends, and rule breakdowns
directly from the active dataset.
"""

import pandas as pd
import numpy as np
from typing import Dict, Any, List, Optional
from backend.app.services.fraud_service import fraud_service
from backend.app.schemas.analytics import HourlyDistribution, AmountBucketDistribution, FraudPatternsResponse

class AnalyticsService:
    _instance = None

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def _get_active_df(self) -> Optional_DF:
        return fraud_service.current_dataframe

    def get_fraud_patterns(self) -> Dict[str, Any]:
        df = self._get_active_df()
        if df is None or len(df) == 0:
            return {
                "hourly_distribution": [],
                "amount_distribution": [],
                "rule_breakdown": {
                    "high_amount": 0,
                    "velocity": 0,
                    "rapid_high_value": 0,
                    "outlier": 0,
                    "multi_rule": 0,
                },
                "daily_trend": [],
            }

        amount_col = "Amount" if "Amount" in df.columns else ("amount" if "amount" in df.columns else "amount")
        label_col = "Class" if "Class" in df.columns else ("actual_fraud" if "actual_fraud" in df.columns else "actual_fraud")

        # 1. Hourly distribution (0 to 23)
        hourly_records = []
        hour_col = "transaction_hour" if "transaction_hour" in df.columns else None
        if hour_col:
            for h in range(24):
                h_df = df[df[hour_col] == h]
                tot = len(h_df)
                act_f = int((h_df[label_col] == 1).sum()) if label_col in h_df.columns else 0
                flg_f = int((h_df["fraud_flag"] == 1).sum())
                rate = round((act_f / max(tot, 1)) * 100, 2)
                hourly_records.append({
                    "hour": h,
                    "hour_label": f"{h:02d}:00",
                    "total_transactions": tot,
                    "actual_fraud": act_f,
                    "flagged_fraud": flg_f,
                    "fraud_rate_pct": rate
                })

        # 2. Amount Buckets
        bins = [0, 50, 250, 1000, 2500, float('inf')]
        labels = [
            "1. Micro (< $50)",
            "2. Standard ($50 - $250)",
            "3. Elevated ($250 - $1000)",
            "4. High ($1000 - $2500)",
            "5. Critical Outlier (>= $2500)"
        ]
        df_bucketed = df.copy()
        df_bucketed["amount_bucket"] = pd.cut(df_bucketed[amount_col], bins=bins, labels=labels, right=False)
        
        amount_records = []
        for lbl in labels:
            b_df = df_bucketed[df_bucketed["amount_bucket"] == lbl]
            tot = len(b_df)
            act_f = int((b_df[label_col] == 1).sum()) if label_col in b_df.columns else 0
            flg_f = int((b_df["fraud_flag"] == 1).sum()) if "fraud_flag" in b_df.columns else 0
            avg_a = round(float(b_df[amount_col].mean()), 2) if tot > 0 else 0.0
            amount_records.append({
                "bucket": lbl,
                "total_count": tot,
                "fraud_count": act_f,
                "flagged_count": flg_f,
                "avg_amount": avg_a,
                "fraud_pct": round((act_f / max(tot, 1)) * 100, 2)
            })

        # 3. Rule Breakdown
        rule_breakdown = {
            "high_amount": int(df["high_amount_flag"].sum()) if "high_amount_flag" in df.columns else 0,
            "velocity": int(df["velocity_flag"].sum()) if "velocity_flag" in df.columns else 0,
            "rapid_high_value": int(df["rapid_high_value_flag"].sum()) if "rapid_high_value_flag" in df.columns else 0,
            "outlier": int(df["outlier_flag"].sum()) if "outlier_flag" in df.columns else 0,
            "multi_rule": int(((df["high_amount_flag"] + df["velocity_flag"] + df["rapid_high_value_flag"]) > 1).sum()) if "high_amount_flag" in df.columns else 0,
        }

        # 4. Daily Trend
        daily_trend = []
        if "transaction_date" in df.columns:
            daily_grouped = df.groupby("transaction_date").agg(
                total_tx=("transaction_id", "count"),
                fraud_tx=(label_col, lambda s: int((s == 1).sum())),
                flagged_tx=("fraud_flag", lambda s: int((s == 1).sum())),
                gross_amt=(amount_col, "sum")
            ).reset_index()
            for _, r in daily_grouped.iterrows():
                daily_trend.append({
                    "date": r["transaction_date"],
                    "total_transactions": int(r["total_tx"]),
                    "actual_fraud": int(r["fraud_tx"]),
                    "flagged_fraud": int(r["flagged_tx"]),
                    "gross_amount": round(float(r["gross_amt"]), 2)
                })

        return {
            "hourly_distribution": hourly_records,
            "amount_distribution": amount_records,
            "rule_breakdown": rule_breakdown,
            "daily_trend": daily_trend
        }

    def get_velocity_insights(self) -> Dict[str, Any]:
        """
        Extracts card velocity intelligence and high burst actors
        """
        df = self._get_active_df()
        if df is None or len(df) == 0 or "card_id" not in df.columns:
            return {"high_velocity_cards": [], "max_velocity_detected": 0}

        # Cards with velocity flags or highest rolling_tx_count_2m
        v_col = "rolling_tx_count_2m" if "rolling_tx_count_2m" in df.columns else None
        
        top_cards = []
        if v_col:
            grouped = df.groupby("card_id").agg(
                max_rolling_count=(v_col, "max"),
                total_tx=("transaction_id", "count"),
                flagged_count=("fraud_flag", "sum"),
                total_spend=("amount" if "amount" in df.columns else "Amount", "sum")
            ).reset_index()
            
            high_v = grouped.sort_values(by=["max_rolling_count", "flagged_count"], ascending=False).head(10)
            for _, r in high_v.iterrows():
                top_cards.append({
                    "card_id": r["card_id"],
                    "max_rolling_count_2min": int(r["max_rolling_count"]),
                    "total_card_txns": int(r["total_tx"]),
                    "flagged_count": int(r["flagged_count"]),
                    "total_spend": round(float(r["total_spend"]), 2)
                })

        max_v = int(df[v_col].max()) if v_col and len(df) > 0 else 0
        return {
            "high_velocity_cards": top_cards,
            "max_velocity_detected": max_v,
            "velocity_rule_threshold": fraud_service.current_config.velocity_count,
            "velocity_window_seconds": fraud_service.current_config.velocity_window_seconds
        }

Optional_DF = Optional[pd.DataFrame]
analytics_service = AnalyticsService.get_instance()

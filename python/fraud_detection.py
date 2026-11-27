"""
BLACKLEDGER — Multi-Rule Fraud Detection Engine
===============================================
Module: python/fraud_detection.py

Implements 3 independent, configurable detection rules + IQR outlier integration:

RULE 1 — HIGH TRANSACTION AMOUNT:
  Flags single transactions that exceed a fixed absolute threshold or a high statistical percentile.
  Configurable:
    - high_amount_threshold (e.g., $2,500.00)
    - percentile_threshold (e.g., 99.5th percentile)

RULE 2 — TRANSACTION VELOCITY:
  Detects card velocity bursts where the same card is charged >= N times within a rolling window of W seconds.
  Configurable:
    - velocity_threshold_count (e.g., 5 transactions)
    - velocity_window_seconds (e.g., 120 seconds / 2 minutes)

RULE 3 — RAPID HIGH-VALUE TRANSACTIONS:
  Detects clustering of high-value charges (amount >= min_high_value) occurring >= M times within W2 seconds.
  Configurable:
    - rapid_high_count (e.g., 3 qualifying transactions)
    - rapid_high_window_seconds (e.g., 300 seconds / 5 minutes)
    - rapid_high_min_amount (e.g., $1,000.00)

OUTPUT FIELDS:
- high_amount_flag (0 or 1)
- velocity_flag (0 or 1)
- rapid_high_value_flag (0 or 1)
- outlier_flag (0 or 1)
- fraud_flag (0 or 1, logical OR of rules)
- fraud_reason (detailed semicolon-delimited explanation of all triggered rules)
"""

import pandas as pd
import numpy as np
from datetime import timedelta
from typing import Dict, Any, Tuple
from python.outlier_detection import detect_outliers

class FraudEngineConfig:
    def __init__(
        self,
        high_amount_threshold: float = 2500.00,
        high_amount_percentile: float = 99.5,
        velocity_count: int = 5,
        velocity_window_seconds: int = 120,
        rapid_high_count: int = 3,
        rapid_high_window_seconds: int = 300,
        rapid_high_min_amount: float = 1000.00,
        iqr_multiplier: float = 1.5,
    ):
        self.high_amount_threshold = high_amount_threshold
        self.high_amount_percentile = high_amount_percentile
        self.velocity_count = velocity_count
        self.velocity_window_seconds = velocity_window_seconds
        self.rapid_high_count = rapid_high_count
        self.rapid_high_window_seconds = rapid_high_window_seconds
        self.rapid_high_min_amount = rapid_high_min_amount
        self.iqr_multiplier = iqr_multiplier

    def to_dict(self) -> Dict[str, Any]:
        return {
            "high_amount_threshold": self.high_amount_threshold,
            "high_amount_percentile": self.high_amount_percentile,
            "velocity_count": self.velocity_count,
            "velocity_window_seconds": self.velocity_window_seconds,
            "rapid_high_count": self.rapid_high_count,
            "rapid_high_window_seconds": self.rapid_high_window_seconds,
            "rapid_high_min_amount": self.rapid_high_min_amount,
            "iqr_multiplier": self.iqr_multiplier,
        }

def evaluate_fraud_rules(df: pd.DataFrame, config: FraudEngineConfig = None) -> Tuple[pd.DataFrame, Dict[str, Any]]:
    """
    Executes the fraud detection pipeline on the provided DataFrame.
    """
    if config is None:
        config = FraudEngineConfig()
        
    df_eval = df.reset_index(drop=True)
    amount_col = "Amount" if "Amount" in df_eval.columns else ("amount" if "amount" in df_eval.columns else "amount")
    
    # 1. Step 1: IQR Outlier Detection
    df_eval, outlier_summary = detect_outliers(df_eval, multiplier=config.iqr_multiplier)
    
    # 2. Rule 1: High Transaction Amount
    # Compute threshold as min(absolute_threshold, percentile_threshold)
    pct_val = float(np.percentile(df_eval[amount_col], config.high_amount_percentile)) if len(df_eval) > 0 else config.high_amount_threshold
    effective_high_threshold = min(config.high_amount_threshold, pct_val)
    
    is_high_amount = df_eval[amount_col] >= effective_high_threshold
    df_eval["high_amount_flag"] = is_high_amount.astype(int)
    
    # 3. Rule 2 & Rule 3: Velocity & Rapid High-Value (Rolling time-window evaluation)
    # Check if we have card identifiers and timestamps
    has_card = "card_id" in df_eval.columns and (df_eval["card_id"] != "CARD-UNASSIGNED").any()
    has_timestamp = "transaction_timestamp" in df_eval.columns or "parsed_timestamp" in df_eval.columns or "Time" in df_eval.columns
    
    df_eval["velocity_flag"] = 0
    df_eval["rapid_high_value_flag"] = 0
    df_eval["rolling_tx_count_2m"] = 1
    df_eval["rolling_high_count_5m"] = 0
    
    if has_card and has_timestamp:
        # Prepare timestamp column as datetime or seconds
        if "transaction_timestamp" in df_eval.columns:
            ts_series = pd.to_datetime(df_eval["transaction_timestamp"])
            time_in_seconds = (ts_series - pd.Timestamp("1970-01-01")).dt.total_seconds().values
        elif "Time" in df_eval.columns:
            time_in_seconds = pd.to_numeric(df_eval["Time"]).values
        else:
            time_in_seconds = np.arange(len(df_eval))
            
        df_eval["_ts_sec"] = time_in_seconds
        
        # Group by card_id to evaluate rolling time windows
        cards = df_eval["card_id"].values
        amounts = df_eval[amount_col].values
        n = len(df_eval)
        
        vel_flags = np.zeros(n, dtype=int)
        rapid_high_flags = np.zeros(n, dtype=int)
        vel_counts = np.ones(n, dtype=int)
        rapid_counts = np.zeros(n, dtype=int)
        
        # Build dictionary of card -> list of (row_idx, timestamp_sec, amount)
        card_records = {}
        for idx in range(n):
            cid = cards[idx]
            if cid == "CARD-UNASSIGNED":
                continue
            if cid not in card_records:
                card_records[cid] = []
            card_records[cid].append((idx, time_in_seconds[idx], amounts[idx]))
            
        for cid, entries in card_records.items():
            # Sort entries by timestamp_sec
            entries.sort(key=lambda x: x[1])
            m = len(entries)
            # Two-pointer sliding window for each entry
            for i in range(m):
                curr_idx, curr_t, curr_amt = entries[i]
                
                # Rule 2: Count transactions within [curr_t - velocity_window_seconds, curr_t]
                v_count = 0
                for j in range(i, -1, -1):
                    prev_idx, prev_t, prev_amt = entries[j]
                    if curr_t - prev_t <= config.velocity_window_seconds:
                        v_count += 1
                    else:
                        break
                        
                vel_counts[curr_idx] = v_count
                if v_count >= config.velocity_count:
                    vel_flags[curr_idx] = 1
                    
                # Rule 3: Count high value transactions within [curr_t - rapid_high_window_seconds, curr_t]
                # qualifying if amount >= rapid_high_min_amount
                rh_count = 0
                if curr_amt >= config.rapid_high_min_amount:
                    for j in range(i, -1, -1):
                        prev_idx, prev_t, prev_amt = entries[j]
                        if curr_t - prev_t <= config.rapid_high_window_seconds:
                            if prev_amt >= config.rapid_high_min_amount:
                                rh_count += 1
                        else:
                            break
                            
                rapid_counts[curr_idx] = rh_count
                if rh_count >= config.rapid_high_count:
                    rapid_high_flags[curr_idx] = 1

        df_eval["velocity_flag"] = vel_flags
        df_eval["rapid_high_value_flag"] = rapid_high_flags
        df_eval["rolling_tx_count_2m"] = vel_counts
        df_eval["rolling_high_count_5m"] = rapid_counts
        df_eval = df_eval.drop(columns=["_ts_sec"])
        
    # 4. Final fraud flag & detailed fraud reason assembly
    # Logical OR across active detection rules
    # Note: Outlier alone is considered a suspicious indicator, but if accompanied by high amount or velocity, or if severe, contributes to flag
    df_eval["fraud_flag"] = (
        (df_eval["high_amount_flag"] == 1) | 
        (df_eval["velocity_flag"] == 1) | 
        (df_eval["rapid_high_value_flag"] == 1)
    ).astype(int)
    
    # Assemble comprehensive explanation
    reasons = []
    for h_flag, v_flag, rh_flag, o_flag, amt, v_cnt, rh_cnt in zip(
        df_eval["high_amount_flag"],
        df_eval["velocity_flag"],
        df_eval["rapid_high_value_flag"],
        df_eval["outlier_flag"],
        df_eval[amount_col],
        df_eval["rolling_tx_count_2m"],
        df_eval["rolling_high_count_5m"],
    ):
        triggers = []
        if h_flag == 1:
            triggers.append(f"Rule 1 [High Amount]: ${amt:.2f} >= threshold ${effective_high_threshold:.2f}")
        if v_flag == 1:
            triggers.append(f"Rule 2 [Velocity Burst]: {v_cnt} transactions in <={config.velocity_window_seconds}s (limit {config.velocity_count})")
        if rh_flag == 1:
            triggers.append(f"Rule 3 [Rapid High-Value]: {rh_cnt} high-value charges in <={config.rapid_high_window_seconds}s (limit {config.rapid_high_count})")
        if o_flag == 1:
            triggers.append("Statistical Outlier [IQR Range Exceeded]")
            
        if triggers:
            reasons.append("; ".join(triggers))
        else:
            reasons.append("Legitimate Transaction (No Rules Triggered)")
            
    df_eval["fraud_reason"] = reasons
    
    # Step 5: Summary metrics
    total_tx = len(df_eval)
    flagged_tx = int(df_eval["fraud_flag"].sum())
    r1_tx = int(df_eval["high_amount_flag"].sum())
    r2_tx = int(df_eval["velocity_flag"].sum())
    r3_tx = int(df_eval["rapid_high_value_flag"].sum())
    outlier_tx = int(df_eval["outlier_flag"].sum())
    
    summary = {
        "config": config.to_dict(),
        "effective_high_threshold": effective_high_threshold,
        "total_transactions": total_tx,
        "flagged_transactions": flagged_tx,
        "flag_rate_pct": round((flagged_tx / max(total_tx, 1)) * 100, 2),
        "rule1_high_amount_count": r1_tx,
        "rule2_velocity_count": r2_tx,
        "rule3_rapid_high_value_count": r3_tx,
        "outlier_count": outlier_tx,
        "multi_rule_count": int(((df_eval["high_amount_flag"] + df_eval["velocity_flag"] + df_eval["rapid_high_value_flag"]) > 1).sum()),
    }
    
    return df_eval, summary

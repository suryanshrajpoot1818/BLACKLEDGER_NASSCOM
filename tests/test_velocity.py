"""
Unit Tests for Transaction Velocity Edge Cases
"""

import pytest
import pandas as pd
from datetime import datetime, timedelta
from python.fraud_detection import evaluate_fraud_rules, FraudEngineConfig

def test_midnight_crossover_velocity():
    """
    Transactions spanning 23:59:30 to 00:00:50 must be counted accurately within the 120s window!
    """
    config = FraudEngineConfig(velocity_count=5, velocity_window_seconds=120)
    timestamps = [
        "2026-11-25 23:59:10",
        "2026-11-25 23:59:30",
        "2026-11-25 23:59:50",
        "2026-11-26 00:00:10",
        "2026-11-26 00:00:30",
    ]
    rows = []
    for i, ts in enumerate(timestamps):
        rows.append({
            "transaction_id": f"TX-MID-{i}",
            "card_id": "CARD-MIDNIGHT",
            "amount": 50.0 + i,
            "actual_fraud": 1,
            "transaction_timestamp": ts
        })
    df = pd.DataFrame(rows)
    df_eval, summary = evaluate_fraud_rules(df, config=config)
    # The 5th transaction spans midnight but within 80 seconds total -> MUST FLAG
    assert df_eval.loc[df_eval["transaction_id"] == "TX-MID-4", "velocity_flag"].values[0] == 1

def test_identical_timestamp_transactions():
    """
    Multiple transactions at the exact same second (parallel POS card cloning attack)
    """
    config = FraudEngineConfig(velocity_count=2, velocity_window_seconds=120)
    same_time = "2026-11-25 15:30:00"
    rows = [
        {"transaction_id": "TX-SIM-1", "card_id": "CARD-CLONE", "amount": 80.0, "actual_fraud": 1, "transaction_timestamp": same_time},
        {"transaction_id": "TX-SIM-2", "card_id": "CARD-CLONE", "amount": 80.0, "actual_fraud": 1, "transaction_timestamp": same_time},
    ]
    df = pd.DataFrame(rows)
    df_eval, summary = evaluate_fraud_rules(df, config=config)
    assert df_eval.loc[df_eval["transaction_id"] == "TX-SIM-2", "velocity_flag"].values[0] == 1

def test_transactions_outside_velocity_window_not_flagged():
    """
    Transactions separated by 10 minutes should NOT trigger a 2-minute velocity flag.
    """
    config = FraudEngineConfig(velocity_count=3, velocity_window_seconds=120)
    rows = [
        {"transaction_id": "TX-S1", "card_id": "CARD-SLOW", "amount": 50.0, "actual_fraud": 0, "transaction_timestamp": "2026-11-25 10:00:00"},
        {"transaction_id": "TX-S2", "card_id": "CARD-SLOW", "amount": 50.0, "actual_fraud": 0, "transaction_timestamp": "2026-11-25 10:15:00"},
        {"transaction_id": "TX-S3", "card_id": "CARD-SLOW", "amount": 50.0, "actual_fraud": 0, "transaction_timestamp": "2026-11-25 10:30:00"},
    ]
    df = pd.DataFrame(rows)
    df_eval, summary = evaluate_fraud_rules(df, config=config)
    assert df_eval["velocity_flag"].sum() == 0

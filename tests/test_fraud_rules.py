"""
Unit Tests for Multi-Rule Fraud Detection Engine
"""

import pytest
import pandas as pd
from datetime import datetime, timedelta
from python.fraud_detection import evaluate_fraud_rules, FraudEngineConfig
from python.outlier_detection import detect_outliers, compute_iqr_bounds

def test_iqr_outlier_detection():
    amounts = pd.Series([10.0, 15.0, 20.0, 25.0, 30.0, 35.0, 5000.0])
    bounds = compute_iqr_bounds(amounts, multiplier=1.5)
    assert bounds["upper_bound"] < 5000.0
    
    df = pd.DataFrame({"amount": amounts})
    df_out, summary = detect_outliers(df, multiplier=1.5)
    assert df_out["outlier_flag"].sum() >= 1
    assert df_out.loc[df_out["amount"] == 5000.0, "outlier_flag"].values[0] == 1

def test_rule1_high_amount():
    config = FraudEngineConfig(high_amount_threshold=2000.0)
    df = pd.DataFrame({
        "transaction_id": ["TX-1", "TX-2"],
        "card_id": ["CARD-A", "CARD-B"],
        "amount": [500.0, 3500.0],
        "actual_fraud": [0, 1],
        "transaction_timestamp": ["2026-11-25 10:00:00", "2026-11-25 10:01:00"]
    })
    df_eval, summary = evaluate_fraud_rules(df, config=config)
    assert df_eval.loc[df_eval["transaction_id"] == "TX-1", "high_amount_flag"].values[0] == 0
    assert df_eval.loc[df_eval["transaction_id"] == "TX-2", "high_amount_flag"].values[0] == 1
    assert df_eval.loc[df_eval["transaction_id"] == "TX-2", "fraud_flag"].values[0] == 1

def test_rule2_velocity_burst():
    # 5 transactions within 90 seconds on the same card
    config = FraudEngineConfig(velocity_count=5, velocity_window_seconds=120)
    base = datetime(2026, 11, 25, 12, 0, 0)
    rows = []
    for i in range(5):
        t = base + timedelta(seconds=i * 15)
        rows.append({
            "transaction_id": f"TX-{i}",
            "card_id": "CARD-BURST",
            "amount": 45.00,
            "actual_fraud": 1,
            "transaction_timestamp": t.strftime("%Y-%m-%d %H:%M:%S")
        })
    df = pd.DataFrame(rows)
    df_eval, summary = evaluate_fraud_rules(df, config=config)
    # The 5th transaction must trigger the velocity flag
    assert df_eval.loc[df_eval["transaction_id"] == "TX-4", "velocity_flag"].values[0] == 1
    assert df_eval.loc[df_eval["transaction_id"] == "TX-4", "fraud_flag"].values[0] == 1
    assert "Rule 2" in df_eval.loc[df_eval["transaction_id"] == "TX-4", "fraud_reason"].values[0]

def test_rule3_rapid_high_value():
    # 3 transactions of >= $1,000 within 4 minutes on the same card
    config = FraudEngineConfig(rapid_high_count=3, rapid_high_window_seconds=300, rapid_high_min_amount=1000.0)
    base = datetime(2026, 11, 25, 14, 0, 0)
    rows = [
        {"transaction_id": "TX-H1", "card_id": "CARD-RH", "amount": 1200.0, "actual_fraud": 1, "transaction_timestamp": (base + timedelta(seconds=30)).strftime("%Y-%m-%d %H:%M:%S")},
        {"transaction_id": "TX-H2", "card_id": "CARD-RH", "amount": 1500.0, "actual_fraud": 1, "transaction_timestamp": (base + timedelta(seconds=90)).strftime("%Y-%m-%d %H:%M:%S")},
        {"transaction_id": "TX-H3", "card_id": "CARD-RH", "amount": 2200.0, "actual_fraud": 1, "transaction_timestamp": (base + timedelta(seconds=180)).strftime("%Y-%m-%d %H:%M:%S")},
    ]
    df = pd.DataFrame(rows)
    df_eval, summary = evaluate_fraud_rules(df, config=config)
    assert df_eval.loc[df_eval["transaction_id"] == "TX-H3", "rapid_high_value_flag"].values[0] == 1
    assert df_eval.loc[df_eval["transaction_id"] == "TX-H3", "fraud_flag"].values[0] == 1

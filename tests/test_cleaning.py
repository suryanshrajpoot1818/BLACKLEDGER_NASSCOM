"""
Unit Tests for Data Cleaning & Validation Pipeline
"""

import pytest
import pandas as pd
import numpy as np
from python.data_cleaning import clean_transaction_data, audit_dataset

def test_audit_dataset_metrics():
    df = pd.DataFrame({
        "transaction_id": ["TX-1", "TX-2", "TX-3", "TX-3"],
        "Amount": [100.0, -50.0, 0.0, None],
        "Class": [0, 1, 0, 99],
        "Time": [100, 200, 300, 400]
    })
    audit = audit_dataset(df)
    assert audit["total_records"] == 4
    assert audit["duplicate_transaction_ids"] == 1
    assert audit["negative_amounts"] == 1
    assert audit["zero_amounts"] == 1
    assert audit["invalid_labels"] == 1

def test_clean_transaction_removes_negative_amounts():
    df = pd.DataFrame({
        "transaction_id": ["TX-1", "TX-2", "TX-3"],
        "card_id": ["CARD-1", "CARD-1", "CARD-2"],
        "amount": [150.00, -25.00, 75.50],
        "actual_fraud": [0, 0, 1],
        "transaction_timestamp": ["2026-11-25 10:00:00", "2026-11-25 10:05:00", "2026-11-25 10:10:00"]
    })
    clean_df, summary = clean_transaction_data(df)
    assert len(clean_df) == 2
    assert -25.00 not in clean_df["amount"].values
    assert summary["rejected_count"] == 1
    assert summary["data_quality_score"] > 80.0

def test_preserves_legitimate_repeat_purchases():
    """
    CRITICAL POLICY: Never automatically remove legitimate repeat purchases merely
    because their amounts or timestamps match!
    """
    df = pd.DataFrame({
        "transaction_id": ["TX-A", "TX-B"],
        "card_id": ["CARD-001", "CARD-001"],
        "amount": [19.99, 19.99],
        "actual_fraud": [0, 0],
        "transaction_timestamp": ["2026-11-25 12:00:00", "2026-11-25 12:00:15"]
    })
    clean_df, summary = clean_transaction_data(df)
    assert len(clean_df) == 2
    assert summary["rejected_count"] == 0

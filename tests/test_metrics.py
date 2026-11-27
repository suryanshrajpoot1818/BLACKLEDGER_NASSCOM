"""
Unit Tests for Fraud Evaluation Metrics & Confusion Matrix
"""

import pytest
import numpy as np
import pandas as pd
from python.metrics_evaluator import calculate_single_metric_set, evaluate_fraud_performance

def test_confusion_matrix_and_metrics():
    # 2 TP, 1 FP, 1 FN, 6 TN (Total = 10)
    y_true = np.array([1, 1, 1, 0, 0, 0, 0, 0, 0, 0])
    y_pred = np.array([1, 1, 0, 1, 0, 0, 0, 0, 0, 0])
    
    metrics = calculate_single_metric_set(y_true, y_pred)
    assert metrics["tp"] == 2
    assert metrics["fp"] == 1
    assert metrics["fn"] == 1
    assert metrics["tn"] == 6
    assert metrics["precision"] == round(2 / (2 + 1), 4) # 0.6667
    assert metrics["recall"] == round(2 / (2 + 1), 4)    # 0.6667
    assert metrics["false_positive_rate"] == round(1 / (1 + 6), 4) # 0.1429

def test_zero_division_safety():
    """
    When no positives are predicted, precision denominator is 0. Must return 0.0 without crashing.
    """
    y_true = np.array([0, 0, 0])
    y_pred = np.array([0, 0, 0])
    metrics = calculate_single_metric_set(y_true, y_pred)
    assert metrics["precision"] == 0.0
    assert metrics["recall"] == 0.0
    assert metrics["f1_score"] == 0.0

def test_evaluate_fraud_performance_quarantines_unlabeled():
    df = pd.DataFrame({
        "transaction_id": ["TX-1", "TX-2", "TX-3", "TX-4"],
        "actual_fraud": [1, 0, -1, -1], # 2 labelled, 2 unlabelled
        "fraud_flag": [1, 0, 1, 0],
        "high_amount_flag": [1, 0, 0, 0],
        "velocity_flag": [0, 0, 0, 0],
        "rapid_high_value_flag": [0, 0, 0, 0],
        "outlier_flag": [1, 0, 1, 0]
    })
    perf = evaluate_fraud_performance(df)
    assert perf["has_labels"] is True
    assert perf["labeled_records_evaluated"] == 2
    assert perf["label_coverage_pct"] == 50.0
    assert perf["combined_model"]["tp"] == 1
    assert perf["combined_model"]["tn"] == 1
    assert perf["combined_model"]["precision"] == 1.0
    assert perf["combined_model"]["recall"] == 1.0

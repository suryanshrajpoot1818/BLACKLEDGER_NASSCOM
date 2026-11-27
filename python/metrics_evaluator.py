"""
BLACKLEDGER — Fraud Performance Evaluation Module
==================================================
Module: python/metrics_evaluator.py

Calculates rigorous classification metrics for highly imbalanced fraud datasets:
- True Positives (TP): Flagged as fraud AND Actual fraud
- False Positives (FP): Flagged as fraud BUT Actual legitimate
- True Negatives (TN): Not flagged AND Actual legitimate
- False Negatives (FN): Not flagged BUT Actual fraud
- Precision: TP / (TP + FP)
- Recall (Sensitivity / Detection Rate): TP / (TP + FN)
- False Positive Rate (FPR): FP / (FP + TN)
- F1-Score: 2 * (Precision * Recall) / (Precision + Recall)
- Specificity: TN / (TN + FP)
- Balanced Accuracy: (Sensitivity + Specificity) / 2

CRITICAL AUDIT RULES:
1. Handles zero denominators safely (returns 0.0 or 1.0 based on context).
2. Filters out transactions with unknown labels (-1) from supervised evaluation.
3. Evaluates Rule 1, Rule 2, Rule 3 individually AND the combined Fraud Flag.
"""

import pandas as pd
import numpy as np
from typing import Dict, Any

def calculate_single_metric_set(y_true: np.ndarray, y_pred: np.ndarray) -> Dict[str, Any]:
    """
    Computes confusion matrix and derived rates for two binary arrays.
    """
    tp = int(np.sum((y_true == 1) & (y_pred == 1)))
    fp = int(np.sum((y_true == 0) & (y_pred == 1)))
    tn = int(np.sum((y_true == 0) & (y_pred == 0)))
    fn = int(np.sum((y_true == 1) & (y_pred == 0)))
    
    total = tp + fp + tn + fn
    actual_positives = tp + fn
    actual_negatives = tn + fp
    predicted_positives = tp + fp
    
    precision = float(tp / predicted_positives) if predicted_positives > 0 else 0.0
    recall = float(tp / actual_positives) if actual_positives > 0 else 0.0
    fpr = float(fp / actual_negatives) if actual_negatives > 0 else 0.0
    specificity = float(tn / actual_negatives) if actual_negatives > 0 else 0.0
    
    f1 = float(2 * (precision * recall) / (precision + recall)) if (precision + recall) > 0 else 0.0
    balanced_acc = float((recall + specificity) / 2) if (actual_positives > 0 and actual_negatives > 0) else 0.0
    accuracy = float((tp + tn) / total) if total > 0 else 0.0
    
    return {
        "tp": tp,
        "fp": fp,
        "tn": tn,
        "fn": fn,
        "precision": round(precision, 4),
        "recall": round(recall, 4),
        "f1_score": round(f1, 4),
        "false_positive_rate": round(fpr, 4),
        "specificity": round(specificity, 4),
        "accuracy": round(accuracy, 4),
        "balanced_accuracy": round(balanced_acc, 4),
        "actual_fraud_count": actual_positives,
        "actual_legit_count": actual_negatives,
        "flagged_count": predicted_positives,
        "sample_size": total,
    }

def evaluate_fraud_performance(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Computes performance evaluation across all individual rules and the combined ensemble.
    """
    label_col = "Class" if "Class" in df.columns else ("actual_fraud" if "actual_fraud" in df.columns else None)
    
    if not label_col:
        return {
            "error": "No ground truth label column found ('Class' or 'actual_fraud')",
            "has_labels": False
        }
        
    # Exclude records with unknown labels (-1)
    eval_df = df[df[label_col].isin([0, 1])].copy()
    
    if len(eval_df) == 0:
        return {
            "error": "No transactions have valid ground truth labels for evaluation",
            "has_labels": False
        }
        
    y_true = eval_df[label_col].values.astype(int)
    
    # Combined Fraud Flag
    y_pred_combined = eval_df["fraud_flag"].values.astype(int) if "fraud_flag" in eval_df.columns else np.zeros_like(y_true)
    combined_metrics = calculate_single_metric_set(y_true, y_pred_combined)
    
    # Rule 1
    y_pred_r1 = eval_df["high_amount_flag"].values.astype(int) if "high_amount_flag" in eval_df.columns else np.zeros_like(y_true)
    r1_metrics = calculate_single_metric_set(y_true, y_pred_r1)
    
    # Rule 2
    y_pred_r2 = eval_df["velocity_flag"].values.astype(int) if "velocity_flag" in eval_df.columns else np.zeros_like(y_true)
    r2_metrics = calculate_single_metric_set(y_true, y_pred_r2)
    
    # Rule 3
    y_pred_r3 = eval_df["rapid_high_value_flag"].values.astype(int) if "rapid_high_value_flag" in eval_df.columns else np.zeros_like(y_true)
    r3_metrics = calculate_single_metric_set(y_true, y_pred_r3)
    
    # Outlier Flag alone
    y_pred_outlier = eval_df["outlier_flag"].values.astype(int) if "outlier_flag" in eval_df.columns else np.zeros_like(y_true)
    outlier_metrics = calculate_single_metric_set(y_true, y_pred_outlier)
    
    label_coverage_pct = round((len(eval_df) / max(len(df), 1)) * 100, 2)
    
    return {
        "has_labels": True,
        "total_dataset_records": len(df),
        "labeled_records_evaluated": len(eval_df),
        "label_coverage_pct": label_coverage_pct,
        "combined_model": combined_metrics,
        "rule_comparison": {
            "rule1_high_amount": r1_metrics,
            "rule2_velocity": r2_metrics,
            "rule3_rapid_high_value": r3_metrics,
            "outlier_alone": outlier_metrics,
            "combined": combined_metrics,
        },
        "confusion_matrix": {
            "tp": combined_metrics["tp"],
            "fp": combined_metrics["fp"],
            "tn": combined_metrics["tn"],
            "fn": combined_metrics["fn"],
        }
    }

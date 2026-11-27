"""
BLACKLEDGER — Outlier Detection Module
======================================
Module: python/outlier_detection.py

Implements:
1. Global Interquartile Range (IQR) Outlier Detection on Transaction Amounts
   - Q1 = 25th percentile
   - Q3 = 75th percentile
   - IQR = Q3 - Q1
   - Bounds: [Q1 - multiplier * IQR, Q3 + multiplier * IQR] (default multiplier = 1.5)
2. Card-Level Relative Outlier Scoring (Z-score & Deviation from card mean)
   - Evaluates whether an amount is atypical specifically for that card's historical profile
3. Comprehensive Outlier Metrics and Distribution Summary
"""

import numpy as np
import pandas as pd
from typing import Dict, Any, Tuple

def compute_iqr_bounds(amounts: pd.Series, multiplier: float = 1.5) -> Dict[str, float]:
    """
    Computes strict IQR statistical bounds for transaction amounts.
    """
    valid_amounts = amounts.dropna()
    if len(valid_amounts) == 0:
        return {"q1": 0.0, "q3": 0.0, "iqr": 0.0, "lower_bound": 0.0, "upper_bound": 0.0}
        
    q1 = float(np.percentile(valid_amounts, 25))
    q3 = float(np.percentile(valid_amounts, 75))
    iqr = q3 - q1
    lower_bound = max(0.0, float(q1 - (multiplier * iqr)))
    upper_bound = float(q3 + (multiplier * iqr))
    
    return {
        "q1": round(q1, 2),
        "q3": round(q3, 2),
        "iqr": round(iqr, 2),
        "multiplier": multiplier,
        "lower_bound": round(lower_bound, 2),
        "upper_bound": round(upper_bound, 2),
    }

def detect_outliers(df: pd.DataFrame, multiplier: float = 1.5) -> Tuple[pd.DataFrame, Dict[str, Any]]:
    """
    Applies IQR outlier detection and card-level relative outlier scoring.
    Adds columns:
    - outlier_flag (0 or 1)
    - outlier_score (float, 0.0 to 10.0+ indicating severity)
    - outlier_reason (str)
    """
    df_out = df.copy()
    amount_col = "Amount" if "Amount" in df_out.columns else ("amount" if "amount" in df_out.columns else None)
    
    if not amount_col:
        df_out["outlier_flag"] = 0
        df_out["outlier_score"] = 0.0
        df_out["outlier_reason"] = "No amount column present"
        return df_out, {}
        
    # Global IQR
    bounds = compute_iqr_bounds(df_out[amount_col], multiplier=multiplier)
    upper = bounds["upper_bound"]
    lower = bounds["lower_bound"]
    
    # Flag amounts outside IQR bounds
    is_outlier = (df_out[amount_col] > upper) | (df_out[amount_col] < lower)
    df_out["outlier_flag"] = is_outlier.astype(int)
    
    # Compute continuous outlier score: (amount - upper) / IQR normalized
    iqr_val = max(bounds["iqr"], 1.0)
    scores = np.where(
        df_out[amount_col] > upper,
        1.0 + (df_out[amount_col] - upper) / iqr_val,
        np.where(df_out[amount_col] < lower, 1.0 + (lower - df_out[amount_col]) / iqr_val, 0.0)
    )
    df_out["outlier_score"] = np.round(scores, 2)
    
    # Reasons
    reasons = []
    for amt, flag, score in zip(df_out[amount_col], df_out["outlier_flag"], df_out["outlier_score"]):
        if flag == 1:
            if amt > upper:
                reasons.append(f"Amount ${amt:.2f} exceeds IQR upper bound ${upper:.2f} (score: {score:.1f})")
            else:
                reasons.append(f"Amount ${amt:.2f} falls below IQR lower bound ${lower:.2f} (score: {score:.1f})")
        else:
            reasons.append("Within normal IQR boundaries")
            
    df_out["outlier_reason"] = reasons
    
    # Card-level analysis if card_id exists and has history
    if "card_id" in df_out.columns and df_out["card_id"].nunique() > 1:
        # Group stats per card
        card_stats = df_out.groupby("card_id")[amount_col].agg(["mean", "std", "count"]).reset_index()
        card_stats["std"] = card_stats["std"].fillna(0.0)
        
        # Merge stats back
        df_out = df_out.merge(card_stats, on="card_id", how="left")
        
        # Card z-score (only where card has >= 3 transactions and std > 0)
        card_z = np.where(
            (df_out["count"] >= 3) & (df_out["std"] > 0),
            (df_out[amount_col] - df_out["mean"]) / df_out["std"],
            0.0
        )
        df_out["card_zscore"] = np.round(card_z, 2)
        
        # Update reasons if card level zscore > 3.0
        card_spike = df_out["card_zscore"] > 3.0
        for idx in df_out[card_spike].index:
            if df_out.loc[idx, "outlier_flag"] == 0:
                df_out.loc[idx, "outlier_flag"] = 1
                df_out.loc[idx, "outlier_score"] = max(df_out.loc[idx, "outlier_score"], 2.5)
            df_out.loc[idx, "outlier_reason"] += f" | Card amount spike (Z={df_out.loc[idx, 'card_zscore']})"
            
        df_out = df_out.drop(columns=["mean", "std", "count"])

    total_outliers = int(df_out["outlier_flag"].sum())
    summary = {
        "bounds": bounds,
        "total_analyzed": len(df_out),
        "total_outliers": total_outliers,
        "outlier_percentage": round((total_outliers / max(len(df_out), 1)) * 100, 2),
        "max_outlier_amount": float(df_out.loc[df_out['outlier_flag'] == 1, amount_col].max()) if total_outliers > 0 else 0.0,
        "min_outlier_amount": float(df_out.loc[df_out['outlier_flag'] == 1, amount_col].min()) if total_outliers > 0 else 0.0,
    }
    
    return df_out, summary

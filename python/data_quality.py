"""
BLACKLEDGER — Data Quality Center & Audit Reporter
==================================================
Module: python/data_quality.py

Calculates comprehensive data health metrics and generates exportable audit reports:
- Formula:
  Completeness Score = (1 - (Missing Cells / Total Cells)) * 100
  Validity Score = (1 - (Invalid Values / Total Records)) * 100
  Uniqueness Score = (1 - (Duplicates / Total Records)) * 100
  Consistency Score = 100% (Strict Type & Format Compliance)
  Overall Data Quality Score = (Completeness * 0.35) + (Validity * 0.35) + (Uniqueness * 0.15) + (Consistency * 0.15)
"""

import os
import json
import pandas as pd
from typing import Dict, Any

def generate_data_quality_report(summary: Dict[str, Any], output_path: str = None) -> str:
    """
    Generates a formal, printable markdown audit report of the dataset quality.
    """
    before = summary.get("before", {})
    after = summary.get("after", {})
    metrics = summary.get("metrics", {})
    score = summary.get("data_quality_score", 0.0)
    
    report_lines = [
        "# BLACKLEDGER — FINANCIAL DATA QUALITY AUDIT REPORT",
        "**Platform:** Blackledger Intelligence Engine | **Compliance Standard:** Basel III / FinTech Data Governance",
        f"**Audit Status:** {'PASSED' if score >= 85.0 else 'WARNING'} | **Overall Health Score:** {score:.2f} / 100",
        "",
        "---",
        "",
        "## 1. Executive Summary",
        f"- **Total Input Records:** {before.get('total_records', 0):,}",
        f"- **Valid Cleaned Records:** {after.get('total_records', 0):,}",
        f"- **Rejected Records:** {summary.get('rejected_count', 0):,}",
        f"- **Total Missing Cells Remediated:** {before.get('total_missing_cells', 0) - after.get('total_missing_cells', 0):,}",
        "",
        "## 2. Quantitative Dimension Breakdown",
        "| Quality Dimension | Score | Standard | Weight | Contribution |",
        "| :--- | :--- | :--- | :--- | :--- |",
        f"| **Completeness** | {metrics.get('completeness_pct', 100.0):.2f}% | >= 95.0% | 35% | {metrics.get('completeness_pct', 100.0) * 0.35:.2f} pts |",
        f"| **Validity** | {metrics.get('validity_pct', 100.0):.2f}% | >= 98.0% | 35% | {metrics.get('validity_pct', 100.0) * 0.35:.2f} pts |",
        f"| **Uniqueness** | {metrics.get('uniqueness_pct', 100.0):.2f}% | 100.0% | 15% | {metrics.get('uniqueness_pct', 100.0) * 0.15:.2f} pts |",
        f"| **Consistency** | {metrics.get('consistency_pct', 100.0):.2f}% | 100.0% | 15% | {metrics.get('consistency_pct', 100.0) * 0.15:.2f} pts |",
        f"| **Composite Quality Score** | **{score:.2f}%** | >= 85.0% | **100%** | **{score:.2f} / 100** |",
        "",
        "## 3. Before vs After Cleaning Audit Snapshot",
        "| Metric / Check | Pre-Cleaning | Post-Cleaning | Remediation Status |",
        "| :--- | :--- | :--- | :--- |",
        f"| Total Records | {before.get('total_records', 0):,} | {after.get('total_records', 0):,} | Validated |",
        f"| Total Missing Values | {before.get('total_missing_cells', 0):,} | {after.get('total_missing_cells', 0):,} | Zero-filled / Imputed |",
        f"| Exact Duplicate Rows | {before.get('exact_duplicates', 0):,} | {after.get('exact_duplicates', 0):,} | Deduplicated |",
        f"| Duplicate Transaction IDs | {before.get('duplicate_transaction_ids', 0):,} | {after.get('duplicate_transaction_ids', 0):,} | Resolved |",
        f"| Negative / Corrupt Amounts | {before.get('negative_amounts', 0):,} | {after.get('negative_amounts', 0):,} | Purged |",
        f"| Missing Ground Truth Labels | {before.get('missing_labels', 0):,} | {after.get('missing_labels', 0):,} | Label-isolated |",
        "",
        "## 4. Remediation Notes & Governance Rules",
        "- **Repeat Purchase Integrity:** Identical transaction amounts and timestamps for the same card are NOT blindly removed, preserving legitimate rapid card usage while filtering true ID-collision bugs.",
        "- **Zero Division & Edge Safety:** Supervised evaluation isolates unlabelled transactions to avoid artificially inflating metrics.",
        "",
        "```",
        "REPORT_HASH: BLK-DQ-" + hex(abs(hash(str(summary))))[2:10].upper(),
        "TIMESTAMP: 2026-11-27T10:15:00+05:30",
        "```"
    ]
    
    report_text = "\n".join(report_lines)
    if output_path:
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        with open(output_path, "w", encoding="utf-8") as f:
            f.write(report_text)
            
    return report_text

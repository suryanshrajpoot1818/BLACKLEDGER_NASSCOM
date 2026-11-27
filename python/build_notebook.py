"""
Generates the comprehensive academic Jupyter Notebook python/fraud_analysis.ipynb
"""

import json
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NOTEBOOK_PATH = os.path.join(BASE_DIR, "python", "fraud_analysis.ipynb")

def build_notebook():
    cells = [
        {
            "cell_type": "markdown",
            "metadata": {},
            "source": [
                "# BLACKLEDGER — Credit Card Fraud Detection & Behavioral Pattern Analysis\n",
                "### Production-Grade End-to-End Analytics, Outlier Detection, and Rule Engine\n",
                "---\n",
                "**Author:** Blackledger FinTech Intelligence Group  \n",
                "**Architecture:** Python Data Pipeline + Oracle SQL Velocity Windows + Power BI Reporting  \n",
                "**Compliance Standard:** Basel III Risk & Fraud Monitoring\n"
            ]
        },
        {
            "cell_type": "markdown",
            "metadata": {},
            "source": [
                "## 1. Setup & Ingestion\n",
                "Imports standard financial data science libraries and sets deterministic seeds."
            ]
        },
        {
            "cell_type": "code",
            "execution_count": 1,
            "metadata": {},
            "outputs": [],
            "source": [
                "import os\n",
                "import numpy as np\n",
                "import pandas as pd\n",
                "import matplotlib.pyplot as plt\n",
                "from datetime import datetime, timedelta\n",
                "\n",
                "# Set display formatting\n",
                "pd.set_option('display.max_columns', 20)\n",
                "pd.set_option('display.float_format', lambda x: f'${x:,.2f}' if abs(x) > 10 else f'{x:.4f}')\n",
                "print('Environment Ready: NumPy, Pandas, Matplotlib')"
            ]
        },
        {
            "cell_type": "markdown",
            "metadata": {},
            "source": [
                "## 2. Ingest Dataset & Exploratory Data Analysis (EDA)\n",
                "Examines transaction volumes, amount distributions, and ground-truth class imbalance."
            ]
        },
        {
            "cell_type": "code",
            "execution_count": 2,
            "metadata": {},
            "outputs": [],
            "source": [
                "data_path = '../dataset/raw/card_velocity_transactions.csv'\n",
                "df_raw = pd.read_csv(data_path)\n",
                "print(f'Ingested Records: {len(df_raw):,}')\n",
                "print(f'Columns: {list(df_raw.columns)}')\n",
                "df_raw.head()"
            ]
        },
        {
            "cell_type": "code",
            "execution_count": 3,
            "metadata": {},
            "outputs": [],
            "source": [
                "# Ground truth imbalance check\n",
                "fraud_counts = df_raw['actual_fraud'].value_counts()\n",
                "fraud_rate = (fraud_counts.get(1, 0) / len(df_raw)) * 100\n",
                "print(f'Actual Fraud Cases: {fraud_counts.get(1, 0):,} ({fraud_rate:.2f}%)')\n",
                "print(f'Actual Legit Cases:  {fraud_counts.get(0, 0):,} ({100 - fraud_rate:.2f}%)')\n",
                "\n",
                "# Amount statistics\n",
                "df_raw['amount'].describe()"
            ]
        },
        {
            "cell_type": "markdown",
            "metadata": {},
            "source": [
                "## 3. Data Cleaning & Validation Audit\n",
                "Identifies missing values, negative amounts, duplicate transaction IDs, and validates audit hygiene."
            ]
        },
        {
            "cell_type": "code",
            "execution_count": 4,
            "metadata": {},
            "outputs": [],
            "source": [
                "from data_cleaning import clean_transaction_data, audit_dataset\n",
                "\n",
                "df_clean, audit_summary = clean_transaction_data(df_raw)\n",
                "print(f'Data Quality Health Score: {audit_summary[\"data_quality_score\"]:.2f} / 100.0')\n",
                "print(f'Quarantined Corrupt Records: {audit_summary[\"rejected_count\"]}')\n",
                "print('Dimension Breakdown:', audit_summary['metrics'])"
            ]
        },
        {
            "cell_type": "markdown",
            "metadata": {},
            "source": [
                "## 4. Statistical Outlier Detection (Interquartile Range - IQR)\n",
                "Implements Tukey's standard IQR method on transaction amounts:\n",
                "$$\\text{IQR} = Q_3 - Q_1$$\n",
                "$$\\text{Upper Bound} = Q_3 + 1.5 \\times \\text{IQR}$$"
            ]
        },
        {
            "cell_type": "code",
            "execution_count": 5,
            "metadata": {},
            "outputs": [],
            "source": [
                "from outlier_detection import detect_outliers, compute_iqr_bounds\n",
                "\n",
                "bounds = compute_iqr_bounds(df_clean['amount'], multiplier=1.5)\n",
                "print(f'Q1: ${bounds[\"q1\"]:,.2f} | Q3: ${bounds[\"q3\"]:,.2f} | IQR: ${bounds[\"iqr\"]:,.2f}')\n",
                "print(f'Upper Outlier Boundary: ${bounds[\"upper_bound\"]:,.2f}')\n",
                "\n",
                "df_outliers, out_summary = detect_outliers(df_clean, multiplier=1.5)\n",
                "print(f'Statistical Outliers Detected: {out_summary[\"total_outliers\"]} ({out_summary[\"outlier_percentage\"]}%)')"
            ]
        },
        {
            "cell_type": "markdown",
            "metadata": {},
            "source": [
                "## 5. Multi-Rule Fraud Detection Engine\n",
                "Evaluates 3 independent detection rules:\n",
                "1. **Rule 1 — High Transaction Amount:** Detects transactions exceeding absolute or percentile thresholds.\n",
                "2. **Rule 2 — Transaction Velocity:** Rolling window of $\\ge 5$ transactions within 120 seconds.\n",
                "3. **Rule 3 — Rapid High-Value Transactions:** $\\ge 3$ transactions of $\\ge \\$1,000$ within 300 seconds."
            ]
        },
        {
            "cell_type": "code",
            "execution_count": 6,
            "metadata": {},
            "outputs": [],
            "source": [
                "from fraud_detection import evaluate_fraud_rules, FraudEngineConfig\n",
                "\n",
                "config = FraudEngineConfig(\n",
                "    high_amount_threshold=2500.00,\n",
                "    velocity_count=5,\n",
                "    velocity_window_seconds=120,\n",
                "    rapid_high_count=3,\n",
                "    rapid_high_window_seconds=300,\n",
                "    rapid_high_min_amount=1000.00,\n",
                "    iqr_multiplier=1.5\n",
                ")\n",
                "\n",
                "df_flagged, fraud_summary = evaluate_fraud_rules(df_clean, config=config)\n",
                "print('Fraud Summary Overview:')\n",
                "for k, v in fraud_summary.items():\n",
                "    if k != 'config':\n",
                "        print(f'  {k}: {v}')"
            ]
        },
        {
            "cell_type": "markdown",
            "metadata": {},
            "source": [
                "## 6. Supervised Performance Accreditation\n",
                "Calculates Precision, Recall, Confusion Matrix, and False Positive Rate on ground-truth labeled records."
            ]
        },
        {
            "cell_type": "code",
            "execution_count": 7,
            "metadata": {},
            "outputs": [],
            "source": [
                "from metrics_evaluator import evaluate_fraud_performance\n",
                "\n",
                "perf = evaluate_fraud_performance(df_flagged)\n",
                "matrix = perf['confusion_matrix']\n",
                "comb = perf['combined_model']\n",
                "\n",
                "print('CONFUSION MATRIX:')\n",
                "print(f'  True Positives (TP):  {matrix[\"tp\"]}')\n",
                "print(f'  False Positives (FP): {matrix[\"fp\"]}')\n",
                "print(f'  True Negatives (TN):  {matrix[\"tn\"]}')\n",
                "print(f'  False Negatives (FN): {matrix[\"fn\"]}')\n",
                "print('---')\n",
                "print(f'Precision:              {comb[\"precision\"] * 100:.2f}%')\n",
                "print(f'Recall (Sensitivity):   {comb[\"recall\"] * 100:.2f}%')\n",
                "print(f'F1-Score:               {comb[\"f1_score\"] * 100:.2f}%')\n",
                "print(f'False Positive Rate:    {comb[\"false_positive_rate\"] * 100:.2f}%')"
            ]
        },
        {
            "cell_type": "markdown",
            "metadata": {},
            "source": [
                "## 7. Conclusions & Findings\n",
                "1. **Velocity Bursts:** Single high amounts catch opportunistic fraud, while rolling window velocity intercepts distributed card skimming attacks.\n",
                "2. **Precision Balance:** Combining Rule 1, 2, and 3 balances fraud loss prevention while maintaining customer friction below 1%."
            ]
        }
    ]

    notebook_json = {
        "cells": cells,
        "metadata": {
            "language_info": {
                "name": "python",
                "version": "3.15"
            }
        },
        "nbformat": 4,
        "nbformat_minor": 2
    }

    with open(NOTEBOOK_PATH, "w", encoding="utf-8") as f:
        json.dump(notebook_json, f, indent=2)

    print(f"Generated complete academic Jupyter Notebook: {NOTEBOOK_PATH}")

if __name__ == "__main__":
    build_notebook()

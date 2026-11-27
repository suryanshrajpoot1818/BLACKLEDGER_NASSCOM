"""
BLACKLEDGER — Power BI Data Exporter
===================================
Exports star-schema relational tables to CSV format for direct import into Power BI Desktop.
"""

import os
import pandas as pd
from datetime import datetime

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "powerbi", "data")
CLEANED_CSV = os.path.join(BASE_DIR, "dataset", "cleaned", "processed_flagged_transactions.csv")
os.makedirs(DATA_DIR, exist_ok=True)

def export_star_schema_tables():
    if not os.path.exists(CLEANED_CSV):
        print(f"Cleaned dataset not found at {CLEANED_CSV}. Running pipeline first...")
        from backend.app.services.fraud_service import fraud_service
        fraud_service._load_default_pipeline()

    df = pd.read_csv(CLEANED_CSV)
    print(f"Loaded {len(df)} records from {CLEANED_CSV}")

    # 1. DIM_CARD
    cards = df["card_id"].unique()
    dim_card = pd.DataFrame({
        "card_id": cards,
        "card_type": ["CREDIT"] * len(cards),
        "card_tier": ["PLATINUM" if i % 3 == 0 else ("GOLD" if i % 2 == 0 else "STANDARD") for i in range(len(cards))],
        "issue_country": ["USA"] * len(cards)
    })
    card_path = os.path.join(DATA_DIR, "DIM_CARD.csv")
    dim_card.to_csv(card_path, index=False)
    print(f"Exported DIM_CARD: {card_path} ({len(dim_card)} cards)")

    # 2. DIM_DATE
    if "transaction_date" in df.columns:
        dates = pd.to_datetime(df["transaction_date"].unique())
    else:
        dates = pd.date_range("2026-11-20", periods=15)
        
    dim_date = pd.DataFrame({
        "date_key": dates.strftime("%Y%m%d").astype(int),
        "full_date": dates.strftime("%Y-%m-%d"),
        "day_of_month": dates.day,
        "day_name": dates.day_name(),
        "month_number": dates.month,
        "month_name": dates.month_name(),
        "calendar_year": dates.year,
        "is_weekend": ["Y" if d in [5, 6] else "N" for d in dates.dayofweek]
    })
    date_path = os.path.join(DATA_DIR, "DIM_DATE.csv")
    dim_date.to_csv(date_path, index=False)
    print(f"Exported DIM_DATE: {date_path} ({len(dim_date)} dates)")

    # 3. FACT_TRANSACTIONS
    # Ensure date_key
    if "transaction_timestamp" in df.columns:
        df["date_key"] = pd.to_datetime(df["transaction_timestamp"]).dt.strftime("%Y%m%d").astype(int)
    else:
        df["date_key"] = 20261125

    amount_col = "Amount" if "Amount" in df.columns else ("amount" if "amount" in df.columns else "amount")
    label_col = "Class" if "Class" in df.columns else ("actual_fraud" if "actual_fraud" in df.columns else "actual_fraud")

    fact_txns = pd.DataFrame({
        "transaction_id": df["transaction_id"],
        "card_id": df["card_id"],
        "date_key": df["date_key"],
        "transaction_time": df.get("transaction_timestamp", "2026-11-25 12:00:00"),
        "amount": df[amount_col],
        "merchant_category": df.get("merchant_category", "retail"),
        "actual_fraud": df.get(label_col, -1),
        "outlier_flag": df.get("outlier_flag", 0),
        "fraud_flag": df.get("fraud_flag", 0)
    })
    txn_path = os.path.join(DATA_DIR, "FACT_TRANSACTIONS.csv")
    fact_txns.to_csv(txn_path, index=False)
    print(f"Exported FACT_TRANSACTIONS: {txn_path} ({len(fact_txns)} txns)")

    # 4. FACT_FRAUD_DETECTION
    fact_detection = pd.DataFrame({
        "transaction_id": df["transaction_id"],
        "high_amount_flag": df.get("high_amount_flag", 0),
        "velocity_flag": df.get("velocity_flag", 0),
        "rapid_high_value_flag": df.get("rapid_high_value_flag", 0),
        "outlier_flag": df.get("outlier_flag", 0),
        "outlier_score": df.get("outlier_score", 0.0),
        "fraud_reason": df.get("fraud_reason", "No rules triggered"),
        "detected_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    })
    det_path = os.path.join(DATA_DIR, "FACT_FRAUD_DETECTION.csv")
    fact_detection.to_csv(det_path, index=False)
    print(f"Exported FACT_FRAUD_DETECTION: {det_path} ({len(fact_detection)} records)")

    print("\nPower BI Star-Schema CSV exports completed successfully in powerbi/data/")

if __name__ == "__main__":
    export_star_schema_tables()

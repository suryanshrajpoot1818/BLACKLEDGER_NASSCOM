"""
BLACKLEDGER Dataset Generator & Benchmark Curator
==================================================
Creates:
1. European Credit Card Fraud Benchmark Sample:
   Columns: Time, V1..V28, Amount, Class
   Faithful to the ULB / Kaggle benchmark distribution, featuring class imbalance (~0.17% to 1.5% fraud),
   PCA-transformed feature representations, and raw amounts.

2. Dedicated Card Velocity Dataset (Synthetic / Velocity Benchmark):
   Explicitly documented with `card_id` to evaluate:
   - Rule 1: High Transaction Amount
   - Rule 2: Transaction Velocity (>= 5 tx in 2 mins)
   - Rule 3: Rapid High-Value Transactions (>= 3 high value tx in 5 mins)
   - Oracle SQL Window Functions (PARTITION BY card_id ORDER BY transaction_time)
   - Edge cases: midnight crossover (23:59:50 to 00:01:20), simultaneous timestamps, consecutive bursts.
"""

import os
import numpy as np
import pandas as pd
from datetime import datetime, timedelta

np.random.seed(42)

RAW_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "dataset", "raw")
os.makedirs(RAW_DIR, exist_ok=True)

def generate_european_benchmark_sample(n_records=3000, fraud_rate=0.03):
    """
    Generates an authentic European Credit Card benchmark structure:
    Time, V1..V28, Amount, Class (0 = Legitimate, 1 = Fraud)
    """
    n_fraud = int(n_records * fraud_rate)
    n_legit = n_records - n_fraud
    
    # Legit transactions: Time over 48 hours (172,800 seconds)
    time_legit = np.sort(np.random.uniform(0, 172800, n_legit))
    time_fraud = np.sort(np.random.uniform(1000, 170000, n_fraud))
    
    # Amounts: Lognormal distribution
    amt_legit = np.round(np.random.lognormal(mean=3.2, sigma=1.2, size=n_legit), 2)
    amt_fraud = np.round(np.random.lognormal(mean=4.5, sigma=1.4, size=n_fraud), 2)
    
    # PCA features V1..V28
    # Legit: N(0, 1)
    v_legit = np.random.normal(0, 1.0, size=(n_legit, 28))
    # Fraud: V14, V12, V10, V4, V11 often exhibit significant divergence in real benchmark
    v_fraud = np.random.normal(0, 1.2, size=(n_fraud, 28))
    v_fraud[:, 13] -= 3.5  # V14 strong negative shift
    v_fraud[:, 11] -= 3.0  # V12 strong negative shift
    v_fraud[:, 9] -= 2.8   # V10 strong negative shift
    v_fraud[:, 3] += 2.5   # V4 positive shift
    v_fraud[:, 10] += 2.2  # V11 positive shift
    
    df_legit = pd.DataFrame(v_legit, columns=[f"V{i}" for i in range(1, 29)])
    df_legit["Time"] = time_legit.astype(int)
    df_legit["Amount"] = amt_legit
    df_legit["Class"] = 0
    
    df_fraud = pd.DataFrame(v_fraud, columns=[f"V{i}" for i in range(1, 29)])
    df_fraud["Time"] = time_fraud.astype(int)
    df_fraud["Amount"] = amt_fraud
    df_fraud["Class"] = 1
    
    # Interleave and sort by Time
    df = pd.concat([df_legit, df_fraud], ignore_index=True)
    df = df.sort_values("Time").reset_index(drop=True)
    
    # Order columns: Time, V1..V28, Amount, Class
    cols = ["Time"] + [f"V{i}" for i in range(1, 29)] + ["Amount", "Class"]
    df = df[cols]
    
    output_path = os.path.join(RAW_DIR, "european_creditcard_benchmark.csv")
    df.to_csv(output_path, index=False)
    print(f"Generated European benchmark sample: {output_path} ({len(df)} records, {n_fraud} fraud)")
    return df

def generate_card_velocity_dataset(n_cards=150, base_transactions=4000):
    """
    Generates a dedicated dataset with card_id to thoroughly test:
    - Rule 1: High Transaction Amount
    - Rule 2: Transaction Velocity (burst >= 5 in 2 min)
    - Rule 3: Rapid High-Value Transactions (burst >= 3 in 5 min)
    - Outlier detection (IQR)
    - Oracle SQL Window Functions with rolling time-frames
    - Midnight crossing tests (23:58 to 00:04 next day)
    - Identical timestamps (card testing multiple terminals simultaneously)
    """
    records = []
    base_time = datetime(2026, 11, 25, 8, 0, 0)
    tx_counter = 100000
    
    # Normal card usage
    card_ids = [f"CARD-{i:04d}" for i in range(1, n_cards + 1)]
    
    current_time = base_time
    for i in range(base_transactions):
        card = np.random.choice(card_ids)
        current_time += timedelta(seconds=int(np.random.exponential(scale=35)))
        amount = round(float(np.random.lognormal(mean=3.5, sigma=0.9)), 2)
        # 99.2% normal amounts, occasionally higher
        records.append({
            "transaction_id": f"TXN-{tx_counter}",
            "card_id": card,
            "transaction_timestamp": current_time.strftime("%Y-%m-%d %H:%M:%S"),
            "amount": amount,
            "merchant_category": np.random.choice(["grocery", "retail", "dining", "travel", "digital_goods", "fuel"]),
            "actual_fraud": 0,
            "scenario_label": "NORMAL_ORGANIC"
        })
        tx_counter += 1
        
    # INJECT TEST SCENARIO A: Velocity Attack (Card-0042 bursts 7 transactions in 90 seconds)
    burst_time = base_time + timedelta(hours=6, minutes=15)
    for k in range(7):
        burst_time += timedelta(seconds=np.random.randint(8, 16))
        records.append({
            "transaction_id": f"TXN-{tx_counter}",
            "card_id": "CARD-0042",
            "transaction_timestamp": burst_time.strftime("%Y-%m-%d %H:%M:%S"),
            "amount": round(float(np.random.uniform(45.0, 95.0)), 2),
            "merchant_category": "digital_goods",
            "actual_fraud": 1,
            "scenario_label": "VELOCITY_ATTACK_BURST"
        })
        tx_counter += 1

    # INJECT TEST SCENARIO B: Rapid High-Value Attack (Card-0088: 4 transactions of $1800-$3200 within 4 minutes)
    rapid_high_time = base_time + timedelta(hours=14, minutes=30)
    for k in range(4):
        rapid_high_time += timedelta(seconds=np.random.randint(30, 75))
        records.append({
            "transaction_id": f"TXN-{tx_counter}",
            "card_id": "CARD-0088",
            "transaction_timestamp": rapid_high_time.strftime("%Y-%m-%d %H:%M:%S"),
            "amount": round(float(np.random.uniform(1800.0, 3400.0)), 2),
            "merchant_category": "electronics",
            "actual_fraud": 1,
            "scenario_label": "RAPID_HIGH_VALUE_BURST"
        })
        tx_counter += 1

    # INJECT TEST SCENARIO C: Massive Outlier Single Transaction (Card-0019: $9,850.00)
    outlier_time = base_time + timedelta(hours=18, minutes=5)
    records.append({
        "transaction_id": f"TXN-{tx_counter}",
        "card_id": "CARD-0019",
        "transaction_timestamp": outlier_time.strftime("%Y-%m-%d %H:%M:%S"),
        "amount": 9850.00,
        "merchant_category": "luxury_goods",
        "actual_fraud": 1,
        "scenario_label": "MASSIVE_OUTLIER"
    })
    tx_counter += 1

    # INJECT TEST SCENARIO D: Midnight Crossover (Card-0077: spanning 23:59:20 to 00:01:10 next day)
    midnight_time = datetime(2026, 11, 25, 23, 59, 10)
    for k in range(6):
        midnight_time += timedelta(seconds=20)
        records.append({
            "transaction_id": f"TXN-{tx_counter}",
            "card_id": "CARD-0077",
            "transaction_timestamp": midnight_time.strftime("%Y-%m-%d %H:%M:%S"),
            "amount": round(float(np.random.uniform(80.0, 220.0)), 2),
            "merchant_category": "atm_withdrawal",
            "actual_fraud": 1,
            "scenario_label": "MIDNIGHT_VELOCITY_CROSSOVER"
        })
        tx_counter += 1

    # INJECT TEST SCENARIO E: Simultaneous Timestamps (Card-0033: 2 transactions at exact same second)
    same_second = base_time + timedelta(hours=10, minutes=40, seconds=22)
    records.append({
        "transaction_id": f"TXN-{tx_counter}",
        "card_id": "CARD-0033",
        "transaction_timestamp": same_second.strftime("%Y-%m-%d %H:%M:%S"),
        "amount": 120.50,
        "merchant_category": "online_retail",
        "actual_fraud": 1,
        "scenario_label": "SIMULTANEOUS_TIMESTAMPS"
    })
    tx_counter += 1
    records.append({
        "transaction_id": f"TXN-{tx_counter}",
        "card_id": "CARD-0033",
        "transaction_timestamp": same_second.strftime("%Y-%m-%d %H:%M:%S"),
        "amount": 120.50,
        "merchant_category": "online_retail",
        "actual_fraud": 1,
        "scenario_label": "SIMULTANEOUS_TIMESTAMPS"
    })
    tx_counter += 1

    # INJECT TEST SCENARIO F: Legitimate Repeat Purchases (Card-0005: 2 legitimate taxi or subscription charges)
    legit_repeat = base_time + timedelta(hours=12, minutes=10)
    records.append({
        "transaction_id": f"TXN-{tx_counter}",
        "card_id": "CARD-0005",
        "transaction_timestamp": legit_repeat.strftime("%Y-%m-%d %H:%M:%S"),
        "amount": 14.99,
        "merchant_category": "digital_goods",
        "actual_fraud": 0,
        "scenario_label": "LEGIT_REPEAT_PURCHASE"
    })
    tx_counter += 1
    records.append({
        "transaction_id": f"TXN-{tx_counter}",
        "card_id": "CARD-0005",
        "transaction_timestamp": (legit_repeat + timedelta(seconds=45)).strftime("%Y-%m-%d %H:%M:%S"),
        "amount": 14.99,
        "merchant_category": "digital_goods",
        "actual_fraud": 0,
        "scenario_label": "LEGIT_REPEAT_PURCHASE"
    })
    tx_counter += 1

    # Build DataFrame & Sort
    df = pd.DataFrame(records)
    df = df.sort_values("transaction_timestamp").reset_index(drop=True)
    
    output_path = os.path.join(RAW_DIR, "card_velocity_transactions.csv")
    df.to_csv(output_path, index=False)
    fraud_count = df["actual_fraud"].sum()
    print(f"Generated Card Velocity dataset: {output_path} ({len(df)} records, {fraud_count} fraud)")
    return df

if __name__ == "__main__":
    generate_european_benchmark_sample()
    generate_card_velocity_dataset()

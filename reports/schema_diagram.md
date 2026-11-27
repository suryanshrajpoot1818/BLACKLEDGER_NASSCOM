# BLACKLEDGER — Relational Star Schema & ER Documentation
**Platform:** BLACKLEDGER Financial Intelligence  
**Target RDBMS:** Oracle Database 19c / 21c / 23c (Local SQLite Mirroring)

---

## 1. Visual Entity-Relationship Diagram (Mermaid)

```mermaid
erDiagram
    DIM_CARD ||--o{ FACT_TRANSACTIONS : "charges"
    DIM_DATE ||--o{ FACT_TRANSACTIONS : "records_on"
    FACT_TRANSACTIONS ||--|| FACT_FRAUD_DETECTION : "audits"

    DIM_CARD {
        number card_key PK
        string card_id UK
        string card_type
        string card_tier
        string issue_country
        timestamp created_at
    }

    DIM_DATE {
        number date_key PK
        date full_date
        number day_of_month
        string day_name
        number month_number
        string month_name
        number calendar_year
        char is_weekend
    }

    FACT_TRANSACTIONS {
        string transaction_id PK
        string card_id FK
        number date_key FK
        timestamp transaction_time
        number amount
        string merchant_category
        number actual_fraud
        number outlier_flag
        number fraud_flag
        timestamp created_at
    }

    FACT_FRAUD_DETECTION {
        number detection_id PK
        string transaction_id FK
        number high_amount_flag
        number velocity_flag
        number rapid_high_value_flag
        number outlier_flag
        number outlier_score
        string fraud_reason
        timestamp detected_at
    }
```

---

## 2. Table Specifications & Data Dictionary

### Table: `DIM_CARD`
Holds masked card references and customer tiering.
- `card_key` (NUMBER(10), Primary Key, Auto-Identity)
- `card_id` (VARCHAR2(32), Unique, Not Null) — e.g., `CARD-0042`
- `card_type` (VARCHAR2(20)) — `CREDIT`, `DEBIT`
- `card_tier` (VARCHAR2(20)) — `STANDARD`, `GOLD`, `PLATINUM`
- `issue_country` (VARCHAR2(3)) — ISO-3166 code
- `created_at` (TIMESTAMP WITH TIME ZONE)

### Table: `DIM_DATE`
Supports high-performance slicing and calendar rollups.
- `date_key` (NUMBER(8), Primary Key) — `YYYYMMDD` format (e.g., `20261125`)
- `full_date` (DATE, Not Null)
- `day_of_month` (NUMBER(2))
- `day_name` (VARCHAR2(10))
- `month_number` (NUMBER(2))
- `month_name` (VARCHAR2(10))
- `calendar_year` (NUMBER(4))
- `is_weekend` (CHAR(1)) — Check constraint: `IN ('Y', 'N')`

### Table: `FACT_TRANSACTIONS`
Central transaction fact table.
- `transaction_id` (VARCHAR2(32), Primary Key)
- `card_id` (VARCHAR2(32), Foreign Key $\rightarrow$ `DIM_CARD.card_id`)
- `date_key` (NUMBER(8), Foreign Key $\rightarrow$ `DIM_DATE.date_key`)
- `transaction_time` (TIMESTAMP, Not Null)
- `amount` (NUMBER(12, 2), Not Null, Check `amount >= 0`)
- `merchant_category` (VARCHAR2(50))
- `actual_fraud` (NUMBER(1), Default -1) — `-1` = Unknown, `0` = Legit, `1` = Confirmed Fraud
- `outlier_flag` (NUMBER(1), Check `IN (0, 1)`)
- `fraud_flag` (NUMBER(1), Check `IN (0, 1)`)

### Table: `FACT_FRAUD_DETECTION`
Regulatory forensic audit table recording rule triggers.
- `detection_id` (NUMBER(12), Primary Key, Auto-Identity)
- `transaction_id` (VARCHAR2(32), Foreign Key $\rightarrow$ `FACT_TRANSACTIONS.transaction_id`)
- `high_amount_flag` (NUMBER(1)) — Rule 1 Trigger
- `velocity_flag` (NUMBER(1)) — Rule 2 Trigger
- `rapid_high_value_flag` (NUMBER(1)) — Rule 3 Trigger
- `outlier_flag` (NUMBER(1)) — Statistical IQR Outlier
- `outlier_score` (NUMBER(6, 2)) — Continuous severity score
- `fraud_reason` (VARCHAR2(1000)) — Semicolon-delimited explanation
- `detected_at` (TIMESTAMP WITH TIME ZONE)

---

## 3. Production Oracle Views

1. **`V_FLAGGED_TRANSACTIONS`**: Joins transaction facts with card tier and detection details for the Transaction Explorer.
2. **`V_FRAUD_SUMMARY`**: Aggregates high-level volume, fraud rate, flag rate, and gross spend.
3. **`V_CARD_VELOCITY`**: Computes rolling 120-second and 300-second window functions.
4. **`V_FRAUD_PERFORMANCE`**: Computes TP, FP, TN, FN, Precision, Recall, and FPR.

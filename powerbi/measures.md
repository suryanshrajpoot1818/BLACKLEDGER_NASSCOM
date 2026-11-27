# BLACKLEDGER — Power BI DAX Measures Library
**Platform:** BLACKLEDGER Financial Intelligence & Fraud Analytics  
**Target File:** `BLACKLEDGER.pbix`  
**Data Tables:** `FACT_TRANSACTIONS`, `DIM_CARD`, `DIM_DATE`, `FACT_FRAUD_DETECTION`

---

## 1. Volume & Expenditure Measures

### Total Transactions
```dax
Total Transactions = COUNTROWS('FACT_TRANSACTIONS')
```
*Description:* Total number of transaction rows evaluated in current filter context.

### Gross Transaction Volume
```dax
Gross Transaction Volume = SUM('FACT_TRANSACTIONS'[amount])
```
*Description:* Cumulative transaction spend across all accounts.

### Average Transaction Amount
```dax
Average Transaction Amount = AVERAGE('FACT_TRANSACTIONS'[amount])
```

---

## 2. Fraud & Detection Flags

### Actual Fraud Count
```dax
Actual Fraud Count = 
CALCULATE(
    COUNTROWS('FACT_TRANSACTIONS'),
    'FACT_TRANSACTIONS'[actual_fraud] = 1
)
```

### Confirmed Legitimate Count
```dax
Legitimate Count = 
CALCULATE(
    COUNTROWS('FACT_TRANSACTIONS'),
    'FACT_TRANSACTIONS'[actual_fraud] = 0
)
```

### Flagged Transactions
```dax
Flagged Transactions = 
CALCULATE(
    COUNTROWS('FACT_TRANSACTIONS'),
    'FACT_TRANSACTIONS'[fraud_flag] = 1
)
```

### True Fraud Rate (%)
```dax
Fraud Rate % = 
DIVIDE(
    [Actual Fraud Count],
    [Total Transactions],
    0
) * 100
```

### Platform Flag Rate (%)
```dax
Flag Rate % = 
DIVIDE(
    [Flagged Transactions],
    [Total Transactions],
    0
) * 100
```

---

## 3. Supervised Model Evaluation Measures

### True Positives (TP)
```dax
True Positives = 
CALCULATE(
    COUNTROWS('FACT_TRANSACTIONS'),
    'FACT_TRANSACTIONS'[actual_fraud] = 1,
    'FACT_TRANSACTIONS'[fraud_flag] = 1
)
```

### False Positives (FP)
```dax
False Positives = 
CALCULATE(
    COUNTROWS('FACT_TRANSACTIONS'),
    'FACT_TRANSACTIONS'[actual_fraud] = 0,
    'FACT_TRANSACTIONS'[fraud_flag] = 1
)
```

### True Negatives (TN)
```dax
True Negatives = 
CALCULATE(
    COUNTROWS('FACT_TRANSACTIONS'),
    'FACT_TRANSACTIONS'[actual_fraud] = 0,
    'FACT_TRANSACTIONS'[fraud_flag] = 0
)
```

### False Negatives (FN)
```dax
False Negatives = 
CALCULATE(
    COUNTROWS('FACT_TRANSACTIONS'),
    'FACT_TRANSACTIONS'[actual_fraud] = 1,
    'FACT_TRANSACTIONS'[fraud_flag] = 0
)
```

### Precision
```dax
Precision = 
VAR TP = [True Positives]
VAR FP = [False Positives]
RETURN 
DIVIDE(TP, TP + FP, 0)
```

### Recall (Sensitivity / Fraud Detection Rate)
```dax
Recall = 
VAR TP = [True Positives]
VAR FN = [False Negatives]
RETURN 
DIVIDE(TP, TP + FN, 0)
```

### False Positive Rate (FPR)
```dax
False Positive Rate = 
VAR FP = [False Positives]
VAR TN = [True Negatives]
RETURN 
DIVIDE(FP, FP + TN, 0)
```

### F1-Score
```dax
F1 Score = 
VAR P = [Precision]
VAR R = [Recall]
RETURN 
IF(
    P + R > 0,
    2 * DIVIDE(P * R, P + R, 0),
    0
)
```

---

## 4. Rule-Specific Trigger Measures

### Rule 1 Triggers (High Amount)
```dax
Rule 1 Triggers = 
CALCULATE(
    COUNTROWS('FACT_FRAUD_DETECTION'),
    'FACT_FRAUD_DETECTION'[high_amount_flag] = 1
)
```

### Rule 2 Triggers (Velocity)
```dax
Rule 2 Triggers = 
CALCULATE(
    COUNTROWS('FACT_FRAUD_DETECTION'),
    'FACT_FRAUD_DETECTION'[velocity_flag] = 1
)
```

### Rule 3 Triggers (Rapid High-Value)
```dax
Rule 3 Triggers = 
CALCULATE(
    COUNTROWS('FACT_FRAUD_DETECTION'),
    'FACT_FRAUD_DETECTION'[rapid_high_value_flag] = 1
)
```

### Outlier Count
```dax
Outlier Count = 
CALCULATE(
    COUNTROWS('FACT_FRAUD_DETECTION'),
    'FACT_FRAUD_DETECTION'[outlier_flag] = 1
)
```

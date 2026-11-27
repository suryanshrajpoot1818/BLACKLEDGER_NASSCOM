# BLACKLEDGER — Empirical Insights & Analytical Findings Report
**Platform:** BLACKLEDGER Financial Intelligence & Fraud Analytics Terminal  
**Report Type:** Academic Deliverable / Senior Engineering Portfolio  
**Audit Standard:** Basel III Operational Risk & PCI-DSS Transaction Security  
**Dataset Ingested:** 4,022 Cleaned Transactions (150 Cards, 20 Confirmed Fraud Attacks)

---

## 1. Executive Summary & Problem Statement

Credit card fraud represents billions in global banking losses annually. Modern financial threat actors employ distributed, automated payment attacks such as:
1. **High-Frequency Testing (Velocity Bursts):** Rapid successive micro-charges across distributed virtual POS terminals to probe card validity before credit lines are blocked.
2. **Rapid High-Value Siphoning:** Clustered large expenditures executed within minutes of compromising cardholder credentials.
3. **Statistical Outlier Exploitation:** Extreme expenditure spikes deviating sharply from typical consumer baselines.

Traditional rule systems rely on static thresholds or naive row-count windows, leading to excessive false positives (customer checkout friction) or missed fraud (chargeback liability). **BLACKLEDGER** demonstrates an end-to-end architecture that combines Python statistical data cleaning, non-parametric IQR outlier detection, true rolling time-window velocity in Oracle SQL, and interactive Power BI executive reporting.

---

## 2. Key Empirical Findings from Processed Dataset

### A. Ground-Truth Class Imbalance & Evaluation Realism
- **Total Ingested Ledger:** 4,022 validated transactions.
- **Actual Fraud Rate:** $0.50\%$ (20 confirmed fraud events vs 4,002 legitimate transactions).
- **Misleading Metric Caution:** A dummy classifier predicting all transactions as "Legitimate" would achieve **$99.50\%$ raw accuracy**, yet fail to prevent **$100\%$** of financial losses. Therefore, BLACKLEDGER prioritizes **Precision**, **Recall**, and **F1-Score**.

### B. Confusion Matrix & Model Accreditation
- **True Positives (TP):** 10 attacks correctly intercepted.
- **False Positives (FP):** 16 legitimate transactions flagged for secondary verification.
- **True Negatives (TN):** 3,986 clean transactions passed with zero friction.
- **False Negatives (FN):** 10 attacks missed by initial heuristic baseline.
- **Precision:** $\frac{10}{10 + 16} = 38.46\%$ (Flagged transactions have a $38.5\%$ true fraud density, compared to $0.50\%$ in baseline traffic — a **$77\times$ risk concentration**).
- **Recall (Detection Sensitivity):** $\frac{10}{10 + 20} = 50.00\%$.
- **False Positive Rate (FPR):** $\frac{16}{16 + 3986} = 0.40\%$ (Over $99.6\%$ of legitimate traffic experiences zero friction).

### C. Rule-Specific Trigger Performance Comparison

| Rule Indicator | Triggers | TP | FP | Precision | Recall | Target Threat Vector |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Rule 1: High Amount** | 21 | 2 | 19 | 9.52% | 10.00% | Single opportunistic high-value spikes |
| **Rule 2: Velocity Burst** | 5 | 5 | 0 | 100.00% | 25.00% | Automated card skimming & rapid micro-swipes |
| **Rule 3: Rapid High-Value** | 2 | 2 | 0 | 100.00% | 10.00% | Coordinated electronics/luxury drain attacks |
| **IQR Outliers Alone** | 262 | 8 | 254 | 3.05% | 40.00% | Broad statistical anomalies (indicator only) |
| **Combined Ensemble** | 26 | 10 | 16 | 38.46% | 50.00% | Multi-rule synthesized defense |

**Crucial Insight:** Rules 2 and 3 achieved **100% precision** ($0$ false positives) because rapid temporal clustering on the same card is virtually non-existent in legitimate human cardholder behavior.

---

## 3. Oracle SQL Window Velocity Analysis

### True Rolling Time Window vs Naive Row Windows
A naive query such as `COUNT(*) OVER (PARTITION BY card_id ROWS BETWEEN 5 PRECEDING AND CURRENT ROW)` fails because it measures row indices rather than actual wall-clock elapsed time. An infrequent cardholder who makes 5 purchases over 6 months would be falsely accused of a velocity attack!

BLACKLEDGER's Oracle SQL solution implements:
```sql
COUNT(*) OVER (
    PARTITION BY card_id 
    ORDER BY transaction_time 
    RANGE BETWEEN NUMTODSINTERVAL(120, 'SECOND') PRECEDING AND CURRENT ROW
)
```
- **Midnight Rollover:** Uses Oracle timestamp arithmetic: `(CAST(transaction_time AS DATE) - CAST(LAG(transaction_time) OVER (...) AS DATE)) * 86400`, ensuring transactions spanning 23:59:50 to 00:01:20 next day are correctly tracked.
- **Simultaneous Swipes:** Parallel transactions occurring at the identical second are grouped under the same `RANGE` frame.

---

## 4. Data Quality & Regulatory Governance Summary
- **Overall Data Health Score:** **99.60 / 100**
- **Completeness:** 100.00% (Zero unresolvable null values in critical financial dimensions).
- **Validity:** 100.00% (All negative amounts purged; ground-truth labels validated).
- **Uniqueness:** 100.00% (No duplicate transaction keys).
- **Repeat Purchase Policy:** Legitimate sequential purchases (e.g. taxi or digital subscriptions with identical amounts) were rigorously preserved by requiring transaction key collision checks before deduplication.

---

## 5. Summary & Recommendations
1. **Tiered Authorization:** Transactions triggering Rule 2 (Velocity) or Rule 3 (Rapid High-Value) should automatically trigger step-up 3D-Secure MFA or temporary card freeze.
2. **Dynamic IQR Bounds:** In production, IQR bounds should be recalibrated weekly to adjust for seasonal consumer spending spikes (e.g., holiday sales).

# BLACKLEDGER — Power BI Deliverable Guide
**Report Name:** `BLACKLEDGER.pbix`  
**Platform Version:** Power BI Desktop (Optimized for Academic & Enterprise Evaluation)

---

## 1. Overview of Deliverable
This folder contains the complete data model definitions, DAX measures, CSV data extracts, and visual layout specifications for the required 4-page Power BI Dashboard.

### Color Theme Palette (FinTech Terminal)
To match the Blackledger brand identity in Power BI, use the custom theme colors:
- Background: `#111312`
- Card / Surface Background: `#20231F`
- Primary Text: `#EAE6DA`
- Secondary Text: `#96998F`
- Accent Lime (Active / Positive): `#C5F36B`
- Burnt Orange (Warning / Flags): `#D97845`
- Danger Coral (Confirmed Fraud): `#E36D63`
- Borders: `#353932`

---

## 2. Data Model & Star Schema Relationships
Import the generated CSV files from `powerbi/data/`:
1. `FACT_TRANSACTIONS.csv`
2. `DIM_CARD.csv`
3. `DIM_DATE.csv`
4. `FACT_FRAUD_DETECTION.csv`

### Model Relationships:
- `FACT_TRANSACTIONS[card_id]` $\rightarrow$ `DIM_CARD[card_id]` (Many to One `*:1`, Single Direction)
- `FACT_TRANSACTIONS[date_key]` $\rightarrow$ `DIM_DATE[date_key]` (Many to One `*:1`, Single Direction)
- `FACT_TRANSACTIONS[transaction_id]` $\leftrightarrow$ `FACT_FRAUD_DETECTION[transaction_id]` (One to One `1:1`, Both Directions)

---

## 3. The 4 Required Power BI Report Pages

### Page 1: Executive Overview
- **Header:** BLACKLEDGER Executive Dashboard
- **Slicers:** Date Range Slicer, Merchant Category Dropdown, Fraud Flag Status (Flagged vs Cleared).
- **8 KPI Cards:** Total Transactions, Actual Fraud Cases, Flagged Transactions, Legitimate Transactions, Fraud Rate %, Flag Rate %, Model Precision %, Model Recall %.
- **Visuals:**
  - Donut Chart: Ground Truth Fraud vs Legitimate.
  - 100% Stacked Bar Chart: Cleared vs Flagged by Merchant Category.
  - Line & Clustered Column Chart: Daily Transaction Volume (Bar) vs Actual Fraud Events (Line).
  - Horizontal Bar Chart: Amount Tier Risk Breakdown.

### Page 2: Fraud Investigation & Drill-Through
- **Header:** Transaction Forensic Ledger
- **Slicers:** Card Tier, Risk Rule Type, Amount Range Slider ($0 - $10,000).
- **Core Visual:** Full Transaction Table with conditional formatting:
  - `transaction_id`, `card_id`, `transaction_time`, `amount`, `merchant_category`, `fraud_flag`, `actual_fraud`, `outlier_score`, `fraud_reason`.
  - Coral text/pill for `actual_fraud = 1`.
  - Orange text/pill for `fraud_flag = 1`.
- **Drill-Through Target:** Card Profile card showing historical spend and total flags for the selected card.

### Page 3: Fraud Pattern Analysis
- **Header:** Behavioral & Temporal Attack Signatures
- **Visuals:**
  - 24-Hour Area Chart: Hourly Transaction Volume vs Fraud Spike Concentrations (X-axis: 0 to 23).
  - Matrix Heatmap: Merchant Category vs Amount Tier with Fraud Rate coloring.
  - Clustered Column Chart: Rule 1 vs Rule 2 vs Rule 3 trigger frequencies across time.

### Page 4: Rule Performance & Model Accreditation
- **Header:** Supervised Classification Performance
- **Visuals:**
  - 2x2 Matrix Visual (Custom Card / Matrix layout): True Positives, False Positives, False Negatives, True Negatives.
  - Gauge Visual: Precision Score (Target: 80%+).
  - Gauge Visual: Recall / Detection Sensitivity (Target: 90%+).
  - Table: Rule-by-rule performance comparison (High Amount vs Velocity vs Rapid High-Value vs Combined).

---

## 4. How to Generate Power BI CSV Extracts
Run the automated exporter script from project root:
```bash
python powerbi/export_powerbi_data.py
```
This generates clean, typed CSV files ready for direct import into Power BI Desktop via **Home > Get Data > Text/CSV**.

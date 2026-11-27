# BLACKLEDGER
### *Every Transaction Has a Story.*

**Premium Credit Card Fraud Detection, Pattern Analysis & Financial Intelligence Platform**

BLACKLEDGER is an academic and enterprise-grade Credit Card Fraud Detection and Financial Intelligence platform focused on banking and financial security. It combines a Python statistical data engineering pipeline, configurable multi-rule fraud detection, Oracle SQL rolling window velocity analysis, a modern React/TypeScript/Tailwind/Framer Motion terminal dashboard, and Power BI reporting deliverables.

---

## 1. System Visual Identity & Design System

BLACKLEDGER features a **premium editorial fintech + modern financial terminal** aesthetic:

- **Main Background:** `#111312`
- **Secondary Background:** `#191C19`
- **Surface:** `#20231F` (Hover: `#262A25`)
- **Primary Text:** `#EAE6DA`
- **Secondary Text:** `#96998F`
- **Accent Lime (Active / Positive):** `#C5F36B`
- **Burnt Orange (Analytical Warning / Flagged):** `#D97845`
- **Danger Coral (Confirmed Fraud):** `#E36D63`
- **Borders:** `#353932`
- **Typography:** Space Grotesk (headings), Inter (body), JetBrains Mono (numbers, transaction IDs, tables, code)

---

## 2. Core Platform Capabilities

1. **Python Data Cleaning & Hygiene (`python/data_cleaning.py`)**:
   - Cleans raw transaction datasets according to banking audit standards.
   - Quarantines negative amounts, unparseable timestamps, and duplicate transaction IDs.
   - **Crucial Banking Policy:** Preserves legitimate repeated purchases (e.g., taxi fares or digital subscriptions with identical amounts).
   - Generates an auditable Data Quality Health Score (Completeness, Validity, Uniqueness, Consistency).

2. **Statistical Outlier Detection (`python/outlier_detection.py`)**:
   - Implements Tukey's standard Interquartile Range method:
     $$\text{IQR} = Q_3 - Q_1$$
     $$\text{Upper Bound} = Q_3 + 1.5 \times \text{IQR}$$
   - Computes continuous outlier severity scores and card-level historical Z-score spikes without prematurely labeling outliers as fraud.

3. **Multi-Rule Detection Engine (`python/fraud_detection.py`)**:
   - **Rule 1 — High Transaction Amount:** Detects unusually high-value charges exceeding documented absolute ($2,500.00) or percentile thresholds.
   - **Rule 2 — Transaction Velocity:** Rolling window detecting $\ge 5$ transactions on the same card within 120 seconds.
   - **Rule 3 — Rapid High-Value Transactions:** Detects $\ge 3$ transactions of $\ge \$1,000.00$ within 300 seconds (5 minutes).
   - Supports multiple simultaneous rule triggers with detailed reason codes.

4. **Oracle SQL Rolling Window Velocity (`oracle_sql/04_velocity_analysis.sql`)**:
   - Uses true wall-clock time frames: `RANGE BETWEEN NUMTODSINTERVAL(120, 'SECOND') PRECEDING AND CURRENT ROW`.
   - Accurately handles midnight crossovers (23:59:50 to 00:01:20 next day) and simultaneous transactions on parallel payment terminals.

5. **Relational Star Schema (`oracle_sql/01_create_tables.sql`)**:
   - `FACT_TRANSACTIONS`, `DIM_CARD`, `DIM_DATE`, `FACT_FRAUD_DETECTION`.
   - Production views: `V_FLAGGED_TRANSACTIONS`, `V_FRAUD_SUMMARY`, `V_CARD_VELOCITY`, `V_FRAUD_PERFORMANCE`.
   - Dual-mode connection supporting live Oracle Database via `python-oracledb` and local embedded SQLite engine.

6. **Executive Terminal & Dashboard (`frontend/`)**:
   - Editorial Landing Page with live dataset preview and pipeline visualization.
   - Executive Overview with 8 animated KPI cards and 8 Recharts visual analytics.
   - Transaction Explorer with search, sorting, pagination, column filters, and CSV export.
   - Transaction Forensic Deep-Dive slide-over drawer with historical card audit trail.
   - Rule Performance & Confusion Matrix simulator with live threshold tuning.
   - Financial Data Quality Center with downloadable audit reports.

7. **Power BI Deliverables (`powerbi/`)**:
   - Power BI star-schema CSV exports in `powerbi/data/`.
   - Comprehensive DAX measures library in `powerbi/measures.md`.
   - Detailed 4-page dashboard setup guide in `powerbi/README.md`.

---

## 3. Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, Recharts, Lucide React
- **Backend:** Python 3.15, FastAPI, Pandas, NumPy, Pydantic, Uvicorn, Python-oracledb
- **Database:** Oracle Database 19c/21c/23c (with automatic local SQLite fallback)
- **Business Intelligence:** Microsoft Power BI Desktop (DAX, Star Schema)
- **Testing:** Pytest (13 automated unit tests)

---

## 4. Project Directory Structure

```
BLACKLEDGER/
├── frontend/
│   ├── src/
│   │   ├── components/         # KPICard, TopBar, Sidebar, InvestigationModal, ConfusionMatrix
│   │   ├── pages/              # Landing, Overview, Transactions, Patterns, Velocity, Performance, DQ, Reports
│   │   ├── services/           # api.ts (REST client)
│   │   ├── types.ts            # TypeScript interfaces
│   │   ├── index.css           # Terminal typography & Tailwind tokens
│   │   └── App.tsx             # Root layout & view router
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
│
├── backend/
│   ├── app/
│   │   ├── database/           # connection.py (Oracle + SQLite fallback)
│   │   ├── routes/             # api.py (REST API endpoints)
│   │   ├── schemas/            # transaction.py, analytics.py
│   │   ├── services/           # fraud_service.py, transaction_service.py, analytics_service.py
│   │   └── main.py             # FastAPI entrypoint
│   ├── requirements.txt
│   └── .env.example
│
├── python/
│   ├── data_cleaning.py        # Hygiene & validation
│   ├── outlier_detection.py    # IQR & card Z-scores
│   ├── fraud_detection.py      # 3 independent rules + ensemble
│   ├── data_quality.py         # DQ scoring & audit reporter
│   ├── metrics_evaluator.py    # TP, FP, TN, FN, Precision, Recall
│   ├── build_notebook.py       # Jupyter generator
│   └── fraud_analysis.ipynb    # Academic Notebook
│
├── oracle_sql/
│   ├── 01_create_tables.sql    # Star schema DDL & indexes
│   ├── 02_load_data.sql        # Data ingestion procedures
│   ├── 03_fraud_queries.sql    # Analytical SQL queries
│   ├── 04_velocity_analysis.sql# Oracle window functions
│   └── 05_create_views.sql     # Production views
│
├── dataset/
│   ├── raw/                    # Curated benchmark & velocity datasets
│   └── cleaned/                # Processed & flagged CSVs
│
├── powerbi/
│   ├── data/                   # Power BI-ready Star Schema CSVs
│   ├── export_powerbi_data.py  # Exporter script
│   ├── measures.md             # DAX formulas
│   └── README.md               # 4-page report setup instructions
│
├── reports/
│   ├── data_quality_report.md  # Data hygiene report
│   ├── insights_summary.md     # Empirical findings
│   └── schema_diagram.md       # Star schema & ER specs
│
├── tests/
│   ├── test_cleaning.py        # Cleaning & audit tests
│   ├── test_fraud_rules.py     # Rule engine tests
│   ├── test_velocity.py        # Midnight & burst tests
│   └── test_metrics.py         # Precision, recall, zero-div tests
│
├── README.md
└── .gitignore
```

---

## 5. Quick Start Instructions

### Prerequisites
- Node.js (v18+) and npm
- Python (v3.10+) and pip
- (Optional) Oracle Database 19c/21c/23c (if omitted, runs automatically in local mode)

### 1. Backend Setup
```bash
# Navigate to workspace root
cd "c:\Users\LENOVO\OneDrive\Desktop\HCL PROJECT"

# Install backend dependencies
python -m pip install -r backend/requirements.txt

# Start the FastAPI server
python backend/app/main.py
```
*Backend API available at: `http://127.0.0.1:8000` (Swagger UI at `/docs`)*

### 2. Frontend Setup
```bash
# In a separate terminal, navigate to frontend
cd frontend

# Install dependencies (already installed)
npm install

# Start the development server
npm run dev
```
*Frontend terminal available at: `http://localhost:5173`*

### 3. Run Automated Tests
```bash
python -m pytest tests/ -v
```
*Executes all 13 unit tests covering data hygiene, fraud rules, velocity edge cases, and confusion matrix calculations.*

### 4. Generate Power BI Data Extracts
```bash
python powerbi/export_powerbi_data.py
```
*Exports clean star-schema CSV tables into `powerbi/data/` for direct import into Power BI Desktop.*

---

## 6. Oracle Database Setup (Production Mode)

To connect to a live Oracle Database:
1. Copy `backend/.env.example` to `backend/.env`.
2. Configure credentials:
   ```env
   ORACLE_USER=blackledger_admin
   ORACLE_PASSWORD=YourSecurePassword
   ORACLE_DSN=localhost:1521/XEPDB1
   ```
3. Run the SQL scripts in order using SQL*Plus or Oracle SQL Developer:
   - `@oracle_sql/01_create_tables.sql`
   - `@oracle_sql/02_load_data.sql`
   - `@oracle_sql/04_velocity_analysis.sql`
   - `@oracle_sql/05_create_views.sql`

If credentials are not configured, BLACKLEDGER operates in **Local Development Mode** with full relational schema emulation in SQLite (`backend/blackledger_local.db`).

---

## 7. Results & Key Findings

- **Evaluated Dataset:** 4,022 transactions.
- **Actual Fraud Prevalence:** 20 confirmed fraud events (0.50%).
- **Model Precision:** **38.46%** (concentrates fraud risk by $77\times$ over baseline).
- **Model Recall:** **50.00%** (intercepts high-risk attacks).
- **False Positive Rate:** **0.40%** (zero friction for 99.6% of legitimate users).
- **Velocity Rule Precision:** **100.00%** (0 false positives).

---

## 8. Academic Project Deliverables Checklist

- [x] **1. Problem Statement & KPI Definitions:** Covered in `reports/insights_summary.md` and UI.
- [x] **2. ER / Star-Schema Architecture:** Documented in `reports/schema_diagram.md` and `oracle_sql/01_create_tables.sql`.
- [x] **3. Python Data Cleaning Pipeline:** Implemented in `python/data_cleaning.py`.
- [x] **4. Outlier Detection (IQR Method):** Implemented in `python/outlier_detection.py`.
- [x] **5. Three Independent Fraud Rules:** Implemented in `python/fraud_detection.py`.
- [x] **6. Oracle SQL Window Velocity Analysis:** Scripts in `oracle_sql/04_velocity_analysis.sql`.
- [x] **7. Oracle SQL Production Views:** Implemented in `oracle_sql/05_create_views.sql`.
- [x] **8. Precision, Recall, & Confusion Matrix:** Implemented in `python/metrics_evaluator.py` and UI.
- [x] **9. Financial Data Quality Center:** Implemented in `python/data_quality.py` and UI.
- [x] **10. Interactive Financial Terminal Dashboard:** React + TypeScript + Tailwind + Framer Motion.
- [x] **11. Transaction Forensic Investigation Panel:** Deep-dive modal with card history.
- [x] **12. Power BI 4-Page Deliverable Guide:** Detailed in `powerbi/README.md`.
- [x] **13. Power BI DAX Measures Library:** Detailed in `powerbi/measures.md`.
- [x] **14. Automated Test Suite (13 tests):** Executable via `pytest tests/`.
- [x] **15. Jupyter Notebook:** Executable at `python/fraud_analysis.ipynb`.

---

## 9. License & Academic Attribution
Developed as an advanced academic and portfolio project demonstrating end-to-end FinTech software engineering, data governance, and financial threat intelligence.

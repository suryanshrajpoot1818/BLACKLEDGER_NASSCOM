"""
BLACKLEDGER Database Connectivity Layer
========================================
Supports:
1. Live Oracle Database via `python-oracledb`
2. Local Development Relational Engine (SQLite) with identical Star Schema & Analytical Views

Ensures 100% operational integrity in development, evaluation, and production.
"""

import os
import sqlite3
import oracledb
from typing import Optional, Dict, Any, List
from dotenv import load_dotenv

load_dotenv()

ORACLE_USER = os.getenv("ORACLE_USER", "blackledger_admin")
ORACLE_PASSWORD = os.getenv("ORACLE_PASSWORD", "")
ORACLE_DSN = os.getenv("ORACLE_DSN", "localhost:1521/XEPDB1")
ORACLE_WALLET_DIR = os.getenv("ORACLE_WALLET_DIR", "")
LOCAL_DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "blackledger_local.db")

class DatabaseManager:
    _instance = None
    
    def __init__(self):
        self.mode = "LOCAL_DEVELOPMENT_SQLITE" # Default until verified
        self.oracle_connection: Optional[oracledb.Connection] = None
        self.sqlite_conn: Optional[sqlite3.Connection] = None
        self.last_error: Optional[str] = None
        self._initialize()

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def _initialize(self):
        # 1. Attempt Oracle Connection if configured with non-default password
        if ORACLE_PASSWORD and ORACLE_PASSWORD != "YourSecurePassword123":
            try:
                if ORACLE_WALLET_DIR:
                    self.oracle_connection = oracledb.connect(
                        user=ORACLE_USER,
                        password=ORACLE_PASSWORD,
                        dsn=ORACLE_DSN,
                        config_dir=ORACLE_WALLET_DIR,
                        wallet_location=ORACLE_WALLET_DIR
                    )
                else:
                    self.oracle_connection = oracledb.connect(
                        user=ORACLE_USER,
                        password=ORACLE_PASSWORD,
                        dsn=ORACLE_DSN
                    )
                self.mode = "ORACLE_ENTERPRISE"
                print(f"[BLACKLEDGER DB] Connected to Oracle Database ({ORACLE_DSN})")
                return
            except Exception as e:
                self.last_error = str(e)
                print(f"[BLACKLEDGER DB] Oracle connection failed ({e}). Falling back to Local SQLite mode.")
                
        # 2. Local Relational Engine (SQLite) Setup with identical tables
        self.mode = "LOCAL_DEVELOPMENT_SQLITE"
        self._init_sqlite_schema()

    def _init_sqlite_schema(self):
        self.sqlite_conn = sqlite3.connect(LOCAL_DB_PATH, check_same_thread=False)
        self.sqlite_conn.row_factory = sqlite3.Row
        cur = self.sqlite_conn.cursor()
        
        # DIM_CARD
        cur.execute("""
        CREATE TABLE IF NOT EXISTS DIM_CARD (
            card_key INTEGER PRIMARY KEY AUTOINCREMENT,
            card_id TEXT NOT NULL UNIQUE,
            card_type TEXT DEFAULT 'CREDIT',
            card_tier TEXT DEFAULT 'STANDARD',
            issue_country TEXT DEFAULT 'USA',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """)
        
        # DIM_DATE
        cur.execute("""
        CREATE TABLE IF NOT EXISTS DIM_DATE (
            date_key INTEGER PRIMARY KEY,
            full_date TEXT NOT NULL,
            day_of_month INTEGER NOT NULL,
            day_name TEXT NOT NULL,
            month_number INTEGER NOT NULL,
            month_name TEXT NOT NULL,
            calendar_year INTEGER NOT NULL,
            is_weekend TEXT DEFAULT 'N'
        );
        """)
        
        # FACT_TRANSACTIONS
        cur.execute("""
        CREATE TABLE IF NOT EXISTS FACT_TRANSACTIONS (
            transaction_id TEXT PRIMARY KEY,
            card_id TEXT NOT NULL,
            transaction_time TEXT NOT NULL,
            amount REAL NOT NULL,
            merchant_category TEXT DEFAULT 'general_retail',
            actual_fraud INTEGER DEFAULT -1,
            outlier_flag INTEGER DEFAULT 0,
            fraud_flag INTEGER DEFAULT 0,
            date_key INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """)
        
        # FACT_FRAUD_DETECTION
        cur.execute("""
        CREATE TABLE IF NOT EXISTS FACT_FRAUD_DETECTION (
            detection_id INTEGER PRIMARY KEY AUTOINCREMENT,
            transaction_id TEXT NOT NULL UNIQUE,
            high_amount_flag INTEGER DEFAULT 0,
            velocity_flag INTEGER DEFAULT 0,
            rapid_high_value_flag INTEGER DEFAULT 0,
            outlier_flag INTEGER DEFAULT 0,
            outlier_score REAL DEFAULT 0.0,
            fraud_reason TEXT,
            detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """)
        
        # Views
        cur.execute("""
        CREATE VIEW IF NOT EXISTS V_FLAGGED_TRANSACTIONS AS
        SELECT 
            t.transaction_id,
            t.card_id,
            COALESCE(c.card_tier, 'STANDARD') AS card_tier,
            t.transaction_time,
            substr(t.transaction_time, 1, 10) AS transaction_date,
            substr(t.transaction_time, 12, 8) AS transaction_time_only,
            CAST(substr(t.transaction_time, 12, 2) AS INTEGER) AS transaction_hour,
            t.amount,
            t.merchant_category,
            t.actual_fraud,
            CASE 
                WHEN t.actual_fraud = 1 THEN 'Actual Fraud'
                WHEN t.actual_fraud = 0 THEN 'Actual Legitimate'
                ELSE 'Unlabelled / Unknown'
            END AS actual_fraud_label,
            t.outlier_flag,
            COALESCE(f.outlier_score, 0.0) AS outlier_score,
            COALESCE(f.high_amount_flag, 0) AS high_amount_flag,
            COALESCE(f.velocity_flag, 0) AS velocity_flag,
            COALESCE(f.rapid_high_value_flag, 0) AS rapid_high_value_flag,
            t.fraud_flag,
            CASE WHEN t.fraud_flag = 1 THEN 'Flagged' ELSE 'Not Flagged' END AS flag_status,
            COALESCE(f.fraud_reason, 'No Rules Triggered') AS fraud_reason,
            CASE 
                WHEN t.actual_fraud = 1 AND t.fraud_flag = 1 THEN 'True Positive (TP)'
                WHEN t.actual_fraud = 0 AND t.fraud_flag = 1 THEN 'False Positive (FP)'
                WHEN t.actual_fraud = 0 AND t.fraud_flag = 0 THEN 'True Negative (TN)'
                WHEN t.actual_fraud = 1 AND t.fraud_flag = 0 THEN 'False Negative (FN)'
                ELSE 'Unevaluated'
            END AS detection_classification
        FROM FACT_TRANSACTIONS t
        LEFT JOIN DIM_CARD c ON t.card_id = c.card_id
        LEFT JOIN FACT_FRAUD_DETECTION f ON t.transaction_id = f.transaction_id;
        """)

        # Indexes
        cur.execute("CREATE INDEX IF NOT EXISTS IDX_TXN_CARD ON FACT_TRANSACTIONS (card_id);")
        cur.execute("CREATE INDEX IF NOT EXISTS IDX_TXN_TIME ON FACT_TRANSACTIONS (transaction_time);")
        cur.execute("CREATE INDEX IF NOT EXISTS IDX_TXN_FLAG ON FACT_TRANSACTIONS (fraud_flag);")
        
        self.sqlite_conn.commit()
        print(f"[BLACKLEDGER DB] Initialized Local Relational Engine (SQLite): {LOCAL_DB_PATH}")

    def get_status(self) -> Dict[str, Any]:
        return {
            "mode": self.mode,
            "is_oracle_live": self.mode == "ORACLE_ENTERPRISE",
            "oracle_dsn": ORACLE_DSN,
            "oracle_user": ORACLE_USER,
            "local_database": LOCAL_DB_PATH,
            "last_error": self.last_error,
        }

    def execute_query(self, query: str, params: tuple = ()) -> List[Dict[str, Any]]:
        """
        Executes query against active database and returns list of dictionaries.
        """
        if self.mode == "ORACLE_ENTERPRISE" and self.oracle_connection:
            with self.oracle_connection.cursor() as cur:
                cur.execute(query, params)
                cols = [c[0].lower() for c in cur.description]
                return [dict(zip(cols, row)) for row in cur.fetchall()]
        else:
            cur = self.sqlite_conn.cursor()
            cur.execute(query, params)
            rows = cur.fetchall()
            return [dict(r) for r in rows]

    def execute_non_query(self, query: str, params: tuple = ()):
        if self.mode == "ORACLE_ENTERPRISE" and self.oracle_connection:
            with self.oracle_connection.cursor() as cur:
                cur.execute(query, params)
            self.oracle_connection.commit()
        else:
            cur = self.sqlite_conn.cursor()
            cur.execute(query, params)
            self.sqlite_conn.commit()

    def execute_batch(self, query: str, param_list: List[tuple]):
        if not param_list:
            return
        if self.mode == "ORACLE_ENTERPRISE" and self.oracle_connection:
            with self.oracle_connection.cursor() as cur:
                cur.executemany(query, param_list)
            self.oracle_connection.commit()
        else:
            cur = self.sqlite_conn.cursor()
            cur.executemany(query, param_list)
            self.sqlite_conn.commit()

db_manager = DatabaseManager.get_instance()

-- ============================================================================
-- BLACKLEDGER ORACLE SQL TRANSACTION VELOCITY & WINDOW FUNCTIONS
-- Script: oracle_sql/04_velocity_analysis.sql
-- Description: True rolling time-frame analytical queries using window functions
--              Tests midnight crossings, simultaneous timestamps, and rapid bursts.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. TRUE ROLLING 2-MINUTE VELOCITY WINDOW (Oracle Window Frame)
-- Calculates the exact count of transactions by the same card in the preceding 120 seconds.
-- Uses: RANGE BETWEEN NUMTODSINTERVAL(120, 'SECOND') PRECEDING AND CURRENT ROW
-- Handles:
--   * Identical timestamps (tied rows processed collectively in RANGE window)
--   * Midnight transitions (23:59:50 -> 00:01:20 seamless timestamp arithmetic)
--   * Arbitrary time gaps (unlike preceding N rows, respects real elapsed wall time)
-- ----------------------------------------------------------------------------
SELECT 
    t.transaction_id,
    t.card_id,
    t.transaction_time,
    t.amount,
    -- 1. Exact count of transactions in the last 120 seconds for this card
    COUNT(*) OVER (
        PARTITION BY t.card_id 
        ORDER BY t.transaction_time 
        RANGE BETWEEN NUMTODSINTERVAL(120, 'SECOND') PRECEDING AND CURRENT ROW
    ) AS rolling_tx_count_2min,
    
    -- 2. Rolling sum of amounts in the last 120 seconds for this card
    SUM(t.amount) OVER (
        PARTITION BY t.card_id 
        ORDER BY t.transaction_time 
        RANGE BETWEEN NUMTODSINTERVAL(120, 'SECOND') PRECEDING AND CURRENT ROW
    ) AS rolling_amount_sum_2min,

    -- 3. Previous transaction timestamp for elapsed time verification
    LAG(t.transaction_time, 1) OVER (
        PARTITION BY t.card_id 
        ORDER BY t.transaction_time
    ) AS prev_transaction_time,

    -- 4. Elapsed seconds since immediate prior transaction on this card (handles midnight)
    ROUND(
        (CAST(t.transaction_time AS DATE) - CAST(LAG(t.transaction_time, 1) OVER (
            PARTITION BY t.card_id 
            ORDER BY t.transaction_time
        ) AS DATE)) * 86400, 2
    ) AS seconds_since_last_txn,

    -- 5. Card sequence index
    ROW_NUMBER() OVER (
        PARTITION BY t.card_id 
        ORDER BY t.transaction_time
    ) AS card_txn_seq_num,

    -- 6. Velocity Rule Trigger (5 or more transactions in 2 minutes)
    CASE 
        WHEN COUNT(*) OVER (
            PARTITION BY t.card_id 
            ORDER BY t.transaction_time 
            RANGE BETWEEN NUMTODSINTERVAL(120, 'SECOND') PRECEDING AND CURRENT ROW
        ) >= 5 THEN 1 
        ELSE 0 
    END AS sql_velocity_flag,
    
    t.actual_fraud
FROM FACT_TRANSACTIONS t
ORDER BY t.card_id, t.transaction_time;

-- ----------------------------------------------------------------------------
-- 2. RULE 3: RAPID HIGH-VALUE TRANSACTION WINDOW (300 SECONDS / 5 MINUTES)
-- Detects >= 3 transactions of amount >= $1,000 within a 5-minute rolling window
-- ----------------------------------------------------------------------------
SELECT 
    t.transaction_id,
    t.card_id,
    t.transaction_time,
    t.amount,
    
    -- Count of qualifying high-value transactions (>= $1000) in preceding 300 seconds
    SUM(CASE WHEN t.amount >= 1000.00 THEN 1 ELSE 0 END) OVER (
        PARTITION BY t.card_id 
        ORDER BY t.transaction_time 
        RANGE BETWEEN NUMTODSINTERVAL(300, 'SECOND') PRECEDING AND CURRENT ROW
    ) AS rolling_high_value_count_5min,

    -- Rapid high value rule flag
    CASE 
        WHEN t.amount >= 1000.00 AND SUM(CASE WHEN t.amount >= 1000.00 THEN 1 ELSE 0 END) OVER (
            PARTITION BY t.card_id 
            ORDER BY t.transaction_time 
            RANGE BETWEEN NUMTODSINTERVAL(300, 'SECOND') PRECEDING AND CURRENT ROW
        ) >= 3 THEN 1
        ELSE 0
    END AS sql_rapid_high_value_flag
FROM FACT_TRANSACTIONS t
ORDER BY t.card_id, t.transaction_time;

-- ----------------------------------------------------------------------------
-- 3. MIDNIGHT CROSSING & SIMULTANEOUS TIMESTAMP AUDIT QUERY
-- Validates edge cases: transactions occurring within 3 minutes of midnight
-- ----------------------------------------------------------------------------
WITH MidnightTxs AS (
    SELECT 
        transaction_id,
        card_id,
        transaction_time,
        amount,
        TO_CHAR(transaction_time, 'HH24:MI:SS') AS time_str,
        COUNT(*) OVER (
            PARTITION BY card_id 
            ORDER BY transaction_time 
            RANGE BETWEEN NUMTODSINTERVAL(120, 'SECOND') PRECEDING AND CURRENT ROW
        ) AS velocity_in_window
    FROM FACT_TRANSACTIONS
    WHERE TO_CHAR(transaction_time, 'HH24:MI') IN ('23:58', '23:59', '00:00', '00:01', '00:02')
)
SELECT * FROM MidnightTxs
ORDER BY card_id, transaction_time;

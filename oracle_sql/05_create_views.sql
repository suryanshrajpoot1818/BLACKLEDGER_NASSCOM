-- ============================================================================
-- BLACKLEDGER ORACLE SQL REUSABLE VIEWS
-- Script: oracle_sql/05_create_views.sql
-- Description: Creates 4 mandatory production views for Dashboards & Power BI
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. VIEW: V_FLAGGED_TRANSACTIONS
-- Comprehensive investigation view joining transactions with triggered rules
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW V_FLAGGED_TRANSACTIONS AS
SELECT 
    t.transaction_id,
    t.card_id,
    c.card_tier,
    t.transaction_time,
    TO_CHAR(t.transaction_time, 'YYYY-MM-DD') AS transaction_date,
    TO_CHAR(t.transaction_time, 'HH24:MI:SS') AS transaction_time_only,
    TO_NUMBER(TO_CHAR(t.transaction_time, 'HH24')) AS transaction_hour,
    t.amount,
    t.merchant_category,
    t.actual_fraud,
    CASE 
        WHEN t.actual_fraud = 1 THEN 'Actual Fraud'
        WHEN t.actual_fraud = 0 THEN 'Actual Legitimate'
        ELSE 'Unlabelled / Unknown'
    END AS actual_fraud_label,
    t.outlier_flag,
    NVL(f.outlier_score, 0.0) AS outlier_score,
    NVL(f.high_amount_flag, 0) AS high_amount_flag,
    NVL(f.velocity_flag, 0) AS velocity_flag,
    NVL(f.rapid_high_value_flag, 0) AS rapid_high_value_flag,
    t.fraud_flag,
    CASE 
        WHEN t.fraud_flag = 1 THEN 'Flagged'
        ELSE 'Not Flagged'
    END AS flag_status,
    NVL(f.fraud_reason, 'No Rules Triggered') AS fraud_reason,
    -- Detection Evaluation Classification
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

-- ----------------------------------------------------------------------------
-- 2. VIEW: V_FRAUD_SUMMARY
-- High-level operational summary KPI metrics for Executive Dashboard
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW V_FRAUD_SUMMARY AS
SELECT 
    COUNT(transaction_id)                                           AS total_transactions,
    ROUND(SUM(amount), 2)                                           AS total_gross_amount,
    ROUND(AVG(amount), 2)                                           AS avg_transaction_amount,
    SUM(CASE WHEN actual_fraud = 1 THEN 1 ELSE 0 END)              AS actual_fraud_count,
    SUM(CASE WHEN actual_fraud = 0 THEN 1 ELSE 0 END)              AS legitimate_count,
    SUM(CASE WHEN fraud_flag = 1 THEN 1 ELSE 0 END)                AS flagged_transactions,
    SUM(CASE WHEN fraud_flag = 0 THEN 1 ELSE 0 END)                AS unflagged_transactions,
    ROUND(
        (SUM(CASE WHEN actual_fraud = 1 THEN 1 ELSE 0 END) / NULLIF(COUNT(transaction_id), 0)) * 100, 
        2
    ) AS fraud_rate_pct,
    ROUND(
        (SUM(CASE WHEN fraud_flag = 1 THEN 1 ELSE 0 END) / NULLIF(COUNT(transaction_id), 0)) * 100, 
        2
    ) AS flag_rate_pct,
    SUM(outlier_flag)                                              AS total_outliers,
    SUM(NVL(high_amount_flag, 0))                                  AS rule1_high_amount_triggers,
    SUM(NVL(velocity_flag, 0))                                     AS rule2_velocity_triggers,
    SUM(NVL(rapid_high_value_flag, 0))                             AS rule3_rapid_high_triggers
FROM V_FLAGGED_TRANSACTIONS;

-- ----------------------------------------------------------------------------
-- 3. VIEW: V_CARD_VELOCITY
-- Rolling window analytical intelligence per card and timestamp
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW V_CARD_VELOCITY AS
SELECT 
    t.transaction_id,
    t.card_id,
    t.transaction_time,
    t.amount,
    -- 120-second rolling count per card
    COUNT(*) OVER (
        PARTITION BY t.card_id 
        ORDER BY t.transaction_time 
        RANGE BETWEEN NUMTODSINTERVAL(120, 'SECOND') PRECEDING AND CURRENT ROW
    ) AS rolling_count_2min,
    -- 120-second rolling amount sum per card
    ROUND(SUM(t.amount) OVER (
        PARTITION BY t.card_id 
        ORDER BY t.transaction_time 
        RANGE BETWEEN NUMTODSINTERVAL(120, 'SECOND') PRECEDING AND CURRENT ROW
    ), 2) AS rolling_sum_2min,
    -- 300-second rolling high value count per card
    SUM(CASE WHEN t.amount >= 1000.00 THEN 1 ELSE 0 END) OVER (
        PARTITION BY t.card_id 
        ORDER BY t.transaction_time 
        RANGE BETWEEN NUMTODSINTERVAL(300, 'SECOND') PRECEDING AND CURRENT ROW
    ) AS rolling_high_value_count_5min,
    -- Time elapsed from immediate prior transaction on same card
    ROUND(
        (CAST(t.transaction_time AS DATE) - CAST(LAG(t.transaction_time, 1) OVER (
            PARTITION BY t.card_id 
            ORDER BY t.transaction_time
        ) AS DATE)) * 86400, 2
    ) AS seconds_since_prev_txn,
    t.fraud_flag,
    t.actual_fraud
FROM FACT_TRANSACTIONS t;

-- ----------------------------------------------------------------------------
-- 4. VIEW: V_FRAUD_PERFORMANCE
-- Supervised evaluation metrics comparing predictions against ground-truth labels
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW V_FRAUD_PERFORMANCE AS
WITH MatrixCounts AS (
    SELECT 
        COUNT(*) AS total_labeled,
        SUM(CASE WHEN actual_fraud = 1 AND fraud_flag = 1 THEN 1 ELSE 0 END) AS tp,
        SUM(CASE WHEN actual_fraud = 0 AND fraud_flag = 1 THEN 1 ELSE 0 END) AS fp,
        SUM(CASE WHEN actual_fraud = 0 AND fraud_flag = 0 THEN 1 ELSE 0 END) AS tn,
        SUM(CASE WHEN actual_fraud = 1 AND fraud_flag = 0 THEN 1 ELSE 0 END) AS fn
    FROM FACT_TRANSACTIONS
    WHERE actual_fraud IN (0, 1)
)
SELECT 
    total_labeled,
    tp,
    fp,
    tn,
    fn,
    -- Precision = TP / (TP + FP)
    ROUND(tp / NULLIF(tp + fp, 0), 4) AS precision,
    -- Recall = TP / (TP + FN)
    ROUND(tp / NULLIF(tp + fn, 0), 4) AS recall,
    -- False Positive Rate = FP / (FP + TN)
    ROUND(fp / NULLIF(fp + tn, 0), 4) AS false_positive_rate,
    -- Specificity = TN / (TN + FP)
    ROUND(tn / NULLIF(tn + fp, 0), 4) AS specificity,
    -- F1 Score
    ROUND(
        2 * ( (tp / NULLIF(tp + fp, 0)) * (tp / NULLIF(tp + fn, 0)) ) / 
        NULLIF((tp / NULLIF(tp + fp, 0)) + (tp / NULLIF(tp + fn, 0)), 0), 
        4
    ) AS f1_score
FROM MatrixCounts;

COMMIT;

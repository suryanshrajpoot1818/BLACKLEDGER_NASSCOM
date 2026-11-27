-- ============================================================================
-- BLACKLEDGER ORACLE SQL ANALYTICAL FRAUD QUERIES
-- Script: oracle_sql/03_fraud_queries.sql
-- Description: Business analytics, pattern recognition, and aggregations
--              Demonstrates: GROUP BY, HAVING, CASE WHEN, JOIN, Subqueries, etc.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. HOURLY FRAUD DISTRIBUTION & ATTACK PATTERNS
-- Analyzes peak transaction hours and calculates fraud concentrations
-- ----------------------------------------------------------------------------
SELECT 
    TO_NUMBER(TO_CHAR(t.transaction_time, 'HH24')) AS transaction_hour,
    COUNT(t.transaction_id)                         AS total_transactions,
    SUM(CASE WHEN t.actual_fraud = 1 THEN 1 ELSE 0 END) AS actual_fraud_count,
    SUM(CASE WHEN t.fraud_flag = 1 THEN 1 ELSE 0 END)   AS flagged_fraud_count,
    ROUND(AVG(t.amount), 2)                         AS avg_amount,
    ROUND(
        (SUM(CASE WHEN t.actual_fraud = 1 THEN 1 ELSE 0 END) / NULLIF(COUNT(t.transaction_id), 0)) * 100, 
        2
    ) AS hourly_fraud_rate_pct
FROM FACT_TRANSACTIONS t
GROUP BY TO_NUMBER(TO_CHAR(t.transaction_time, 'HH24'))
ORDER BY transaction_hour;

-- ----------------------------------------------------------------------------
-- 2. HIGH-RISK CARDS IDENTIFICATION (HAVING Clause & Multi-Rule Joins)
-- Identifies cards with repeated suspicious flags across merchant categories
-- ----------------------------------------------------------------------------
SELECT 
    c.card_id,
    c.card_tier,
    COUNT(t.transaction_id)                     AS total_card_txns,
    SUM(t.amount)                               AS total_spend,
    SUM(f.high_amount_flag)                     AS high_amount_triggers,
    SUM(f.velocity_flag)                        AS velocity_triggers,
    SUM(f.rapid_high_value_flag)                AS rapid_high_value_triggers,
    MAX(f.outlier_score)                        AS peak_outlier_score,
    SUM(CASE WHEN t.actual_fraud = 1 THEN 1 ELSE 0 END) AS confirmed_fraud_events
FROM DIM_CARD c
JOIN FACT_TRANSACTIONS t ON c.card_id = t.card_id
JOIN FACT_FRAUD_DETECTION f ON t.transaction_id = f.transaction_id
GROUP BY c.card_id, c.card_tier
HAVING (SUM(f.velocity_flag) > 0 OR SUM(f.rapid_high_value_flag) > 0 OR SUM(f.high_amount_flag) >= 2)
ORDER BY confirmed_fraud_events DESC, total_spend DESC;

-- ----------------------------------------------------------------------------
-- 3. AMOUNT BUCKET RISK PROFILING (Subqueries & CASE WHEN)
-- Segregates transactions into discrete financial value tiers
-- ----------------------------------------------------------------------------
SELECT 
    amount_tier,
    COUNT(*) AS tx_count,
    SUM(CASE WHEN actual_fraud = 1 THEN 1 ELSE 0 END) AS fraud_tx_count,
    SUM(CASE WHEN fraud_flag = 1 THEN 1 ELSE 0 END)   AS flagged_tx_count,
    ROUND(AVG(amount), 2) AS tier_avg_amount,
    ROUND((SUM(CASE WHEN actual_fraud = 1 THEN 1 ELSE 0 END) / COUNT(*)) * 100, 2) AS tier_fraud_pct
FROM (
    SELECT 
        transaction_id,
        amount,
        actual_fraud,
        fraud_flag,
        CASE 
            WHEN amount < 50.00 THEN '1. Micro (< $50)'
            WHEN amount BETWEEN 50.00 AND 249.99 THEN '2. Standard ($50 - $250)'
            WHEN amount BETWEEN 250.00 AND 999.99 THEN '3. Elevated ($250 - $1000)'
            WHEN amount BETWEEN 1000.00 AND 2499.99 THEN '4. High ($1000 - $2500)'
            ELSE '5. Critical Outlier (>= $2500)'
        END AS amount_tier
    FROM FACT_TRANSACTIONS
) TieredData
GROUP BY amount_tier
ORDER BY amount_tier;

-- ----------------------------------------------------------------------------
-- 4. MERCHANT CATEGORY FRAUD EXPOSURE (Aggregate Functions & Joins)
-- ----------------------------------------------------------------------------
SELECT 
    t.merchant_category,
    COUNT(t.transaction_id) AS tx_volume,
    ROUND(SUM(t.amount), 2) AS gross_volume,
    SUM(CASE WHEN t.fraud_flag = 1 THEN 1 ELSE 0 END) AS flagged_count,
    SUM(CASE WHEN t.actual_fraud = 1 THEN 1 ELSE 0 END) AS actual_fraud_count,
    ROUND(
        (SUM(CASE WHEN t.actual_fraud = 1 THEN 1 ELSE 0 END) / COUNT(t.transaction_id)) * 100, 
        2
    ) AS category_fraud_rate_pct
FROM FACT_TRANSACTIONS t
GROUP BY t.merchant_category
ORDER BY actual_fraud_count DESC, gross_volume DESC;

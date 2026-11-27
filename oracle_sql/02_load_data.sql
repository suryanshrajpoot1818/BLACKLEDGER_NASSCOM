-- ============================================================================
-- BLACKLEDGER ORACLE SQL DATA INGESTION & SEED SCRIPT
-- Script: oracle_sql/02_load_data.sql
-- Description: Ingests dimension records, populated calendar dates, and sample data
-- ============================================================================

-- 1. Populate DIM_DATE with calendar dates around transaction timeline
INSERT INTO DIM_DATE (date_key, full_date, day_of_month, day_name, month_number, month_name, calendar_year, is_weekend)
SELECT 
    TO_NUMBER(TO_CHAR(d, 'YYYYMMDD')) AS date_key,
    d AS full_date,
    TO_NUMBER(TO_CHAR(d, 'DD')) AS day_of_month,
    TRIM(TO_CHAR(d, 'DAY')) AS day_name,
    TO_NUMBER(TO_CHAR(d, 'MM')) AS month_number,
    TRIM(TO_CHAR(d, 'MONTH')) AS month_name,
    TO_NUMBER(TO_CHAR(d, 'YYYY')) AS calendar_year,
    CASE WHEN TO_CHAR(d, 'DY', 'NLS_DATE_LANGUAGE=ENGLISH') IN ('SAT', 'SUN') THEN 'Y' ELSE 'N' END AS is_weekend
FROM (
    SELECT TO_DATE('2026-11-20', 'YYYY-MM-DD') + LEVEL - 1 AS d
    FROM DUAL
    CONNECT BY LEVEL <= 30
) calendar_generator
WHERE NOT EXISTS (
    SELECT 1 FROM DIM_DATE WHERE date_key = TO_NUMBER(TO_CHAR(d, 'YYYYMMDD'))
);

COMMIT;

-- 2. Populate Sample Cards in DIM_CARD
MERGE INTO DIM_CARD target
USING (
    SELECT 'CARD-' || LPAD(LEVEL, 4, '0') AS card_id,
           CASE WHEN MOD(LEVEL, 3) = 0 THEN 'PLATINUM' WHEN MOD(LEVEL, 2) = 0 THEN 'GOLD' ELSE 'STANDARD' END AS card_tier,
           CASE WHEN MOD(LEVEL, 4) = 0 THEN 'DEBIT' ELSE 'CREDIT' END AS card_type
    FROM DUAL
    CONNECT BY LEVEL <= 200
) source
ON (target.card_id = source.card_id)
WHEN NOT MATCHED THEN
    INSERT (card_id, card_type, card_tier)
    VALUES (source.card_id, source.card_type, source.card_tier);

-- 3. Ingestion Procedure for external data or staging tables
-- In production, SQL*Loader (sqlldr) or External Tables (ORGANIZATION EXTERNAL)
-- are used to batch-load raw CSVs directly into FACT_TRANSACTIONS.
-- Below is the stored procedure for loading staged records:

CREATE OR REPLACE PROCEDURE SP_INGEST_TRANSACTION (
    p_transaction_id      IN VARCHAR2,
    p_card_id             IN VARCHAR2,
    p_timestamp_str       IN VARCHAR2,
    p_amount              IN NUMBER,
    p_merchant_category   IN VARCHAR2,
    p_actual_fraud        IN NUMBER,
    p_high_amount_flag    IN NUMBER,
    p_velocity_flag       IN NUMBER,
    p_rapid_high_flag     IN NUMBER,
    p_outlier_flag        IN NUMBER,
    p_outlier_score       IN NUMBER,
    p_fraud_flag          IN NUMBER,
    p_fraud_reason        IN VARCHAR2
) IS
    v_timestamp TIMESTAMP;
    v_date_key  NUMBER(8);
BEGIN
    v_timestamp := TO_TIMESTAMP(p_timestamp_str, 'YYYY-MM-DD HH24:MI:SS');
    v_date_key  := TO_NUMBER(TO_CHAR(v_timestamp, 'YYYYMMDD'));

    -- Ensure card exists in DIM_CARD
    MERGE INTO DIM_CARD d
    USING (SELECT p_card_id AS card_id FROM DUAL) s
    ON (d.card_id = s.card_id)
    WHEN NOT MATCHED THEN
        INSERT (card_id, card_type, card_tier) VALUES (p_card_id, 'CREDIT', 'STANDARD');

    -- Insert into FACT_TRANSACTIONS
    INSERT INTO FACT_TRANSACTIONS (
        transaction_id, card_id, transaction_time, amount, merchant_category, 
        actual_fraud, outlier_flag, fraud_flag, date_key
    ) VALUES (
        p_transaction_id, p_card_id, v_timestamp, p_amount, p_merchant_category,
        p_actual_fraud, p_outlier_flag, p_fraud_flag, v_date_key
    );

    -- Insert into FACT_FRAUD_DETECTION
    INSERT INTO FACT_FRAUD_DETECTION (
        transaction_id, high_amount_flag, velocity_flag, rapid_high_value_flag,
        outlier_flag, outlier_score, fraud_reason
    ) VALUES (
        p_transaction_id, p_high_amount_flag, p_velocity_flag, p_rapid_high_flag,
        p_outlier_flag, p_outlier_score, p_fraud_reason
    );

    COMMIT;
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        RAISE;
END SP_INGEST_TRANSACTION;
/

COMMIT;

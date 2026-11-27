import React, { useState, useEffect } from 'react';
import { Database, Shield, Server, RefreshCw, CheckCircle2, AlertTriangle, Key } from 'lucide-react';
import { apiService } from '../services/api';

export const SettingsPage: React.FC = () => {
  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const fetchHealth = () => {
    setLoading(true);
    apiService
      .getHealth()
      .then((res) => {
        setHealth(res);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchHealth();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h1 className="text-xl font-heading font-bold text-text-primary uppercase tracking-wide flex items-center gap-2">
            SYSTEM ARCHITECTURE & DATABASE SETTINGS
          </h1>
          <p className="text-xs font-mono text-text-secondary mt-0.5">
            Database connectors, environment configuration, and operational diagnostics
          </p>
        </div>

        <button
          onClick={fetchHealth}
          className="flex items-center space-x-1.5 px-3 py-1.5 bg-bg-surface hover:bg-bg-surfaceHover border border-border text-text-primary text-xs font-mono rounded-sm transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh System Health</span>
        </button>
      </div>

      {/* Database Integration Card */}
      <div className="bg-bg-surface border border-border p-6 rounded-sm shadow-terminal space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center space-x-2">
            <Database className="w-5 h-5 text-accent-orange" />
            <h3 className="text-sm font-heading font-bold text-text-primary uppercase tracking-wide">
              Relational Storage Backend
            </h3>
          </div>
          <span className="px-2.5 py-0.5 bg-accent-lime/10 border border-accent-lime/40 text-accent-lime text-xs font-mono font-bold rounded-sm">
            {health?.database?.mode || 'LOCAL_DEVELOPMENT_SQLITE'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-4 bg-bg-secondary border border-border rounded-sm">
            <span className="text-text-muted uppercase text-[10px] block mb-1">Oracle Enterprise Configuration</span>
            <div className="space-y-1.5 text-text-secondary">
              <div>DSN: <span className="text-text-primary">{health?.database?.oracle_dsn || 'localhost:1521/XEPDB1'}</span></div>
              <div>User: <span className="text-text-primary">{health?.database?.oracle_user || 'blackledger_admin'}</span></div>
              <div>Status: {health?.database?.is_oracle_live ? (
                <span className="text-accent-lime font-bold">CONNECTED & SYNCHRONIZED</span>
              ) : (
                <span className="text-accent-orange">LOCAL DEVELOPMENT MODE ACTIVE</span>
              )}</div>
            </div>
          </div>

          <div className="p-4 bg-bg-secondary border border-border rounded-sm">
            <span className="text-text-muted uppercase text-[10px] block mb-1">Local Development Engine</span>
            <div className="space-y-1.5 text-text-secondary">
              <div>Engine: <span className="text-text-primary">SQLite Embedded (Star Schema)</span></div>
              <div>Database File: <span className="text-text-primary truncate block">{health?.database?.local_database || 'blackledger_local.db'}</span></div>
              <div>Tables: <span className="text-accent-lime font-bold">FACT_TRANSACTIONS, DIM_CARD, DIM_DATE, FACT_FRAUD_DETECTION</span></div>
            </div>
          </div>
        </div>

        <div className="p-4 bg-bg-main border border-border rounded-sm text-xs font-mono text-text-secondary leading-relaxed">
          <span className="text-accent-lime font-bold block mb-1">PRODUCTION GOVERNANCE NOTE:</span>
          When deployed against a live Oracle Database instance, set <code className="text-text-primary">ORACLE_PASSWORD</code> in <code className="text-text-primary">backend/.env</code>. All SQL DDL, DML, window functions, and views located in <code className="text-text-primary">oracle_sql/</code> are 100% compliant with Oracle 19c / 21c / 23c enterprise engines.
        </div>
      </div>

      {/* Security & Token Policy */}
      <div className="bg-bg-surface border border-border p-6 rounded-sm shadow-terminal">
        <h3 className="text-xs font-mono font-bold text-text-primary uppercase tracking-wide mb-3 pb-2 border-b border-border flex items-center gap-2">
          <Key className="w-4 h-4 text-accent-lime" />
          Security & Compliance Policy
        </h3>
        <p className="text-xs text-text-secondary leading-relaxed font-mono">
          - Financial Credentials Masking: No raw card numbers or authentication secrets are exposed in API payloads or telemetry logs.<br />
          - Idempotent Ingestion: Reloading datasets cleans existing transaction facts while preserving schema constraints.<br />
          - Dual Evaluation Mode: Unsupervised transactions with unknown ground truth are quarantined to avoid biasing statistical classification rates.
        </p>
      </div>
    </div>
  );
};

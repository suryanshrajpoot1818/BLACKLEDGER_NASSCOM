import React, { useState, useEffect } from 'react';
import { Zap, Database, Clock, ShieldAlert, Code2, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { apiService } from '../services/api';
import { VelocityInsights } from '../types';

export const VelocityPage: React.FC = () => {
  const [velocity, setVelocity] = useState<VelocityInsights | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeCodeTab, setActiveCodeTab] = useState<'rolling' | 'rapid' | 'midnight'>('rolling');

  useEffect(() => {
    setLoading(true);
    apiService
      .getVelocity()
      .then((res) => {
        setVelocity(res);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const rollingSQL = `-- ORACLE SQL WINDOW FUNCTION: TRUE ROLLING 2-MINUTE VELOCITY
SELECT 
    t.transaction_id,
    t.card_id,
    t.transaction_time,
    t.amount,
    -- Exact count of transactions by this card in the preceding 120 seconds
    COUNT(*) OVER (
        PARTITION BY t.card_id 
        ORDER BY t.transaction_time 
        RANGE BETWEEN NUMTODSINTERVAL(120, 'SECOND') PRECEDING AND CURRENT ROW
    ) AS rolling_count_2min,
    
    -- Rolling expenditure sum within same 120-second window
    SUM(t.amount) OVER (
        PARTITION BY t.card_id 
        ORDER BY t.transaction_time 
        RANGE BETWEEN NUMTODSINTERVAL(120, 'SECOND') PRECEDING AND CURRENT ROW
    ) AS rolling_sum_2min,

    -- Velocity Flag Trigger (Threshold >= 5 transactions)
    CASE 
        WHEN COUNT(*) OVER (
            PARTITION BY t.card_id 
            ORDER BY t.transaction_time 
            RANGE BETWEEN NUMTODSINTERVAL(120, 'SECOND') PRECEDING AND CURRENT ROW
        ) >= 5 THEN 1 ELSE 0 
    END AS velocity_flag
FROM FACT_TRANSACTIONS t;`;

  const rapidHighSQL = `-- ORACLE SQL: RULE 3 RAPID HIGH-VALUE CLUSTERING (5 MINUTES)
SELECT 
    t.transaction_id,
    t.card_id,
    t.transaction_time,
    t.amount,
    
    -- Count of qualifying transactions (amount >= $1,000) in preceding 300 seconds
    SUM(CASE WHEN t.amount >= 1000.00 THEN 1 ELSE 0 END) OVER (
        PARTITION BY t.card_id 
        ORDER BY t.transaction_time 
        RANGE BETWEEN NUMTODSINTERVAL(300, 'SECOND') PRECEDING AND CURRENT ROW
    ) AS rolling_high_value_count_5min,

    -- Rapid high-value trigger (>= 3 qualifying charges in 5 minutes)
    CASE 
        WHEN t.amount >= 1000.00 AND SUM(CASE WHEN t.amount >= 1000.00 THEN 1 ELSE 0 END) OVER (
            PARTITION BY t.card_id 
            ORDER BY t.transaction_time 
            RANGE BETWEEN NUMTODSINTERVAL(300, 'SECOND') PRECEDING AND CURRENT ROW
        ) >= 3 THEN 1 ELSE 0
    END AS rapid_high_value_flag
FROM FACT_TRANSACTIONS t;`;

  const midnightSQL = `-- ORACLE SQL: MIDNIGHT CROSSOVER & ELAPSED TIME VERIFICATION
SELECT 
    transaction_id,
    card_id,
    transaction_time,
    -- Elapsed seconds from prior transaction on same card across midnight
    ROUND(
        (CAST(transaction_time AS DATE) - CAST(LAG(transaction_time) OVER (
            PARTITION BY card_id ORDER BY transaction_time
        ) AS DATE)) * 86400, 2
    ) AS elapsed_seconds_across_midnight,
    
    COUNT(*) OVER (
        PARTITION BY card_id 
        ORDER BY transaction_time 
        RANGE BETWEEN NUMTODSINTERVAL(120, 'SECOND') PRECEDING AND CURRENT ROW
    ) AS rolling_window_count
FROM FACT_TRANSACTIONS
WHERE TO_CHAR(transaction_time, 'HH24:MI') IN ('23:59', '00:00', '00:01', '00:02');`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h1 className="text-xl font-heading font-bold text-text-primary uppercase tracking-wide flex items-center gap-2">
            TRANSACTION VELOCITY & ORACLE SQL WINDOW FUNCTIONS
          </h1>
          <p className="text-xs font-mono text-text-secondary mt-0.5">
            Rolling time-frame burst telemetry, concurrent terminal swipes, and midnight boundary handling
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs font-mono">
          <span className="px-2.5 py-1 bg-accent-lime/10 border border-accent-lime/40 text-accent-lime font-bold rounded-sm">
            THRESHOLD: &gt;= {velocity?.velocity_rule_threshold || 5} TX / 2 MIN
          </span>
        </div>
      </div>

      {/* Velocity Architecture Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 bg-bg-surface border border-border rounded-sm">
          <div className="flex items-center gap-2 text-xs font-mono text-accent-lime mb-2 font-bold uppercase">
            <Zap className="w-4 h-4" /> True Wall-Clock Window
          </div>
          <p className="text-xs text-text-secondary leading-relaxed">
            Uses Oracle <code className="text-accent-lime font-mono">RANGE BETWEEN NUMTODSINTERVAL(120, 'SECOND')</code> instead of row counts. An idle card swiped once today and once yesterday is never falsely flagged.
          </p>
        </div>

        <div className="p-5 bg-bg-surface border border-border rounded-sm">
          <div className="flex items-center gap-2 text-xs font-mono text-accent-orange mb-2 font-bold uppercase">
            <Clock className="w-4 h-4" /> Midnight Crossover Proof
          </div>
          <p className="text-xs text-text-secondary leading-relaxed">
            Standard timestamp arithmetic handles transitions from <code className="text-text-primary font-mono">23:59:50</code> to <code className="text-text-primary font-mono">00:01:20</code> without resetting counters at the 24-hour rollover.
          </p>
        </div>

        <div className="p-5 bg-bg-surface border border-border rounded-sm">
          <div className="flex items-center gap-2 text-xs font-mono text-accent-coral mb-2 font-bold uppercase">
            <ShieldAlert className="w-4 h-4" /> Simultaneous Swipes
          </div>
          <p className="text-xs text-text-secondary leading-relaxed">
            When cards are tested across multiple terminals at the exact same second, peer rows are aggregated within the identical window range frame.
          </p>
        </div>
      </div>

      {/* Interactive SQL Window Code Viewer */}
      <div className="bg-bg-surface border border-border rounded-sm overflow-hidden shadow-terminal">
        <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-bg-secondary text-xs font-mono">
          <div className="flex items-center space-x-2">
            <Code2 className="w-4 h-4 text-accent-lime" />
            <span className="font-bold text-text-primary">ORACLE SQL IMPLEMENTATION SCRIPT</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveCodeTab('rolling')}
              className={`px-2.5 py-1 rounded-sm transition-colors ${
                activeCodeTab === 'rolling'
                  ? 'bg-accent-lime/10 border border-accent-lime text-accent-lime font-bold'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Rolling 2-Min Window
            </button>
            <button
              onClick={() => setActiveCodeTab('rapid')}
              className={`px-2.5 py-1 rounded-sm transition-colors ${
                activeCodeTab === 'rapid'
                  ? 'bg-accent-orange/10 border border-accent-orange text-accent-orange font-bold'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Rapid High-Value (5-Min)
            </button>
            <button
              onClick={() => setActiveCodeTab('midnight')}
              className={`px-2.5 py-1 rounded-sm transition-colors ${
                activeCodeTab === 'midnight'
                  ? 'bg-accent-coral/10 border border-accent-coral text-accent-coral font-bold'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Midnight Crossover
            </button>
          </div>
        </div>

        <pre className="p-5 text-xs font-mono text-text-primary overflow-x-auto bg-bg-main leading-relaxed">
          {activeCodeTab === 'rolling' && rollingSQL}
          {activeCodeTab === 'rapid' && rapidHighSQL}
          {activeCodeTab === 'midnight' && midnightSQL}
        </pre>
      </div>

      {/* High-Velocity Card Entities Table */}
      <div className="bg-bg-surface border border-border rounded-sm overflow-hidden shadow-terminal">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div>
            <h3 className="text-xs font-mono font-bold text-text-primary uppercase tracking-wide">
              Top High-Velocity Card Entities in Active Dataset
            </h3>
            <p className="text-[11px] font-mono text-text-secondary mt-0.5">
              Cards exhibiting clustered transaction frequencies within rolling 120-second intervals
            </p>
          </div>
          <span className="text-xs font-mono text-accent-orange font-bold">
            Max Burst Detected: {velocity?.max_velocity_detected || 0} Txns
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-bg-secondary text-text-secondary uppercase tracking-wider border-b border-border">
              <tr>
                <th className="py-2.5 px-4">CARD ID</th>
                <th className="py-2.5 px-4">MAX 2-MIN ROLLING TX</th>
                <th className="py-2.5 px-4">TOTAL CARD TRANSACTIONS</th>
                <th className="py-2.5 px-4">FLAGGED TX COUNT</th>
                <th className="py-2.5 px-4">GROSS SPEND ($)</th>
                <th className="py-2.5 px-4">VELOCITY THRESHOLD VIOLATION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-text-muted animate-pulse">
                    COMPUTING ROLLING VELOCITY PARTITIONS...
                  </td>
                </tr>
              ) : !velocity || velocity.high_velocity_cards.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-text-muted">
                    No card-level velocity bursts recorded.
                  </td>
                </tr>
              ) : (
                velocity.high_velocity_cards.map((card) => (
                  <tr key={card.card_id} className="hover:bg-bg-surfaceHover transition-colors">
                    <td className="py-2.5 px-4 font-bold text-text-primary">
                      {card.card_id}
                    </td>
                    <td className="py-2.5 px-4 font-bold text-accent-orange">
                      {card.max_rolling_count_2min} transactions
                    </td>
                    <td className="py-2.5 px-4 text-text-secondary">
                      {card.total_card_txns} total
                    </td>
                    <td className="py-2.5 px-4 text-accent-coral font-bold">
                      {card.flagged_count} flagged
                    </td>
                    <td className="py-2.5 px-4 text-text-primary">
                      ${card.total_spend.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-4">
                      {card.max_rolling_count_2min >= (velocity?.velocity_rule_threshold || 5) ? (
                        <span className="inline-flex items-center gap-1 text-accent-coral font-bold">
                          <AlertTriangle className="w-3.5 h-3.5" /> CRITICAL BURST ATTACK
                        </span>
                      ) : (
                        <span className="text-accent-lime inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Normal Activity
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

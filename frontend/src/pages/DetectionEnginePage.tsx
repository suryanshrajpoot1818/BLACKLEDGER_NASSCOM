import React, { useState } from 'react';
import { ShieldCheck, Sliders, CheckCircle2, AlertTriangle, ArrowRight, Layers, HelpCircle } from 'lucide-react';
import { apiService } from '../services/api';

interface DetectionEnginePageProps {
  onRefreshAll: () => void;
}

export const DetectionEnginePage: React.FC<DetectionEnginePageProps> = ({ onRefreshAll }) => {
  const [highAmountThreshold, setHighAmountThreshold] = useState<number>(2500);
  const [velocityCount, setVelocityCount] = useState<number>(5);
  const [velocitySeconds, setVelocitySeconds] = useState<number>(120);
  const [rapidHighCount, setRapidHighCount] = useState<number>(3);
  const [rapidHighAmount, setRapidHighAmount] = useState<number>(1000);
  const [iqrMultiplier, setIqrMultiplier] = useState<number>(1.5);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiService.updateFraudRules({
        high_amount_threshold: highAmountThreshold,
        velocity_count: velocityCount,
        velocity_window_seconds: velocitySeconds,
        rapid_high_count: rapidHighCount,
        rapid_high_min_amount: rapidHighAmount,
        iqr_multiplier: iqrMultiplier,
      });
      setSuccessMsg(true);
      setTimeout(() => setSuccessMsg(false), 3000);
      onRefreshAll();
    } catch (err: any) {
      alert(`Error updating rules: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h1 className="text-xl font-heading font-bold text-text-primary uppercase tracking-wide flex items-center gap-2">
            FRAUD DETECTION ENGINE & RULE CONFIGURATION
          </h1>
          <p className="text-xs font-mono text-text-secondary mt-0.5">
            Configure analytical thresholds, velocity time horizons, and statistical outlier multipliers
          </p>
        </div>

        {successMsg && (
          <div className="flex items-center space-x-1.5 px-3 py-1 bg-accent-lime/10 border border-accent-lime/40 text-accent-lime text-xs font-mono rounded-sm">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Rules Applied & Rescored Successfully</span>
          </div>
        )}
      </div>

      {/* Rules Explanatory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 bg-bg-surface border border-border rounded-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-xs font-bold text-accent-lime uppercase">
              RULE 1: HIGH TRANSACTION AMOUNT
            </span>
          </div>
          <p className="text-xs text-text-secondary leading-relaxed">
            Flags any transaction whose monetary value meets or exceeds the defined absolute threshold ($2,500.00 default) or 99.5th percentile.
          </p>
        </div>

        <div className="p-5 bg-bg-surface border border-border rounded-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-xs font-bold text-accent-orange uppercase">
              RULE 2: TRANSACTION VELOCITY
            </span>
          </div>
          <p className="text-xs text-text-secondary leading-relaxed">
            Detects card frequency bursts where the exact same card identifier is charged &gt;= N times within a rolling window of W seconds (120s default).
          </p>
        </div>

        <div className="p-5 bg-bg-surface border border-border rounded-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-xs font-bold text-accent-coral uppercase">
              RULE 3: RAPID HIGH-VALUE
            </span>
          </div>
          <p className="text-xs text-text-secondary leading-relaxed">
            Detects clustering of high-value charges (amount &gt;= $1,000.00 default) occurring &gt;= M times within 300 seconds (5 minutes).
          </p>
        </div>
      </div>

      {/* Configuration Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-bg-surface border border-border p-6 rounded-sm shadow-terminal space-y-6"
      >
        <div className="border-b border-border pb-3">
          <h3 className="text-xs font-mono font-bold text-text-primary uppercase tracking-wide">
            Live Threshold Parameters
          </h3>
          <p className="text-[11px] font-mono text-text-secondary mt-0.5">
            Changes take immediate effect across backend database views, KPIs, and confusion matrices
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-xs font-mono">
          <div>
            <label className="text-text-primary font-bold block mb-1">
              High Amount Threshold ($)
            </label>
            <input
              type="number"
              value={highAmountThreshold}
              onChange={(e) => setHighAmountThreshold(parseFloat(e.target.value))}
              className="w-full bg-bg-main border border-border px-3 py-2 text-text-primary rounded-sm outline-none focus:border-accent-lime"
            />
            <span className="text-[10px] text-text-muted mt-1 block">Default: $2,500.00</span>
          </div>

          <div>
            <label className="text-text-primary font-bold block mb-1">
              Velocity Burst Count (Txns)
            </label>
            <input
              type="number"
              value={velocityCount}
              onChange={(e) => setVelocityCount(parseInt(e.target.value))}
              className="w-full bg-bg-main border border-border px-3 py-2 text-text-primary rounded-sm outline-none focus:border-accent-lime"
            />
            <span className="text-[10px] text-text-muted mt-1 block">Default: 5 transactions</span>
          </div>

          <div>
            <label className="text-text-primary font-bold block mb-1">
              Velocity Window Horizon (Seconds)
            </label>
            <input
              type="number"
              value={velocitySeconds}
              onChange={(e) => setVelocitySeconds(parseInt(e.target.value))}
              className="w-full bg-bg-main border border-border px-3 py-2 text-text-primary rounded-sm outline-none focus:border-accent-lime"
            />
            <span className="text-[10px] text-text-muted mt-1 block">Default: 120 seconds (2 mins)</span>
          </div>

          <div>
            <label className="text-text-primary font-bold block mb-1">
              Rapid High-Value Count
            </label>
            <input
              type="number"
              value={rapidHighCount}
              onChange={(e) => setRapidHighCount(parseInt(e.target.value))}
              className="w-full bg-bg-main border border-border px-3 py-2 text-text-primary rounded-sm outline-none focus:border-accent-lime"
            />
            <span className="text-[10px] text-text-muted mt-1 block">Default: 3 qualifying transactions</span>
          </div>

          <div>
            <label className="text-text-primary font-bold block mb-1">
              Rapid High Min Amount ($)
            </label>
            <input
              type="number"
              value={rapidHighAmount}
              onChange={(e) => setRapidHighAmount(parseFloat(e.target.value))}
              className="w-full bg-bg-main border border-border px-3 py-2 text-text-primary rounded-sm outline-none focus:border-accent-lime"
            />
            <span className="text-[10px] text-text-muted mt-1 block">Default: $1,000.00</span>
          </div>

          <div>
            <label className="text-text-primary font-bold block mb-1">
              IQR Outlier Multiplier
            </label>
            <input
              type="number"
              step="0.1"
              value={iqrMultiplier}
              onChange={(e) => setIqrMultiplier(parseFloat(e.target.value))}
              className="w-full bg-bg-main border border-border px-3 py-2 text-text-primary rounded-sm outline-none focus:border-accent-lime"
            />
            <span className="text-[10px] text-text-muted mt-1 block">Default: 1.5 (Tukey Standard)</span>
          </div>
        </div>

        <div className="flex items-center justify-end pt-4 border-t border-border">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center space-x-2 px-6 py-2.5 bg-accent-lime hover:bg-accent-limeHover text-bg-main font-mono text-xs font-bold uppercase rounded-sm shadow-lime-glow transition-all disabled:opacity-50"
          >
            <span>{loading ? 'Evaluating Engine...' : 'Commit & Re-evaluate Ledger'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};

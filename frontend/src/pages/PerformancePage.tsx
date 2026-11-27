import React, { useState } from 'react';
import {
  BarChart2,
  Sliders,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  RotateCcw,
} from 'lucide-react';
import { PerformanceReport, ExecutiveKPIs } from '../types';
import { ConfusionMatrixWidget } from '../components/ConfusionMatrixWidget';
import { apiService } from '../services/api';

interface PerformancePageProps {
  performance: PerformanceReport | null;
  kpis: ExecutiveKPIs | null;
  onRefreshAll: () => void;
}

export const PerformancePage: React.FC<PerformancePageProps> = ({
  performance,
  kpis,
  onRefreshAll,
}) => {
  // Threshold tuning state
  const [highAmountThreshold, setHighAmountThreshold] = useState<number>(2500);
  const [velocityCount, setVelocityCount] = useState<number>(5);
  const [velocitySeconds, setVelocitySeconds] = useState<number>(120);
  const [rapidHighCount, setRapidHighCount] = useState<number>(3);
  const [rapidHighAmount, setRapidHighAmount] = useState<number>(1000);
  const [iqrMultiplier, setIqrMultiplier] = useState<number>(1.5);
  const [tuningLoading, setTuningLoading] = useState(false);

  const handleApplyTuning = async (e: React.FormEvent) => {
    e.preventDefault();
    setTuningLoading(true);
    try {
      await apiService.updateFraudRules({
        high_amount_threshold: highAmountThreshold,
        velocity_count: velocityCount,
        velocity_window_seconds: velocitySeconds,
        rapid_high_count: rapidHighCount,
        rapid_high_min_amount: rapidHighAmount,
        iqr_multiplier: iqrMultiplier,
      });
      onRefreshAll();
    } catch (err: any) {
      alert(`Error updating detection rules: ${err.message}`);
    } finally {
      setTuningLoading(false);
    }
  };

  if (!performance || !performance.has_labels) {
    return (
      <div className="p-8 text-center font-mono text-sm text-text-muted">
        NO SUPERVISED GROUND-TRUTH LABELS AVAILABLE FOR EVALUATION.
      </div>
    );
  }

  const comp = performance.rule_comparison;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h1 className="text-xl font-heading font-bold text-text-primary uppercase tracking-wide">
            RULE PERFORMANCE & MODEL ACCREDITATION
          </h1>
          <p className="text-xs font-mono text-text-secondary mt-0.5">
            Supervised metric validation, confusion matrix trade-offs, and rule threshold simulation
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs font-mono text-text-muted">
          <span>EVALUATED LABELED SAMPLES:</span>
          <span className="font-bold text-accent-lime">
            {performance.labeled_records_evaluated.toLocaleString()} ({performance.label_coverage_pct}%)
          </span>
        </div>
      </div>

      {/* Primary Confusion Matrix Widget */}
      <ConfusionMatrixWidget
        matrix={performance.confusion_matrix}
        metrics={performance.combined_model}
      />

      {/* Comparative Evaluation Table */}
      <div className="bg-bg-surface border border-border rounded-sm overflow-hidden shadow-terminal">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div>
            <h3 className="text-xs font-mono font-bold text-text-primary uppercase tracking-wide">
              Individual Rule vs Combined Detection Performance
            </h3>
            <p className="text-[11px] font-mono text-text-secondary mt-0.5">
              Evaluating precision, recall, and false positive rates per independent detector
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-bg-secondary text-text-secondary uppercase tracking-wider border-b border-border">
              <tr>
                <th className="py-2.5 px-4">DETECTION COMPONENT</th>
                <th className="py-2.5 px-3 text-center">TP</th>
                <th className="py-2.5 px-3 text-center">FP</th>
                <th className="py-2.5 px-3 text-center">FN</th>
                <th className="py-2.5 px-3 text-center">TN</th>
                <th className="py-2.5 px-4">PRECISION</th>
                <th className="py-2.5 px-4">RECALL</th>
                <th className="py-2.5 px-4">F1-SCORE</th>
                <th className="py-2.5 px-4">FALSE POS RATE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {comp && (
                <>
                  <tr className="hover:bg-bg-surfaceHover transition-colors">
                    <td className="py-2.5 px-4 font-bold text-text-primary">
                      Rule 1: High Transaction Amount
                    </td>
                    <td className="py-2.5 px-3 text-center text-accent-lime font-bold">{comp.rule1_high_amount?.tp}</td>
                    <td className="py-2.5 px-3 text-center text-accent-orange">{comp.rule1_high_amount?.fp}</td>
                    <td className="py-2.5 px-3 text-center text-accent-coral">{comp.rule1_high_amount?.fn}</td>
                    <td className="py-2.5 px-3 text-center text-text-muted">{comp.rule1_high_amount?.tn}</td>
                    <td className="py-2.5 px-4 font-bold text-accent-lime">{(comp.rule1_high_amount?.precision * 100).toFixed(2)}%</td>
                    <td className="py-2.5 px-4 text-accent-orange">{(comp.rule1_high_amount?.recall * 100).toFixed(2)}%</td>
                    <td className="py-2.5 px-4 text-text-primary">{(comp.rule1_high_amount?.f1_score * 100).toFixed(2)}%</td>
                    <td className="py-2.5 px-4 text-text-muted">{(comp.rule1_high_amount?.false_positive_rate * 100).toFixed(2)}%</td>
                  </tr>

                  <tr className="hover:bg-bg-surfaceHover transition-colors">
                    <td className="py-2.5 px-4 font-bold text-text-primary">
                      Rule 2: Transaction Velocity (Burst)
                    </td>
                    <td className="py-2.5 px-3 text-center text-accent-lime font-bold">{comp.rule2_velocity?.tp}</td>
                    <td className="py-2.5 px-3 text-center text-accent-orange">{comp.rule2_velocity?.fp}</td>
                    <td className="py-2.5 px-3 text-center text-accent-coral">{comp.rule2_velocity?.fn}</td>
                    <td className="py-2.5 px-3 text-center text-text-muted">{comp.rule2_velocity?.tn}</td>
                    <td className="py-2.5 px-4 font-bold text-accent-lime">{(comp.rule2_velocity?.precision * 100).toFixed(2)}%</td>
                    <td className="py-2.5 px-4 text-accent-orange">{(comp.rule2_velocity?.recall * 100).toFixed(2)}%</td>
                    <td className="py-2.5 px-4 text-text-primary">{(comp.rule2_velocity?.f1_score * 100).toFixed(2)}%</td>
                    <td className="py-2.5 px-4 text-text-muted">{(comp.rule2_velocity?.false_positive_rate * 100).toFixed(2)}%</td>
                  </tr>

                  <tr className="hover:bg-bg-surfaceHover transition-colors">
                    <td className="py-2.5 px-4 font-bold text-text-primary">
                      Rule 3: Rapid High-Value Transactions
                    </td>
                    <td className="py-2.5 px-3 text-center text-accent-lime font-bold">{comp.rule3_rapid_high_value?.tp}</td>
                    <td className="py-2.5 px-3 text-center text-accent-orange">{comp.rule3_rapid_high_value?.fp}</td>
                    <td className="py-2.5 px-3 text-center text-accent-coral">{comp.rule3_rapid_high_value?.fn}</td>
                    <td className="py-2.5 px-3 text-center text-text-muted">{comp.rule3_rapid_high_value?.tn}</td>
                    <td className="py-2.5 px-4 font-bold text-accent-lime">{(comp.rule3_rapid_high_value?.precision * 100).toFixed(2)}%</td>
                    <td className="py-2.5 px-4 text-accent-orange">{(comp.rule3_rapid_high_value?.recall * 100).toFixed(2)}%</td>
                    <td className="py-2.5 px-4 text-text-primary">{(comp.rule3_rapid_high_value?.f1_score * 100).toFixed(2)}%</td>
                    <td className="py-2.5 px-4 text-text-muted">{(comp.rule3_rapid_high_value?.false_positive_rate * 100).toFixed(2)}%</td>
                  </tr>

                  <tr className="hover:bg-bg-surfaceHover transition-colors">
                    <td className="py-2.5 px-4 font-bold text-text-muted">
                      IQR Statistical Outlier (Indicator Alone)
                    </td>
                    <td className="py-2.5 px-3 text-center text-accent-lime font-bold">{comp.outlier_alone?.tp}</td>
                    <td className="py-2.5 px-3 text-center text-accent-orange">{comp.outlier_alone?.fp}</td>
                    <td className="py-2.5 px-3 text-center text-accent-coral">{comp.outlier_alone?.fn}</td>
                    <td className="py-2.5 px-3 text-center text-text-muted">{comp.outlier_alone?.tn}</td>
                    <td className="py-2.5 px-4 font-bold text-text-secondary">{(comp.outlier_alone?.precision * 100).toFixed(2)}%</td>
                    <td className="py-2.5 px-4 text-text-secondary">{(comp.outlier_alone?.recall * 100).toFixed(2)}%</td>
                    <td className="py-2.5 px-4 text-text-muted">{(comp.outlier_alone?.f1_score * 100).toFixed(2)}%</td>
                    <td className="py-2.5 px-4 text-text-muted">{(comp.outlier_alone?.false_positive_rate * 100).toFixed(2)}%</td>
                  </tr>

                  <tr className="bg-accent-lime/5 border-t-2 border-accent-lime/30 font-bold">
                    <td className="py-3 px-4 text-accent-lime flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" /> COMBINED FRAUD ENSEMBLE
                    </td>
                    <td className="py-3 px-3 text-center text-accent-lime font-bold">{comp.combined?.tp}</td>
                    <td className="py-3 px-3 text-center text-accent-orange font-bold">{comp.combined?.fp}</td>
                    <td className="py-3 px-3 text-center text-accent-coral font-bold">{comp.combined?.fn}</td>
                    <td className="py-3 px-3 text-center text-text-primary font-bold">{comp.combined?.tn}</td>
                    <td className="py-3 px-4 text-accent-lime font-black">{(comp.combined?.precision * 100).toFixed(2)}%</td>
                    <td className="py-3 px-4 text-accent-orange font-black">{(comp.combined?.recall * 100).toFixed(2)}%</td>
                    <td className="py-3 px-4 text-text-primary font-black">{(comp.combined?.f1_score * 100).toFixed(2)}%</td>
                    <td className="py-3 px-4 text-text-muted">{(comp.combined?.false_positive_rate * 100).toFixed(2)}%</td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Threshold Simulation & Tuning Panel */}
      <form
        onSubmit={handleApplyTuning}
        className="bg-bg-surface border border-border p-5 rounded-sm shadow-terminal space-y-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center space-x-2">
            <Sliders className="w-4 h-4 text-accent-orange" />
            <h3 className="text-xs font-mono font-bold text-text-primary uppercase tracking-wide">
              Interactive Rule Threshold Simulation & Tuning
            </h3>
          </div>
          <span className="text-[11px] font-mono text-text-muted">
            Adjust limits to re-score live dataset and observe precision/recall curves
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-mono">
          <div>
            <label className="text-text-secondary block mb-1">
              Rule 1: High Amount Threshold ($)
            </label>
            <input
              type="number"
              value={highAmountThreshold}
              onChange={(e) => setHighAmountThreshold(parseFloat(e.target.value))}
              className="w-full bg-bg-main border border-border px-3 py-1.5 text-text-primary rounded-sm outline-none focus:border-accent-lime"
            />
          </div>

          <div>
            <label className="text-text-secondary block mb-1">
              Rule 2: Velocity Count (Txns)
            </label>
            <input
              type="number"
              value={velocityCount}
              onChange={(e) => setVelocityCount(parseInt(e.target.value))}
              className="w-full bg-bg-main border border-border px-3 py-1.5 text-text-primary rounded-sm outline-none focus:border-accent-lime"
            />
          </div>

          <div>
            <label className="text-text-secondary block mb-1">
              Rule 2: Velocity Window (Seconds)
            </label>
            <input
              type="number"
              value={velocitySeconds}
              onChange={(e) => setVelocitySeconds(parseInt(e.target.value))}
              className="w-full bg-bg-main border border-border px-3 py-1.5 text-text-primary rounded-sm outline-none focus:border-accent-lime"
            />
          </div>

          <div>
            <label className="text-text-secondary block mb-1">
              Rule 3: Rapid High Count
            </label>
            <input
              type="number"
              value={rapidHighCount}
              onChange={(e) => setRapidHighCount(parseInt(e.target.value))}
              className="w-full bg-bg-main border border-border px-3 py-1.5 text-text-primary rounded-sm outline-none focus:border-accent-lime"
            />
          </div>

          <div>
            <label className="text-text-secondary block mb-1">
              Rule 3: Rapid High Min Amount ($)
            </label>
            <input
              type="number"
              value={rapidHighAmount}
              onChange={(e) => setRapidHighAmount(parseFloat(e.target.value))}
              className="w-full bg-bg-main border border-border px-3 py-1.5 text-text-primary rounded-sm outline-none focus:border-accent-lime"
            />
          </div>

          <div>
            <label className="text-text-secondary block mb-1">
              IQR Outlier Multiplier (Default 1.5)
            </label>
            <input
              type="number"
              step="0.1"
              value={iqrMultiplier}
              onChange={(e) => setIqrMultiplier(parseFloat(e.target.value))}
              className="w-full bg-bg-main border border-border px-3 py-1.5 text-text-primary rounded-sm outline-none focus:border-accent-lime"
            />
          </div>
        </div>

        <div className="flex items-center justify-end pt-3 border-t border-border">
          <button
            type="submit"
            disabled={tuningLoading}
            className="flex items-center space-x-2 px-5 py-2 bg-accent-lime hover:bg-accent-limeHover text-bg-main font-mono text-xs font-bold uppercase rounded-sm shadow-lime-glow transition-all disabled:opacity-50"
          >
            <span>{tuningLoading ? 'Re-scoring Live Dataset...' : 'Re-run Detection & Re-score'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};

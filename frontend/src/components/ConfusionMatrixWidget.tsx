import React from 'react';
import { ConfusionMatrixData, RuleComparisonData } from '../types';
import { CheckCircle2, XCircle, AlertCircle, ShieldAlert } from 'lucide-react';

interface ConfusionMatrixWidgetProps {
  matrix: ConfusionMatrixData;
  metrics: RuleComparisonData;
}

export const ConfusionMatrixWidget: React.FC<ConfusionMatrixWidgetProps> = ({ matrix, metrics }) => {
  const total = matrix.tp + matrix.fp + matrix.tn + matrix.fn;

  return (
    <div className="bg-bg-surface border border-border p-5 rounded-sm flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-border">
        <div>
          <h3 className="text-sm font-heading font-bold text-text-primary uppercase tracking-wide">
            CONFUSION MATRIX & ACCREDITATION
          </h3>
          <p className="text-xs text-text-secondary">
            Supervised ground-truth classification results (N = {total.toLocaleString()} transactions)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-text-muted">PRECISION:</span>
          <span className="font-mono text-xs font-bold text-accent-lime px-2 py-0.5 bg-accent-lime/10 border border-accent-lime/30 rounded-sm">
            {(metrics.precision * 100).toFixed(2)}%
          </span>
          <span className="text-xs font-mono text-text-muted ml-2">RECALL:</span>
          <span className="font-mono text-xs font-bold text-accent-orange px-2 py-0.5 bg-accent-orange/10 border border-accent-orange/30 rounded-sm">
            {(metrics.recall * 100).toFixed(2)}%
          </span>
        </div>
      </div>

      {/* 2x2 Matrix Grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {/* True Positive */}
        <div className="p-4 bg-bg-secondary border border-accent-lime/40 rounded-sm relative overflow-hidden group hover:shadow-lime-glow transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono font-bold text-accent-lime uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> TRUE POSITIVE (TP)
            </span>
            <span className="text-[10px] font-mono text-text-muted">DETECTED & FRAUD</span>
          </div>
          <div className="text-3xl font-mono font-bold text-accent-lime">
            {matrix.tp.toLocaleString()}
          </div>
          <p className="text-[11px] text-text-secondary mt-1">
            Correctly intercepted actual fraud attacks
          </p>
        </div>

        {/* False Positive */}
        <div className="p-4 bg-bg-secondary border border-accent-orange/40 rounded-sm relative overflow-hidden group hover:shadow-orange-glow transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono font-bold text-accent-orange uppercase tracking-wider flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" /> FALSE POSITIVE (FP)
            </span>
            <span className="text-[10px] font-mono text-text-muted">FLAGGED BUT LEGIT</span>
          </div>
          <div className="text-3xl font-mono font-bold text-accent-orange">
            {matrix.fp.toLocaleString()}
          </div>
          <p className="text-[11px] text-text-secondary mt-1">
            Legitimate transactions flagged (customer friction)
          </p>
        </div>

        {/* False Negative */}
        <div className="p-4 bg-bg-secondary border border-accent-coral/40 rounded-sm relative overflow-hidden group hover:shadow-coral-glow transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono font-bold text-accent-coral uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5" /> FALSE NEGATIVE (FN)
            </span>
            <span className="text-[10px] font-mono text-text-muted">MISSED FRAUD</span>
          </div>
          <div className="text-3xl font-mono font-bold text-accent-coral">
            {matrix.fn.toLocaleString()}
          </div>
          <p className="text-[11px] text-text-secondary mt-1">
            Undetected fraudulent transactions (chargeback exposure)
          </p>
        </div>

        {/* True Negative */}
        <div className="p-4 bg-bg-secondary border border-border rounded-sm relative overflow-hidden group hover:border-border-strong transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono font-bold text-text-primary uppercase tracking-wider flex items-center gap-1.5">
              <XCircle className="w-3.5 h-3.5 text-text-muted" /> TRUE NEGATIVE (TN)
            </span>
            <span className="text-[10px] font-mono text-text-muted">CLEARED & LEGIT</span>
          </div>
          <div className="text-3xl font-mono font-bold text-text-primary">
            {matrix.tn.toLocaleString()}
          </div>
          <p className="text-[11px] text-text-secondary mt-1">
            Correctly passed clean transaction traffic
          </p>
        </div>
      </div>

      {/* Derived Metric Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-border text-center font-mono">
        <div className="p-2 bg-bg-secondary border border-border/60 rounded-sm">
          <span className="text-[10px] text-text-muted uppercase block">F1-Score</span>
          <span className="text-xs font-bold text-text-primary">
            {(metrics.f1_score * 100).toFixed(2)}%
          </span>
        </div>
        <div className="p-2 bg-bg-secondary border border-border/60 rounded-sm">
          <span className="text-[10px] text-text-muted uppercase block">FPR (False Pos Rate)</span>
          <span className="text-xs font-bold text-accent-orange">
            {(metrics.false_positive_rate * 100).toFixed(2)}%
          </span>
        </div>
        <div className="p-2 bg-bg-secondary border border-border/60 rounded-sm">
          <span className="text-[10px] text-text-muted uppercase block">Specificity</span>
          <span className="text-xs font-bold text-accent-lime">
            {(metrics.specificity * 100).toFixed(2)}%
          </span>
        </div>
        <div className="p-2 bg-bg-secondary border border-border/60 rounded-sm">
          <span className="text-[10px] text-text-muted uppercase block">Labeled Samples</span>
          <span className="text-xs font-bold text-text-primary">
            {total.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
};

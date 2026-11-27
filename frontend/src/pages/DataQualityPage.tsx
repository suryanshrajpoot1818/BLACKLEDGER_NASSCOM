import React, { useState, useEffect } from 'react';
import {
  FileCheck2,
  Download,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Percent,
  Layers,
  FileSpreadsheet,
} from 'lucide-react';
import { DataQualityReport } from '../types';
import { apiService } from '../services/api';

export const DataQualityPage: React.FC = () => {
  const [data, setData] = useState<DataQualityReport | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    apiService
      .getDataQuality()
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleDownloadReport = () => {
    window.open('/api/reports/data-quality-markdown', '_blank');
  };

  if (loading || !data) {
    return (
      <div className="p-8 text-center font-mono text-sm text-text-muted animate-pulse">
        CALCULATING FINANCIAL DATA GOVERNANCE METRICS...
      </div>
    );
  }

  const before = data.before || {};
  const after = data.after || {};
  const metrics = data.metrics || {};
  const score = data.data_quality_score;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h1 className="text-xl font-heading font-bold text-text-primary uppercase tracking-wide flex items-center gap-2">
            FINANCIAL DATA QUALITY CENTER
          </h1>
          <p className="text-xs font-mono text-text-secondary mt-0.5">
            Pre-flight data hygiene, Basel III compliance metrics, and before-and-after audit logs
          </p>
        </div>

        <button
          onClick={handleDownloadReport}
          className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-accent-lime hover:bg-accent-limeHover text-bg-main text-xs font-mono font-bold rounded-sm shadow-lime-glow transition-all"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download Audit Report (.MD)</span>
        </button>
      </div>

      {/* Composite Health Meter */}
      <div className="bg-bg-surface border border-border p-6 rounded-sm shadow-terminal flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <span className="text-xs font-mono text-text-muted uppercase tracking-wider block mb-1">
            COMPOSITE DATA HEALTH SCORE
          </span>
          <div className="flex items-baseline space-x-3">
            <span className="text-5xl font-mono font-black text-accent-lime">
              {score.toFixed(2)}
            </span>
            <span className="text-text-muted font-mono text-sm">/ 100.00 PTS</span>
            <span className="px-2.5 py-0.5 bg-accent-lime/10 border border-accent-lime/40 text-accent-lime text-xs font-mono font-bold rounded-sm">
              {data.status}
            </span>
          </div>
          <p className="text-xs text-text-secondary mt-2 max-w-xl">
            Calculated across four core regulatory dimensions: Completeness (35%), Validity (35%), Uniqueness (15%), and Consistency (15%).
          </p>
        </div>

        {/* 4 Dimension Pills */}
        <div className="grid grid-cols-2 gap-3 w-full md:w-auto font-mono text-xs">
          <div className="p-3 bg-bg-secondary border border-border rounded-sm">
            <span className="text-[10px] text-text-muted uppercase block">Completeness (35%)</span>
            <span className="text-base font-bold text-accent-lime">
              {metrics.completeness_pct?.toFixed(2)}%
            </span>
          </div>
          <div className="p-3 bg-bg-secondary border border-border rounded-sm">
            <span className="text-[10px] text-text-muted uppercase block">Validity (35%)</span>
            <span className="text-base font-bold text-accent-lime">
              {metrics.validity_pct?.toFixed(2)}%
            </span>
          </div>
          <div className="p-3 bg-bg-secondary border border-border rounded-sm">
            <span className="text-[10px] text-text-muted uppercase block">Uniqueness (15%)</span>
            <span className="text-base font-bold text-accent-lime">
              {metrics.uniqueness_pct?.toFixed(2)}%
            </span>
          </div>
          <div className="p-3 bg-bg-secondary border border-border rounded-sm">
            <span className="text-[10px] text-text-muted uppercase block">Consistency (15%)</span>
            <span className="text-base font-bold text-accent-lime">
              {metrics.consistency_pct?.toFixed(2)}%
            </span>
          </div>
        </div>
      </div>

      {/* Before vs After Cleaning Audit Table */}
      <div className="bg-bg-surface border border-border rounded-sm overflow-hidden shadow-terminal">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div>
            <h3 className="text-xs font-mono font-bold text-text-primary uppercase tracking-wide">
              Before vs After Data Cleaning Audit Snapshot
            </h3>
            <p className="text-[11px] font-mono text-text-secondary mt-0.5">
              Strict audit trail of detected anomalies, corrections, and quarantined records
            </p>
          </div>
          <span className="text-xs font-mono text-text-muted">
            Quarantined Records: <span className="text-accent-orange font-bold">{data.rejected_count}</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-bg-secondary text-text-secondary uppercase tracking-wider border-b border-border">
              <tr>
                <th className="py-2.5 px-4">DATA QUALITY CHECK</th>
                <th className="py-2.5 px-4">PRE-CLEANING COUNT</th>
                <th className="py-2.5 px-4">POST-CLEANING COUNT</th>
                <th className="py-2.5 px-4">REMEDIATION STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              <tr className="hover:bg-bg-surfaceHover transition-colors">
                <td className="py-2.5 px-4 font-bold text-text-primary">Total Ingested Records</td>
                <td className="py-2.5 px-4 text-text-secondary">{before.total_records?.toLocaleString()}</td>
                <td className="py-2.5 px-4 text-accent-lime font-bold">{after.total_records?.toLocaleString()}</td>
                <td className="py-2.5 px-4 text-accent-lime flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Schema Verified
                </td>
              </tr>

              <tr className="hover:bg-bg-surfaceHover transition-colors">
                <td className="py-2.5 px-4 font-bold text-text-primary">Missing Cell Values</td>
                <td className="py-2.5 px-4 text-accent-orange">{before.total_missing_cells?.toLocaleString()}</td>
                <td className="py-2.5 px-4 text-accent-lime font-bold">{after.total_missing_cells?.toLocaleString()}</td>
                <td className="py-2.5 px-4 text-accent-lime flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Zero-Filled / Imputed
                </td>
              </tr>

              <tr className="hover:bg-bg-surfaceHover transition-colors">
                <td className="py-2.5 px-4 font-bold text-text-primary">Exact Duplicate Rows</td>
                <td className="py-2.5 px-4 text-text-secondary">{before.exact_duplicates?.toLocaleString()}</td>
                <td className="py-2.5 px-4 text-accent-lime font-bold">{after.exact_duplicates?.toLocaleString()}</td>
                <td className="py-2.5 px-4 text-accent-lime flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Deduplicated
                </td>
              </tr>

              <tr className="hover:bg-bg-surfaceHover transition-colors">
                <td className="py-2.5 px-4 font-bold text-text-primary">Duplicate Transaction IDs</td>
                <td className="py-2.5 px-4 text-accent-orange">{before.duplicate_transaction_ids?.toLocaleString()}</td>
                <td className="py-2.5 px-4 text-accent-lime font-bold">{after.duplicate_transaction_ids?.toLocaleString()}</td>
                <td className="py-2.5 px-4 text-accent-lime flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Key Collision Resolved
                </td>
              </tr>

              <tr className="hover:bg-bg-surfaceHover transition-colors">
                <td className="py-2.5 px-4 font-bold text-text-primary">Negative / Invalid Amounts</td>
                <td className="py-2.5 px-4 text-accent-coral">{before.negative_amounts?.toLocaleString()}</td>
                <td className="py-2.5 px-4 text-accent-lime font-bold">{after.negative_amounts?.toLocaleString()}</td>
                <td className="py-2.5 px-4 text-accent-lime flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Purged from Ledger
                </td>
              </tr>

              <tr className="hover:bg-bg-surfaceHover transition-colors">
                <td className="py-2.5 px-4 font-bold text-text-primary">Missing Ground Truth Labels</td>
                <td className="py-2.5 px-4 text-text-muted">{before.missing_labels?.toLocaleString()}</td>
                <td className="py-2.5 px-4 text-accent-lime font-bold">{after.missing_labels?.toLocaleString()}</td>
                <td className="py-2.5 px-4 text-text-secondary">
                  Quarantined (-1 Tag)
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

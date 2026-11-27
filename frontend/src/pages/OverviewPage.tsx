import React from 'react';
import { motion } from 'framer-motion';
import {
  Layers,
  ShieldAlert,
  AlertTriangle,
  ShieldCheck,
  Percent,
  CheckCircle,
  TrendingUp,
  Activity,
  DollarSign,
  Radio,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  CartesianGrid,
} from 'recharts';
import { KPICard } from '../components/KPICard';
import { ConfusionMatrixWidget } from '../components/ConfusionMatrixWidget';
import { ExecutiveKPIs, PerformanceReport, FraudPatterns } from '../types';

interface OverviewPageProps {
  kpis: ExecutiveKPIs | null;
  performance: PerformanceReport | null;
  patterns: FraudPatterns | null;
  onNavigateToTab: (tab: string) => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const cardItemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: 'easeOut' },
  },
};

export const OverviewPage: React.FC<OverviewPageProps> = ({
  kpis,
  performance,
  patterns,
  onNavigateToTab,
}) => {
  if (!kpis) {
    return (
      <div className="p-8 text-center font-mono text-sm text-text-muted animate-pulse">
        CALCULATING EXECUTIVE INTELLIGENCE SUMMARY...
      </div>
    );
  }

  // 1. Chart Data: Actual Fraud vs Legitimate
  const actualDistribution = [
    { name: 'Legitimate', count: kpis.legitimate_count, color: '#C5F36B' },
    { name: 'Actual Fraud', count: kpis.actual_fraud_count, color: '#E36D63' },
  ];

  // 2. Chart Data: Flagged vs Unflagged
  const flaggedDistribution = [
    { name: 'Cleared / Unflagged', count: kpis.total_transactions - kpis.flagged_transactions, color: '#353932' },
    { name: 'Flagged by Rules', count: kpis.flagged_transactions, color: '#D97845' },
  ];

  // 3. Chart Data: Rule Breakdown
  const ruleBreakdownData = [
    { rule: 'Rule 1: High Amount', count: kpis.rule1_high_amount_triggers, fill: '#D97845' },
    { rule: 'Rule 2: Velocity Burst', count: kpis.rule2_velocity_triggers, fill: '#E36D63' },
    { rule: 'Rule 3: Rapid High-Value', count: kpis.rule3_rapid_high_triggers, fill: '#C5F36B' },
    { rule: 'IQR Outlier Flags', count: kpis.total_outliers, fill: '#889083' },
  ];

  // 4. Chart Data: Scatter Outliers
  const outlierScatterData = (patterns?.amount_distribution || []).map((item, idx) => ({
    x: idx * 20 + 10,
    y: item.avg_amount,
    z: item.fraud_count,
    name: item.bucket,
  }));

  // Custom Dark Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-bg-main border border-border p-3 text-xs font-mono shadow-xl rounded-sm">
          <p className="text-text-primary font-bold mb-1">{label || payload[0]?.name}</p>
          {payload.map((entry: any, index: number) => (
            <p key={`item-${index}`} style={{ color: entry.color || entry.fill }}>
              {entry.name}: <span className="font-bold">{entry.value.toLocaleString()}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Page Title & Status Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h1 className="text-xl font-heading font-bold text-text-primary uppercase tracking-wide">
            EXECUTIVE FRAUD INTELLIGENCE OVERVIEW
          </h1>
          <p className="text-xs font-mono text-text-secondary mt-0.5">
            Real-time metric telemetry & forensic risk distributions across ingested transaction volume
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => onNavigateToTab('transactions')}
            className="px-3 py-1.5 bg-bg-surface hover:bg-bg-surfaceHover border border-border text-xs font-mono text-text-primary rounded-sm transition-colors"
          >
            Explore Ledger ({kpis.total_transactions.toLocaleString()})
          </button>
          <button
            onClick={() => onNavigateToTab('performance')}
            className="px-3 py-1.5 bg-accent-lime/10 hover:bg-accent-lime/20 border border-accent-lime/40 text-xs font-mono text-accent-lime font-bold rounded-sm transition-colors"
          >
            Accreditation Report
          </button>
        </div>
      </div>

      {/* 8 KPI CARDS WITH ANIMATED NUMBERS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* KPI 1: Total Transactions */}
        <KPICard
          title="Total Transactions"
          value={kpis.total_transactions}
          format="number"
          icon={Layers}
          description="Total validated transactions in active ledger"
          variant="neutral"
          subtext={`Gross Volume: $${kpis.total_gross_amount.toLocaleString()}`}
          delay={0}
        />

        {/* KPI 2: Actual Fraud Cases */}
        <KPICard
          title="Actual Fraud Cases"
          value={kpis.actual_fraud_count}
          format="number"
          icon={ShieldAlert}
          description="Ground-truth confirmed fraudulent transactions"
          variant="coral"
          subtext={`${kpis.fraud_rate_pct.toFixed(2)}% of total volume`}
          delay={1}
        />

        {/* KPI 3: Flagged Transactions */}
        <KPICard
          title="Flagged Transactions"
          value={kpis.flagged_transactions}
          format="number"
          icon={AlertTriangle}
          description="Suspicious events flagged by Blackledger engine"
          variant="orange"
          subtext={`${kpis.flag_rate_pct.toFixed(2)}% detection flag rate`}
          delay={2}
        />

        {/* KPI 4: Legitimate Transactions */}
        <KPICard
          title="Legitimate Transactions"
          value={kpis.legitimate_count}
          format="number"
          icon={ShieldCheck}
          description="Verified clean transaction activity"
          variant="lime"
          subtext={`${((kpis.legitimate_count / Math.max(kpis.total_transactions, 1)) * 100).toFixed(2)}% verified safe`}
          delay={3}
        />

        {/* KPI 5: Fraud Rate */}
        <KPICard
          title="True Fraud Rate"
          value={kpis.fraud_rate_pct}
          format="percent"
          icon={Percent}
          description="Baseline fraudulent event prevalence"
          variant="coral"
          subtext="Typical banking benchmark: 0.1% - 1.5%"
          delay={4}
        />

        {/* KPI 6: Flag Rate */}
        <KPICard
          title="Platform Flag Rate"
          value={kpis.flag_rate_pct}
          format="percent"
          icon={Activity}
          description="Proportion of volume flagged for review"
          variant="orange"
          subtext="Optimized to balance friction vs fraud"
          delay={5}
        />

        {/* KPI 7: Model Precision */}
        <KPICard
          title="Model Precision"
          value={kpis.precision * 100}
          format="percent"
          icon={CheckCircle}
          description="TP / (TP + FP) — Flag accuracy"
          variant="lime"
          subtext="Minimizes legitimate cardholder friction"
          delay={6}
        />

        {/* KPI 8: Model Recall */}
        <KPICard
          title="Model Recall"
          value={kpis.recall * 100}
          format="percent"
          icon={TrendingUp}
          description="TP / (TP + FN) — Fraud interception rate"
          variant="lime"
          subtext="High sensitivity prevents loss exposure"
          delay={7}
        />
      </div>

      {/* 8 CHARTS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CHART 1: Actual Fraud vs Legitimate Transactions */}
        <div className="bg-bg-surface border border-border p-5 rounded-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-border">
            <h3 className="text-xs font-mono font-bold text-text-primary uppercase tracking-wide">
              1. Ground Truth Class Distribution
            </h3>
            <span className="text-[10px] font-mono text-text-muted">IMBALANCED RATIO</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={actualDistribution} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262A25" />
                <XAxis dataKey="name" stroke="#96998F" tick={{ fontSize: 11, fill: '#96998F' }} />
                <YAxis stroke="#96998F" tick={{ fontSize: 11, fill: '#96998F' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                  {actualDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 2: Flagged vs Unflagged Transactions */}
        <div className="bg-bg-surface border border-border p-5 rounded-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-border">
            <h3 className="text-xs font-mono font-bold text-text-primary uppercase tracking-wide">
              2. Platform Filtering Allocation
            </h3>
            <span className="text-[10px] font-mono text-text-muted">CLEARED VS INTERCEPTED</span>
          </div>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={flaggedDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="count"
                >
                  {flaggedDistribution.map((entry, index) => (
                    <Cell key={`cell-flg-${index}`} fill={entry.color} stroke="#20231F" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  wrapperStyle={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#96998F' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 3: Fraud Trend Over Time */}
        <div className="bg-bg-surface border border-border p-5 rounded-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-border">
            <h3 className="text-xs font-mono font-bold text-text-primary uppercase tracking-wide">
              3. Fraud Timeline & Volume Velocity
            </h3>
            <span className="text-[10px] font-mono text-text-muted">DAILY AGGREGATION</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={patterns?.daily_trend || []}
                margin={{ top: 10, right: 10, left: 10, bottom: 20 }}
              >
                <defs>
                  <linearGradient id="fraudGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E36D63" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#E36D63" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="flagGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D97845" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#D97845" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#262A25" />
                <XAxis dataKey="date" stroke="#96998F" tick={{ fontSize: 10, fill: '#96998F' }} />
                <YAxis stroke="#96998F" tick={{ fontSize: 10, fill: '#96998F' }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="flagged_fraud" name="Flagged Fraud" stroke="#D97845" fill="url(#flagGradient)" />
                <Area type="monotone" dataKey="actual_fraud" name="Actual Fraud" stroke="#E36D63" fill="url(#fraudGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 4: Hourly Fraud Distribution */}
        <div className="bg-bg-surface border border-border p-5 rounded-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-border">
            <h3 className="text-xs font-mono font-bold text-text-primary uppercase tracking-wide">
              4. 24-Hour Fraud Attack Distribution
            </h3>
            <span className="text-[10px] font-mono text-text-muted">HOURLY CLUSTERING</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={patterns?.hourly_distribution || []}
                margin={{ top: 10, right: 10, left: 10, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#262A25" />
                <XAxis dataKey="hour_label" stroke="#96998F" tick={{ fontSize: 9, fill: '#96998F' }} />
                <YAxis stroke="#96998F" tick={{ fontSize: 10, fill: '#96998F' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="flagged_fraud" name="Flagged Fraud" fill="#D97845" radius={[2, 2, 0, 0]} />
                <Bar dataKey="actual_fraud" name="Actual Fraud" fill="#E36D63" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 5: Transaction Amount Distribution */}
        <div className="bg-bg-surface border border-border p-5 rounded-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-border">
            <h3 className="text-xs font-mono font-bold text-text-primary uppercase tracking-wide">
              5. Value Band Risk Profiling
            </h3>
            <span className="text-[10px] font-mono text-text-muted">TIER VOLUME & FRAUD %</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={patterns?.amount_distribution || []}
                layout="vertical"
                margin={{ top: 10, right: 20, left: 60, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#262A25" />
                <XAxis type="number" stroke="#96998F" tick={{ fontSize: 10, fill: '#96998F' }} />
                <YAxis dataKey="bucket" type="category" stroke="#96998F" tick={{ fontSize: 9, fill: '#96998F' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="total_count" name="Total Volume" fill="#353932" radius={[0, 2, 2, 0]} />
                <Bar dataKey="fraud_count" name="Actual Fraud" fill="#E36D63" radius={[0, 2, 2, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 6: Rule-wise Flagged Transactions */}
        <div className="bg-bg-surface border border-border p-5 rounded-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-border">
            <h3 className="text-xs font-mono font-bold text-text-primary uppercase tracking-wide">
              6. Rule Trigger Contribution
            </h3>
            <span className="text-[10px] font-mono text-text-muted">DETECTION BREAKDOWN</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={ruleBreakdownData}
                layout="vertical"
                margin={{ top: 10, right: 20, left: 70, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#262A25" />
                <XAxis type="number" stroke="#96998F" tick={{ fontSize: 10, fill: '#96998F' }} />
                <YAxis dataKey="rule" type="category" stroke="#96998F" tick={{ fontSize: 9, fill: '#96998F' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Triggers" radius={[0, 2, 2, 0]}>
                  {ruleBreakdownData.map((entry, index) => (
                    <Cell key={`cell-rule-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 7: Outlier Distribution (Scatter) */}
        <div className="bg-bg-surface border border-border p-5 rounded-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-border">
            <h3 className="text-xs font-mono font-bold text-text-primary uppercase tracking-wide">
              7. Statistical Outlier Dispersion
            </h3>
            <span className="text-[10px] font-mono text-text-muted">IQR THRESHOLD VARIANCE</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262A25" />
                <XAxis type="number" dataKey="x" name="Amount Band" stroke="#96998F" tick={{ fontSize: 10, fill: '#96998F' }} />
                <YAxis type="number" dataKey="y" name="Average Spend ($)" stroke="#96998F" tick={{ fontSize: 10, fill: '#96998F' }} />
                <Tooltip content={<CustomTooltip />} />
                <Scatter name="Outliers" data={outlierScatterData} fill="#D97845" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 8: Confusion Matrix Widget */}
        {performance?.confusion_matrix && performance?.combined_model ? (
          <ConfusionMatrixWidget
            matrix={performance.confusion_matrix}
            metrics={performance.combined_model}
          />
        ) : (
          <div className="bg-bg-surface border border-border p-5 rounded-sm text-center text-text-muted font-mono text-xs flex items-center justify-center">
            Awaiting Ground Truth Evaluation Matrix...
          </div>
        )}
      </div>
    </motion.div>
  );
};

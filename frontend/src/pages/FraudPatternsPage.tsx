import React, { useState } from 'react';
import { TrendingUp, Clock, DollarSign, Layers, BarChart2, ShieldAlert } from 'lucide-react';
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
  CartesianGrid,
  Cell,
} from 'recharts';
import { FraudPatterns } from '../types';

interface FraudPatternsPageProps {
  patterns: FraudPatterns | null;
}

export const FraudPatternsPage: React.FC<FraudPatternsPageProps> = ({ patterns }) => {
  const [selectedView, setSelectedView] = useState<'hourly' | 'amount' | 'trend'>('hourly');

  if (!patterns) {
    return (
      <div className="p-8 text-center font-mono text-sm text-text-muted animate-pulse">
        COMPUTING MULTI-DIMENSIONAL FRAUD DISTRIBUTIONS...
      </div>
    );
  }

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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h1 className="text-xl font-heading font-bold text-text-primary uppercase tracking-wide flex items-center gap-2">
            FRAUD PATTERN & BEHAVIORAL ANALYSIS
          </h1>
          <p className="text-xs font-mono text-text-secondary mt-0.5">
            Temporal attack signatures, value-tier risk exposure, and multi-rule trigger correlation
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-bg-surface border border-border p-1 rounded-sm text-xs font-mono">
          <button
            onClick={() => setSelectedView('hourly')}
            className={`px-3 py-1 rounded-sm transition-colors ${
              selectedView === 'hourly'
                ? 'bg-accent-lime text-bg-main font-bold'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            24-Hour Attack Curve
          </button>
          <button
            onClick={() => setSelectedView('amount')}
            className={`px-3 py-1 rounded-sm transition-colors ${
              selectedView === 'amount'
                ? 'bg-accent-lime text-bg-main font-bold'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Amount Buckets
          </button>
          <button
            onClick={() => setSelectedView('trend')}
            className={`px-3 py-1 rounded-sm transition-colors ${
              selectedView === 'trend'
                ? 'bg-accent-lime text-bg-main font-bold'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Daily Progression
          </button>
        </div>
      </div>

      {/* Main Focus Visualization */}
      <div className="bg-bg-surface border border-border p-6 rounded-sm shadow-terminal">
        <div className="flex items-center justify-between mb-6 pb-3 border-b border-border">
          <h3 className="text-xs font-mono font-bold text-text-primary uppercase tracking-wide">
            {selectedView === 'hourly' && 'Hourly Fraud Attack Volume & Relative Risk Density'}
            {selectedView === 'amount' && 'Transaction Amount Tier Risk Exposure ($)'}
            {selectedView === 'trend' && 'Daily Transaction Volume vs Intercepted Fraud Trend'}
          </h3>
          <span className="text-xs font-mono text-accent-orange font-bold">
            {selectedView === 'hourly' && 'Peak Hours: 02:00 - 05:00 & 14:00 - 18:00'}
            {selectedView === 'amount' && 'Highest Exposure: Tiers >= $1,000'}
            {selectedView === 'trend' && 'Synchronized Multi-Day Telemetry'}
          </span>
        </div>

        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            {selectedView === 'hourly' ? (
              <BarChart
                data={patterns.hourly_distribution}
                margin={{ top: 20, right: 20, left: 20, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#262A25" />
                <XAxis dataKey="hour_label" stroke="#96998F" tick={{ fontSize: 10, fill: '#96998F' }} />
                <YAxis stroke="#96998F" tick={{ fontSize: 11, fill: '#96998F' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#96998F' }} />
                <Bar dataKey="total_transactions" name="Total Ingested Volume" fill="#353932" radius={[2, 2, 0, 0]} />
                <Bar dataKey="flagged_fraud" name="Flagged by Engine" fill="#D97845" radius={[2, 2, 0, 0]} />
                <Bar dataKey="actual_fraud" name="Confirmed Actual Fraud" fill="#E36D63" radius={[2, 2, 0, 0]} />
              </BarChart>
            ) : selectedView === 'amount' ? (
              <BarChart
                data={patterns.amount_distribution}
                margin={{ top: 20, right: 20, left: 20, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#262A25" />
                <XAxis dataKey="bucket" stroke="#96998F" tick={{ fontSize: 10, fill: '#96998F' }} />
                <YAxis stroke="#96998F" tick={{ fontSize: 11, fill: '#96998F' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#96998F' }} />
                <Bar dataKey="total_count" name="Total Ingested Volume" fill="#353932" radius={[2, 2, 0, 0]} />
                <Bar dataKey="flagged_count" name="Flagged by Engine" fill="#D97845" radius={[2, 2, 0, 0]} />
                <Bar dataKey="fraud_count" name="Confirmed Fraud" fill="#E36D63" radius={[2, 2, 0, 0]} />
              </BarChart>
            ) : (
              <AreaChart
                data={patterns.daily_trend}
                margin={{ top: 20, right: 20, left: 20, bottom: 20 }}
              >
                <defs>
                  <linearGradient id="fraudDaily" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E36D63" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#E36D63" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="flagDaily" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D97845" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#D97845" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#262A25" />
                <XAxis dataKey="date" stroke="#96998F" tick={{ fontSize: 11, fill: '#96998F' }} />
                <YAxis stroke="#96998F" tick={{ fontSize: 11, fill: '#96998F' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#96998F' }} />
                <Area type="monotone" dataKey="total_transactions" name="Total Daily Txns" stroke="#889083" fill="#20231F" />
                <Area type="monotone" dataKey="flagged_fraud" name="Flagged Fraud" stroke="#D97845" fill="url(#flagDaily)" />
                <Area type="monotone" dataKey="actual_fraud" name="Actual Fraud" stroke="#E36D63" fill="url(#fraudDaily)" />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Multi-Rule Trigger Overlap */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 bg-bg-surface border border-border rounded-sm">
          <span className="text-[10px] font-mono uppercase text-text-muted block">
            Rule 1: High Amount Triggers
          </span>
          <div className="text-2xl font-mono font-bold text-accent-orange mt-1">
            {patterns.rule_breakdown.high_amount.toLocaleString()}
          </div>
          <span className="text-[11px] text-text-secondary mt-1 block">
            Single outlier transactions
          </span>
        </div>

        <div className="p-4 bg-bg-surface border border-border rounded-sm">
          <span className="text-[10px] font-mono uppercase text-text-muted block">
            Rule 2: Velocity Bursts
          </span>
          <div className="text-2xl font-mono font-bold text-accent-coral mt-1">
            {patterns.rule_breakdown.velocity.toLocaleString()}
          </div>
          <span className="text-[11px] text-text-secondary mt-1 block">
            Time-frame cluster violations
          </span>
        </div>

        <div className="p-4 bg-bg-surface border border-border rounded-sm">
          <span className="text-[10px] font-mono uppercase text-text-muted block">
            Rule 3: Rapid High-Value
          </span>
          <div className="text-2xl font-mono font-bold text-accent-lime mt-1">
            {patterns.rule_breakdown.rapid_high_value.toLocaleString()}
          </div>
          <span className="text-[11px] text-text-secondary mt-1 block">
            High-value sequential attempts
          </span>
        </div>

        <div className="p-4 bg-bg-surface border border-accent-lime/40 rounded-sm">
          <span className="text-[10px] font-mono uppercase text-accent-lime block">
            Multi-Rule Overlap
          </span>
          <div className="text-2xl font-mono font-bold text-accent-lime mt-1">
            {patterns.rule_breakdown.multi_rule.toLocaleString()}
          </div>
          <span className="text-[11px] text-text-secondary mt-1 block">
            Highest confidence fraud alerts
          </span>
        </div>
      </div>
    </div>
  );
};

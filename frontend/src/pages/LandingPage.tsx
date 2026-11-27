import React from 'react';
import { motion } from 'framer-motion';
import {
  ShieldAlert,
  Zap,
  Layers,
  BarChart3,
  Database,
  ArrowRight,
  TrendingUp,
  Cpu,
  FileCheck2,
  Terminal,
  ChevronDown,
  Shield,
  Activity,
} from 'lucide-react';
import { ExecutiveKPIs } from '../types';
import { HeroAnimation } from '../components/HeroAnimation';

interface LandingPageProps {
  kpis: ExecutiveKPIs | null;
  onLaunchDashboard: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ kpis, onLaunchDashboard }) => {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-bg-main text-text-primary selection:bg-accent-lime selection:text-bg-main font-body">
      {/* 1. NAVBAR */}
      <nav className="fixed top-0 left-0 right-0 h-20 bg-bg-main/90 backdrop-blur-md border-b border-border z-50 px-6 lg:px-16 flex items-center justify-between">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <div className="w-9 h-9 rounded-sm bg-accent-lime/10 border border-accent-lime/40 flex items-center justify-center text-accent-lime font-mono font-bold text-lg shadow-lime-glow">
            B
          </div>
          <div>
            <span className="font-heading font-bold text-xl tracking-wider text-text-primary block leading-tight">
              BLACKLEDGER
            </span>
            <span className="text-[10px] font-mono text-text-muted tracking-widest block uppercase">
              Financial Intelligence
            </span>
          </div>
        </div>

        <div className="hidden md:flex items-center space-x-8 text-xs font-mono tracking-wider text-text-secondary">
          <button onClick={() => scrollTo('overview')} className="hover:text-accent-lime transition-colors">
            OVERVIEW
          </button>
          <button onClick={() => scrollTo('pipeline')} className="hover:text-accent-lime transition-colors">
            PIPELINE
          </button>
          <button onClick={() => scrollTo('features')} className="hover:text-accent-lime transition-colors">
            CAPABILITIES
          </button>
          <button onClick={() => scrollTo('methodology')} className="hover:text-accent-lime transition-colors">
            METHODOLOGY
          </button>
        </div>

        <button
          onClick={onLaunchDashboard}
          className="flex items-center space-x-2 px-5 py-2.5 bg-accent-lime hover:bg-accent-limeHover text-bg-main font-mono text-xs font-bold uppercase tracking-wider rounded-sm shadow-lime-glow transition-all"
        >
          <span>Launch Terminal</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </nav>

      {/* 2. HERO SECTION WITH CANVAS NETWORK */}
      <section className="relative min-h-screen pt-32 pb-20 px-6 lg:px-16 flex flex-col justify-center items-center text-center overflow-hidden bg-grid-pattern">
        {/* Dynamic canvas financial nodes & transaction packets */}
        <HeroAnimation />
        {/* Ambient lighting glow */}
        <div className="absolute top-1/4 w-96 h-96 bg-accent-lime/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 w-80 h-80 bg-accent-orange/5 rounded-full blur-3xl pointer-events-none" />

        {/* Live System Indicator */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center space-x-2 px-3 py-1.5 bg-bg-surface border border-border rounded-full text-xs font-mono text-text-secondary mb-8"
        >
          <span className="w-2 h-2 rounded-full bg-accent-lime animate-pulse" />
          <span>PRODUCTION-GRADE FRAUD PATTERN ANALYSIS PLATFORM</span>
        </motion.div>

        {/* Big Editorial Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl sm:text-7xl lg:text-8xl font-heading font-black tracking-tighter text-text-primary uppercase leading-none max-w-5xl"
        >
          EVERY TRANSACTION <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-lime via-text-primary to-accent-orange">
            HAS A STORY.
          </span>
        </motion.h1>

        {/* Supporting Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-lg sm:text-xl text-text-secondary max-w-2xl font-body font-normal leading-relaxed"
        >
          Intelligent transaction analysis. Suspicious pattern detection.
          Financial insights that matter — powered by Python data engineering, Oracle SQL window velocity, and interactive reporting.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex flex-col sm:flex-row items-center gap-4"
        >
          <button
            onClick={onLaunchDashboard}
            className="w-full sm:w-auto px-8 py-4 bg-accent-lime hover:bg-accent-limeHover text-bg-main font-mono text-sm font-bold uppercase tracking-wider rounded-sm shadow-lime-glow flex items-center justify-center space-x-2 transition-all"
          >
            <span>Launch Intelligence Terminal</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => scrollTo('pipeline')}
            className="w-full sm:w-auto px-8 py-4 bg-bg-surface hover:bg-bg-surfaceHover border border-border text-text-primary font-mono text-sm font-semibold uppercase tracking-wider rounded-sm transition-all"
          >
            Explore Methodology
          </button>
        </motion.div>

        {/* 3. LIVE DATASET STATS PREVIEW */}
        <motion.div
          id="overview"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="mt-20 w-full max-w-5xl bg-bg-secondary border border-border p-6 rounded-sm shadow-terminal"
        >
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-border text-xs font-mono text-text-secondary">
            <span className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-accent-lime" />
              LIVE DATASET INTELLIGENCE SNAPSHOT
            </span>
            <span className="text-text-muted">REAL INGESTED BENCHMARK RECORDS</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-left">
            <div className="p-4 bg-bg-surface border border-border/80 rounded-sm">
              <span className="text-xs uppercase font-mono text-text-secondary block mb-1">
                Total Ingested Txns
              </span>
              <div className="text-3xl font-mono font-bold text-text-primary">
                {kpis ? kpis.total_transactions.toLocaleString() : '0'}
              </div>
              <span className="text-[11px] text-text-muted mt-1 block">
                Validated transactions
              </span>
            </div>

            <div className="p-4 bg-bg-surface border border-accent-orange/30 rounded-sm">
              <span className="text-xs uppercase font-mono text-accent-orange block mb-1">
                Flagged by Engine
              </span>
              <div className="text-3xl font-mono font-bold text-accent-orange">
                {kpis ? kpis.flagged_transactions.toLocaleString() : '0'}
              </div>
              <span className="text-[11px] text-text-muted mt-1 block">
                {kpis ? `${kpis.flag_rate_pct.toFixed(2)}% flag rate` : '0%'}
              </span>
            </div>

            <div className="p-4 bg-bg-surface border border-accent-coral/30 rounded-sm">
              <span className="text-xs uppercase font-mono text-accent-coral block mb-1">
                Actual Fraud Cases
              </span>
              <div className="text-3xl font-mono font-bold text-accent-coral">
                {kpis ? kpis.actual_fraud_count.toLocaleString() : '0'}
              </div>
              <span className="text-[11px] text-text-muted mt-1 block">
                {kpis ? `${kpis.fraud_rate_pct.toFixed(2)}% ground truth` : '0%'}
              </span>
            </div>

            <div className="p-4 bg-bg-surface border border-accent-lime/30 rounded-sm">
              <span className="text-xs uppercase font-mono text-accent-lime block mb-1">
                Detection Precision
              </span>
              <div className="text-3xl font-mono font-bold text-accent-lime">
                {kpis ? `${(kpis.precision * 100).toFixed(1)}%` : '0%'}
              </div>
              <span className="text-[11px] text-text-muted mt-1 block">
                {kpis ? `Recall: ${(kpis.recall * 100).toFixed(1)}%` : '0%'}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Scroll Indicator */}
        <div className="mt-12 flex flex-col items-center text-text-muted text-xs font-mono animate-bounce cursor-pointer" onClick={() => scrollTo('pipeline')}>
          <span>SCROLL FOR ARCHITECTURE</span>
          <ChevronDown className="w-4 h-4 mt-1" />
        </div>
      </section>

      {/* 4. HOW IT WORKS / PIPELINE SECTION */}
      <section id="pipeline" className="py-24 px-6 lg:px-16 border-t border-border bg-bg-secondary">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-xs font-mono uppercase tracking-widest text-accent-lime block mb-2">
              ARCHITECTURE & WORKFLOW
            </span>
            <h2 className="text-3xl sm:text-5xl font-heading font-black text-text-primary uppercase tracking-tight">
              HOW BLACKLEDGER WORKS
            </h2>
            <p className="text-text-secondary mt-3 max-w-xl mx-auto text-sm">
              An end-to-end multi-stage pipeline designed according to banking intelligence and regulatory compliance standards.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
            {/* Step 1 */}
            <div className="p-6 bg-bg-surface border border-border rounded-sm relative">
              <div className="w-8 h-8 rounded-sm bg-accent-lime/10 border border-accent-lime text-accent-lime font-mono font-bold flex items-center justify-center text-sm mb-4">
                01
              </div>
              <h3 className="font-heading font-bold text-base text-text-primary uppercase mb-2">
                Raw Data Ingestion
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Imports real credit card transaction benchmarks (European fraud sample & card velocity records).
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-6 bg-bg-surface border border-border rounded-sm relative">
              <div className="w-8 h-8 rounded-sm bg-accent-lime/10 border border-accent-lime text-accent-lime font-mono font-bold flex items-center justify-center text-sm mb-4">
                02
              </div>
              <h3 className="font-heading font-bold text-base text-text-primary uppercase mb-2">
                Python Cleaning
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Resolves negative amounts, unparseable dates, and duplicate IDs without destroying repeat purchases.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-6 bg-bg-surface border border-border rounded-sm relative">
              <div className="w-8 h-8 rounded-sm bg-accent-orange/10 border border-accent-orange text-accent-orange font-mono font-bold flex items-center justify-center text-sm mb-4">
                03
              </div>
              <h3 className="font-heading font-bold text-base text-text-primary uppercase mb-2">
                Fraud Engine & IQR
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Applies IQR outlier detection + 3 independent detection rules (High Amount, Velocity, Rapid High-Value).
              </p>
            </div>

            {/* Step 4 */}
            <div className="p-6 bg-bg-surface border border-border rounded-sm relative">
              <div className="w-8 h-8 rounded-sm bg-accent-orange/10 border border-accent-orange text-accent-orange font-mono font-bold flex items-center justify-center text-sm mb-4">
                04
              </div>
              <h3 className="font-heading font-bold text-base text-text-primary uppercase mb-2">
                Oracle SQL Views
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Executes true rolling time window functions (`RANGE BETWEEN 120 SECOND PRECEDING`) and star schema views.
              </p>
            </div>

            {/* Step 5 */}
            <div className="p-6 bg-bg-surface border border-accent-lime/40 rounded-sm relative shadow-lime-glow">
              <div className="w-8 h-8 rounded-sm bg-accent-lime text-bg-main font-mono font-bold flex items-center justify-center text-sm mb-4">
                05
              </div>
              <h3 className="font-heading font-bold text-base text-text-primary uppercase mb-2">
                Terminal & Power BI
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                High-contrast terminal dashboard with deep-dive forensic panels and Power BI deliverable extracts.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FEATURES / CAPABILITIES SECTION */}
      <section id="features" className="py-24 px-6 lg:px-16 border-t border-border bg-bg-main">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-xs font-mono uppercase tracking-widest text-accent-orange block mb-2">
              CORE CAPABILITIES
            </span>
            <h2 className="text-3xl sm:text-5xl font-heading font-black text-text-primary uppercase tracking-tight">
              BANK-GRADE FRAUD INTELLIGENCE
            </h2>
            <p className="text-text-secondary mt-3 max-w-xl mx-auto text-sm">
              Built for production financial institutions to separate statistical anomalies from genuine coordinated fraud attacks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="p-6 bg-bg-surface border border-border hover:border-accent-lime/50 transition-all rounded-sm group">
              <div className="p-3 bg-bg-secondary w-fit rounded-sm mb-4 border border-border group-hover:border-accent-lime/30">
                <Layers className="w-6 h-6 text-accent-lime" />
              </div>
              <h3 className="font-heading font-bold text-lg text-text-primary mb-2">
                Transaction Monitoring
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Real-time transaction stream parsing with multi-dimensional filtering by card, amount tier, merchant category, and status.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 bg-bg-surface border border-border hover:border-accent-orange/50 transition-all rounded-sm group">
              <div className="p-3 bg-bg-secondary w-fit rounded-sm mb-4 border border-border group-hover:border-accent-orange/30">
                <TrendingUp className="w-6 h-6 text-accent-orange" />
              </div>
              <h3 className="font-heading font-bold text-lg text-text-primary mb-2">
                Statistical Outlier Detection
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Strict Interquartile Range (IQR = Q3 - Q1) computation with card-level historical Z-score variance tracking.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 bg-bg-surface border border-border hover:border-accent-coral/50 transition-all rounded-sm group">
              <div className="p-3 bg-bg-secondary w-fit rounded-sm mb-4 border border-border group-hover:border-accent-coral/30">
                <ShieldAlert className="w-6 h-6 text-accent-coral" />
              </div>
              <h3 className="font-heading font-bold text-lg text-text-primary mb-2">
                Multi-Rule Detection Engine
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Configurable detection rules: High Transaction Amount, Velocity Burst, and Rapid High-Value Transaction clustering.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-6 bg-bg-surface border border-border hover:border-accent-lime/50 transition-all rounded-sm group">
              <div className="p-3 bg-bg-secondary w-fit rounded-sm mb-4 border border-border group-hover:border-accent-lime/30">
                <Zap className="w-6 h-6 text-accent-lime" />
              </div>
              <h3 className="font-heading font-bold text-lg text-text-primary mb-2">
                Oracle SQL Velocity
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                True rolling time-frame window queries handling midnight transitions, concurrent card swipes, and sub-second bursts.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="p-6 bg-bg-surface border border-border hover:border-accent-orange/50 transition-all rounded-sm group">
              <div className="p-3 bg-bg-secondary w-fit rounded-sm mb-4 border border-border group-hover:border-accent-orange/30">
                <Terminal className="w-6 h-6 text-accent-orange" />
              </div>
              <h3 className="font-heading font-bold text-lg text-text-primary mb-2">
                Forensic Investigation
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Transaction-level deep dive panel displaying card historical trails, rule trigger logic, and ground truth validation.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="p-6 bg-bg-surface border border-border hover:border-accent-coral/50 transition-all rounded-sm group">
              <div className="p-3 bg-bg-secondary w-fit rounded-sm mb-4 border border-border group-hover:border-accent-coral/30">
                <BarChart3 className="w-6 h-6 text-accent-coral" />
              </div>
              <h3 className="font-heading font-bold text-lg text-text-primary mb-2">
                Performance Accreditation
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Rigorous confusion matrix evaluation calculating Precision, Recall, F1, and False Positive Rate on highly imbalanced data.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. METHODOLOGY SECTION */}
      <section id="methodology" className="py-24 px-6 lg:px-16 border-t border-border bg-bg-secondary">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-xs font-mono uppercase tracking-widest text-text-muted block mb-2">
              AUDIT & DATA SCIENCE STANDARDS
            </span>
            <h2 className="text-3xl sm:text-5xl font-heading font-black text-text-primary uppercase tracking-tight">
              SCIENTIFIC METHODOLOGY
            </h2>
          </div>

          <div className="space-y-6 text-xs font-mono text-text-secondary">
            <div className="p-6 bg-bg-surface border border-border rounded-sm">
              <h4 className="text-sm font-heading font-bold text-accent-lime uppercase mb-2">
                1. Statistical Outlier Boundaries (Interquartile Range)
              </h4>
              <p className="leading-relaxed">
                Rather than arbitrary standard deviations which assume normal distribution, financial transaction amounts follow a heavy-tailed lognormal curve. BLACKLEDGER implements non-parametric IQR bounds:
              </p>
              <div className="my-3 p-3 bg-bg-main border border-border text-accent-lime text-xs">
                IQR = Q3 - Q1 | Lower Bound = max(0, Q1 - 1.5 * IQR) | Upper Bound = Q3 + 1.5 * IQR
              </div>
              <p className="leading-relaxed text-text-muted">
                Transactions exceeding the upper boundary are flagged as outliers and scored continuously without blindly assuming guilt.
              </p>
            </div>

            <div className="p-6 bg-bg-surface border border-border rounded-sm">
              <h4 className="text-sm font-heading font-bold text-accent-orange uppercase mb-2">
                2. Oracle SQL Rolling Time-Window Velocity
              </h4>
              <p className="leading-relaxed">
                Many naive implementations use preceding N rows instead of wall-clock time. BLACKLEDGER executes true time-frame range windows:
              </p>
              <div className="my-3 p-3 bg-bg-main border border-border text-accent-orange text-xs">
                COUNT(*) OVER (PARTITION BY card_id ORDER BY transaction_time RANGE BETWEEN NUMTODSINTERVAL(120, 'SECOND') PRECEDING AND CURRENT ROW)
              </div>
              <p className="leading-relaxed text-text-muted">
                Seamlessly handles midnight transitions (23:59:50 to 00:01:20 next day) and simultaneous transactions on distributed payment terminals.
              </p>
            </div>

            <div className="p-6 bg-bg-surface border border-border rounded-sm">
              <h4 className="text-sm font-heading font-bold text-accent-coral uppercase mb-2">
                3. Precision vs Recall on Imbalanced Financial Data
              </h4>
              <p className="leading-relaxed">
                In credit card fraud, fraudulent transactions represent less than 1% of total volume. Overall accuracy is a misleading metric (a model predicting all 0s has 99.5% accuracy). BLACKLEDGER evaluates:
              </p>
              <div className="my-3 p-3 bg-bg-main border border-border text-accent-coral text-xs">
                Precision = TP / (TP + FP) | Recall = TP / (TP + FN) | FPR = FP / (FP + TN)
              </div>
              <p className="leading-relaxed text-text-muted">
                Unlabelled transactions are rigorously quarantined to prevent artificial inflation of performance figures.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CTA SECTION */}
      <section className="py-24 px-6 lg:px-16 border-t border-border bg-bg-main text-center relative overflow-hidden">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl sm:text-5xl font-heading font-black text-text-primary uppercase tracking-tight">
            TURN TRANSACTION DATA INTO FINANCIAL INTELLIGENCE.
          </h2>
          <p className="mt-4 text-text-secondary text-sm max-w-xl mx-auto">
            Experience the interactive terminal with real loaded benchmark datasets, live filter updates, and Oracle SQL window analytics.
          </p>
          <div className="mt-8">
            <button
              onClick={onLaunchDashboard}
              className="px-8 py-4 bg-accent-lime hover:bg-accent-limeHover text-bg-main font-mono text-sm font-bold uppercase tracking-wider rounded-sm shadow-lime-glow inline-flex items-center space-x-2 transition-all"
            >
              <span>Explore Analytics Terminal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 8. FOOTER */}
      <footer className="py-12 px-6 lg:px-16 border-t border-border bg-bg-secondary text-xs font-mono text-text-secondary">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-3">
            <div className="w-6 h-6 rounded-sm bg-accent-lime/10 border border-accent-lime/40 flex items-center justify-center text-accent-lime font-mono font-bold text-xs">
              B
            </div>
            <span className="font-heading font-bold text-sm text-text-primary">
              BLACKLEDGER PLATFORM
            </span>
            <span className="text-text-muted">| Academic & Enterprise Deliverable</span>
          </div>

          <div className="flex items-center space-x-6 text-text-muted">
            <span>FastAPI + Python Engine</span>
            <span>Oracle SQL Window Functions</span>
            <span>React + Vite + Tailwind</span>
            <span>Power BI Ready</span>
          </div>

          <div className="text-text-muted">
            © 2026 BLACKLEDGER. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

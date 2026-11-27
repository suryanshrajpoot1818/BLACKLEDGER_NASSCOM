import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LandingPage } from './pages/LandingPage';
import { OverviewPage } from './pages/OverviewPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { VelocityPage } from './pages/VelocityPage';
import { FraudPatternsPage } from './pages/FraudPatternsPage';
import { PerformancePage } from './pages/PerformancePage';
import { DataQualityPage } from './pages/DataQualityPage';
import { ReportsPage } from './pages/ReportsPage';
import { DetectionEnginePage } from './pages/DetectionEnginePage';
import { SettingsPage } from './pages/SettingsPage';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { LiveTicker } from './components/LiveTicker';
import { CommandPalette } from './components/CommandPalette';
import { InvestigationModal } from './components/InvestigationModal';
import { useToast } from './components/Toast';
import { apiService } from './services/api';
import { ExecutiveKPIs, PerformanceReport, FraudPatterns } from './types';

export const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<'landing' | 'dashboard'>('landing');
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedTxnId, setSelectedTxnId] = useState<string | null>(null);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);

  // Analytics states
  const [kpis, setKpis] = useState<ExecutiveKPIs | null>(null);
  const [performance, setPerformance] = useState<PerformanceReport | null>(null);
  const [patterns, setPatterns] = useState<FraudPatterns | null>(null);
  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const { showToast } = useToast();

  const loadAllData = async () => {
    try {
      const [kpiRes, perfRes, patRes, healthRes] = await Promise.all([
        apiService.getExecutiveKPIs().catch(() => null),
        apiService.getPerformance().catch(() => null),
        apiService.getPatterns().catch(() => null),
        apiService.getHealth().catch(() => null),
      ]);
      setKpis(kpiRes);
      setPerformance(perfRes);
      setPatterns(patRes);
      setHealth(healthRes);
    } catch (err) {
      console.error('Data loading error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (viewMode === 'dashboard') {
      showToast({
        type: 'info',
        title: 'Forensic Terminal Online',
        message: 'Loaded 4,022 transactions. Press ⌘K for Command CLI.',
      });
    }
  }, [viewMode]);

  const getPageTitle = (tab: string) => {
    switch (tab) {
      case 'overview':
        return 'Executive Overview';
      case 'transactions':
        return 'Transactions Ledger';
      case 'patterns':
        return 'Fraud Patterns & Signatures';
      case 'velocity':
        return 'Transaction Velocity (Oracle SQL)';
      case 'performance':
        return 'Model Accreditation & Evaluation';
      case 'detection':
        return 'Fraud Rule Engine';
      case 'dataquality':
        return 'Data Quality Center';
      case 'reports':
        return 'Power BI & Deliverables';
      case 'settings':
        return 'System & Database Architecture';
      default:
        return 'Dashboard';
    }
  };

  if (viewMode === 'landing') {
    return (
      <LandingPage
        kpis={kpis}
        onLaunchDashboard={() => setViewMode('dashboard')}
      />
    );
  }

  return (
    <div className="flex h-screen bg-bg-main text-text-primary overflow-hidden font-body antialiased">
      {/* Global Dossier Investigation Modal */}
      <InvestigationModal
        transactionId={selectedTxnId}
        onClose={() => setSelectedTxnId(null)}
      />

      {/* Quick Terminal Command Palette (Ctrl+K / Cmd+K) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigate={(tab) => setActiveTab(tab)}
        onInspectTxn={(id) => setSelectedTxnId(id)}
        onRefresh={loadAllData}
      />

      {/* Collapsible Terminal Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        dbMode={health?.database?.mode || 'LOCAL_DEVELOPMENT_SQLITE'}
        onOpenLanding={() => setViewMode('landing')}
      />

      {/* Main View Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <TopBar
          pageTitle={getPageTitle(activeTab)}
          activeDataset={health?.active_dataset || 'card_velocity_transactions.csv'}
          recordCount={kpis?.total_transactions || 0}
          dbMode={health?.database?.mode || 'LOCAL_DEVELOPMENT_SQLITE'}
          onRefresh={loadAllData}
          onUploadSuccess={loadAllData}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          searchTerm={searchTerm}
          setSearchTerm={(term) => {
            setSearchTerm(term);
            if (term && activeTab !== 'transactions') {
              setActiveTab('transactions');
            }
          }}
        />

        {/* Real-Time Live Forensic Ticker */}
        <LiveTicker onInspect={(id) => setSelectedTxnId(id)} />

        {/* Dashboard Page Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-bg-main bg-dot-pattern">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'overview' && (
                <OverviewPage
                  kpis={kpis}
                  performance={performance}
                  patterns={patterns}
                  onNavigateToTab={setActiveTab}
                />
              )}
              {activeTab === 'transactions' && <TransactionsPage />}
              {activeTab === 'patterns' && <FraudPatternsPage patterns={patterns} />}
              {activeTab === 'velocity' && <VelocityPage />}
              {activeTab === 'performance' && (
                <PerformancePage
                  performance={performance}
                  kpis={kpis}
                  onRefreshAll={loadAllData}
                />
              )}
              {activeTab === 'detection' && (
                <DetectionEnginePage onRefreshAll={loadAllData} />
              )}
              {activeTab === 'dataquality' && <DataQualityPage />}
              {activeTab === 'reports' && <ReportsPage />}
              {activeTab === 'settings' && <SettingsPage />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

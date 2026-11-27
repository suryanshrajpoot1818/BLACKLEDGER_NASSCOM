import React from 'react';
import {
  LayoutDashboard,
  Layers,
  ShieldCheck,
  TrendingUp,
  Zap,
  BarChart2,
  FileCheck2,
  FileSpreadsheet,
  Settings,
  ChevronLeft,
  ChevronRight,
  Database,
  ArrowUpRight,
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isCollapsed: boolean;
  setIsCollapsed: (val: boolean) => void;
  dbMode: string;
  onOpenLanding: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isCollapsed,
  setIsCollapsed,
  dbMode,
  onOpenLanding,
}) => {
  const navItems = [
    { id: 'overview', label: 'Executive Overview', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions Ledger', icon: Layers },
    { id: 'patterns', label: 'Fraud Patterns', icon: TrendingUp },
    { id: 'velocity', label: 'Transaction Velocity', icon: Zap },
    { id: 'performance', label: 'Rule Performance', icon: BarChart2 },
    { id: 'detection', label: 'Detection Engine', icon: ShieldCheck },
    { id: 'dataquality', label: 'Data Quality Center', icon: FileCheck2 },
    { id: 'reports', label: 'Power BI & Reports', icon: FileSpreadsheet },
    { id: 'settings', label: 'System Settings', icon: Settings },
  ];

  return (
    <aside
      className={`relative bg-bg-secondary border-r border-border transition-all duration-300 flex flex-col justify-between select-none z-30 ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Top Branding */}
      <div>
        <div className="h-16 flex items-center justify-between px-4 border-b border-border">
          {!isCollapsed && (
            <div
              onClick={onOpenLanding}
              className="flex items-center space-x-2.5 cursor-pointer group"
            >
              <div className="w-8 h-8 rounded-sm bg-accent-lime/10 border border-accent-lime/40 flex items-center justify-center text-accent-lime font-mono font-bold text-base shadow-lime-glow">
                B
              </div>
              <div>
                <span className="font-heading font-bold text-base tracking-wider text-text-primary block leading-none">
                  BLACKLEDGER
                </span>
                <span className="text-[10px] font-mono text-text-muted tracking-tight">
                  FINANCIAL INTELLIGENCE
                </span>
              </div>
            </div>
          )}

          {isCollapsed && (
            <div
              onClick={onOpenLanding}
              className="w-8 h-8 mx-auto rounded-sm bg-accent-lime/10 border border-accent-lime/40 flex items-center justify-center text-accent-lime font-mono font-bold cursor-pointer"
            >
              B
            </div>
          )}

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={`p-1.5 text-text-muted hover:text-text-primary hover:bg-bg-surface rounded-sm transition-colors ${
              isCollapsed ? 'hidden' : 'block'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-sm transition-all text-xs font-mono tracking-wide ${
                  isActive
                    ? 'bg-accent-lime/10 border border-accent-lime/30 text-accent-lime font-bold shadow-lime-glow'
                    : 'text-text-secondary hover:text-text-primary hover:bg-bg-surface border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-accent-lime' : 'text-text-muted'}`} />
                {!isCollapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-border bg-bg-surface/50">
        {!isCollapsed ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-text-muted">
              <span>DATABASE CORE</span>
              <span className="flex items-center gap-1 text-accent-lime">
                <span className="w-1.5 h-1.5 rounded-full bg-accent-lime animate-ping" />
                ONLINE
              </span>
            </div>

            <div className="p-2 bg-bg-main border border-border rounded-sm flex items-center space-x-2">
              <Database className="w-3.5 h-3.5 text-accent-orange flex-shrink-0" />
              <div className="truncate text-[10px] font-mono text-text-secondary">
                {dbMode === 'ORACLE_ENTERPRISE' ? 'Oracle DB (Live)' : 'Local Engine (SQLite)'}
              </div>
            </div>

            <button
              onClick={onOpenLanding}
              className="w-full py-1.5 px-2 bg-bg-secondary hover:bg-bg-surface border border-border text-text-secondary hover:text-text-primary text-[10px] font-mono rounded-sm flex items-center justify-center gap-1 transition-colors"
            >
              Back to Landing Page <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <div className="flex justify-center">
            <button
              onClick={() => setIsCollapsed(false)}
              className="p-1.5 text-text-muted hover:text-text-primary"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};

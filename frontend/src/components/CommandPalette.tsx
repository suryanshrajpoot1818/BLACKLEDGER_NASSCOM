import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Command,
  ArrowRight,
  ShieldAlert,
  Layers,
  Activity,
  Zap,
  BarChart3,
  Sliders,
  Database,
  FileText,
  FileCheck2,
  RefreshCw,
  X,
} from 'lucide-react';

interface CommandItem {
  id: string;
  title: string;
  category: 'Navigation' | 'Forensic Cases' | 'Operations';
  shortcut?: string;
  icon: any;
  action: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: string) => void;
  onInspectTxn: (id: string) => void;
  onRefresh: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onInspectTxn,
  onRefresh,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands: CommandItem[] = [
    // Navigation
    {
      id: 'nav-overview',
      title: 'Jump to Executive Overview',
      category: 'Navigation',
      shortcut: 'G O',
      icon: Layers,
      action: () => {
        onNavigate('overview');
        onClose();
      },
    },
    {
      id: 'nav-transactions',
      title: 'Jump to Transactions Ledger',
      category: 'Navigation',
      shortcut: 'G T',
      icon: Activity,
      action: () => {
        onNavigate('transactions');
        onClose();
      },
    },
    {
      id: 'nav-patterns',
      title: 'Jump to Fraud Patterns & Signatures',
      category: 'Navigation',
      shortcut: 'G P',
      icon: ShieldAlert,
      action: () => {
        onNavigate('patterns');
        onClose();
      },
    },
    {
      id: 'nav-velocity',
      title: 'Jump to Transaction Velocity (Oracle SQL)',
      category: 'Navigation',
      shortcut: 'G V',
      icon: Zap,
      action: () => {
        onNavigate('velocity');
        onClose();
      },
    },
    {
      id: 'nav-performance',
      title: 'Jump to Model Accreditation & Evaluation',
      category: 'Navigation',
      shortcut: 'G M',
      icon: BarChart3,
      action: () => {
        onNavigate('performance');
        onClose();
      },
    },
    {
      id: 'nav-detection',
      title: 'Jump to Fraud Rule Engine Settings',
      category: 'Navigation',
      shortcut: 'G E',
      icon: Sliders,
      action: () => {
        onNavigate('detection');
        onClose();
      },
    },
    {
      id: 'nav-dataquality',
      title: 'Jump to Data Quality Center (100% Score)',
      category: 'Navigation',
      shortcut: 'G Q',
      icon: FileCheck2,
      action: () => {
        onNavigate('dataquality');
        onClose();
      },
    },
    {
      id: 'nav-reports',
      title: 'Jump to Power BI Deliverables & Reports',
      category: 'Navigation',
      shortcut: 'G R',
      icon: FileText,
      action: () => {
        onNavigate('reports');
        onClose();
      },
    },
    {
      id: 'nav-settings',
      title: 'Jump to System & Database Architecture',
      category: 'Navigation',
      shortcut: 'G S',
      icon: Database,
      action: () => {
        onNavigate('settings');
        onClose();
      },
    },
    // Forensic Cases
    {
      id: 'case-burst',
      title: 'Inspect Velocity Attack (TXN-104001: 7 txns in 90s)',
      category: 'Forensic Cases',
      shortcut: 'CASE 1',
      icon: ShieldAlert,
      action: () => {
        onInspectTxn('TXN-104001');
        onClose();
      },
    },
    {
      id: 'case-highval',
      title: 'Inspect Rapid High-Value Attack (TXN-104008: $2,850)',
      category: 'Forensic Cases',
      shortcut: 'CASE 2',
      icon: ShieldAlert,
      action: () => {
        onInspectTxn('TXN-104008');
        onClose();
      },
    },
    {
      id: 'case-crossover',
      title: 'Inspect Midnight Rollover Attack (TXN-104015)',
      category: 'Forensic Cases',
      shortcut: 'CASE 3',
      icon: ShieldAlert,
      action: () => {
        onInspectTxn('TXN-104015');
        onClose();
      },
    },
    {
      id: 'case-outlier',
      title: 'Inspect Extreme Outlier Spike (TXN-104012: $9,850)',
      category: 'Forensic Cases',
      shortcut: 'CASE 4',
      icon: ShieldAlert,
      action: () => {
        onInspectTxn('TXN-104012');
        onClose();
      },
    },
    // Operations
    {
      id: 'op-refresh',
      title: 'Refresh All Analytics & Ledger Telemetry',
      category: 'Operations',
      shortcut: '⌘ R',
      icon: RefreshCw,
      action: () => {
        onRefresh();
        onClose();
      },
    },
  ];

  const filtered = commands.filter((cmd) => {
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      cmd.title.toLowerCase().includes(q) ||
      cmd.category.toLowerCase().includes(q) ||
      (cmd.shortcut && cmd.shortcut.toLowerCase().includes(q))
    );
  });

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filtered.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filtered.length) % Math.max(1, filtered.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[selectedIndex]) {
        filtered[selectedIndex].action();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-bg-main/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -15 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-xl bg-bg-secondary border border-border shadow-2xl rounded-sm overflow-hidden flex flex-col font-mono"
        >
          {/* Search Header */}
          <div className="flex items-center px-4 py-3 border-b border-border bg-bg-surface">
            <Search className="w-4 h-4 text-text-muted mr-3 flex-shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a command, page name, or transaction ID..."
              className="w-full bg-transparent text-sm text-text-primary placeholder:text-text-muted outline-none"
            />
            <button
              onClick={onClose}
              className="p-1 text-text-muted hover:text-text-primary rounded-sm transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* List of Commands */}
          <div className="max-h-80 overflow-y-auto p-2 divide-y divide-border/20">
            {filtered.length === 0 ? (
              <div className="py-8 text-center text-xs text-text-muted">
                No matching commands or transactions found for "{query}".
              </div>
            ) : (
              filtered.map((item, idx) => {
                const Icon = item.icon;
                const isSelected = idx === selectedIndex;
                return (
                  <div
                    key={item.id}
                    onClick={item.action}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-sm cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-accent-lime/10 text-accent-lime border-l-2 border-accent-lime'
                        : 'text-text-secondary hover:bg-bg-surfaceHover hover:text-text-primary'
                    }`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <div
                        className={`p-1.5 rounded-sm ${
                          isSelected ? 'bg-accent-lime/20 text-accent-lime' : 'bg-bg-surface text-text-muted'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="truncate">
                        <span className="text-xs font-semibold block truncate">{item.title}</span>
                        <span className="text-[10px] text-text-muted uppercase">
                          {item.category}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 flex-shrink-0 ml-3">
                      {item.shortcut && (
                        <span className="text-[10px] px-1.5 py-0.5 bg-bg-surface border border-border text-text-muted rounded-sm">
                          {item.shortcut}
                        </span>
                      )}
                      {isSelected && <ArrowRight className="w-3.5 h-3.5 text-accent-lime" />}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer with Hint */}
          <div className="flex items-center justify-between px-4 py-2 border-t border-border bg-bg-surface text-[11px] text-text-muted">
            <div className="flex items-center space-x-3">
              <span>↑↓ Navigate</span>
              <span>↵ Execute</span>
              <span>ESC Close</span>
            </div>
            <div className="flex items-center space-x-1 text-accent-lime">
              <Command className="w-3 h-3" />
              <span>BLACKLEDGER CLI</span>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

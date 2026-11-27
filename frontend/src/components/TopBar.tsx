import React, { useRef } from 'react';
import { Search, UploadCloud, RefreshCw, Database, Terminal, Shield, Command } from 'lucide-react';
import { useToast } from './Toast';
import { apiService } from '../services/api';

interface TopBarProps {
  pageTitle: string;
  activeDataset: string;
  recordCount: number;
  dbMode: string;
  onRefresh: () => void;
  onUploadSuccess: () => void;
  searchTerm: string;
  setSearchTerm: (s: string) => void;
  onOpenCommandPalette?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  pageTitle,
  activeDataset,
  recordCount,
  dbMode,
  onRefresh,
  onUploadSuccess,
  searchTerm,
  setSearchTerm,
  onOpenCommandPalette,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      await apiService.uploadDataset(file);
      showToast({
        type: 'success',
        title: 'Dataset Ingested',
        message: `Successfully loaded ${file.name} into database tables.`,
      });
      onUploadSuccess();
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Dataset Upload Error',
        message: err.message || 'Could not parse dataset CSV',
      });
    }
  };

  return (
    <header className="h-16 bg-bg-secondary border-b border-border px-6 flex items-center justify-between z-20">
      {/* Page Title & Breadcrumb */}
      <div className="flex items-center space-x-3">
        <h2 className="text-lg font-heading font-bold text-text-primary uppercase tracking-wide">
          {pageTitle}
        </h2>
        <span className="text-border text-sm">/</span>
        <div className="flex items-center space-x-2">
          <span className="text-xs font-mono px-2 py-0.5 bg-bg-surface border border-border text-accent-lime rounded-sm">
            {activeDataset || 'card_velocity_transactions.csv'}
          </span>
          <span className="text-xs font-mono text-text-muted">
            ({recordCount.toLocaleString()} records)
          </span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center space-x-4">
        {/* Global Search */}
        <div className="relative hidden md:block">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search txn ID or card..."
            className="w-56 bg-bg-surface border border-border focus:border-accent-lime px-3 py-1.5 pl-9 text-xs font-mono text-text-primary placeholder:text-text-muted rounded-sm outline-none transition-colors"
          />
        </div>

        {/* Command Palette Trigger */}
        {onOpenCommandPalette && (
          <button
            onClick={onOpenCommandPalette}
            className="hidden sm:flex items-center space-x-1.5 px-2.5 py-1.5 bg-bg-surface hover:bg-bg-surfaceHover border border-border hover:border-accent-lime text-text-muted hover:text-accent-lime text-xs font-mono rounded-sm transition-all"
            title="Open Command Palette (Ctrl+K)"
          >
            <Command className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Command CLI</span>
            <kbd className="text-[10px] px-1 py-0.2 bg-bg-main border border-border text-text-muted rounded-sm">
              ⌘K
            </kbd>
          </button>
        )}

        {/* Database Status Pill */}
        <div className="hidden lg:flex items-center space-x-1.5 px-2.5 py-1 bg-bg-surface border border-border rounded-sm text-xs font-mono text-text-secondary">
          <Database className="w-3.5 h-3.5 text-accent-orange" />
          <span>{dbMode === 'ORACLE_ENTERPRISE' ? 'Oracle DB' : 'SQLite Local Engine'}</span>
        </div>

        {/* Upload Dataset Button */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".csv"
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center space-x-1.5 px-3 py-1.5 bg-bg-surface hover:bg-bg-surfaceHover border border-border hover:border-accent-lime text-text-primary hover:text-accent-lime text-xs font-mono rounded-sm transition-all"
        >
          <UploadCloud className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Upload CSV</span>
        </button>

        {/* Refresh Button */}
        <button
          onClick={onRefresh}
          title="Refresh analytics data"
          className="p-1.5 bg-bg-surface hover:bg-bg-surfaceHover border border-border text-text-secondary hover:text-text-primary rounded-sm transition-all"
        >
          <RefreshCw className="w-4 h-4" />
        </button>

        {/* System Terminal Pill */}
        <div className="flex items-center space-x-1.5 pl-2 border-l border-border text-xs font-mono text-accent-lime">
          <span className="w-2 h-2 rounded-full bg-accent-lime animate-pulse" />
          <span className="hidden xl:inline text-text-muted font-normal">ENGINE:</span>
          <span>ACTIVE</span>
        </div>
      </div>
    </header>
  );
};

import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Download,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Eye,
  AlertTriangle,
  ShieldCheck,
  ArrowUpDown,
} from 'lucide-react';
import { Transaction, TransactionResponse } from '../types';
import { apiService } from '../services/api';
import { InvestigationModal } from '../components/InvestigationModal';

export const TransactionsPage: React.FC = () => {
  const [data, setData] = useState<TransactionResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedTxnId, setSelectedTxnId] = useState<string | null>(null);

  // Filters state
  const [search, setSearch] = useState('');
  const [cardId, setCardId] = useState('');
  const [minAmount, setMinAmount] = useState<string>('');
  const [maxAmount, setMaxAmount] = useState<string>('');
  const [actualFraud, setActualFraud] = useState<string>('');
  const [flagStatus, setFlagStatus] = useState<string>('');
  const [ruleType, setRuleType] = useState<string>('');
  const [sortBy, setSortBy] = useState('transaction_time');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const fetchTransactions = () => {
    setLoading(true);
    const params: Record<string, any> = {
      search: search || undefined,
      card_id: cardId || undefined,
      min_amount: minAmount ? parseFloat(minAmount) : undefined,
      max_amount: maxAmount ? parseFloat(maxAmount) : undefined,
      actual_fraud: actualFraud !== '' ? parseInt(actualFraud) : undefined,
      flag_status: flagStatus !== '' ? parseInt(flagStatus) : undefined,
      rule_type: ruleType || undefined,
      sort_by: sortBy,
      sort_order: sortOrder,
      page,
      page_size: pageSize,
    };

    apiService
      .getTransactions(params)
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchTransactions();
  }, [page, pageSize, sortBy, sortOrder]);

  const handleApplyFilter = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchTransactions();
  };

  const handleResetFilters = () => {
    setSearch('');
    setCardId('');
    setMinAmount('');
    setMaxAmount('');
    setActualFraud('');
    setFlagStatus('');
    setRuleType('');
    setSortBy('transaction_time');
    setSortOrder('desc');
    setPage(1);
    setTimeout(fetchTransactions, 50);
  };

  const handleSort = (col: string) => {
    if (sortBy === col) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(col);
      setSortOrder('desc');
    }
  };

  const handleExportCSV = () => {
    const params: Record<string, any> = {
      search: search || undefined,
      card_id: cardId || undefined,
      min_amount: minAmount ? parseFloat(minAmount) : undefined,
      max_amount: maxAmount ? parseFloat(maxAmount) : undefined,
      actual_fraud: actualFraud !== '' ? parseInt(actualFraud) : undefined,
      flag_status: flagStatus !== '' ? parseInt(flagStatus) : undefined,
      rule_type: ruleType || undefined,
    };
    window.open(apiService.getExportUrl(params), '_blank');
  };

  const presetFilters = [
    { label: 'All Records', rule: '', fraud: '', flag: '', badge: '4,022', color: 'lime' },
    { label: 'Velocity Attacks (Rule 2)', rule: 'velocity', fraud: '', flag: '1', badge: '5', color: 'coral' },
    { label: 'Rapid High-Value (Rule 3)', rule: 'rapid_high', fraud: '', flag: '1', badge: '2', color: 'orange' },
    { label: 'High Amount (Rule 1)', rule: 'high_amount', fraud: '', flag: '1', badge: '21', color: 'orange' },
    { label: 'Statistical Outliers (IQR)', rule: 'outlier', fraud: '', flag: '', badge: '262', color: 'orange' },
    { label: 'Confirmed Fraud', rule: '', fraud: '1', flag: '', badge: '20', color: 'coral' },
  ];

  const handleSelectPreset = (preset: (typeof presetFilters)[0]) => {
    setRuleType(preset.rule);
    setActualFraud(preset.fraud);
    setFlagStatus(preset.flag);
    setSearch('');
    setCardId('');
    setMinAmount('');
    setMaxAmount('');
    setPage(1);

    const params: Record<string, any> = {
      actual_fraud: preset.fraud !== '' ? parseInt(preset.fraud) : undefined,
      flag_status: preset.flag !== '' ? parseInt(preset.flag) : undefined,
      rule_type: preset.rule || undefined,
      sort_by: sortBy,
      sort_order: sortOrder,
      page: 1,
      page_size: pageSize,
    };
    setLoading(true);
    apiService
      .getTransactions(params)
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  const isPresetActive = (p: (typeof presetFilters)[0]) => {
    return (
      ruleType === p.rule &&
      actualFraud === p.fraud &&
      flagStatus === p.flag &&
      !search &&
      !cardId &&
      !minAmount &&
      !maxAmount
    );
  };

  return (
    <div className="space-y-6">
      {/* Investigation Modal */}
      <InvestigationModal
        transactionId={selectedTxnId}
        onClose={() => setSelectedTxnId(null)}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h1 className="text-xl font-heading font-bold text-text-primary uppercase tracking-wide">
            TRANSACTION EXPLORER & FORENSIC LEDGER
          </h1>
          <p className="text-xs font-mono text-text-secondary mt-0.5">
            Real-time audit grid with rule triggers, outlier scoring, and transaction inspection
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportCSV}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-bg-surface hover:bg-bg-surfaceHover border border-border hover:border-accent-lime text-text-primary hover:text-accent-lime text-xs font-mono rounded-sm transition-all shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Filtered CSV</span>
          </button>
        </div>
      </div>

      {/* Quick Filter Preset Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-mono scrollbar-none">
        <span className="text-text-muted text-[10px] uppercase flex-shrink-0 mr-1">PRESET FILTERS:</span>
        {presetFilters.map((p) => {
          const active = isPresetActive(p);
          return (
            <button
              key={p.label}
              onClick={() => handleSelectPreset(p)}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-sm border transition-all flex-shrink-0 ${
                active
                  ? p.color === 'coral'
                    ? 'bg-accent-coral/20 border-accent-coral text-accent-coral font-bold shadow-coral-glow'
                    : p.color === 'orange'
                    ? 'bg-accent-orange/20 border-accent-orange text-accent-orange font-bold shadow-orange-glow'
                    : 'bg-accent-lime/20 border-accent-lime text-accent-lime font-bold shadow-lime-glow'
                  : 'bg-bg-surface hover:bg-bg-surfaceHover border-border text-text-secondary hover:text-text-primary'
              }`}
            >
              {active && <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />}
              <span>{p.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-sm text-[10px] ${
                  active ? 'bg-bg-main/70 font-black' : 'bg-bg-secondary text-text-muted'
                }`}
              >
                {p.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filter Controls Bar */}
      <form
        onSubmit={handleApplyFilter}
        className="bg-bg-surface border border-border p-4 rounded-sm space-y-3 font-mono text-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {/* Search */}
          <div className="lg:col-span-2">
            <label className="text-text-muted text-[10px] uppercase block mb-1">Search ID / Card</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="TXN-100042, CARD-0042..."
                className="w-full bg-bg-main border border-border focus:border-accent-lime px-3 py-1.5 pl-8 text-xs text-text-primary rounded-sm outline-none"
              />
            </div>
          </div>

          {/* Amount Range */}
          <div>
            <label className="text-text-muted text-[10px] uppercase block mb-1">Min Amount ($)</label>
            <input
              type="number"
              step="0.01"
              value={minAmount}
              onChange={(e) => setMinAmount(e.target.value)}
              placeholder="0.00"
              className="w-full bg-bg-main border border-border focus:border-accent-lime px-3 py-1.5 text-xs text-text-primary rounded-sm outline-none"
            />
          </div>
          <div>
            <label className="text-text-muted text-[10px] uppercase block mb-1">Max Amount ($)</label>
            <input
              type="number"
              step="0.01"
              value={maxAmount}
              onChange={(e) => setMaxAmount(e.target.value)}
              placeholder="10000.00"
              className="w-full bg-bg-main border border-border focus:border-accent-lime px-3 py-1.5 text-xs text-text-primary rounded-sm outline-none"
            />
          </div>

          {/* Actual Fraud Status */}
          <div>
            <label className="text-text-muted text-[10px] uppercase block mb-1">Actual Fraud (Label)</label>
            <select
              value={actualFraud}
              onChange={(e) => setActualFraud(e.target.value)}
              className="w-full bg-bg-main border border-border focus:border-accent-lime px-3 py-1.5 text-xs text-text-primary rounded-sm outline-none"
            >
              <option value="">All Labels</option>
              <option value="1">Actual Fraud (1)</option>
              <option value="0">Actual Legit (0)</option>
              <option value="-1">Unlabelled (-1)</option>
            </select>
          </div>

          {/* Flagged Status */}
          <div>
            <label className="text-text-muted text-[10px] uppercase block mb-1">Platform Flag Status</label>
            <select
              value={flagStatus}
              onChange={(e) => setFlagStatus(e.target.value)}
              className="w-full bg-bg-main border border-border focus:border-accent-lime px-3 py-1.5 text-xs text-text-primary rounded-sm outline-none"
            >
              <option value="">All Transactions</option>
              <option value="1">Flagged as Suspicious</option>
              <option value="0">Cleared / Normal</option>
            </select>
          </div>
        </div>

        {/* Second Row: Specific Rule Filter & Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-border/50">
          <div className="flex items-center space-x-3 w-full sm:w-auto">
            <span className="text-text-muted text-[10px] uppercase">Filter by Rule:</span>
            <select
              value={ruleType}
              onChange={(e) => setRuleType(e.target.value)}
              className="bg-bg-main border border-border focus:border-accent-lime px-3 py-1 text-xs text-text-primary rounded-sm outline-none"
            >
              <option value="">Any Rule</option>
              <option value="high_amount">Rule 1: High Transaction Amount</option>
              <option value="velocity">Rule 2: Velocity Burst (&gt;= 5 in 2m)</option>
              <option value="rapid_high">Rule 3: Rapid High-Value</option>
              <option value="outlier">IQR Statistical Outlier</option>
            </select>
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleResetFilters}
              className="flex items-center space-x-1 px-3 py-1.5 bg-bg-secondary hover:bg-bg-surface border border-border text-text-secondary hover:text-text-primary rounded-sm transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="submit"
              className="flex items-center space-x-1 px-4 py-1.5 bg-accent-lime hover:bg-accent-limeHover text-bg-main font-bold rounded-sm shadow-lime-glow transition-all"
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Apply Filters</span>
            </button>
          </div>
        </div>
      </form>

      {/* Data Table */}
      <div className="bg-bg-surface border border-border rounded-sm overflow-hidden shadow-terminal">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-bg-secondary text-text-secondary uppercase tracking-wider border-b border-border">
              <tr>
                <th
                  onClick={() => handleSort('transaction_id')}
                  className="py-3 px-4 cursor-pointer hover:text-text-primary"
                >
                  <div className="flex items-center gap-1">
                    TXN ID <ArrowUpDown className="w-3 h-3 text-text-muted" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('card_id')}
                  className="py-3 px-4 cursor-pointer hover:text-text-primary"
                >
                  <div className="flex items-center gap-1">
                    CARD ID <ArrowUpDown className="w-3 h-3 text-text-muted" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('transaction_time')}
                  className="py-3 px-4 cursor-pointer hover:text-text-primary"
                >
                  <div className="flex items-center gap-1">
                    TIME <ArrowUpDown className="w-3 h-3 text-text-muted" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('amount')}
                  className="py-3 px-4 cursor-pointer hover:text-text-primary"
                >
                  <div className="flex items-center gap-1">
                    AMOUNT <ArrowUpDown className="w-3 h-3 text-text-muted" />
                  </div>
                </th>
                <th className="py-3 px-3 text-center">R1: HIGH</th>
                <th className="py-3 px-3 text-center">R2: VEL</th>
                <th className="py-3 px-3 text-center">R3: RAPID</th>
                <th className="py-3 px-3 text-center">OUTLIER</th>
                <th className="py-3 px-4">FLAG STATUS</th>
                <th className="py-3 px-4">GROUND TRUTH</th>
                <th className="py-3 px-3 text-center">INSPECT</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border/40">
              {loading ? (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-text-muted animate-pulse">
                    QUERYING RELATIONAL TRANSACTION LEDGER...
                  </td>
                </tr>
              ) : !data || data.transactions.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-text-muted">
                    No transactions match the specified filter criteria.
                  </td>
                </tr>
              ) : (
                data.transactions.map((tx) => (
                  <tr
                    key={tx.transaction_id}
                    onClick={() => setSelectedTxnId(tx.transaction_id)}
                    className="hover:bg-bg-surfaceHover hover:border-l-2 hover:border-accent-lime cursor-pointer transition-all duration-150 group"
                  >
                    <td className="py-2.5 px-4 font-bold text-accent-lime group-hover:underline">
                      {tx.transaction_id}
                    </td>
                    <td className="py-2.5 px-4 text-text-primary">
                      {tx.card_id}
                    </td>
                    <td className="py-2.5 px-4 text-text-secondary whitespace-nowrap">
                      {tx.transaction_time}
                    </td>
                    <td className="py-2.5 px-4 font-bold text-text-primary whitespace-nowrap">
                      ${tx.amount.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {tx.high_amount_flag === 1 ? (
                        <span className="w-2 h-2 rounded-full bg-accent-orange inline-block" title="Rule 1 Triggered" />
                      ) : (
                        <span className="text-text-muted">—</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {tx.velocity_flag === 1 ? (
                        <span className="w-2 h-2 rounded-full bg-accent-coral inline-block" title="Rule 2 Velocity Triggered" />
                      ) : (
                        <span className="text-text-muted">—</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {tx.rapid_high_value_flag === 1 ? (
                        <span className="w-2 h-2 rounded-full bg-accent-orange inline-block" title="Rule 3 Rapid High-Value Triggered" />
                      ) : (
                        <span className="text-text-muted">—</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {tx.outlier_flag === 1 ? (
                        <span className="px-1.5 py-0.5 bg-accent-orange/15 border border-accent-orange/30 text-accent-orange text-[10px] rounded-sm">
                          OUTLIER
                        </span>
                      ) : (
                        <span className="text-text-muted text-[10px]">NORM</span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      {tx.fraud_flag === 1 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-accent-orange/15 border border-accent-orange/40 text-accent-orange text-[11px] font-bold rounded-sm">
                          <AlertTriangle className="w-3 h-3" /> FLAGGED
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-bg-secondary border border-border text-text-muted text-[11px] rounded-sm">
                          <ShieldCheck className="w-3 h-3 text-accent-lime" /> CLEARED
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      {tx.actual_fraud === 1 ? (
                        <span className="px-2 py-0.5 bg-accent-coral/20 border border-accent-coral/50 text-accent-coral text-[11px] font-bold rounded-sm">
                          FRAUD (1)
                        </span>
                      ) : tx.actual_fraud === 0 ? (
                        <span className="px-2 py-0.5 bg-accent-lime/10 border border-accent-lime/30 text-accent-lime text-[11px] rounded-sm">
                          LEGIT (0)
                        </span>
                      ) : (
                        <span className="text-text-muted text-[11px]">Unlabelled</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTxnId(tx.transaction_id);
                        }}
                        className="p-1 hover:bg-bg-main border border-transparent hover:border-border text-text-muted hover:text-accent-lime rounded-sm transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {data && data.total_count > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 border-t border-border bg-bg-secondary text-xs font-mono text-text-secondary gap-3">
            <div>
              Showing <span className="font-bold text-text-primary">{(page - 1) * pageSize + 1}</span> to{' '}
              <span className="font-bold text-text-primary">
                {Math.min(page * pageSize, data.total_count)}
              </span>{' '}
              of <span className="font-bold text-text-primary">{data.total_count.toLocaleString()}</span> entries
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1.5">
                <span className="text-text-muted">Rows:</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(parseInt(e.target.value));
                    setPage(1);
                  }}
                  className="bg-bg-surface border border-border px-2 py-1 text-xs text-text-primary rounded-sm outline-none"
                >
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>

              <div className="flex items-center space-x-1">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 bg-bg-surface hover:bg-bg-surfaceHover border border-border disabled:opacity-40 rounded-sm transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 font-bold text-text-primary">
                  {page} / {data.total_pages || 1}
                </span>
                <button
                  disabled={page >= data.total_pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="p-1.5 bg-bg-surface hover:bg-bg-surfaceHover border border-border disabled:opacity-40 rounded-sm transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

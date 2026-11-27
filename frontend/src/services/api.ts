import {
  TransactionResponse,
  ExecutiveKPIs,
  PerformanceReport,
  FraudPatterns,
  DataQualityReport,
  VelocityInsights,
  Transaction,
} from '../types';

const API_BASE = '/api';

export const apiService = {
  async getHealth(): Promise<any> {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error('Backend health check failed');
    return res.json();
  },

  async getExecutiveKPIs(): Promise<ExecutiveKPIs> {
    const res = await fetch(`${API_BASE}/fraud/summary`);
    if (!res.ok) throw new Error('Failed to fetch KPI summary');
    return res.json();
  },

  async getPerformance(): Promise<PerformanceReport> {
    const res = await fetch(`${API_BASE}/fraud/performance`);
    if (!res.ok) throw new Error('Failed to fetch performance report');
    return res.json();
  },

  async getPatterns(): Promise<FraudPatterns> {
    const res = await fetch(`${API_BASE}/fraud/patterns`);
    if (!res.ok) throw new Error('Failed to fetch fraud patterns');
    return res.json();
  },

  async getVelocity(): Promise<VelocityInsights> {
    const res = await fetch(`${API_BASE}/fraud/velocity`);
    if (!res.ok) throw new Error('Failed to fetch velocity insights');
    return res.json();
  },

  async getDataQuality(): Promise<DataQualityReport> {
    const res = await fetch(`${API_BASE}/data-quality`);
    if (!res.ok) throw new Error('Failed to fetch data quality metrics');
    return res.json();
  },

  async getTransactions(params: Record<string, any>): Promise<TransactionResponse> {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, String(val));
      }
    });

    const res = await fetch(`${API_BASE}/transactions?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch transactions');
    return res.json();
  },

  async getTransactionDetail(id: string): Promise<{
    transaction: Transaction;
    card_history: Transaction[];
    card_id: string;
    total_card_transactions: number;
    total_card_fraud_count: number;
  }> {
    const res = await fetch(`${API_BASE}/transactions/${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error(`Failed to fetch transaction ${id}`);
    return res.json();
  },

  async uploadDataset(file: File): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/dataset/upload`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Upload failed' }));
      throw new Error(err.detail || 'Upload failed');
    }
    return res.json();
  },

  async updateFraudRules(params: Record<string, any>): Promise<any> {
    const formData = new FormData();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null) {
        formData.append(key, String(val));
      }
    });
    const res = await fetch(`${API_BASE}/fraud/detect`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) throw new Error('Failed to re-run detection rules');
    return res.json();
  },

  getExportUrl(params: Record<string, any>): string {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, String(val));
      }
    });
    return `${API_BASE}/reports/export?${query.toString()}`;
  },
};

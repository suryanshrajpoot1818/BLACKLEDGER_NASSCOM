import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Clock,
  CreditCard,
  DollarSign,
  Activity,
  FileText,
  Copy,
  Lock,
  Download,
  CheckCircle2,
} from 'lucide-react';
import { Transaction } from '../types';
import { apiService } from '../services/api';
import { useToast } from './Toast';

interface InvestigationModalProps {
  transactionId: string | null;
  onClose: () => void;
}

export const InvestigationModal: React.FC<InvestigationModalProps> = ({ transactionId, onClose }) => {
  const [data, setData] = useState<{
    transaction: Transaction;
    card_history: Transaction[];
    card_id: string;
    total_card_transactions: number;
    total_card_fraud_count: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [isFrozen, setIsFrozen] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    if (!transactionId) {
      setData(null);
      setIsFrozen(false);
      return;
    }
    setLoading(true);
    apiService
      .getTransactionDetail(transactionId)
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [transactionId]);

  if (!transactionId) return null;

  const txn = data?.transaction;

  // Compute composite risk score 0 - 100
  let calculatedRiskScore = 15;
  if (txn) {
    if (txn.actual_fraud === 1) calculatedRiskScore += 40;
    if (txn.fraud_flag === 1) calculatedRiskScore += 25;
    if (txn.velocity_flag === 1) calculatedRiskScore += 15;
    if (txn.rapid_high_value_flag === 1) calculatedRiskScore += 10;
    if (txn.high_amount_flag === 1) calculatedRiskScore += 10;
    if (txn.outlier_flag === 1) calculatedRiskScore += 5;
    calculatedRiskScore = Math.min(100, calculatedRiskScore);
  }

  const handleCopyPayload = () => {
    if (!txn) return;
    navigator.clipboard.writeText(JSON.stringify(txn, null, 2));
    showToast({
      type: 'success',
      title: 'Payload Copied',
      message: `Full JSON forensics for ${txn.transaction_id} copied to clipboard`,
    });
  };

  const handleSimulateFreeze = () => {
    setIsFrozen(!isFrozen);
    showToast({
      type: isFrozen ? 'info' : 'warning',
      title: isFrozen ? 'Card Unfrozen' : 'Card Quarantined',
      message: isFrozen
        ? `Account restrictions lifted for ${txn?.card_id}`
        : `Security freeze applied to ${txn?.card_id}. All pending authorizations blocked.`,
    });
  };

  const handleExportAuditReceipt = () => {
    if (!txn) return;
    const auditText = `BLACKLEDGER FORENSIC AUDIT RECORD
=============================================
Audit ID: BLK-${txn.transaction_id}
Card ID: ${txn.card_id}
Timestamp: ${txn.transaction_time}
Monetary Amount: $${txn.amount.toFixed(2)}
Merchant Category: ${txn.merchant_category}

DETECTION RESULTS:
Decision Flag: ${txn.flag_status}
Ground Truth Label: ${txn.actual_fraud_label}
Audit Classification: ${txn.detection_classification}
Risk Score: ${calculatedRiskScore} / 100

RULE EVALUATION:
- Rule 1 (High Amount): ${txn.high_amount_flag ? 'TRIGGERED' : 'PASSED'}
- Rule 2 (Velocity Burst): ${txn.velocity_flag ? 'TRIGGERED' : 'PASSED'}
- Rule 3 (Rapid High-Value): ${txn.rapid_high_value_flag ? 'TRIGGERED' : 'PASSED'}
- IQR Outlier Score: ${txn.outlier_score.toFixed(2)}

REASON LOG:
${txn.fraud_reason}
=============================================
Compliance Standard: PCI-DSS / Basel III Risk Audit
Generated: ${new Date().toISOString()}`;

    const blob = new Blob([auditText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Forensic_Audit_${txn.transaction_id}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    showToast({
      type: 'success',
      title: 'Audit Record Exported',
      message: `Downloaded forensic evidence for ${txn.transaction_id}`,
    });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-main/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 15 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-4xl max-h-[92vh] bg-bg-secondary border border-border rounded-sm shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-bg-surface">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-accent-orange/10 border border-accent-orange/30 rounded-sm">
                <ShieldAlert className="w-5 h-5 text-accent-orange" />
              </div>
              <div>
                <h3 className="text-lg font-heading font-bold text-text-primary tracking-wide flex items-center gap-2">
                  TRANSACTION FORENSIC DOSSIER
                  <span className="font-mono text-xs px-2 py-0.5 bg-bg-main border border-border text-accent-lime font-bold">
                    {transactionId}
                  </span>
                  {isFrozen && (
                    <span className="font-mono text-[11px] px-2 py-0.5 bg-accent-coral/20 border border-accent-coral text-accent-coral font-bold flex items-center gap-1 animate-pulse">
                      <Lock className="w-3 h-3" /> CARD FROZEN
                    </span>
                  )}
                </h3>
                <p className="text-xs text-text-secondary">
                  Multi-rule telemetry, Bayesian risk scoring & historical card activity timeline
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-text-secondary hover:text-text-primary hover:bg-bg-surfaceHover rounded-sm transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 overflow-y-auto space-y-6">
            {loading || !txn ? (
              <div className="py-24 text-center text-text-secondary font-mono text-sm animate-pulse">
                RETRIEVING FORENSIC LEDGER RECORD & CARD TIMELINE...
              </div>
            ) : (
              <>
                {/* Top Forensics Row: Risk Meter & Status Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Radial Risk Meter */}
                  <div className="p-4 bg-bg-surface border border-border rounded-sm flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] uppercase font-mono text-text-muted mb-2">
                      Computed Risk Score
                    </span>
                    <div className="relative w-20 h-20 flex items-center justify-center">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                        <path
                          className="text-border"
                          strokeWidth="3.5"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                        <path
                          className={
                            calculatedRiskScore > 75
                              ? 'text-accent-coral'
                              : calculatedRiskScore > 40
                              ? 'text-accent-orange'
                              : 'text-accent-lime'
                          }
                          strokeDasharray={`${calculatedRiskScore}, 100`}
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                      </svg>
                      <span className="absolute font-mono text-lg font-bold text-text-primary">
                        {calculatedRiskScore}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-mono font-bold mt-2 uppercase ${
                        calculatedRiskScore > 75
                          ? 'text-accent-coral'
                          : calculatedRiskScore > 40
                          ? 'text-accent-orange'
                          : 'text-accent-lime'
                      }`}
                    >
                      {calculatedRiskScore > 75
                        ? 'CRITICAL RISK'
                        : calculatedRiskScore > 40
                        ? 'ELEVATED SUSPICION'
                        : 'MINIMAL RISK'}
                    </span>
                  </div>

                  {/* Platform Decision */}
                  <div className="p-4 bg-bg-surface border border-border rounded-sm flex flex-col justify-between">
                    <span className="text-[10px] uppercase font-mono text-text-muted block">
                      Platform Decision
                    </span>
                    <div>
                      {txn.fraud_flag === 1 ? (
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-5 h-5 text-accent-orange flex-shrink-0" />
                          <span className="font-heading font-bold text-accent-orange text-base leading-tight">
                            FLAGGED
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="w-5 h-5 text-accent-lime flex-shrink-0" />
                          <span className="font-heading font-bold text-accent-lime text-base leading-tight">
                            CLEARED
                          </span>
                        </div>
                      )}
                      <span className="text-[10px] font-mono text-text-muted mt-1 block">
                        Rules engine evaluation
                      </span>
                    </div>
                  </div>

                  {/* Ground Truth Label */}
                  <div className="p-4 bg-bg-surface border border-border rounded-sm flex flex-col justify-between">
                    <span className="text-[10px] uppercase font-mono text-text-muted block">
                      Actual Label (Ground Truth)
                    </span>
                    <div>
                      {txn.actual_fraud === 1 ? (
                        <span className="px-2 py-1 bg-accent-coral/20 border border-accent-coral/50 text-accent-coral font-mono text-xs font-bold rounded-sm block text-center">
                          ACTUAL FRAUD (1)
                        </span>
                      ) : txn.actual_fraud === 0 ? (
                        <span className="px-2 py-1 bg-accent-lime/20 border border-accent-lime/50 text-accent-lime font-mono text-xs font-bold rounded-sm block text-center">
                          CONFIRMED LEGIT (0)
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-bg-surfaceHover border border-border text-text-secondary font-mono text-xs rounded-sm block text-center">
                          UNLABELLED (-1)
                        </span>
                      )}
                      <span className="text-[10px] font-mono text-text-muted mt-1 block text-center">
                        Verified benchmark ground-truth
                      </span>
                    </div>
                  </div>

                  {/* Audit Classification */}
                  <div className="p-4 bg-bg-surface border border-border rounded-sm flex flex-col justify-between">
                    <span className="text-[10px] uppercase font-mono text-text-muted block">
                      Confusion Matrix Class
                    </span>
                    <div>
                      <span className="font-mono text-xs font-bold text-text-primary block">
                        {txn.detection_classification}
                      </span>
                      <span className="text-[10px] font-mono text-text-muted mt-1 block">
                        {txn.detection_classification.includes('TP')
                          ? 'Accurate Interception'
                          : txn.detection_classification.includes('FP')
                          ? 'Customer Friction'
                          : txn.detection_classification.includes('FN')
                          ? 'Missed Attack'
                          : 'Valid Clearance'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Core Transaction Metadata */}
                <div className="bg-bg-surface border border-border p-4 rounded-sm">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-text-secondary mb-3 pb-2 border-b border-border flex items-center justify-between">
                    <span>Transaction Core Attributes</span>
                    <span className="text-text-muted">{txn.card_tier} TIER ACCOUNT</span>
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
                    <div>
                      <span className="text-text-muted block">TRANSACTION VALUE</span>
                      <span className="text-lg font-bold text-text-primary">
                        ${txn.amount.toFixed(2)}
                      </span>
                    </div>
                    <div>
                      <span className="text-text-muted block">CARD IDENTIFIER</span>
                      <span className="text-text-primary font-bold">{txn.card_id}</span>
                    </div>
                    <div>
                      <span className="text-text-muted block">TIMESTAMP (WALL-CLOCK)</span>
                      <span className="text-text-primary">{txn.transaction_time}</span>
                    </div>
                    <div>
                      <span className="text-text-muted block">MERCHANT CATEGORY</span>
                      <span className="text-accent-lime font-bold uppercase">{txn.merchant_category}</span>
                    </div>
                  </div>
                </div>

                {/* Triggered Rules Matrix */}
                <div className="bg-bg-surface border border-border p-4 rounded-sm space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-border">
                    <h4 className="text-xs font-mono uppercase tracking-wider text-text-secondary">
                      Multi-Rule Trigger Audit Matrix
                    </h4>
                    <span className="text-xs font-mono text-accent-orange font-bold">
                      {[txn.high_amount_flag, txn.velocity_flag, txn.rapid_high_value_flag].filter(Boolean).length} / 3 Rules Fired
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div
                      className={`p-3 border rounded-sm transition-all ${
                        txn.high_amount_flag
                          ? 'bg-accent-orange/10 border-accent-orange/40 text-accent-orange shadow-orange-glow'
                          : 'bg-bg-secondary border-border text-text-secondary'
                      }`}
                    >
                      <div className="font-mono font-bold mb-1 flex items-center justify-between">
                        <span>RULE 1: HIGH AMOUNT</span>
                        {txn.high_amount_flag ? <AlertTriangle className="w-3.5 h-3.5" /> : null}
                      </div>
                      <div className="text-[11px] leading-relaxed">
                        {txn.high_amount_flag
                          ? 'Triggered: Transaction amount exceeds absolute $2,500 threshold'
                          : 'Passed: Normal spending range'}
                      </div>
                    </div>

                    <div
                      className={`p-3 border rounded-sm transition-all ${
                        txn.velocity_flag
                          ? 'bg-accent-coral/10 border-accent-coral/40 text-accent-coral shadow-coral-glow'
                          : 'bg-bg-secondary border-border text-text-secondary'
                      }`}
                    >
                      <div className="font-mono font-bold mb-1 flex items-center justify-between">
                        <span>RULE 2: VELOCITY BURST</span>
                        {txn.velocity_flag ? <ShieldAlert className="w-3.5 h-3.5" /> : null}
                      </div>
                      <div className="text-[11px] leading-relaxed">
                        {txn.velocity_flag
                          ? 'Triggered: >= 5 rapid transactions within rolling 120s window'
                          : 'Passed: Card velocity within normal bounds'}
                      </div>
                    </div>

                    <div
                      className={`p-3 border rounded-sm transition-all ${
                        txn.rapid_high_value_flag
                          ? 'bg-accent-orange/10 border-accent-orange/40 text-accent-orange shadow-orange-glow'
                          : 'bg-bg-secondary border-border text-text-secondary'
                      }`}
                    >
                      <div className="font-mono font-bold mb-1 flex items-center justify-between">
                        <span>RULE 3: RAPID HIGH-VALUE</span>
                        {txn.rapid_high_value_flag ? <AlertTriangle className="w-3.5 h-3.5" /> : null}
                      </div>
                      <div className="text-[11px] leading-relaxed">
                        {txn.rapid_high_value_flag
                          ? 'Triggered: Clustered high charges >= $1,000 within 5 minutes'
                          : 'Passed: No repeated high-value attempts'}
                      </div>
                    </div>
                  </div>

                  {/* Outlier evaluation */}
                  <div className="p-3 bg-bg-secondary border border-border rounded-sm flex items-center justify-between text-xs font-mono">
                    <div className="flex items-center gap-2">
                      <span className="text-text-muted">IQR OUTLIER DETECTION:</span>
                      <span className={txn.outlier_flag ? 'text-accent-orange font-bold' : 'text-accent-lime font-bold'}>
                        {txn.outlier_flag ? 'STATISTICAL OUTLIER (Tukey 1.5x IQR)' : 'WITHIN IQR NORMAL BOUNDARIES'}
                      </span>
                    </div>
                    <div>
                      <span className="text-text-muted">SEVERITY SCORE: </span>
                      <span className="text-text-primary font-bold">{txn.outlier_score.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Reason Text */}
                  <div className="p-3 bg-bg-main border border-border rounded-sm">
                    <span className="text-[10px] text-text-muted font-mono uppercase block mb-1">
                      Platform Decision Explanation:
                    </span>
                    <p className="text-xs font-mono text-text-primary leading-relaxed">
                      {txn.fraud_reason}
                    </p>
                  </div>
                </div>

                {/* Historical Transactions for same card with delta intervals */}
                {data.card_history && data.card_history.length > 0 && (
                  <div className="bg-bg-surface border border-border p-4 rounded-sm">
                    <h4 className="text-xs font-mono uppercase tracking-wider text-text-secondary mb-3 pb-2 border-b border-border flex items-center justify-between">
                      <span>Card History Trail & Velocity Intervals ({txn.card_id})</span>
                      <span className="text-text-muted text-[11px]">
                        {data.total_card_transactions} lifetime txns recorded
                      </span>
                    </h4>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs font-mono">
                        <thead className="text-text-secondary bg-bg-secondary border-b border-border">
                          <tr>
                            <th className="py-2 px-3">Transaction ID</th>
                            <th className="py-2 px-3">Timestamp</th>
                            <th className="py-2 px-3">Amount</th>
                            <th className="py-2 px-3">Category</th>
                            <th className="py-2 px-3">Actual</th>
                            <th className="py-2 px-3">Flag Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40">
                          {data.card_history.map((hTx) => (
                            <tr
                              key={hTx.transaction_id}
                              className={`hover:bg-bg-surfaceHover transition-colors ${
                                hTx.transaction_id === txn.transaction_id ? 'bg-accent-lime/10' : ''
                              }`}
                            >
                              <td className="py-2 px-3 text-text-primary font-bold">
                                {hTx.transaction_id}
                                {hTx.transaction_id === txn.transaction_id && (
                                  <span className="ml-1.5 px-1.5 py-0.2 bg-accent-lime text-bg-main text-[9px] rounded-sm font-black">
                                    CURRENT
                                  </span>
                                )}
                              </td>
                              <td className="py-2 px-3 text-text-secondary">
                                {hTx.transaction_time}
                              </td>
                              <td className="py-2 px-3 text-text-primary font-bold">
                                ${hTx.amount.toFixed(2)}
                              </td>
                              <td className="py-2 px-3 text-text-muted uppercase">
                                {hTx.merchant_category}
                              </td>
                              <td className="py-2 px-3">
                                {hTx.actual_fraud === 1 ? (
                                  <span className="text-accent-coral font-bold">Fraud (1)</span>
                                ) : (
                                  <span className="text-accent-lime">Legit (0)</span>
                                )}
                              </td>
                              <td className="py-2 px-3">
                                {hTx.fraud_flag === 1 ? (
                                  <span className="text-accent-orange font-bold">Flagged</span>
                                ) : (
                                  <span className="text-text-muted">Cleared</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer with Forensic Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-3.5 border-t border-border bg-bg-surface text-xs font-mono text-text-secondary gap-3">
            <div className="flex items-center space-x-2">
              <button
                onClick={handleCopyPayload}
                className="flex items-center space-x-1 px-3 py-1.5 bg-bg-main hover:bg-bg-secondary border border-border hover:border-accent-lime text-text-primary hover:text-accent-lime rounded-sm transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy JSON</span>
              </button>
              <button
                onClick={handleExportAuditReceipt}
                className="flex items-center space-x-1 px-3 py-1.5 bg-bg-main hover:bg-bg-secondary border border-border hover:border-accent-lime text-text-primary hover:text-accent-lime rounded-sm transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Audit Evidence</span>
              </button>
              <button
                onClick={handleSimulateFreeze}
                className={`flex items-center space-x-1 px-3 py-1.5 border rounded-sm transition-colors ${
                  isFrozen
                    ? 'bg-accent-coral text-bg-main font-bold border-accent-coral'
                    : 'bg-bg-main hover:bg-bg-secondary border-border hover:border-accent-coral text-accent-coral'
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{isFrozen ? 'Unfreeze Card' : 'Quarantine Card'}</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="px-5 py-1.5 bg-accent-lime hover:bg-accent-limeHover text-bg-main font-bold uppercase tracking-wider rounded-sm shadow-lime-glow transition-all"
            >
              Close Dossier
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

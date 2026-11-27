import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, ShieldAlert, Pause, Play, Eye, Zap, AlertTriangle } from 'lucide-react';

interface TickerItem {
  id: string;
  cardId: string;
  time: string;
  amount: number;
  status: 'FRAUD_BLOCKED' | 'VELOCITY_BURST' | 'CLEARED' | 'OUTLIER';
  reason: string;
}

interface LiveTickerProps {
  onInspect: (id: string) => void;
}

export const LiveTicker: React.FC<LiveTickerProps> = ({ onInspect }) => {
  const [isPaused, setIsPaused] = useState(false);
  const [streamIndex, setStreamIndex] = useState(0);

  // Sample stream feed derived from dataset
  const sampleEvents: TickerItem[] = [
    {
      id: 'TXN-104001',
      cardId: 'CARD-0042',
      time: '14:15:22',
      amount: 82.50,
      status: 'VELOCITY_BURST',
      reason: 'Rule 2: 7 transactions in 90 seconds',
    },
    {
      id: 'TXN-104008',
      cardId: 'CARD-0088',
      time: '14:34:10',
      amount: 2850.00,
      status: 'FRAUD_BLOCKED',
      reason: 'Rule 3: Rapid High-Value Cluster ($2.8k)',
    },
    {
      id: 'TXN-104012',
      cardId: 'CARD-0019',
      time: '18:05:00',
      amount: 9850.00,
      status: 'OUTLIER',
      reason: 'Rule 1: Extreme Amount Spike > IQR Upper',
    },
    {
      id: 'TXN-104015',
      cardId: 'CARD-0077',
      time: '00:00:20',
      amount: 145.00,
      status: 'VELOCITY_BURST',
      reason: 'Rule 2: Midnight Rollover Crossover (6 txns)',
    },
    {
      id: 'TXN-104021',
      cardId: 'CARD-0033',
      time: '10:40:22',
      amount: 120.50,
      status: 'FRAUD_BLOCKED',
      reason: 'Concurrent Multi-Terminal Swipes (Same Second)',
    },
  ];

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setStreamIndex((prev) => (prev + 1) % sampleEvents.length);
    }, 3800);
    return () => clearInterval(interval);
  }, [isPaused, sampleEvents.length]);

  const current = sampleEvents[streamIndex];

  const getStatusBadge = (status: TickerItem['status']) => {
    switch (status) {
      case 'FRAUD_BLOCKED':
        return (
          <span className="px-2 py-0.5 bg-accent-coral/20 border border-accent-coral/50 text-accent-coral font-bold rounded-sm flex items-center gap-1">
            <ShieldAlert className="w-3 h-3" /> ATTACK BLOCKED
          </span>
        );
      case 'VELOCITY_BURST':
        return (
          <span className="px-2 py-0.5 bg-accent-orange/20 border border-accent-orange/50 text-accent-orange font-bold rounded-sm flex items-center gap-1">
            <Zap className="w-3 h-3" /> VELOCITY BURST
          </span>
        );
      case 'OUTLIER':
        return (
          <span className="px-2 py-0.5 bg-accent-orange/15 border border-accent-orange/30 text-accent-orange rounded-sm flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> OUTLIER SPIKE
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 bg-accent-lime/10 border border-accent-lime/30 text-accent-lime rounded-sm">
            CLEARED
          </span>
        );
    }
  };

  return (
    <div className="h-10 bg-bg-surface/80 border-b border-border px-4 flex items-center justify-between text-xs font-mono select-none overflow-hidden">
      <div className="flex items-center space-x-3 min-w-0">
        <div className="flex items-center space-x-1.5 flex-shrink-0 text-accent-lime">
          <span className="w-2 h-2 rounded-full bg-accent-lime animate-ping" />
          <span className="text-[10px] text-text-muted uppercase">REAL-TIME FORENSIC STREAM:</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="flex items-center space-x-3 truncate"
          >
            {getStatusBadge(current.status)}
            <span className="text-text-primary font-bold">{current.id}</span>
            <span className="text-text-muted">|</span>
            <span className="text-text-secondary">{current.cardId}</span>
            <span className="text-text-muted">|</span>
            <span className="text-text-primary font-bold">${current.amount.toFixed(2)}</span>
            <span className="text-text-muted hidden sm:inline">|</span>
            <span className="text-text-secondary hidden sm:inline truncate">{current.reason}</span>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center space-x-2 pl-3 flex-shrink-0">
        <button
          onClick={() => onInspect(current.id)}
          className="flex items-center space-x-1 px-2 py-0.5 bg-bg-main hover:bg-bg-secondary border border-border hover:border-accent-lime text-text-secondary hover:text-accent-lime text-[11px] rounded-sm transition-colors"
        >
          <Eye className="w-3 h-3" />
          <span className="hidden md:inline">Inspect Event</span>
        </button>
        <button
          onClick={() => setIsPaused(!isPaused)}
          title={isPaused ? 'Resume live feed' : 'Pause live feed'}
          className="p-1 hover:bg-bg-secondary border border-border text-text-muted hover:text-text-primary rounded-sm transition-colors"
        >
          {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
        </button>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: number;
  format?: 'number' | 'currency' | 'percent';
  icon: LucideIcon;
  description: string;
  variant?: 'lime' | 'orange' | 'coral' | 'neutral';
  subtext?: string;
  delay?: number;
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  format = 'number',
  icon: Icon,
  description,
  variant = 'neutral',
  subtext,
  delay = 0,
}) => {
  const [displayValue, setDisplayValue] = useState(0);

  // Animated count-up effect
  useEffect(() => {
    let start = 0;
    const duration = 1000;
    const steps = 30;
    const stepDuration = duration / steps;
    const increment = value / steps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= value) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(start);
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [value]);

  const formatDisplay = (val: number) => {
    if (format === 'currency') {
      return `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    if (format === 'percent') {
      return `${val.toFixed(2)}%`;
    }
    return Math.round(val).toLocaleString('en-US');
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'lime':
        return {
          border: 'border-accent-lime/40',
          glow: 'hover:shadow-lime-glow',
          text: 'text-accent-lime',
          iconBg: 'bg-accent-lime/10 text-accent-lime',
        };
      case 'orange':
        return {
          border: 'border-accent-orange/40',
          glow: 'hover:shadow-orange-glow',
          text: 'text-accent-orange',
          iconBg: 'bg-accent-orange/10 text-accent-orange',
        };
      case 'coral':
        return {
          border: 'border-accent-coral/40',
          glow: 'hover:shadow-coral-glow',
          text: 'text-accent-coral',
          iconBg: 'bg-accent-coral/10 text-accent-coral',
        };
      default:
        return {
          border: 'border-border',
          glow: 'hover:border-border-strong',
          text: 'text-text-primary',
          iconBg: 'bg-bg-surfaceHover text-text-secondary',
        };
    }
  };

  const vStyles = getVariantStyles();

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3, transition: { duration: 0.18, ease: 'easeOut' } }}
      transition={{ duration: 0.4, delay: delay * 0.05 }}
      className={`relative bg-bg-surface border ${vStyles.border} p-5 transition-all duration-300 ${vStyles.glow} rounded-sm flex flex-col justify-between cursor-default`}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs uppercase tracking-wider font-mono text-text-secondary font-medium">
          {title}
        </span>
        <div className={`p-2 rounded-sm ${vStyles.iconBg}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="my-1">
        <div className={`text-2xl lg:text-3xl font-mono font-bold tracking-tight ${vStyles.text}`}>
          {formatDisplay(displayValue)}
        </div>
        {subtext && (
          <div className="text-xs font-mono text-text-muted mt-1">
            {subtext}
          </div>
        )}
      </div>

      <div className="text-xs text-text-secondary mt-3 pt-3 border-t border-border/50 line-clamp-1">
        {description}
      </div>
    </motion.div>
  );
};

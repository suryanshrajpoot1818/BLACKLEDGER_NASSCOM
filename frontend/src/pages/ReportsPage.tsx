import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Download,
  Database,
  ExternalLink,
  Code2,
  FileText,
  CheckCircle2,
  Layers,
  Copy,
} from 'lucide-react';
import { apiService } from '../services/api';

export const ReportsPage: React.FC = () => {
  const [copiedMeasure, setCopiedMeasure] = useState<string | null>(null);

  const daxMeasures = [
    {
      name: 'Total Transactions',
      code: `Total Transactions = COUNTROWS('FACT_TRANSACTIONS')`,
      description: 'Calculates the total transaction volume in the active filter context.',
    },
    {
      name: 'Actual Fraud Count',
      code: `Actual Fraud Count = CALCULATE(COUNTROWS('FACT_TRANSACTIONS'), 'FACT_TRANSACTIONS'[actual_fraud] = 1)`,
      description: 'Interprets ground-truth positive fraud events.',
    },
    {
      name: 'Precision',
      code: `Precision = \nVAR TP = CALCULATE(COUNTROWS('FACT_TRANSACTIONS'), 'FACT_TRANSACTIONS'[actual_fraud] = 1 && 'FACT_TRANSACTIONS'[fraud_flag] = 1)\nVAR FP = CALCULATE(COUNTROWS('FACT_TRANSACTIONS'), 'FACT_TRANSACTIONS'[actual_fraud] = 0 && 'FACT_TRANSACTIONS'[fraud_flag] = 1)\nRETURN DIVIDE(TP, TP + FP, 0)`,
      description: 'True positives divided by all predicted flags.',
    },
    {
      name: 'Recall (Detection Rate)',
      code: `Recall = \nVAR TP = CALCULATE(COUNTROWS('FACT_TRANSACTIONS'), 'FACT_TRANSACTIONS'[actual_fraud] = 1 && 'FACT_TRANSACTIONS'[fraud_flag] = 1)\nVAR FN = CALCULATE(COUNTROWS('FACT_TRANSACTIONS'), 'FACT_TRANSACTIONS'[actual_fraud] = 1 && 'FACT_TRANSACTIONS'[fraud_flag] = 0)\nRETURN DIVIDE(TP, TP + FN, 0)`,
      description: 'Proportion of actual fraud successfully intercepted.',
    },
    {
      name: 'Rolling 2-Min Velocity Count',
      code: `Rolling Velocity 2Min = \nCALCULATE(\n    COUNTROWS('FACT_TRANSACTIONS'),\n    ALLEXCEPT('FACT_TRANSACTIONS', 'FACT_TRANSACTIONS'[card_id]),\n    'FACT_TRANSACTIONS'[transaction_time] >= EARLIER('FACT_TRANSACTIONS'[transaction_time]) - TIME(0, 2, 0) &&\n    'FACT_TRANSACTIONS'[transaction_time] <= EARLIER('FACT_TRANSACTIONS'[transaction_time])\n)`,
      description: 'Calculates rolling time-window frequency in Power BI DAX.',
    },
  ];

  const handleCopy = (name: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedMeasure(name);
    setTimeout(() => setCopiedMeasure(null), 2000);
  };

  const handleExportPowerBICSV = () => {
    window.open(apiService.getExportUrl({}), '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h1 className="text-xl font-heading font-bold text-text-primary uppercase tracking-wide flex items-center gap-2">
            POWER BI INTEGRATION & ACADEMIC DELIVERABLES
          </h1>
          <p className="text-xs font-mono text-text-secondary mt-0.5">
            Exportable models, star-schema views, DAX measures, and Power BI report architecture
          </p>
        </div>

        <button
          onClick={handleExportPowerBICSV}
          className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-accent-lime hover:bg-accent-limeHover text-bg-main text-xs font-mono font-bold rounded-sm shadow-lime-glow transition-all"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Power BI-Ready CSV</span>
        </button>
      </div>

      {/* 4 Required Power BI Report Pages */}
      <div className="bg-bg-surface border border-border p-5 rounded-sm shadow-terminal">
        <h3 className="text-xs font-mono font-bold text-text-primary uppercase tracking-wide mb-3 pb-2 border-b border-border flex items-center justify-between">
          <span>Mandatory 4-Page Power BI Architecture</span>
          <span className="text-accent-lime font-mono">BLACKLEDGER.PBIX SPECIFICATION</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
          <div className="p-4 bg-bg-secondary border border-border rounded-sm">
            <div className="text-accent-lime font-bold mb-1">PAGE 1: OVERVIEW</div>
            <p className="text-text-secondary text-[11px] leading-relaxed">
              8 KPI Cards, Class distribution donuts, daily transaction trend area chart, and amount tier risk bar charts.
            </p>
          </div>

          <div className="p-4 bg-bg-secondary border border-border rounded-sm">
            <div className="text-accent-orange font-bold mb-1">PAGE 2: INVESTIGATION</div>
            <p className="text-text-secondary text-[11px] leading-relaxed">
              Drill-through transaction explorer table, forensic card details, rule trigger badges, and historical card timeline.
            </p>
          </div>

          <div className="p-4 bg-bg-secondary border border-border rounded-sm">
            <div className="text-accent-coral font-bold mb-1">PAGE 3: FRAUD PATTERNS</div>
            <p className="text-text-secondary text-[11px] leading-relaxed">
              24-hour peak fraud heatmaps, merchant category exposure matrix, and multi-rule trigger correlation analysis.
            </p>
          </div>

          <div className="p-4 bg-bg-secondary border border-border rounded-sm">
            <div className="text-text-primary font-bold mb-1">PAGE 4: ACCREDITATION</div>
            <p className="text-text-secondary text-[11px] leading-relaxed">
              2x2 Confusion Matrix visual, Precision/Recall breakdown, rule comparative table, and threshold slicers.
            </p>
          </div>
        </div>
      </div>

      {/* Suggested DAX Measures */}
      <div className="bg-bg-surface border border-border rounded-sm overflow-hidden shadow-terminal">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div>
            <h3 className="text-xs font-mono font-bold text-text-primary uppercase tracking-wide">
              Official Power BI DAX Measures Library
            </h3>
            <p className="text-[11px] font-mono text-text-secondary mt-0.5">
              Copy and paste directly into Power BI Desktop Model View
            </p>
          </div>
        </div>

        <div className="divide-y divide-border/40">
          {daxMeasures.map((measure) => (
            <div key={measure.name} className="p-4 hover:bg-bg-surfaceHover transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="font-heading font-bold text-sm text-text-primary">
                  {measure.name}
                </span>
                <button
                  onClick={() => handleCopy(measure.name, measure.code)}
                  className="flex items-center space-x-1 px-2.5 py-1 bg-bg-main hover:bg-bg-secondary border border-border text-text-secondary hover:text-accent-lime text-xs font-mono rounded-sm transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedMeasure === measure.name ? 'Copied!' : 'Copy DAX'}</span>
                </button>
              </div>
              <p className="text-xs text-text-secondary mb-2">{measure.description}</p>
              <pre className="p-3 bg-bg-main border border-border text-xs font-mono text-accent-lime overflow-x-auto rounded-sm">
                {measure.code}
              </pre>
            </div>
          ))}
        </div>
      </div>

      {/* Relational Star Schema Architecture */}
      <div className="bg-bg-surface border border-border p-5 rounded-sm shadow-terminal">
        <h3 className="text-xs font-mono font-bold text-text-primary uppercase tracking-wide mb-3 pb-2 border-b border-border">
          Oracle Relational Star Schema Diagram
        </h3>

        <div className="p-4 bg-bg-main border border-border text-xs font-mono text-text-primary leading-relaxed overflow-x-auto">
{`+-----------------------+           +-----------------------------+
|       DIM_CARD        |           |          DIM_DATE           |
+-----------------------+           +-----------------------------+
| card_key (PK)         |           | date_key (PK)               |
| card_id (UNIQUE)      |           | full_date                   |
| card_type             |           | day_of_month                |
| card_tier             |           | day_name                    |
| issue_country         |           | month_number                |
+-----------+-----------+           | month_name                  |
            |                       | calendar_year               |
            | 1:N                   | is_weekend                  |
            |                       +--------------+--------------+
            |                                      | 1:N
            +------------------+                   |
                               |                   |
                     +---------v-------------------v---------+
                     |           FACT_TRANSACTIONS           |
                     +---------------------------------------+
                     | transaction_id (PK)                   |
                     | card_id (FK -> DIM_CARD.card_id)      |
                     | date_key (FK -> DIM_DATE.date_key)    |
                     | transaction_time                      |
                     | amount                                |
                     | merchant_category                     |
                     | actual_fraud                          |
                     | outlier_flag                          |
                     | fraud_flag                            |
                     +-------------------+-------------------+
                                         | 1:1
                                         |
                     +-------------------v-------------------+
                     |         FACT_FRAUD_DETECTION          |
                     +---------------------------------------+
                     | detection_id (PK)                     |
                     | transaction_id (FK -> TRANSACTIONS)   |
                     | high_amount_flag                      |
                     | velocity_flag                         |
                     | rapid_high_value_flag                 |
                     | outlier_flag                          |
                     | outlier_score                         |
                     | fraud_reason                          |
                     | detected_at                           |
                     +---------------------------------------+`}
        </div>
      </div>
    </div>
  );
};

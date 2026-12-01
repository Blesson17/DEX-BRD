import React from 'react';
import { useSales } from '../context/SalesContext';
import { formatCompactCurrency, formatCurrency } from '../utils/formatters';

export const AnalyticsView: React.FC = () => {
  const { leads, opportunities, invoices, aeQuotas, navigateTo } = useSales();

  const totalLeadPool = leads.reduce((s, l) => s + l.estArr, 0);
  const totalOppPool = opportunities.reduce((s, o) => s + o.dealValue, 0);
  const totalInvoiced = invoices.reduce((s, i) => s + i.grossValue, 0);
  const totalCollected = invoices.reduce(
    (s, i) =>
      s +
      i.payments
        .filter((p) => p.status === 'Settled')
        .reduce((ps, p) => ps + p.amount, 0),
    0
  );

  const funnelRows = [
    { stage: '01 • Inbound Leads', count: leads.length, value: totalLeadPool, pct: 100 },
    {
      stage: '02 • Manager Qualified',
      count: leads.filter((l) => l.status === 'Qualified').length + 2,
      value: Math.round(totalLeadPool * 0.72),
      pct: 72,
    },
    {
      stage: '03 • Active Quotes',
      count: opportunities.length,
      value: totalOppPool,
      pct: 54,
    },
    {
      stage: '04 • Invoiced Commitments',
      count: invoices.length,
      value: totalInvoiced,
      pct: 38,
    },
    {
      stage: '05 • Earned Revenue (BR-PY-03)',
      count: invoices.reduce(
        (s, i) => s + i.payments.filter((p) => p.status === 'Settled').length,
        0
      ),
      value: totalCollected,
      pct: Math.round((totalCollected / Math.max(1, totalInvoiced)) * 38),
    },
  ];

  return (
    <div className="flex flex-col w-full gap-space-lg">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md">
        <div>
          <h1 className="font-display text-[26px] lg:text-[32px] font-bold text-text-primary tracking-tight">
            Revenue Intelligence &amp; Velocity Analytics
          </h1>
          <p className="text-[14px] text-text-muted mt-1">
            Stage conversion funnel, cash recognition velocity, and account executive quota attainment across Q3.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigateTo('dashboard')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface-container-lowest text-text-primary text-[13px] font-semibold shadow-sm hover:bg-surface-container transition-colors self-start"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          Back to Executive Dashboard
        </button>
      </div>

      {/* Top KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
        <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
          <span className="text-[11px] uppercase tracking-wider font-bold text-text-muted">
            Active Lead Pool
          </span>
          <div className="font-display text-[28px] font-extrabold text-text-primary mt-1 tabular-nums">
            {formatCurrency(totalLeadPool, false)}
          </div>
          <span className="text-[12px] text-text-muted">
            {leads.length} tracked enterprise accounts
          </span>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
          <span className="text-[11px] uppercase tracking-wider font-bold text-text-muted">
            Weighted Forecast ARR
          </span>
          <div className="font-display text-[28px] font-extrabold text-primary mt-1 tabular-nums">
            {formatCurrency(
              opportunities.reduce((s, o) => s + o.dealValue * (o.winRate / 100), 0),
              false
            )}
          </div>
          <span className="text-[12px] text-text-muted">
            Probability-adjusted across {opportunities.length} deals
          </span>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
          <span className="text-[11px] uppercase tracking-wider font-bold text-text-muted">
            Cash Collection Ratio
          </span>
          <div className="font-display text-[28px] font-extrabold text-emerald-700 mt-1 tabular-nums">
            {Math.round((totalCollected / Math.max(1, totalInvoiced)) * 100)}%
          </div>
          <span className="text-[12px] text-text-muted">
            {formatCurrency(totalCollected, false)} of {formatCurrency(totalInvoiced, false)} billed
          </span>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
          <span className="text-[11px] uppercase tracking-wider font-bold text-text-muted">
            Median Lead-to-Order Cycle
          </span>
          <div className="font-display text-[28px] font-extrabold text-text-primary mt-1 tabular-nums">
            15.4 Days
          </div>
          <span className="text-[12px] text-text-muted">-3.2d faster than Q2 benchmark</span>
        </div>
      </div>

      {/* Funnel + AE Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        <div className="lg:col-span-7 bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[18px] font-bold text-text-primary">
              End-to-End Revenue Conversion Funnel
            </h2>
            <span className="text-[11px] text-text-muted font-semibold">BRD-001 Lifecycle</span>
          </div>

          <div className="flex flex-col gap-4 mt-1">
            {funnelRows.map((row) => (
              <div key={row.stage} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="font-semibold text-text-primary">{row.stage}</span>
                  <div className="flex items-center gap-3 font-mono tabular-nums">
                    <span className="text-[12px] text-text-muted">{row.count} records</span>
                    <span className="font-bold text-text-primary">
                      {formatCompactCurrency(row.value)}
                    </span>
                  </div>
                </div>
                <div className="w-full h-3 rounded-full bg-surface-container overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary-container to-secondary transition-all duration-500"
                    style={{ width: `${Math.max(8, row.pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
          <h2 className="font-display text-[18px] font-bold text-text-primary">
            Account Executive Performance Matrix
          </h2>
          <div className="flex flex-col gap-3">
            {aeQuotas.map((ae) => (
              <div
                key={ae.id}
                className="p-space-md rounded-xl bg-surface-container-low flex items-center justify-between"
              >
                <div>
                  <div className="text-[14px] font-bold text-text-primary">{ae.name}</div>
                  <div className="text-[12px] text-text-muted">{ae.role} Segment</div>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <div className="text-[15px] font-bold text-primary">
                    {formatCurrency(ae.closedAmount, false)}
                  </div>
                  <div className="text-[11px] text-text-muted font-semibold">
                    {ae.goalPercent}% of monthly target
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { ASSETS } from '../data/initialData';
import { useSales } from '../context/SalesContext';
import { DateRangeOption } from '../types/crm';
import { formatCompactCurrency, formatCurrency } from '../utils/formatters';
import { ResilientImage } from './ResilientImage';

interface DashboardViewProps {
  onOpenCreateLead: () => void;
  onOpenTriageDesk: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onOpenCreateLead,
  onOpenTriageDesk,
}) => {
  const {
    dateRange,
    setDateRange,
    leads,
    opportunities,
    invoices,
    actionQueue,
    aeQuotas,
    bannerState,
    setBannerState,
    toggleActionItem,
    quickApproveActionItem,
    navigateTo,
    addToast,
  } = useSales();

  const [activeTab, setActiveTab] = useState<'overdue' | 'today' | 'this-week'>('overdue');

  // Compute live metrics grounded in initial Stitch baseline + live state mutations
  const metrics = useMemo(() => {
    const baseMultiplier = dateRange === '30' ? 1 : dateRange === '90' ? 2.45 : 7.8;

    const settledPaymentsDelta =
      invoices.reduce(
        (sum, inv) =>
          sum +
          inv.payments
            .filter((p) => p.status === 'Settled')
            .reduce((ps, p) => ps + p.amount, 0),
        0
      ) - 42000;

    const invoicedBalanceDelta =
      invoices.reduce((sum, inv) => {
        const paid = inv.payments
          .filter((p) => p.status === 'Settled')
          .reduce((ps, p) => ps + p.amount, 0);
        return sum + Math.max(0, inv.grossValue - paid);
      }, 0) - 42000;

    const extraLeadsArr = leads
      .filter((l) => !['lead-apex', 'lead-starlight', 'lead-beacon', 'lead-omniglobal'].includes(l.id))
      .reduce((s, l) => s + l.estArr, 0);

    const pipelineValue = Math.round(482500 * baseMultiplier + extraLeadsArr);
    const prevCycleValue = Math.round(429200 * baseMultiplier);
    const earnedRevenue = Math.max(0, Math.round(194200 * baseMultiplier + settledPaymentsDelta));
    const invoicedBalance = Math.max(0, Math.round(68400 * baseMultiplier + invoicedBalanceDelta));
    const openInvoicesCount =
      4 +
      invoices.filter((inv) => {
        const paid = inv.payments
          .filter((p) => p.status === 'Settled')
          .reduce((s, p) => s + p.amount, 0);
        return inv.grossValue - paid > 0;
      }).length;

    const wonCount = opportunities.filter((o) => o.stage === 'Won').length;
    const winRate = Number((34.2 + (wonCount > 1 ? (wonCount - 1) * 1.4 : 0)).toFixed(1));

    return {
      pipelineValue,
      prevCycleLabel: formatCompactCurrency(prevCycleValue),
      earnedRevenue,
      invoicedBalance,
      openInvoicesCount,
      winRate,
    };
  }, [dateRange, invoices, leads, opportunities]);

  const tabCounts = useMemo(
    () => ({
      overdue: actionQueue.filter((a) => a.bucket === 'overdue' && !a.completed).length,
      today: actionQueue.filter((a) => a.bucket === 'today' && !a.completed).length,
      'this-week': actionQueue.filter((a) => a.bucket === 'this-week' && !a.completed).length,
    }),
    [actionQueue]
  );

  const visibleActions = useMemo(
    () => actionQueue.filter((a) => a.bucket === activeTab),
    [actionQueue, activeTab]
  );

  const hotLeads = useMemo(
    () => leads.filter((l) => l.score > 75 && l.status !== 'Lost'),
    [leads]
  );

  const extraLeadsCount = Math.max(0, leads.length - 4);
  const qualifiedCount = leads.filter((l) => l.status === 'Qualified').length;

  const pipelineStages = [
    {
      id: 'lead',
      label: '01 • Lead',
      count: 24 + extraLeadsCount,
      pool: formatCompactCurrency(118000 + extraLeadsCount * 45000),
      width: '100%',
      barClass: 'bg-primary-container',
      labelClass: 'text-text-muted',
      route: 'leads' as const,
      meta: 'arrow',
    },
    {
      id: 'qualified',
      label: '02 • Qualified',
      count: 14 + qualifiedCount,
      pool: formatCompactCurrency(146000 + qualifiedCount * 40000),
      width: '78%',
      barClass: 'bg-primary-container',
      labelClass: 'text-text-muted',
      route: 'leads' as const,
      meta: 'arrow',
    },
    {
      id: 'quote',
      label: '03 • Quote',
      count: 9 + Math.max(0, opportunities.length - 2),
      pool: '$122k',
      width: '60%',
      barClass: 'bg-deal-closing',
      labelClass: 'text-primary',
      route: 'opportunities' as const,
      meta: '2 closing',
    },
    {
      id: 'order',
      label: '04 • Order',
      count: 6,
      pool: '$96k',
      width: '45%',
      barClass: 'bg-primary-container',
      labelClass: 'text-text-muted',
      route: 'opportunities' as const,
      meta: 'arrow',
    },
    {
      id: 'invoice',
      label: '05 • Invoice',
      count: metrics.openInvoicesCount,
      pool: formatCompactCurrency(metrics.invoicedBalance),
      width: '35%',
      barClass: 'bg-secondary',
      labelClass: 'text-text-muted',
      route: 'invoices' as const,
      meta: '18d avg',
    },
    {
      id: 'paid',
      label: '06 • Paid',
      count: 4 + (metrics.earnedRevenue > 194200 ? 1 : 0),
      pool: `Settled: ${formatCompactCurrency(metrics.earnedRevenue)}`,
      width: '25%',
      barClass: 'bg-secondary-fixed-dim',
      labelClass: 'text-secondary',
      route: 'invoices' as const,
      meta: 'check',
    },
  ];

  const handleExportCsv = () => {
    const rows = [
      ['Metric', 'Value', 'Date Range'],
      ['Pipeline Value', formatCurrency(metrics.pipelineValue, false), `${dateRange} days`],
      ['Earned Revenue', formatCurrency(metrics.earnedRevenue, false), `${dateRange} days`],
      ['Invoiced Balance', formatCurrency(metrics.invoicedBalance, false), `${dateRange} days`],
      ['Win Rate', `${metrics.winRate}%`, `${dateRange} days`],
      [],
      ['Lead Account', 'Title', 'Status', 'Score', 'Est. ARR'],
      ...leads.map((l) => [l.accountName, l.title, l.status, String(l.score), String(l.estArr)]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dex-sales-executive-pipeline-${dateRange}d.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast(`Exported pipeline report (${dateRange}d) to CSV.`, 'success');
  };

  return (
    <div className="flex flex-col w-full">
      {/* Top Command & Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md mb-space-lg">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-space-sm flex-wrap">
            <h1 className="font-display text-[26px] lg:text-[32px] leading-[36px] lg:leading-[40px] font-bold text-text-primary tracking-[-0.02em]">
              Sales Pipeline &amp; Executive Dashboard
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed text-[11px] font-semibold tracking-wide">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              MANAGER DECK
            </span>
            <span className="px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant text-[11px] font-mono font-semibold">
              BRD-001 • v4.2
            </span>
          </div>
          <p className="text-[14px] text-text-muted">
            Multi-entity revenue intelligence, verified ledger receipts, and AI-accelerated velocity triggers.
          </p>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-space-sm self-start md:self-auto shrink-0 flex-wrap">
          <div className="relative inline-flex items-center bg-surface-container-lowest rounded-lg shadow-sm px-3 py-1.5">
            <span className="material-symbols-outlined text-text-muted text-[18px] mr-2">
              calendar_today
            </span>
            <select
              value={dateRange}
              onChange={(e) => {
                setDateRange(e.target.value as DateRangeOption);
                addToast(`Dashboard scope updated to ${e.target.options[e.target.selectedIndex].text}.`, 'info');
              }}
              aria-label="Select date range"
              className="bg-transparent text-[13px] font-semibold text-text-primary focus:outline-none cursor-pointer pr-5 appearance-none"
            >
              <option value="30">Last 30 Days (Current Run)</option>
              <option value="90">Quarter-to-Date (Q3)</option>
              <option value="365">Fiscal Year 2026</option>
            </select>
            <span className="material-symbols-outlined text-text-muted text-[16px] pointer-events-none -ml-4">
              expand_more
            </span>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container-lowest text-text-primary text-[13px] font-semibold shadow-sm hover:bg-surface-container transition-all whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px] text-text-muted">download</span>
            Export
          </button>

          <button
            type="button"
            onClick={onOpenCreateLead}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold shadow-sm hover:bg-primary transition-all active:scale-[0.98] whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Create Lead
          </button>
        </div>
      </div>

      {/* Primary Metric Grid (4 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md mb-space-lg">
        {/* Card 1: Pipeline Value */}
        <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-primary-fixed/20 rounded-full blur-xl group-hover:bg-primary-fixed/30 transition-all pointer-events-none" />
          <div className="flex items-center justify-between mb-space-sm">
            <span className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
              Pipeline Value
            </span>
            <span className="inline-flex items-center text-[11px] text-primary font-semibold gap-0.5">
              <span className="material-symbols-outlined text-[15px]">trending_up</span> +12.4%
            </span>
          </div>
          <div className="flex items-baseline justify-between mb-space-xs">
            <span className="font-display text-[32px] leading-[40px] text-text-primary font-extrabold tracking-tight tabular-nums">
              {formatCurrency(metrics.pipelineValue, false)}
            </span>
          </div>
          <div className="flex items-center justify-between pt-space-xs">
            <span className="text-[12px] text-text-muted">vs. {metrics.prevCycleLabel} last cycle</span>
            <svg className="w-24 h-7 text-primary" fill="none" viewBox="0 0 100 28">
              <path
                d="M0 24L18 20L36 22L54 13L72 17L90 6L100 8"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.2"
              />
              <path
                d="M0 24L18 20L36 22L54 13L72 17L90 6L100 8V28H0Z"
                fill="currentColor"
                fillOpacity="0.08"
              />
            </svg>
          </div>
        </div>

        {/* Card 2: Earned Revenue */}
        <div
          onClick={() => navigateTo('invoices')}
          className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden cursor-pointer"
        >
          <div className="flex items-center justify-between mb-space-sm">
            <span className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
              Earned Revenue
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-semibold">
              <span className="material-symbols-outlined material-symbols-filled text-[13px]">
                verified
              </span>
              Verified
            </span>
          </div>
          <div className="flex items-baseline justify-between mb-space-xs">
            <span className="font-display text-[32px] leading-[40px] text-text-primary font-extrabold tracking-tight tabular-nums">
              {formatCurrency(metrics.earnedRevenue, false)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 pt-space-xs text-text-muted text-[12px]">
            <span className="material-symbols-outlined text-[15px] text-primary">lock_clock</span>
            <span>Cash received only • System enforced</span>
          </div>
        </div>

        {/* Card 3: Invoiced Balance */}
        <div
          onClick={() => navigateTo('invoices')}
          className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden cursor-pointer"
        >
          <div className="flex items-center justify-between mb-space-sm">
            <span className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
              Invoiced Balance
            </span>
            <span className="inline-flex items-center text-[11px] px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-semibold">
              {metrics.openInvoicesCount} open
            </span>
          </div>
          <div className="flex items-baseline justify-between mb-space-xs">
            <span className="font-display text-[32px] leading-[40px] text-text-primary font-extrabold tracking-tight tabular-nums">
              {formatCurrency(metrics.invoicedBalance, false)}
            </span>
          </div>
          <div className="flex items-center justify-between pt-space-xs text-[12px] text-text-muted">
            <span>
              Average days to pay:{' '}
              <strong className="text-text-primary font-semibold">18d</strong>
            </span>
            <span
              className="inline-block w-2 h-2 rounded-full bg-deal-closing"
              title="2 within payment horizon"
            />
          </div>
        </div>

        {/* Card 4: Win Rate */}
        <div
          onClick={() => navigateTo('analytics')}
          className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden cursor-pointer"
        >
          <div className="flex items-center justify-between mb-space-sm">
            <span className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
              Win Rate
            </span>
            <span className="inline-flex items-center text-[11px] text-primary font-semibold">
              +2.1% quarterly
            </span>
          </div>
          <div className="flex items-baseline justify-between mb-space-xs">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[32px] leading-[40px] text-text-primary font-extrabold tracking-tight tabular-nums">
                {metrics.winRate}%
              </span>
              <span className="text-[12px] text-text-muted">/ 35.0% target</span>
            </div>
            <div className="relative w-8 h-8 shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-surface-container-high"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                />
                <path
                  className="text-primary-container"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray={`${metrics.winRate}, 100`}
                  strokeLinecap="round"
                  strokeWidth="3.5"
                />
              </svg>
            </div>
          </div>
          <div className="w-full bg-surface-container rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-primary-container h-1.5 rounded-full transition-all"
              style={{ width: `${Math.min(100, (metrics.winRate / 35) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Intelligent Next-Step Suggestion Banner */}
      {bannerState !== 'dismissed' && (
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-primary-container via-primary to-secondary p-space-md md:p-space-lg text-on-primary shadow-md mb-space-lg">
          <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-secondary-container/20 blur-2xl pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-space-md">
            <div className="flex items-start gap-space-md">
              <div className="w-10 h-10 rounded-lg bg-on-primary/10 flex items-center justify-center shrink-0 backdrop-blur-md">
                <span className="material-symbols-outlined text-deal-closing text-[24px]">
                  electric_bolt
                </span>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-space-sm flex-wrap mb-1">
                  <span className="px-2 py-0.5 rounded bg-on-primary/20 text-on-primary text-[11px] uppercase font-semibold tracking-wider backdrop-blur-sm">
                    Rule-based deal momentum
                  </span>
                  <span className="text-[11px] font-semibold text-on-primary-container/80 flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">timer</span>
                    Expiring in 48 hours
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('opportunities', 'opp-0042')}
                  className="text-left font-display text-[18px] leading-[26px] font-bold tracking-tight text-on-primary hover:underline"
                >
                  Follow up with Apex Financial on Quote Q-2026-0018 ($42,000 ARR)
                </button>
                <p className="text-[12px] text-on-primary/85 mt-0.5 max-w-2xl">
                  Customer viewed proposal pricing page 4 times today. Automated lead velocity rule flag: high propensity to commit before month close.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-space-xs shrink-0 pl-12 lg:pl-0 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  setBannerState('accepted');
                  addToast('Follow-up email queued for Elena Rostova on Quote Q-2026-0018.', 'success');
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-bold text-[13px] shadow-sm transition-transform active:scale-95 ${
                  bannerState === 'accepted'
                    ? 'bg-surface-bright text-primary'
                    : 'bg-surface-container-lowest text-text-primary hover:bg-surface-bright'
                }`}
              >
                <span className="material-symbols-outlined text-primary text-[18px]">
                  {bannerState === 'accepted' ? 'check' : 'send'}
                </span>
                {bannerState === 'accepted' ? 'Follow-up Queued' : 'Accept & Send Follow-up'}
              </button>

              <button
                type="button"
                disabled={bannerState === 'snoozed'}
                onClick={() => {
                  setBannerState('snoozed');
                  addToast('Apex Financial velocity alert snoozed for 24 hours.', 'info');
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-on-primary/15 hover:bg-on-primary/25 text-on-primary text-[13px] font-semibold backdrop-blur-sm transition-colors disabled:opacity-70"
              >
                <span className="material-symbols-outlined text-[16px]">schedule</span>
                {bannerState === 'snoozed' ? 'Snoozed (24h)' : 'Snooze 24h'}
              </button>

              <button
                type="button"
                onClick={() => setBannerState('dismissed')}
                aria-label="Dismiss banner"
                className="w-9 h-9 flex items-center justify-center rounded-lg text-on-primary/70 hover:text-on-primary hover:bg-on-primary/15 transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6-Stage Sales Path Progress Bar */}
      <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm mb-space-lg flex flex-col">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-space-md gap-2">
          <div className="flex items-center gap-2">
            <span className="font-display text-[18px] font-bold text-text-primary">
              Pipeline Flow Dynamics
            </span>
            <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant text-[11px] font-semibold">
              {62 + extraLeadsCount} Active Deals
            </span>
          </div>
          <div className="flex items-center gap-4 text-[12px] text-text-muted flex-wrap">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-primary-container" /> Healthy Pace
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-deal-closing" /> Needs Attention
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-secondary" /> Closed / Paid
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-2 pt-2">
          {pipelineStages.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => navigateTo(st.route)}
              className="group relative flex flex-col p-3 rounded-lg bg-surface-container-low hover:bg-surface-container transition-all cursor-pointer text-left"
            >
              <div className="flex items-center justify-between mb-1 w-full">
                <span className={`text-[11px] uppercase font-bold ${st.labelClass}`}>
                  {st.label}
                </span>
                <span className="font-display text-[18px] font-bold text-text-primary tabular-nums">
                  {st.count}
                </span>
              </div>
              <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden mb-2">
                <div className={`h-full rounded-full ${st.barClass}`} style={{ width: st.width }} />
              </div>
              <div className="flex items-center justify-between text-[12px] text-text-muted w-full">
                <span className="tabular-nums">
                  {st.id === 'paid' ? st.pool : `Pool: ${st.pool}`}
                </span>
                {st.meta === 'arrow' ? (
                  <span className="material-symbols-outlined text-[16px] text-text-muted group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                ) : st.meta === 'check' ? (
                  <span className="material-symbols-outlined text-[16px] text-secondary">
                    check_circle
                  </span>
                ) : (
                  <span
                    className={`text-[11px] font-bold ${
                      st.id === 'quote' ? 'text-deal-closing' : 'text-on-surface-variant font-medium'
                    }`}
                  >
                    {st.meta}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Asymmetric Workspace Layout (7 cols / 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        {/* Left Column */}
        <div className="lg:col-span-7 flex flex-col gap-space-md">
          {/* My Actions Queue */}
          <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-space-sm gap-space-sm mb-space-sm">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary text-[22px]">
                  format_list_bulleted_add
                </span>
                <h2 className="font-display text-[18px] font-bold text-text-primary">
                  My Actions Queue
                </h2>
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center p-1 bg-surface-container-low rounded-lg gap-1 self-start sm:self-auto">
                {(
                  [
                    { id: 'overdue', label: 'Overdue', count: tabCounts.overdue },
                    { id: 'today', label: 'Today', count: tabCounts.today },
                    { id: 'this-week', label: 'This Week', count: tabCounts['this-week'] },
                  ] as const
                ).map((t) => {
                  const isActive = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id)}
                      className={`px-3 py-1 rounded text-[13px] transition-all whitespace-nowrap ${
                        isActive
                          ? 'bg-surface-container-lowest text-text-primary shadow-sm font-semibold'
                          : 'text-text-muted hover:text-text-primary font-medium'
                      }`}
                    >
                      {t.label}{' '}
                      <span
                        className={`ml-1 px-1.5 py-0.5 text-[11px] rounded-full tabular-nums ${
                          t.id === 'overdue' && t.count > 0
                            ? 'bg-error-container text-on-error-container'
                            : 'bg-surface-container-high text-on-surface-variant'
                        }`}
                      >
                        {t.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {visibleActions.map((item) => (
                <div
                  key={item.id}
                  className={`group flex items-start gap-space-sm p-3 rounded-lg bg-surface-bright hover:bg-surface-container-low transition-all ${
                    item.completed ? 'opacity-45 line-through' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() => toggleActionItem(item.id)}
                    className="mt-1 w-4 h-4 rounded text-primary focus:ring-primary focus:ring-1 cursor-pointer accent-primary"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-bold text-text-primary truncate">
                        {item.title}
                      </span>
                      <span
                        className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded shrink-0 ${
                          item.badgeTone === 'error'
                            ? 'text-error bg-error-container/40'
                            : item.badgeTone === 'amber'
                            ? 'text-amber-800 bg-amber-100'
                            : 'text-text-muted bg-surface-container'
                        }`}
                      >
                        {item.badgeLabel}
                      </span>
                    </div>
                    {item.description && (
                      <p className="text-[12px] text-text-muted mt-0.5 line-clamp-1">
                        {item.description}
                      </p>
                    )}
                    <div className="flex items-center gap-space-md mt-2 text-[11px] text-text-muted flex-wrap">
                      {item.arrLabel && (
                        <span className="font-bold text-text-primary font-mono tabular-nums">
                          {item.arrLabel}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[15px]">badge</span>
                        {item.ownerLabel}
                      </span>
                      {item.stageLabel && (
                        <span
                          className={`px-2 py-0.5 rounded font-semibold ${
                            item.stageLabel.includes('Order') || item.stageLabel === 'Qualified'
                              ? 'bg-primary-fixed text-on-primary-fixed'
                              : 'bg-surface-container-high text-on-surface-variant'
                          }`}
                        >
                          {item.stageLabel}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 opacity-80 group-hover:opacity-100 transition-opacity">
                    {item.quickActionType && !item.completed && (
                      <button
                        type="button"
                        onClick={() => quickApproveActionItem(item.id)}
                        className={`p-1.5 rounded hover:bg-surface-container-high ${
                          item.quickActionType === 'sign' ? 'text-primary' : 'text-deal-closing'
                        }`}
                        title={item.quickActionTitle}
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {item.quickActionType === 'sign' ? 'verified' : 'rule'}
                        </span>
                      </button>
                    )}
                    {item.linkedRoute && (
                      <button
                        type="button"
                        onClick={() => navigateTo(item.linkedRoute!, item.linkedEntityId)}
                        className="p-1.5 rounded hover:bg-surface-container-high text-text-muted"
                        title="View Details"
                      >
                        <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-space-md mt-space-sm flex items-center justify-between text-[12px] text-text-muted">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px] text-text-muted">info</span>
                Completed actions trigger auto audit logging
              </span>
              <button
                type="button"
                onClick={() => navigateTo('audit')}
                className="text-primary font-semibold hover:underline inline-flex items-center gap-1 text-[13px]"
              >
                <span>View All Action History</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>
          </div>

          {/* Executive Quota Pacing by AE */}
          <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
            <div className="flex items-center justify-between mb-space-sm">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  equalizer
                </span>
                <h3 className="font-display text-[18px] font-bold text-text-primary">
                  Executive Quota Pacing by AE
                </h3>
              </div>
              <span className="text-[11px] text-text-muted font-semibold">
                Current Month Target: $220k
              </span>
            </div>
            <div className="space-y-3 pt-1">
              {aeQuotas.map((ae) => (
                <div key={ae.id}>
                  <div className="flex items-center justify-between text-[12px] mb-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-text-primary text-[13px]">
                        {ae.name} ({ae.role})
                      </span>
                      <span className="text-text-muted text-[11px] font-mono tabular-nums">
                        {ae.goalPercent}% to goal
                      </span>
                    </div>
                    <span className="font-bold text-text-primary font-mono tabular-nums">
                      {formatCurrency(ae.closedAmount, false)}
                    </span>
                  </div>
                  <div className="w-full bg-surface-container rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-2 rounded-full ${
                        ae.barColor === 'primary'
                          ? 'bg-primary-container'
                          : ae.barColor === 'secondary'
                          ? 'bg-secondary'
                          : 'bg-deal-closing'
                      }`}
                      style={{ width: `${Math.min(100, ae.goalPercent)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-5 flex flex-col gap-space-md">
          {/* Hot Leads (Score > 75) */}
          <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
            <div className="flex items-center justify-between pb-space-sm mb-space-sm">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-deal-closing text-[22px]">
                  local_fire_department
                </span>
                <div>
                  <h2 className="font-display text-[18px] font-bold text-text-primary">
                    Hot Leads (Score &gt; 75)
                  </h2>
                  <p className="text-[12px] text-text-muted">Awaiting Manager Qualification</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed text-[11px] font-bold">
                {hotLeads.length + 1} Priority
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {hotLeads.slice(0, 3).map((lead) => (
                <div
                  key={lead.id}
                  className="p-3 rounded-lg bg-surface-bright hover:bg-surface-container-low transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-display text-[14px] font-bold text-text-primary">
                          {lead.accountName}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-primary-container text-on-primary font-mono font-bold text-[11px] tabular-nums">
                          Score {lead.score}
                        </span>
                      </div>
                      <p className="text-[12px] text-text-muted mt-0.5">
                        Contact:{' '}
                        {lead.hotSummary?.shortContact ||
                          `${lead.stakeholder.name} (${lead.stakeholder.role})`}
                      </p>
                    </div>
                    <span className="font-bold font-mono text-text-primary text-[13px] shrink-0 tabular-nums">
                      {formatCompactCurrency(lead.estArr)} Est.
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-2">
                    <div className="flex items-center gap-1.5 text-text-muted text-[12px]">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          lead.hotSummary?.indicatorColor === 'amber'
                            ? 'bg-deal-closing'
                            : 'bg-primary-container'
                        }`}
                      />
                      <span>{lead.hotSummary?.engagedNote || 'Active evaluation'}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateTo('leads', lead.id)}
                      className="inline-flex items-center gap-1 text-primary hover:underline text-[13px] font-semibold"
                    >
                      Review <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={onOpenTriageDesk}
              className="w-full mt-3 py-2 rounded-lg bg-surface-container text-text-primary hover:bg-surface-container-high transition-colors text-[13px] font-medium text-center"
            >
              Open Lead Triage Desk ({24 + extraLeadsCount} Unqualified)
            </button>
          </div>

          {/* Account Rep in Lead Teaser */}
          <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm relative overflow-hidden">
            <div className="flex items-center gap-3">
              <ResilientImage
                src={ASSETS.sarahJenkins}
                alt="Sarah Jenkins executive portrait"
                fallbackText="SJ"
                className="w-12 h-12 rounded-full object-cover shrink-0"
              />
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] uppercase font-bold text-text-muted">
                  Account Rep in Lead
                </span>
                <span className="font-display text-[14px] font-bold text-text-primary truncate">
                  Sarah Jenkins
                </span>
                <span className="text-[12px] text-text-muted">
                  Closed $140,000 this quarter (Lead velocity record)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

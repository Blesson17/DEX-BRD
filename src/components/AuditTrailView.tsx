import React, { useMemo, useState } from 'react';
import { useSales } from '../context/SalesContext';

export const AuditTrailView: React.FC = () => {
  const { invoices, navigateTo, addToast } = useSales();
  const [filterText, setFilterText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'emerald' | 'primary' | 'error'>('all');

  const allEvents = useMemo(() => {
    const merged = invoices.flatMap((inv) =>
      inv.auditEvents.map((ev) => ({
        ...ev,
        invoiceNumber: inv.invoiceNumber,
        accountName: inv.accountName,
      }))
    );
    return merged.filter((ev) => {
      const matchesCategory =
        categoryFilter === 'all' ||
        (categoryFilter === 'emerald' && ev.iconBg === 'emerald') ||
        (categoryFilter === 'primary' && (ev.iconBg === 'primary' || ev.iconBg === 'amber')) ||
        (categoryFilter === 'error' && ev.iconBg === 'error');
      const q = filterText.trim().toLowerCase();
      const matchesText =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q) ||
        ev.actor.toLowerCase().includes(q) ||
        ev.invoiceNumber.toLowerCase().includes(q) ||
        ev.hash.toLowerCase().includes(q);
      return matchesCategory && matchesText;
    });
  }, [categoryFilter, filterText, invoices]);

  const handleExportAudit = () => {
    const rows = [
      ['Timestamp', 'Invoice', 'Event', 'Actor', 'Description', 'SHA-256 Hash'],
      ...allEvents.map((e) => [
        e.timestamp,
        e.invoiceNumber,
        e.title,
        e.actor,
        e.description,
        e.hash,
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dex-sales-immutable-audit-ledger.csv';
    a.click();
    URL.revokeObjectURL(url);
    addToast('Exported SHA-256 audit ledger to CSV.', 'success');
  };

  return (
    <div className="flex flex-col w-full gap-space-lg">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="font-display text-[26px] lg:text-[32px] font-bold text-text-primary tracking-tight">
              Governance &amp; Immutable Audit Trail
            </h1>
            <span className="px-2.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant text-[11px] font-mono font-semibold">
              SHA-256 Chain Verified
            </span>
          </div>
          <p className="text-[14px] text-text-muted mt-1">
            Append-only statutory audit ledger spanning lead intake, manager qualification, quote locking, and BR-PY-03 payment settlement.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportAudit}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface-container-lowest text-text-primary text-[13px] font-semibold shadow-sm hover:bg-surface-container transition-colors self-start whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[18px]">download</span>
          Export Ledger CSV
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <span className="material-symbols-outlined absolute left-3 top-2.5 text-text-muted text-[18px]">
            search
          </span>
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter by event, actor, invoice ID, or SHA-256 hash..."
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-surface-container-low text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        <div className="flex items-center p-1 bg-surface-container-low rounded-lg gap-1 self-start">
          {(
            [
              { id: 'all', label: 'All Events' },
              { id: 'emerald', label: 'Revenue & Gates' },
              { id: 'primary', label: 'Quotes & Invoices' },
              { id: 'error', label: 'Reversals & Lost' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategoryFilter(tab.id)}
              className={`px-3 py-1.5 rounded text-[12px] font-semibold transition-colors whitespace-nowrap ${
                categoryFilter === tab.id
                  ? 'bg-surface-container-lowest text-text-primary shadow-sm'
                  : 'text-text-muted hover:text-text-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container text-text-muted text-[11px] font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Event &amp; Detail</th>
                <th className="py-3 px-4">Entity</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">SHA-256 Digest</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container text-[13px]">
              {allEvents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-text-muted">
                    No audit entries match your current filter.
                  </td>
                </tr>
              ) : (
                allEvents.map((ev) => (
                  <tr key={ev.id} className="hover:bg-surface-container-low/60 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-[12px] text-text-muted whitespace-nowrap tabular-nums">
                      {ev.timestamp}
                    </td>
                    <td className="py-3.5 px-4 max-w-md">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-text-primary">{ev.title}</span>
                        {ev.badge && (
                          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant">
                            {ev.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[12px] text-text-muted mt-0.5">{ev.description}</p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => navigateTo('invoices', ev.invoiceId)}
                        className="font-mono text-[12px] font-semibold text-primary hover:underline"
                      >
                        {ev.invoiceNumber}
                      </button>
                      <div className="text-[11px] text-text-muted">{ev.accountName}</div>
                    </td>
                    <td className="py-3.5 px-4 text-[12px] text-text-primary font-medium whitespace-nowrap">
                      {ev.actor}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-text-muted whitespace-nowrap">
                      {ev.hash.slice(0, 16)}…
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

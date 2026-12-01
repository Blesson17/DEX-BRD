import React, { useState } from 'react';
import { useSales } from '../context/SalesContext';
import { OpportunityStage } from '../types/crm';
import { calculateQuoteTotals, formatCurrency } from '../utils/formatters';
import { ResilientImage } from './ResilientImage';

interface OpportunityQuoteViewProps {
  onOpenPdfPreview: (mode: 'quote') => void;
  onOpenWebhookPayload: () => void;
}

const STAGES: OpportunityStage[] = ['Discovery', 'Proposal', 'Negotiation', 'Won'];

export const OpportunityQuoteView: React.FC<OpportunityQuoteViewProps> = ({
  onOpenPdfPreview,
  onOpenWebhookPayload,
}) => {
  const {
    opportunities,
    selectedOpportunity,
    setSelectedOpportunityId,
    updateOpportunityStage,
    setActiveQuoteId,
    reviseQuote,
    updateDraftQuoteLineItem,
    addDraftQuoteLineItem,
    lockAndSendQuote,
    createSalesOrderFromOpportunity,
    navigateTo,
    addToast,
  } = useSales();

  const [menuOpen, setMenuOpen] = useState(false);
  const [addingItem, setAddingItem] = useState(false);
  const [newSku, setNewSku] = useState('SKU-ADD-04');
  const [newName, setNewName] = useState('Dedicated Sandbox Environment');
  const [newDesc, setNewDesc] = useState('Isolated staging telemetry cluster for QA verification');
  const [newPrice, setNewPrice] = useState('8500');

  const activeQuote =
    selectedOpportunity.quotes.find((q) => q.id === selectedOpportunity.activeQuoteId) ||
    selectedOpportunity.quotes[0];

  const { grossSubtotal, taxAmount, grandTotal } = calculateQuoteTotals(activeQuote);
  const isDraft = activeQuote.status === 'Draft';

  const activeStageIndex = STAGES.indexOf(selectedOpportunity.stage);
  const progressWidth =
    activeStageIndex === 0
      ? '18%'
      : activeStageIndex === 1
      ? '42%'
      : activeStageIndex === 2
      ? '66%'
      : '92%';

  const weightedArr = grandTotal * (selectedOpportunity.winRate / 100);

  const handleDownloadSummary = () => {
    const lines = [
      `Colakin · DeX Sales — Executive Deal Summary`,
      `Opportunity: ${selectedOpportunity.code} (${selectedOpportunity.title})`,
      `Account: ${selectedOpportunity.accountName}`,
      `Stage: ${selectedOpportunity.stage} (${selectedOpportunity.winRate}%)`,
      `Forecast: ${selectedOpportunity.forecastCategory}`,
      `Quote: ${activeQuote.quoteNumber} (${activeQuote.status})`,
      `Grand Total: ${formatCurrency(grandTotal)}`,
      ``,
      `Line Items:`,
      ...activeQuote.lineItems.map(
        (li) =>
          `- ${li.sku} | ${li.name} | Qty ${li.qty} x ${formatCurrency(li.unitPrice)} (-${li.discountPercent}%)`
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedOpportunity.code}-${activeQuote.quoteNumber}-summary.txt`;
    a.click();
    URL.revokeObjectURL(url);
    addToast(`Downloaded Executive Summary for ${selectedOpportunity.code}.`, 'success');
  };

  const handleCreateOrder = () => {
    const inv = createSalesOrderFromOpportunity(selectedOpportunity.id);
    if (inv) {
      addToast(
        `Sales Order ${inv.salesOrderCode} & Invoice ${inv.invoiceNumber} ready in Orders & Invoices.`,
        'success'
      );
    }
  };

  const handleAddLineItem = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = Number(newPrice);
    if (!newName.trim() || Number.isNaN(priceNum) || priceNum <= 0) return;
    addDraftQuoteLineItem(selectedOpportunity.id, activeQuote.id, {
      sku: newSku.trim() || 'SKU-CUSTOM',
      name: newName.trim(),
      description: newDesc.trim() || 'Enterprise add-on module',
      unit: 'annual',
      qty: 1,
      unitPrice: priceNum,
      discountPercent: 0,
    });
    setAddingItem(false);
  };

  return (
    <div className="flex flex-col w-full pb-space-xl">
      {/* Subtle Opportunity Switcher */}
      <div className="flex items-center justify-between gap-3 mb-space-md overflow-x-auto pb-1">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted shrink-0">
            Opportunities:
          </span>
          {opportunities.map((opp) => {
            const active = opp.id === selectedOpportunity.id;
            return (
              <button
                key={opp.id}
                type="button"
                onClick={() => setSelectedOpportunityId(opp.id)}
                className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                  active
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                <span className="font-mono">{opp.code}</span>
                <span>·</span>
                <span>{opp.accountName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Top Hero Header */}
      <div className="flex flex-col gap-space-md mb-space-lg">
        <div className="flex flex-wrap items-center justify-between gap-space-md">
          <div className="flex flex-col">
            <div className="flex items-center gap-space-xs text-text-muted text-[11px] font-semibold uppercase tracking-wider mb-1">
              <button
                type="button"
                onClick={() => navigateTo('dashboard')}
                className="hover:text-primary transition-colors"
              >
                Opportunities
              </button>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
              <span className="font-medium text-on-surface">{selectedOpportunity.code}</span>
            </div>
            <div className="flex flex-wrap items-baseline gap-space-md">
              <h1 className="font-display text-[26px] lg:text-[32px] leading-[36px] lg:leading-[40px] font-bold text-text-primary tracking-[-0.02em]">
                {selectedOpportunity.title}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-semibold tracking-wide">
                {selectedOpportunity.tierBadge}
              </span>
            </div>
          </div>

          {/* Action Cluster */}
          <div className="flex items-center gap-space-sm flex-wrap">
            <button
              type="button"
              onClick={() => onOpenPdfPreview('quote')}
              className="flex items-center gap-1.5 px-space-md py-2 rounded-lg bg-surface-container-lowest text-text-primary text-[13px] font-semibold shadow-sm hover:bg-surface-container transition-all active:scale-95 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px] text-text-muted">
                picture_as_pdf
              </span>
              Preview Branded PDF
            </button>

            {selectedOpportunity.stage === 'Won' && selectedOpportunity.linkedInvoiceId ? (
              <button
                type="button"
                onClick={() => navigateTo('invoices', selectedOpportunity.linkedInvoiceId)}
                className="flex items-center gap-1.5 px-space-md py-2 rounded-lg bg-emerald-600 text-on-primary text-[13px] font-semibold shadow-md hover:bg-emerald-700 transition-all active:scale-95 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                Open {selectedOpportunity.linkedSalesOrderCode} &amp; Invoice
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCreateOrder}
                className="flex items-center gap-1.5 px-space-md py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold shadow-md hover:bg-primary transition-all active:scale-95 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]">verified</span>
                Create Sales Order
              </button>
            )}

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="More opportunity actions"
                className="w-9 h-9 flex items-center justify-center rounded-lg bg-surface-container-lowest text-text-muted hover:text-text-primary hover:bg-surface-container transition-colors shadow-sm"
              >
                <span className="material-symbols-outlined text-[20px]">more_vert</span>
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-surface-container-lowest rounded-xl shadow-xl border border-surface-border py-1.5 z-40">
                  <button
                    type="button"
                    onClick={() => {
                      reviseQuote(selectedOpportunity.id, activeQuote.id);
                      setMenuOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left text-[12px] font-medium text-text-primary hover:bg-surface-container-low"
                  >
                    Clone Quote as New Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleDownloadSummary();
                      setMenuOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left text-[12px] font-medium text-text-primary hover:bg-surface-container-low"
                  >
                    Export Summary (.txt)
                  </button>
                  {selectedOpportunity.linkedInvoiceId && (
                    <button
                      type="button"
                      onClick={() => {
                        navigateTo('invoices', selectedOpportunity.linkedInvoiceId);
                        setMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-[12px] font-medium text-primary hover:bg-surface-container-low"
                    >
                      Jump to Linked Invoice
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Deal Key Metrics Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-space-md p-space-md rounded-xl bg-surface-container-lowest shadow-sm">
          <div className="flex flex-col pl-space-xs">
            <span className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">
              Deal Value
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="font-display text-[32px] lg:text-[40px] leading-[44px] font-bold text-text-primary tabular-nums">
                {formatCurrency(grandTotal, false)}
              </span>
              <span className="text-[11px] text-text-muted font-medium">.00 USD</span>
            </div>
          </div>

          <div className="flex flex-col">
            <span className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">
              Stage &amp; Win Rate
            </span>
            <div className="flex items-center gap-2 mt-2">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[13px] font-bold ${
                  selectedOpportunity.stage === 'Won'
                    ? 'bg-emerald-100 text-emerald-900'
                    : 'bg-deal-closing/20 text-on-surface'
                }`}
              >
                {selectedOpportunity.stage} ({selectedOpportunity.winRate}%)
              </span>
              {selectedOpportunity.stage !== 'Won' && (
                <span className="w-2 h-2 rounded-full bg-deal-closing" />
              )}
            </div>
          </div>

          <div className="flex flex-col">
            <span className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">
              Forecast Category
            </span>
            <div className="flex items-center gap-1.5 mt-2">
              <span className="material-symbols-outlined material-symbols-filled text-primary text-[18px]">
                target
              </span>
              <span className="font-display text-[18px] font-semibold text-text-primary">
                {selectedOpportunity.forecastCategory}
              </span>
            </div>
          </div>

          <div className="flex flex-col">
            <span className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">
              Deal Owner
            </span>
            <div className="flex items-center gap-2 mt-1.5">
              <div className="w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center text-[11px] font-bold">
                {selectedOpportunity.ownerInitials}
              </div>
              <span className="text-[13px] text-text-primary font-medium">
                {selectedOpportunity.owner}
              </span>
              <span className="text-[11px] text-text-muted">· {selectedOpportunity.ownerRole}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Pipeline Stage Stepper Bar */}
      <div className="w-full bg-surface-container-lowest p-space-md rounded-xl shadow-sm mb-space-lg">
        <div className="flex items-center justify-between relative">
          <div className="absolute left-8 right-8 top-4 h-1 bg-surface-container rounded-full z-0" />
          <div
            className="absolute left-8 top-4 h-1 bg-primary-container transition-all duration-500 rounded-full z-0"
            style={{ width: progressWidth }}
          />

          {STAGES.map((stageName, idx) => {
            const isCompleted = idx < activeStageIndex || selectedOpportunity.stage === 'Won';
            const isActive = idx === activeStageIndex && selectedOpportunity.stage !== 'Won';
            const isLockedWon = stageName === 'Won' && selectedOpportunity.stage !== 'Won';

            return (
              <button
                key={stageName}
                type="button"
                onClick={() => {
                  if (stageName === 'Won') {
                    handleCreateOrder();
                  } else {
                    updateOpportunityStage(selectedOpportunity.id, stageName);
                  }
                }}
                className={`relative z-10 flex flex-col items-center gap-1.5 cursor-pointer group ${
                  isLockedWon ? 'opacity-65 hover:opacity-100' : ''
                }`}
              >
                {isActive ? (
                  <div className="w-9 h-9 rounded-full bg-deal-closing text-text-primary flex items-center justify-center shadow-md scale-110">
                    <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                      handshake
                    </span>
                  </div>
                ) : isCompleted ? (
                  <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-[18px]">check</span>
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-full bg-surface-container text-text-muted flex items-center justify-center shadow-sm group-hover:bg-surface-container-high transition-colors">
                    <span className="material-symbols-outlined text-[16px]">
                      {stageName === 'Won' ? 'lock' : 'radio_button_unchecked'}
                    </span>
                  </div>
                )}

                <div className="flex flex-col items-center text-center">
                  <span
                    className={`text-[13px] ${
                      isActive
                        ? 'text-primary font-bold'
                        : isCompleted
                        ? 'text-text-primary font-semibold'
                        : 'text-text-muted font-medium'
                    }`}
                  >
                    {stageName}
                  </span>
                  <span
                    className={`text-[11px] hidden sm:inline ${
                      isActive
                        ? 'text-text-primary font-semibold bg-deal-closing/20 px-1.5 py-0.5 rounded'
                        : 'text-text-muted'
                    }`}
                  >
                    {stageName === 'Discovery' &&
                      (selectedOpportunity.stageTimestamps.Discovery || '20%')}
                    {stageName === 'Proposal' &&
                      (selectedOpportunity.stageTimestamps.Proposal || '40%')}
                    {stageName === 'Negotiation' &&
                      (isActive
                        ? 'Current Active Stage'
                        : selectedOpportunity.stageTimestamps.Negotiation || '70%')}
                    {stageName === 'Won' &&
                      (selectedOpportunity.stage === 'Won'
                        ? '100% · Order Accepted'
                        : '100% · Requires Order Acceptance')}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Layout (8 / 4 Split Workspace) */}
      <div className="grid grid-cols-12 gap-space-lg items-start">
        {/* Left / Main Column (8 cols) */}
        <div className="col-span-12 xl:col-span-8 flex flex-col gap-space-lg">
          {/* Branded Quote Container Card */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
            {/* Quote Header Banner */}
            <div className="p-space-lg bg-surface-container-low flex flex-wrap items-center justify-between gap-space-md">
              <div className="flex items-center gap-space-md">
                <div className="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center text-on-primary">
                  <span className="material-symbols-outlined text-[24px]">description</span>
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-space-sm flex-wrap">
                    <span className="font-display text-[18px] font-bold text-text-primary">
                      Quote {activeQuote.quoteNumber}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        isDraft
                          ? 'bg-amber-100 text-amber-900'
                          : activeQuote.status === 'Accepted'
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-surface-container text-on-surface-variant'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {isDraft ? 'edit' : activeQuote.status === 'Accepted' ? 'verified' : 'lock'}
                      </span>
                      {activeQuote.status}
                    </span>
                    {selectedOpportunity.quotes.length > 1 && (
                      <div className="flex items-center gap-1 ml-1">
                        {selectedOpportunity.quotes.map((qt) => (
                          <button
                            key={qt.id}
                            type="button"
                            onClick={() => {
                              setActiveQuoteId(selectedOpportunity.id, qt.id);
                              addToast(`Switched to ${qt.quoteNumber} (${qt.status}).`, 'info');
                            }}
                            className={`text-[11px] px-1.5 py-0.5 rounded font-mono ${
                              qt.id === activeQuote.id
                                ? 'bg-primary text-on-primary'
                                : 'bg-surface-container-high text-text-muted'
                            }`}
                          >
                            {qt.quoteNumber}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className="text-[12px] text-text-muted">
                    {activeQuote.version} · Generated on {activeQuote.generatedDate}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-space-lg text-right">
                <div className="flex flex-col">
                  <span className="text-[11px] font-semibold text-text-muted uppercase">
                    Valid Until
                  </span>
                  <span className="text-[13px] text-text-primary font-bold">
                    {activeQuote.validUntil}
                  </span>
                </div>
                <div className="h-8 w-px bg-surface-container-high" />
                <div className="flex flex-col">
                  <span className="text-[11px] font-semibold text-text-muted uppercase">
                    Primary Signer
                  </span>
                  <span className="text-[13px] text-text-primary font-semibold">
                    {activeQuote.primarySignerName}
                  </span>
                  <span className="text-[12px] text-text-muted">
                    {activeQuote.primarySignerTitle}
                  </span>
                </div>
              </div>
            </div>

            {/* Line Items Table Section */}
            <div className="p-space-lg flex flex-col gap-space-md">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-display text-[18px] font-bold text-text-primary">
                  Commercial Line Items
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-text-muted font-semibold">
                    Currency: USD ($) · Excludes custom telemetry extensions
                  </span>
                  {isDraft && (
                    <button
                      type="button"
                      onClick={() => lockAndSendQuote(selectedOpportunity.id, activeQuote.id)}
                      className="px-3 py-1 rounded-lg bg-primary text-on-primary text-[12px] font-semibold hover:bg-primary-container transition-colors"
                    >
                      Lock &amp; Send Quote
                    </button>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto rounded-lg bg-canvas-slate">
                <table className="w-full text-left text-[14px] border-collapse">
                  <thead>
                    <tr className="bg-surface-container text-text-muted text-[11px] font-semibold uppercase tracking-wider">
                      <th className="py-3 px-4">Item SKU</th>
                      <th className="py-3 px-4">Description</th>
                      <th className="py-3 px-4">Unit</th>
                      <th className="py-3 px-4 text-center">Qty</th>
                      <th className="py-3 px-4 text-right">Unit Price</th>
                      <th className="py-3 px-4 text-right">Discount</th>
                      <th className="py-3 px-4 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="text-text-primary">
                    {activeQuote.lineItems.map((item, idx) => {
                      const discountDollars = item.unitPrice * (item.discountPercent / 100);
                      const lineTotal = (item.unitPrice - discountDollars) * item.qty;
                      return (
                        <tr
                          key={item.id}
                          className={`hover:bg-surface-container-lowest transition-colors ${
                            idx % 2 === 1 ? 'bg-surface-container-lowest/50' : ''
                          }`}
                        >
                          <td className="py-4 px-4 font-mono font-medium text-[12px] text-primary whitespace-nowrap">
                            {item.sku}
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex flex-col">
                              <span className="font-semibold text-text-primary">{item.name}</span>
                              <span className="text-[12px] text-text-muted">{item.description}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-[11px] font-semibold text-text-muted whitespace-nowrap">
                            {item.unit}
                          </td>
                          <td className="py-4 px-4 text-center font-mono font-semibold tabular-nums">
                            {isDraft ? (
                              <input
                                type="number"
                                min={1}
                                value={item.qty}
                                onChange={(e) =>
                                  updateDraftQuoteLineItem(
                                    selectedOpportunity.id,
                                    activeQuote.id,
                                    item.id,
                                    { qty: Math.max(1, Number(e.target.value) || 1) }
                                  )
                                }
                                className="w-16 text-center px-2 py-1 rounded bg-surface-container-lowest border border-surface-border text-[13px]"
                              />
                            ) : (
                              item.qty
                            )}
                          </td>
                          <td className="py-4 px-4 text-right font-mono tabular-nums">
                            {formatCurrency(item.unitPrice)}
                          </td>
                          <td className="py-4 px-4 text-right tabular-nums">
                            {isDraft ? (
                              <div className="inline-flex items-center gap-1">
                                <input
                                  type="number"
                                  min={0}
                                  max={50}
                                  value={item.discountPercent}
                                  onChange={(e) =>
                                    updateDraftQuoteLineItem(
                                      selectedOpportunity.id,
                                      activeQuote.id,
                                      item.id,
                                      {
                                        discountPercent: Math.min(
                                          50,
                                          Math.max(0, Number(e.target.value) || 0)
                                        ),
                                      }
                                    )
                                  }
                                  className="w-14 text-right px-1.5 py-1 rounded bg-surface-container-lowest border border-surface-border text-[12px]"
                                />
                                <span className="text-[12px] text-text-muted">%</span>
                              </div>
                            ) : item.discountPercent > 0 ? (
                              <span className="inline-flex px-1.5 py-0.5 rounded bg-surface-container-high font-mono text-[12px] text-text-primary font-semibold">
                                {item.discountPercent}% ({formatCurrency(discountDollars, false)})
                              </span>
                            ) : (
                              <span className="text-text-muted font-mono">0%</span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-right font-mono font-bold text-text-primary tabular-nums">
                            {formatCurrency(lineTotal)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {isDraft && (
                <div>
                  {addingItem ? (
                    <form
                      onSubmit={handleAddLineItem}
                      className="p-3 rounded-lg bg-surface-container-low grid grid-cols-1 md:grid-cols-4 gap-2 items-end"
                    >
                      <div>
                        <label className="text-[11px] font-semibold text-text-muted block mb-1">
                          SKU
                        </label>
                        <input
                          value={newSku}
                          onChange={(e) => setNewSku(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded bg-surface-container-lowest text-[12px] font-mono border border-surface-border"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-text-muted block mb-1">
                          Item Name
                        </label>
                        <input
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded bg-surface-container-lowest text-[12px] border border-surface-border"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-text-muted block mb-1">
                          Unit Price (USD)
                        </label>
                        <input
                          type="number"
                          value={newPrice}
                          onChange={(e) => setNewPrice(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded bg-surface-container-lowest text-[12px] font-mono border border-surface-border"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="submit"
                          className="px-3 py-1.5 rounded bg-primary text-on-primary text-[12px] font-semibold"
                        >
                          Add Line
                        </button>
                        <button
                          type="button"
                          onClick={() => setAddingItem(false)}
                          className="px-2.5 py-1.5 rounded bg-surface-container text-[12px]"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setAddingItem(true)}
                      className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-primary hover:underline"
                    >
                      <span className="material-symbols-outlined text-[16px]">add_circle</span>
                      Add Commercial Line Item to Draft
                    </button>
                  )}
                </div>
              )}

              {/* Bottom Financial Calculation Breakdown */}
              <div className="flex flex-col md:flex-row justify-between items-start pt-space-md gap-space-lg">
                <div className="flex flex-col max-w-sm gap-2 w-full">
                  <span className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
                    Authorized Signatory
                  </span>
                  <div className="p-space-sm bg-surface-container-low rounded-lg flex items-center gap-space-sm">
                    <span className="material-symbols-outlined text-primary text-[24px]">
                      verified_user
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[13px] text-text-primary font-bold truncate">
                        {activeQuote.primarySignerName}
                      </span>
                      <span className="text-[12px] text-text-muted truncate">
                        {activeQuote.primarySignerEmail}
                      </span>
                    </div>
                    <span className="ml-auto text-[11px] px-2 py-0.5 rounded bg-primary/10 text-primary font-bold shrink-0">
                      Verified VP
                    </span>
                  </div>
                </div>

                {/* Financial Breakdown Card */}
                <div className="w-full md:w-80 p-space-md rounded-xl bg-surface-container-low flex flex-col gap-2">
                  <div className="flex justify-between items-center text-text-muted text-[12px]">
                    <span>Subtotal (Gross)</span>
                    <span className="font-mono text-text-primary font-medium tabular-nums">
                      {formatCurrency(grossSubtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-text-muted text-[12px]">
                    <span className="flex items-center gap-1">
                      Tax{' '}
                      <span className="text-[10px] px-1 py-0.5 rounded bg-surface-container font-mono">
                        {activeQuote.taxLabel}
                      </span>
                    </span>
                    <span className="font-mono text-text-primary font-medium tabular-nums">
                      {formatCurrency(taxAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-text-muted text-[12px]">
                    <span>Estimated Annual Hosting</span>
                    <span className="font-mono text-text-primary font-medium">
                      {activeQuote.hostingLabel}
                    </span>
                  </div>
                  <div className="h-px bg-surface-container-high my-1" />
                  <div className="flex justify-between items-baseline pt-1">
                    <span className="font-display text-[18px] font-bold text-text-primary">
                      Grand Total
                    </span>
                    <div className="flex flex-col items-end">
                      <span className="font-display text-[28px] font-bold text-primary font-mono leading-none tabular-nums">
                        {formatCurrency(grandTotal)}
                      </span>
                      <span className="text-[11px] text-text-muted font-semibold mt-1">
                        USD / Year 1
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Notes & Commercial Terms Section */}
            <div className="p-space-lg bg-canvas-slate flex flex-col gap-space-sm">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-text-muted text-[18px]">gavel</span>
                <span className="text-[13px] text-text-primary font-bold">
                  Notes &amp; Commercial Terms
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md pt-1">
                <div className="flex flex-col p-space-sm rounded-lg bg-surface-container-lowest">
                  <span className="text-[11px] font-semibold text-text-muted uppercase">
                    Payment Timing
                  </span>
                  <span className="text-[13px] text-text-primary font-semibold mt-0.5">
                    {selectedOpportunity.terms.paymentTiming}
                  </span>
                  <span className="text-[12px] text-text-muted">
                    {selectedOpportunity.terms.paymentNote}
                  </span>
                </div>
                <div className="flex flex-col p-space-sm rounded-lg bg-surface-container-lowest">
                  <span className="text-[11px] font-semibold text-text-muted uppercase">
                    SLA Benchmark
                  </span>
                  <span className="text-[13px] text-text-primary font-semibold mt-0.5">
                    {selectedOpportunity.terms.slaBenchmark}
                  </span>
                  <span className="text-[12px] text-text-muted">
                    {selectedOpportunity.terms.slaNote}
                  </span>
                </div>
                <div className="flex flex-col p-space-sm rounded-lg bg-surface-container-lowest">
                  <span className="text-[11px] font-semibold text-text-muted uppercase">
                    Jurisdiction
                  </span>
                  <span className="text-[13px] text-text-primary font-semibold mt-0.5">
                    {selectedOpportunity.terms.jurisdiction}
                  </span>
                  <span className="text-[12px] text-text-muted">
                    {selectedOpportunity.terms.jurisdictionNote}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Live Contract Preview Window Mini */}
          <div className="p-space-md rounded-xl bg-surface-container-lowest shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
            <div className="flex items-center gap-space-md">
              <div className="w-12 h-12 rounded-lg bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed shrink-0">
                <span className="material-symbols-outlined text-[24px]">terminal</span>
              </div>
              <div className="flex flex-col">
                <span className="font-display text-[18px] font-bold text-text-primary">
                  Ready to Trigger ERP Sync?
                </span>
                <span className="text-[12px] text-text-muted">
                  NetSuite &amp; Salesforce Revenue Cloud webhooks stand armed for automated posting upon quote acceptance.
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenWebhookPayload}
              className="px-space-md py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              View Webhook Payload
            </button>
          </div>
        </div>

        {/* Right Column (4 cols) */}
        <div className="col-span-12 xl:col-span-4 flex flex-col gap-space-lg">
          {/* Quick Action Deck */}
          <div className="p-space-md rounded-xl bg-surface-container-lowest shadow-sm flex flex-col gap-space-sm">
            <span className="text-[11px] text-text-muted uppercase tracking-wider font-bold">
              Quick Actions
            </span>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => reviseQuote(selectedOpportunity.id, activeQuote.id)}
                className="w-full flex items-center justify-between px-space-md py-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-text-primary text-[13px] font-semibold transition-colors group"
              >
                <span className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">
                    edit_document
                  </span>
                  Revise Quote (Create New Draft)
                </span>
                <span className="material-symbols-outlined text-text-muted text-[16px] group-hover:translate-x-1 transition-transform">
                  arrow_forward
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  addToast(
                    `Direct acceptance magic link dispatched to ${activeQuote.primarySignerName}.`,
                    'success'
                  )
                }
                className="w-full flex items-center justify-between px-space-md py-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-text-primary text-[13px] font-semibold transition-colors group"
              >
                <span className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">send</span>
                  Send Acceptance Link
                </span>
                <span className="material-symbols-outlined text-text-muted text-[16px] group-hover:translate-x-1 transition-transform">
                  arrow_forward
                </span>
              </button>

              <button
                type="button"
                onClick={handleDownloadSummary}
                className="w-full flex items-center justify-between px-space-md py-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-text-primary text-[13px] font-semibold transition-colors group"
              >
                <span className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">
                    download
                  </span>
                  Download Executive Summary
                </span>
                <span className="material-symbols-outlined text-text-muted text-[16px] group-hover:translate-x-1 transition-transform">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>

          {/* Deal Intelligence Card */}
          <div className="p-space-lg rounded-xl bg-surface-container-lowest shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <span className="font-display text-[18px] font-bold text-text-primary">
                Deal Intelligence
              </span>
              <span className="material-symbols-outlined text-text-muted text-[20px]">
                insights
              </span>
            </div>

            <div className="flex flex-col gap-space-md">
              <div className="flex justify-between items-center p-space-sm rounded-lg bg-surface-container-low">
                <div className="flex flex-col">
                  <span className="text-[11px] font-semibold text-text-muted">
                    Expected Close Date
                  </span>
                  <span className="text-[13px] text-text-primary font-bold">
                    {selectedOpportunity.expectedCloseDate}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[11px] font-semibold">
                  {selectedOpportunity.daysLeft} Days Left
                </span>
              </div>

              <div className="flex justify-between items-center p-space-sm rounded-lg bg-surface-container-low">
                <div className="flex flex-col">
                  <span className="text-[11px] font-semibold text-text-muted">
                    Weighted ARR Value
                  </span>
                  <span className="font-display text-[22px] font-bold text-text-primary font-mono tabular-nums">
                    {formatCurrency(weightedArr)}
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-text-muted">
                  {selectedOpportunity.winRate}% Factor
                </span>
              </div>

              <div className="flex justify-between items-center p-space-sm rounded-lg bg-surface-container-low">
                <div className="flex flex-col">
                  <span className="text-[11px] font-semibold text-text-muted">
                    Primary Competitor
                  </span>
                  <span className="text-[13px] text-text-primary font-semibold">
                    {selectedOpportunity.competitor}
                  </span>
                </div>
                <span className="material-symbols-outlined material-symbols-filled text-deal-closing text-[18px]">
                  shield
                </span>
              </div>
            </div>

            {/* Deal Health Ring Mini DataViz */}
            <div className="p-space-md rounded-xl bg-canvas-slate flex items-center gap-space-md">
              <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-surface-container"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                  />
                  <path
                    className="text-primary"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeDasharray={`${selectedOpportunity.velocityScore}, 100`}
                    strokeLinecap="round"
                    strokeWidth="3.5"
                  />
                </svg>
                <span className="absolute font-display text-[24px] font-bold text-text-primary tabular-nums">
                  {selectedOpportunity.velocityScore}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[13px] font-bold text-text-primary">High Velocity Score</span>
                <span className="text-[12px] text-text-muted">
                  {selectedOpportunity.velocityNote}
                </span>
              </div>
            </div>
          </div>

          {/* Commercial Audit Chain Tracker */}
          <div className="p-space-lg rounded-xl bg-surface-container-lowest shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <span className="font-display text-[18px] font-bold text-text-primary">
                Commercial Audit Chain
              </span>
              <span className="text-[11px] text-primary font-bold uppercase tracking-wide">
                SOC-2 Verified
              </span>
            </div>

            <div className="relative pl-6 flex flex-col gap-space-lg">
              <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-surface-container" />
              {selectedOpportunity.auditChain.map((step) => (
                <div
                  key={step.id}
                  className={`relative flex flex-col ${
                    step.state === 'pending' ? 'opacity-60' : ''
                  }`}
                >
                  <div
                    className={`absolute -left-6 top-1 w-3 h-3 rounded-full ring-4 ring-surface-container-lowest ${
                      step.state === 'completed'
                        ? 'bg-primary'
                        : step.state === 'active'
                        ? 'bg-primary-container'
                        : 'bg-surface-container'
                    }`}
                  />
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`text-[13px] ${
                        step.state === 'active'
                          ? 'font-bold text-primary'
                          : step.state === 'pending'
                          ? 'font-semibold text-text-muted'
                          : 'font-semibold text-text-primary'
                      }`}
                    >
                      {step.title}
                    </span>
                    <span className="text-[11px] text-text-muted shrink-0 tabular-nums">
                      {step.timestamp}
                    </span>
                  </div>
                  <span className="text-[12px] text-text-muted">{step.description}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Account Contact Micro-Profile Card */}
          <div className="p-space-md rounded-xl bg-surface-container-lowest shadow-sm flex items-center gap-space-md">
            <div className="w-12 h-12 rounded-full overflow-hidden shrink-0">
              <ResilientImage
                src={selectedOpportunity.contactMicro.avatarUrl}
                alt={selectedOpportunity.contactMicro.name}
                fallbackText={selectedOpportunity.contactMicro.name
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[13px] font-bold text-text-primary truncate">
                  {selectedOpportunity.contactMicro.name}
                </span>
                <span className="material-symbols-outlined text-primary text-[14px]">
                  check_circle
                </span>
              </div>
              <span className="text-[12px] text-text-muted truncate">
                {selectedOpportunity.contactMicro.orgLocation}
              </span>
              <span className="text-[11px] text-primary font-semibold truncate">
                {selectedOpportunity.contactMicro.email}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

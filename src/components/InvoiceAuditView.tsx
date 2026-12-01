import React, { useState } from 'react';
import { useSales } from '../context/SalesContext';
import { PaymentRecord } from '../types/crm';
import { formatCompactCurrency, formatCurrency } from '../utils/formatters';

interface InvoiceAuditViewProps {
  onOpenInvoicePdf: () => void;
}

export const InvoiceAuditView: React.FC<InvoiceAuditViewProps> = ({ onOpenInvoicePdf }) => {
  const {
    invoices,
    selectedInvoice,
    setSelectedInvoiceId,
    userRole,
    navigateTo,
    recordPayment,
    reversePayment,
    addToast,
  } = useSales();

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [reversalTarget, setReversalTarget] = useState<PaymentRecord | null>(null);

  // Payment Form State
  const settledPayments = selectedInvoice.payments.filter((p) => p.status === 'Settled');
  const paidAmount = settledPayments.reduce((sum, p) => sum + p.amount, 0);
  const balanceDue = Math.max(0, selectedInvoice.grossValue - paidAmount);
  const paidPercent = Math.round((paidAmount / selectedInvoice.grossValue) * 100);

  const [payAmount, setPayAmount] = useState(String(balanceDue || 42000));
  const [payDate, setPayDate] = useState('2026-12-06');
  const [payMethod, setPayMethod] = useState('Bank Wire (SWIFT/SEPA)');
  const [payReference, setPayReference] = useState('');

  // Reversal Form State
  const [reversalReason, setReversalReason] = useState('');
  const [reversalNotes, setReversalNotes] = useState('');
  const [reversalError, setReversalError] = useState('');

  const openPaymentModal = () => {
    setPayAmount(String(balanceDue));
    setPayReference('');
    setPaymentModalOpen(true);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(payAmount);
    if (Number.isNaN(numeric) || numeric <= 0 || numeric > balanceDue + 0.01) {
      addToast(`Enter a valid amount up to ${formatCurrency(balanceDue)}.`, 'error');
      return;
    }
    recordPayment(selectedInvoice.id, {
      amount: numeric,
      date: payDate,
      method: payMethod,
      reference: payReference,
    });
    setPaymentModalOpen(false);
  };

  const handleReversalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reversalTarget) return;
    if (!reversalReason || !reversalNotes.trim()) {
      setReversalError('Please complete all mandatory statutory reversal fields.');
      return;
    }
    setReversalError('');
    reversePayment(selectedInvoice.id, reversalTarget.id, {
      reason: reversalReason,
      notes: reversalNotes.trim(),
    });
    setReversalTarget(null);
    setReversalReason('');
    setReversalNotes('');
  };

  const statusText =
    paidPercent === 0
      ? 'Unpaid (0% Collected)'
      : paidPercent >= 100
      ? 'Paid in Full (100% Collected)'
      : `Part Paid (${paidPercent}% Collected)`;

  const circumference = 2 * Math.PI * 14; // ~87.96
  const dashOffset = circumference * (1 - paidPercent / 100);

  return (
    <div className="flex flex-col w-full">
      {/* Subtle Multi-Invoice Switcher if more than 1 invoice exists */}
      {invoices.length > 1 && (
        <div className="flex items-center gap-2 mb-space-md overflow-x-auto pb-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted shrink-0">
            Invoices:
          </span>
          {invoices.map((inv) => (
            <button
              key={inv.id}
              type="button"
              onClick={() => setSelectedInvoiceId(inv.id)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold whitespace-nowrap transition-colors ${
                inv.id === selectedInvoice.id
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              <span className="font-mono">{inv.invoiceNumber}</span> · {inv.accountName}
            </button>
          ))}
        </div>
      )}

      {/* Top Breadcrumb & Status Ribbon */}
      <div className="flex flex-col gap-space-sm mb-space-lg">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <nav className="flex items-center gap-space-xs text-[11px] font-semibold text-text-muted">
            <button
              type="button"
              onClick={() => navigateTo('dashboard')}
              className="hover:text-primary transition-colors"
            >
              Finance &amp; Operations
            </button>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="hover:text-primary transition-colors">Orders &amp; Invoices</span>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="font-bold text-text-primary tracking-wide">
              {selectedInvoice.invoiceNumber}
            </span>
          </nav>
          <div className="flex items-center gap-space-xs bg-surface-container px-space-sm py-1 rounded-lg">
            <span className="w-2 h-2 rounded-full bg-primary-container" />
            <span className="text-[11px] text-on-surface-variant font-medium">
              Audit Protocol v4.8 • Ledger Locked
            </span>
          </div>
        </div>

        {/* Linked Entity Pipeline Banner */}
        <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-wrap items-center justify-between gap-space-md">
          <div className="flex flex-wrap items-center gap-space-md">
            {/* Sales Order Anchor */}
            <div className="flex items-center gap-space-xs bg-surface-container-low px-space-sm py-1.5 rounded-lg">
              <span className="material-symbols-outlined text-primary text-[18px]">receipt</span>
              <span className="text-[11px] text-text-muted font-semibold">Linked Sales Order:</span>
              <button
                type="button"
                onClick={() => navigateTo('opportunities', selectedInvoice.opportunityId)}
                className="text-[13px] text-primary font-semibold hover:underline"
              >
                {selectedInvoice.salesOrderCode}
              </button>
            </div>

            <span className="text-surface-container-highest font-light hidden sm:inline">|</span>

            {/* Opportunity Reference */}
            <div className="flex items-center gap-space-xs bg-surface-container-low px-space-sm py-1.5 rounded-lg">
              <span className="material-symbols-outlined text-primary text-[18px]">
                monetization_on
              </span>
              <span className="text-[11px] text-text-muted font-semibold">Opportunity:</span>
              <button
                type="button"
                onClick={() => navigateTo('opportunities', selectedInvoice.opportunityId)}
                className="text-[13px] text-primary font-semibold hover:underline"
              >
                {selectedInvoice.opportunityCode}
              </button>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-lg bg-surface-container text-on-surface text-[11px] font-semibold tabular-nums">
                Won {formatCurrency(selectedInvoice.grossValue)}
              </span>
            </div>

            <span className="text-surface-container-highest font-light hidden sm:inline">|</span>

            {/* Lifecycle Status */}
            <div className="flex items-center gap-space-xs">
              <span className="text-[11px] font-semibold text-text-muted">Status:</span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[13px] font-bold ${
                  paidPercent >= 100
                    ? 'bg-emerald-50 text-emerald-900'
                    : 'bg-amber-50 text-amber-900'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    paidPercent >= 100 ? 'bg-emerald-600' : 'bg-deal-closing'
                  }`}
                />
                {statusText}
              </span>
            </div>
          </div>

          {/* Header Action Controls */}
          <div className="flex items-center gap-space-sm flex-wrap">
            <button
              type="button"
              onClick={() =>
                addToast(
                  `Statement for ${selectedInvoice.invoiceNumber} emailed to ${selectedInvoice.accountName} AP desk.`,
                  'success'
                )
              }
              className="px-space-md py-2 rounded-lg bg-surface-container-lowest text-text-primary hover:bg-surface-container-high transition-colors text-[13px] font-semibold flex items-center gap-space-xs shadow-sm whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">mail</span>
              Send Statement
            </button>

            <button
              type="button"
              onClick={onOpenInvoicePdf}
              className="px-space-md py-2 rounded-lg bg-surface-container-lowest text-text-primary hover:bg-surface-container-high transition-colors text-[13px] font-semibold flex items-center gap-space-xs shadow-sm whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">file_download</span>
              Download Official Invoice PDF
            </button>

            <button
              type="button"
              disabled={balanceDue <= 0}
              onClick={openPaymentModal}
              className="px-space-md py-2 rounded-lg bg-primary-container text-on-primary hover:bg-primary disabled:opacity-50 transition-colors text-[13px] font-semibold flex items-center gap-space-xs shadow-sm whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">add_card</span>
              Record Payment (Manager+)
            </button>
          </div>
        </div>
      </div>

      {/* Row 1: Triple Financial Metrics Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter mb-space-lg">
        {/* Gross Contractual Value */}
        <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-space-xs mb-space-xs">
                <span className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
                  Gross Contractual Value
                </span>
                <span
                  className="material-symbols-outlined text-[16px] text-primary"
                  title="Gap-free sequence verified according to compliance standard"
                >
                  verified
                </span>
              </div>
              <span className="font-display text-[32px] lg:text-[40px] leading-[48px] text-text-primary tracking-tight font-extrabold tabular-nums">
                {formatCurrency(selectedInvoice.grossValue)}
              </span>
              <span className="text-[11px] font-semibold text-text-muted ml-1">USD</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-surface-container-low flex items-center justify-center text-primary shrink-0">
              <span className="material-symbols-outlined text-[24px]">description</span>
            </div>
          </div>
          <div className="mt-space-md pt-space-sm bg-surface-container-low/60 -mx-space-lg -mb-space-lg px-space-lg py-2 flex items-center justify-between">
            <span className="text-[11px] font-semibold text-on-surface-variant flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px] text-primary">lock</span>
              Gap-free sequence verified
            </span>
            <span className="text-[11px] font-semibold text-text-muted">
              {selectedInvoice.series}
            </span>
          </div>
        </div>

        {/* Paid to Date (Earned Revenue) */}
        <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-space-xs mb-space-xs">
                <span className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
                  Paid to Date (Earned Revenue)
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
              </div>
              <span className="font-display text-[32px] lg:text-[40px] leading-[48px] text-emerald-700 tracking-tight font-extrabold tabular-nums">
                {formatCurrency(paidAmount)}
              </span>
              <span className="text-[11px] font-semibold text-text-muted ml-1">USD</span>
            </div>

            <div className="w-12 h-12 flex items-center justify-center relative shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <circle
                  className="text-surface-container-high"
                  cx="18"
                  cy="18"
                  fill="none"
                  r="14"
                  stroke="currentColor"
                  strokeWidth="3"
                />
                <circle
                  className="text-primary-container transition-all duration-500"
                  cx="18"
                  cy="18"
                  fill="none"
                  r="14"
                  stroke="currentColor"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="round"
                  strokeWidth="3"
                />
              </svg>
              <span className="absolute text-[11px] text-text-primary font-bold tabular-nums">
                {paidPercent}%
              </span>
            </div>
          </div>
          <div className="mt-space-md pt-space-sm bg-surface-container-low/60 -mx-space-lg -mb-space-lg px-space-lg py-2 flex items-center justify-between">
            <span className="text-[11px] text-emerald-800 font-medium flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">check_circle</span>
              {settledPayments.length} payment{settledPayments.length === 1 ? '' : 's'} cleared into bank
            </span>
            <span className="text-[11px] font-semibold text-text-muted">BR-PY-03 compliant</span>
          </div>
        </div>

        {/* Balance Due */}
        <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-space-xs mb-space-xs">
                <span className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
                  Balance Due
                </span>
                <span
                  className={`w-2 h-2 rounded-full ${
                    balanceDue === 0 ? 'bg-emerald-500' : 'bg-deal-closing'
                  }`}
                />
              </div>
              <span className="font-display text-[32px] lg:text-[40px] leading-[48px] text-text-primary tracking-tight font-extrabold tabular-nums">
                {formatCurrency(balanceDue)}
              </span>
              <span className="text-[11px] font-semibold text-text-muted ml-1">USD</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-surface-container-low flex items-center justify-center text-text-muted shrink-0">
              <span className="material-symbols-outlined text-[24px]">calendar_month</span>
            </div>
          </div>
          <div className="mt-space-md pt-space-sm bg-surface-container-low/60 -mx-space-lg -mb-space-lg px-space-lg py-2 flex items-center justify-between">
            <span className="text-[11px] text-on-surface-variant font-medium flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px] text-deal-closing">
                schedule
              </span>
              Due Date: {selectedInvoice.dueDate}
            </span>
            <span className="text-[11px] bg-surface-container px-2 py-0.5 rounded text-text-primary font-bold">
              {balanceDue === 0
                ? 'Fully Settled'
                : `${selectedInvoice.daysRemaining} Days Remaining`}
            </span>
          </div>
        </div>
      </div>

      {/* Row 2: Split 50% / 50% Functional Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter items-start">
        {/* LEFT PANEL: Recorded Payments */}
        <div className="bg-surface-container-lowest rounded-xl shadow-sm flex flex-col overflow-hidden">
          <div className="px-space-lg py-space-md flex items-center justify-between bg-surface-container-lowest">
            <div className="flex items-center gap-space-sm">
              <div className="w-7 h-7 rounded-lg bg-primary-container text-on-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]">payments</span>
              </div>
              <div>
                <h2 className="font-display text-[18px] text-text-primary font-bold">
                  Recorded Payments
                </h2>
                <p className="text-[12px] text-text-muted">
                  Earned Revenue Recognition Sub-Ledger
                </p>
              </div>
            </div>
            <span className="text-[11px] text-text-muted bg-surface-container px-2.5 py-1 rounded-full font-medium">
              {settledPayments.length} {settledPayments.length === 1 ? 'Entry' : 'Entries'} Active
            </span>
          </div>

          {/* Regulatory Notification Strip */}
          <div className="mx-space-lg my-space-sm p-space-sm bg-primary/5 rounded-lg flex items-start gap-space-sm">
            <span className="material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5">
              policy
            </span>
            <div className="flex flex-col">
              <span className="text-[13px] text-primary font-bold">
                Statutory Revenue Recognition (BR-PY-03)
              </span>
              <span className="text-[12px] text-on-surface-variant">
                Earned Revenue is formally recognised and credited strictly on cleared payment arrival dates, independent of invoice creation timestamps.
              </span>
            </div>
          </div>

          {/* Payments List */}
          <div className="p-space-lg flex flex-col gap-space-md">
            {selectedInvoice.payments.length === 0 ? (
              <div className="p-space-md rounded-xl bg-surface-container-low text-center">
                <p className="text-[13px] font-semibold text-text-primary">
                  No cleared payments recorded yet.
                </p>
                <p className="text-[12px] text-text-muted mt-1">
                  Earned revenue remains $0.00 until bank settlement is verified under BR-PY-03.
                </p>
              </div>
            ) : (
              selectedInvoice.payments.map((payment) => (
                <div
                  key={payment.id}
                  className={`bg-surface-container-low rounded-xl p-space-md flex flex-col gap-space-sm transition-transform hover:-translate-y-0.5 duration-150 ${
                    payment.status === 'Reversed' ? 'opacity-65' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-space-sm">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          payment.status === 'Reversed'
                            ? 'bg-error-container text-on-error-container'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[22px]">
                          {payment.status === 'Reversed' ? 'undo' : 'account_balance'}
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-space-xs flex-wrap">
                          <span className="text-[13px] text-text-primary font-bold tracking-tight">
                            {payment.trancheLabel}
                          </span>
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                              payment.status === 'Reversed'
                                ? 'bg-error-container text-on-error-container'
                                : 'bg-emerald-50 text-emerald-800'
                            }`}
                          >
                            {payment.status}
                          </span>
                        </div>
                        <span className="text-[12px] text-text-muted">
                          Cleared {payment.clearedDate} • Reference:{' '}
                          <span className="font-mono text-text-primary font-semibold">
                            {payment.reference}
                          </span>
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`font-display text-[22px] font-bold tracking-tight tabular-nums ${
                          payment.status === 'Reversed'
                            ? 'text-error line-through'
                            : 'text-emerald-700'
                        }`}
                      >
                        {formatCurrency(payment.amount)}
                      </span>
                      <span className="block text-[11px] font-semibold text-text-muted">
                        {payment.status === 'Reversed' ? 'Reversed Entry' : '100% Cleared'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-xs pt-space-xs text-text-muted text-[12px]">
                    <div className="bg-surface-container-lowest px-space-sm py-1.5 rounded-lg flex flex-col">
                      <span className="text-[10px] uppercase tracking-wider text-text-muted font-semibold">
                        Account Credited
                      </span>
                      <span className="text-[11px] text-text-primary font-medium truncate">
                        {payment.accountCredited}
                      </span>
                    </div>
                    <div className="bg-surface-container-lowest px-space-sm py-1.5 rounded-lg flex flex-col">
                      <span className="text-[10px] uppercase tracking-wider text-text-muted font-semibold">
                        Authorized By
                      </span>
                      <span className="text-[11px] text-text-primary font-medium truncate">
                        {payment.authorizedBy}
                      </span>
                    </div>
                    <div className="bg-surface-container-lowest px-space-sm py-1.5 rounded-lg flex flex-col">
                      <span className="text-[10px] uppercase tracking-wider text-text-muted font-semibold">
                        Remitter Bank
                      </span>
                      <span className="text-[11px] text-text-primary font-medium truncate">
                        {payment.remitterBank}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-space-xs flex-wrap gap-2">
                    <div className="flex items-center gap-space-xs text-text-muted text-[11px] font-semibold">
                      <span className="material-symbols-outlined text-[16px] text-emerald-600">
                        verified_user
                      </span>
                      <span>
                        {payment.status === 'Reversed'
                          ? `Reason: ${payment.reversalReason}`
                          : payment.bankFeedBatch}
                      </span>
                    </div>
                    {payment.status === 'Settled' && (
                      <button
                        type="button"
                        onClick={() => setReversalTarget(payment)}
                        className="text-error hover:bg-error-container/30 px-space-sm py-1 rounded transition-colors text-[11px] font-semibold flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[16px]">undo</span>
                        Payment Reversal
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}

            {/* Outstanding Balance Trigger */}
            {balanceDue > 0 && (
              <div className="bg-surface-container-lowest rounded-xl p-space-md flex flex-wrap items-center justify-between gap-3 border border-surface-border">
                <div className="flex items-center gap-space-sm">
                  <div className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-text-muted shrink-0">
                    <span className="material-symbols-outlined text-[18px]">hourglass_top</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[13px] text-text-primary font-bold tabular-nums">
                      Outstanding Balance: {formatCurrency(balanceDue)}
                    </span>
                    <span className="text-[12px] text-text-muted">
                      Awaiting Tranche #{selectedInvoice.payments.length + 1} confirmation via Wire/ACH
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={openPaymentModal}
                  className="px-space-md py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-text-primary transition-colors text-[13px] font-semibold flex items-center gap-1 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[16px]">add</span>
                  Record Subsequent Payment
                </button>
              </div>
            )}

            {/* Collection Trajectory Bar */}
            <div className="p-space-md bg-surface-container-low/70 rounded-xl flex flex-col gap-space-xs">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="text-text-muted">Collection Trajectory vs Due Date</span>
                <span className="text-primary font-bold tabular-nums">
                  {paidPercent}.0% Complete
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-surface-container overflow-hidden flex">
                <div
                  className="h-full bg-emerald-600 transition-all duration-500"
                  style={{ width: `${paidPercent}%` }}
                />
                <div
                  className="h-full bg-deal-closing/70 transition-all duration-500"
                  style={{ width: `${Math.max(0, 100 - paidPercent)}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[10px] text-text-muted font-mono mt-1">
                <span>02 DEC: {formatCompactCurrency(paidAmount)} RECOGNISED</span>
                <span>
                  TARGET: 30 DEC ({formatCompactCurrency(selectedInvoice.grossValue)} FULL SETTLEMENT)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: End-to-End Immutable Audit Trail */}
        <div className="bg-surface-container-lowest rounded-xl shadow-sm flex flex-col overflow-hidden">
          <div className="px-space-lg py-space-md flex items-center justify-between bg-surface-container-lowest gap-2">
            <div className="flex items-center gap-space-sm">
              <div className="w-7 h-7 rounded-lg bg-secondary text-on-secondary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]">history_edu</span>
              </div>
              <div>
                <h2 className="font-display text-[18px] text-text-primary font-bold">
                  Immutable Audit Trail
                </h2>
                <p className="text-[12px] text-text-muted">
                  From First Contact to Money Received (BRD-001 Complete Path)
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container text-[11px] text-text-muted font-mono font-semibold shrink-0">
              <span className="material-symbols-outlined text-[14px] text-emerald-600">
                verified
              </span>
              SHA-256 Validated
            </div>
          </div>

          <div className="p-space-lg relative">
            <div className="absolute left-9 top-8 bottom-8 w-0.5 bg-surface-container-highest" />
            <div className="flex flex-col gap-space-md relative">
              {selectedInvoice.auditEvents.map((ev) => {
                const circleBg =
                  ev.iconBg === 'emerald'
                    ? 'bg-emerald-600 text-on-primary'
                    : ev.iconBg === 'primary'
                    ? 'bg-primary-container text-on-primary'
                    : ev.iconBg === 'amber'
                    ? 'bg-deal-closing text-text-primary'
                    : ev.iconBg === 'error'
                    ? 'bg-error text-on-error'
                    : 'bg-surface-container-highest text-on-surface-variant';

                const badgeStyle =
                  ev.badgeTone === 'emerald'
                    ? 'bg-emerald-100 text-emerald-900'
                    : ev.badgeTone === 'amber'
                    ? 'bg-amber-100 text-amber-900'
                    : ev.badgeTone === 'error'
                    ? 'bg-error-container text-on-error-container'
                    : 'bg-surface-container text-on-surface';

                return (
                  <div key={ev.id} className="flex items-start gap-space-md group">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10 shadow-sm mt-0.5 ${circleBg}`}
                    >
                      <span className="material-symbols-outlined text-[16px]">{ev.icon}</span>
                    </div>
                    <div className="flex-1 bg-surface-container-low p-space-md rounded-xl transition-all group-hover:bg-surface-container">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-space-xs flex-wrap">
                          <span className="text-[13px] text-text-primary font-bold">
                            {ev.title}
                          </span>
                          {ev.badge && (
                            <span
                              className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${badgeStyle}`}
                            >
                              {ev.badge}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-text-muted font-mono tabular-nums">
                          {ev.timestamp}
                        </span>
                      </div>
                      <p className="text-[12px] text-on-surface-variant leading-relaxed">
                        {ev.description}
                      </p>
                      <div className="mt-space-xs flex flex-wrap items-center gap-space-md text-[11px] text-text-muted">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">
                            {ev.actorIcon}
                          </span>
                          {ev.actor}
                        </span>
                        {ev.metaRight && (
                          <span className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-[14px]">
                              {ev.metaRightIcon || 'verified'}
                            </span>
                            {ev.metaRight}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* MODAL: Record Subsequent Payment (Manager+) */}
      {paymentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-sm p-4">
          <form
            onSubmit={handlePaymentSubmit}
            className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-lg p-space-lg flex flex-col gap-space-md relative"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-sm">
                <div className="w-8 h-8 rounded-lg bg-primary-container text-on-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">add_card</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-display text-[18px] text-text-primary font-bold">
                    Record Subsequent Payment
                  </span>
                  <span className="text-[11px] text-text-muted font-semibold">
                    Target: {selectedInvoice.invoiceNumber} •{' '}
                    {userRole === 'Manager'
                      ? 'Manager Elevation Active'
                      : 'Requires Manager Elevation'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPaymentModalOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="flex flex-col gap-space-sm">
              <div>
                <label className="text-[11px] text-text-primary font-semibold block mb-1">
                  Payment Amount (USD)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 font-mono text-text-muted">$</span>
                  <input
                    type="number"
                    step="0.01"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    className="w-full pl-7 pr-4 py-2 bg-surface-container-low rounded-lg text-text-primary font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <span className="text-[12px] text-text-muted mt-1 block">
                  Maximum remaining balance: {formatCurrency(balanceDue)} USD
                </span>
              </div>

              <div className="grid grid-cols-2 gap-space-sm">
                <div>
                  <label className="text-[11px] text-text-primary font-semibold block mb-1">
                    Payment Date
                  </label>
                  <input
                    type="date"
                    value={payDate}
                    onChange={(e) => setPayDate(e.target.value)}
                    className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-text-primary text-[12px] focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-text-primary font-semibold block mb-1">
                    Channel / Method
                  </label>
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value)}
                    className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-text-primary text-[12px] focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option>Bank Wire (SWIFT/SEPA)</option>
                    <option>ACH Corporate</option>
                    <option>Direct Debit</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] text-text-primary font-semibold block mb-1">
                  Reference / Transaction ID
                </label>
                <input
                  type="text"
                  value={payReference}
                  onChange={(e) => setPayReference(e.target.value)}
                  placeholder="e.g. WIRE-88904"
                  className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-text-primary font-mono text-[12px] focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="p-space-sm bg-surface-container-low rounded-lg flex items-start gap-space-xs text-[12px] text-text-muted">
                <span className="material-symbols-outlined text-[16px] text-primary shrink-0">
                  info
                </span>
                <span>
                  By submitting, Alex Morgan certifies that funds have verified settlement. Earned revenue will immediately recognize under standard BR-PY-03.
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-space-sm mt-space-xs">
              <button
                type="button"
                onClick={() => setPaymentModalOpen(false)}
                className="px-space-md py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-primary text-[13px] font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-space-md py-2 rounded-lg bg-primary-container text-on-primary hover:bg-primary text-[13px] font-semibold"
              >
                Post Cleared Payment
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: Payment Reversal */}
      {reversalTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-sm p-4">
          <form
            onSubmit={handleReversalSubmit}
            className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-lg p-space-lg flex flex-col gap-space-md relative"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-sm">
                <div className="w-8 h-8 rounded-lg bg-error-container text-on-error-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">warning</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-display text-[18px] text-text-primary font-bold">
                    Initiate Payment Reversal
                  </span>
                  <span className="text-[11px] text-error font-medium">
                    Reversal of {formatCurrency(reversalTarget.amount)} ({reversalTarget.reference})
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReversalTarget(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="flex flex-col gap-space-sm">
              <p className="text-[12px] text-on-surface-variant">
                This operation decrements recognised earned revenue and appends a permanent compensating record to the immutable audit log.
              </p>

              <div>
                <label className="text-[11px] text-text-primary font-semibold block mb-1">
                  Statutory Reason for Reversal <span className="text-error">*</span>
                </label>
                <select
                  value={reversalReason}
                  onChange={(e) => setReversalReason(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-text-primary text-[12px] focus:outline-none focus:ring-2 focus:ring-error"
                >
                  <option value="">Select mandatory regulatory reason...</option>
                  <option value="Bank Recall / Remittance Error">
                    Bank Recall / Remittance Error
                  </option>
                  <option value="Wrong Account / Ledger Mismatch">
                    Wrong Account / Ledger Mismatch
                  </option>
                  <option value="Anti-Money Laundering (AML) Compliance Hold">
                    Anti-Money Laundering (AML) Compliance Hold
                  </option>
                  <option value="Bounced Check or Dishonored Wire">
                    Bounced Check or Dishonored Wire
                  </option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-text-primary font-semibold block mb-1">
                  Executive Notes &amp; Ledger Audit Trail Memo <span className="text-error">*</span>
                </label>
                <textarea
                  rows={3}
                  value={reversalNotes}
                  onChange={(e) => setReversalNotes(e.target.value)}
                  placeholder="Provide detailed rationale for external accounting inspection..."
                  className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-text-primary text-[12px] focus:outline-none focus:ring-2 focus:ring-error"
                />
              </div>

              {reversalError && (
                <span className="text-[12px] text-error font-semibold">{reversalError}</span>
              )}
            </div>

            <div className="flex items-center justify-end gap-space-sm mt-space-xs">
              <button
                type="button"
                onClick={() => setReversalTarget(null)}
                className="px-space-md py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-primary text-[13px] font-semibold"
              >
                Abort
              </button>
              <button
                type="submit"
                className="px-space-md py-2 rounded-lg bg-error text-on-error hover:opacity-90 text-[13px] font-semibold"
              >
                Confirm Reversal &amp; Log Audit
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

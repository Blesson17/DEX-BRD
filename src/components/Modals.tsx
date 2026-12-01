import React, { useState } from 'react';
import { useSales } from '../context/SalesContext';
import { calculateQuoteTotals, formatCurrency } from '../utils/formatters';

export const CreateLeadModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { createLead, navigateTo } = useSales();
  const [accountName, setAccountName] = useState('');
  const [title, setTitle] = useState('');
  const [industry, setIndustry] = useState('Financial Services & Clearing');
  const [estArr, setEstArr] = useState('120000');
  const [stakeholderName, setStakeholderName] = useState('');
  const [stakeholderRole, setStakeholderRole] = useState('VP Finance');
  const [stakeholderEmail, setStakeholderEmail] = useState('');
  const [priority, setPriority] = useState<'High Priority' | 'Medium Priority' | 'Standard'>(
    'High Priority'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountName.trim() || !title.trim() || !stakeholderName.trim()) return;
    const created = createLead({
      accountName: accountName.trim(),
      title: title.trim(),
      industry: industry.trim(),
      estArr: Number(estArr) || 50000,
      stakeholderName: stakeholderName.trim(),
      stakeholderRole: stakeholderRole.trim(),
      stakeholderEmail:
        stakeholderEmail.trim() ||
        `${stakeholderName.trim().toLowerCase().replace(/\s+/g, '.')}@enterprise.example`,
      priority,
    });
    onClose();
    navigateTo('leads', created.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-sm p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-lg p-space-lg flex flex-col gap-space-md"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-[18px] font-bold text-text-primary">
              Create New Enterprise Lead
            </h2>
            <p className="text-[12px] text-text-muted">
              Auto-calculates initial ICP predictive score &amp; assigns mandatory next action.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:bg-surface-container"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
          <div>
            <label className="text-[11px] font-semibold text-text-primary block mb-1">
              Account Name *
            </label>
            <input
              required
              value={accountName}
              onChange={(e) => setAccountName(e.target.value)}
              placeholder="e.g. Meridian Capital"
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low text-[13px] focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-text-primary block mb-1">
              Industry
            </label>
            <input
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low text-[13px] focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div>
          <label className="text-[11px] font-semibold text-text-primary block mb-1">
            Initiative / Opportunity Title *
          </label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Global Treasury Clearing Modernization"
            className="w-full px-3 py-2 rounded-lg bg-surface-container-low text-[13px] focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
          <div>
            <label className="text-[11px] font-semibold text-text-primary block mb-1">
              Estimated ARR (USD) *
            </label>
            <input
              type="number"
              required
              min={1000}
              value={estArr}
              onChange={(e) => setEstArr(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low text-[13px] font-mono focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-text-primary block mb-1">
              Priority Tier
            </label>
            <select
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value as 'High Priority' | 'Medium Priority' | 'Standard')
              }
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low text-[13px] focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="High Priority">High Priority</option>
              <option value="Medium Priority">Medium Priority</option>
              <option value="Standard">Standard</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
          <div>
            <label className="text-[11px] font-semibold text-text-primary block mb-1">
              Primary Stakeholder *
            </label>
            <input
              required
              value={stakeholderName}
              onChange={(e) => setStakeholderName(e.target.value)}
              placeholder="e.g. Jordan Ellis"
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low text-[13px] focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-text-primary block mb-1">
              Stakeholder Title
            </label>
            <input
              value={stakeholderRole}
              onChange={(e) => setStakeholderRole(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low text-[13px] focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div>
          <label className="text-[11px] font-semibold text-text-primary block mb-1">
            Stakeholder Email
          </label>
          <input
            type="email"
            value={stakeholderEmail}
            onChange={(e) => setStakeholderEmail(e.target.value)}
            placeholder="jordan.ellis@meridiancapital.example"
            className="w-full px-3 py-2 rounded-lg bg-surface-container-low text-[13px] focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-[13px] font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-primary-container hover:bg-primary text-on-primary text-[13px] font-semibold"
          >
            Create Lead &amp; Open Record
          </button>
        </div>
      </form>
    </div>
  );
};

export const LeadTriageModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { leads, navigateTo } = useSales();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-sm p-4">
      <div className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-2xl p-space-lg flex flex-col gap-space-md max-h-[85vh]">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-[18px] font-bold text-text-primary">
              Lead Triage Desk
            </h2>
            <p className="text-[12px] text-text-muted">
              Select any prioritized account to inspect explainable scoring &amp; run the Qualification Gate.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:bg-surface-container"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="overflow-y-auto divide-y divide-surface-container">
          {leads.map((lead) => (
            <div
              key={lead.id}
              className="py-3 flex items-center justify-between gap-4 hover:bg-surface-container-low/50 px-2 rounded-lg"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-[14px] text-text-primary">
                    {lead.accountName}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed text-[11px] font-mono font-bold">
                    Score {lead.score}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-surface-container text-on-surface-variant font-semibold">
                    {lead.status}
                  </span>
                </div>
                <p className="text-[12px] text-text-muted truncate mt-0.5">
                  {lead.title} · {lead.stakeholder.name} ({lead.stakeholder.role})
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono text-[13px] font-bold text-text-primary tabular-nums">
                  {formatCurrency(lead.estArr, false)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigateTo('leads', lead.id);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-primary-container text-on-primary text-[12px] font-semibold hover:bg-primary"
                >
                  Open Gate
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const LogActivityModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { selectedLead, logLeadActivity } = useSales();
  const [title, setTitle] = useState('Executive Follow-up Call');
  const [description, setDescription] = useState('');
  const [bumpScore, setBumpScore] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    logLeadActivity(selectedLead.id, {
      title: title.trim(),
      description: description.trim(),
      pointsDelta: bumpScore ? 5 : 0,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-sm p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-md p-space-lg flex flex-col gap-space-md"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[18px] font-bold text-text-primary">
            Log Touchpoint — {selectedLead.accountName}
          </h2>
          <button type="button" onClick={onClose} className="text-text-muted">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div>
          <label className="text-[11px] font-semibold block mb-1">Activity Type / Title</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-surface-container-low text-[13px] focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div>
          <label className="text-[11px] font-semibold block mb-1">Summary Notes *</label>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Capture buyer feedback, technical blockers, or commercial timeline..."
            className="w-full px-3 py-2 rounded-lg bg-surface-container-low text-[13px] focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <label className="flex items-center gap-2 text-[12px] text-text-muted cursor-pointer">
          <input
            type="checkbox"
            checked={bumpScore}
            onChange={(e) => setBumpScore(e.target.checked)}
            className="accent-primary"
          />
          Apply +5 engagement recency boost to predictive score
        </label>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-surface-container text-[13px] font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold"
          >
            Save Activity
          </button>
        </div>
      </form>
    </div>
  );
};

export const SendEmailModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { selectedLead, logLeadActivity, addToast } = useSales();
  const [subject, setSubject] = useState(
    `${selectedLead.accountName} — Commercial Proposal & SLA Schedule`
  );
  const [body, setBody] = useState(
    `Hi ${selectedLead.stakeholder.name},\n\nFollowing our executive product walkthrough, attached is the 10-seat commercial schedule and SOC-2 Type II SLA summary for Q1 deployment.\n\nBest regards,\n${selectedLead.owner}`
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    logLeadActivity(selectedLead.id, {
      title: `Outbound Email: ${subject}`,
      description: `Dispatched to ${selectedLead.stakeholder.email}.`,
      pointsDelta: 3,
    });
    addToast(`Email dispatched to ${selectedLead.stakeholder.email}.`, 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-sm p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-lg p-space-lg flex flex-col gap-space-md"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[18px] font-bold text-text-primary">
            Send Email to {selectedLead.stakeholder.name}
          </h2>
          <button type="button" onClick={onClose} className="text-text-muted">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="text-[12px] text-text-muted bg-surface-container-low px-3 py-2 rounded-lg">
          To: <strong className="text-text-primary">{selectedLead.stakeholder.email}</strong>
        </div>

        <div>
          <label className="text-[11px] font-semibold block mb-1">Subject</label>
          <input
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-surface-container-low text-[13px]"
          />
        </div>
        <div>
          <label className="text-[11px] font-semibold block mb-1">Message</label>
          <textarea
            required
            rows={5}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-surface-container-low text-[13px] leading-relaxed"
          />
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-surface-container text-[13px] font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px]">send</span>
            Send &amp; Log
          </button>
        </div>
      </form>
    </div>
  );
};

export const ReassignLeadModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { selectedLead, reassignLead } = useSales();
  const [owner, setOwner] = useState(selectedLead.owner);
  const owners = ['Alex Morgan', 'Sarah Jenkins', 'David Ramos', 'Morgan Alex'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    reassignLead(selectedLead.id, owner);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-sm p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-sm p-space-lg flex flex-col gap-space-md"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[18px] font-bold text-text-primary">
            Reassign Lead Owner
          </h2>
          <button type="button" onClick={onClose} className="text-text-muted">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <select
          value={owner}
          onChange={(e) => setOwner(e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-surface-container-low text-[13px] font-semibold"
        >
          {owners.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-surface-container text-[13px] font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold"
          >
            Confirm Reassignment
          </button>
        </div>
      </form>
    </div>
  );
};

export const MarkLostModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { selectedLead, markLeadLost } = useSales();
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) return;
    markLeadLost(selectedLead.id, reason, notes);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-sm p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-md p-space-lg flex flex-col gap-space-md"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[18px] font-bold text-text-primary">
            Mark Lead as Lost
          </h2>
          <button type="button" onClick={onClose} className="text-text-muted">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div>
          <label className="text-[11px] font-semibold block mb-1">
            Statutory Loss Reason <span className="text-error">*</span>
          </label>
          <select
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-surface-container-low text-[13px]"
          >
            <option value="">Select required reason...</option>
            <option value="Budget Freeze">Budget Freeze / Deferred Capex</option>
            <option value="Competitor Selected">Competitor Selected</option>
            <option value="Compliance / InfoSec Mismatch">Compliance / InfoSec Mismatch</option>
            <option value="Unresponsive After Demo">Unresponsive After Demo</option>
          </select>
        </div>

        <div>
          <label className="text-[11px] font-semibold block mb-1">Post-Mortem Notes</label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Document commercial takeaway for governance archive..."
            className="w-full px-3 py-2 rounded-lg bg-surface-container-low text-[13px]"
          />
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-surface-container text-[13px] font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-error text-on-error text-[13px] font-semibold"
          >
            Confirm Lost
          </button>
        </div>
      </form>
    </div>
  );
};

export const PdfPreviewModal: React.FC<{
  mode: 'quote' | 'invoice';
  onClose: () => void;
}> = ({ mode, onClose }) => {
  const { selectedOpportunity, selectedInvoice } = useSales();
  const activeQuote =
    selectedOpportunity.quotes.find((q) => q.id === selectedOpportunity.activeQuoteId) ||
    selectedOpportunity.quotes[0];
  const { grandTotal } = calculateQuoteTotals(activeQuote);

  const settled = selectedInvoice.payments
    .filter((p) => p.status === 'Settled')
    .reduce((s, p) => s + p.amount, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/50 backdrop-blur-sm p-4">
      <div className="bg-surface-container-lowest rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-surface-container-low flex items-center justify-between no-print">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">picture_as_pdf</span>
            <span className="font-display font-bold text-[16px] text-text-primary">
              {mode === 'quote'
                ? `Official Branded Quote — ${activeQuote.quoteNumber}`
                : `Official Statutory Invoice — ${selectedInvoice.invoiceNumber}`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-1.5 rounded-lg bg-primary text-on-primary text-[12px] font-semibold flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px]">print</span>
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:bg-surface-container"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </div>

        <div className="p-8 overflow-y-auto bg-white text-text-primary">
          <div className="flex justify-between items-start border-b border-surface-border pb-6 mb-6">
            <div>
              <div className="font-display text-[24px] font-extrabold text-primary">DeX Sales</div>
              <div className="text-[12px] text-text-muted">
                Revenue Intelligence · Enterprise Commercial Desk
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] uppercase font-bold text-text-muted">
                {mode === 'quote' ? 'Commercial Quote' : 'Official Tax Invoice'}
              </div>
              <div className="font-mono text-[18px] font-bold">
                {mode === 'quote' ? activeQuote.quoteNumber : selectedInvoice.invoiceNumber}
              </div>
              <div className="text-[12px] text-text-muted">
                {mode === 'quote'
                  ? `Valid Until ${activeQuote.validUntil}`
                  : `Due ${selectedInvoice.dueDate}`}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6 text-[13px]">
            <div>
              <div className="text-[11px] uppercase font-bold text-text-muted mb-1">Bill To</div>
              <div className="font-bold">
                {mode === 'quote' ? selectedOpportunity.accountName : selectedInvoice.accountName}
              </div>
              <div className="text-text-muted">{activeQuote.primarySignerName}</div>
              <div className="text-text-muted">{activeQuote.primarySignerEmail}</div>
            </div>
            <div className="text-right">
              <div className="text-[11px] uppercase font-bold text-text-muted mb-1">Reference</div>
              <div className="font-mono">
                {mode === 'quote'
                  ? selectedOpportunity.code
                  : `${selectedInvoice.salesOrderCode} / ${selectedInvoice.opportunityCode}`}
              </div>
              <div className="text-text-muted">Terms: Net 30 Cash Days</div>
            </div>
          </div>

          <table className="w-full text-left text-[13px] border-collapse mb-6">
            <thead>
              <tr className="bg-surface-container-low text-[11px] uppercase text-text-muted">
                <th className="py-2.5 px-3">SKU</th>
                <th className="py-2.5 px-3">Description</th>
                <th className="py-2.5 px-3 text-right">Qty</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {activeQuote.lineItems.map((li) => (
                <tr key={li.id}>
                  <td className="py-3 px-3 font-mono text-[12px]">{li.sku}</td>
                  <td className="py-3 px-3">
                    <div className="font-semibold">{li.name}</div>
                    <div className="text-[11px] text-text-muted">{li.description}</div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono">{li.qty}</td>
                  <td className="py-3 px-3 text-right font-mono font-bold">
                    {formatCurrency(li.unitPrice * (1 - li.discountPercent / 100) * li.qty)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end">
            <div className="w-72 bg-surface-container-low p-4 rounded-xl flex flex-col gap-2 text-[13px]">
              <div className="flex justify-between">
                <span className="text-text-muted">Gross Total</span>
                <span className="font-mono font-bold">
                  {formatCurrency(mode === 'quote' ? grandTotal : selectedInvoice.grossValue)}
                </span>
              </div>
              {mode === 'invoice' && (
                <>
                  <div className="flex justify-between text-emerald-700">
                    <span>Cleared Payments</span>
                    <span className="font-mono font-bold">-{formatCurrency(settled)}</span>
                  </div>
                  <div className="flex justify-between border-t border-surface-border pt-2 font-bold text-[15px]">
                    <span>Balance Due</span>
                    <span className="font-mono text-primary">
                      {formatCurrency(Math.max(0, selectedInvoice.grossValue - settled))}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const WebhookPayloadModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { selectedOpportunity, addToast } = useSales();
  const activeQuote =
    selectedOpportunity.quotes.find((q) => q.id === selectedOpportunity.activeQuoteId) ||
    selectedOpportunity.quotes[0];
  const { grandTotal } = calculateQuoteTotals(activeQuote);

  const payload = JSON.stringify(
    {
      event: 'quote.erp_sync_armed',
      protocol: 'BRD-001/v4.8',
      opportunityCode: selectedOpportunity.code,
      account: selectedOpportunity.accountName,
      quoteNumber: activeQuote.quoteNumber,
      status: activeQuote.status,
      totalUsd: grandTotal,
      lineItems: activeQuote.lineItems.map((li) => ({
        sku: li.sku,
        qty: li.qty,
        netAmount: li.unitPrice * (1 - li.discountPercent / 100) * li.qty,
      })),
      targets: ['NetSuite_Revenue_Ledger', 'Salesforce_RevCloud'],
    },
    null,
    2
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-sm p-4">
      <div className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-xl p-space-lg flex flex-col gap-space-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">terminal</span>
            <h2 className="font-display text-[18px] font-bold text-text-primary">
              Armed ERP Webhook Payload
            </h2>
          </div>
          <button type="button" onClick={onClose} className="text-text-muted">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <pre className="p-4 rounded-xl bg-inverse-surface text-inverse-on-surface font-mono text-[12px] overflow-x-auto max-h-80">
          {payload}
        </pre>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(payload);
              addToast('Webhook JSON payload copied to clipboard.', 'success');
            }}
            className="px-4 py-2 rounded-lg bg-surface-container text-[13px] font-semibold"
          >
            Copy JSON
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export const ComplianceHelpModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-sm p-4">
    <div className="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-lg p-space-lg flex flex-col gap-space-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary">policy</span>
          <h2 className="font-display text-[18px] font-bold text-text-primary">
            BRD-001 &amp; BR-PY-03 Governance Guide
          </h2>
        </div>
        <button type="button" onClick={onClose} className="text-text-muted">
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>
      </div>

      <div className="flex flex-col gap-3 text-[13px] text-on-surface-variant leading-relaxed">
        <div className="p-3 rounded-lg bg-surface-container-low">
          <div className="font-bold text-text-primary mb-1">
            1. Qualification Gate (Manager+ Privilege)
          </div>
          Leads cannot elevate to Pipeline Opportunities without a documented{' '}
          <strong>Agreed Next Commercial Step</strong> and Manager+ sign-off.
        </div>
        <div className="p-3 rounded-lg bg-surface-container-low">
          <div className="font-bold text-text-primary mb-1">
            2. Tamper-Locked Quotes &amp; Gap-Free Invoices
          </div>
          Sent quotes are locked against mid-cycle edits; revisions clone a versioned Draft. Approved Sales Orders mint gap-free sequential invoices.
        </div>
        <div className="p-3 rounded-lg bg-surface-container-low">
          <div className="font-bold text-text-primary mb-1">
            3. Earned Revenue Recognition (BR-PY-03)
          </div>
          Earned Revenue increments strictly upon cleared bank settlement and decrements only through compensating payment reversals logged to the SHA-256 audit trail.
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold"
        >
          Close Guide
        </button>
      </div>
    </div>
  </div>
);

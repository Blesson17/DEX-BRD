import React, { useState } from 'react';
import { useSales } from '../context/SalesContext';
import { formatCurrency } from '../utils/formatters';
import { ResilientImage } from './ResilientImage';

interface LeadWorkspaceViewProps {
  onOpenLogActivity: () => void;
  onOpenSendEmail: () => void;
  onOpenReassign: () => void;
  onOpenMarkLost: () => void;
}

export const LeadWorkspaceView: React.FC<LeadWorkspaceViewProps> = ({
  onOpenLogActivity,
  onOpenSendEmail,
  onOpenReassign,
  onOpenMarkLost,
}) => {
  const {
    leads,
    selectedLead,
    setSelectedLeadId,
    userRole,
    completeMandatoryAction,
    updateLeadCommercialNote,
    approveLeadQualification,
    navigateTo,
  } = useSales();

  const [isApproving, setIsApproving] = useState(false);
  const [noteError, setNoteError] = useState(false);

  const circumference = 2 * Math.PI * 50; // ~314.159
  const dashOffset = circumference * (1 - selectedLead.score / 100);

  const handleApprove = () => {
    if (!selectedLead.commercialStepNote.trim()) {
      setNoteError(true);
      return;
    }
    setNoteError(false);
    setIsApproving(true);
    setTimeout(() => {
      approveLeadQualification(selectedLead.id, selectedLead.commercialStepNote);
      setIsApproving(false);
    }, 600);
  };

  return (
    <div className="flex flex-col w-full">
      {/* Multi-Lead Switcher Strip */}
      <div className="flex flex-wrap items-center gap-2 mb-space-md">
        <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted shrink-0 mr-1">
          Active Leads:
        </span>
        {leads.map((l) => {
          const active = l.id === selectedLead.id;
          return (
            <button
              key={l.id}
              type="button"
              onClick={() => {
                setSelectedLeadId(l.id);
                setNoteError(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                active
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              <span>{l.accountName}</span>
              <span
                className={`font-mono text-[11px] px-1.5 py-0.5 rounded ${
                  active
                    ? 'bg-on-primary/20 text-on-primary'
                    : 'bg-surface-container-low text-text-muted'
                }`}
              >
                {l.score}
              </span>
            </button>
          );
        })}
      </div>

      {/* Record Header & Context Banner */}
      <div className="w-full bg-surface-container-lowest rounded-xl shadow-sm p-space-lg mb-space-lg">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-space-md">
          {/* Left side: Breadcrumb & Title Details */}
          <div className="flex flex-col gap-space-xs">
            <nav className="flex items-center gap-space-xs text-text-muted text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => navigateTo('dashboard')}
                className="hover:text-primary transition-colors"
              >
                Leads
              </button>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
              <span className="text-on-surface-variant font-medium">{selectedLead.accountName}</span>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
              <span className="text-primary font-semibold">{selectedLead.title}</span>
            </nav>

            <div className="flex flex-wrap items-center gap-space-sm mt-1">
              <h1 className="font-display text-[26px] lg:text-[32px] leading-[36px] lg:leading-[40px] font-bold text-text-primary tracking-[-0.02em]">
                {selectedLead.title}
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[13px] font-semibold ${
                  selectedLead.status === 'Qualified'
                    ? 'bg-emerald-50 text-emerald-800'
                    : selectedLead.status === 'Lost'
                    ? 'bg-error-container text-on-error-container'
                    : 'bg-primary-fixed text-primary'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    selectedLead.status === 'Qualified'
                      ? 'bg-emerald-600'
                      : selectedLead.status === 'Lost'
                      ? 'bg-error'
                      : 'bg-primary'
                  }`}
                />
                {selectedLead.status}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-50 text-amber-900 text-[11px] font-semibold">
                <span className="material-symbols-outlined material-symbols-filled text-[14px] text-amber-600">
                  flag
                </span>
                {selectedLead.priority}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-space-md mt-1 text-[12px] text-text-muted">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">account_circle</span>
                <span>
                  Owner: <strong className="text-text-primary font-medium">{selectedLead.owner}</strong>
                </span>
              </div>
              <div className="w-1 h-1 rounded-full bg-outline-variant" />
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">event</span>
                <span>Created: {selectedLead.createdDate}</span>
              </div>
              <div className="w-1 h-1 rounded-full bg-outline-variant" />
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">domain</span>
                <span>
                  Est. ARR:{' '}
                  <strong className="text-text-primary font-semibold tabular-nums">
                    {formatCurrency(selectedLead.estArr, false)}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          {/* Right side: Quick Execution Actions */}
          <div className="flex items-center gap-space-sm self-start lg:self-center flex-wrap shrink-0">
            <button
              type="button"
              onClick={onOpenLogActivity}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-primary text-[13px] font-semibold transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">add_task</span>
              Log Activity
            </button>
            <button
              type="button"
              onClick={onOpenSendEmail}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-primary text-[13px] font-semibold transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">mail</span>
              Send Email
            </button>
            <button
              type="button"
              onClick={onOpenReassign}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-primary text-[13px] font-semibold transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">swap_horiz</span>
              Reassign
            </button>
          </div>
        </div>
      </div>

      {/* 3-Column Desktop Workspace */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)] gap-space-lg items-stretch">
        {/* LEFT COLUMN: Organisation & Contact Dossier */}
        <div className="flex flex-col gap-space-md min-w-0">
          {/* Company Card */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
            <div className="flex items-center justify-between gap-2 px-space-md py-3 bg-surface-container-low border-b border-surface-container">
              <div className="flex items-center gap-space-xs min-w-0">
                <span className="material-symbols-outlined text-primary text-[20px] shrink-0">
                  corporate_fare
                </span>
                <span className="text-[13px] font-semibold uppercase tracking-wider text-text-muted truncate">
                  Account Profile
                </span>
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-surface-container text-on-surface-variant whitespace-nowrap shrink-0">
                {selectedLead.tierLabel}
              </span>
            </div>

            <div className="p-space-md flex flex-col gap-space-md">
              <div className="flex items-start gap-space-md">
                <div className="w-12 h-12 rounded-lg bg-surface-container flex items-center justify-center shrink-0 text-primary font-display text-[20px] font-bold">
                  {selectedLead.accountInitials}
                </div>
                <div className="flex flex-col min-w-0">
                  <h2 className="font-display text-[18px] font-bold text-text-primary truncate">
                    {selectedLead.accountName}
                  </h2>
                  <span className="text-[12px] text-text-muted truncate">
                    {selectedLead.industry}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-space-sm text-[12px]">
                <div className="flex justify-between items-center gap-3 py-1">
                  <span className="text-text-muted shrink-0">Global Footprint</span>
                  <span className="font-medium text-text-primary text-right truncate">
                    {selectedLead.globalFootprint}
                  </span>
                </div>
                <div className="flex justify-between items-center gap-3 py-1">
                  <span className="text-text-muted shrink-0">Headcount</span>
                  <span className="font-medium text-text-primary tabular-nums text-right truncate">
                    {selectedLead.headcount}
                  </span>
                </div>
                <div className="flex justify-between items-center gap-3 py-1">
                  <span className="text-text-muted shrink-0">Annual Revenue</span>
                  <span className="font-medium text-text-primary tabular-nums text-right truncate">
                    {selectedLead.annualRevenue}
                  </span>
                </div>
                <div className="flex justify-between items-center gap-3 py-1">
                  <span className="text-text-muted shrink-0">Digital HQ</span>
                  <span className="text-primary flex items-center gap-1 font-medium min-w-0">
                    <span className="truncate">{selectedLead.website}</span>
                    <span className="material-symbols-outlined text-[14px] shrink-0">
                      open_in_new
                    </span>
                  </span>
                </div>
              </div>

              <div className="p-space-sm rounded-lg bg-surface-container-low flex items-center gap-space-sm">
                <ResilientImage
                  src={selectedLead.hqImage}
                  alt={`${selectedLead.accountName} corporate headquarters`}
                  fallbackIcon="apartment"
                  className="w-10 h-10 rounded object-cover shrink-0"
                />
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] font-semibold text-text-muted uppercase">
                    Entity Legal Status
                  </span>
                  <span
                    className="text-[12px] text-text-primary font-medium truncate"
                    title={selectedLead.legalEntity}
                  >
                    {selectedLead.legalEntity}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Primary Contact Card */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col flex-1">
            <div className="flex items-center justify-between gap-2 px-space-md py-3 bg-surface-container-low border-b border-surface-container">
              <div className="flex items-center gap-space-xs min-w-0">
                <span className="material-symbols-outlined text-primary text-[20px] shrink-0">
                  badge
                </span>
                <span className="text-[13px] font-semibold uppercase tracking-wider text-text-muted truncate">
                  Key Stakeholder
                </span>
              </div>
              <span className="text-[11px] text-primary bg-primary-fixed px-2 py-0.5 rounded font-semibold whitespace-nowrap shrink-0">
                Primary Buyer
              </span>
            </div>

            <div className="p-space-md flex flex-col gap-space-md flex-1">
              <div className="flex items-start gap-space-md">
                <ResilientImage
                  src={selectedLead.stakeholder.avatarUrl}
                  alt={selectedLead.stakeholder.name}
                  fallbackText={selectedLead.stakeholder.name
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)}
                  className="w-12 h-12 rounded-full object-cover shrink-0"
                />
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-display text-[18px] font-bold text-text-primary truncate">
                      {selectedLead.stakeholder.name}
                    </span>
                    <span
                      className="material-symbols-outlined text-primary text-[18px] shrink-0"
                      title="Identity Verified"
                    >
                      verified
                    </span>
                  </div>
                  <span className="text-[12px] text-text-muted">
                    {selectedLead.stakeholder.role}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-space-sm text-[12px]">
                <div className="flex items-center justify-between p-2 rounded bg-surface-container-low gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="material-symbols-outlined text-text-muted text-[18px] shrink-0">
                      alternate_email
                    </span>
                    <span
                      className="truncate font-medium text-text-primary"
                      title={selectedLead.stakeholder.email}
                    >
                      {selectedLead.stakeholder.email}
                    </span>
                  </div>
                  <span className="text-[11px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded uppercase font-semibold shrink-0">
                    Verified
                  </span>
                </div>

                <div className="flex items-center justify-between p-2 rounded bg-surface-container-low gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="material-symbols-outlined text-text-muted text-[18px] shrink-0">
                      call
                    </span>
                    <span className="truncate font-medium text-text-primary tabular-nums">
                      {selectedLead.stakeholder.phone}
                    </span>
                  </div>
                  <span className="text-[11px] text-text-muted font-semibold shrink-0">
                    {selectedLead.stakeholder.ext}
                  </span>
                </div>

                <div className="p-2.5 rounded bg-surface-container-low flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                    <span className="text-text-muted flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px] text-primary shrink-0">
                        security
                      </span>
                      Consent &amp; Privacy Status
                    </span>
                    <span className="text-emerald-700 font-semibold shrink-0">
                      {selectedLead.stakeholder.consentStatus}
                    </span>
                  </div>
                  <span className="text-text-muted text-[11px] leading-snug">
                    {selectedLead.stakeholder.consentNote}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-auto px-space-md py-3 bg-surface-container-low border-t border-surface-container flex items-center justify-between gap-2 text-[12px]">
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] font-semibold text-text-muted uppercase">
                  Preferred Comm
                </span>
                <span className="font-medium text-text-primary truncate">
                  {selectedLead.stakeholder.preferredComm}
                </span>
              </div>
              <div className="flex flex-col text-right min-w-0">
                <span className="text-[11px] font-semibold text-text-muted uppercase">
                  Inbound Attribution
                </span>
                <span className="font-medium text-text-primary truncate">
                  {selectedLead.stakeholder.attribution}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* MIDDLE COLUMN: Explainable Lead Score & Signals */}
        <div className="flex flex-col gap-space-md min-w-0">
          {/* Big Radial Lead Score Card */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg">
            <div className="flex items-center justify-between mb-space-md">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary text-[22px]">
                  analytics
                </span>
                <span className="text-[13px] font-semibold uppercase tracking-wider text-text-muted">
                  Predictive Scoring Model
                </span>
              </div>
              <span className="text-[11px] text-text-muted font-mono font-semibold">
                v4.8 • Real-time
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-space-lg p-space-md bg-surface-container-low rounded-xl">
              <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                  <circle
                    className="text-surface-container-highest stroke-current"
                    cx="60"
                    cy="60"
                    fill="none"
                    r="50"
                    strokeWidth="12"
                  />
                  <circle
                    className="text-primary stroke-current transition-all duration-500"
                    cx="60"
                    cy="60"
                    fill="none"
                    r="50"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    strokeLinecap="round"
                    strokeWidth="12"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-display text-[40px] font-bold text-text-primary leading-none tabular-nums">
                    {selectedLead.score}
                  </span>
                  <span className="text-[11px] font-semibold text-text-muted uppercase mt-0.5 tracking-wider">
                    / 100
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-space-xs">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded bg-amber-100 text-amber-900 text-[13px] font-bold inline-flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px] text-amber-600">
                      local_fire_department
                    </span>
                    {selectedLead.scoreBadge}
                  </span>
                </div>
                <h3 className="font-display text-[18px] font-bold text-text-primary leading-tight mt-1">
                  {selectedLead.scoreHeadline}
                </h3>
                <p className="text-[12px] text-text-muted leading-relaxed">
                  {selectedLead.scoreSummary}
                </p>
              </div>
            </div>

            {/* Explainable Signal Breakdown */}
            <div className="mt-space-lg flex flex-col gap-space-xs">
              <span className="text-[13px] font-semibold uppercase tracking-wider text-text-muted mb-space-xs block">
                Explainability &amp; Weighted Factors
              </span>
              {selectedLead.scoreFactors.map((factor) => (
                <div
                  key={factor.id}
                  className={`flex items-center justify-between p-3 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors ${
                    factor.isPenaltyCheck ? 'opacity-75' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-7 h-7 rounded flex items-center justify-center shrink-0 mt-0.5 ${
                        factor.isPenaltyCheck ? 'bg-surface-container-highest' : 'bg-primary-fixed'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[18px] ${
                          factor.isPenaltyCheck ? 'text-text-muted' : 'text-primary'
                        }`}
                      >
                        {factor.icon}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[13px] text-text-primary font-semibold">
                        {factor.title}
                      </span>
                      <span className="text-[12px] text-text-muted">{factor.description}</span>
                    </div>
                  </div>
                  <span
                    className={`font-display text-[18px] font-bold tabular-nums shrink-0 ml-2 ${
                      factor.isPenaltyCheck ? 'text-text-muted' : 'text-primary'
                    }`}
                  >
                    {factor.isPenaltyCheck ? '-0' : `+${factor.points}`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Mandatory Next Action Card */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col flex-1">
            <div className="flex items-center justify-between gap-2 mb-space-sm">
              <div className="flex items-center gap-space-xs min-w-0">
                <span className="material-symbols-outlined text-amber-600 text-[20px] shrink-0">
                  notification_important
                </span>
                <span className="text-[13px] font-semibold uppercase tracking-wider text-text-muted truncate">
                  Mandatory First Next Action
                </span>
              </div>
              <span className="text-[11px] px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold whitespace-nowrap shrink-0">
                BRD Strict Rule
              </span>
            </div>

            <div className="p-space-md rounded-lg bg-surface-container-low flex flex-col justify-between gap-space-xs flex-1">
              <div className="flex flex-col gap-space-xs">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span
                    className={`font-display text-[16px] font-bold ${
                      selectedLead.mandatoryAction.completed
                        ? 'line-through text-text-muted'
                        : 'text-text-primary'
                    }`}
                  >
                    {selectedLead.mandatoryAction.title}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[12px] text-amber-700 bg-amber-50 px-2.5 py-1 rounded font-semibold whitespace-nowrap shrink-0">
                    <span className="material-symbols-outlined text-[16px]">schedule</span>
                    {selectedLead.mandatoryAction.dueLabel}
                  </span>
                </div>
                <p className="text-[12px] text-text-muted mt-1 leading-relaxed">
                  {selectedLead.mandatoryAction.description}
                </p>
              </div>
              <div className="flex items-center justify-between mt-space-sm pt-space-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-on-primary text-[10px] font-bold shrink-0">
                    {selectedLead.mandatoryAction.assigneeInitials}
                  </div>
                  <span className="text-[12px] text-text-muted truncate">
                    Assigned to {selectedLead.mandatoryAction.assignee}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => completeMandatoryAction(selectedLead.id)}
                  className="text-primary hover:underline text-[13px] font-semibold flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  {selectedLead.mandatoryAction.completed ? 'Completed ✓' : 'Mark Complete'}
                  {!selectedLead.mandatoryAction.completed && (
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Manager Approval Gate & Stage Workflow */}
        <div className="md:col-span-2 xl:col-span-1 grid grid-cols-1 md:grid-cols-2 xl:flex xl:flex-col gap-space-md min-w-0 items-stretch">
          {/* Manager Approval Gate Card */}
          <div className="bg-surface-container-lowest rounded-xl shadow-md overflow-hidden flex flex-col">
            <div className="flex items-center justify-between gap-2 px-space-md py-3 bg-surface-container-low border-b border-surface-container">
              <div className="flex items-center gap-space-xs min-w-0">
                <span className="material-symbols-outlined text-primary text-[20px] shrink-0">
                  gavel
                </span>
                <span className="text-[13px] font-semibold uppercase tracking-wider text-text-muted truncate">
                  Qualification Gate
                </span>
              </div>
              <span className="text-[11px] px-2.5 py-1 rounded bg-primary-fixed text-primary font-bold flex items-center gap-1 whitespace-nowrap shrink-0">
                <span className="material-symbols-outlined text-[14px]">shield_person</span>
                Manager+ Privilege
              </span>
            </div>

            <div className="p-space-md flex flex-col gap-space-md flex-1">
              {/* Stage Status Indicator */}
              <div className="flex items-center justify-between p-space-sm rounded-lg bg-surface-container-low">
                <div className="flex flex-col">
                  <span className="text-[11px] font-semibold text-text-muted uppercase">
                    Stage Status
                  </span>
                  <span className="text-[13px] text-text-primary font-bold">
                    {selectedLead.status === 'Qualified'
                      ? 'Qualified & Elevated'
                      : selectedLead.status === 'Lost'
                      ? `Closed-Lost (${selectedLead.lostReason})`
                      : 'Ready for Qualification'}
                  </span>
                </div>
                <span
                  className={`w-3 h-3 rounded-full ring-4 ${
                    selectedLead.status === 'Lost'
                      ? 'bg-error ring-red-100'
                      : 'bg-emerald-500 ring-emerald-100'
                  }`}
                />
              </div>

              {/* Required Field */}
              <div className="flex flex-col gap-space-xs">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="commercial-step-notes"
                    className="text-[13px] text-text-primary font-semibold flex items-center gap-1"
                  >
                    Agreed Next Commercial Step
                    <span className="text-error font-bold">*</span>
                  </label>
                  <span className="text-[11px] text-text-muted">Mandatory Note</span>
                </div>
                <textarea
                  id="commercial-step-notes"
                  rows={4}
                  value={selectedLead.commercialStepNote}
                  onChange={(e) => {
                    updateLeadCommercialNote(selectedLead.id, e.target.value);
                    if (e.target.value.trim()) setNoteError(false);
                  }}
                  placeholder="Document commercial consensus, license assumptions, and expected commitment timeline..."
                  className={`w-full p-space-sm rounded-lg bg-surface-container-lowest text-text-primary text-[12px] placeholder:text-text-muted shadow-sm focus:outline-none focus:ring-2 transition-all leading-relaxed border ${
                    noteError
                      ? 'border-error ring-2 ring-error/40'
                      : 'border-surface-border focus:ring-primary'
                  }`}
                />
                {selectedLead.commercialStepNote.trim() ? (
                  <span className="text-[11px] text-text-muted flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px] text-emerald-600">
                      check
                    </span>
                    Criterion satisfied for stage elevation
                  </span>
                ) : (
                  <span className="text-[11px] text-error font-medium">
                    Please document the agreed next commercial step before approval.
                  </span>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-space-sm mt-space-xs">
                {selectedLead.status === 'Qualified' ? (
                  <button
                    type="button"
                    onClick={() =>
                      navigateTo('opportunities', selectedLead.linkedOpportunityId)
                    }
                    className="w-full py-3 px-space-md rounded-lg bg-emerald-600 hover:bg-emerald-700 text-on-primary text-[13px] font-bold tracking-wide shadow-sm flex items-center justify-center gap-2 transition-all"
                  >
                    <span className="material-symbols-outlined text-[20px]">check_circle</span>
                    Lead Qualified • Open Opportunity
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isApproving || userRole !== 'Manager' || selectedLead.status === 'Lost'}
                    onClick={handleApprove}
                    className="w-full py-3 px-space-md rounded-lg bg-primary hover:bg-[#1E40AF] disabled:opacity-60 text-on-primary text-[13px] font-bold tracking-wide shadow-sm flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
                  >
                    <span
                      className={`material-symbols-outlined text-[20px] ${
                        isApproving ? 'animate-spin' : ''
                      }`}
                    >
                      {isApproving ? 'refresh' : 'verified'}
                    </span>
                    {isApproving
                      ? 'Processing Approval...'
                      : userRole !== 'Manager'
                      ? 'Manager+ Privilege Required'
                      : 'Approve & Mark Qualified'}
                  </button>
                )}

                {selectedLead.status !== 'Lost' && (
                  <button
                    type="button"
                    onClick={onOpenMarkLost}
                    className="w-full py-2.5 px-space-md rounded-lg bg-surface-container hover:bg-error-container hover:text-on-error-container text-on-surface-variant text-[13px] font-medium transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[18px]">cancel</span>
                    Mark as Lost (Reason Required)
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Activity Timeline Summary Card */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col flex-1">
            <div className="flex items-center justify-between gap-2 pb-space-sm mb-space-md">
              <div className="flex items-center gap-space-xs min-w-0">
                <span className="material-symbols-outlined text-primary text-[20px] shrink-0">
                  history
                </span>
                <span className="text-[13px] font-semibold uppercase tracking-wider text-text-muted truncate">
                  Activity Timeline
                </span>
              </div>
              <span className="text-[11px] text-text-muted font-semibold whitespace-nowrap shrink-0">
                {selectedLead.activities.length} Touchpoints
              </span>
            </div>

            <div className="relative pl-6 flex flex-col gap-space-md">
              <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-surface-container-highest" />
              {selectedLead.activities.map((act) => {
                const dotColor =
                  act.tone === 'primary'
                    ? 'bg-primary'
                    : act.tone === 'secondary'
                    ? 'bg-secondary'
                    : act.tone === 'muted'
                    ? 'bg-text-muted'
                    : 'bg-outline-variant';
                return (
                  <div key={act.id} className="relative flex flex-col gap-1">
                    <div
                      className={`absolute -left-6 top-1 w-3 h-3 rounded-full ${dotColor} ring-4 ring-surface-container-lowest`}
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] text-text-primary font-bold">{act.title}</span>
                      <span className="text-[11px] text-text-muted tabular-nums shrink-0">
                        {act.timestamp}
                      </span>
                    </div>
                    <p className="text-[12px] text-text-muted">{act.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

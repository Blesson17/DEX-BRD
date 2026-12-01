import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ACTION_QUEUE,
  INITIAL_AE_QUOTAS,
  INITIAL_INVOICES,
  INITIAL_LEADS,
  INITIAL_NOTIFICATIONS,
  INITIAL_OPPORTUNITIES,
} from '../data/initialData';
import {
  ActionQueueItem,
  AeQuotaItem,
  DateRangeOption,
  InvoiceAuditEvent,
  InvoiceRecord,
  LeadActivity,
  LeadRecord,
  NavRoute,
  NotificationItem,
  OpportunityRecord,
  OpportunityStage,
  QuoteLineItem,
  ToastMessage,
  UserRole,
} from '../types/crm';
import {
  calculateQuoteTotals,
  formatCurrency,
  generateAuditHash,
  getNowFormatted,
  getShortTimestamp,
} from '../utils/formatters';

interface CreateLeadInput {
  title: string;
  accountName: string;
  industry: string;
  estArr: number;
  stakeholderName: string;
  stakeholderRole: string;
  stakeholderEmail: string;
  priority: 'High Priority' | 'Medium Priority' | 'Standard';
}

interface SalesContextValue {
  route: NavRoute;
  setRoute: (route: NavRoute) => void;
  navigateTo: (route: NavRoute, entityId?: string) => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  dateRange: DateRangeOption;
  setDateRange: (range: DateRangeOption) => void;

  leads: LeadRecord[];
  selectedLeadId: string;
  setSelectedLeadId: (id: string) => void;
  selectedLead: LeadRecord;

  opportunities: OpportunityRecord[];
  selectedOpportunityId: string;
  setSelectedOpportunityId: (id: string) => void;
  selectedOpportunity: OpportunityRecord;

  invoices: InvoiceRecord[];
  selectedInvoiceId: string;
  setSelectedInvoiceId: (id: string) => void;
  selectedInvoice: InvoiceRecord;

  actionQueue: ActionQueueItem[];
  aeQuotas: AeQuotaItem[];
  notifications: NotificationItem[];
  toasts: ToastMessage[];
  bannerState: 'active' | 'snoozed' | 'accepted' | 'dismissed';
  setBannerState: (s: 'active' | 'snoozed' | 'accepted' | 'dismissed') => void;

  // Actions
  addToast: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  createLead: (input: CreateLeadInput) => LeadRecord;
  logLeadActivity: (
    leadId: string,
    payload: { title: string; description: string; pointsDelta?: number }
  ) => void;
  reassignLead: (leadId: string, newOwner: string) => void;
  completeMandatoryAction: (leadId: string) => void;
  updateLeadCommercialNote: (leadId: string, note: string) => void;
  approveLeadQualification: (leadId: string, note: string) => OpportunityRecord | null;
  markLeadLost: (leadId: string, reason: string, notes: string) => void;

  toggleActionItem: (id: string) => void;
  quickApproveActionItem: (id: string) => void;

  updateOpportunityStage: (oppId: string, stage: OpportunityStage) => void;
  setActiveQuoteId: (oppId: string, quoteId: string) => void;
  reviseQuote: (oppId: string, quoteId: string) => void;
  updateDraftQuoteLineItem: (
    oppId: string,
    quoteId: string,
    lineItemId: string,
    updates: Partial<QuoteLineItem>
  ) => void;
  addDraftQuoteLineItem: (oppId: string, quoteId: string, item: Omit<QuoteLineItem, 'id'>) => void;
  lockAndSendQuote: (oppId: string, quoteId: string) => void;
  createSalesOrderFromOpportunity: (oppId: string) => InvoiceRecord | null;

  recordPayment: (
    invoiceId: string,
    payload: { amount: number; date: string; method: string; reference: string }
  ) => void;
  reversePayment: (
    invoiceId: string,
    paymentId: string,
    payload: { reason: string; notes: string }
  ) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'dex_sales_crm_state_v1';

const SalesContext = createContext<SalesContextValue | null>(null);

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export const SalesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const persisted = loadPersistedState();

  const [route, setRoute] = useState<NavRoute>('dashboard');
  const [userRole, setUserRole] = useState<UserRole>(persisted?.userRole ?? 'Manager');
  const [dateRange, setDateRange] = useState<DateRangeOption>(persisted?.dateRange ?? '30');

  const [leads, setLeads] = useState<LeadRecord[]>(persisted?.leads ?? INITIAL_LEADS);
  const [selectedLeadId, setSelectedLeadId] = useState<string>(
    persisted?.selectedLeadId ?? INITIAL_LEADS[0].id
  );

  const [opportunities, setOpportunities] = useState<OpportunityRecord[]>(
    persisted?.opportunities ?? INITIAL_OPPORTUNITIES
  );
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string>(
    persisted?.selectedOpportunityId ?? INITIAL_OPPORTUNITIES[0].id
  );

  const [invoices, setInvoices] = useState<InvoiceRecord[]>(
    persisted?.invoices ?? INITIAL_INVOICES
  );
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string>(
    persisted?.selectedInvoiceId ?? INITIAL_INVOICES[0].id
  );

  const [actionQueue, setActionQueue] = useState<ActionQueueItem[]>(
    persisted?.actionQueue ?? INITIAL_ACTION_QUEUE
  );
  const [aeQuotas] = useState<AeQuotaItem[]>(INITIAL_AE_QUOTAS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    persisted?.notifications ?? INITIAL_NOTIFICATIONS
  );
  const [bannerState, setBannerState] = useState<'active' | 'snoozed' | 'accepted' | 'dismissed'>(
    persisted?.bannerState ?? 'active'
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          userRole,
          dateRange,
          leads,
          selectedLeadId,
          opportunities,
          selectedOpportunityId,
          invoices,
          selectedInvoiceId,
          actionQueue,
          notifications,
          bannerState,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    userRole,
    dateRange,
    leads,
    selectedLeadId,
    opportunities,
    selectedOpportunityId,
    invoices,
    selectedInvoiceId,
    actionQueue,
    notifications,
    bannerState,
  ]);

  const addToast = useCallback((message: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigateTo = useCallback((targetRoute: NavRoute, entityId?: string) => {
    setRoute(targetRoute);
    if (targetRoute === 'leads' && entityId) {
      setSelectedLeadId(entityId);
    } else if (targetRoute === 'opportunities' && entityId) {
      setSelectedOpportunityId(entityId);
    } else if (targetRoute === 'invoices' && entityId) {
      setSelectedInvoiceId(entityId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }, []);

  const appendGlobalAudit = useCallback(
    (invoiceId: string, event: Omit<InvoiceAuditEvent, 'id' | 'hash' | 'invoiceId'>) => {
      setInvoices((prev) =>
        prev.map((inv) => {
          if (inv.id !== invoiceId) return inv;
          const newEvent: InvoiceAuditEvent = {
            ...event,
            id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            invoiceId,
            hash: generateAuditHash(`${event.title}|${event.timestamp}|${event.description}`),
          };
          return {
            ...inv,
            auditEvents: [newEvent, ...inv.auditEvents],
          };
        })
      );
    },
    []
  );

  const createLead = useCallback(
    (input: CreateLeadInput): LeadRecord => {
      const initials = input.accountName
        .split(' ')
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
      const id = `lead-${Date.now()}`;
      const newLead: LeadRecord = {
        id,
        title: input.title,
        accountName: input.accountName,
        accountInitials: initials || 'LD',
        industry: input.industry || 'Enterprise Technology',
        tierLabel: input.estArr >= 100000 ? 'Tier 1 Target' : 'Growth Enterprise',
        globalFootprint: 'New York / North America',
        headcount: '1,200+ Employees',
        annualRevenue: '$420M USD',
        website: `${input.accountName.toLowerCase().replace(/[^a-z0-9]/g, '')}.example`,
        legalEntity: `${input.accountName} Inc.`,
        status: 'New',
        priority: input.priority,
        owner: 'Alex Morgan',
        createdDate: '30 Nov 2026',
        estArr: input.estArr,
        stakeholder: {
          name: input.stakeholderName,
          role: input.stakeholderRole || 'VP Finance & Operations',
          email: input.stakeholderEmail,
          emailVerified: true,
          phone: '+1 (212) 555-0199',
          ext: 'Ext 101',
          consentStatus: 'GDPR Opt-in',
          consentNote: 'Verified inbound registration on Nov 30, 2026.',
          preferredComm: 'English (US)',
          attribution: 'Direct Inbound',
        },
        score: 78,
        scoreBadge: 'HOT PROSPECT',
        scoreHeadline: 'Strong Inbound Fit',
        scoreSummary:
          'New enterprise lead scored 78/100 based on ICP firmographics and confirmed budget holder engagement.',
        winLikelihood: 74,
        scoreFactors: [
          {
            id: `f-${Date.now()}-1`,
            title: 'Enterprise ICP Firmographic Match',
            description: 'Target revenue band and industry compliance alignment verified',
            points: 45,
            icon: 'co_present',
          },
          {
            id: `f-${Date.now()}-2`,
            title: 'Executive Stakeholder Verified',
            description: `${input.stakeholderName} (${input.stakeholderRole}) confirmed`,
            points: 23,
            icon: 'mark_email_read',
          },
          {
            id: `f-${Date.now()}-3`,
            title: 'Priority Inbound Velocity',
            description: 'Registered within current Q3 closing sprint window',
            points: 10,
            icon: 'group',
          },
          {
            id: `f-${Date.now()}-4`,
            title: 'Recency Penalty Check',
            description: 'Zero penalties applied — newly created record',
            points: 0,
            icon: 'check_circle',
            isPenaltyCheck: true,
          },
        ],
        mandatoryAction: {
          title: 'Conduct discovery & SLA scoping call',
          dueLabel: 'Tomorrow 11:00 AM',
          description: `Align on technical requirements and confirm Q1 deployment window with ${input.stakeholderName}.`,
          assignee: 'Alex Morgan',
          assigneeInitials: 'AM',
          completed: false,
        },
        commercialStepNote: `Initial discovery and qualification scoping scheduled with ${input.stakeholderName}.`,
        hotSummary: {
          engagedNote: 'Just created • Automated fit: 89%',
          shortContact: `${input.stakeholderName} (${input.stakeholderRole})`,
          indicatorColor: 'primary',
        },
        activities: [
          {
            id: `act-${Date.now()}`,
            title: 'Lead Record Created',
            timestamp: getShortTimestamp(),
            description: `Created by Alex Morgan for ${input.accountName} (${formatCurrency(input.estArr, false)} est. ARR).`,
            tone: 'primary',
          },
        ],
      };

      setLeads((prev) => [newLead, ...prev]);
      setSelectedLeadId(id);
      appendGlobalAudit(invoices[0].id, {
        title: `New Lead Created: ${input.accountName}`,
        badge: 'Pipeline Intake',
        badgeTone: 'neutral',
        timestamp: getNowFormatted(),
        description: `${input.title} (${formatCurrency(input.estArr, false)} Est. ARR) registered with primary contact ${input.stakeholderName}.`,
        actor: 'Alex Morgan (Manager)',
        actorIcon: 'person_add',
        icon: 'filter_alt',
        iconBg: 'primary',
      });
      addToast(`Lead "${input.accountName}" created and added to pipeline.`, 'success');
      return newLead;
    },
    [addToast, appendGlobalAudit, invoices]
  );

  const logLeadActivity = useCallback(
    (leadId: string, payload: { title: string; description: string; pointsDelta?: number }) => {
      const activity: LeadActivity = {
        id: `act-${Date.now()}`,
        title: payload.title,
        timestamp: getShortTimestamp(),
        description: payload.description,
        tone: 'primary',
      };
      setLeads((prev) =>
        prev.map((lead) => {
          if (lead.id !== leadId) return lead;
          const nextScore = Math.min(100, lead.score + (payload.pointsDelta ?? 3));
          return {
            ...lead,
            score: nextScore,
            status: lead.status === 'New' ? 'Contacted' : lead.status,
            activities: [activity, ...lead.activities],
          };
        })
      );
      addToast(`Activity logged: ${payload.title}`, 'success');
    },
    [addToast]
  );

  const reassignLead = useCallback(
    (leadId: string, newOwner: string) => {
      setLeads((prev) =>
        prev.map((lead) => {
          if (lead.id !== leadId) return lead;
          const initials = newOwner
            .split(' ')
            .map((w) => w[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
          const activity: LeadActivity = {
            id: `act-${Date.now()}`,
            title: `Lead Reassigned to ${newOwner}`,
            timestamp: getShortTimestamp(),
            description: `Ownership transferred from ${lead.owner} to ${newOwner}.`,
            tone: 'secondary',
          };
          return {
            ...lead,
            owner: newOwner,
            mandatoryAction: {
              ...lead.mandatoryAction,
              assignee: newOwner,
              assigneeInitials: initials,
            },
            activities: [activity, ...lead.activities],
          };
        })
      );
      addToast(`Lead reassigned to ${newOwner}.`, 'info');
    },
    [addToast]
  );

  const completeMandatoryAction = useCallback(
    (leadId: string) => {
      setLeads((prev) =>
        prev.map((lead) => {
          if (lead.id !== leadId) return lead;
          const nextState = !lead.mandatoryAction.completed;
          return {
            ...lead,
            mandatoryAction: { ...lead.mandatoryAction, completed: nextState },
            activities: nextState
              ? [
                  {
                    id: `act-${Date.now()}`,
                    title: `Completed: ${lead.mandatoryAction.title}`,
                    timestamp: getShortTimestamp(),
                    description: `Mandatory first next action verified complete by ${lead.owner}.`,
                    tone: 'primary',
                  },
                  ...lead.activities,
                ]
              : lead.activities,
          };
        })
      );
      addToast('Mandatory action status updated & logged.', 'success');
    },
    [addToast]
  );

  const updateLeadCommercialNote = useCallback((leadId: string, note: string) => {
    setLeads((prev) =>
      prev.map((lead) => (lead.id === leadId ? { ...lead, commercialStepNote: note } : lead))
    );
  }, []);

  const approveLeadQualification = useCallback(
    (leadId: string, note: string): OpportunityRecord | null => {
      if (userRole !== 'Manager') {
        addToast('Qualification Gate requires Manager+ privilege.', 'warning');
        return null;
      }
      const lead = leads.find((l) => l.id === leadId);
      if (!lead) return null;

      let targetOpp = opportunities.find((o) => o.id === lead.linkedOpportunityId) || null;
      if (!targetOpp) {
        const oppCode = `OPP-2026-00${opportunities.length + 43}`;
        const oppId = `opp-${Date.now()}`;
        const quoteId = `q-${Date.now()}`;
        const quoteNum = `Q-2026-00${opportunities.length + 20}`;
        const newOpp: OpportunityRecord = {
          id: oppId,
          code: oppCode,
          title: lead.title,
          tierBadge: 'ENTERPRISE TIER',
          accountName: lead.accountName,
          dealValue: lead.estArr,
          stage: 'Discovery',
          winRate: 20,
          forecastCategory: 'Pipeline',
          owner: lead.owner,
          ownerInitials: lead.owner
            .split(' ')
            .map((w) => w[0])
            .join('')
            .slice(0, 2),
          ownerRole: 'Sr. Dir',
          expectedCloseDate: 'Dec 29, 2026',
          daysLeft: 29,
          competitor: 'Evaluating',
          velocityScore: lead.score,
          velocityNote: note,
          stageTimestamps: {
            Discovery: 'Current Active Stage',
          },
          activeQuoteId: quoteId,
          quotes: [
            {
              id: quoteId,
              quoteNumber: quoteNum,
              version: 'Commercial Version 1.0',
              status: 'Draft',
              generatedDate: 'Nov 30, 2026',
              validUntil: '30 Dec 2026',
              primarySignerName: lead.stakeholder.name,
              primarySignerTitle: lead.stakeholder.role,
              primarySignerEmail: lead.stakeholder.email,
              taxRatePercent: 0,
              taxLabel: '0.00% EXEMPT',
              hostingLabel: 'Included',
              lineItems: [
                {
                  id: `li-${Date.now()}-1`,
                  sku: 'SKU-ENT-01',
                  name: `${lead.title} License`,
                  description: `Core enterprise platform deployment for ${lead.accountName}`,
                  unit: 'annual',
                  qty: 1,
                  unitPrice: lead.estArr,
                  discountPercent: 0,
                },
              ],
            },
          ],
          terms: {
            paymentTiming: 'Net 30 Cash Days',
            paymentNote: 'From validated digital signature invoice.',
            slaBenchmark: '99.98% Uptime SLA',
            slaNote: 'Enterprise 24/7 dedicated support desk.',
            jurisdiction: 'State of Delaware',
            jurisdictionNote: 'Mutual indemnity caps locked at 1.5x ARR.',
          },
          contactMicro: {
            name: lead.stakeholder.name,
            orgLocation: `${lead.accountName}`,
            email: lead.stakeholder.email,
            avatarUrl: lead.stakeholder.avatarUrl,
          },
          auditChain: [
            {
              id: `ac-${Date.now()}-1`,
              title: 'Lead Qualified',
              timestamp: getShortTimestamp(),
              description: `Approved by Alex Morgan (Manager). ${note}`,
              state: 'completed',
            },
            {
              id: `ac-${Date.now()}-2`,
              title: 'Opportunity Opened',
              timestamp: getShortTimestamp(),
              description: `${oppCode} minted for ${lead.accountName}`,
              state: 'active',
            },
          ],
        };
        setOpportunities((prev) => [newOpp, ...prev]);
        targetOpp = newOpp;
      }

      setLeads((prev) =>
        prev.map((l) =>
          l.id === leadId
            ? {
                ...l,
                status: 'Qualified',
                commercialStepNote: note,
                linkedOpportunityId: targetOpp!.id,
                activities: [
                  {
                    id: `act-${Date.now()}`,
                    title: `Lead Qualified • ${targetOpp!.code} Linked`,
                    timestamp: getShortTimestamp(),
                    description: `Manager qualification gate approved by Alex Morgan. Note: ${note}`,
                    tone: 'primary',
                  },
                  ...l.activities,
                ],
              }
            : l
        )
      );

      appendGlobalAudit(invoices[0].id, {
        title: `Lead Qualified • ${targetOpp.code} Opened`,
        badge: 'Manager Gate',
        badgeTone: 'emerald',
        timestamp: getNowFormatted(),
        description: `${lead.accountName} elevated to Qualified. Consensus note: ${note}`,
        actor: 'Alex Morgan (Manager)',
        actorIcon: 'verified',
        icon: 'gavel',
        iconBg: 'emerald',
      });

      addToast(`Lead qualified & linked to ${targetOpp.code}.`, 'success');
      return targetOpp;
    },
    [addToast, appendGlobalAudit, invoices, leads, opportunities, userRole]
  );

  const markLeadLost = useCallback(
    (leadId: string, reason: string, notes: string) => {
      const lead = leads.find((l) => l.id === leadId);
      setLeads((prev) =>
        prev.map((l) =>
          l.id === leadId
            ? {
                ...l,
                status: 'Lost',
                lostReason: reason,
                activities: [
                  {
                    id: `act-${Date.now()}`,
                    title: `Lead Marked Lost (${reason})`,
                    timestamp: getShortTimestamp(),
                    description: notes || `Closed as lost under statutory reason: ${reason}.`,
                    tone: 'outline',
                  },
                  ...l.activities,
                ],
              }
            : l
        )
      );
      if (lead) {
        appendGlobalAudit(invoices[0].id, {
          title: `Lead Closed-Lost: ${lead.accountName}`,
          badge: reason,
          badgeTone: 'error',
          timestamp: getNowFormatted(),
          description: notes || `Marked lost by Alex Morgan. Reason: ${reason}.`,
          actor: 'Alex Morgan (Manager)',
          actorIcon: 'cancel',
          icon: 'cancel',
          iconBg: 'error',
        });
      }
      addToast(`Lead marked as Lost (${reason}).`, 'warning');
    },
    [addToast, appendGlobalAudit, invoices, leads]
  );

  const toggleActionItem = useCallback(
    (id: string) => {
      setActionQueue((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const next = !item.completed;
          if (next) {
            appendGlobalAudit(invoices[0].id, {
              title: `Action Completed: ${item.title}`,
              badge: 'Auto Audit',
              badgeTone: 'neutral',
              timestamp: getNowFormatted(),
              description: `Queue item resolved by ${item.ownerLabel}.`,
              actor: 'Alex Morgan (Manager)',
              actorIcon: 'task_alt',
              icon: 'task_alt',
              iconBg: 'primary',
            });
            addToast(`Action completed & logged to audit trail.`, 'success');
          }
          return { ...item, completed: next };
        })
      );
    },
    [addToast, appendGlobalAudit, invoices]
  );

  const quickApproveActionItem = useCallback(
    (id: string) => {
      const item = actionQueue.find((a) => a.id === id);
      if (!item) return;
      setActionQueue((prev) =>
        prev.map((a) => (a.id === id ? { ...a, completed: true } : a))
      );
      appendGlobalAudit(invoices[0].id, {
        title: `${item.quickActionTitle || 'Approved'}: ${item.title}`,
        badge: 'Manager Override',
        badgeTone: 'emerald',
        timestamp: getNowFormatted(),
        description: `Executed directly from Priority Execution Queue (${item.arrLabel || 'Standard'}).`,
        actor: 'Alex Morgan (Manager)',
        actorIcon: 'verified',
        icon: 'verified',
        iconBg: 'emerald',
      });
      addToast(`${item.quickActionTitle || 'Action'} executed & logged.`, 'success');
    },
    [actionQueue, addToast, appendGlobalAudit, invoices]
  );

  const updateOpportunityStage = useCallback(
    (oppId: string, stage: OpportunityStage) => {
      const winRateMap: Record<OpportunityStage, number> = {
        Discovery: 20,
        Proposal: 40,
        Negotiation: 70,
        Won: 100,
      };
      setOpportunities((prev) =>
        prev.map((opp) => {
          if (opp.id !== oppId) return opp;
          return {
            ...opp,
            stage,
            winRate: winRateMap[stage],
            forecastCategory: stage === 'Won' ? 'Closed' : stage === 'Negotiation' ? 'Commit' : 'Best Case',
            stageTimestamps: {
              ...opp.stageTimestamps,
              [stage]: 'Current Active Stage',
            },
          };
        })
      );
      addToast(`Opportunity stage updated to ${stage} (${winRateMap[stage]}%).`, 'info');
    },
    [addToast]
  );

  const setActiveQuoteId = useCallback((oppId: string, quoteId: string) => {
    setOpportunities((prev) =>
      prev.map((opp) => (opp.id === oppId ? { ...opp, activeQuoteId: quoteId } : opp))
    );
  }, []);

  const reviseQuote = useCallback(
    (oppId: string, quoteId: string) => {
      const opp = opportunities.find((o) => o.id === oppId);
      const source = opp?.quotes.find((q) => q.id === quoteId);
      if (!opp || !source) return;

      const existingDraft = opp.quotes.find((q) => q.status === 'Draft');
      if (existingDraft) {
        setOpportunities((prev) =>
          prev.map((o) => (o.id === oppId ? { ...o, activeQuoteId: existingDraft.id } : o))
        );
        addToast(`Switched to active draft ${existingDraft.quoteNumber}.`, 'info');
        return;
      }

      const nextNum = `Q-2026-00${18 + opp.quotes.length}`;
      const newQuoteId = `q-${Date.now()}`;
      const cloned = {
        ...source,
        id: newQuoteId,
        quoteNumber: nextNum,
        version: `Commercial Version ${(2.1 + opp.quotes.length * 0.1).toFixed(1)}`,
        status: 'Draft' as const,
        generatedDate: 'Nov 30, 2026',
        lineItems: source.lineItems.map((li) => ({ ...li })),
      };

      setOpportunities((prev) =>
        prev.map((o) =>
          o.id === oppId
            ? {
                ...o,
                activeQuoteId: newQuoteId,
                quotes: [...o.quotes, cloned],
              }
            : o
        )
      );
      addToast(`Cloned Quote ${source.quoteNumber} into editable draft ${nextNum}.`, 'success');
    },
    [addToast, opportunities]
  );

  const updateDraftQuoteLineItem = useCallback(
    (
      oppId: string,
      quoteId: string,
      lineItemId: string,
      updates: Partial<QuoteLineItem>
    ) => {
      setOpportunities((prev) =>
        prev.map((opp) => {
          if (opp.id !== oppId) return opp;
          const updatedQuotes = opp.quotes.map((q) => {
            if (q.id !== quoteId || q.status !== 'Draft') return q;
            return {
              ...q,
              lineItems: q.lineItems.map((li) =>
                li.id === lineItemId ? { ...li, ...updates } : li
              ),
            };
          });
          const activeQ = updatedQuotes.find((q) => q.id === opp.activeQuoteId) || updatedQuotes[0];
          const { grandTotal } = calculateQuoteTotals(activeQ);
          return {
            ...opp,
            dealValue: grandTotal,
            quotes: updatedQuotes,
          };
        })
      );
    },
    []
  );

  const addDraftQuoteLineItem = useCallback(
    (oppId: string, quoteId: string, item: Omit<QuoteLineItem, 'id'>) => {
      setOpportunities((prev) =>
        prev.map((opp) => {
          if (opp.id !== oppId) return opp;
          const updatedQuotes = opp.quotes.map((q) => {
            if (q.id !== quoteId || q.status !== 'Draft') return q;
            return {
              ...q,
              lineItems: [...q.lineItems, { ...item, id: `li-${Date.now()}` }],
            };
          });
          const activeQ = updatedQuotes.find((q) => q.id === opp.activeQuoteId) || updatedQuotes[0];
          const { grandTotal } = calculateQuoteTotals(activeQ);
          return {
            ...opp,
            dealValue: grandTotal,
            quotes: updatedQuotes,
          };
        })
      );
      addToast(`Added ${item.sku} to draft quote.`, 'success');
    },
    [addToast]
  );

  const lockAndSendQuote = useCallback(
    (oppId: string, quoteId: string) => {
      const opp = opportunities.find((o) => o.id === oppId);
      const quote = opp?.quotes.find((q) => q.id === quoteId);
      if (!opp || !quote) return;

      setOpportunities((prev) =>
        prev.map((o) => {
          if (o.id !== oppId) return o;
          return {
            ...o,
            quotes: o.quotes.map((q) =>
              q.id === quoteId ? { ...q, status: 'Sent (Locked)' } : q
            ),
            auditChain: [
              ...o.auditChain.filter((s) => s.state !== 'pending'),
              {
                id: `ac-${Date.now()}`,
                title: `Quote ${quote.quoteNumber} Sent`,
                timestamp: getShortTimestamp(),
                description: `Locked & dispatched to ${quote.primarySignerName}.`,
                state: 'active',
              },
              {
                id: `ac-pending-${Date.now()}`,
                title: 'Sales Order Finalized',
                timestamp: 'Pending',
                description: 'Awaiting electronic signature & PO issuance',
                state: 'pending',
              },
            ],
          };
        })
      );
      appendGlobalAudit(invoices[0].id, {
        title: `Quote ${quote.quoteNumber} Locked & Dispatched`,
        badge: 'Tamper-Locked',
        badgeTone: 'neutral',
        timestamp: getNowFormatted(),
        description: `Sent to ${quote.primarySignerName} (${quote.primarySignerEmail}) for ${opp.code}.`,
        actor: 'Alex Morgan',
        actorIcon: 'send',
        icon: 'send',
        iconBg: 'primary',
      });
      addToast(`Quote ${quote.quoteNumber} locked and sent to ${quote.primarySignerName}.`, 'success');
    },
    [addToast, appendGlobalAudit, invoices, opportunities]
  );

  const createSalesOrderFromOpportunity = useCallback(
    (oppId: string): InvoiceRecord | null => {
      const opp = opportunities.find((o) => o.id === oppId);
      if (!opp) return null;

      if (opp.linkedInvoiceId) {
        const existing = invoices.find((i) => i.id === opp.linkedInvoiceId);
        if (existing && opp.stage === 'Won') {
          addToast(`Sales Order ${opp.linkedSalesOrderCode} already linked to ${existing.invoiceNumber}.`, 'info');
          return existing;
        }
      }

      const activeQuote = opp.quotes.find((q) => q.id === opp.activeQuoteId) || opp.quotes[0];
      const { grandTotal } = calculateQuoteTotals(activeQuote);
      const soCode = opp.linkedSalesOrderCode || `SO-2026-00${15 + invoices.length}`;
      const invId = `inv-${Date.now()}`;
      const invNum = `INV-2026-0${104 + invoices.length}`;

      const newInvoice: InvoiceRecord = {
        id: invId,
        invoiceNumber: invNum,
        series: 'Series 2026-A',
        salesOrderCode: soCode,
        opportunityId: opp.id,
        opportunityCode: opp.code,
        accountName: opp.accountName,
        grossValue: grandTotal,
        dueDate: '30 Dec 2026',
        daysRemaining: 30,
        payments: [],
        auditEvents: [
          {
            id: `aud-${Date.now()}-1`,
            invoiceId: invId,
            title: `Invoice ${invNum} Generated`,
            badge: 'Gap-Free Sequence',
            badgeTone: 'neutral',
            timestamp: getNowFormatted(),
            description: `Final commercial billing document locked with net-30 terms for ${opp.accountName}. Total committed: ${formatCurrency(grandTotal)}.`,
            actor: 'Automated Ledger System',
            actorIcon: 'badge',
            metaRight: 'Sequence Integrity Verified',
            metaRightIcon: 'verified',
            icon: 'receipt_long',
            iconBg: 'primary',
            hash: generateAuditHash(`${invNum}|${grandTotal}`),
          },
          {
            id: `aud-${Date.now()}-2`,
            invoiceId: invId,
            title: `${soCode} Executed • ${opp.code} Won`,
            badge: `${formatCurrency(grandTotal, false)} Won`,
            badgeTone: 'amber',
            timestamp: getNowFormatted(),
            description: `Accepted Quote ${activeQuote.quoteNumber} converted to binding Sales Order. Pipeline stage updated to Closed-Won.`,
            actor: `${activeQuote.primarySignerName} (Counterparty signatory)`,
            actorIcon: 'signature',
            icon: 'task_alt',
            iconBg: 'amber',
            hash: generateAuditHash(`${soCode}|${opp.code}`),
          },
        ],
      };

      setInvoices((prev) => [newInvoice, ...prev]);
      setSelectedInvoiceId(invId);
      setOpportunities((prev) =>
        prev.map((o) =>
          o.id === oppId
            ? {
                ...o,
                stage: 'Won',
                winRate: 100,
                forecastCategory: 'Closed',
                linkedSalesOrderCode: soCode,
                linkedInvoiceId: invId,
                stageTimestamps: {
                  ...o.stageTimestamps,
                  Negotiation: '70% · Completed',
                  Won: '100% · Closed-Won',
                },
                quotes: o.quotes.map((q) =>
                  q.id === activeQuote.id ? { ...q, status: 'Accepted' } : q
                ),
                auditChain: o.auditChain.map((step) =>
                  step.state === 'pending'
                    ? {
                        ...step,
                        title: `Sales Order ${soCode} Finalized`,
                        timestamp: getShortTimestamp(),
                        description: `Invoice ${invNum} minted (${formatCurrency(grandTotal)}).`,
                        state: 'completed',
                      }
                    : { ...step, state: 'completed' }
                ),
              }
            : o
        )
      );

      addToast(`Sales Order ${soCode} & Invoice ${invNum} created.`, 'success');
      return newInvoice;
    },
    [addToast, invoices, opportunities]
  );

  const recordPayment = useCallback(
    (
      invoiceId: string,
      payload: { amount: number; date: string; method: string; reference: string }
    ) => {
      if (userRole !== 'Manager') {
        addToast('Recording cleared payments requires Manager+ elevation.', 'warning');
        return;
      }
      const inv = invoices.find((i) => i.id === invoiceId);
      if (!inv) return;

      const settledTotal = inv.payments
        .filter((p) => p.status === 'Settled')
        .reduce((s, p) => s + p.amount, 0);
      const remaining = Math.max(0, inv.grossValue - settledTotal);
      if (payload.amount <= 0 || payload.amount > remaining + 0.01) {
        addToast(`Amount must be between $0.01 and ${formatCurrency(remaining)}.`, 'error');
        return;
      }

      const trancheNum = inv.payments.length + 1;
      const refCode = payload.reference.trim() || `WIRE-${Math.floor(88500 + Math.random() * 1400)}`;
      const dateFormatted = payload.date
        ? new Date(payload.date + 'T12:00:00').toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })
        : '06 Dec 2026';

      const newPaymentId = `pay-${Date.now()}`;
      setInvoices((prev) =>
        prev.map((item) => {
          if (item.id !== invoiceId) return item;
          const newPayment = {
            id: newPaymentId,
            trancheLabel: `Tranche #${trancheNum} ${payload.method.split(' ')[0]} Transfer`,
            amount: payload.amount,
            clearedDate: dateFormatted,
            reference: refCode,
            method: payload.method,
            accountCredited: 'JPMorgan Chase Operational',
            authorizedBy: 'Alex Morgan (Mgr)',
            remitterBank: 'Counterparty Clearing Wire',
            bankFeedBatch: `Matched against Bank Feed batch #${Math.floor(9921 + trancheNum)}`,
            status: 'Settled' as const,
          };
          const newAudit: InvoiceAuditEvent = {
            id: `aud-${Date.now()}`,
            invoiceId,
            title: `Payment ${formatCurrency(payload.amount)} Cleared & Recorded`,
            badge: 'Revenue Recognized',
            badgeTone: 'emerald',
            timestamp: getNowFormatted(),
            description: `Bank settlement matched via reference ${refCode} (${payload.method}). Earned revenue recognized under BR-PY-03 compliance rules.`,
            actor: 'Alex Morgan (Manager)',
            actorIcon: 'account_circle',
            metaRight: `Node #TX-${Math.floor(44020 + trancheNum)}`,
            metaRightIcon: 'dns',
            icon: 'payments',
            iconBg: 'emerald',
            hash: generateAuditHash(`${invoiceId}|${refCode}|${payload.amount}`),
          };
          return {
            ...item,
            payments: [newPayment, ...item.payments],
            auditEvents: [newAudit, ...item.auditEvents],
          };
        })
      );

      addToast(`Payment of ${formatCurrency(payload.amount)} cleared & recognized.`, 'success');
    },
    [addToast, invoices, userRole]
  );

  const reversePayment = useCallback(
    (
      invoiceId: string,
      paymentId: string,
      payload: { reason: string; notes: string }
    ) => {
      if (userRole !== 'Manager') {
        addToast('Payment reversal requires Manager+ elevation.', 'warning');
        return;
      }
      const inv = invoices.find((i) => i.id === invoiceId);
      const payment = inv?.payments.find((p) => p.id === paymentId);
      if (!inv || !payment) return;

      setInvoices((prev) =>
        prev.map((item) => {
          if (item.id !== invoiceId) return item;
          const reversalEvent: InvoiceAuditEvent = {
            id: `aud-${Date.now()}`,
            invoiceId,
            title: `Payment Reversal: ${formatCurrency(payment.amount)} (${payment.reference})`,
            badge: 'Compensating Entry',
            badgeTone: 'error',
            timestamp: getNowFormatted(),
            description: `Statutory reason: ${payload.reason}. Memo: ${payload.notes}. Earned revenue decremented per BR-PY-03.`,
            actor: 'Alex Morgan (Manager)',
            actorIcon: 'gavel',
            metaRight: 'Immutable Trail Locked',
            metaRightIcon: 'lock',
            icon: 'undo',
            iconBg: 'error',
            hash: generateAuditHash(`REV|${payment.reference}|${payload.reason}|${Date.now()}`),
          };
          return {
            ...item,
            payments: item.payments.map((p) =>
              p.id === paymentId
                ? {
                    ...p,
                    status: 'Reversed',
                    reversalReason: payload.reason,
                    reversalNotes: payload.notes,
                    reversedAt: getNowFormatted(),
                  }
                : p
            ),
            auditEvents: [reversalEvent, ...item.auditEvents],
          };
        })
      );

      addToast(`Payment ${payment.reference} reversed & compensating audit entry logged.`, 'warning');
    },
    [addToast, invoices, userRole]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setLeads(INITIAL_LEADS);
    setSelectedLeadId(INITIAL_LEADS[0].id);
    setOpportunities(INITIAL_OPPORTUNITIES);
    setSelectedOpportunityId(INITIAL_OPPORTUNITIES[0].id);
    setInvoices(INITIAL_INVOICES);
    setSelectedInvoiceId(INITIAL_INVOICES[0].id);
    setActionQueue(INITIAL_ACTION_QUEUE);
    setNotifications(INITIAL_NOTIFICATIONS);
    setBannerState('active');
    setUserRole('Manager');
    addToast('Demo workspace restored to initial baseline.', 'info');
  }, [addToast]);

  const selectedLead = leads.find((l) => l.id === selectedLeadId) || leads[0];
  const selectedOpportunity =
    opportunities.find((o) => o.id === selectedOpportunityId) || opportunities[0];
  const selectedInvoice = invoices.find((i) => i.id === selectedInvoiceId) || invoices[0];

  return (
    <SalesContext.Provider
      value={{
        route,
        setRoute,
        navigateTo,
        userRole,
        setUserRole,
        dateRange,
        setDateRange,
        leads,
        selectedLeadId,
        setSelectedLeadId,
        selectedLead,
        opportunities,
        selectedOpportunityId,
        setSelectedOpportunityId,
        selectedOpportunity,
        invoices,
        selectedInvoiceId,
        setSelectedInvoiceId,
        selectedInvoice,
        actionQueue,
        aeQuotas,
        notifications,
        toasts,
        bannerState,
        setBannerState,
        addToast,
        dismissToast,
        markNotificationRead,
        markAllNotificationsRead,
        createLead,
        logLeadActivity,
        reassignLead,
        completeMandatoryAction,
        updateLeadCommercialNote,
        approveLeadQualification,
        markLeadLost,
        toggleActionItem,
        quickApproveActionItem,
        updateOpportunityStage,
        setActiveQuoteId,
        reviseQuote,
        updateDraftQuoteLineItem,
        addDraftQuoteLineItem,
        lockAndSendQuote,
        createSalesOrderFromOpportunity,
        recordPayment,
        reversePayment,
        resetDemoData,
      }}
    >
      {children}
    </SalesContext.Provider>
  );
};

export function useSales() {
  const ctx = useContext(SalesContext);
  if (!ctx) throw new Error('useSales must be used inside SalesProvider');
  return ctx;
}

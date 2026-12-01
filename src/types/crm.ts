export type NavRoute =
  | 'dashboard'
  | 'leads'
  | 'opportunities'
  | 'invoices'
  | 'audit'
  | 'analytics';

export type UserRole = 'Manager' | 'Account Executive';

export type DateRangeOption = '30' | '90' | '365';

export interface ScoreFactor {
  id: string;
  title: string;
  description: string;
  points: number;
  icon: string;
  isPenaltyCheck?: boolean;
}

export interface LeadActivity {
  id: string;
  title: string;
  timestamp: string;
  description: string;
  tone: 'primary' | 'secondary' | 'muted' | 'outline';
}

export interface LeadRecord {
  id: string;
  title: string;
  accountName: string;
  accountInitials: string;
  industry: string;
  tierLabel: string;
  globalFootprint: string;
  headcount: string;
  annualRevenue: string;
  website: string;
  legalEntity: string;
  hqImage?: string;
  status: 'New' | 'Contacted' | 'Demo Done' | 'Qualified' | 'Lost';
  priority: 'High Priority' | 'Medium Priority' | 'Standard';
  owner: string;
  createdDate: string;
  estArr: number;
  stakeholder: {
    name: string;
    role: string;
    email: string;
    emailVerified: boolean;
    phone: string;
    ext: string;
    consentStatus: string;
    consentNote: string;
    preferredComm: string;
    attribution: string;
    avatarUrl?: string;
  };
  score: number;
  scoreBadge: string;
  scoreHeadline: string;
  scoreSummary: string;
  winLikelihood: number;
  scoreFactors: ScoreFactor[];
  mandatoryAction: {
    title: string;
    dueLabel: string;
    description: string;
    assignee: string;
    assigneeInitials: string;
    completed: boolean;
  };
  commercialStepNote: string;
  lostReason?: string;
  linkedOpportunityId?: string;
  hotSummary?: {
    engagedNote: string;
    shortContact: string;
    indicatorColor: 'primary' | 'amber';
  };
  activities: LeadActivity[];
}

export type OpportunityStage = 'Discovery' | 'Proposal' | 'Negotiation' | 'Won';

export interface QuoteLineItem {
  id: string;
  sku: string;
  name: string;
  description: string;
  unit: string;
  qty: number;
  unitPrice: number;
  discountPercent: number;
}

export interface QuoteRecord {
  id: string;
  quoteNumber: string;
  version: string;
  status: 'Draft' | 'Sent (Locked)' | 'Accepted';
  generatedDate: string;
  validUntil: string;
  primarySignerName: string;
  primarySignerTitle: string;
  primarySignerEmail: string;
  taxRatePercent: number;
  taxLabel: string;
  hostingLabel: string;
  lineItems: QuoteLineItem[];
}

export interface CommercialAuditStep {
  id: string;
  title: string;
  timestamp: string;
  description: string;
  state: 'completed' | 'active' | 'pending';
}

export interface OpportunityRecord {
  id: string;
  code: string;
  title: string;
  tierBadge: string;
  accountName: string;
  dealValue: number;
  stage: OpportunityStage;
  winRate: number;
  forecastCategory: 'Commit' | 'Best Case' | 'Pipeline' | 'Closed';
  owner: string;
  ownerInitials: string;
  ownerRole: string;
  expectedCloseDate: string;
  daysLeft: number;
  competitor: string;
  velocityScore: number;
  velocityNote: string;
  stageTimestamps: {
    Discovery?: string;
    Proposal?: string;
    Negotiation?: string;
    Won?: string;
  };
  activeQuoteId: string;
  quotes: QuoteRecord[];
  terms: {
    paymentTiming: string;
    paymentNote: string;
    slaBenchmark: string;
    slaNote: string;
    jurisdiction: string;
    jurisdictionNote: string;
  };
  contactMicro: {
    name: string;
    orgLocation: string;
    email: string;
    avatarUrl?: string;
  };
  auditChain: CommercialAuditStep[];
  linkedSalesOrderCode?: string;
  linkedInvoiceId?: string;
}

export interface PaymentRecord {
  id: string;
  trancheLabel: string;
  amount: number;
  clearedDate: string;
  reference: string;
  method: string;
  accountCredited: string;
  authorizedBy: string;
  remitterBank: string;
  bankFeedBatch: string;
  status: 'Settled' | 'Reversed';
  reversalReason?: string;
  reversalNotes?: string;
  reversedAt?: string;
}

export interface InvoiceAuditEvent {
  id: string;
  invoiceId: string;
  title: string;
  badge?: string;
  badgeTone?: 'emerald' | 'neutral' | 'amber' | 'error';
  timestamp: string;
  description: string;
  actor: string;
  actorIcon: string;
  metaRight?: string;
  metaRightIcon?: string;
  icon: string;
  iconBg: 'emerald' | 'primary' | 'amber' | 'muted' | 'error';
  hash: string;
}

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  series: string;
  salesOrderCode: string;
  opportunityId: string;
  opportunityCode: string;
  accountName: string;
  grossValue: number;
  dueDate: string;
  daysRemaining: number;
  payments: PaymentRecord[];
  auditEvents: InvoiceAuditEvent[];
}

export interface ActionQueueItem {
  id: string;
  bucket: 'overdue' | 'today' | 'this-week';
  title: string;
  badgeLabel: string;
  badgeTone: 'error' | 'amber' | 'neutral';
  description?: string;
  arrLabel?: string;
  ownerLabel: string;
  stageLabel?: string;
  completed: boolean;
  quickActionType?: 'sign' | 'exception';
  quickActionTitle?: string;
  linkedRoute?: NavRoute;
  linkedEntityId?: string;
}

export interface AeQuotaItem {
  id: string;
  name: string;
  role: string;
  goalPercent: number;
  closedAmount: number;
  barColor: 'primary' | 'secondary' | 'amber';
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  unread: boolean;
  route: NavRoute;
  entityId?: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone?: 'info' | 'success' | 'warning' | 'error';
}

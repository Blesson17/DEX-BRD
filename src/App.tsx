import React, { useState } from 'react';
import { AnalyticsView } from './components/AnalyticsView';
import { AuditTrailView } from './components/AuditTrailView';
import { DashboardView } from './components/DashboardView';
import { InvoiceAuditView } from './components/InvoiceAuditView';
import { Layout } from './components/Layout';
import { LeadWorkspaceView } from './components/LeadWorkspaceView';
import {
  ComplianceHelpModal,
  CreateLeadModal,
  LeadTriageModal,
  LogActivityModal,
  MarkLostModal,
  PdfPreviewModal,
  ReassignLeadModal,
  SendEmailModal,
  WebhookPayloadModal,
} from './components/Modals';
import { OpportunityQuoteView } from './components/OpportunityQuoteView';
import { SalesProvider, useSales } from './context/SalesContext';

const AppShell: React.FC = () => {
  const { route } = useSales();

  const [createLeadOpen, setCreateLeadOpen] = useState(false);
  const [triageOpen, setTriageOpen] = useState(false);
  const [logActivityOpen, setLogActivityOpen] = useState(false);
  const [sendEmailOpen, setSendEmailOpen] = useState(false);
  const [reassignOpen, setReassignOpen] = useState(false);
  const [markLostOpen, setMarkLostOpen] = useState(false);
  const [pdfPreviewMode, setPdfPreviewMode] = useState<'quote' | 'invoice' | null>(null);
  const [webhookOpen, setWebhookOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <Layout onOpenHelp={() => setHelpOpen(true)}>
      {route === 'dashboard' && (
        <DashboardView
          onOpenCreateLead={() => setCreateLeadOpen(true)}
          onOpenTriageDesk={() => setTriageOpen(true)}
        />
      )}
      {route === 'leads' && (
        <LeadWorkspaceView
          onOpenLogActivity={() => setLogActivityOpen(true)}
          onOpenSendEmail={() => setSendEmailOpen(true)}
          onOpenReassign={() => setReassignOpen(true)}
          onOpenMarkLost={() => setMarkLostOpen(true)}
        />
      )}
      {route === 'opportunities' && (
        <OpportunityQuoteView
          onOpenPdfPreview={(mode) => setPdfPreviewMode(mode)}
          onOpenWebhookPayload={() => setWebhookOpen(true)}
        />
      )}
      {route === 'invoices' && (
        <InvoiceAuditView onOpenInvoicePdf={() => setPdfPreviewMode('invoice')} />
      )}
      {route === 'audit' && <AuditTrailView />}
      {route === 'analytics' && <AnalyticsView />}

      {createLeadOpen && <CreateLeadModal onClose={() => setCreateLeadOpen(false)} />}
      {triageOpen && <LeadTriageModal onClose={() => setTriageOpen(false)} />}
      {logActivityOpen && <LogActivityModal onClose={() => setLogActivityOpen(false)} />}
      {sendEmailOpen && <SendEmailModal onClose={() => setSendEmailOpen(false)} />}
      {reassignOpen && <ReassignLeadModal onClose={() => setReassignOpen(false)} />}
      {markLostOpen && <MarkLostModal onClose={() => setMarkLostOpen(false)} />}
      {pdfPreviewMode && (
        <PdfPreviewModal mode={pdfPreviewMode} onClose={() => setPdfPreviewMode(null)} />
      )}
      {webhookOpen && <WebhookPayloadModal onClose={() => setWebhookOpen(false)} />}
      {helpOpen && <ComplianceHelpModal onClose={() => setHelpOpen(false)} />}
    </Layout>
  );
};

export default function App() {
  return (
    <SalesProvider>
      <AppShell />
    </SalesProvider>
  );
}

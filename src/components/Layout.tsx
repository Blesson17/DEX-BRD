import React, { useMemo, useRef, useState, useEffect } from 'react';
import { useSales } from '../context/SalesContext';
import { NavRoute } from '../types/crm';
import { formatCurrency } from '../utils/formatters';

interface LayoutProps {
  children: React.ReactNode;
  onOpenHelp: () => void;
}

const OPERATIONS_NAV: { id: NavRoute; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid_view' },
  { id: 'leads', label: 'Leads', icon: 'filter_alt' },
  { id: 'opportunities', label: 'Opportunities & Quotes', icon: 'trending_up' },
  { id: 'invoices', label: 'Orders & Invoices', icon: 'receipt_long' },
];

const GOVERNANCE_NAV: { id: NavRoute; label: string; icon: string }[] = [
  { id: 'audit', label: 'Audit Trail', icon: 'history_edu' },
  { id: 'analytics', label: 'Analytics', icon: 'insights' },
];

export const Layout: React.FC<LayoutProps> = ({ children, onOpenHelp }) => {
  const {
    route,
    navigateTo,
    userRole,
    setUserRole,
    leads,
    opportunities,
    invoices,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    toasts,
    dismissToast,
    resetDemoData,
  } = useSales();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: {
      id: string;
      type: string;
      title: string;
      subtitle: string;
      meta: string;
      route: NavRoute;
      entityId: string;
    }[] = [];

    leads.forEach((l) => {
      if (
        l.accountName.toLowerCase().includes(q) ||
        l.title.toLowerCase().includes(q) ||
        l.stakeholder.name.toLowerCase().includes(q) ||
        String(l.estArr).includes(q)
      ) {
        results.push({
          id: l.id,
          type: 'Lead',
          title: l.accountName,
          subtitle: `${l.title} · ${l.stakeholder.name}`,
          meta: `${formatCurrency(l.estArr, false)} ARR`,
          route: 'leads',
          entityId: l.id,
        });
      }
    });

    opportunities.forEach((o) => {
      if (
        o.code.toLowerCase().includes(q) ||
        o.title.toLowerCase().includes(q) ||
        o.accountName.toLowerCase().includes(q) ||
        o.quotes.some((qt) => qt.quoteNumber.toLowerCase().includes(q))
      ) {
        results.push({
          id: o.id,
          type: 'Opportunity',
          title: `${o.code} — ${o.title}`,
          subtitle: `${o.accountName} · ${o.stage}`,
          meta: formatCurrency(o.dealValue, false),
          route: 'opportunities',
          entityId: o.id,
        });
      }
    });

    invoices.forEach((inv) => {
      if (
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.salesOrderCode.toLowerCase().includes(q) ||
        inv.accountName.toLowerCase().includes(q)
      ) {
        results.push({
          id: inv.id,
          type: 'Invoice',
          title: `${inv.invoiceNumber} (${inv.salesOrderCode})`,
          subtitle: inv.accountName,
          meta: formatCurrency(inv.grossValue),
          route: 'invoices',
          entityId: inv.id,
        });
      }
    });

    return results.slice(0, 7);
  }, [invoices, leads, opportunities, searchQuery]);

  const handleNavClick = (id: NavRoute) => {
    navigateTo(id);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-background text-on-surface">
      {/* Mobile Sidebar Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-inverse-surface/40 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Fixed Sidebar */}
      <aside
        className={`fixed left-0 top-0 bottom-0 w-64 bg-surface-container-low z-50 flex flex-col justify-between shadow-[0_1px_8px_rgba(0,0,0,0.04)] transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col flex-1 min-h-0 overflow-y-auto">
          {/* Brand Header */}
          <div className="h-16 px-space-lg flex items-center justify-between">
            <button
              type="button"
              onClick={() => handleNavClick('dashboard')}
              className="flex items-center gap-space-sm text-left focus-visible:outline-2 focus-visible:outline-primary rounded-lg"
            >
              <div className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center text-on-primary font-display text-[20px] font-bold">
                D
              </div>
              <div className="flex flex-col">
                <span className="font-display text-[18px] leading-[22px] font-bold tracking-tight text-on-surface">
                  DeX Sales
                </span>
                <span className="text-[11px] text-text-muted leading-none font-medium">
                  Revenue Intelligence
                </span>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:bg-surface-container"
              aria-label="Close navigation"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          {/* Operations Nav */}
          <div className="px-space-md pt-space-md">
            <span className="px-space-sm text-[11px] uppercase text-text-muted font-bold tracking-wider block mb-space-xs">
              Operations
            </span>
            <nav className="flex flex-col gap-1">
              {OPERATIONS_NAV.map((item) => {
                const active = route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center gap-space-sm px-space-sm py-2 rounded-lg text-[13px] font-semibold transition-colors whitespace-nowrap text-left ${
                      active
                        ? 'bg-primary-container text-on-primary-container shadow-sm'
                        : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Governance Nav */}
          <div className="px-space-md pt-space-lg">
            <span className="px-space-sm text-[11px] uppercase text-text-muted font-bold tracking-wider block mb-space-xs">
              Governance
            </span>
            <nav className="flex flex-col gap-1">
              {GOVERNANCE_NAV.map((item) => {
                const active = route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center gap-space-sm px-space-sm py-2 rounded-lg text-[13px] font-semibold transition-colors whitespace-nowrap text-left ${
                      active
                        ? 'bg-primary-container text-on-primary-container shadow-sm'
                        : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Bottom Pipeline Stage Card */}
        <div className="p-space-md m-space-sm bg-surface-container rounded-xl flex items-center justify-between shrink-0">
          <div className="flex flex-col">
            <span className="text-[11px] text-text-muted font-semibold">Pipeline Stage</span>
            <span className="text-[13px] text-on-surface font-semibold">Closing Sprint Q3</span>
          </div>
          <div
            className="w-2.5 h-2.5 rounded-full bg-deal-closing"
            title="Active Closing Sprint Q3"
          />
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Top Sticky Header */}
        <header className="sticky top-0 h-16 bg-surface/90 backdrop-blur-xl z-30 flex items-center justify-between px-4 lg:px-space-lg shadow-[0_1px_8px_rgba(0,0,0,0.04)] no-print shrink-0">
          <div className="flex items-center gap-space-md flex-1 max-w-lg">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden w-9 h-9 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container"
              aria-label="Open menu"
            >
              <span className="material-symbols-outlined text-[22px]">menu</span>
            </button>

            {/* Live Global Search */}
            <div ref={searchRef} className="relative w-full flex items-center">
              <span className="material-symbols-outlined absolute left-3 text-text-muted text-[18px] pointer-events-none">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search leads, accounts, invoices, ARR..."
                className="w-full pl-9 pr-8 py-1.5 rounded-lg bg-surface-container-lowest text-on-surface placeholder:text-text-muted text-[12px] focus:outline-none focus:ring-1 focus:ring-primary shadow-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 text-text-muted hover:text-on-surface"
                  aria-label="Clear search"
                >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              )}

              {searchFocused && searchQuery.trim() && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-surface-container-lowest rounded-xl shadow-xl border border-surface-border overflow-hidden z-50">
                  {searchResults.length === 0 ? (
                    <div className="p-4 text-[12px] text-text-muted text-center">
                      No matching leads, opportunities, or invoices for "{searchQuery}".
                    </div>
                  ) : (
                    <div className="divide-y divide-surface-container">
                      {searchResults.map((res) => (
                        <button
                          key={`${res.type}-${res.id}`}
                          type="button"
                          onClick={() => {
                            navigateTo(res.route, res.entityId);
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full px-4 py-2.5 flex items-center justify-between hover:bg-surface-container-low text-left transition-colors"
                        >
                          <div className="min-w-0 pr-3">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary-fixed text-on-primary-fixed">
                                {res.type}
                              </span>
                              <span className="text-[13px] font-semibold text-text-primary truncate">
                                {res.title}
                              </span>
                            </div>
                            <p className="text-[11px] text-text-muted truncate mt-0.5">
                              {res.subtitle}
                            </p>
                          </div>
                          <span className="text-[12px] font-mono font-semibold text-primary shrink-0 tabular-nums">
                            {res.meta}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-space-sm lg:gap-space-md shrink-0">
            {/* Notifications */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors relative"
                aria-label="Notifications"
              >
                <span className="material-symbols-outlined text-[20px]">notifications</span>
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-error" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-surface-container-lowest rounded-xl shadow-xl border border-surface-border overflow-hidden z-50">
                  <div className="px-4 py-3 bg-surface-container-low flex items-center justify-between">
                    <span className="text-[13px] font-bold text-text-primary">
                      Revenue Signals ({unreadCount})
                    </span>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-[11px] font-semibold text-primary hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="divide-y divide-surface-container max-h-80 overflow-y-auto">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          navigateTo(n.route, n.entityId);
                          setNotifOpen(false);
                        }}
                        className={`w-full px-4 py-3 text-left hover:bg-surface-container-low transition-colors ${
                          n.unread ? 'bg-primary-fixed/20' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12px] font-bold text-text-primary">
                            {n.title}
                          </span>
                          <span className="text-[10px] text-text-muted shrink-0">
                            {n.timestamp}
                          </span>
                        </div>
                        <p className="text-[11px] text-text-muted mt-0.5 leading-snug">
                          {n.detail}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Help */}
            <button
              type="button"
              onClick={onOpenHelp}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors"
              aria-label="BRD-001 Compliance Help"
              title="BRD-001 & BR-PY-03 Governance Guide"
            >
              <span className="material-symbols-outlined text-[20px]">help</span>
            </button>

            <div className="h-6 w-px bg-surface-container-highest" />

            {/* Profile & Role Switcher */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-space-sm pl-space-xs pr-1.5 py-1 rounded-lg hover:bg-surface-container transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-on-primary text-[18px]">
                    person
                  </span>
                </div>
                <div className="hidden sm:flex flex-col text-left">
                  <span className="text-[13px] font-semibold text-on-surface leading-tight">
                    Alex Morgan
                  </span>
                  <span className="text-[11px] text-text-muted leading-tight font-medium">
                    {userRole}
                  </span>
                </div>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-surface-container-lowest rounded-xl shadow-xl border border-surface-border p-3 z-50">
                  <div className="px-2 py-1.5 mb-2 border-b border-surface-container">
                    <div className="text-[13px] font-bold text-text-primary">Alex Morgan</div>
                    <div className="text-[11px] text-text-muted">
                      Active Privilege: <strong className="text-primary">{userRole}</strong>
                    </div>
                  </div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-text-muted px-2 mb-1">
                    Switch Access Role
                  </div>
                  {(['Manager', 'Account Executive'] as const).map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => {
                        setUserRole(role);
                        setProfileOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-[12px] font-medium transition-colors ${
                        userRole === role
                          ? 'bg-primary-fixed text-on-primary-fixed font-semibold'
                          : 'text-text-primary hover:bg-surface-container-low'
                      }`}
                    >
                      <span>{role}</span>
                      {userRole === role && (
                        <span className="material-symbols-outlined text-[16px]">check</span>
                      )}
                    </button>
                  ))}
                  <div className="border-t border-surface-container mt-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        resetDemoData();
                        setProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[12px] text-text-muted hover:text-error hover:bg-error-container/30 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px]">restart_alt</span>
                      <span>Reset Demo Workspace</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full bg-background px-4 lg:px-space-lg pt-space-lg pb-space-xl">
          {children}
        </main>
      </div>

      {/* Global Interactive Toast Stack */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-md pointer-events-none no-print">
        {toasts.map((toast) => {
          const icon =
            toast.tone === 'success'
              ? 'check_circle'
              : toast.tone === 'warning'
              ? 'warning'
              : toast.tone === 'error'
              ? 'error'
              : 'info';
          const iconColor =
            toast.tone === 'success'
              ? 'text-emerald-400'
              : toast.tone === 'warning'
              ? 'text-deal-closing'
              : toast.tone === 'error'
              ? 'text-red-400'
              : 'text-tertiary-fixed-dim';
          return (
            <div
              key={toast.id}
              className="pointer-events-auto bg-inverse-surface text-inverse-on-surface px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 transition-all"
            >
              <span className={`material-symbols-outlined text-[20px] ${iconColor}`}>{icon}</span>
              <span className="text-[13px] font-medium flex-1">{toast.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-inverse-on-surface/60 hover:text-inverse-on-surface"
                aria-label="Dismiss notification"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

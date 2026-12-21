import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Bell,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Headphones,
  KeyRound,
  Loader2,
  Mail,
  RefreshCw,
  RotateCcw,
  Save,
  Send,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminTopBar } from '@/components/admin/AdminTopBar';
import { ADMIN_NAV_ITEMS, type AdminTab } from '@/components/admin/types';
import { useAuth } from '@/context/AuthContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { useToast } from '@/context/ToastContext';
import { apiFetch } from '@/lib/api';
import {
  fetchAdminTopBarMetaCached,
  getCachedAdminTopBarMeta,
  type CachedTopBarMeta,
} from '@/lib/adminCache';
import { siteConfig } from '@/lib/config';
import { usePageMeta } from '@/lib/usePageMeta';

type SettingsSectionKey =
  | 'store_profile'
  | 'contact_support'
  | 'orders_payments'
  | 'shipping_delivery'
  | 'notifications'
  | 'seo_storefront'
  | 'admin_security';

interface AllSettingsData {
  store_profile: {
    storeName: string;
    companyName: string;
    publicSiteUrl: string;
    businessEmail: string;
    supportPhone: string;
    whatsappNumber: string;
    addressLine1: string;
    city: string;
    state: string;
    postalCode: string;
    currency: 'INR';
    timezone: string;
    gstDisplayMode: 'inclusive' | 'exclusive' | 'hide';
  };
  contact_support: {
    supportEmail: string;
    supportPhone: string;
    secondaryPhones: string;
    whatsappNumber: string;
    supportHours: string;
    enquiryDestinationEmail: string;
    showContactPhoneOnHeader: boolean;
    showWhatsAppCta: boolean;
    showGuidanceCta: boolean;
  };
  orders_payments: {
    codEnabled: boolean;
    razorpayEnabled: boolean;
    b2bInvoiceEnabled: boolean;
    autoConfirmPaidOrders: boolean;
    requirePriceForOnlinePayment: boolean;
    orderPrefix: string;
    codInstructions: string;
  };
  shipping_delivery: {
    serviceRegions: string;
    dispatchCity: string;
    deliveryInfoNotice: string;
    shippingPolicySummary: string;
    allowOfficeDeliveryTiming: boolean;
  };
  notifications: {
    adminOrderAlertsEnabled: boolean;
    adminEnquiryAlertsEnabled: boolean;
    lowStockAlertsEnabled: boolean;
    adminAlertEmail: string;
    customerOrderStatusUpdatesEnabled: boolean;
    smtpEnabled: boolean;
    smtpHost: string;
    smtpPort: number;
    smtpSecure: boolean;
    smtpUser: string;
    smtpFromName: string;
    smtpFromEmail: string;
  };
  seo_storefront: {
    siteTitle: string;
    defaultMetaDescription: string;
    socialShareImageUrl: string;
    logoUrl: string;
    canonicalBaseUrl: string;
    enableSitemap: boolean;
    enableLlmsTxt: boolean;
  };
  admin_security: {
    sessionRememberDays: number;
    allowNewCustomerSignups: boolean;
    minPasswordLength: number;
  };
}

interface SectionAuditMeta {
  updatedAt: string | null;
  updatedByName: string | null;
  updatedByEmail: string | null;
}

interface RuntimeIntegrationStatus {
  razorpay: {
    configured: boolean;
    mode: 'test' | 'live' | 'unconfigured';
    maskedKeyId: string | null;
    source?: 'database' | 'environment' | 'none';
  };
  sessionSecurity: {
    usingCustomSecret: boolean;
    nodeEnv: string;
    cookieFlags: string;
  };
  outboundChannels: {
    emailSmtpConfigured: boolean;
    smtpSource?: 'database' | 'env' | 'unconfigured';
    hasSavedSmtpPassword?: boolean;
    whatsappApiConfigured: boolean;
    inAppAdminNotifications: boolean;
  };
}

interface RecentSettingsChange {
  id: number;
  section: string;
  changedByName: string | null;
  changedByEmail: string | null;
  createdAt: string;
}

const SECTION_TABS: Array<{
  id: SettingsSectionKey;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'store_profile', label: 'Store Profile', shortLabel: 'Store Profile', icon: Building2 },
  { id: 'contact_support', label: 'Contact & Support', shortLabel: 'Contact', icon: Headphones },
  { id: 'orders_payments', label: 'Orders & Payments', shortLabel: 'Payments', icon: CreditCard },
  { id: 'shipping_delivery', label: 'Shipping & Delivery', shortLabel: 'Shipping', icon: Truck },
  { id: 'notifications', label: 'Notifications', shortLabel: 'Notifications', icon: Bell },
  { id: 'seo_storefront', label: 'SEO & Storefront', shortLabel: 'SEO', icon: Globe },
  { id: 'admin_security', label: 'Admin & Security', shortLabel: 'Security', icon: ShieldCheck },
];

const VALID_SECTION_SET = new Set<SettingsSectionKey>(SECTION_TABS.map((t) => t.id));

function formatSectionTitle(key: string): string {
  return SECTION_TABS.find((t) => t.id === key)?.label || key.replace(/_/g, ' ');
}

export function AdminSettingsPage() {
  usePageMeta(
    'Settings — Admin',
    'Configure Auro Water store profile, contact, payments, shipping, notifications, SEO, and security settings.',
    '/admin/settings',
    { noIndex: true }
  );

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAdmin, loading: authLoading, signOut } = useAuth();
  const { categories: catalogueCategories, brands: catalogueBrands } = useCatalogue();
  const { showToast } = useToast();

  const tabParam = searchParams.get('tab') as SettingsSectionKey | null;
  const [activeTab, setActiveTab] = useState<SettingsSectionKey>(
    tabParam && VALID_SECTION_SET.has(tabParam) ? tabParam : 'store_profile'
  );
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [topBarMeta, setTopBarMeta] = useState<CachedTopBarMeta>(
    () =>
      getCachedAdminTopBarMeta() || {
        newEnquiriesCount: 0,
        pendingOrdersCount: 0,
        recentEnquiries: [],
        recentOrders: [],
      }
  );

  const [savedSettings, setSavedSettings] = useState<AllSettingsData | null>(null);
  const [draftSettings, setDraftSettings] = useState<AllSettingsData | null>(null);
  const [metadata, setMetadata] = useState<Record<SettingsSectionKey, SectionAuditMeta> | null>(
    null
  );
  const [runtime, setRuntime] = useState<RuntimeIntegrationStatus | null>(null);
  const [recentChanges, setRecentChanges] = useState<RecentSettingsChange[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Razorpay Key ID & Key Secret update & connection test state (write-only secret)
  const [rzpKeyIdInput, setRzpKeyIdInput] = useState('');
  const [rzpKeySecretInput, setRzpKeySecretInput] = useState('');
  const [showRzpSecret, setShowRzpSecret] = useState(false);
  const [rzpSaving, setRzpSaving] = useState(false);
  const [rzpTesting, setRzpTesting] = useState(false);
  const [rzpError, setRzpError] = useState<string | null>(null);
  const [rzpTestResult, setRzpTestResult] = useState<{ ok: boolean; text: string } | null>(null);

  // SMTP write-only password & test email state
  const [smtpPasswordInput, setSmtpPasswordInput] = useState('');
  const [showSmtpPassword, setShowSmtpPassword] = useState(false);
  const [clearSmtpPassword, setClearSmtpPassword] = useState(false);
  const [testEmailTo, setTestEmailTo] = useState('');
  const [testingEmail, setTestingEmail] = useState(false);
  const [testEmailResult, setTestEmailResult] = useState<{ ok: boolean; text: string } | null>(null);

  const isSmtpPasswordDirty = smtpPasswordInput.trim() !== '' || clearSmtpPassword;

  const isCurrentTabDirty = useMemo(() => {
    if (!savedSettings || !draftSettings) return false;
    const sectionChanged =
      JSON.stringify(savedSettings[activeTab]) !== JSON.stringify(draftSettings[activeTab]);
    if (activeTab === 'notifications') {
      return sectionChanged || isSmtpPasswordDirty;
    }
    return sectionChanged;
  }, [savedSettings, draftSettings, activeTab, isSmtpPasswordDirty]);

  const isAnyDirty = useMemo(() => {
    if (!savedSettings || !draftSettings) return false;
    return JSON.stringify(savedSettings) !== JSON.stringify(draftSettings) || isSmtpPasswordDirty;
  }, [savedSettings, draftSettings, isSmtpPasswordDirty]);

  useEffect(() => {
    if (!isAnyDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isAnyDirty]);

  const confirmLeaveIfDirty = useCallback(() => {
    if (!isAnyDirty) return true;
    return window.confirm('You have unsaved settings changes. Leave without saving?');
  }, [isAnyDirty]);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    setSaveFeedback(null);
    try {
      const [res, topMeta] = await Promise.all([
        apiFetch('/api/admin/settings', { cache: 'no-store' }),
        fetchAdminTopBarMetaCached(),
      ]);
      if (topMeta) setTopBarMeta(topMeta);

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.settings) {
        setLoadError(data?.error || 'Could not load settings from the database.');
        return;
      }

      // Hydrate empty store_profile / contact_support values from active frontend env only as non-destructive hints if not yet saved
      const loaded = data.settings as AllSettingsData;
      const hydrated: AllSettingsData = {
        ...loaded,
        store_profile: {
          ...loaded.store_profile,
          publicSiteUrl: loaded.store_profile.publicSiteUrl || siteConfig.siteUrl || '',
          businessEmail: loaded.store_profile.businessEmail || siteConfig.contactEmail || '',
          supportPhone: loaded.store_profile.supportPhone || siteConfig.contactPhone || '',
          whatsappNumber: loaded.store_profile.whatsappNumber || siteConfig.whatsappNumber || '',
          companyName: loaded.store_profile.companyName || siteConfig.companyName || '',
        },
        contact_support: {
          ...loaded.contact_support,
          supportEmail: loaded.contact_support.supportEmail || siteConfig.contactEmail || '',
          supportPhone: loaded.contact_support.supportPhone || siteConfig.contactPhone || '',
          whatsappNumber: loaded.contact_support.whatsappNumber || siteConfig.whatsappNumber || '',
        },
      };

      setSavedSettings(hydrated);
      setDraftSettings(hydrated);
      setMetadata(data.metadata || null);
      setRuntime(data.runtime || null);
      setRecentChanges(Array.isArray(data.recentChanges) ? data.recentChanges : []);
      setRzpError(null);
    } catch {
      setLoadError('Network error while loading admin settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  async function handleSaveRazorpayKeys(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (rzpSaving) return;

    const keyId = rzpKeyIdInput.trim();
    const keySecret = rzpKeySecretInput.trim();

    if (!/^rzp_(test|live)_[A-Za-z0-9]{6,}$/.test(keyId)) {
      setRzpError('Enter a valid Razorpay Key ID starting with rzp_test_ or rzp_live_.');
      return;
    }
    if (!keySecret && runtime?.razorpay.source !== 'database') {
      setRzpError('Please enter your Razorpay Key Secret.');
      return;
    }

    setRzpSaving(true);
    setRzpError(null);
    setRzpTestResult(null);
    try {
      const res = await apiFetch('/api/admin/settings/razorpay', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keyId,
          ...(keySecret ? { keySecret } : {}),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setRzpError(data?.error || 'Could not update Razorpay credentials.');
        return;
      }
      if (data?.runtime) {
        setRuntime(data.runtime);
      }
      setRzpKeyIdInput('');
      setRzpKeySecretInput('');
      setShowRzpSecret(false);
      showToast({
        tone: 'success',
        title: 'Razorpay credentials updated',
        description: data?.runtime?.razorpay?.maskedKeyId
          ? `Active Key ID: ${data.runtime.razorpay.maskedKeyId}`
          : undefined,
      });
      void loadSettings();
    } catch {
      setRzpError('Network error while updating Razorpay credentials.');
    } finally {
      setRzpSaving(false);
    }
  }

  async function handleClearRazorpayKeys() {
    if (rzpSaving) return;
    if (
      !window.confirm(
        'Clear custom Razorpay credentials saved in Settings and revert to server environment variables?'
      )
    ) {
      return;
    }
    setRzpSaving(true);
    setRzpError(null);
    setRzpTestResult(null);
    try {
      const res = await apiFetch('/api/admin/settings/razorpay', {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setRzpError(data?.error || 'Could not clear custom Razorpay credentials.');
        return;
      }
      if (data?.runtime) {
        setRuntime(data.runtime);
      }
      setRzpKeyIdInput('');
      setRzpKeySecretInput('');
      showToast({
        tone: 'info',
        title: 'Reverted to server environment keys',
      });
      void loadSettings();
    } catch {
      setRzpError('Network error while clearing Razorpay credentials.');
    } finally {
      setRzpSaving(false);
    }
  }

  async function handleTestRazorpayConnection() {
    if (rzpTesting || rzpSaving) return;
    setRzpTesting(true);
    setRzpError(null);
    setRzpTestResult(null);
    try {
      const res = await apiFetch('/api/admin/settings/razorpay/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keyId: rzpKeyIdInput.trim() || undefined,
          keySecret: rzpKeySecretInput.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        const msg = data?.error || 'Razorpay connection test failed.';
        setRzpTestResult({ ok: false, text: msg });
        showToast({
          tone: 'error',
          title: 'Razorpay connection failed',
          description: msg,
        });
        return;
      }
      const msg = data.message || 'Razorpay connection passed!';
      setRzpTestResult({ ok: true, text: msg });
      showToast({
        tone: 'success',
        title: 'Razorpay connection passed',
        description: msg,
      });
    } catch {
      const msg = 'Network error while testing Razorpay connection.';
      setRzpTestResult({ ok: false, text: msg });
      showToast({ tone: 'error', title: 'Razorpay connection failed', description: msg });
    } finally {
      setRzpTesting(false);
    }
  }

  useEffect(() => {
    if (!authLoading && isAdmin) {
      void loadSettings();
    } else if (!authLoading && !isAdmin) {
      setLoading(false);
    }
  }, [authLoading, isAdmin, loadSettings]);

  function handleSelectSectionTab(nextTab: SettingsSectionKey) {
    if (nextTab === activeTab) return;
    if (
      isCurrentTabDirty &&
      !window.confirm('You have unsaved changes in this section. Switch tabs anyway?')
    ) {
      return;
    }
    setActiveTab(nextTab);
    setFieldErrors({});
    setSaveFeedback(null);
    setSearchParams({ tab: nextTab }, { replace: true });
  }

  function handleDiscard() {
    if (!savedSettings || !draftSettings) return;
    setDraftSettings({
      ...draftSettings,
      [activeTab]: { ...savedSettings[activeTab] },
    });
    if (activeTab === 'notifications') {
      setSmtpPasswordInput('');
      setShowSmtpPassword(false);
      setClearSmtpPassword(false);
      setTestEmailResult(null);
    }
    setFieldErrors({});
    setSaveFeedback(null);
  }

  async function handleSaveSection(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!draftSettings) return;

    setSaving(true);
    setSaveFeedback(null);
    setFieldErrors({});

    try {
      const payload =
        activeTab === 'notifications'
          ? {
              ...draftSettings.notifications,
              ...(smtpPasswordInput.trim() ? { smtpPassword: smtpPasswordInput.trim() } : {}),
              ...(clearSmtpPassword ? { clearSmtpPassword: true } : {}),
            }
          : draftSettings[activeTab];

      const res = await apiFetch(`/api/admin/settings/${encodeURIComponent(activeTab)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        if (data?.fieldErrors) setFieldErrors(data.fieldErrors);
        const msg = data?.error || 'Could not save settings.';
        setSaveFeedback({ type: 'err', text: msg });
        showToast({ tone: 'error', title: 'Save failed', description: msg });
        return;
      }

      const updatedSection = data.settings;
      setSavedSettings((prev) => (prev ? { ...prev, [activeTab]: updatedSection } : prev));
      setDraftSettings((prev) => (prev ? { ...prev, [activeTab]: updatedSection } : prev));
      if (data.meta) {
        setMetadata((prev) => (prev ? { ...prev, [activeTab]: data.meta } : prev));
      }
      if (data.runtime) {
        setRuntime(data.runtime);
      }
      if (activeTab === 'notifications') {
        setSmtpPasswordInput('');
        setShowSmtpPassword(false);
        setClearSmtpPassword(false);
      }
      setRecentChanges((prev) => [
        {
          id: Date.now(),
          section: activeTab,
          changedByName: user?.fullName || 'Admin',
          changedByEmail: user?.email || null,
          createdAt: new Date().toISOString(),
        },
        ...prev.slice(0, 14),
      ]);

      const okMsg = `${formatSectionTitle(activeTab)} saved.`;
      setSaveFeedback({ type: 'ok', text: okMsg });
      showToast({ tone: 'success', title: 'Settings saved', description: okMsg });
    } catch {
      const msg = 'Network error while saving settings.';
      setSaveFeedback({ type: 'err', text: msg });
      showToast({ tone: 'error', title: 'Network error', description: msg });
    } finally {
      setSaving(false);
    }
  }

  async function handleSendTestEmail() {
    if (testingEmail || saving) return;
    if (isCurrentTabDirty) {
      setTestEmailResult({
        ok: false,
        text: 'Please click Save Changes before sending a test email so the latest SMTP settings are used.',
      });
      return;
    }

    const recipient = (
      testEmailTo.trim() ||
      draftSettings?.notifications.adminAlertEmail.trim() ||
      user?.email ||
      ''
    ).trim();

    if (!recipient) {
      setTestEmailResult({
        ok: false,
        text: 'Enter a recipient email address to send the test email.',
      });
      return;
    }

    setTestingEmail(true);
    setTestEmailResult(null);
    try {
      const res = await apiFetch('/api/admin/settings/test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: recipient }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const msg = data?.error || 'Could not send test email. Verify your SMTP host, port, and credentials.';
        setTestEmailResult({ ok: false, text: msg });
        showToast({ tone: 'error', title: 'Test email failed', description: msg });
        return;
      }
      const msg = `Test email sent to ${data?.recipient || recipient}.`;
      setTestEmailResult({ ok: true, text: msg });
      showToast({ tone: 'success', title: 'Test email sent', description: msg });
    } catch {
      const msg = 'Network error while sending test email.';
      setTestEmailResult({ ok: false, text: msg });
      showToast({ tone: 'error', title: 'Network error', description: msg });
    } finally {
      setTestingEmail(false);
    }
  }

  function updateSectionField<K extends SettingsSectionKey, F extends keyof AllSettingsData[K]>(
    section: K,
    field: F,
    value: AllSettingsData[K][F]
  ) {
    setDraftSettings((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        [section]: {
          ...prev[section],
          [field]: value,
        },
      };
    });
    if (fieldErrors[String(field)]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[String(field)];
        return next;
      });
    }
  }

  function handleSelectAdminTab(tab: AdminTab) {
    if (!confirmLeaveIfDirty()) return;
    const target = ADMIN_NAV_ITEMS.find((item) => item.id === tab);
    navigate(target ? target.path : '/admin');
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <BrandLoader label="Checking admin session..." />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <ShieldAlert className="mx-auto h-10 w-10 text-[#FF4208]" aria-hidden="true" />
          <h1 className="mt-4 font-display text-xl font-bold text-[#0B1F33]">
            Admin access required
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Please sign in with an administrator account to manage settings.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/auth/signin?redirect=/admin/settings"
              className="rounded-xl bg-[#0878D1] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0663AE]"
            >
              Sign In
            </Link>
            <Link
              to="/"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:border-[#0878D1]"
            >
              Back Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeMeta = metadata?.[activeTab];

  return (
    <div className="admin-shell flex min-h-screen bg-[#F5F8FC] text-[#0B1F33]">
      <AdminSidebar
        activeTab="settings"
        onSelectTab={handleSelectAdminTab}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopBar
          activeTab="settings"
          onSelectTab={handleSelectAdminTab}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          globalSearch={globalSearch}
          onGlobalSearchChange={setGlobalSearch}
          onSearchProducts={(q) => {
            if (!confirmLeaveIfDirty()) return;
            navigate(q.trim() ? `/admin/products?q=${encodeURIComponent(q.trim())}` : '/admin/products');
          }}
          categories={catalogueCategories}
          brands={catalogueBrands}
          newEnquiriesCount={topBarMeta.newEnquiriesCount}
          pendingOrdersCount={topBarMeta.pendingOrdersCount}
          recentEnquiries={topBarMeta.recentEnquiries}
          recentOrders={topBarMeta.recentOrders}
          user={{ fullName: user.fullName, email: user.email }}
          onSignOut={() => {
            if (!confirmLeaveIfDirty()) return;
            void signOut().then(() => navigate('/'));
          }}
        />

        <main
          id="admin-main-content"
          className="mx-auto w-full max-w-[1360px] flex-1 px-4 pt-6 pb-24 sm:px-6 sm:pb-12 lg:px-8"
        >
          {/* Page Header — no unrelated "+ Add Product" button */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="flex items-center gap-2 font-display text-2xl font-bold tracking-tight text-[#0B1F33] sm:text-3xl">
                  <Settings className="h-6 w-6 text-[#0878D1]" aria-hidden="true" />
                  <span>Settings</span>
                </h1>
                {isCurrentTabDirty && (
                  <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                    Unsaved changes
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Manage persistent Auro Water store profile, contact, payment, shipping, notification, SEO, and security preferences.
              </p>
            </div>

            {draftSettings && (
              <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={!isCurrentTabDirty || saving}
                  onClick={handleDiscard}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0B1F33] shadow-xs transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50 sm:text-sm"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Discard</span>
                </button>
                <button
                  type="button"
                  disabled={!isCurrentTabDirty || saving}
                  onClick={() => void handleSaveSection()}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#0878D1] px-5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0663AE] disabled:opacity-50 sm:text-sm"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 shadow-xs">
              <BrandLoader label="Loading settings..." />
            </div>
          ) : loadError || !draftSettings ? (
            <div
              role="alert"
              className="mt-6 rounded-2xl border border-orange-200 bg-white p-8 text-center shadow-xs"
            >
              <AlertCircle className="mx-auto h-10 w-10 text-[#FF4208]" aria-hidden="true" />
              <h2 className="mt-3 font-display text-lg font-bold text-[#0B1F33]">
                Unable to load settings
              </h2>
              <p className="mt-1 text-sm text-slate-600">{loadError}</p>
              <button
                type="button"
                onClick={() => void loadSettings()}
                className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#0878D1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0663AE]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSaveSection} noValidate className="mt-5 space-y-5">
              {/* Section Tabs */}
              <div
                role="tablist"
                aria-label="Settings sections"
                className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto border-b border-slate-200/90 px-4 pb-3 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
              >
                {SECTION_TABS.map((t) => {
                  const Icon = t.icon;
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleSelectSectionTab(t.id)}
                      className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] sm:text-sm ${
                        active
                          ? 'bg-[#0878D1] text-white shadow-xs'
                          : 'border border-slate-200 bg-white text-slate-700 hover:border-[#0878D1]/40 hover:text-[#0878D1]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Save Feedback Banner */}
              {saveFeedback && (
                <div
                  role={saveFeedback.type === 'err' ? 'alert' : 'status'}
                  className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
                    saveFeedback.type === 'ok'
                      ? 'border-[#059669]/30 bg-[#ECFDF5] text-[#047857]'
                      : 'border-[#FF4208]/30 bg-orange-50 text-[#C93000]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {saveFeedback.type === 'ok' ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    <span className="font-medium">{saveFeedback.text}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSaveFeedback(null)}
                    className="text-xs font-semibold underline"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* Last Updated Audit Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  {activeMeta?.updatedAt ? (
                    <>
                      Last saved on{' '}
                      <strong className="text-slate-700">
                        {new Date(activeMeta.updatedAt).toLocaleString('en-IN')}
                      </strong>
                      {activeMeta.updatedByName && (
                        <>
                          {' '}by <strong className="text-slate-700">{activeMeta.updatedByName}</strong>
                        </>
                      )}
                    </>
                  ) : (
                    'Using initial defaults — not yet saved to database.'
                  )}
                </span>
              </div>

              {/* 1. STORE PROFILE */}
              {activeTab === 'store_profile' && (
                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-7">
                  <h2 className="font-display text-base font-bold text-[#0B1F33]">
                    Store Profile &amp; Localization
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Core business identity, address, currency (₹), time zone, and GST price display preference.
                  </p>

                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="sp-store-name" className="block text-xs font-bold text-[#0B1F33]">
                        Store Name <span className="text-[#FF4208]">*</span>
                      </label>
                      <input
                        id="sp-store-name"
                        type="text"
                        required
                        value={draftSettings.store_profile.storeName}
                        onChange={(e) => updateSectionField('store_profile', 'storeName', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                      />
                      {fieldErrors.storeName && (
                        <p role="alert" className="mt-1 text-xs text-[#C93000]">{fieldErrors.storeName}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="sp-company" className="block text-xs font-bold text-[#0B1F33]">
                        Company / Legal Name
                      </label>
                      <input
                        id="sp-company"
                        type="text"
                        value={draftSettings.store_profile.companyName}
                        onChange={(e) => updateSectionField('store_profile', 'companyName', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                      />
                    </div>

                    <div>
                      <label htmlFor="sp-site-url" className="block text-xs font-bold text-[#0B1F33]">
                        Public Website URL
                      </label>
                      <input
                        id="sp-site-url"
                        type="url"
                        value={draftSettings.store_profile.publicSiteUrl}
                        onChange={(e) => updateSectionField('store_profile', 'publicSiteUrl', e.target.value)}
                        placeholder="https://..."
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                      />
                      {fieldErrors.publicSiteUrl && (
                        <p role="alert" className="mt-1 text-xs text-[#C93000]">{fieldErrors.publicSiteUrl}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="sp-email" className="block text-xs font-bold text-[#0B1F33]">
                        Business Email
                      </label>
                      <input
                        id="sp-email"
                        type="email"
                        value={draftSettings.store_profile.businessEmail}
                        onChange={(e) => updateSectionField('store_profile', 'businessEmail', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                      />
                      {fieldErrors.businessEmail && (
                        <p role="alert" className="mt-1 text-xs text-[#C93000]">{fieldErrors.businessEmail}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="sp-phone" className="block text-xs font-bold text-[#0B1F33]">
                        Support Phone
                      </label>
                      <input
                        id="sp-phone"
                        type="tel"
                        value={draftSettings.store_profile.supportPhone}
                        onChange={(e) => updateSectionField('store_profile', 'supportPhone', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                      />
                    </div>

                    <div>
                      <label htmlFor="sp-wa" className="block text-xs font-bold text-[#0B1F33]">
                        WhatsApp Number
                      </label>
                      <input
                        id="sp-wa"
                        type="tel"
                        value={draftSettings.store_profile.whatsappNumber}
                        onChange={(e) => updateSectionField('store_profile', 'whatsappNumber', e.target.value)}
                        placeholder="Include country code (e.g. 91...)"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="sp-address" className="block text-xs font-bold text-[#0B1F33]">
                        Business Address
                      </label>
                      <input
                        id="sp-address"
                        type="text"
                        value={draftSettings.store_profile.addressLine1}
                        onChange={(e) => updateSectionField('store_profile', 'addressLine1', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                      />
                    </div>

                    <div>
                      <label htmlFor="sp-city" className="block text-xs font-bold text-[#0B1F33]">
                        City
                      </label>
                      <input
                        id="sp-city"
                        type="text"
                        value={draftSettings.store_profile.city}
                        onChange={(e) => updateSectionField('store_profile', 'city', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="sp-state" className="block text-xs font-bold text-[#0B1F33]">
                          State
                        </label>
                        <input
                          id="sp-state"
                          type="text"
                          value={draftSettings.store_profile.state}
                          onChange={(e) => updateSectionField('store_profile', 'state', e.target.value)}
                          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                        />
                      </div>
                      <div>
                        <label htmlFor="sp-pin" className="block text-xs font-bold text-[#0B1F33]">
                          Postal Code
                        </label>
                        <input
                          id="sp-pin"
                          type="text"
                          value={draftSettings.store_profile.postalCode}
                          onChange={(e) => updateSectionField('store_profile', 'postalCode', e.target.value)}
                          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="sp-currency" className="block text-xs font-bold text-[#0B1F33]">
                        Store Currency
                      </label>
                      <select
                        id="sp-currency"
                        value={draftSettings.store_profile.currency}
                        onChange={(e) =>
                          updateSectionField('store_profile', 'currency', e.target.value as 'INR')
                        }
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                      >
                        <option value="INR">Indian Rupee (₹)</option>
                      </select>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="sp-tz" className="block text-xs font-bold text-[#0B1F33]">
                          Time Zone
                        </label>
                        <select
                          id="sp-tz"
                          value={draftSettings.store_profile.timezone}
                          onChange={(e) => updateSectionField('store_profile', 'timezone', e.target.value)}
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                        >
                          <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                          <option value="UTC">UTC</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="sp-gst" className="block text-xs font-bold text-[#0B1F33]">
                          GST Price Display
                        </label>
                        <select
                          id="sp-gst"
                          value={draftSettings.store_profile.gstDisplayMode}
                          onChange={(e) =>
                            updateSectionField(
                              'store_profile',
                              'gstDisplayMode',
                              e.target.value as AllSettingsData['store_profile']['gstDisplayMode']
                            )
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                        >
                          <option value="inclusive">Show "(Incl. GST)"</option>
                          <option value="exclusive">Show "(Excl. GST)"</option>
                          <option value="hide">Hide GST label</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* 2. CONTACT & SUPPORT */}
              {activeTab === 'contact_support' && (
                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-7">
                  <h2 className="font-display text-base font-bold text-[#0B1F33]">
                    Customer Support &amp; Enquiry Channels
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Configure customer support numbers, operating hours, enquiry destination, and storefront contact CTAs.
                  </p>

                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="cs-email" className="block text-xs font-bold text-[#0B1F33]">
                        Customer Support Email
                      </label>
                      <input
                        id="cs-email"
                        type="email"
                        value={draftSettings.contact_support.supportEmail}
                        onChange={(e) => updateSectionField('contact_support', 'supportEmail', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="cs-phone" className="block text-xs font-bold text-[#0B1F33]">
                        Primary Support Phone
                      </label>
                      <input
                        id="cs-phone"
                        type="tel"
                        value={draftSettings.contact_support.supportPhone}
                        onChange={(e) => updateSectionField('contact_support', 'supportPhone', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="cs-secondary" className="block text-xs font-bold text-[#0B1F33]">
                        Additional Support Phones (comma-separated)
                      </label>
                      <input
                        id="cs-secondary"
                        type="text"
                        value={draftSettings.contact_support.secondaryPhones}
                        onChange={(e) => updateSectionField('contact_support', 'secondaryPhones', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="cs-wa" className="block text-xs font-bold text-[#0B1F33]">
                        Support WhatsApp Number
                      </label>
                      <input
                        id="cs-wa"
                        type="tel"
                        value={draftSettings.contact_support.whatsappNumber}
                        onChange={(e) => updateSectionField('contact_support', 'whatsappNumber', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="cs-hours" className="block text-xs font-bold text-[#0B1F33]">
                        Support Availability / Hours
                      </label>
                      <input
                        id="cs-hours"
                        type="text"
                        value={draftSettings.contact_support.supportHours}
                        onChange={(e) => updateSectionField('contact_support', 'supportHours', e.target.value)}
                        placeholder="e.g. Mon–Sat, 9:30 AM – 6:30 PM IST"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="cs-enq-email" className="block text-xs font-bold text-[#0B1F33]">
                        Enquiry Destination Email
                      </label>
                      <input
                        id="cs-enq-email"
                        type="email"
                        value={draftSettings.contact_support.enquiryDestinationEmail}
                        onChange={(e) =>
                          updateSectionField('contact_support', 'enquiryDestinationEmail', e.target.value)
                        }
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-6 border-t border-slate-100 pt-5">
                    <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#0B1F33]">
                      <input
                        type="checkbox"
                        checked={draftSettings.contact_support.showContactPhoneOnHeader}
                        onChange={(e) =>
                          updateSectionField('contact_support', 'showContactPhoneOnHeader', e.target.checked)
                        }
                        className="h-4 w-4 rounded border-slate-300 text-[#0878D1]"
                      />
                      <span>Show contact phone link</span>
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#0B1F33]">
                      <input
                        type="checkbox"
                        checked={draftSettings.contact_support.showWhatsAppCta}
                        onChange={(e) =>
                          updateSectionField('contact_support', 'showWhatsAppCta', e.target.checked)
                        }
                        className="h-4 w-4 rounded border-slate-300 text-[#0878D1]"
                      />
                      <span>Show WhatsApp CTA when number is set</span>
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#0B1F33]">
                      <input
                        type="checkbox"
                        checked={draftSettings.contact_support.showGuidanceCta}
                        onChange={(e) =>
                          updateSectionField('contact_support', 'showGuidanceCta', e.target.checked)
                        }
                        className="h-4 w-4 rounded border-slate-300 text-[#0878D1]"
                      />
                      <span>Show "Get Product Guidance" CTA</span>
                    </label>
                  </div>
                </section>
              )}

              {/* 3. ORDERS & PAYMENTS */}
              {activeTab === 'orders_payments' && (
                <div className="space-y-5">
                  {/* Live Provider Status & Razorpay Credentials Panel */}
                  <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="font-display text-base font-bold text-[#0B1F33]">
                          Razorpay Credentials &amp; Provider Status
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Key Secrets are encrypted server-side at rest in PostgreSQL and never sent back to the browser.
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                          runtime?.razorpay.configured
                            ? 'bg-[#ECFDF5] text-[#047857]'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${
                            runtime?.razorpay.configured ? 'bg-[#059669]' : 'bg-amber-500'
                          }`}
                        />
                        {runtime?.razorpay.configured
                          ? `Razorpay Configured (${runtime.razorpay.mode.toUpperCase()})`
                          : 'Razorpay Not Configured'}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                      {runtime?.razorpay.maskedKeyId ? (
                        <span>
                          Active Key ID:{' '}
                          <span className="rounded bg-slate-100 px-2 py-0.5 font-mono font-semibold text-[#0B1F33]">
                            {runtime.razorpay.maskedKeyId}
                          </span>
                        </span>
                      ) : (
                        <span>No active Razorpay Key ID configured.</span>
                      )}

                      {runtime?.razorpay.source === 'database' && (
                        <span className="rounded-full bg-[#EBF5FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#0878D1]">
                          Saved in Settings
                        </span>
                      )}
                      {runtime?.razorpay.source === 'environment' && (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                          Server Environment (.env)
                        </span>
                      )}
                    </div>

                    <form
                      onSubmit={handleSaveRazorpayKeys}
                      className="mt-5 space-y-4 border-t border-slate-100 pt-5"
                    >
                      {rzpError && (
                        <div
                          role="alert"
                          className="flex items-start gap-2 rounded-xl border border-[#FF4208]/30 bg-orange-50 px-3.5 py-2.5 text-xs font-medium text-[#9A2500]"
                        >
                          <AlertCircle
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4208]"
                            aria-hidden="true"
                          />
                          <span>{rzpError}</span>
                        </div>
                      )}

                      {rzpTestResult && (
                        <div
                          role="status"
                          className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                            rzpTestResult.ok
                              ? 'border-[#059669]/30 bg-[#ECFDF5] text-[#047857]'
                              : 'border-[#FF4208]/30 bg-orange-50 text-[#9A2500]'
                          }`}
                        >
                          {rzpTestResult.ok ? (
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]"
                              aria-hidden="true"
                            />
                          ) : (
                            <AlertCircle
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4208]"
                              aria-hidden="true"
                            />
                          )}
                          <span>{rzpTestResult.text}</span>
                        </div>
                      )}

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="rzp-key-id" className="block text-xs font-bold text-[#0B1F33]">
                            Razorpay Key ID <span className="text-[#FF4208]">*</span>
                          </label>
                          <input
                            id="rzp-key-id"
                            type="text"
                            autoComplete="off"
                            value={rzpKeyIdInput}
                            onChange={(e) => {
                              setRzpKeyIdInput(e.target.value);
                              setRzpError(null);
                            }}
                            placeholder={
                              runtime?.razorpay.maskedKeyId
                                ? `Current: ${runtime.razorpay.maskedKeyId}`
                                : 'rzp_live_... or rzp_test_...'
                            }
                            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-[#0B1F33] placeholder:font-sans placeholder:text-slate-400 focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="rzp-key-secret"
                            className="block text-xs font-bold text-[#0B1F33]"
                          >
                            Razorpay Key Secret{' '}
                            {runtime?.razorpay.source === 'database' ? (
                              <span className="font-normal text-slate-500">(optional if unchanged)</span>
                            ) : (
                              <span className="text-[#FF4208]">*</span>
                            )}
                          </label>
                          <div className="relative mt-1.5">
                            <input
                              id="rzp-key-secret"
                              type={showRzpSecret ? 'text' : 'password'}
                              autoComplete="new-password"
                              value={rzpKeySecretInput}
                              onChange={(e) => {
                                setRzpKeySecretInput(e.target.value);
                                setRzpError(null);
                              }}
                              placeholder={
                                runtime?.razorpay.source === 'database'
                                  ? 'Leave blank to keep existing secret'
                                  : 'Enter Razorpay Key Secret'
                              }
                              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-3.5 pr-10 font-mono text-sm text-[#0B1F33] placeholder:font-sans placeholder:text-slate-400 focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                            />
                            <button
                              type="button"
                              onClick={() => setShowRzpSecret((prev) => !prev)}
                              aria-label={showRzpSecret ? 'Hide Key Secret' : 'Show Key Secret'}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                              {showRzpSecret ? (
                                <EyeOff className="h-4 w-4" aria-hidden="true" />
                              ) : (
                                <Eye className="h-4 w-4" aria-hidden="true" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2.5">
                        <p className="text-[11px] text-slate-500">
                          Switching between <code className="font-mono">rzp_test_</code> and{' '}
                          <code className="font-mono">rzp_live_</code> takes effect immediately for new checkouts.
                        </p>

                        <div className="flex flex-wrap items-center gap-2">
                          {runtime?.razorpay.source === 'database' && (
                            <button
                              type="button"
                              disabled={rzpSaving || rzpTesting}
                              onClick={() => void handleClearRazorpayKeys()}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[#FF4208]/50 hover:text-[#C93000] disabled:opacity-60"
                            >
                              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Revert to Server Env</span>
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={rzpTesting || rzpSaving}
                            onClick={() => void handleTestRazorpayConnection()}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F33] shadow-xs transition-colors hover:border-[#0878D1] hover:text-[#0878D1] disabled:opacity-60"
                          >
                            {rzpTesting ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <ShieldCheck className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                            )}
                            <span>{rzpTesting ? 'Testing Connection...' : 'Test Connection'}</span>
                          </button>

                          <button
                            type="submit"
                            disabled={rzpSaving || rzpTesting}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0878D1] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0663AE] disabled:opacity-60"
                          >
                            {rzpSaving ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>{rzpSaving ? 'Updating Keys...' : 'Update Razorpay Keys'}</span>
                          </button>
                        </div>
                      </div>
                    </form>
                  </section>

                  {/* Checkout & Payment Controls */}
                  <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-7">
                    <h2 className="font-display text-base font-bold text-[#0B1F33]">
                      Accepted Payment Methods &amp; Order Rules
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Changes here are enforced live by the checkout API (`/api/orders` and `/api/orders/payment-config`).
                    </p>

                    <div className="mt-5 space-y-3.5">
                      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3.5 hover:bg-slate-50/70">
                        <input
                          type="checkbox"
                          checked={draftSettings.orders_payments.codEnabled}
                          onChange={(e) =>
                            updateSectionField('orders_payments', 'codEnabled', e.target.checked)
                          }
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0878D1]"
                        />
                        <div>
                          <p className="text-sm font-bold text-[#0B1F33]">Cash on Delivery (COD)</p>
                          <p className="text-xs text-slate-500">
                            Allow customers to place COD orders payable in ₹ at delivery.
                          </p>
                        </div>
                      </label>

                      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3.5 hover:bg-slate-50/70">
                        <input
                          type="checkbox"
                          checked={draftSettings.orders_payments.razorpayEnabled}
                          onChange={(e) =>
                            updateSectionField('orders_payments', 'razorpayEnabled', e.target.checked)
                          }
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0878D1]"
                        />
                        <div>
                          <p className="text-sm font-bold text-[#0B1F33]">Online Payment (Razorpay)</p>
                          <p className="text-xs text-slate-500">
                            Enable Razorpay UPI/Card/NetBanking checkout when server keys are configured.
                          </p>
                        </div>
                      </label>

                      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3.5 hover:bg-slate-50/70">
                        <input
                          type="checkbox"
                          checked={draftSettings.orders_payments.b2bInvoiceEnabled}
                          onChange={(e) =>
                            updateSectionField('orders_payments', 'b2bInvoiceEnabled', e.target.checked)
                          }
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0878D1]"
                        />
                        <div>
                          <p className="text-sm font-bold text-[#0B1F33]">B2B Proforma Invoice</p>
                          <p className="text-xs text-slate-500">
                            Allow commercial / industrial buyers to submit invoice-based orders.
                          </p>
                        </div>
                      </label>
                    </div>

                    <div className="mt-5 grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="op-prefix" className="block text-xs font-bold text-[#0B1F33]">
                          Order Reference Prefix
                        </label>
                        <input
                          id="op-prefix"
                          type="text"
                          value={draftSettings.orders_payments.orderPrefix}
                          onChange={(e) =>
                            updateSectionField('orders_payments', 'orderPrefix', e.target.value.toUpperCase())
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm uppercase text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                        />
                        {fieldErrors.orderPrefix && (
                          <p role="alert" className="mt-1 text-xs text-[#C93000]">{fieldErrors.orderPrefix}</p>
                        )}
                      </div>

                      <div className="flex flex-col justify-center gap-2.5">
                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0B1F33]">
                          <input
                            type="checkbox"
                            checked={draftSettings.orders_payments.autoConfirmPaidOrders}
                            onChange={(e) =>
                              updateSectionField('orders_payments', 'autoConfirmPaidOrders', e.target.checked)
                            }
                            className="h-4 w-4 rounded border-slate-300 text-[#0878D1]"
                          />
                          <span>Auto-confirm orders after verified Razorpay payment</span>
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0B1F33]">
                          <input
                            type="checkbox"
                            checked={draftSettings.orders_payments.requirePriceForOnlinePayment}
                            onChange={(e) =>
                              updateSectionField('orders_payments', 'requirePriceForOnlinePayment', e.target.checked)
                            }
                            className="h-4 w-4 rounded border-slate-300 text-[#0878D1]"
                          />
                          <span>Require verified ₹ prices on all items for online payment</span>
                        </label>
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="op-cod-notes" className="block text-xs font-bold text-[#0B1F33]">
                          COD Checkout Note (optional)
                        </label>
                        <textarea
                          id="op-cod-notes"
                          rows={2}
                          value={draftSettings.orders_payments.codInstructions}
                          onChange={(e) =>
                            updateSectionField('orders_payments', 'codInstructions', e.target.value)
                          }
                          placeholder="Optional note shown to customers selecting Cash on Delivery..."
                          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                        />
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {/* 4. SHIPPING & DELIVERY */}
              {activeTab === 'shipping_delivery' && (
                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-7">
                  <h2 className="font-display text-base font-bold text-[#0B1F33]">
                    Shipping &amp; Delivery Information
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Manage serviceability regions and delivery messaging shown to customers. Shipping fees are confirmed per order and not hardcoded.
                  </p>

                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="sd-regions" className="block text-xs font-bold text-[#0B1F33]">
                        Delivery Regions / Coverage
                      </label>
                      <input
                        id="sd-regions"
                        type="text"
                        value={draftSettings.shipping_delivery.serviceRegions}
                        onChange={(e) =>
                          updateSectionField('shipping_delivery', 'serviceRegions', e.target.value)
                        }
                        placeholder="e.g. Pan-India dispatch"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="sd-city" className="block text-xs font-bold text-[#0B1F33]">
                        Dispatch Origin City
                      </label>
                      <input
                        id="sd-city"
                        type="text"
                        value={draftSettings.shipping_delivery.dispatchCity}
                        onChange={(e) =>
                          updateSectionField('shipping_delivery', 'dispatchCity', e.target.value)
                        }
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="sd-notice" className="block text-xs font-bold text-[#0B1F33]">
                        Customer Delivery Information
                      </label>
                      <textarea
                        id="sd-notice"
                        rows={3}
                        value={draftSettings.shipping_delivery.deliveryInfoNotice}
                        onChange={(e) =>
                          updateSectionField('shipping_delivery', 'deliveryInfoNotice', e.target.value)
                        }
                        placeholder="Informational text about dispatch coordination and courier updates..."
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="sd-policy" className="block text-xs font-bold text-[#0B1F33]">
                        Shipping Policy Summary
                      </label>
                      <textarea
                        id="sd-policy"
                        rows={3}
                        value={draftSettings.shipping_delivery.shippingPolicySummary}
                        onChange={(e) =>
                          updateSectionField('shipping_delivery', 'shippingPolicySummary', e.target.value)
                        }
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#0B1F33]">
                      <input
                        type="checkbox"
                        checked={draftSettings.shipping_delivery.allowOfficeDeliveryTiming}
                        onChange={(e) =>
                          updateSectionField(
                            'shipping_delivery',
                            'allowOfficeDeliveryTiming',
                            e.target.checked
                          )
                        }
                        className="h-4 w-4 rounded border-slate-300 text-[#0878D1]"
                      />
                      <span>Allow customers to specify Office delivery timing on saved addresses</span>
                    </label>
                  </div>
                </section>
              )}

              {/* 5. NOTIFICATIONS */}
              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-7">
                    <h2 className="font-display text-base font-bold text-[#0B1F33]">
                      Admin &amp; Customer Notification Preferences
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Control in-app admin alerts and store preferences for order/enquiry notifications.
                    </p>

                    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs text-slate-600">
                      <p className="font-semibold text-[#0B1F33]">Channel Availability</p>
                      <p className="mt-1">
                        In-app Admin notification bell is <strong>active</strong>. Outbound SMTP email is{' '}
                        {runtime?.outboundChannels.emailSmtpConfigured ? (
                          <strong className="text-emerald-700">
                            configured (
                            {runtime.outboundChannels.smtpSource === 'database'
                              ? 'saved in Admin Settings'
                              : 'server environment'}
                            )
                          </strong>
                        ) : (
                          <strong className="text-amber-700">not configured</strong>
                        )}
                        . WhatsApp Business API delivery is{' '}
                        <strong>
                          {runtime?.outboundChannels.whatsappApiConfigured ? 'active' : 'not configured'}
                        </strong>
                        .
                      </p>
                    </div>

                    <div className="mt-5 space-y-3.5">
                      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3.5">
                        <input
                          type="checkbox"
                          checked={draftSettings.notifications.adminOrderAlertsEnabled}
                          onChange={(e) =>
                            updateSectionField('notifications', 'adminOrderAlertsEnabled', e.target.checked)
                          }
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0878D1]"
                        />
                        <div>
                          <p className="text-sm font-bold text-[#0B1F33]">New Order Admin Alerts</p>
                          <p className="text-xs text-slate-500">
                            Highlight pending orders in the Admin top bar notification bell.
                          </p>
                        </div>
                      </label>

                      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3.5">
                        <input
                          type="checkbox"
                          checked={draftSettings.notifications.adminEnquiryAlertsEnabled}
                          onChange={(e) =>
                            updateSectionField('notifications', 'adminEnquiryAlertsEnabled', e.target.checked)
                          }
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0878D1]"
                        />
                        <div>
                          <p className="text-sm font-bold text-[#0B1F33]">New Enquiry Admin Alerts</p>
                          <p className="text-xs text-slate-500">
                            Highlight newly submitted product enquiries in the Admin top bar and sidebar.
                          </p>
                        </div>
                      </label>

                      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3.5">
                        <input
                          type="checkbox"
                          checked={draftSettings.notifications.lowStockAlertsEnabled}
                          onChange={(e) =>
                            updateSectionField('notifications', 'lowStockAlertsEnabled', e.target.checked)
                          }
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0878D1]"
                        />
                        <div>
                          <p className="text-sm font-bold text-[#0B1F33]">Low-Stock Inventory Badges</p>
                          <p className="text-xs text-slate-500">
                            Surface low-stock and out-of-stock alerts in Inventory Management.
                          </p>
                        </div>
                      </label>

                      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3.5">
                        <input
                          type="checkbox"
                          checked={draftSettings.notifications.customerOrderStatusUpdatesEnabled}
                          onChange={(e) =>
                            updateSectionField(
                              'notifications',
                              'customerOrderStatusUpdatesEnabled',
                              e.target.checked
                            )
                          }
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0878D1]"
                        />
                        <div>
                          <p className="text-sm font-bold text-[#0B1F33]">
                            Customer Order Status Updates (Uses SMTP Email)
                          </p>
                          <p className="text-xs text-slate-500">
                            Send email notifications to customers when order status updates occur.
                          </p>
                        </div>
                      </label>
                    </div>

                    <div className="mt-5 max-w-md">
                      <label htmlFor="nt-email" className="block text-xs font-bold text-[#0B1F33]">
                        Admin Alert Email Address
                      </label>
                      <input
                        id="nt-email"
                        type="email"
                        value={draftSettings.notifications.adminAlertEmail}
                        onChange={(e) =>
                          updateSectionField('notifications', 'adminAlertEmail', e.target.value)
                        }
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                      />
                      {fieldErrors.adminAlertEmail && (
                        <p role="alert" className="mt-1 text-xs text-[#C93000]">{fieldErrors.adminAlertEmail}</p>
                      )}
                    </div>
                  </section>

                  {/* SMTP EMAIL SERVER SETUP */}
                  <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-7">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0878D1]">
                          <Mail className="h-5 w-5" />
                        </div>
                        <div>
                          <h2 className="font-display text-base font-bold text-[#0B1F33]">
                            SMTP Email Setup
                          </h2>
                          <p className="mt-0.5 text-xs text-slate-500">
                            Configure your outgoing mail server (Hostinger, Gmail App Password, Zoho, Amazon SES, or custom SMTP). Passwords are encrypted at rest and never returned to the browser.
                          </p>
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                          runtime?.outboundChannels.emailSmtpConfigured
                            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                            : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            runtime?.outboundChannels.emailSmtpConfigured
                              ? 'bg-emerald-500'
                              : 'bg-slate-400'
                          }`}
                        />
                        {runtime?.outboundChannels.emailSmtpConfigured
                          ? runtime.outboundChannels.smtpSource === 'database'
                            ? 'Configured (Database)'
                            : 'Configured (Server Env)'
                          : 'Not Configured'}
                      </span>
                    </div>

                    <div className="mt-5">
                      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                        <input
                          type="checkbox"
                          checked={draftSettings.notifications.smtpEnabled}
                          onChange={(e) =>
                            updateSectionField('notifications', 'smtpEnabled', e.target.checked)
                          }
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0878D1]"
                        />
                        <div>
                          <p className="text-sm font-bold text-[#0B1F33]">Enable SMTP Email Delivery</p>
                          <p className="text-xs text-slate-500">
                            Activate outgoing emails using the SMTP credentials saved below.
                          </p>
                        </div>
                      </label>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="smtp-host" className="block text-xs font-bold text-[#0B1F33]">
                          SMTP Host {draftSettings.notifications.smtpEnabled && <span className="text-[#C93000]">*</span>}
                        </label>
                        <input
                          id="smtp-host"
                          type="text"
                          placeholder="e.g. smtp.hostinger.com or smtp.gmail.com"
                          value={draftSettings.notifications.smtpHost}
                          onChange={(e) =>
                            updateSectionField('notifications', 'smtpHost', e.target.value)
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                        />
                        {fieldErrors.smtpHost && (
                          <p role="alert" className="mt-1 text-xs text-[#C93000]">{fieldErrors.smtpHost}</p>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="smtp-port" className="block text-xs font-bold text-[#0B1F33]">
                            SMTP Port
                          </label>
                          <input
                            id="smtp-port"
                            type="number"
                            min={1}
                            max={65535}
                            value={draftSettings.notifications.smtpPort}
                            onChange={(e) => {
                              const parsed = Number(e.target.value);
                              updateSectionField(
                                'notifications',
                                'smtpPort',
                                Number.isFinite(parsed) && parsed > 0 ? parsed : 587
                              );
                            }}
                            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                          />
                          {fieldErrors.smtpPort && (
                            <p role="alert" className="mt-1 text-xs text-[#C93000]">{fieldErrors.smtpPort}</p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="smtp-secure" className="block text-xs font-bold text-[#0B1F33]">
                            Encryption
                          </label>
                          <select
                            id="smtp-secure"
                            value={draftSettings.notifications.smtpSecure ? 'ssl' : 'starttls'}
                            onChange={(e) => {
                              const isSsl = e.target.value === 'ssl';
                              updateSectionField('notifications', 'smtpSecure', isSsl);
                              if (isSsl && draftSettings.notifications.smtpPort === 587) {
                                updateSectionField('notifications', 'smtpPort', 465);
                              } else if (!isSsl && draftSettings.notifications.smtpPort === 465) {
                                updateSectionField('notifications', 'smtpPort', 587);
                              }
                            }}
                            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                          >
                            <option value="starttls">STARTTLS (587)</option>
                            <option value="ssl">SSL / TLS (465)</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="smtp-user" className="block text-xs font-bold text-[#0B1F33]">
                          SMTP Username / Email
                        </label>
                        <input
                          id="smtp-user"
                          type="text"
                          autoComplete="off"
                          placeholder="e.g. orders@aurowater.in"
                          value={draftSettings.notifications.smtpUser}
                          onChange={(e) =>
                            updateSectionField('notifications', 'smtpUser', e.target.value)
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                        />
                        {fieldErrors.smtpUser && (
                          <p role="alert" className="mt-1 text-xs text-[#C93000]">{fieldErrors.smtpUser}</p>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <label htmlFor="smtp-pass" className="block text-xs font-bold text-[#0B1F33]">
                            SMTP Password / App Password
                          </label>
                          {runtime?.outboundChannels.hasSavedSmtpPassword && !clearSmtpPassword && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" /> Saved
                            </span>
                          )}
                        </div>
                        <div className="relative mt-1.5">
                          <input
                            id="smtp-pass"
                            type={showSmtpPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            disabled={clearSmtpPassword}
                            placeholder={
                              runtime?.outboundChannels.hasSavedSmtpPassword
                                ? '•••••••••••• (leave blank to keep existing)'
                                : 'Enter SMTP password or app password'
                            }
                            value={smtpPasswordInput}
                            onChange={(e) => {
                              setSmtpPasswordInput(e.target.value);
                              if (clearSmtpPassword) setClearSmtpPassword(false);
                            }}
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-10 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none disabled:bg-slate-100 disabled:text-slate-400"
                          />
                          <button
                            type="button"
                            onClick={() => setShowSmtpPassword((prev) => !prev)}
                            aria-label={showSmtpPassword ? 'Hide SMTP password' : 'Show SMTP password'}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                          >
                            {showSmtpPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                        {runtime?.outboundChannels.hasSavedSmtpPassword && (
                          <label className="mt-1.5 inline-flex cursor-pointer items-center gap-1.5 text-xs text-slate-600">
                            <input
                              type="checkbox"
                              checked={clearSmtpPassword}
                              onChange={(e) => {
                                setClearSmtpPassword(e.target.checked);
                                if (e.target.checked) setSmtpPasswordInput('');
                              }}
                              className="h-3.5 w-3.5 rounded border-slate-300 text-[#C93000]"
                            />
                            Clear saved SMTP password on next save
                          </label>
                        )}
                      </div>

                      <div>
                        <label htmlFor="smtp-from-name" className="block text-xs font-bold text-[#0B1F33]">
                          From Name
                        </label>
                        <input
                          id="smtp-from-name"
                          type="text"
                          placeholder="e.g. Auro Water / Ultra Groups"
                          value={draftSettings.notifications.smtpFromName}
                          onChange={(e) =>
                            updateSectionField('notifications', 'smtpFromName', e.target.value)
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                        />
                        {fieldErrors.smtpFromName && (
                          <p role="alert" className="mt-1 text-xs text-[#C93000]">{fieldErrors.smtpFromName}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="smtp-from-email" className="block text-xs font-bold text-[#0B1F33]">
                          From Email Address
                        </label>
                        <input
                          id="smtp-from-email"
                          type="email"
                          placeholder="e.g. no-reply@aurowater.in"
                          value={draftSettings.notifications.smtpFromEmail}
                          onChange={(e) =>
                            updateSectionField('notifications', 'smtpFromEmail', e.target.value)
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                        />
                        {fieldErrors.smtpFromEmail && (
                          <p role="alert" className="mt-1 text-xs text-[#C93000]">{fieldErrors.smtpFromEmail}</p>
                        )}
                      </div>
                    </div>

                    {/* Send Test Email */}
                    <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                        <div className="flex-1">
                          <label htmlFor="smtp-test-to" className="block text-xs font-bold text-[#0B1F33]">
                            Send Test Email
                          </label>
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            Verify SMTP connectivity and authentication using your saved configuration.
                          </p>
                          <input
                            id="smtp-test-to"
                            type="email"
                            placeholder={
                              draftSettings.notifications.adminAlertEmail ||
                              user?.email ||
                              'recipient@example.com'
                            }
                            value={testEmailTo}
                            onChange={(e) => setTestEmailTo(e.target.value)}
                            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleSendTestEmail}
                          disabled={testingEmail || saving}
                          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#0878D1] bg-white px-4 text-xs font-bold text-[#0878D1] transition-colors hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {testingEmail ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Send className="h-3.5 w-3.5" />
                          )}
                          {testingEmail ? 'Sending...' : 'Send Test Email'}
                        </button>
                      </div>

                      {isCurrentTabDirty && (
                        <p className="mt-2 text-[11px] font-medium text-amber-700">
                          You have unsaved SMTP changes. Click <strong>Save Changes</strong> before testing.
                        </p>
                      )}

                      {testEmailResult && (
                        <div
                          role="status"
                          className={`mt-3 flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
                            testEmailResult.ok
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                              : 'border-red-200 bg-red-50 text-red-700'
                          }`}
                        >
                          {testEmailResult.ok ? (
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          ) : (
                            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600" />
                          )}
                          <span>{testEmailResult.text}</span>
                        </div>
                      )}
                    </div>
                  </section>
                </div>
              )}

              {/* 6. SEO & STOREFRONT */}
              {activeTab === 'seo_storefront' && (
                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-7">
                  <h2 className="font-display text-base font-bold text-[#0B1F33]">
                    SEO &amp; Storefront Presentation
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Default metadata, social sharing image, logo URL, and crawl/AI discovery endpoints.
                  </p>

                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="seo-title" className="block text-xs font-bold text-[#0B1F33]">
                        Default Site Title <span className="text-[#FF4208]">*</span>
                      </label>
                      <input
                        id="seo-title"
                        type="text"
                        required
                        value={draftSettings.seo_storefront.siteTitle}
                        onChange={(e) => updateSectionField('seo_storefront', 'siteTitle', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="seo-canon" className="block text-xs font-bold text-[#0B1F33]">
                        Canonical Base URL
                      </label>
                      <input
                        id="seo-canon"
                        type="url"
                        value={draftSettings.seo_storefront.canonicalBaseUrl}
                        onChange={(e) =>
                          updateSectionField('seo_storefront', 'canonicalBaseUrl', e.target.value)
                        }
                        placeholder="https://..."
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="seo-desc" className="block text-xs font-bold text-[#0B1F33]">
                        Default Meta Description
                      </label>
                      <textarea
                        id="seo-desc"
                        rows={3}
                        value={draftSettings.seo_storefront.defaultMetaDescription}
                        onChange={(e) =>
                          updateSectionField('seo_storefront', 'defaultMetaDescription', e.target.value)
                        }
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="seo-og" className="block text-xs font-bold text-[#0B1F33]">
                        Social Sharing Image URL (OpenGraph)
                      </label>
                      <input
                        id="seo-og"
                        type="text"
                        value={draftSettings.seo_storefront.socialShareImageUrl}
                        onChange={(e) =>
                          updateSectionField('seo_storefront', 'socialShareImageUrl', e.target.value)
                        }
                        placeholder="/images/hero-water.webp"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="seo-logo" className="block text-xs font-bold text-[#0B1F33]">
                        Storefront Logo URL
                      </label>
                      <input
                        id="seo-logo"
                        type="text"
                        value={draftSettings.seo_storefront.logoUrl}
                        onChange={(e) => updateSectionField('seo_storefront', 'logoUrl', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-6 border-t border-slate-100 pt-5">
                    <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#0B1F33]">
                      <input
                        type="checkbox"
                        checked={draftSettings.seo_storefront.enableSitemap}
                        onChange={(e) =>
                          updateSectionField('seo_storefront', 'enableSitemap', e.target.checked)
                        }
                        className="h-4 w-4 rounded border-slate-300 text-[#0878D1]"
                      />
                      <span>Enable XML Sitemap (`/sitemap.xml`)</span>
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#0B1F33]">
                      <input
                        type="checkbox"
                        checked={draftSettings.seo_storefront.enableLlmsTxt}
                        onChange={(e) =>
                          updateSectionField('seo_storefront', 'enableLlmsTxt', e.target.checked)
                        }
                        className="h-4 w-4 rounded border-slate-300 text-[#0878D1]"
                      />
                      <span>Enable AI Discovery (`/llms.txt` &amp; `/llms-full.txt`)</span>
                    </label>
                  </div>
                </section>
              )}

              {/* 7. ADMIN & SECURITY */}
              {activeTab === 'admin_security' && (
                <div className="space-y-5">
                  <div className="grid gap-5 lg:grid-cols-12">
                    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-7 lg:col-span-7">
                      <h2 className="font-display text-base font-bold text-[#0B1F33]">
                        Session &amp; Access Controls
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Manage account registration and session defaults. Secrets and password hashes are never exposed.
                      </p>

                      <div className="mt-5 grid gap-5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="sec-days" className="block text-xs font-bold text-[#0B1F33]">
                            "Remember Me" Session Duration (Days)
                          </label>
                          <input
                            id="sec-days"
                            type="number"
                            min={1}
                            max={90}
                            value={draftSettings.admin_security.sessionRememberDays}
                            onChange={(e) =>
                              updateSectionField(
                                'admin_security',
                                'sessionRememberDays',
                                Math.max(1, Math.min(90, Number(e.target.value) || 30))
                              )
                            }
                            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label htmlFor="sec-minpw" className="block text-xs font-bold text-[#0B1F33]">
                            Minimum Password Length
                          </label>
                          <input
                            id="sec-minpw"
                            type="number"
                            min={8}
                            max={32}
                            value={draftSettings.admin_security.minPasswordLength}
                            onChange={(e) =>
                              updateSectionField(
                                'admin_security',
                                'minPasswordLength',
                                Math.max(8, Math.min(32, Number(e.target.value) || 8))
                              )
                            }
                            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="mt-5 border-t border-slate-100 pt-4">
                        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#0B1F33]">
                          <input
                            type="checkbox"
                            checked={draftSettings.admin_security.allowNewCustomerSignups}
                            onChange={(e) =>
                              updateSectionField(
                                'admin_security',
                                'allowNewCustomerSignups',
                                e.target.checked
                              )
                            }
                            className="h-4 w-4 rounded border-slate-300 text-[#0878D1]"
                          />
                          <span>Allow new customer self-registration on storefront</span>
                        </label>
                      </div>
                    </section>

                    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 lg:col-span-5">
                      <h2 className="font-display text-base font-bold text-[#0B1F33]">
                        Admin Account &amp; Runtime Security
                      </h2>
                      <p className="mt-1 text-xs text-slate-600">
                        Signed in as <strong>{user.fullName}</strong> ({user.email}).
                      </p>

                      <dl className="mt-4 space-y-2.5 text-xs">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                          <dt className="text-slate-500">Environment</dt>
                          <dd className="font-mono font-semibold uppercase text-[#0B1F33]">
                            {runtime?.sessionSecurity.nodeEnv || 'unknown'}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                          <dt className="text-slate-500">Session Signing Secret</dt>
                          <dd>
                            <span
                              className={`rounded-full px-2 py-0.5 font-semibold ${
                                runtime?.sessionSecurity.usingCustomSecret
                                  ? 'bg-[#ECFDF5] text-[#047857]'
                                  : 'bg-amber-50 text-amber-800'
                              }`}
                            >
                              {runtime?.sessionSecurity.usingCustomSecret
                                ? 'Custom Env Secret'
                                : 'Dev Default'}
                            </span>
                          </dd>
                        </div>
                        <div className="flex items-center justify-between">
                          <dt className="text-slate-500">Cookie Policy</dt>
                          <dd className="font-mono text-[11px] font-semibold text-slate-700">
                            {runtime?.sessionSecurity.cookieFlags}
                          </dd>
                        </div>
                      </dl>

                      <div className="mt-5 flex flex-wrap gap-2.5">
                        <Link
                          to="/account?section=security"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0878D1] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0663AE]"
                        >
                          <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Change Password</span>
                        </Link>
                        <Link
                          to="/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[#0878D1]"
                        >
                          <span>Open Storefront</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </section>
                  </div>

                  {/* Settings Audit Log */}
                  <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
                    <h2 className="font-display text-base font-bold text-[#0B1F33]">
                      Recent Settings Audit Log
                    </h2>
                    {recentChanges.length === 0 ? (
                      <p className="mt-3 text-xs text-slate-500">No settings updates recorded yet.</p>
                    ) : (
                      <ul className="mt-3 divide-y divide-slate-100 text-xs">
                        {recentChanges.map((entry) => (
                          <li
                            key={entry.id}
                            className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                          >
                            <div>
                              <span className="font-semibold text-[#0B1F33]">
                                {formatSectionTitle(entry.section)}
                              </span>{' '}
                              <span className="text-slate-500">
                                updated by {entry.changedByName || entry.changedByEmail || 'Admin'}
                              </span>
                            </div>
                            <span className="text-slate-400">
                              {new Date(entry.createdAt).toLocaleString('en-IN')}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                </div>
              )}

              {/* Sticky Mobile Action Bar */}
              <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-6px_24px_rgba(15,23,42,0.08)] backdrop-blur-sm sm:hidden">
                <button
                  type="button"
                  disabled={!isCurrentTabDirty || saving}
                  onClick={handleDiscard}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#0B1F33] disabled:opacity-50"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  disabled={!isCurrentTabDirty || saving}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0878D1] px-4 py-2 text-sm font-semibold text-white shadow-sm disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}

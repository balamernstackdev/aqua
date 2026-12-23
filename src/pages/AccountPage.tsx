import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  Heart,
  KeyRound,
  MapPin,
  MessageSquare,
  Package,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Truck,
  User,
} from 'lucide-react';
import { AccountAddressesSection } from '@/components/AccountAddressesSection';
import { AccountSidebarNav, type AccountSection } from '@/components/AccountSidebarNav';
import { TransparentProductImage } from '@/components/TransparentProductImage';
import { AccountDetails } from '@/components/account/AccountDetails';
import { AccountProfileBanner } from '@/components/account/AccountProfileBanner';
import { AccountSkeleton } from '@/components/account/AccountSkeleton';
import { AccountStatisticsCard } from '@/components/account/AccountStatisticsCard';
import { AnimatedEmptyOrders } from '@/components/account/AnimatedEmptyOrders';
import {
  EditProfileModal,
  type EditProfileValues,
} from '@/components/account/EditProfileModal';
import { useAuth, type UserOrderSummary } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { useWishlist } from '@/context/WishlistContext';
import { apiFetch } from '@/lib/api';
import { formatInr } from '@/lib/currency';
import {
  formatOrderStatusLabel,
  formatPaymentBadge,
  getOrderStatusClass,
} from '@/lib/orderFormat';
import { usePageMeta } from '@/lib/usePageMeta';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AU';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const VALID_ACCOUNT_SECTIONS: ReadonlySet<AccountSection> = new Set([
  'overview',
  'orders',
  'notifications',
  'profile',
  'addresses',
  'wishlist',
  'security',
]);

export function AccountPage() {
  usePageMeta(
    'My Account',
    'Manage your Auro Water orders, profile, saved addresses, wishlist, and account security.',
    '/account',
    { noIndex: true }
  );

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    user,
    isAdmin,
    addresses,
    orders,
    enquiries,
    notifications,
    unreadNotificationsCount,
    notificationsLoading,
    notificationsLoaded,
    loading,
    error: authError,
    signOut,
    refreshAuth,
    refreshNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    setUserDirect,
  } = useAuth();
  const [copiedTrackingOrderId, setCopiedTrackingOrderId] = useState<number | null>(null);
  const { items: wishlistItems, removeFromWishlist } = useWishlist();
  const { addItem, storageError } = useCart();
  const { showToast } = useToast();

  const paramSection = searchParams.get('section') as AccountSection | null;
  const activeSection: AccountSection =
    paramSection && VALID_ACCOUNT_SECTIONS.has(paramSection) ? paramSection : 'overview';

  const setActiveSection = useCallback(
    (section: AccountSection) => {
      if (section === 'overview') {
        setSearchParams({}, { replace: true });
      } else {
        setSearchParams({ section }, { replace: true });
      }
    },
    [setSearchParams]
  );

  const [editModalOpen, setEditModalOpen] = useState(false);

  // If navigated directly to ?section=profile, open the Edit Profile modal cleanly on overview
  useEffect(() => {
    if (activeSection === 'profile') {
      setEditModalOpen(true);
      setActiveSection('overview');
    }
  }, [activeSection, setActiveSection]);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const userId = user?.id ?? null;
  const notificationsLoadedRef = useRef(notificationsLoaded);
  notificationsLoadedRef.current = notificationsLoaded;

  useEffect(() => {
    if (!userId) return;
    if (activeSection === 'notifications' || activeSection === 'overview') {
      void refreshNotifications({ silent: notificationsLoadedRef.current });
    }
  }, [userId, activeSection, refreshNotifications]);

  const editProfileInitial = useMemo<EditProfileValues>(
    () => ({
      fullName: user?.fullName || '',
      mobileNumber: user?.mobileNumber || '',
      cityArea: user?.cityArea || '',
      companyName: user?.companyName || '',
      gstNumber: user?.gstNumber || '',
    }),
    [user]
  );

  const handleSaveProfileModal = useCallback(
    async (values: EditProfileValues): Promise<{ ok: boolean; message: string }> => {
      try {
        const res = await apiFetch('/api/auth/profile', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(values),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, message: data.error || 'Could not update profile.' };
        }
        setUserDirect(data.user);
        await refreshAuth();
        const okMsg = data.message || 'Profile updated successfully.';
        showToast({
          tone: 'success',
          placement: 'bottom-center',
          title: 'Profile updated',
          description: okMsg,
        });
        return { ok: true, message: okMsg };
      } catch {
        return { ok: false, message: 'Network error while updating profile.' };
      }
    },
    [setUserDirect, refreshAuth, showToast]
  );

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordSaving(true);
    setPasswordMsg(null);
    try {
      const res = await apiFetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPasswordMsg({ type: 'err', text: data.error || 'Could not change password.' });
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      const okMsg = data.message || 'Password updated successfully.';
      setPasswordMsg({ type: 'ok', text: okMsg });
      showToast({
        tone: 'success',
        placement: 'bottom-center',
        title: 'Password updated',
        description: okMsg,
      });
    } catch {
      setPasswordMsg({ type: 'err', text: 'Network error while updating password.' });
    } finally {
      setPasswordSaving(false);
    }
  }

  async function handleSignOut() {
    await signOut();
    navigate('/');
  }

  if (loading) {
    return <AccountSkeleton />;
  }

  if (!user) {
    return (
      <div className="min-h-[60vh] bg-[#F3F8FD] px-4 py-16 text-center">
        <div className="mx-auto max-w-md rounded-[18px] border border-[#D6E8F5] bg-white p-8 shadow-[0_8px_28px_-16px_rgba(0,86,214,0.18)]">
          {authError ? (
            <>
              <AlertCircle className="mx-auto h-10 w-10 text-[#FF5733]" aria-hidden="true" />
              <h1 className="mt-4 font-display text-2xl font-bold text-[#0B2038]">
                Unable to load account
              </h1>
              <p className="mt-2 text-sm text-[#64748B]">{authError}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => void refreshAuth()}
                  className="inline-flex h-[42px] items-center gap-1.5 rounded-[10px] bg-gradient-to-r from-[#007BFF] to-[#0056D6] px-5 text-sm font-semibold text-white"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Retry</span>
                </button>
                <Link
                  to="/auth/signin?redirect=/account"
                  className="inline-flex h-[42px] items-center rounded-[10px] border border-[#CFE3F2] px-5 text-sm font-semibold text-[#0B2038] hover:border-[#007BFF]"
                >
                  Sign In
                </Link>
              </div>
            </>
          ) : (
            <>
              <User className="mx-auto h-10 w-10 text-[#007BFF]" aria-hidden="true" />
              <h1 className="mt-4 font-display text-2xl font-bold text-[#0B2038]">
                Sign In Required
              </h1>
              <p className="mt-2 text-sm text-[#64748B]">
                Sign in or create an account to view your orders, saved addresses, and profile settings.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  to="/auth/signin?redirect=/account"
                  className="inline-flex h-[42px] items-center rounded-[10px] bg-gradient-to-r from-[#007BFF] to-[#0056D6] px-5 text-sm font-semibold text-white"
                >
                  Sign In
                </Link>
                <Link
                  to="/auth/signup"
                  className="inline-flex h-[42px] items-center rounded-[10px] border border-[#CFE3F2] px-5 text-sm font-semibold text-[#0B2038] hover:border-[#007BFF]"
                >
                  Sign Up
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  const initials = getInitials(user.fullName);

  const navCounts = {
    ordersCount: orders.length,
    notificationsUnreadCount: unreadNotificationsCount,
    addressesCount: addresses.length,
    wishlistCount: wishlistItems.length,
  };

  const renderOrderCard = (o: UserOrderSummary) => {
    const orderItems = o.itemsPreview ?? [];
    const leadItem = orderItems[0];
    const paymentBadge = formatPaymentBadge(o.paymentMethod, o.paymentStatus);

    return (
      <li
        key={o.id}
        className="overflow-hidden rounded-[14px] border border-[#DCEAF6] bg-white transition-all duration-200 hover:border-[#7DD3FC] hover:shadow-[0_8px_20px_-14px_rgba(0,123,255,0.22)]"
      >
        <div className="p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF5FB] pb-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[13px] font-bold text-[#0B2038]">
                {o.orderNumber}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getOrderStatusClass(
                  o.orderStatus
                )}`}
              >
                {formatOrderStatusLabel(o.orderStatus)}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${paymentBadge.toneClass}`}
              >
                {paymentBadge.label}
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 text-[12px] text-[#64748B]">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              <span>{new Date(o.createdAt).toLocaleDateString('en-IN')}</span>
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              {leadItem ? (
                <Link
                  to={`/products/${leadItem.productSlug}`}
                  className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[#DCEAF6] bg-[#F5FAFE] p-1"
                >
                  <TransparentProductImage
                    src={leadItem.productImageUrl || '/images/cat-domestic.webp'}
                    alt={leadItem.productName}
                    className="h-full w-full object-contain"
                  />
                </Link>
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] border border-[#DCEAF6] bg-[#EAF7FF] text-[#007BFF]">
                  <Package className="h-5 w-5" aria-hidden="true" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                {leadItem ? (
                  <>
                    <Link
                      to={`/products/${leadItem.productSlug}`}
                      className="block truncate text-[13.5px] font-bold text-[#0B2038] hover:text-[#007BFF]"
                    >
                      {leadItem.productName}
                    </Link>
                    <p className="mt-0.5 truncate text-[12px] text-[#64748B]">
                      Qty: <strong className="text-[#0B2038]">{o.itemCount}</strong>
                      {leadItem.sku ? ` • SKU: ${leadItem.sku}` : ''}
                      {orderItems.length > 1 ? ` • +${orderItems.length - 1} more` : ''}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-[13.5px] font-bold text-[#0B2038]">
                      {o.itemCount} {o.itemCount === 1 ? 'Product' : 'Products'}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#64748B]">
                      {o.paymentMethod === 'cod'
                        ? 'Cash on Delivery (COD)'
                        : o.paymentMethod === 'razorpay'
                          ? 'Online (Razorpay)'
                          : 'B2B Invoice'}
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-[#EEF5FB] pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
              <p className="font-display text-[15.5px] font-bold tabular-nums text-[#0B2038]">
                {o.subtotalAmount != null ? formatInr(o.subtotalAmount) : 'Confirm'}
              </p>

              <Link
                to={`/account/orders/${encodeURIComponent(o.orderNumber)}`}
                className="inline-flex h-[34px] items-center gap-1.5 rounded-[9px] bg-gradient-to-r from-[#007BFF] to-[#0056D6] px-3 text-[12px] font-semibold text-white shadow-xs transition-all hover:from-[#006DF0] hover:to-[#004CBE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>View Order</span>
              </Link>
            </div>
          </div>

          {(o.courierName || o.trackingNumber) && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[#CBE7F5] bg-[#F5FBFF] px-3 py-2 text-[12px]">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[#0B2038]">
                <Truck className="h-3.5 w-3.5 shrink-0 text-[#007BFF]" aria-hidden="true" />
                {o.courierName && <span className="font-semibold">{o.courierName}</span>}
                {o.courierName && o.trackingNumber && (
                  <span className="text-slate-300" aria-hidden="true">
                    •
                  </span>
                )}
                {o.trackingNumber && (
                  <span className="font-mono font-bold text-[#0056D6]">{o.trackingNumber}</span>
                )}
              </div>

              {o.trackingNumber && (
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(o.trackingNumber || '');
                    setCopiedTrackingOrderId(o.id);
                    window.setTimeout(() => {
                      setCopiedTrackingOrderId((cur) => (cur === o.id ? null : cur));
                    }, 1800);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#BAE6FD] bg-white px-2 py-1 text-[11px] font-semibold text-[#0056D6] transition-colors hover:bg-[#EAF7FF]"
                  aria-label={`Copy tracking number for ${o.orderNumber}`}
                >
                  {copiedTrackingOrderId === o.id ? (
                    <>
                      <Check className="h-3 w-3 text-[#059669]" aria-hidden="true" />
                      <span className="text-[#047857]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>Copy AWB</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      </li>
    );
  };

  const statisticsRow = (
    <section
      aria-label="Account statistics"
      className="grid grid-cols-3 gap-2 sm:gap-4"
    >
      <AccountStatisticsCard
        label="Orders"
        count={orders.length}
        tone="blue"
        icon={Package}
        delayMs={40}
        onClick={() => setActiveSection('orders')}
      />
      <AccountStatisticsCard
        label="Wishlist"
        count={wishlistItems.length}
        tone="red"
        icon={Heart}
        delayMs={90}
        onClick={() => setActiveSection('wishlist')}
      />
      <AccountStatisticsCard
        label="Saved Addresses"
        mobileLabel="Addresses"
        count={addresses.length}
        tone="green"
        icon={MapPin}
        delayMs={140}
        onClick={() => setActiveSection('addresses')}
      />
    </section>
  );

  return (
    <div className="min-h-[65vh] bg-[#F3F8FD] pb-12 pt-5 sm:pt-6">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Compact Page Header */}
        <header className="acct-fade-up mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-7 w-[4px] shrink-0 rounded-full bg-gradient-to-b from-[#007BFF] to-[#00D9FF]"
            />
            <h1 className="font-display text-[24px] font-bold leading-tight tracking-tight text-[#0B2038] sm:text-[27px]">
              My Account
            </h1>
          </div>

          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex h-[40px] items-center gap-2 rounded-[10px] bg-gradient-to-r from-[#007BFF] to-[#0056D6] px-4 text-[13.5px] font-semibold text-white shadow-[0_8px_18px_-8px_rgba(0,86,214,0.58)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#006DF0] hover:to-[#004CBE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-2 sm:h-[42px] sm:text-[14px]"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Admin Console</span>
            </Link>
          )}
        </header>

        {authError && (
          <div
            role="alert"
            className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-red-200 bg-red-50 px-4 py-3 text-xs text-[#B91C1C] sm:text-sm"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{authError}</span>
            </div>
            <button
              type="button"
              onClick={() => void refreshAuth()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#0B2038] ring-1 ring-red-200 hover:bg-red-100"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Two-column Desktop Layout (21% sidebar / 79% dashboard) */}
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(220px,22%)_minmax(0,78%)] lg:gap-6">
          {/* Desktop Left Sidebar */}
          <AccountSidebarNav
            variant="desktop"
            desktopClassName=""
            activeSection={activeSection}
            counts={navCounts}
            onSelectSection={setActiveSection}
            onSignOut={() => void handleSignOut()}
          />

          {/* Main Dashboard Area */}
          <div className="min-w-0 space-y-4 sm:space-y-5">
            {/* Mobile-only top order: Profile Banner -> Stats -> Account Menu */}
            <div className="space-y-3.5 lg:hidden">
              <AccountProfileBanner
                fullName={user.fullName}
                email={user.email}
                mobileNumber={user.mobileNumber}
                initials={initials}
                onEditProfile={() => setEditModalOpen(true)}
              />
              {statisticsRow}
              <AccountSidebarNav
                variant="mobile"
                activeSection={activeSection}
                counts={navCounts}
                onSelectSection={setActiveSection}
                onSignOut={() => void handleSignOut()}
              />
            </div>

            {/* Active Section Content with smooth section transition */}
            <div key={activeSection} className="acct-panel-enter space-y-5">
              {/* OVERVIEW SECTION */}
              {activeSection === 'overview' && (
                <>
                  {/* Desktop Profile Banner + Statistics Cards */}
                  <div className="hidden space-y-5 lg:block">
                    <AccountProfileBanner
                      fullName={user.fullName}
                      email={user.email}
                      mobileNumber={user.mobileNumber}
                      initials={initials}
                      onEditProfile={() => setEditModalOpen(true)}
                    />
                    {statisticsRow}
                  </div>

                  {/* Bottom 2-Column Grid: Recent Orders + Account Details */}
                  <div className="grid items-start gap-5 xl:grid-cols-12">
                    {/* Recent Orders */}
                    <section
                      aria-labelledby="recent-orders-heading"
                      className="rounded-[16px] border border-[#D6E8F5] bg-white p-5 shadow-[0_8px_24px_-18px_rgba(0,86,214,0.18)] xl:col-span-7"
                    >
                      <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#E6F0F8] pb-3.5">
                        <h2
                          id="recent-orders-heading"
                          className="flex items-center gap-2 font-display text-[18px] font-bold text-[#0B2038] sm:text-[19px]"
                        >
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF7FF] text-[#007BFF]">
                            <Package className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
                          </span>
                          <span>Recent Orders</span>
                        </h2>

                        {orders.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setActiveSection('orders')}
                            className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#0066CC] hover:text-[#0056D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
                          >
                            <span>View All Orders</span>
                            <ChevronRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      {orders.length === 0 ? (
                        <AnimatedEmptyOrders />
                      ) : (
                        <ul className="space-y-3">{orders.slice(0, 3).map(renderOrderCard)}</ul>
                      )}
                    </section>

                    {/* Account Details */}
                    <div className="xl:col-span-5">
                      <AccountDetails
                        fullName={user.fullName}
                        email={user.email}
                        mobileNumber={user.mobileNumber}
                        cityArea={user.cityArea}
                        companyName={user.companyName}
                        gstNumber={user.gstNumber}
                        onEditDetails={() => setEditModalOpen(true)}
                        onManageSecurity={() => setActiveSection('security')}
                      />
                    </div>
                  </div>

                  {/* Latest Order Notifications (only when real notifications exist) */}
                  {notifications.length > 0 && (
                    <section
                      aria-labelledby="latest-updates-heading"
                      className="rounded-[16px] border border-[#D6E8F5] bg-white p-5 shadow-[0_8px_24px_-18px_rgba(0,86,214,0.18)]"
                    >
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#E6F0F8] pb-3">
                        <h2
                          id="latest-updates-heading"
                          className="flex items-center gap-2 font-display text-[17px] font-bold text-[#0B2038]"
                        >
                          <Bell className="h-[18px] w-[18px] text-[#007BFF]" aria-hidden="true" />
                          <span>Latest Order Updates</span>
                          {unreadNotificationsCount > 0 && (
                            <span className="rounded-full bg-[#FF5733] px-2 py-0.5 text-[11px] font-bold text-white">
                              {unreadNotificationsCount} new
                            </span>
                          )}
                        </h2>
                        <button
                          type="button"
                          onClick={() => setActiveSection('notifications')}
                          className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#0066CC] hover:underline"
                        >
                          <span>View All</span>
                          <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <ul className="divide-y divide-[#EEF5FB]">
                        {notifications.slice(0, 3).map((n) => (
                          <li key={n.id} className="flex items-start justify-between gap-3 py-3">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                {!n.isRead && (
                                  <span
                                    className="h-2 w-2 shrink-0 rounded-full bg-[#007BFF]"
                                    aria-hidden="true"
                                  />
                                )}
                                <p className="truncate text-[13.5px] font-bold text-[#0B2038]">
                                  {n.title}
                                </p>
                              </div>
                              <p className="mt-0.5 line-clamp-2 text-[12.5px] text-[#64748B]">
                                {n.message}
                              </p>
                              <p className="mt-1 text-[11px] text-slate-400">
                                {new Date(n.createdAt).toLocaleString('en-IN')}
                              </p>
                            </div>
                            {n.orderNumber && (
                              <Link
                                to={`/account/orders/${encodeURIComponent(n.orderNumber)}`}
                                onClick={() => {
                                  if (!n.isRead) void markNotificationRead(n.id);
                                }}
                                className="shrink-0 rounded-[9px] border border-[#CFE3F2] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#0056D6] hover:border-[#007BFF] hover:bg-[#EAF7FF]"
                              >
                                View Order
                              </Link>
                            )}
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                </>
              )}

              {/* MY ORDERS SECTION */}
              {activeSection === 'orders' && (
                <div className="space-y-5">
                  <section className="rounded-[16px] border border-[#D6E8F5] bg-white p-5 shadow-[0_8px_24px_-18px_rgba(0,86,214,0.18)]">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E6F0F8] pb-3.5">
                      <h2 className="flex items-center gap-2 font-display text-[19px] font-bold text-[#0B2038]">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF7FF] text-[#007BFF]">
                          <Package className="h-[18px] w-[18px]" aria-hidden="true" />
                        </span>
                        <span>My Orders ({orders.length})</span>
                      </h2>
                      <Link
                        to="/products"
                        className="text-[13px] font-semibold text-[#0066CC] hover:underline"
                      >
                        Continue shopping →
                      </Link>
                    </div>

                    {orders.length === 0 ? (
                      <AnimatedEmptyOrders />
                    ) : (
                      <ul className="space-y-3.5">{orders.map(renderOrderCard)}</ul>
                    )}
                  </section>

                  <section className="rounded-[16px] border border-[#D6E8F5] bg-white p-5 shadow-[0_8px_24px_-18px_rgba(0,86,214,0.18)]">
                    <h2 className="flex items-center gap-2 font-display text-[18px] font-bold text-[#0B2038]">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#059669]">
                        <MessageSquare className="h-[18px] w-[18px]" aria-hidden="true" />
                      </span>
                      <span>Your Enquiries ({enquiries.length})</span>
                    </h2>
                    {enquiries.length === 0 ? (
                      <p className="mt-4 text-[13.5px] text-[#64748B]">
                        No enquiries submitted while signed in.{' '}
                        <Link to="/enquiry" className="font-semibold text-[#0066CC] hover:underline">
                          Get product guidance
                        </Link>
                      </p>
                    ) : (
                      <ul className="mt-4 divide-y divide-[#EEF5FB]">
                        {enquiries.map((enq) => (
                          <li
                            key={enq.id}
                            className="flex items-start justify-between gap-3 py-3.5 text-sm"
                          >
                            <div className="flex min-w-0 items-start gap-3">
                              {(enq.productImageUrl || enq.productSlug) && (
                                <Link
                                  to={enq.productSlug ? `/products/${enq.productSlug}` : '/products'}
                                  className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[#DCEAF6] bg-[#F5FAFE] p-1 hover:border-[#007BFF]"
                                >
                                  <TransparentProductImage
                                    src={enq.productImageUrl || '/images/cat-domestic.webp'}
                                    alt={enq.productImageAlt || enq.productName || 'Product'}
                                    className="h-full w-full object-contain"
                                  />
                                </Link>
                              )}
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  {enq.productSlug ? (
                                    <Link
                                      to={`/products/${enq.productSlug}`}
                                      className="font-semibold text-[#0056D6] hover:underline"
                                    >
                                      {enq.productName || enq.intendedUse}
                                    </Link>
                                  ) : (
                                    <p className="font-semibold text-[#0B2038]">
                                      {enq.productName || enq.intendedUse}
                                    </p>
                                  )}
                                  {enq.productCategoryName && (
                                    <span className="rounded-full bg-[#EAF7FF] px-2 py-0.5 text-[10.5px] font-semibold text-[#0066CC]">
                                      {enq.productCategoryName}
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 text-[12px] text-[#64748B]">
                                  {enq.intendedUse} • {enq.cityArea} •{' '}
                                  {new Date(enq.createdAt).toLocaleDateString('en-IN')}
                                </p>
                                {enq.message && (
                                  <p className="mt-1 line-clamp-2 text-[12.5px] text-slate-600">
                                    {enq.message}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex shrink-0 flex-col items-end gap-1.5">
                              <span className="rounded-full bg-[#EAF7FF] px-2.5 py-0.5 text-[11.5px] font-semibold capitalize text-[#0056D6]">
                                {enq.status}
                              </span>
                              {enq.productSlug && (
                                <Link
                                  to={`/products/${enq.productSlug}`}
                                  className="text-[11.5px] font-semibold text-[#0066CC] hover:underline"
                                >
                                  View Product →
                                </Link>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                </div>
              )}

              {/* NOTIFICATIONS SECTION */}
              {activeSection === 'notifications' && (
                <section className="rounded-[16px] border border-[#D6E8F5] bg-white p-5 shadow-[0_8px_24px_-18px_rgba(0,86,214,0.18)]">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E6F0F8] pb-4">
                    <div>
                      <h2 className="flex items-center gap-2 font-display text-[19px] font-bold text-[#0B2038]">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF7FF] text-[#007BFF]">
                          <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
                        </span>
                        <span>Notifications</span>
                        {unreadNotificationsCount > 0 && (
                          <span className="rounded-full bg-[#FF5733] px-2 py-0.5 text-[11px] font-bold text-white">
                            {unreadNotificationsCount} unread
                          </span>
                        )}
                      </h2>
                      <p className="mt-1 text-[12.5px] text-[#64748B]">
                        Order placement, payment confirmations, status switches, and courier tracking updates.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void refreshNotifications()}
                        disabled={notificationsLoading}
                        className="inline-flex h-[36px] items-center gap-1.5 rounded-[9px] border border-[#CFE3F2] bg-white px-3 text-[12.5px] font-semibold text-[#0B2038] hover:border-[#007BFF] hover:text-[#0056D6] disabled:opacity-65"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${notificationsLoading ? 'animate-spin' : ''}`}
                          aria-hidden="true"
                        />
                        <span>Refresh</span>
                      </button>
                      {unreadNotificationsCount > 0 && (
                        <button
                          type="button"
                          onClick={() => void markAllNotificationsRead()}
                          className="inline-flex h-[36px] items-center rounded-[9px] bg-gradient-to-r from-[#007BFF] to-[#0056D6] px-3.5 text-[12.5px] font-semibold text-white"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                  </div>

                  {!notificationsLoaded && notificationsLoading && notifications.length === 0 ? (
                    <p className="py-10 text-center text-sm text-[#64748B]">
                      Loading notifications...
                    </p>
                  ) : notifications.length === 0 ? (
                    <div className="rounded-[14px] border border-dashed border-[#CFE3F2] bg-[#F5FAFE] px-5 py-10 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF7FF] text-[#007BFF]">
                        <Bell className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <p className="mt-3 font-display text-[15px] font-bold text-[#0B2038]">
                        No notifications yet
                      </p>
                      <p className="mt-1 text-[12.5px] text-[#64748B]">
                        Order confirmations, payment updates, and courier tracking alerts will appear here.
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {notifications.map((n) => {
                        const Icon =
                          n.eventType === 'tracking_updated'
                            ? Truck
                            : n.eventType === 'payment_paid'
                              ? CheckCircle2
                              : n.eventType === 'payment_failed'
                                ? AlertCircle
                                : n.eventType === 'payment_updated'
                                  ? CreditCard
                                  : Package;
                        const iconTone =
                          n.eventType === 'payment_failed'
                            ? 'bg-red-50 text-[#DC2626]'
                            : n.eventType === 'payment_paid'
                              ? 'bg-[#ECFDF5] text-[#059669]'
                              : n.eventType === 'tracking_updated'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-[#EAF7FF] text-[#007BFF]';

                        return (
                          <li
                            key={n.id}
                            className={`flex flex-col gap-3 rounded-[14px] border p-4 transition-colors sm:flex-row sm:items-start sm:justify-between ${
                              !n.isRead
                                ? 'border-[#BAE6FD] bg-[#F5FBFF]'
                                : 'border-[#E2EFF9] bg-white'
                            }`}
                          >
                            <div className="flex min-w-0 flex-1 items-start gap-3">
                              <span
                                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconTone}`}
                              >
                                <Icon className="h-4 w-4" aria-hidden="true" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="text-[14px] font-bold text-[#0B2038]">{n.title}</p>
                                  {!n.isRead && (
                                    <span className="rounded-full bg-[#007BFF] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                                      New
                                    </span>
                                  )}
                                </div>
                                <p className="mt-1 text-[12.5px] leading-relaxed text-[#475569]">
                                  {n.message}
                                </p>
                                <p className="mt-1.5 text-[11px] text-slate-400">
                                  {new Date(n.createdAt).toLocaleString('en-IN', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </p>
                              </div>
                            </div>

                            <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
                              {!n.isRead && (
                                <button
                                  type="button"
                                  onClick={() => void markNotificationRead(n.id)}
                                  className="rounded-[9px] border border-[#CFE3F2] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#0B2038] hover:border-[#007BFF] hover:text-[#0056D6]"
                                >
                                  Mark read
                                </button>
                              )}
                              {n.orderNumber && (
                                <Link
                                  to={`/account/orders/${encodeURIComponent(n.orderNumber)}`}
                                  onClick={() => {
                                    if (!n.isRead) void markNotificationRead(n.id);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-[9px] bg-gradient-to-r from-[#007BFF] to-[#0056D6] px-3 py-1.5 text-[12px] font-semibold text-white"
                                >
                                  <span>View Order</span>
                                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </Link>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>
              )}

              {/* SAVED ADDRESSES SECTION */}
              {activeSection === 'addresses' && <AccountAddressesSection />}

              {/* WISHLIST SECTION */}
              {activeSection === 'wishlist' && (
                <section className="rounded-[16px] border border-[#D6E8F5] bg-white p-5 shadow-[0_8px_24px_-18px_rgba(0,86,214,0.18)]">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E6F0F8] pb-3.5">
                    <h2 className="flex items-center gap-2 font-display text-[19px] font-bold text-[#0B2038]">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF0EC] text-[#FF5733]">
                        <Heart className="h-[18px] w-[18px]" aria-hidden="true" />
                      </span>
                      <span>Saved Wishlist ({wishlistItems.length})</span>
                    </h2>
                    <Link
                      to="/wishlist"
                      className="text-[13px] font-semibold text-[#0066CC] hover:underline"
                    >
                      Open full wishlist →
                    </Link>
                  </div>

                  {wishlistItems.length === 0 ? (
                    <div className="rounded-[14px] border border-dashed border-[#CFE3F2] bg-[#F5FAFE] px-5 py-10 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF0EC] text-[#FF5733]">
                        <Heart className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <p className="mt-3 font-display text-[15px] font-bold text-[#0B2038]">
                        Your wishlist is empty
                      </p>
                      <p className="mt-1 text-[12.5px] text-[#64748B]">
                        Save purifiers or commercial RO systems while browsing to compare later.
                      </p>
                      <Link
                        to="/products"
                        className="mt-4 inline-flex h-[40px] items-center gap-1.5 rounded-[10px] bg-gradient-to-r from-[#007BFF] to-[#0056D6] px-4 text-[13px] font-semibold text-white"
                      >
                        <span>Browse Products</span>
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {wishlistItems.map((item) => (
                        <article
                          key={item.slug}
                          className="flex flex-col justify-between rounded-[14px] border border-[#DCEAF6] bg-white p-4 transition-colors hover:border-[#7DD3FC]"
                        >
                          <div className="flex gap-3">
                            <Link
                              to={`/products/${item.slug}`}
                              className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[#DCEAF6] bg-[#F5FAFE] p-1.5"
                            >
                              <TransparentProductImage
                                src={item.imageUrl || '/images/cat-domestic.webp'}
                                alt={item.imageAlt}
                                className="h-full w-full object-contain"
                              />
                            </Link>
                            <div className="min-w-0 flex-1">
                              <Link
                                to={`/products/${item.slug}`}
                                className="line-clamp-2 text-[14px] font-bold text-[#0B2038] hover:text-[#007BFF]"
                              >
                                {item.name}
                              </Link>
                              <p className="mt-0.5 text-[12px] text-[#64748B]">
                                {item.brandName}
                                {item.sku ? ` • SKU: ${item.sku}` : ''}
                              </p>
                              <p className="mt-1.5 font-display text-[14.5px] font-bold text-[#0B2038]">
                                {item.unitPrice != null
                                  ? formatInr(item.unitPrice)
                                  : 'Price on enquiry'}
                              </p>
                            </div>
                          </div>

                          <div className="mt-3 flex items-center gap-2 border-t border-[#EEF5FB] pt-3">
                            <button
                              type="button"
                              onClick={() => {
                                const ok = addItem(item, 1);
                                if (ok) {
                                  removeFromWishlist(item.slug);
                                  showToast({
                                    tone: 'cart',
                                    placement: 'bottom-right',
                                    title: 'Added to cart',
                                    description: item.name,
                                    imageUrl: item.imageUrl,
                                    imageAlt: item.imageAlt,
                                    actionLabel: 'View Cart',
                                    actionTo: '/cart',
                                    durationMs: 5000,
                                  });
                                } else {
                                  showToast({
                                    tone: 'error',
                                    placement: 'bottom-right',
                                    title: 'Unable to add to cart',
                                    description:
                                      storageError || 'Could not save this item to your cart.',
                                    durationMs: 5000,
                                  });
                                }
                              }}
                              className="inline-flex h-[38px] flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-gradient-to-r from-[#007BFF] to-[#0056D6] px-3 text-[12.5px] font-semibold text-white"
                            >
                              <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Move to Cart</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                removeFromWishlist(item.slug);
                                showToast({
                                  tone: 'info',
                                  title: 'Removed from wishlist',
                                  description: item.name,
                                });
                              }}
                              aria-label={`Remove ${item.name} from wishlist`}
                              className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-[10px] border border-[#CFE3F2] text-[#64748B] hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626]"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* ACCOUNT SECURITY SECTION */}
              {activeSection === 'security' && (
                <section className="rounded-[16px] border border-[#D6E8F5] bg-white p-5 shadow-[0_8px_24px_-18px_rgba(0,86,214,0.18)]">
                  <div className="border-b border-[#E6F0F8] pb-4">
                    <h2 className="flex items-center gap-2 font-display text-[19px] font-bold text-[#0B2038]">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF7FF] text-[#007BFF]">
                        <KeyRound className="h-[18px] w-[18px]" aria-hidden="true" />
                      </span>
                      <span>Account Security</span>
                    </h2>
                    <p className="mt-1 text-[12.5px] text-[#64748B]">
                      Update your password regularly to keep your account protected.
                    </p>
                  </div>

                  {passwordMsg && (
                    <div
                      role="status"
                      className={`mt-4 flex items-center gap-2 rounded-[10px] border p-3 text-[12.5px] font-medium ${
                        passwordMsg.type === 'ok'
                          ? 'border-[#059669]/30 bg-[#ECFDF5] text-[#047857]'
                          : 'border-red-200 bg-red-50 text-[#B91C1C]'
                      }`}
                    >
                      {passwordMsg.type === 'ok' ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>{passwordMsg.text}</span>
                    </div>
                  )}

                  <form onSubmit={handleChangePassword} className="mt-5 max-w-md space-y-4">
                    <div>
                      <label
                        htmlFor="sec-current-password"
                        className="block text-[12.5px] font-semibold text-[#334155]"
                      >
                        Current Password
                      </label>
                      <div className="relative mt-1.5">
                        <input
                          id="sec-current-password"
                          type={showCurrentPassword ? 'text' : 'password'}
                          required
                          autoComplete="current-password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className="h-[42px] w-full rounded-[10px] border border-[#CFE3F2] px-3.5 pr-10 text-[14px] text-[#0B2038] focus:border-[#007BFF] focus:outline-none focus:ring-2 focus:ring-[#007BFF]/20"
                        />
                        <button
                          type="button"
                          onClick={() => setShowCurrentPassword((p) => !p)}
                          aria-label={
                            showCurrentPassword ? 'Hide current password' : 'Show current password'
                          }
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-[#0B2038]"
                        >
                          {showCurrentPassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="sec-new-password"
                        className="block text-[12.5px] font-semibold text-[#334155]"
                      >
                        New Password (min 8 characters)
                      </label>
                      <div className="relative mt-1.5">
                        <input
                          id="sec-new-password"
                          type={showNewPassword ? 'text' : 'password'}
                          required
                          minLength={8}
                          autoComplete="new-password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="h-[42px] w-full rounded-[10px] border border-[#CFE3F2] px-3.5 pr-10 text-[14px] text-[#0B2038] focus:border-[#007BFF] focus:outline-none focus:ring-2 focus:ring-[#007BFF]/20"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword((p) => !p)}
                          aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-[#0B2038]"
                        >
                          {showNewPassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={passwordSaving}
                      className="inline-flex h-[42px] items-center justify-center rounded-[10px] bg-gradient-to-r from-[#007BFF] to-[#0056D6] px-5 text-[14px] font-semibold text-white shadow-[0_8px_18px_-8px_rgba(0,86,214,0.58)] transition-all hover:from-[#006DF0] hover:to-[#004CBE] disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-2"
                    >
                      {passwordSaving ? 'Updating...' : 'Update Password'}
                    </button>
                  </form>
                </section>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Animated Edit Profile Modal */}
      <EditProfileModal
        isOpen={editModalOpen}
        email={user.email}
        initialValues={editProfileInitial}
        onClose={() => setEditModalOpen(false)}
        onSubmit={handleSaveProfileModal}
      />
    </div>
  );
}

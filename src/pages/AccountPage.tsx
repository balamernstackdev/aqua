import React, { useEffect, useRef, useState } from 'react';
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
  Edit3,
  Eye,
  EyeOff,
  Heart,
  KeyRound,
  Mail,
  MapPin,
  MessageSquare,
  Package,
  Phone,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Truck,
  User,
} from 'lucide-react';
import { AccountAddressesSection } from '@/components/AccountAddressesSection';
import { AccountSidebarNav, type AccountSection } from '@/components/AccountSidebarNav';
import { BrandLoader } from '@/components/BrandLoader';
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

  function setActiveSection(section: AccountSection) {
    if (section === 'overview') {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ section }, { replace: true });
    }
  }

  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [cityArea, setCityArea] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName);
    setMobileNumber(user.mobileNumber);
    setCityArea(user.cityArea || '');
    setCompanyName(user.companyName || '');
    setGstNumber(user.gstNumber || '');
  }, [user]);

  const userId = user?.id ?? null;
  const notificationsLoadedRef = useRef(notificationsLoaded);
  notificationsLoadedRef.current = notificationsLoaded;

  useEffect(() => {
    if (!userId) return;
    if (activeSection === 'notifications' || activeSection === 'overview') {
      void refreshNotifications({ silent: notificationsLoadedRef.current });
    }
  }, [userId, activeSection, refreshNotifications]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMsg(null);
    try {
      const res = await apiFetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, mobileNumber, cityArea, companyName, gstNumber }),
      });
      const data = await res.json();
      if (!res.ok) {
        setProfileMsg({ type: 'err', text: data.error || 'Could not update profile.' });
        return;
      }
      setUserDirect(data.user);
      await refreshAuth();
      const okMsg = data.message || 'Profile updated successfully.';
      setProfileMsg({ type: 'ok', text: okMsg });
      showToast({
        tone: 'success',
        placement: 'bottom-center',
        title: 'Profile updated',
        description: okMsg,
      });
    } catch {
      setProfileMsg({ type: 'err', text: 'Network error while updating profile.' });
    } finally {
      setProfileSaving(false);
    }
  }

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
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <BrandLoader label="Loading your account..." />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          {authError ? (
            <>
              <AlertCircle className="mx-auto h-10 w-10 text-[#FF4208]" aria-hidden="true" />
              <h1 className="mt-4 font-display text-2xl font-bold text-[#172338]">
                Unable to load account
              </h1>
              <p className="mt-2 text-sm text-slate-600">{authError}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => void refreshAuth()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#075985]"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Retry</span>
                </button>
                <Link
                  to="/auth/signin?redirect=/account"
                  className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:border-[#0369A1]"
                >
                  Sign In
                </Link>
              </div>
            </>
          ) : (
            <>
              <User className="mx-auto h-10 w-10 text-[#0369A1]" aria-hidden="true" />
              <h1 className="mt-4 font-display text-2xl font-bold text-[#172338]">
                Sign In Required
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                Sign in or create an account to view your orders, saved addresses, and profile settings.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  to="/auth/signin?redirect=/account"
                  className="rounded-xl bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#075985]"
                >
                  Sign In
                </Link>
                <Link
                  to="/auth/signup"
                  className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:border-[#0369A1]"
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

  const renderOrderCard = (o: UserOrderSummary) => {
    const orderItems = o.itemsPreview ?? [];
    const leadItem = orderItems[0];
    const paymentBadge = formatPaymentBadge(o.paymentMethod, o.paymentStatus);

    return (
      <li
        key={o.id}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors hover:border-slate-300"
      >
        <div className="p-4">
          {/* Top metadata row: Order ID + Status + Payment Status + Date */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-bold text-[#172338]">{o.orderNumber}</span>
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

            <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              <span>Placed on {new Date(o.createdAt).toLocaleDateString('en-IN')}</span>
            </div>
          </div>

          {/* Product preview + Price + View Details link */}
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              {leadItem ? (
                <Link
                  to={`/products/${leadItem.productSlug}`}
                  className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1"
                >
                  <img
                    src={leadItem.productImageUrl || '/images/cat-domestic.webp'}
                    alt={leadItem.productName}
                    className="h-full w-full object-contain"
                  />
                </Link>
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-[#0369A1]">
                  <Package className="h-5 w-5" aria-hidden="true" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                {leadItem ? (
                  <>
                    <Link
                      to={`/products/${leadItem.productSlug}`}
                      className="block truncate text-sm font-bold text-[#172338] hover:text-[#0369A1]"
                    >
                      {leadItem.productName}
                    </Link>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      Qty: <strong className="text-slate-700">{o.itemCount}</strong>
                      {leadItem.sku ? ` • SKU: ${leadItem.sku}` : ''}
                      {orderItems.length > 1 ? ` • +${orderItems.length - 1} more item(s)` : ''}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-bold text-[#172338]">
                      {o.itemCount} {o.itemCount === 1 ? 'Product' : 'Products'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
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

            <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
              <p className="font-display text-base font-extrabold text-[#172338]">
                {o.subtotalAmount != null ? formatInr(o.subtotalAmount) : 'Confirm'}
              </p>

              <Link
                to={`/account/orders/${encodeURIComponent(o.orderNumber)}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0369A1] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>View Details</span>
              </Link>
            </div>
          </div>

          {(o.courierName || o.trackingNumber) && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#CBE7F5] bg-[#F5FBFF] px-3 py-2 text-xs">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[#0F2942]">
                <Truck className="h-3.5 w-3.5 shrink-0 text-[#0369A1]" aria-hidden="true" />
                {o.courierName && <span className="font-semibold">{o.courierName}</span>}
                {o.courierName && o.trackingNumber && (
                  <span className="text-slate-300" aria-hidden="true">
                    •
                  </span>
                )}
                {o.trackingNumber && (
                  <span className="font-mono font-bold text-[#0369A1]">{o.trackingNumber}</span>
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
                  className="inline-flex items-center gap-1 rounded-lg border border-[#BAE6FD] bg-white px-2 py-1 text-[11px] font-semibold text-[#0369A1] transition-colors hover:bg-[#E0F2FE]"
                  aria-label={`Copy tracking number for ${o.orderNumber}`}
                >
                  {copiedTrackingOrderId === o.id ? (
                    <>
                      <Check className="h-3 w-3 text-[#009B1C]" aria-hidden="true" />
                      <span className="text-[#007B16]">Copied</span>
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

  const renderEmptyOrders = () => (
    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-5 py-10 text-center">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#E0F2FE] text-[#0369A1]">
        <Package className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="mt-3 text-sm font-bold text-[#172338]">No orders placed yet</p>
      <p className="mt-1 text-xs text-slate-500">
        Explore Auro Water purifiers, commercial RO plants, and genuine spares.
      </p>
      <Link
        to="/products"
        className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#075985]"
      >
        <span>Browse products</span>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </div>
  );

  return (
    <div className="bg-[#F8FBFF]">
      {/* My Account Header Banner */}
      <div className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-r from-[#F0F9FF] via-[#F7FCFF] to-[#E3F5FB]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-20 h-64 w-96 rounded-full bg-[#BAE6FD]/35 blur-2xl"
        />
        <div className="relative mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-1 h-7 w-1.5 shrink-0 rounded-full bg-[#0369A1]"
            />
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[#172338] sm:text-3xl">
                My Account
              </h1>
              <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
                Manage your orders, profile, addresses and account settings.
              </p>
            </div>
          </div>

          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2 sm:text-sm"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Admin Console</span>
            </Link>
          )}
        </div>
      </div>

      {/* Main Content Container */}
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {authError && (
          <div
            role="alert"
            className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-xs text-[#C93000] sm:text-sm"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{authError}</span>
            </div>
            <button
              type="button"
              onClick={() => void refreshAuth()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#172338] ring-1 ring-orange-200 hover:bg-orange-100"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        )}

        <AccountSidebarNav
          variant="mobile"
          activeSection={activeSection}
          counts={{
            ordersCount: orders.length,
            notificationsUnreadCount: unreadNotificationsCount,
            addressesCount: addresses.length,
            wishlistCount: wishlistItems.length,
          }}
          onSelectSection={setActiveSection}
          onSignOut={() => void handleSignOut()}
        />

        <div className="grid items-start gap-6 lg:grid-cols-12">
          <AccountSidebarNav
            variant="desktop"
            activeSection={activeSection}
            counts={{
              ordersCount: orders.length,
              notificationsUnreadCount: unreadNotificationsCount,
              addressesCount: addresses.length,
              wishlistCount: wishlistItems.length,
            }}
            onSelectSection={setActiveSection}
            onSignOut={() => void handleSignOut()}
          />

          {/* Main Account Content Area */}
          <div className="min-w-0 space-y-6 lg:col-span-9">
            {/* OVERVIEW SECTION */}
            {activeSection === 'overview' && (
              <>
                {/* Profile Summary Card */}
                <section
                  aria-label="Customer profile summary"
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#CBE7F5] bg-gradient-to-r from-white via-[#F5FBFF] to-[#DFF3FA] p-4 shadow-xs sm:flex-row sm:items-center sm:p-6"
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                    <div className="flex min-w-0 items-center gap-3.5 sm:contents">
                      <div
                        aria-hidden="true"
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0369A1] font-display text-lg font-bold text-white shadow-sm sm:h-20 sm:w-20 sm:text-2xl"
                      >
                        {initials}
                      </div>
                      <h2 className="truncate font-display text-lg font-bold text-[#172338] sm:hidden">
                        {user.fullName}
                      </h2>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="hidden truncate font-display text-2xl font-bold text-[#172338] sm:block">
                        {user.fullName}
                      </h2>
                      <div className="flex flex-col gap-1.5 text-xs text-slate-600 sm:mt-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-1 sm:text-sm">
                        <span className="inline-flex min-w-0 items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                          <span className="min-w-0 break-words [overflow-wrap:anywhere]">{user.email}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                          <span>{user.mobileNumber}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveSection('profile')}
                    className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#172338] shadow-xs transition-colors hover:border-[#0369A1] hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] sm:w-fit sm:py-2 sm:text-sm"
                  >
                    <Edit3 className="h-3.5 w-3.5 text-[#0369A1]" aria-hidden="true" />
                    <span>Edit Profile</span>
                  </button>
                </section>

                {/* Summary Stat Cards */}
                <section aria-label="Account counts summary" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => setActiveSection('orders')}
                    className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition-all hover:border-[#0369A1]/40 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0369A1]">
                        <Package className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-xs font-medium text-slate-500">Orders</p>
                        <p className="font-display text-2xl font-bold text-[#172338]">
                          {orders.length}
                        </p>
                      </div>
                    </div>
                    <ChevronRight
                      className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#0369A1]"
                      aria-hidden="true"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSection('wishlist')}
                    className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition-all hover:border-[#FF4208]/40 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#FF4208]">
                        <Heart className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-xs font-medium text-slate-500">Wishlist</p>
                        <p className="font-display text-2xl font-bold text-[#172338]">
                          {wishlistItems.length}
                        </p>
                      </div>
                    </div>
                    <ChevronRight
                      className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#FF4208]"
                      aria-hidden="true"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSection('addresses')}
                    className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition-all hover:border-[#009B1C]/40 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF0] text-[#009B1C]">
                        <MapPin className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-xs font-medium text-slate-500">Saved Addresses</p>
                        <p className="font-display text-2xl font-bold text-[#172338]">
                          {addresses.length}
                        </p>
                      </div>
                    </div>
                    <ChevronRight
                      className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#009B1C]"
                      aria-hidden="true"
                    />
                  </button>
                </section>

                {/* Bottom Grid: Recent Orders + Account Details */}
                <div className="grid items-start gap-6 lg:grid-cols-12">
                  {/* Recent Orders */}
                  <section
                    aria-labelledby="recent-orders-heading"
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 lg:col-span-7"
                  >
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <h2
                        id="recent-orders-heading"
                        className="flex items-center gap-2 font-display text-lg font-bold text-[#172338]"
                      >
                        <Package className="h-5 w-5 text-[#0369A1]" aria-hidden="true" />
                        <span>Recent Orders</span>
                      </h2>

                      {orders.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setActiveSection('orders')}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0369A1] hover:text-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] sm:text-sm"
                        >
                          <span>View All Orders</span>
                          <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    {orders.length === 0 ? (
                      renderEmptyOrders()
                    ) : (
                      <ul className="space-y-3.5">{orders.slice(0, 3).map(renderOrderCard)}</ul>
                    )}
                  </section>

                  {/* Account Details Panel */}
                  <section
                    aria-labelledby="account-details-heading"
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 lg:col-span-5"
                  >
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <h2
                        id="account-details-heading"
                        className="flex items-center gap-2 font-display text-lg font-bold text-[#172338]"
                      >
                        <User className="h-5 w-5 text-[#0369A1]" aria-hidden="true" />
                        <span>Account Details</span>
                      </h2>

                      <button
                        type="button"
                        onClick={() => setActiveSection('profile')}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#172338] transition-colors hover:border-[#0369A1] hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                      >
                        <Edit3 className="h-3.5 w-3.5 text-[#0369A1]" aria-hidden="true" />
                        <span>Edit details</span>
                      </button>
                    </div>

                    <dl className="divide-y divide-slate-100 text-sm">
                      {[
                        { label: 'Full Name', value: user.fullName },
                        { label: 'Email', value: user.email },
                        { label: 'Mobile Number', value: user.mobileNumber },
                        { label: 'City / Area', value: user.cityArea || '—' },
                        { label: 'Company Name', value: user.companyName || '—' },
                        { label: 'GSTIN', value: user.gstNumber || '—' },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="flex flex-col gap-0.5 py-3 text-xs sm:grid sm:grid-cols-12 sm:items-center sm:gap-2 sm:text-sm"
                        >
                          <dt className="font-medium text-slate-500 sm:col-span-5">{row.label}</dt>
                          <dd className="flex items-center gap-2 break-words font-semibold text-[#172338] sm:col-span-7">
                            <span aria-hidden="true" className="hidden text-slate-400 sm:inline">
                              :
                            </span>
                            <span className="min-w-0 break-words [overflow-wrap:anywhere]">{row.value}</span>
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                </div>

                {notifications.length > 0 && (
                  <section
                    aria-labelledby="latest-updates-heading"
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <h2
                        id="latest-updates-heading"
                        className="flex items-center gap-2 font-display text-lg font-bold text-[#172338]"
                      >
                        <Bell className="h-5 w-5 text-[#0369A1]" aria-hidden="true" />
                        <span>Latest Order Updates</span>
                        {unreadNotificationsCount > 0 && (
                          <span className="rounded-full bg-[#FF4208] px-2 py-0.5 text-[11px] font-bold text-white">
                            {unreadNotificationsCount} new
                          </span>
                        )}
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveSection('notifications')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0369A1] hover:underline sm:text-sm"
                      >
                        <span>View All Updates</span>
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    <ul className="divide-y divide-slate-100">
                      {notifications.slice(0, 3).map((n) => (
                        <li key={n.id} className="flex items-start justify-between gap-3 py-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              {!n.isRead && (
                                <span
                                  className="h-2 w-2 shrink-0 rounded-full bg-[#0369A1]"
                                  aria-hidden="true"
                                />
                              )}
                              <p className="truncate text-sm font-bold text-[#172338]">{n.title}</p>
                            </div>
                            <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">{n.message}</p>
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
                              className="shrink-0 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0369A1] hover:border-[#0369A1]"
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

            {/* NOTIFICATIONS SECTION */}
            {activeSection === 'notifications' && (
              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#172338]">
                      <Bell className="h-5 w-5 text-[#0369A1]" aria-hidden="true" />
                      <span>Notifications</span>
                      {unreadNotificationsCount > 0 && (
                        <span className="rounded-full bg-[#FF4208] px-2 py-0.5 text-[11px] font-bold text-white">
                          {unreadNotificationsCount} unread
                        </span>
                      )}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Real-time history of your order placement, payment confirmations, status switches, and courier tracking updates.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        void refreshNotifications();
                      }}
                      disabled={notificationsLoading}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0369A1] hover:text-[#0369A1] disabled:cursor-not-allowed disabled:opacity-70"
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
                        className="rounded-xl bg-[#0369A1] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#075985]"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                </div>

                {!notificationsLoaded && notificationsLoading && notifications.length === 0 ? (
                  <p className="py-10 text-center text-sm text-slate-500">Loading notifications...</p>
                ) : notifications.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-5 py-10 text-center">
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#E0F2FE] text-[#0369A1]">
                      <Bell className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <p className="mt-3 text-sm font-bold text-[#172338]">No notifications yet</p>
                    <p className="mt-1 text-xs text-slate-500">
                      When you place an order or our team updates your payment, status, or tracking number, you&apos;ll see it here.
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
                          ? 'bg-orange-50 text-[#C93000]'
                          : n.eventType === 'payment_paid'
                            ? 'bg-[#ECFDF0] text-[#007B16]'
                            : n.eventType === 'tracking_updated'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-[#E0F2FE] text-[#0369A1]';

                      return (
                        <li
                          key={n.id}
                          className={`flex flex-col gap-3 rounded-2xl border p-4 transition-colors sm:flex-row sm:items-start sm:justify-between ${
                            !n.isRead
                              ? 'border-[#BAE6FD] bg-[#F5FBFF]'
                              : 'border-slate-200 bg-white'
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
                                <p className="text-sm font-bold text-[#172338]">{n.title}</p>
                                {!n.isRead && (
                                  <span className="rounded-full bg-[#0369A1] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                                    New
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-slate-600">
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
                                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0369A1] hover:text-[#0369A1]"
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
                                className="inline-flex items-center gap-1 rounded-xl bg-[#0369A1] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#075985]"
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

            {/* MY ORDERS SECTION */}
            {activeSection === 'orders' && (
              <div className="space-y-6">
                <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#172338]">
                      <Package className="h-5 w-5 text-[#0369A1]" aria-hidden="true" />
                      <span>My Orders ({orders.length})</span>
                    </h2>
                    <Link
                      to="/products"
                      className="text-xs font-semibold text-[#0369A1] hover:underline sm:text-sm"
                    >
                      Continue shopping →
                    </Link>
                  </div>

                  {orders.length === 0 ? (
                    renderEmptyOrders()
                  ) : (
                    <ul className="space-y-4">{orders.map(renderOrderCard)}</ul>
                  )}
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
                  <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#172338]">
                    <MessageSquare className="h-5 w-5 text-[#009B1C]" aria-hidden="true" />
                    <span>Your Enquiries ({enquiries.length})</span>
                  </h2>
                  {enquiries.length === 0 ? (
                    <p className="mt-4 text-sm text-slate-500">
                      No enquiries submitted while signed in.{' '}
                      <Link to="/enquiry" className="font-semibold text-[#0369A1] hover:underline">
                        Get product guidance
                      </Link>
                    </p>
                  ) : (
                    <ul className="mt-4 divide-y divide-slate-100">
                      {enquiries.map((enq) => (
                        <li key={enq.id} className="flex items-start justify-between gap-3 py-3.5 text-sm">
                          <div className="flex min-w-0 items-start gap-3">
                            {(enq.productImageUrl || enq.productSlug) && (
                              <Link
                                to={enq.productSlug ? `/products/${enq.productSlug}` : '/products'}
                                className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-1 hover:border-[#0369A1]"
                              >
                                <img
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
                                    className="font-semibold text-[#0369A1] hover:underline"
                                  >
                                    {enq.productName || enq.intendedUse}
                                  </Link>
                                ) : (
                                  <p className="font-semibold text-[#172338]">
                                    {enq.productName || enq.intendedUse}
                                  </p>
                                )}
                                {enq.productCategoryName && (
                                  <span className="rounded-full bg-[#E0F2FE] px-2 py-0.5 text-[10px] font-semibold text-[#0369A1]">
                                    {enq.productCategoryName}
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 text-xs text-slate-500">
                                {enq.intendedUse} • {enq.cityArea} •{' '}
                                {new Date(enq.createdAt).toLocaleDateString('en-IN')}
                              </p>
                              {enq.message && (
                                <p className="mt-1 line-clamp-2 text-xs text-slate-600">{enq.message}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex shrink-0 flex-col items-end gap-1.5">
                            <span className="rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#0369A1]">
                              {enq.status}
                            </span>
                            {enq.productSlug && (
                              <Link
                                to={`/products/${enq.productSlug}`}
                                className="text-[11px] font-semibold text-[#0369A1] hover:underline"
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

            {/* PROFILE DETAILS SECTION (opened from Edit Profile / Edit details) */}
            {activeSection === 'profile' && (
              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <button
                      type="button"
                      onClick={() => setActiveSection('overview')}
                      className="mb-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0369A1] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                    >
                      <span>← Back to Overview</span>
                    </button>
                    <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#172338]">
                      <User className="h-5 w-5 text-[#0369A1]" aria-hidden="true" />
                      <span>Edit Profile Details</span>
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Update your contact details, city/area, and optional business billing fields.
                    </p>
                  </div>
                  <span className="rounded-full bg-[#E0F2FE] px-3 py-1 text-xs font-semibold text-[#0369A1]">
                    {user.email}
                  </span>
                </div>

                {profileMsg && (
                  <div
                    role="status"
                    className={`mt-4 flex items-center gap-2 rounded-xl border p-3 text-xs ${
                      profileMsg.type === 'ok'
                        ? 'border-[#009B1C]/30 bg-[#ECFDF0] text-[#007B16]'
                        : 'border-[#FF4208]/30 bg-orange-50 text-[#C93000]'
                    }`}
                  >
                    {profileMsg.type === 'ok' ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>{profileMsg.text}</span>
                  </div>
                )}

                <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="prof-fullname" className="block text-xs font-semibold text-slate-700">
                        Full Name
                      </label>
                      <input
                        id="prof-fullname"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#172338] focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
                      />
                    </div>
                    <div>
                      <label htmlFor="prof-mobile" className="block text-xs font-semibold text-slate-700">
                        Mobile Number
                      </label>
                      <input
                        id="prof-mobile"
                        type="tel"
                        required
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#172338] focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="prof-city" className="block text-xs font-semibold text-slate-700">
                      City / Area
                    </label>
                    <input
                      id="prof-city"
                      type="text"
                      value={cityArea}
                      onChange={(e) => setCityArea(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#172338] focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="prof-company" className="block text-xs font-semibold text-slate-700">
                        Company Name
                      </label>
                      <input
                        id="prof-company"
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#172338] focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
                      />
                    </div>
                    <div>
                      <label htmlFor="prof-gstin" className="block text-xs font-semibold text-slate-700">
                        GSTIN
                      </label>
                      <input
                        id="prof-gstin"
                        type="text"
                        value={gstNumber}
                        onChange={(e) => setGstNumber(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm uppercase text-[#172338] focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={profileSaving}
                      className="inline-flex items-center justify-center rounded-xl bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2 disabled:opacity-60"
                    >
                      {profileSaving ? 'Saving...' : 'Save Profile'}
                    </button>
                  </div>
                </form>
              </section>
            )}

            {/* SAVED ADDRESSES SECTION */}
            {activeSection === 'addresses' && <AccountAddressesSection />}

            {/* WISHLIST SECTION */}
            {activeSection === 'wishlist' && (
              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#172338]">
                    <Heart className="h-5 w-5 text-[#FF4208]" aria-hidden="true" />
                    <span>Saved Wishlist ({wishlistItems.length})</span>
                  </h2>
                  <Link
                    to="/wishlist"
                    className="text-xs font-semibold text-[#0369A1] hover:underline sm:text-sm"
                  >
                    Open full wishlist →
                  </Link>
                </div>

                {wishlistItems.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-5 py-10 text-center">
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-orange-50 text-[#FF4208]">
                      <Heart className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <p className="mt-3 text-sm font-bold text-[#172338]">Your wishlist is empty</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Save purifiers or filtration spares while browsing so you can compare and order later.
                    </p>
                    <Link
                      to="/products"
                      className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#075985]"
                    >
                      <span>Browse products</span>
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {wishlistItems.map((item) => (
                      <article
                        key={item.slug}
                        className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4"
                      >
                        <div className="flex gap-3">
                          <Link
                            to={`/products/${item.slug}`}
                            className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50/60 p-1.5"
                          >
                            <img
                              src={item.imageUrl || '/images/cat-domestic.webp'}
                              alt={item.imageAlt}
                              className="h-full w-full object-contain"
                            />
                          </Link>
                          <div className="min-w-0 flex-1">
                            <Link
                              to={`/products/${item.slug}`}
                              className="line-clamp-2 text-sm font-bold text-[#172338] hover:text-[#0369A1]"
                            >
                              {item.name}
                            </Link>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {item.brandName}
                              {item.sku ? ` • SKU: ${item.sku}` : ''}
                            </p>
                            <p className="mt-1.5 font-display text-sm font-bold text-[#172338]">
                              {item.unitPrice != null
                                ? formatInr(item.unitPrice)
                                : 'Price on enquiry'}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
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
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0369A1] px-3 py-2 text-xs font-semibold text-white hover:bg-[#075985]"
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
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-400 hover:border-[#FF4208]/40 hover:bg-orange-50 hover:text-[#FF4208]"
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
              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
                <div className="border-b border-slate-100 pb-4">
                  <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#172338]">
                    <KeyRound className="h-5 w-5 text-[#0369A1]" aria-hidden="true" />
                    <span>Account Security</span>
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Update your password to keep your Auro Water account protected.
                  </p>
                </div>

                {passwordMsg && (
                  <div
                    role="status"
                    className={`mt-4 flex items-center gap-2 rounded-xl border p-3 text-xs ${
                      passwordMsg.type === 'ok'
                        ? 'border-[#009B1C]/30 bg-[#ECFDF0] text-[#007B16]'
                        : 'border-[#FF4208]/30 bg-orange-50 text-[#C93000]'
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
                      className="block text-xs font-semibold text-slate-700"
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
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-10 text-sm text-[#172338] focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword((p) => !p)}
                        aria-label={showCurrentPassword ? 'Hide current password' : 'Show current password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700"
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
                      className="block text-xs font-semibold text-slate-700"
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
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-10 text-sm text-[#172338] focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((p) => !p)}
                        aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700"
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
                    className="inline-flex items-center justify-center rounded-xl bg-[#0F2942] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#172338] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2 disabled:opacity-60"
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
  );
}

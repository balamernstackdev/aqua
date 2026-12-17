import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  LogOut,
  MessageSquare,
  Package,
  ShieldCheck,
  ShoppingCart,
  User,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';
import { usePageMeta } from '@/lib/usePageMeta';

interface OrderDetailItem {
  id: number;
  productName: string;
  productSlug: string;
  variantLabel: string | null;
  sku: string | null;
  quantity: number;
  unitPrice: number | null;
  lineTotal: number | null;
}

interface ExpandedOrderDetail {
  orderNumber: string;
  shippingAddress: string;
  cityArea: string;
  pincode: string;
  paymentStatus: string;
  notes: string | null;
  items: OrderDetailItem[];
}

export function SignInPage() {
  usePageMeta(
    'Sign In',
    'Sign in to your Auro Water customer or administrator account.',
    '/auth/signin',
    { noIndex: true }
  );
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setUserDirect, refreshAuth } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Sign in failed. Please check your credentials.');
        return;
      }
      setUserDirect(data.user);
      await refreshAuth();

      const redirectTo = searchParams.get('redirect');
      if (redirectTo && redirectTo.startsWith('/') && !redirectTo.startsWith('//')) {
        if (redirectTo.startsWith('/admin') && data.user?.role !== 'admin') {
          navigate('/account');
        } else {
          navigate(redirectTo);
        }
      } else if (data.user?.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/account');
      }
    } catch {
      setError('Unable to reach backend server. Ensure Express API is running.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4FF] px-3 py-1 text-xs font-semibold text-[#0061FE]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Customer &amp; Admin Portal</span>
        </div>
        <h1 className="mt-3 font-display text-2xl font-bold text-slate-950">Sign In to Auro Water</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Access your customer orders, enquiries, and checkout—or sign in as an administrator to manage the catalogue.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-xl border border-[#FF4208]/30 bg-orange-50 p-3.5 text-xs text-slate-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4208]" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="si-email" className="block text-xs font-semibold text-slate-700">
              Email Address
            </label>
            <input
              id="si-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20"
            />
          </div>
          <div>
            <label htmlFor="si-pass" className="block text-xs font-semibold text-slate-700">
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="si-pass"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 pr-10 text-sm focus:border-[#0061FE] focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0061FE] px-5 py-3 text-sm font-semibold text-white hover:bg-[#004AC4] disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-600">
          New customer on Auro Water?{' '}
          <Link to="/auth/signup" className="font-semibold text-[#0061FE] hover:underline">
            Create a customer account
          </Link>
        </p>
      </div>
    </div>
  );
}

export function SignUpPage() {
  usePageMeta(
    'Sign Up',
    'Create a customer account on Auro Water for COD checkout, order history, and product enquiries.',
    '/auth/signup',
    { noIndex: true }
  );
  const navigate = useNavigate();
  const { setUserDirect, refreshAuth } = useAuth();
  const [accountType, setAccountType] = useState<'individual' | 'b2b'>('individual');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [cityArea, setCityArea] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    if (password.length < 8) {
      setFieldErrors({ password: 'Password must be at least 8 characters long.' });
      setError('Please check the highlighted fields.');
      return;
    }
    if (password !== confirmPassword) {
      setFieldErrors({ confirmPassword: 'Passwords do not match.' });
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          mobileNumber,
          cityArea,
          accountType,
          companyName: accountType === 'b2b' ? companyName : '',
          gstNumber: accountType === 'b2b' ? gstNumber : '',
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setError(data.error || 'Could not create your account.');
        return;
      }
      setUserDirect(data.user);
      await refreshAuth();
      navigate('/account');
    } catch {
      setError('Unable to reach backend server. Ensure Express API is running.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF0] px-3 py-1 text-xs font-semibold text-[#007B16]">
          <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Customer Registration</span>
        </div>
        <h1 className="mt-3 font-display text-2xl font-bold text-slate-950">Create an Account</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Sign up as a customer for faster Cash on Delivery (COD) checkout, saved details, and order tracking.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setAccountType('individual')}
            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
              accountType === 'individual'
                ? 'border-[#0061FE] bg-[#EEF4FF] text-[#0061FE]'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <User className="h-4 w-4" />
            <span>Individual / Home</span>
          </button>
          <button
            type="button"
            onClick={() => setAccountType('b2b')}
            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
              accountType === 'b2b'
                ? 'border-[#009B1C] bg-[#ECFDF0] text-[#007B16]'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Building2 className="h-4 w-4" />
            <span>Business / Commercial</span>
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-xl border border-[#FF4208]/30 bg-orange-50 p-3.5 text-xs text-slate-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4208]" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="su-name" className="block text-xs font-semibold text-slate-700">
                Full Name *
              </label>
              <input
                id="su-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none"
              />
              {fieldErrors.fullName && (
                <p className="mt-1 text-xs text-[#FF4208]">{fieldErrors.fullName}</p>
              )}
            </div>
            <div>
              <label htmlFor="su-mobile" className="block text-xs font-semibold text-slate-700">
                Mobile Number *
              </label>
              <input
                id="su-mobile"
                type="tel"
                required
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none"
              />
              {fieldErrors.mobileNumber && (
                <p className="mt-1 text-xs text-[#FF4208]">{fieldErrors.mobileNumber}</p>
              )}
            </div>
            <div>
              <label htmlFor="su-email" className="block text-xs font-semibold text-slate-700">
                Email Address *
              </label>
              <input
                id="su-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-[#FF4208]">{fieldErrors.email}</p>
              )}
            </div>
            <div>
              <label htmlFor="su-city" className="block text-xs font-semibold text-slate-700">
                City / Area
              </label>
              <input
                id="su-city"
                type="text"
                value={cityArea}
                onChange={(e) => setCityArea(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none"
              />
            </div>
          </div>

          {accountType === 'b2b' && (
            <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
              <div>
                <label htmlFor="su-co" className="block text-xs font-semibold text-slate-700">
                  Company / Organization Name
                </label>
                <input
                  id="su-co"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="su-gst" className="block text-xs font-semibold text-slate-700">
                  GSTIN (Optional)
                </label>
                <input
                  id="su-gst"
                  type="text"
                  value={gstNumber}
                  onChange={(e) => setGstNumber(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm uppercase"
                />
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="su-pass" className="block text-xs font-semibold text-slate-700">
                Password (min 8 chars) *
              </label>
              <div className="relative mt-1.5">
                <input
                  id="su-pass"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 pr-9 text-sm focus:border-[#0061FE] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-[#FF4208]">{fieldErrors.password}</p>
              )}
            </div>
            <div>
              <label htmlFor="su-cpass" className="block text-xs font-semibold text-slate-700">
                Confirm Password *
              </label>
              <input
                id="su-cpass"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none"
              />
              {fieldErrors.confirmPassword && (
                <p className="mt-1 text-xs text-[#FF4208]">{fieldErrors.confirmPassword}</p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0061FE] px-5 py-3 text-sm font-semibold text-white hover:bg-[#004AC4] disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" />
            <span>{submitting ? 'Creating Account...' : 'Create Customer Account'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-600">
          Already have an account?{' '}
          <Link to="/auth/signin" className="font-semibold text-[#0061FE] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export function AccountPage() {
  usePageMeta(
    'My Account',
    'Manage your Auro Water profile, password, orders, and product enquiries.',
    '/account',
    { noIndex: true }
  );
  const navigate = useNavigate();
  const { user, isAdmin, orders, enquiries, loading, signOut, refreshAuth, setUserDirect } = useAuth();

  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [cityArea, setCityArea] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [orderDetailsMap, setOrderDetailsMap] = useState<Record<string, ExpandedOrderDetail>>({});

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName);
    setMobileNumber(user.mobileNumber);
    setCityArea(user.cityArea || '');
    setCompanyName(user.companyName || '');
    setGstNumber(user.gstNumber || '');
  }, [user]);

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
      setProfileMsg({ type: 'ok', text: data.message || 'Profile updated.' });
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
      setPasswordMsg({ type: 'ok', text: data.message || 'Password updated.' });
    } catch {
      setPasswordMsg({ type: 'err', text: 'Network error while updating password.' });
    } finally {
      setPasswordSaving(false);
    }
  }

  async function toggleOrderDetail(orderNumber: string) {
    if (expandedOrder === orderNumber) {
      setExpandedOrder(null);
      return;
    }
    setExpandedOrder(orderNumber);
    if (orderDetailsMap[orderNumber]) return;

    try {
      const res = await apiFetch(`/api/auth/orders/${encodeURIComponent(orderNumber)}`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        if (data.order) {
          setOrderDetailsMap((prev) => ({ ...prev, [orderNumber]: data.order }));
        }
      }
    } catch {
      // ignore transient error
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-slate-600">
        Loading your account...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-card">
          <User className="mx-auto h-10 w-10 text-[#0061FE]" />
          <h1 className="mt-4 font-display text-2xl font-bold text-slate-950">Sign In Required</h1>
          <p className="mt-2 text-sm text-slate-600">
            Sign in or create an account to view your orders, enquiries, and profile settings.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/auth/signin"
              className="rounded-lg bg-[#0061FE] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Sign In
            </Link>
            <Link
              to="/auth/signup"
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-800"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-semibold ${
                isAdmin ? 'bg-[#172338] text-[#FFD101]' : 'bg-[#EEF4FF] text-[#0061FE]'
              }`}
            >
              {isAdmin ? 'Administrator Role' : 'Customer Role'}
            </span>
            <span className="inline-flex rounded-full bg-slate-100 px-3 py-0.5 text-xs font-medium text-slate-700">
              {user.accountType === 'b2b' ? 'Business / Commercial' : 'Individual / Home'}
            </span>
          </div>
          <h1 className="mt-2 break-words font-display text-2xl font-bold text-slate-950 sm:text-3xl">{user.fullName}</h1>
          <p className="mt-0.5 break-all text-sm text-slate-600 sm:break-normal">
            {user.email} • {user.mobileNumber}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0061FE] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#004AC4]"
            >
              <ShieldCheck className="h-4 w-4" /> Admin Console
            </Link>
          )}
          <Link
            to="/cart"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-[#0061FE]"
          >
            <ShoppingCart className="h-4 w-4" /> Cart
          </Link>
          <button
            type="button"
            onClick={async () => {
              await signOut();
              navigate('/');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-[#FF4208] hover:text-[#FF4208]"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: Orders & Enquiries */}
        <div className="min-w-0 space-y-6 sm:space-y-8 lg:col-span-7">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <Package className="h-5 w-5 text-[#0061FE]" /> Your Orders ({orders.length})
            </h2>
            {orders.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                No orders placed yet.{' '}
                <Link to="/products" className="font-semibold text-[#0061FE] hover:underline">
                  Browse products
                </Link>
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {orders.map((o) => {
                  const isOpen = expandedOrder === o.orderNumber;
                  const detail = orderDetailsMap[o.orderNumber];
                  return (
                    <li key={o.id} className="py-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <div>
                          <p className="font-mono font-bold text-slate-900">{o.orderNumber}</p>
                          <p className="text-xs text-slate-500">
                            {o.itemCount} {o.itemCount === 1 ? 'item' : 'items'} •{' '}
                            {o.paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : 'B2B Invoice'}
                            {o.subtotalAmount != null
                              ? ` • INR ${o.subtotalAmount.toLocaleString('en-IN')}`
                              : ''}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            Placed on {new Date(o.createdAt).toLocaleDateString('en-IN')}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-[#ECFDF0] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#007B16]">
                            {o.orderStatus}
                          </span>
                          <button
                            type="button"
                            onClick={() => void toggleOrderDetail(o.orderNumber)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0061FE]"
                          >
                            <span>{isOpen ? 'Hide' : 'Details'}</span>
                            {isOpen ? (
                              <ChevronUp className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      {isOpen && (
                        <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs">
                          {!detail ? (
                            <p className="text-slate-500">Loading order items...</p>
                          ) : (
                            <div className="space-y-2.5">
                              <p className="text-slate-600">
                                <strong>Delivery:</strong> {detail.shippingAddress}, {detail.cityArea}{' '}
                                ({detail.pincode})
                              </p>
                              <ul className="divide-y divide-slate-200/80 border-t border-slate-200 pt-2">
                                {detail.items.map((it) => (
                                  <li
                                    key={it.id}
                                    className="flex items-center justify-between gap-2 py-1.5"
                                  >
                                    <div>
                                      <Link
                                        to={`/products/${it.productSlug}`}
                                        className="font-semibold text-slate-900 hover:text-[#0061FE]"
                                      >
                                        {it.productName}
                                      </Link>
                                      {it.variantLabel && (
                                        <span className="ml-1.5 rounded bg-[#EEF4FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#0061FE]">
                                          {it.variantLabel}
                                        </span>
                                      )}
                                      <p className="text-[11px] text-slate-500">
                                        Qty: {it.quantity}
                                        {it.sku ? ` • SKU: ${it.sku}` : ''}
                                      </p>
                                    </div>
                                    <span className="font-semibold text-slate-800">
                                      {it.lineTotal != null
                                        ? `INR ${it.lineTotal.toLocaleString('en-IN')}`
                                        : 'Confirm'}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <MessageSquare className="h-5 w-5 text-[#009B1C]" /> Your Enquiries ({enquiries.length})
            </h2>
            {enquiries.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                No enquiries submitted while signed in.{' '}
                <Link to="/enquiry" className="font-semibold text-[#0061FE] hover:underline">
                  Get product guidance
                </Link>
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {enquiries.map((enq) => (
                  <li key={enq.id} className="flex items-start justify-between gap-3 py-3 text-sm">
                    <div>
                      <p className="font-semibold text-slate-900">
                        {enq.productName || enq.intendedUse}
                      </p>
                      <p className="text-xs text-slate-500">
                        {enq.intendedUse} • {enq.cityArea} •{' '}
                        {new Date(enq.createdAt).toLocaleDateString('en-IN')}
                      </p>
                      {enq.message && (
                        <p className="mt-1 line-clamp-2 text-xs text-slate-600">{enq.message}</p>
                      )}
                    </div>
                    <span className="shrink-0 rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#0061FE]">
                      {enq.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Right: Profile & Password Management */}
        <div className="min-w-0 space-y-6 lg:col-span-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <User className="h-5 w-5 text-[#0061FE]" /> Profile Details
            </h2>

            {profileMsg && (
              <div
                className={`mt-4 flex items-center gap-2 rounded-xl border p-3 text-xs ${
                  profileMsg.type === 'ok'
                    ? 'border-[#009B1C]/30 bg-[#ECFDF0] text-[#007B16]'
                    : 'border-[#FF4208]/30 bg-orange-50 text-[#C93000]'
                }`}
              >
                {profileMsg.type === 'ok' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{profileMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0061FE] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0061FE] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">City / Area</label>
                <input
                  type="text"
                  value={cityArea}
                  onChange={(e) => setCityArea(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0061FE] focus:outline-none"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Company Name</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0061FE] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">GSTIN</label>
                  <input
                    type="text"
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase focus:border-[#0061FE] focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={profileSaving}
                className="w-full rounded-lg bg-[#0061FE] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#004AC4] disabled:opacity-60"
              >
                {profileSaving ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <KeyRound className="h-5 w-5 text-slate-700" /> Change Password
            </h2>

            {passwordMsg && (
              <div
                className={`mt-4 flex items-center gap-2 rounded-xl border p-3 text-xs ${
                  passwordMsg.type === 'ok'
                    ? 'border-[#009B1C]/30 bg-[#ECFDF0] text-[#007B16]'
                    : 'border-[#FF4208]/30 bg-orange-50 text-[#C93000]'
                }`}
              >
                {passwordMsg.type === 'ok' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{passwordMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Current Password</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0061FE] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  New Password (min 8 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0061FE] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={passwordSaving}
                className="w-full rounded-lg border border-slate-300 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                {passwordSaving ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}

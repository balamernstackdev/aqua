import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Award,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Heart,
  KeyRound,
  LogIn,
  LogOut,
  MessageSquare,
  Package,
  ShieldCheck,
  ShoppingCart,
  Truck,
  User,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';
import { formatInr } from '@/lib/currency';
import { usePageMeta } from '@/lib/usePageMeta';
import { AccountAddressesSection } from '@/components/AccountAddressesSection';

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
  razorpayPaymentId?: string | null;
  paidAt?: string | null;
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
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail, password, rememberMe }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Sign in failed. Please check your credentials.');
        return;
      }
      setUserDirect(data.user);
      setSuccessMsg('Signed in successfully. Redirecting...');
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
    <section aria-label="Sign in to Auro Water" className="mx-auto max-w-[1440px] px-4 pt-2 pb-8 sm:px-6 sm:pt-2.5 sm:pb-10 lg:px-8">
      <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_12px_36px_rgba(23,35,56,0.06)] lg:grid-cols-12">
        {/* Left Panel: Clean Copy, Unobstructed Purifier Image & Trust Points */}
        <div className="flex flex-col justify-between gap-5 border-b border-[#CBE4F2] bg-gradient-to-b from-[#EDF8FD] via-[#E2F3FB] to-[#D7EEF9] p-6 sm:p-8 lg:col-span-7 lg:border-b-0 lg:border-r lg:p-10">
          <div>
            <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-[#172338] sm:text-4xl">
              Better water starts here
            </h1>
            <svg
              aria-hidden="true"
              viewBox="0 0 180 12"
              fill="none"
              className="mt-1.5 h-3 w-44 text-[#009B1C]"
            >
              <path
                d="M2 8.5C46 2.5 118 1.5 178 6"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#334155]">
              Trusted RO and water-treatment solutions for Indian homes and businesses. Pure, safe
              and great-tasting water, every day.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/90 bg-white/80 shadow-sm">
            <img
              src="/images/login-hero.webp"
              alt="Modern Auro Water wall-mounted RO purifier above a glass of fresh drinking water in a sunlit kitchen"
              className="h-56 w-full object-cover object-center sm:h-64 lg:h-72"
            />
          </div>

          <ul className="grid grid-cols-1 gap-3 rounded-2xl border border-white/95 bg-white/95 p-4 shadow-sm sm:grid-cols-3">
            {[
              { label: 'Genuine Products', icon: ShieldCheck },
              { label: 'Pan-India Delivery', icon: Truck },
              { label: 'Expert Support', icon: Award },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.label} className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF0] text-[#009B1C] ring-1 ring-[#009B1C]/20">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold leading-snug text-[#172338]">
                    {item.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Right Panel: Full-Panel Clean White Sign-In Form */}
        <div className="flex flex-col justify-center border-t border-slate-200/80 bg-white p-6 sm:p-8 lg:col-span-5 lg:border-l lg:border-t-0 lg:px-10 lg:py-10">
          <div className="w-full">
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#172338] sm:text-[1.85rem]">
                Welcome back
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Access your customer orders, enquiries, and checkouts.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2 rounded-xl border border-[#FF4208]/30 bg-orange-50 p-3.5 text-xs text-slate-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4208]" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="mt-5 flex items-start gap-2 rounded-xl border border-[#009B1C]/30 bg-[#ECFDF0] p-3.5 text-xs text-[#007B16]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label htmlFor="si-email" className="block text-xs font-semibold text-[#172338]">
                  Email Address
                </label>
                <input
                  id="si-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-[#172338] placeholder:text-slate-400 transition-colors focus:border-[#0369A1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
                />
              </div>

              <div>
                <label htmlFor="si-pass" className="block text-xs font-semibold text-[#172338]">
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
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 pr-10 text-sm text-[#172338] placeholder:text-slate-400 transition-colors focus:border-[#0369A1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5 text-xs">
                <label className="inline-flex cursor-pointer items-center gap-2 text-slate-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-[#0369A1] focus:ring-2 focus:ring-[#0369A1]/30"
                  />
                  <span>Remember me</span>
                </label>

                <Link
                  to="/enquiry"
                  title="Self-service password reset is not configured yet; submit a support request via our enquiry page."
                  className="font-semibold text-[#0369A1] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                >
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0369A1] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2 disabled:opacity-60"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>{submitting ? 'Signing in...' : 'Sign in'}</span>
              </button>
            </form>

            <p className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-slate-600">
              New to Auro Water?{' '}
              <Link
                to="/auth/signup"
                className="font-semibold text-[#0369A1] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
              >
                Create a customer account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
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
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  function clearFieldError(field: string) {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function validateForm(): Record<string, string> {
    const errors: Record<string, string> = {};
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedMobile = mobileNumber.trim();
    const mobileDigits = trimmedMobile.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      errors.fullName = 'Please enter your full name.';
    }
    if (!trimmedMobile) {
      errors.mobileNumber = 'Please enter your mobile number.';
    } else if (mobileDigits.length < 7 || mobileDigits.length > 15) {
      errors.mobileNumber = 'Mobile number must have 7 to 15 digits.';
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters long.';
    }
    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    if (!agreedToTerms) {
      errors.terms = 'Please agree to the Terms & Conditions and Privacy Policy.';
    }

    return errors;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setError(
        validationErrors.confirmPassword && Object.keys(validationErrors).length === 1
          ? validationErrors.confirmPassword
          : 'Please check the highlighted fields.'
      );
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          mobileNumber: mobileNumber.trim(),
          cityArea: cityArea.trim(),
          accountType,
          companyName: accountType === 'b2b' ? companyName.trim() : '',
          gstNumber: accountType === 'b2b' ? gstNumber.trim() : '',
          password,
          acceptedTerms: agreedToTerms,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.fieldErrors) {
          const mappedErrors = { ...data.fieldErrors } as Record<string, string>;
          if (mappedErrors.acceptedTerms && !mappedErrors.terms) {
            mappedErrors.terms = mappedErrors.acceptedTerms;
          }
          setFieldErrors(mappedErrors);
        }
        setError(data.error || 'Could not create your account.');
        return;
      }
      setUserDirect(data.user);
      setSuccessMsg('Account created successfully. Redirecting to your account...');
      await refreshAuth();
      navigate('/account');
    } catch {
      setError('Unable to reach backend server. Ensure Express API is running.');
    } finally {
      setSubmitting(false);
    }
  }

  const inputBaseClass =
    'mt-1 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#172338] transition-colors focus:bg-white focus:outline-none focus:ring-2';
  const getInputStateClass = (hasError: boolean) =>
    hasError
      ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
      : 'border-slate-200 hover:border-slate-300 focus:border-[#0369A1] focus:ring-[#0369A1]/20';

  return (
    <section
      aria-label="Customer registration"
      className="bg-white pt-2 pb-8 sm:pt-2.5 sm:pb-10"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_12px_36px_rgba(23,35,56,0.06)]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Panel: Auro Water Brand, Purifier Visual & Customer Benefits */}
            <div className="flex flex-col justify-between gap-4 border-b border-[#CBE4F2] bg-gradient-to-b from-[#EDF8FD] via-[#E2F3FB] to-[#D7EEF9] p-6 sm:p-7 lg:col-span-5 lg:border-b-0 lg:border-r lg:p-8">
              <div className="text-center lg:text-left">
                <div className="inline-flex flex-col items-center lg:items-start">
                  <span className="font-display text-2xl font-extrabold italic tracking-tight text-[#172338]">
                    Auro Water
                  </span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 132 10"
                    fill="none"
                    className="mt-0.5 h-2.5 w-32"
                  >
                    <path
                      d="M2 6.5C34 1.5 84 1.5 130 5.5"
                      stroke="#0369A1"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M18 8.5C50 4.5 92 4.5 124 7.5"
                      stroke="#009B1C"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeOpacity="0.85"
                    />
                  </svg>
                </div>

                <h2 className="mt-3 font-display text-xl font-extrabold leading-snug tracking-tight text-[#172338] sm:text-2xl">
                  Pure, Safe &amp; Healthy Drinking Water at Home
                </h2>
              </div>

              <div className="overflow-hidden rounded-2xl border border-white/80 bg-white/60 shadow-sm">
                <img
                  src="/images/signup-purifier.webp"
                  alt="Modern Auro Water countertop purifier pouring fresh drinking water into a glass"
                  className="h-44 w-full object-cover object-center sm:h-52 lg:h-56"
                />
              </div>

              <div className="rounded-2xl border border-white/95 bg-white/95 p-4 shadow-sm">
                <ul className="space-y-2.5">
                  <li className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF0] text-[#009B1C] ring-1 ring-[#009B1C]/20">
                      <Truck className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold leading-snug text-[#172338] sm:text-sm">
                      Faster Cash on Delivery Checkout
                    </span>
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF0] text-[#009B1C] ring-1 ring-[#009B1C]/20">
                      <UserCheck className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold leading-snug text-[#172338] sm:text-sm">
                      Save Your Details for Future Orders
                    </span>
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF0] text-[#009B1C] ring-1 ring-[#009B1C]/20">
                      <Package className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold leading-snug text-[#172338] sm:text-sm">
                      Track Your Orders in Real Time
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Right Panel: Customer Registration Form */}
            <div className="p-6 sm:p-8 lg:col-span-7 lg:px-10 lg:py-8">
              {/* <div className="inline-flex items-center gap-1.5 rounded-full border border-[#009B1C]/20 bg-[#ECFDF0] px-3.5 py-1 text-xs font-semibold text-[#007B16]">
                <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Customer Registration</span>
              </div> */}

              <h1 className="mt-2.5 font-display text-2xl font-extrabold tracking-tight text-[#172338] sm:text-[1.85rem]">
                Create an Account
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Sign up as a customer for faster Cash on Delivery (COD) checkout, saved details, and
                order tracking.
              </p>

              {/* Account Type Selector */}
              <div
                role="group"
                aria-label="Account type"
                className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                <button
                  type="button"
                  aria-pressed={accountType === 'individual'}
                  onClick={() => setAccountType('individual')}
                  className={`flex items-center justify-center gap-2 rounded-xl border-2 px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2 ${accountType === 'individual'
                    ? 'border-[#0369A1] bg-[#E0F2FE]/80 text-[#0369A1] shadow-sm'
                    : 'border-slate-200 bg-white text-[#172338] hover:border-slate-300 hover:bg-slate-50'
                    }`}
                >
                  <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Individual / Home</span>
                </button>

                <button
                  type="button"
                  aria-pressed={accountType === 'b2b'}
                  onClick={() => setAccountType('b2b')}
                  className={`flex items-center justify-center gap-2 rounded-xl border-2 px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2 ${accountType === 'b2b'
                    ? 'border-[#009B1C] bg-[#ECFDF0]/90 text-[#007B16] shadow-sm'
                    : 'border-slate-200 bg-white text-[#172338] hover:border-slate-300 hover:bg-slate-50'
                    }`}
                >
                  <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Business / Commercial</span>
                </button>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#DC2626]/30 bg-red-50 p-3.5 text-xs font-medium text-[#991B1B]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              {successMsg && (
                <div
                  role="status"
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#009B1C]/30 bg-[#ECFDF0] p-3.5 text-xs font-medium text-[#007B16]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{successMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3.5">
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="su-name" className="block text-xs font-semibold text-[#172338]">
                      Full Name <span className="text-[#C93000]" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="su-name"
                      name="fullName"
                      type="text"
                      required
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        clearFieldError('fullName');
                      }}
                      aria-invalid={Boolean(fieldErrors.fullName)}
                      aria-describedby={fieldErrors.fullName ? 'su-name-error' : undefined}
                      className={`${inputBaseClass} ${getInputStateClass(Boolean(fieldErrors.fullName))}`}
                    />
                    {fieldErrors.fullName && (
                      <p id="su-name-error" role="alert" className="mt-1 text-xs font-medium text-[#C93000]">
                        {fieldErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="su-mobile" className="block text-xs font-semibold text-[#172338]">
                      Mobile Number <span className="text-[#C93000]" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="su-mobile"
                      name="mobileNumber"
                      type="tel"
                      inputMode="tel"
                      required
                      autoComplete="tel"
                      value={mobileNumber}
                      onChange={(e) => {
                        setMobileNumber(e.target.value);
                        clearFieldError('mobileNumber');
                      }}
                      aria-invalid={Boolean(fieldErrors.mobileNumber)}
                      aria-describedby={fieldErrors.mobileNumber ? 'su-mobile-error' : undefined}
                      className={`${inputBaseClass} ${getInputStateClass(Boolean(fieldErrors.mobileNumber))}`}
                    />
                    {fieldErrors.mobileNumber && (
                      <p id="su-mobile-error" role="alert" className="mt-1 text-xs font-medium text-[#C93000]">
                        {fieldErrors.mobileNumber}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="su-email" className="block text-xs font-semibold text-[#172338]">
                      Email Address <span className="text-[#C93000]" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="su-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearFieldError('email');
                      }}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'su-email-error' : undefined}
                      className={`${inputBaseClass} ${getInputStateClass(Boolean(fieldErrors.email))}`}
                    />
                    {fieldErrors.email && (
                      <p id="su-email-error" role="alert" className="mt-1 text-xs font-medium text-[#C93000]">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="su-city" className="block text-xs font-semibold text-[#172338]">
                      City / Area
                    </label>
                    <input
                      id="su-city"
                      name="cityArea"
                      type="text"
                      autoComplete="address-level2"
                      value={cityArea}
                      onChange={(e) => {
                        setCityArea(e.target.value);
                        clearFieldError('cityArea');
                      }}
                      aria-invalid={Boolean(fieldErrors.cityArea)}
                      aria-describedby={fieldErrors.cityArea ? 'su-city-error' : undefined}
                      className={`${inputBaseClass} ${getInputStateClass(Boolean(fieldErrors.cityArea))}`}
                    />
                    {fieldErrors.cityArea && (
                      <p id="su-city-error" role="alert" className="mt-1 text-xs font-medium text-[#C93000]">
                        {fieldErrors.cityArea}
                      </p>
                    )}
                  </div>
                </div>

                {accountType === 'b2b' && (
                  <div className="grid grid-cols-1 gap-3.5 rounded-xl border border-[#009B1C]/25 bg-[#F4FBF6] p-3.5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="su-co" className="block text-xs font-semibold text-[#172338]">
                        Company / Organization Name
                      </label>
                      <input
                        id="su-co"
                        name="companyName"
                        type="text"
                        autoComplete="organization"
                        value={companyName}
                        onChange={(e) => {
                          setCompanyName(e.target.value);
                          clearFieldError('companyName');
                        }}
                        className={`${inputBaseClass} ${getInputStateClass(Boolean(fieldErrors.companyName))}`}
                      />
                    </div>
                    <div>
                      <label htmlFor="su-gst" className="block text-xs font-semibold text-[#172338]">
                        GSTIN (Optional)
                      </label>
                      <input
                        id="su-gst"
                        name="gstNumber"
                        type="text"
                        value={gstNumber}
                        onChange={(e) => {
                          setGstNumber(e.target.value);
                          clearFieldError('gstNumber');
                        }}
                        className={`${inputBaseClass} uppercase ${getInputStateClass(Boolean(fieldErrors.gstNumber))}`}
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="su-pass" className="block text-xs font-semibold text-[#172338]">
                      Password (min 8 chars) <span className="text-[#C93000]" aria-hidden="true">*</span>
                    </label>
                    <div className="relative mt-1">
                      <input
                        id="su-pass"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          clearFieldError('password');
                        }}
                        aria-invalid={Boolean(fieldErrors.password)}
                        aria-describedby={fieldErrors.password ? 'su-pass-error' : undefined}
                        className={`w-full rounded-xl border bg-white px-3.5 py-2.5 pr-10 text-sm text-[#172338] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${getInputStateClass(
                          Boolean(fieldErrors.password)
                        )}`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        aria-pressed={showPassword}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 transition-colors hover:text-[#172338] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    {fieldErrors.password && (
                      <p id="su-pass-error" role="alert" className="mt-1 text-xs font-medium text-[#C93000]">
                        {fieldErrors.password}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="su-cpass" className="block text-xs font-semibold text-[#172338]">
                      Confirm Password <span className="text-[#C93000]" aria-hidden="true">*</span>
                    </label>
                    <div className="relative mt-1">
                      <input
                        id="su-cpass"
                        name="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          clearFieldError('confirmPassword');
                        }}
                        aria-invalid={Boolean(fieldErrors.confirmPassword)}
                        aria-describedby={fieldErrors.confirmPassword ? 'su-cpass-error' : undefined}
                        className={`w-full rounded-xl border bg-white px-3.5 py-2.5 pr-10 text-sm text-[#172338] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${getInputStateClass(
                          Boolean(fieldErrors.confirmPassword)
                        )}`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                        aria-pressed={showConfirmPassword}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 transition-colors hover:text-[#172338] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    {fieldErrors.confirmPassword && (
                      <p id="su-cpass-error" role="alert" className="mt-1 text-xs font-medium text-[#C93000]">
                        {fieldErrors.confirmPassword}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex items-start gap-2.5 pt-0.5">
                    <input
                      id="su-terms"
                      type="checkbox"
                      checked={agreedToTerms}
                      onChange={(e) => {
                        setAgreedToTerms(e.target.checked);
                        clearFieldError('terms');
                      }}
                      aria-invalid={Boolean(fieldErrors.terms)}
                      aria-describedby={fieldErrors.terms ? 'su-terms-error' : undefined}
                      className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 text-[#0369A1] focus:ring-2 focus:ring-[#0369A1]/30 focus:ring-offset-1"
                    />
                    <p className="text-xs leading-relaxed text-slate-700">
                      <label htmlFor="su-terms" className="cursor-pointer">
                        I agree to the{' '}
                      </label>
                      <Link
                        to="/terms"
                        className="font-semibold text-[#0369A1] underline underline-offset-2 hover:text-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                      >
                        Terms &amp; Conditions
                      </Link>{' '}
                      <label htmlFor="su-terms" className="cursor-pointer">
                        and{' '}
                      </label>
                      <Link
                        to="/privacy-policy"
                        className="font-semibold text-[#0369A1] underline underline-offset-2 hover:text-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                      >
                        Privacy Policy
                      </Link>
                      .
                    </p>
                  </div>
                  {fieldErrors.terms && (
                    <p id="su-terms-error" role="alert" className="mt-1.5 text-xs font-medium text-[#C93000]">
                      {fieldErrors.terms}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0369A1] px-5 py-3 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(3,105,161,0.22)] transition-colors hover:bg-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {submitting ? 'Creating Customer Account...' : 'Create Customer Account'}
                  </span>
                </button>
              </form>

              <p className="mt-4 text-center text-xs text-slate-600 sm:text-sm">
                Already have an account?{' '}
                <Link
                  to="/auth/signin"
                  className="font-semibold text-[#0369A1] underline underline-offset-2 hover:text-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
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
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <BrandLoader label="Loading your account..." />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-card">
          <User className="mx-auto h-10 w-10 text-[#0369A1]" />
          <h1 className="mt-4 font-display text-2xl font-bold text-slate-950">Sign In Required</h1>
          <p className="mt-2 text-sm text-slate-600">
            Sign in or create an account to view your orders, enquiries, and profile settings.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/auth/signin"
              className="rounded-lg bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white"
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
    <div className="mx-auto max-w-[1440px] px-4 pt-2 pb-8 sm:px-6 sm:pt-2.5 sm:pb-10 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="min-w-0">
          <h1 className="break-words font-display text-2xl font-bold text-slate-950 sm:text-3xl">{user.fullName}</h1>
          <p className="mt-0.5 break-all text-sm text-slate-600 sm:break-normal">
            {user.email} • {user.mobileNumber}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0369A1] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#075985]"
            >
              <ShieldCheck className="h-4 w-4" /> Admin Console
            </Link>
          )}
          <Link
            to="/wishlist"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-[#FF4208] hover:text-[#FF4208]"
          >
            <Heart className="h-4 w-4 text-[#FF4208]" /> Wishlist
          </Link>
          <Link
            to="/cart"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-[#0369A1]"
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
              <Package className="h-5 w-5 text-[#0369A1]" /> Your Orders ({orders.length})
            </h2>
            {orders.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                No orders placed yet.{' '}
                <Link to="/products" className="font-semibold text-[#0369A1] hover:underline">
                  Browse products
                </Link>
              </p>
            ) : (
              <ul className="mt-4 space-y-4">
                {orders.map((o) => {
                  const isOpen = expandedOrder === o.orderNumber;
                  const detail = orderDetailsMap[o.orderNumber];
                  const orderItems = o.itemsPreview ?? [];
                  return (
                    <li
                      key={o.id}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors hover:border-slate-300"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-4 py-3 text-sm">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-mono font-bold text-slate-900">{o.orderNumber}</p>
                            <span className="rounded-full bg-[#ECFDF0] px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#007B16]">
                              {o.orderStatus}
                            </span>
                            {o.paymentStatus && (
                              <span className="rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[#0369A1]">
                                {o.paymentStatus.replace(/_/g, ' ')}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-slate-500">
                            {o.itemCount} {o.itemCount === 1 ? 'item' : 'items'} •{' '}
                            {o.paymentMethod === 'cod'
                              ? 'Cash on Delivery (COD)'
                              : o.paymentMethod === 'razorpay'
                                ? 'Online (Razorpay)'
                                : 'B2B Invoice'}
                            {' • '}Placed on {new Date(o.createdAt).toLocaleDateString('en-IN')}
                          </p>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <div className="text-right">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              Order Value
                            </p>
                            <p className="font-display text-sm font-extrabold text-[#172338]">
                              {o.subtotalAmount != null ? formatInr(o.subtotalAmount) : 'Confirm'}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void toggleOrderDetail(o.orderNumber)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0369A1] hover:text-[#0369A1]"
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

                      {orderItems.length > 0 && (
                        <ul className="divide-y divide-slate-100 px-4">
                          {orderItems.map((it) => (
                            <li
                              key={it.id}
                              className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                            >
                              <div className="flex min-w-0 flex-1 items-center gap-3">
                                <Link
                                  to={`/products/${it.productSlug}`}
                                  className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-1"
                                >
                                  <img
                                    src={it.productImageUrl || '/images/cat-domestic.webp'}
                                    alt={it.productName}
                                    className="h-full w-full object-contain"
                                  />
                                </Link>
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <Link
                                      to={`/products/${it.productSlug}`}
                                      className="truncate font-semibold text-[#172338] hover:text-[#0369A1]"
                                    >
                                      {it.productName}
                                    </Link>
                                    {it.variantLabel && (
                                      <span className="rounded bg-[#E0F2FE] px-1.5 py-0.5 text-[10px] font-semibold text-[#0369A1]">
                                        {it.variantLabel}
                                      </span>
                                    )}
                                  </div>
                                  <p className="mt-0.5 text-[11px] text-slate-500">
                                    Qty: <strong className="text-slate-700">{it.quantity}</strong>
                                    {it.unitPrice != null ? ` × ${formatInr(it.unitPrice)}` : ''}
                                    {it.sku ? ` • SKU: ${it.sku}` : ''}
                                  </p>
                                </div>
                              </div>

                              <div className="flex shrink-0 items-center gap-2.5">
                                <span className="font-display text-sm font-bold text-[#172338]">
                                  {it.lineTotal != null ? formatInr(it.lineTotal) : 'Confirm'}
                                </span>
                                <Link
                                  to={`/products/${it.productSlug}`}
                                  title={`View ${it.productName}`}
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#0369A1] transition-colors hover:border-[#0369A1] hover:bg-[#F0F9FF]"
                                >
                                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>View</span>
                                </Link>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}

                      {isOpen && (
                        <div className="border-t border-slate-200 bg-slate-50/70 p-4 text-xs">
                          {!detail ? (
                            <p className="text-slate-500">Loading delivery &amp; payment details...</p>
                          ) : (
                            <div className="space-y-2">
                              <p className="text-slate-600">
                                <strong>Delivery Address:</strong> {detail.shippingAddress}, {detail.cityArea}{' '}
                                ({detail.pincode})
                              </p>
                              {detail.razorpayPaymentId && (
                                <p className="text-slate-600">
                                  <strong>Razorpay Payment ID:</strong>{' '}
                                  <span className="font-mono font-semibold text-slate-900">
                                    {detail.razorpayPaymentId}
                                  </span>
                                </p>
                              )}
                              {orderItems.length === 0 && detail.items.length > 0 && (
                                <ul className="divide-y divide-slate-200/80 border-t border-slate-200 pt-2">
                                  {detail.items.map((it) => (
                                    <li
                                      key={it.id}
                                      className="flex flex-wrap items-center justify-between gap-2 py-2"
                                    >
                                      <div>
                                        <Link
                                          to={`/products/${it.productSlug}`}
                                          className="font-semibold text-slate-900 hover:text-[#0369A1]"
                                        >
                                          {it.productName}
                                        </Link>
                                        {it.variantLabel && (
                                          <span className="ml-1.5 rounded bg-[#E0F2FE] px-1.5 py-0.5 text-[10px] font-semibold text-[#0369A1]">
                                            {it.variantLabel}
                                          </span>
                                        )}
                                        <p className="text-[11px] text-slate-500">
                                          Qty: {it.quantity}
                                          {it.unitPrice != null ? ` × ${formatInr(it.unitPrice)}` : ''}
                                          {it.sku ? ` • SKU: ${it.sku}` : ''}
                                        </p>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <span className="font-semibold text-slate-800">
                                          {it.lineTotal != null
                                            ? formatInr(it.lineTotal)
                                            : 'Confirm'}
                                        </span>
                                        <Link
                                          to={`/products/${it.productSlug}`}
                                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#0369A1] hover:border-[#0369A1]"
                                        >
                                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                          <span>View</span>
                                        </Link>
                                      </div>
                                    </li>
                                  ))}
                                </ul>
                              )}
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
                <Link to="/enquiry" className="font-semibold text-[#0369A1] hover:underline">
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
                    <span className="shrink-0 rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#0369A1]">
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
              <User className="h-5 w-5 text-[#0369A1]" /> Profile Details
            </h2>

            {profileMsg && (
              <div
                className={`mt-4 flex items-center gap-2 rounded-xl border p-3 text-xs ${profileMsg.type === 'ok'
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
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0369A1] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0369A1] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">City / Area</label>
                <input
                  type="text"
                  value={cityArea}
                  onChange={(e) => setCityArea(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0369A1] focus:outline-none"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Company Name</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0369A1] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">GSTIN</label>
                  <input
                    type="text"
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase focus:border-[#0369A1] focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={profileSaving}
                className="w-full rounded-lg bg-[#0369A1] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#075985] disabled:opacity-60"
              >
                {profileSaving ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          </section>

          <AccountAddressesSection />

          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <KeyRound className="h-5 w-5 text-slate-700" /> Change Password
            </h2>

            {passwordMsg && (
              <div
                className={`mt-4 flex items-center gap-2 rounded-xl border p-3 text-xs ${passwordMsg.type === 'ok'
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
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0369A1] focus:outline-none"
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
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0369A1] focus:outline-none"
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

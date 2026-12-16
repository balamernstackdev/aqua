import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Building2, LogIn, LogOut, Package, ShoppingCart, User, UserPlus } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { usePageMeta } from '@/lib/usePageMeta';

export function SignInPage() {
  usePageMeta('Sign In', 'Sign in to your Auro Water account.', '/auth/signin');
  const navigate = useNavigate();
  const { setUserDirect, refreshAuth } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/signin', {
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
      navigate('/account');
    } catch {
      setError('Unable to reach backend server. Ensure Express API is running.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
        <h1 className="font-display text-2xl font-bold text-slate-950">Sign In to Auro Water</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Access your orders and Cash on Delivery checkout details.
        </p>

        {error && (
          <div role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-[#FF4208]/30 bg-orange-50 p-3.5 text-xs text-slate-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4208]" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="si-email" className="block text-xs font-semibold text-slate-700">Email Address</label>
            <input
              id="si-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="si-pass" className="block text-xs font-semibold text-slate-700">Password</label>
            <input
              id="si-pass"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none"
            />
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
          New to Auro Water?{' '}
          <Link to="/auth/signup" className="font-semibold text-[#0061FE] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export function SignUpPage() {
  usePageMeta('Sign Up', 'Create an individual or B2B account on Auro Water.', '/auth/signup');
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
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/signup', {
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
        <h1 className="font-display text-2xl font-bold text-slate-950">Create an Account</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Sign up for faster Cash on Delivery (COD) checkout and order tracking.
        </p>

        {/* B2B account toggle temporarily commented out
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setAccountType('individual')}
            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold ${
              accountType === 'individual'
                ? 'border-[#0061FE] bg-[#EEF4FF] text-[#0061FE]'
                : 'border-slate-200 text-slate-600'
            }`}
          >
            <User className="h-4 w-4" />
            <span>Individual / Home</span>
          </button>
          <button
            type="button"
            onClick={() => setAccountType('b2b')}
            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold ${
              accountType === 'b2b'
                ? 'border-[#009B1C] bg-[#ECFDF0] text-[#007B16]'
                : 'border-slate-200 text-slate-600'
            }`}
          >
            <Building2 className="h-4 w-4" />
            <span>B2B / Business</span>
          </button>
        </div>
        */}

        {error && (
          <div role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-[#FF4208]/30 bg-orange-50 p-3.5 text-xs text-slate-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4208]" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="su-name" className="block text-xs font-semibold text-slate-700">Full Name *</label>
              <input id="su-name" type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none" />
            </div>
            <div>
              <label htmlFor="su-mobile" className="block text-xs font-semibold text-slate-700">Mobile Number *</label>
              <input id="su-mobile" type="tel" required value={mobileNumber} onChange={(e) => setMobileNumber(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none" />
            </div>
            <div>
              <label htmlFor="su-email" className="block text-xs font-semibold text-slate-700">Email Address *</label>
              <input id="su-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none" />
            </div>
            <div>
              <label htmlFor="su-city" className="block text-xs font-semibold text-slate-700">City / Area</label>
              <input id="su-city" type="text" value={cityArea} onChange={(e) => setCityArea(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none" />
            </div>
          </div>

          {accountType === 'b2b' && (
            <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
              <div>
                <label htmlFor="su-co" className="block text-xs font-semibold text-slate-700">Company Name</label>
                <input id="su-co" type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm" />
              </div>
              <div>
                <label htmlFor="su-gst" className="block text-xs font-semibold text-slate-700">GSTIN (Optional)</label>
                <input id="su-gst" type="text" value={gstNumber} onChange={(e) => setGstNumber(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm uppercase" />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="su-pass" className="block text-xs font-semibold text-slate-700">Password (min 8 characters) *</label>
            <input id="su-pass" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none" />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0061FE] px-5 py-3 text-sm font-semibold text-white hover:bg-[#004AC4] disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" />
            <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-600">
          Already have an account?{' '}
          <Link to="/auth/signin" className="font-semibold text-[#0061FE] hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

export function AccountPage() {
  usePageMeta('My Account', 'View your Auro Water orders and B2B service requests.', '/account');
  const navigate = useNavigate();
  const { user, orders, b2bRequests, loading, signOut } = useAuth();

  if (loading) {
    return <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-slate-600">Loading your account...</div>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-card">
          <User className="mx-auto h-10 w-10 text-[#0061FE]" />
          <h1 className="mt-4 font-display text-2xl font-bold text-slate-950">Sign In Required</h1>
          <p className="mt-2 text-sm text-slate-600">Sign in or create an account to view your orders and B2B requests.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/auth/signin" className="rounded-lg bg-[#0061FE] px-5 py-2.5 text-sm font-semibold text-white">Sign In</Link>
            <Link to="/auth/signup" className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-800">Sign Up</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <span className="inline-flex rounded-full bg-[#EEF4FF] px-3 py-0.5 text-xs font-semibold text-[#0061FE]">
            {user.accountType === 'b2b' ? 'B2B Business Account' : 'Individual Account'}
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-slate-950">{user.fullName}</h1>
          <p className="mt-0.5 text-sm text-slate-600">{user.email} • {user.mobileNumber}</p>
        </div>
        <div className="flex gap-2.5">
          <Link to="/cart" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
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

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
            <Package className="h-5 w-5 text-[#0061FE]" /> Your Orders ({orders.length})
          </h2>
          {orders.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No orders placed yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {orders.map((o) => (
                <li key={o.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-mono font-bold text-slate-900">{o.orderNumber}</p>
                    <p className="text-xs text-slate-500">{o.itemCount} items • {o.paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : 'B2B Invoice'}</p>
                  </div>
                  <span className="rounded-full bg-[#ECFDF0] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#007B16]">{o.orderStatus}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* B2B Service Requests section temporarily commented out
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
            <Building2 className="h-5 w-5 text-[#009B1C]" /> B2B Service Requests ({b2bRequests.length})
          </h2>
          {b2bRequests.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No B2B requests submitted yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {b2bRequests.map((r) => (
                <li key={r.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-semibold text-slate-900">{r.serviceType}</p>
                    <p className="text-xs text-slate-500">{r.companyName}</p>
                  </div>
                  <span className="rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#0061FE]">{r.status}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        */}
      </div>
    </div>
  );
}

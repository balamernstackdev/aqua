import React, { useEffect, useState } from 'react';
import { AlertCircle, Loader2, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export interface CustomerEditTarget {
  id: number;
  fullName: string;
  email: string;
  mobileNumber: string;
  role: 'customer' | 'admin';
  accountType: 'individual' | 'b2b';
  companyName: string | null;
  gstNumber?: string | null;
  cityArea: string | null;
  isActive: boolean;
}

export interface CustomerUpdatePayload {
  fullName: string;
  cityArea: string | null;
  companyName: string | null;
  gstNumber: string | null;
  role: 'customer' | 'admin';
  accountType: 'individual' | 'b2b';
  isActive: boolean;
}

interface AdminCustomerEditModalProps {
  customer: CustomerEditTarget | null;
  onClose: () => void;
  onSaved: (id: number, updated: CustomerUpdatePayload) => void;
}

export function AdminCustomerEditModal({
  customer,
  onClose,
  onSaved,
}: AdminCustomerEditModalProps) {
  const [fullName, setFullName] = useState('');
  const [cityArea, setCityArea] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [role, setRole] = useState<'customer' | 'admin'>('customer');
  const [accountType, setAccountType] = useState<'individual' | 'b2b'>('individual');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!customer) return;
    setFullName(customer.fullName || '');
    setCityArea(customer.cityArea || '');
    setCompanyName(customer.companyName || '');
    setGstNumber(customer.gstNumber || '');
    setRole(customer.role);
    setAccountType(customer.accountType);
    setIsActive(customer.isActive);
    setError(null);

    if (customer.gstNumber === undefined) {
      let cancelled = false;
      void apiFetch(`/api/admin/users/${customer.id}`, { cache: 'no-store' })
        .then(async (res) => {
          if (!res.ok || cancelled) return;
          const data = await res.json().catch(() => null);
          const c = data?.customer;
          if (!c || cancelled) return;
          setFullName(c.fullName || '');
          setCityArea(c.cityArea || '');
          setCompanyName(c.companyName || '');
          setGstNumber(c.gstNumber || '');
          setRole(c.role);
          setAccountType(c.accountType);
          setIsActive(c.isActive);
        })
        .catch(() => {
          // Keep initial row values if supplemental fetch fails
        });
      return () => {
        cancelled = true;
      };
    }
  }, [customer]);

  useEffect(() => {
    if (!customer) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [customer, onClose]);

  if (!customer) return null;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!customer || saving) return;

    const cleanName = fullName.trim();
    if (cleanName.length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    setError(null);

    const payload: CustomerUpdatePayload = {
      fullName: cleanName,
      cityArea: cityArea.trim() || null,
      companyName: companyName.trim() || null,
      gstNumber: gstNumber.trim() || null,
      role,
      accountType,
      isActive,
    };

    try {
      const res = await apiFetch(`/api/admin/users/${customer.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error || 'Could not update customer account.');
        return;
      }
      onSaved(customer.id, payload);
      onClose();
    } catch {
      setError('Network error while saving customer changes.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-customer-heading"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F33]/55 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#0878D1]">
              Edit Customer Account #{customer.id}
            </p>
            <h2 id="edit-customer-heading" className="mt-0.5 text-lg font-bold text-[#0B1F33]">
              {customer.fullName}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {customer.email} • {customer.mobileNumber}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit customer dialog"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6 text-xs">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-[#DC2626]/25 bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="edit-cust-name" className="block font-semibold text-[#0B1F33]">
              Full Name <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="edit-cust-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="admin-input mt-1.5 w-full px-3.5 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="edit-cust-role" className="block font-semibold text-[#0B1F33]">
                Role
              </label>
              <select
                id="edit-cust-role"
                value={role}
                onChange={(e) => setRole(e.target.value as 'customer' | 'admin')}
                className="admin-input mt-1.5 w-full px-3 py-2 text-sm font-semibold"
              >
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div>
              <label htmlFor="edit-cust-type" className="block font-semibold text-[#0B1F33]">
                Account Type
              </label>
              <select
                id="edit-cust-type"
                value={accountType}
                onChange={(e) => setAccountType(e.target.value as 'individual' | 'b2b')}
                className="admin-input mt-1.5 w-full px-3 py-2 text-sm font-semibold"
              >
                <option value="individual">Individual</option>
                <option value="b2b">B2B / Business</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="edit-cust-city" className="block font-semibold text-[#0B1F33]">
                City / Area
              </label>
              <input
                id="edit-cust-city"
                type="text"
                value={cityArea}
                onChange={(e) => setCityArea(e.target.value)}
                placeholder="Optional"
                className="admin-input mt-1.5 w-full px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="edit-cust-company" className="block font-semibold text-[#0B1F33]">
                Company Name
              </label>
              <input
                id="edit-cust-company"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Optional"
                className="admin-input mt-1.5 w-full px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          {accountType === 'b2b' && (
            <div>
              <label htmlFor="edit-cust-gst" className="block font-semibold text-[#0B1F33]">
                GST Number
              </label>
              <input
                id="edit-cust-gst"
                type="text"
                value={gstNumber}
                onChange={(e) => setGstNumber(e.target.value)}
                placeholder="Optional GSTIN"
                className="admin-input mt-1.5 w-full px-3.5 py-2 font-mono text-sm"
              />
            </div>
          )}

          <div className="pt-1">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#0B1F33]">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#0878D1] focus:ring-[#0878D1]"
              />
              <span>Account Active</span>
            </label>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="admin-btn-secondary px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="admin-btn-primary px-4 py-2 text-xs disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

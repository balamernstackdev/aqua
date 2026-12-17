'use client';

import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Send } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

const B2B_SERVICES = [
  'Commercial / Industrial RO Plant Sizing',
  'Bulk Spares & Consumables Supply',
  'Annual Maintenance Contract (AMC)',
  'Raw Water Pre-Treatment & Softening',
  'Dealer / Institutional Procurement',
  'Other B2B Requirement',
] as const;

export function B2BServiceForm() {
  const { user, refreshAuth } = useAuth();
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [cityArea, setCityArea] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [serviceType, setServiceType] = useState<string>(B2B_SERVICES[0]);
  const [capacityRequirement, setCapacityRequirement] = useState('');
  const [message, setMessage] = useState('');

  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!user) return;
    setContactName((prev) => prev || user.fullName);
    setEmail((prev) => prev || user.email);
    setMobileNumber((prev) => prev || user.mobileNumber);
    setCityArea((prev) => prev || user.cityArea || '');
    setCompanyName((prev) => prev || user.companyName || '');
    setGstNumber((prev) => prev || user.gstNumber || '');
  }, [user]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('submitting');
    setFeedback('');
    setFieldErrors({});

    try {
      const res = await apiFetch('/api/b2b-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName,
          contactName,
          mobileNumber,
          email,
          cityArea,
          gstNumber,
          serviceType,
          capacityRequirement,
          message,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setStatus('error');
        setFeedback(data.error || 'Could not submit B2B request.');
        return;
      }

      setStatus('success');
      setFeedback(`${data.message} (Reference #${data.requestId})`);
      setCapacityRequirement('');
      setMessage('');
      if (user) void refreshAuth();
    } catch {
      setStatus('error');
      setFeedback('Network error while submitting your B2B request.');
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
      <h2 className="font-display text-xl font-bold text-slate-950 sm:text-2xl">
        Request a B2B Quote or Service Consultation
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Submit your plant capacity, bulk spare parts list, or AMC requirement for a tailored commercial response.
      </p>

      {status === 'success' && (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#009B1C]/25 bg-[#ECFDF0] p-4 text-sm text-[#007B16]"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {status === 'error' && feedback && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#FF4208]/30 bg-orange-50 p-4 text-sm text-slate-800"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#FF4208]" />
          <span>{feedback}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="b2b-company" className="block text-xs font-semibold text-slate-700">
              Company / Organization Name <span className="text-[#FF4208]">*</span>
            </label>
            <input
              id="b2b-company"
              type="text"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20"
            />
            {fieldErrors.companyName && (
              <p className="mt-1 text-xs text-[#FF4208]">{fieldErrors.companyName}</p>
            )}
          </div>

          <div>
            <label htmlFor="b2b-contact" className="block text-xs font-semibold text-slate-700">
              Contact Person <span className="text-[#FF4208]">*</span>
            </label>
            <input
              id="b2b-contact"
              type="text"
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20"
            />
            {fieldErrors.contactName && (
              <p className="mt-1 text-xs text-[#FF4208]">{fieldErrors.contactName}</p>
            )}
          </div>

          <div>
            <label htmlFor="b2b-mobile" className="block text-xs font-semibold text-slate-700">
              Mobile Number <span className="text-[#FF4208]">*</span>
            </label>
            <input
              id="b2b-mobile"
              type="tel"
              required
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20"
            />
            {fieldErrors.mobileNumber && (
              <p className="mt-1 text-xs text-[#FF4208]">{fieldErrors.mobileNumber}</p>
            )}
          </div>

          <div>
            <label htmlFor="b2b-email" className="block text-xs font-semibold text-slate-700">
              Business Email <span className="text-[#FF4208]">*</span>
            </label>
            <input
              id="b2b-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20"
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-[#FF4208]">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="b2b-city" className="block text-xs font-semibold text-slate-700">
              Site City / Industrial Area <span className="text-[#FF4208]">*</span>
            </label>
            <input
              id="b2b-city"
              type="text"
              required
              value={cityArea}
              onChange={(e) => setCityArea(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20"
            />
            {fieldErrors.cityArea && (
              <p className="mt-1 text-xs text-[#FF4208]">{fieldErrors.cityArea}</p>
            )}
          </div>

          <div>
            <label htmlFor="b2b-gst" className="block text-xs font-semibold text-slate-700">
              GSTIN <span className="font-normal text-[#8B8B8B]">(Optional)</span>
            </label>
            <input
              id="b2b-gst"
              type="text"
              value={gstNumber}
              onChange={(e) => setGstNumber(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm uppercase focus:border-[#0061FE] focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="b2b-service" className="block text-xs font-semibold text-slate-700">
              B2B Service Required <span className="text-[#FF4208]">*</span>
            </label>
            <select
              id="b2b-service"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20"
            >
              {B2B_SERVICES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="b2b-capacity" className="block text-xs font-semibold text-slate-700">
              Capacity / Quantity <span className="font-normal text-[#8B8B8B]">(Optional)</span>
            </label>
            <input
              id="b2b-capacity"
              type="text"
              value={capacityRequirement}
              onChange={(e) => setCapacityRequirement(e.target.value)}
              placeholder="e.g. 500 LPH RO, 50 cartridges/month"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20"
            />
          </div>
        </div>

        <div>
          <label htmlFor="b2b-message" className="block text-xs font-semibold text-slate-700">
            Project / Procurement Details
          </label>
          <textarea
            id="b2b-message"
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share raw water TDS, daily operating hours, delivery schedule, or spare part codes..."
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20"
          />
        </div>

        <button
          type="submit"
          disabled={status === 'submitting'}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0061FE] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#004AC4] disabled:opacity-60"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>{status === 'submitting' ? 'Submitting Request...' : 'Submit B2B Service Request'}</span>
        </button>
      </form>
    </div>
  );
}

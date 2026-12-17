'use client';

import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Send, MessageCircle } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { getWhatsAppHref, INTENDED_USE_OPTIONS } from '@/lib/config';

interface EnquiryFormProps {
  selectedProduct?: {
    id?: number;
    slug?: string;
    name: string;
  } | null;
  compact?: boolean;
  sourcePage?: string;
  heading?: string;
  subheading?: string;
}

interface FormState {
  name: string;
  mobileNumber: string;
  cityArea: string;
  intendedUse: string;
  productName: string;
  message: string;
}

export function EnquiryForm({
  selectedProduct = null,
  compact = false,
  sourcePage = '/',
  heading = 'Get Product Guidance',
  subheading = 'Share your water requirement and our team will help you compare suitable systems or spares.',
}: EnquiryFormProps) {
  const [form, setForm] = useState<FormState>({
    name: '',
    mobileNumber: '',
    cityArea: '',
    intendedUse: INTENDED_USE_OPTIONS[0],
    productName: selectedProduct?.name || '',
    message: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [serverMessage, setServerMessage] = useState<string>('');
  const [enquiryRef, setEnquiryRef] = useState<number | null>(null);

  function validateClient(): Record<string, string> {
    const errors: Record<string, string> = {};
    if (form.name.trim().length < 2) {
      errors.name = 'Please enter your name (at least 2 characters).';
    }
    const digits = form.mobileNumber.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      errors.mobileNumber = 'Please enter a valid mobile number (7–15 digits).';
    }
    if (form.cityArea.trim().length < 2) {
      errors.cityArea = 'Please enter your city or area.';
    }
    if (!form.intendedUse) {
      errors.intendedUse = 'Please select an intended use.';
    }
    if (form.message.length > 2000) {
      errors.message = 'Message must be 2000 characters or fewer.';
    }
    return errors;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setStatus('error');
      setServerMessage('Please correct the highlighted fields below.');
      return;
    }

    setFieldErrors({});
    setStatus('submitting');
    setServerMessage('');

    try {
      const response = await apiFetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          mobileNumber: form.mobileNumber.trim(),
          cityArea: form.cityArea.trim(),
          intendedUse: form.intendedUse,
          productId: selectedProduct?.id ?? null,
          productSlug: selectedProduct?.slug ?? null,
          productName: form.productName.trim() || selectedProduct?.name || null,
          message: form.message.trim(),
          sourcePage,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setStatus('error');
        setServerMessage(data.error || 'Could not submit your enquiry. Please try again.');
        return;
      }

      setStatus('success');
      setEnquiryRef(data.enquiryId ?? null);
      setServerMessage(
        data.message || 'Your enquiry has been saved. The Auro Water team will follow up shortly.'
      );
      setForm({
        name: '',
        mobileNumber: '',
        cityArea: '',
        intendedUse: INTENDED_USE_OPTIONS[0],
        productName: selectedProduct?.name || '',
        message: '',
      });
    } catch {
      setStatus('error');
      setServerMessage(
        'Network error while submitting your enquiry. Please check your connection and try again.'
      );
    }
  }

  const whatsappHref = getWhatsAppHref(
    selectedProduct?.name
      ? `Hello Auro Water, I would like details about: ${selectedProduct.name}`
      : 'Hello Auro Water, I would like product guidance.'
  );

  return (
    <div
      className={`rounded-2xl border border-slate-200/90 bg-white shadow-card ${
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'
      }`}
    >
      <div className="mb-5">
        <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-xs font-semibold text-[#0061FE]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#009B1C]" />
          Direct Product Enquiry
        </div>
        <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">{heading}</h2>
        <p className="mt-1 text-sm text-slate-600">{subheading}</p>
      </div>

      {status === 'success' && (
        <div
          role="status"
          aria-live="polite"
          className="mb-5 flex items-start gap-3 rounded-xl border border-[#009B1C]/25 bg-[#ECFDF0] p-4 text-sm text-slate-800"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#009B1C]" aria-hidden="true" />
          <div>
            <p className="font-semibold text-[#007B16]">Enquiry Submitted</p>
            <p className="mt-0.5">{serverMessage}</p>
            {enquiryRef && (
              <p className="mt-1 text-xs font-medium text-slate-600">
                Reference ID: #{enquiryRef}
              </p>
            )}
          </div>
        </div>
      )}

      {status === 'error' && serverMessage && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-xl border border-[#FF4208]/30 bg-orange-50 p-4 text-sm text-slate-800"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#FF4208]" aria-hidden="true" />
          <div>
            <p className="font-semibold text-[#C93000]">Unable to submit enquiry</p>
            <p className="mt-0.5">{serverMessage}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`enq-name-${sourcePage}`} className="block text-xs font-semibold text-slate-700">
              Full Name <span className="text-[#FF4208]">*</span>
            </label>
            <input
              id={`enq-name-${sourcePage}`}
              name="name"
              type="text"
              required
              autoComplete="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your full name"
              aria-invalid={Boolean(fieldErrors.name)}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0061FE] focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20"
            />
            {fieldErrors.name && (
              <p className="mt-1 text-xs font-medium text-[#FF4208]">{fieldErrors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor={`enq-mobile-${sourcePage}`} className="block text-xs font-semibold text-slate-700">
              Mobile Number <span className="text-[#FF4208]">*</span>
            </label>
            <input
              id={`enq-mobile-${sourcePage}`}
              name="mobileNumber"
              type="tel"
              required
              autoComplete="tel"
              value={form.mobileNumber}
              onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
              placeholder="e.g. +91 98XXX XXXXX"
              aria-invalid={Boolean(fieldErrors.mobileNumber)}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0061FE] focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20"
            />
            {fieldErrors.mobileNumber && (
              <p className="mt-1 text-xs font-medium text-[#FF4208]">{fieldErrors.mobileNumber}</p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`enq-city-${sourcePage}`} className="block text-xs font-semibold text-slate-700">
              City / Area <span className="text-[#FF4208]">*</span>
            </label>
            <input
              id={`enq-city-${sourcePage}`}
              name="cityArea"
              type="text"
              required
              autoComplete="address-level2"
              value={form.cityArea}
              onChange={(e) => setForm({ ...form, cityArea: e.target.value })}
              placeholder="City and locality"
              aria-invalid={Boolean(fieldErrors.cityArea)}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0061FE] focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20"
            />
            {fieldErrors.cityArea && (
              <p className="mt-1 text-xs font-medium text-[#FF4208]">{fieldErrors.cityArea}</p>
            )}
          </div>

          <div>
            <label htmlFor={`enq-use-${sourcePage}`} className="block text-xs font-semibold text-slate-700">
              Intended Use <span className="text-[#FF4208]">*</span>
            </label>
            <select
              id={`enq-use-${sourcePage}`}
              name="intendedUse"
              required
              value={form.intendedUse}
              onChange={(e) => setForm({ ...form, intendedUse: e.target.value })}
              aria-invalid={Boolean(fieldErrors.intendedUse)}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0061FE] focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20"
            >
              {INTENDED_USE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {fieldErrors.intendedUse && (
              <p className="mt-1 text-xs font-medium text-[#FF4208]">{fieldErrors.intendedUse}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor={`enq-product-${sourcePage}`} className="block text-xs font-semibold text-slate-700">
            Selected Product <span className="font-normal text-[#8B8B8B]">(Optional)</span>
          </label>
          <input
            id={`enq-product-${sourcePage}`}
            name="productName"
            type="text"
            value={form.productName}
            onChange={(e) => setForm({ ...form, productName: e.target.value })}
            placeholder="Product name, model, or capacity (e.g. 250 LPH RO Plant)"
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0061FE] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20"
          />
        </div>

        <div>
          <label htmlFor={`enq-message-${sourcePage}`} className="block text-xs font-semibold text-slate-700">
            Requirement Details <span className="font-normal text-[#8B8B8B]">(Optional)</span>
          </label>
          <textarea
            id={`enq-message-${sourcePage}`}
            name="message"
            rows={compact ? 2 : 3}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Mention water source (borewell/municipal), approximate TDS, or spare part size..."
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0061FE] focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20"
          />
          {fieldErrors.message && (
            <p className="mt-1 text-xs font-medium text-[#FF4208]">{fieldErrors.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#0061FE] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#004AC4] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{status === 'submitting' ? 'Submitting Enquiry...' : 'Request Product Guidance'}</span>
          </button>

          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#009B1C]/30 bg-[#ECFDF0] px-4 py-3 text-sm font-semibold text-[#007B16] transition-colors hover:bg-[#009B1C] hover:text-white"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          )}
        </div>
      </form>
    </div>
  );
}

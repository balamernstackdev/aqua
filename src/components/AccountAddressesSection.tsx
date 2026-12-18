import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Edit3,
  MapPin,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth, type SavedAddress } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';
import {
  INDIA_STATES_AND_CITIES,
  matchIndiaLocation,
  OTHER_CITY_OPTION,
} from '@/lib/indiaLocations';

export type AddressType = 'Home' | 'Office';

export const ADDRESS_LABELS: AddressType[] = ['Home', 'Office'];

export const OFFICE_TIMING_PRESETS = [
  '9:30 AM - 6:00 PM',
  '10:00 AM - 6:30 PM',
  '10:00 AM - 7:00 PM',
] as const;

export function parseAddressLabel(raw: string | null | undefined): {
  type: AddressType;
  officeTiming: string;
} {
  const val = (raw || '').trim();
  if (/^office\b/i.test(val)) {
    const match = val.match(/^office\s*\((.+)\)$/i);
    return {
      type: 'Office',
      officeTiming: match ? match[1].trim() : OFFICE_TIMING_PRESETS[0],
    };
  }
  return { type: 'Home', officeTiming: '' };
}

export function formatAddressLabel(type: AddressType, officeTiming: string): string {
  if (type !== 'Office') return 'Home';
  const clean = officeTiming.trim().slice(0, 48);
  return clean ? `Office (${clean})` : 'Office';
}

interface AddressFormDraft {
  id?: number;
  label: AddressType;
  officeTiming: string;
  recipientName: string;
  mobileNumber: string;
  email: string;
  shippingAddress: string;
  stateName: string;
  cityOption: string;
  customCity: string;
  pincode: string;
  isDefault: boolean;
}

export function AccountAddressesSection() {
  const { user, addresses, refreshAuth } = useAuth();
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [draft, setDraft] = useState<AddressFormDraft>({
    label: 'Home',
    officeTiming: OFFICE_TIMING_PRESETS[0],
    recipientName: '',
    mobileNumber: '',
    email: '',
    shippingAddress: '',
    stateName: '',
    cityOption: '',
    customCity: '',
    pincode: '',
    isDefault: true,
  });

  const cityChoices = useMemo(() => {
    const entry = INDIA_STATES_AND_CITIES.find((s) => s.state === draft.stateName);
    return entry?.cities ?? [];
  }, [draft.stateName]);

  function openNewAddressForm() {
    const matched = matchIndiaLocation(user?.cityArea || '');
    setFeedback(null);
    setDraft({
      label: 'Home',
      officeTiming: OFFICE_TIMING_PRESETS[0],
      recipientName: user?.fullName || '',
      mobileNumber: user?.mobileNumber || '',
      email: user?.email || '',
      shippingAddress: '',
      stateName: matched.state,
      cityOption: matched.city,
      customCity: matched.customCity,
      pincode: '',
      isDefault: addresses.length === 0,
    });
    setFormOpen(true);
  }

  function openEditAddressForm(addr: SavedAddress) {
    const matched = matchIndiaLocation(
      [addr.cityName, addr.stateName].filter(Boolean).join(', ')
    );
    const parsedLabel = parseAddressLabel(addr.label);
    setFeedback(null);
    setDraft({
      id: addr.id,
      label: parsedLabel.type,
      officeTiming: parsedLabel.officeTiming || OFFICE_TIMING_PRESETS[0],
      recipientName: addr.recipientName,
      mobileNumber: addr.mobileNumber,
      email: addr.email || user?.email || '',
      shippingAddress: addr.shippingAddress,
      stateName: addr.stateName || matched.state,
      cityOption: matched.city || (addr.cityName ? OTHER_CITY_OPTION : ''),
      customCity: matched.city ? matched.customCity : addr.cityName || '',
      pincode: addr.pincode,
      isDefault: addr.isDefault,
    });
    setFormOpen(true);
  }

  async function handleSaveAddress(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    const resolvedCity =
      draft.cityOption === OTHER_CITY_OPTION
        ? draft.customCity.trim()
        : draft.cityOption.trim() || draft.customCity.trim();

    if (draft.recipientName.trim().length < 2) {
      setFeedback({ type: 'err', text: 'Please enter the recipient name.' });
      return;
    }
    if (draft.shippingAddress.trim().length < 6) {
      setFeedback({ type: 'err', text: 'Please enter the full street address.' });
      return;
    }
    if (!draft.stateName.trim()) {
      setFeedback({ type: 'err', text: 'Please select a state.' });
      return;
    }
    if (!resolvedCity) {
      setFeedback({ type: 'err', text: 'Please select or enter a city.' });
      return;
    }
    if (draft.pincode.trim().length < 4) {
      setFeedback({ type: 'err', text: 'Please enter a valid PIN / postal code.' });
      return;
    }

    setSaving(true);
    try {
      const endpoint = draft.id
        ? `/api/auth/addresses/${draft.id}`
        : '/api/auth/addresses';
      const method = draft.id ? 'PATCH' : 'POST';

      const res = await apiFetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: formatAddressLabel(draft.label, draft.officeTiming),
          recipientName: draft.recipientName.trim(),
          mobileNumber: draft.mobileNumber.trim(),
          email: draft.email.trim(),
          shippingAddress: draft.shippingAddress.trim(),
          stateName: draft.stateName.trim(),
          cityName: resolvedCity,
          pincode: draft.pincode.trim(),
          isDefault: draft.isDefault,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Could not save address.' });
        return;
      }

      await refreshAuth();
      setFormOpen(false);
      setFeedback({
        type: 'ok',
        text: draft.id ? 'Delivery address updated.' : 'Delivery address saved.',
      });
    } catch {
      setFeedback({ type: 'err', text: 'Network error while saving address.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleSetDefault(id: number) {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await apiFetch(`/api/auth/addresses/${id}/default`, { method: 'PATCH' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setFeedback({ type: 'err', text: data.error || 'Could not set default address.' });
        return;
      }
      await refreshAuth();
      setFeedback({ type: 'ok', text: 'Default delivery address updated.' });
    } catch {
      setFeedback({ type: 'err', text: 'Network error while updating default address.' });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteAddress(id: number) {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await apiFetch(`/api/auth/addresses/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setFeedback({ type: 'err', text: data.error || 'Could not delete address.' });
        return;
      }
      await refreshAuth();
      setFeedback({ type: 'ok', text: 'Saved address removed.' });
    } catch {
      setFeedback({ type: 'err', text: 'Network error while removing address.' });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
          <MapPin className="h-5 w-5 text-[#0369A1]" aria-hidden="true" />
          <span>Saved Addresses ({addresses.length})</span>
        </h2>

        {!formOpen && (
          <button
            type="button"
            onClick={openNewAddressForm}
            className="inline-flex items-center gap-1 rounded-lg bg-[#0369A1] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#075985]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Address</span>
          </button>
        )}
      </div>

      {feedback && (
        <div
          role={feedback.type === 'err' ? 'alert' : 'status'}
          className={`mt-4 flex items-center gap-2 rounded-xl border p-3 text-xs ${
            feedback.type === 'ok'
              ? 'border-[#009B1C]/30 bg-[#ECFDF0] text-[#007B16]'
              : 'border-[#FF4208]/30 bg-orange-50 text-[#C93000]'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {formOpen && (
        <form
          onSubmit={handleSaveAddress}
          className="mt-4 space-y-3 rounded-xl border border-[#0369A1]/25 bg-[#F8FBFF] p-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-[#172338]">
              {draft.id ? 'Edit Delivery Address' : 'New Delivery Address'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close address form"
              className="rounded-lg p-1 text-slate-500 hover:bg-white hover:text-slate-800"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {ADDRESS_LABELS.map((lbl) => (
              <button
                key={lbl}
                type="button"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    label: lbl,
                    officeTiming:
                      lbl === 'Office'
                        ? prev.officeTiming || OFFICE_TIMING_PRESETS[0]
                        : prev.officeTiming,
                  }))
                }
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                  draft.label === lbl
                    ? 'bg-[#0369A1] text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-[#0369A1]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {draft.label === 'Office' && (
            <div className="rounded-xl border border-[#0369A1]/20 bg-white p-3">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#172338]">
                <Clock className="h-3.5 w-3.5 text-[#0369A1]" aria-hidden="true" />
                <span>Office Delivery Timing</span>
              </label>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {OFFICE_TIMING_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, officeTiming: preset }))}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      draft.officeTiming === preset
                        ? 'bg-[#0369A1] text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#0369A1]/40'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <input
                type="text"
                maxLength={48}
                value={draft.officeTiming}
                onChange={(e) => setDraft((prev) => ({ ...prev, officeTiming: e.target.value }))}
                placeholder="e.g. Mon–Sat, 9:30 AM - 6:00 PM"
                className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-[#0369A1] focus:outline-none"
              />
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Recipient Name *</label>
              <input
                type="text"
                required
                value={draft.recipientName}
                onChange={(e) => setDraft((prev) => ({ ...prev, recipientName: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0369A1] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Mobile Number *</label>
              <input
                type="tel"
                required
                value={draft.mobileNumber}
                onChange={(e) => setDraft((prev) => ({ ...prev, mobileNumber: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0369A1] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Street Address / House No. / Landmark *
            </label>
            <textarea
              rows={2}
              required
              value={draft.shippingAddress}
              onChange={(e) => setDraft((prev) => ({ ...prev, shippingAddress: e.target.value }))}
              placeholder="Door No., Street, Area, Landmark"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0369A1] focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">State *</label>
              <select
                required
                value={draft.stateName}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    stateName: e.target.value,
                    cityOption: '',
                    customCity: '',
                  }))
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0369A1] focus:outline-none"
              >
                <option value="">Select state</option>
                {INDIA_STATES_AND_CITIES.map((s) => (
                  <option key={s.state} value={s.state}>
                    {s.state}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">City *</label>
              <select
                required
                value={draft.cityOption}
                disabled={!draft.stateName}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    cityOption: e.target.value,
                    customCity: e.target.value === OTHER_CITY_OPTION ? prev.customCity : '',
                  }))
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0369A1] focus:outline-none disabled:bg-slate-100"
              >
                <option value="">Select city</option>
                {cityChoices.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
                <option value={OTHER_CITY_OPTION}>Other City / Town</option>
              </select>
            </div>
          </div>

          {draft.cityOption === OTHER_CITY_OPTION && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">Enter City / Town *</label>
              <input
                type="text"
                required
                value={draft.customCity}
                onChange={(e) => setDraft((prev) => ({ ...prev, customCity: e.target.value }))}
                placeholder="City or town name"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0369A1] focus:outline-none"
              />
            </div>
          )}

          <div className="grid items-center gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">PIN Code *</label>
              <input
                type="text"
                required
                value={draft.pincode}
                onChange={(e) => setDraft((prev) => ({ ...prev, pincode: e.target.value }))}
                placeholder="e.g. 625007"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0369A1] focus:outline-none"
              />
            </div>

            <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 sm:mt-5">
              <input
                type="checkbox"
                checked={draft.isDefault}
                onChange={(e) => setDraft((prev) => ({ ...prev, isDefault: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-300 text-[#0369A1] focus:ring-[#0369A1]"
              />
              <span>Set as default address</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#075985] disabled:opacity-60"
            >
              {saving ? 'Saving...' : draft.id ? 'Update Address' : 'Save Address'}
            </button>
          </div>
        </form>
      )}

      {addresses.length === 0 && !formOpen ? (
        <p className="mt-4 text-sm text-slate-500">
          No delivery addresses saved yet. Add one here for faster Cash on Delivery and Razorpay checkout.
        </p>
      ) : (
        addresses.length > 0 && (
          <ul className="mt-4 space-y-3">
            {addresses.map((addr) => {
              const isBusy = busyId === addr.id;
              const parsed = parseAddressLabel(addr.label);
              return (
                <li
                  key={addr.id}
                  className={`rounded-xl border p-3.5 text-sm ${
                    addr.isDefault
                      ? 'border-[#0369A1]/30 bg-[#F8FBFF]'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                        {parsed.type}
                      </span>
                      {parsed.type === 'Office' && parsed.officeTiming && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#E0F2FE] px-2 py-0.5 text-[11px] font-semibold text-[#0369A1]">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          <span>{parsed.officeTiming}</span>
                        </span>
                      )}
                      {addr.isDefault && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF0] px-2 py-0.5 text-[11px] font-bold text-[#007B16]">
                          <Star className="h-3 w-3 fill-[#007B16]" aria-hidden="true" />
                          <span>Default</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {!addr.isDefault && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleSetDefault(addr.id)}
                          className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-[#0369A1] hover:border-[#0369A1] disabled:opacity-50"
                        >
                          Set Default
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => openEditAddressForm(addr)}
                        title="Edit address"
                        className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-[#0369A1] hover:text-[#0369A1] disabled:opacity-50"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDeleteAddress(addr.id)}
                        title="Delete address"
                        className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-400 hover:border-[#FF4208] hover:text-[#FF4208] disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-2 font-semibold text-slate-900">
                    {addr.recipientName} <span className="font-normal text-slate-500">• {addr.mobileNumber}</span>
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    {addr.shippingAddress}
                    <br />
                    {[addr.cityName, addr.stateName].filter(Boolean).join(', ')}
                    {addr.pincode ? ` - ${addr.pincode}` : ''}
                  </p>
                </li>
              );
            })}
          </ul>
        )
      )}
    </section>
  );
}

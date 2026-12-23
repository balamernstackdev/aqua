import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, CheckCircle2, Loader2, User, X } from 'lucide-react';

export interface EditProfileValues {
  fullName: string;
  mobileNumber: string;
  cityArea: string;
  companyName: string;
  gstNumber: string;
}

interface EditProfileModalProps {
  isOpen: boolean;
  email: string;
  initialValues: EditProfileValues;
  onClose: () => void;
  onSubmit: (values: EditProfileValues) => Promise<{ ok: boolean; message: string }>;
}

export function EditProfileModal({
  isOpen,
  email,
  initialValues,
  onClose,
  onSubmit,
}: EditProfileModalProps) {
  const [values, setValues] = useState<EditProfileValues>(initialValues);
  const [saving, setSaving] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setValues(initialValues);
    setFieldError(null);
    setSuccessMsg(null);
    setSaving(false);
  }, [isOpen, initialValues]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, saving, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const trimmedName = values.fullName.trim();
    const trimmedPhone = values.mobileNumber.trim();
    if (trimmedName.length < 2) {
      setFieldError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (trimmedPhone.replace(/\D/g, '').length < 10) {
      setFieldError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setSaving(true);
    setFieldError(null);
    setSuccessMsg(null);

    const result = await onSubmit({
      fullName: trimmedName,
      mobileNumber: trimmedPhone,
      cityArea: values.cityArea.trim(),
      companyName: values.companyName.trim(),
      gstNumber: values.gstNumber.trim().toUpperCase(),
    });

    setSaving(false);
    if (!result.ok) {
      setFieldError(result.message);
      return;
    }
    setSuccessMsg(result.message);
    window.setTimeout(() => {
      onClose();
    }, 950);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-profile-modal-title"
      className="fixed inset-0 z-[105] flex items-center justify-center bg-[#031B34]/60 p-4 backdrop-blur-xs"
      onClick={() => !saving && onClose()}
    >
      <div
        className="cart-modal-enter relative w-full max-w-lg overflow-hidden rounded-[20px] border border-[#D6E8F5] bg-white shadow-[0_28px_68px_-16px_rgba(3,27,52,0.55)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          className="flex items-center justify-between gap-3 border-b border-[#D6E8F5] px-5 py-4"
          style={{
            background: 'linear-gradient(100deg, #EAF7FF 0%, #F5FBFF 65%, #FFFFFF 100%)',
          }}
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#007BFF] shadow-xs">
              <User className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="edit-profile-modal-title"
                className="font-display text-[18px] font-bold text-[#0B2038]"
              >
                Edit Profile
              </h2>
              <p className="text-[12px] text-[#64748B]">{email}</p>
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close edit profile modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#D6E8F5] bg-white text-[#475569] transition-colors hover:border-[#007BFF] hover:text-[#007BFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleFormSubmit} className="space-y-4 p-5">
          {fieldError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-medium text-[#B91C1C]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{fieldError}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="acct-check-pop flex items-center gap-2 rounded-xl border border-[#059669]/30 bg-[#ECFDF5] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#047857]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="modal-fullname"
                className="block text-[12.5px] font-semibold text-[#334155]"
              >
                Full Name
              </label>
              <input
                id="modal-fullname"
                type="text"
                required
                value={values.fullName}
                onChange={(e) => setValues((v) => ({ ...v, fullName: e.target.value }))}
                className="mt-1.5 h-[42px] w-full rounded-[10px] border border-[#CFE3F2] bg-white px-3.5 text-[14px] text-[#0B2038] transition-all focus:border-[#007BFF] focus:outline-none focus:ring-2 focus:ring-[#007BFF]/20"
              />
            </div>

            <div>
              <label
                htmlFor="modal-mobile"
                className="block text-[12.5px] font-semibold text-[#334155]"
              >
                Mobile Number
              </label>
              <input
                id="modal-mobile"
                type="tel"
                required
                value={values.mobileNumber}
                onChange={(e) => setValues((v) => ({ ...v, mobileNumber: e.target.value }))}
                className="mt-1.5 h-[42px] w-full rounded-[10px] border border-[#CFE3F2] bg-white px-3.5 text-[14px] text-[#0B2038] transition-all focus:border-[#007BFF] focus:outline-none focus:ring-2 focus:ring-[#007BFF]/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="modal-city"
              className="block text-[12.5px] font-semibold text-[#334155]"
            >
              City / Area
            </label>
            <input
              id="modal-city"
              type="text"
              value={values.cityArea}
              onChange={(e) => setValues((v) => ({ ...v, cityArea: e.target.value }))}
              placeholder="e.g., Madurai, Chennai"
              className="mt-1.5 h-[42px] w-full rounded-[10px] border border-[#CFE3F2] bg-white px-3.5 text-[14px] text-[#0B2038] placeholder:text-slate-400 transition-all focus:border-[#007BFF] focus:outline-none focus:ring-2 focus:ring-[#007BFF]/20"
            />
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="modal-company"
                className="block text-[12.5px] font-semibold text-[#334155]"
              >
                Company Name (Optional)
              </label>
              <input
                id="modal-company"
                type="text"
                value={values.companyName}
                onChange={(e) => setValues((v) => ({ ...v, companyName: e.target.value }))}
                className="mt-1.5 h-[42px] w-full rounded-[10px] border border-[#CFE3F2] bg-white px-3.5 text-[14px] text-[#0B2038] transition-all focus:border-[#007BFF] focus:outline-none focus:ring-2 focus:ring-[#007BFF]/20"
              />
            </div>

            <div>
              <label
                htmlFor="modal-gstin"
                className="block text-[12.5px] font-semibold text-[#334155]"
              >
                GSTIN (Optional)
              </label>
              <input
                id="modal-gstin"
                type="text"
                value={values.gstNumber}
                onChange={(e) => setValues((v) => ({ ...v, gstNumber: e.target.value }))}
                className="mt-1.5 h-[42px] w-full rounded-[10px] border border-[#CFE3F2] bg-white px-3.5 text-[14px] uppercase text-[#0B2038] transition-all focus:border-[#007BFF] focus:outline-none focus:ring-2 focus:ring-[#007BFF]/20"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E6F0F8] pt-4">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="inline-flex h-[42px] items-center justify-center rounded-[10px] border border-[#CFE3F2] bg-white px-4 text-[13.5px] font-semibold text-[#0B2038] transition-colors hover:border-[#007BFF] hover:bg-[#EAF7FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-[42px] items-center justify-center gap-2 rounded-[10px] bg-gradient-to-r from-[#007BFF] to-[#0056D6] px-5 text-[13.5px] font-semibold text-white shadow-[0_8px_18px_-8px_rgba(0,86,214,0.58)] transition-all hover:from-[#006DF0] hover:to-[#004CBE] disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-2"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

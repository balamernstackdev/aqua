import React from 'react';
import { BookmarkCheck, Clock, Loader2 } from 'lucide-react';
import {
  ADDRESS_LABELS,
  OFFICE_TIMING_PRESETS,
  type AddressType,
} from '@/components/AccountAddressesSection';
import { INDIA_STATES_AND_CITIES, OTHER_CITY_OPTION } from '@/lib/indiaLocations';

interface AddressFormProps {
  mode: 'new' | 'edit' | 'required';
  customerName: string;
  mobileNumber: string;
  customerEmail: string;
  shippingAddress: string;
  selectedState: string;
  selectedCity: string;
  customCity: string;
  pincode: string;
  addressLabel: AddressType;
  officeTiming: string;
  saveAddress: boolean;
  availableCities: string[];
  fieldErrors: Record<string, string>;
  savingAddressOnly: boolean;
  canCancel: boolean;
  onChangeName: (v: string) => void;
  onChangeMobile: (v: string) => void;
  onChangeEmail: (v: string) => void;
  onChangeStreet: (v: string) => void;
  onChangeState: (v: string) => void;
  onChangeCity: (v: string) => void;
  onChangeCustomCity: (v: string) => void;
  onChangePincode: (v: string) => void;
  onChangeAddressLabel: (v: AddressType) => void;
  onChangeOfficeTiming: (v: string) => void;
  onChangeSaveAddress: (v: boolean) => void;
  onSaveAddress: () => void;
  onCancel?: () => void;
}

const INPUT_CLASS =
  'mt-1.5 h-[44px] w-full rounded-[10px] border border-[#CBD5E1] bg-white px-3 text-base text-[#0B2038] placeholder:text-[#94A3B8] transition-all focus:border-[#007BFF] focus:outline-none focus:ring-2 focus:ring-[#007BFF]/20 sm:h-[46px] sm:text-[14px]';

export function AddressForm({
  mode,
  customerName,
  mobileNumber,
  customerEmail,
  shippingAddress,
  selectedState,
  selectedCity,
  customCity,
  pincode,
  addressLabel,
  officeTiming,
  saveAddress,
  availableCities,
  fieldErrors,
  savingAddressOnly,
  canCancel,
  onChangeName,
  onChangeMobile,
  onChangeEmail,
  onChangeStreet,
  onChangeState,
  onChangeCity,
  onChangeCustomCity,
  onChangePincode,
  onChangeAddressLabel,
  onChangeOfficeTiming,
  onChangeSaveAddress,
  onSaveAddress,
  onCancel,
}: AddressFormProps) {
  return (
    <div className="chk-fade-up rounded-[12px] border border-[#CBE8FA] bg-[#F8FCFF] p-4 sm:p-5">
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <h3 className="font-display text-[15px] font-bold text-[#0B2038]">
          {mode === 'edit'
            ? 'Edit Delivery Address'
            : mode === 'new'
              ? 'Add New Delivery Address'
              : 'Enter Delivery Address'}
        </h3>
        {canCancel && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-[12.5px] font-semibold text-[#64748B] hover:text-[#0B2038]"
          >
            Cancel
          </button>
        )}
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-4">
        <div>
          <label htmlFor="chk-name" className="block text-[13px] font-semibold text-[#334155]">
            Full Name <span className="text-[#DC2626]">*</span>
          </label>
          <input
            id="chk-name"
            type="text"
            required
            value={customerName}
            onChange={(e) => onChangeName(e.target.value)}
            placeholder="Enter full name"
            className={INPUT_CLASS}
          />
          {fieldErrors.customerName && (
            <p className="mt-1 text-[12px] font-medium text-[#DC2626]">
              {fieldErrors.customerName}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="chk-mobile" className="block text-[13px] font-semibold text-[#334155]">
            Mobile Number <span className="text-[#DC2626]">*</span>
          </label>
          <input
            id="chk-mobile"
            type="tel"
            required
            value={mobileNumber}
            onChange={(e) => onChangeMobile(e.target.value)}
            placeholder="10-digit mobile number"
            className={INPUT_CLASS}
          />
          {fieldErrors.mobileNumber && (
            <p className="mt-1 text-[12px] font-medium text-[#DC2626]">
              {fieldErrors.mobileNumber}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="chk-email-form" className="block text-[13px] font-semibold text-[#334155]">
            Email Address <span className="font-normal text-[#64748B]">(Optional)</span>
          </label>
          <input
            id="chk-email-form"
            type="email"
            value={customerEmail}
            onChange={(e) => onChangeEmail(e.target.value)}
            placeholder="Enter email for order updates"
            className={INPUT_CLASS}
          />
          {fieldErrors.customerEmail && (
            <p className="mt-1 text-[12px] font-medium text-[#DC2626]">
              {fieldErrors.customerEmail}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="chk-addr" className="block text-[13px] font-semibold text-[#334155]">
            Street Address, Flat / Building &amp; Landmark <span className="text-[#DC2626]">*</span>
          </label>
          <textarea
            id="chk-addr"
            rows={2}
            required
            value={shippingAddress}
            onChange={(e) => onChangeStreet(e.target.value)}
            placeholder="House/Flat No., Street, Area, Landmark"
            className="mt-1.5 w-full rounded-[10px] border border-[#CBD5E1] bg-white px-3 py-2.5 text-base text-[#0B2038] placeholder:text-[#94A3B8] transition-all focus:border-[#007BFF] focus:outline-none focus:ring-2 focus:ring-[#007BFF]/20 sm:text-[14px]"
          />
          {fieldErrors.shippingAddress && (
            <p className="mt-1 text-[12px] font-medium text-[#DC2626]">
              {fieldErrors.shippingAddress}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="chk-state" className="block text-[13px] font-semibold text-[#334155]">
            State / Union Territory <span className="text-[#DC2626]">*</span>
          </label>
          <select
            id="chk-state"
            required
            value={selectedState}
            onChange={(e) => onChangeState(e.target.value)}
            className={INPUT_CLASS}
          >
            <option value="">Select state...</option>
            {INDIA_STATES_AND_CITIES.map((entry) => (
              <option key={entry.state} value={entry.state}>
                {entry.state}
              </option>
            ))}
          </select>
          {fieldErrors.state && (
            <p className="mt-1 text-[12px] font-medium text-[#DC2626]">{fieldErrors.state}</p>
          )}
        </div>

        <div>
          <label htmlFor="chk-city" className="block text-[13px] font-semibold text-[#334155]">
            City / District <span className="text-[#DC2626]">*</span>
          </label>
          <select
            id="chk-city"
            required
            disabled={!selectedState}
            value={selectedCity}
            onChange={(e) => onChangeCity(e.target.value)}
            className={`${INPUT_CLASS} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400`}
          >
            <option value="">
              {selectedState ? 'Select city...' : 'Select state first'}
            </option>
            {availableCities.map((cityName) => (
              <option key={cityName} value={cityName}>
                {cityName}
              </option>
            ))}
            {selectedState && (
              <option value={OTHER_CITY_OPTION}>Other City / Area</option>
            )}
          </select>
          {fieldErrors.cityArea && selectedCity !== OTHER_CITY_OPTION && (
            <p className="mt-1 text-[12px] font-medium text-[#DC2626]">{fieldErrors.cityArea}</p>
          )}
        </div>

        {selectedCity === OTHER_CITY_OPTION && (
          <div>
            <label
              htmlFor="chk-custom-city"
              className="block text-[13px] font-semibold text-[#334155]"
            >
              Enter City / Area Name <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="chk-custom-city"
              type="text"
              required
              value={customCity}
              onChange={(e) => onChangeCustomCity(e.target.value)}
              placeholder="Enter your town or area"
              className={INPUT_CLASS}
            />
            {fieldErrors.cityArea && (
              <p className="mt-1 text-[12px] font-medium text-[#DC2626]">{fieldErrors.cityArea}</p>
            )}
          </div>
        )}

        <div>
          <label htmlFor="chk-pin" className="block text-[13px] font-semibold text-[#334155]">
            PIN Code <span className="text-[#DC2626]">*</span>
          </label>
          <input
            id="chk-pin"
            type="text"
            inputMode="numeric"
            maxLength={10}
            required
            value={pincode}
            onChange={(e) => onChangePincode(e.target.value)}
            placeholder="6-digit PIN code"
            className={INPUT_CLASS}
          />
          {fieldErrors.pincode && (
            <p className="mt-1 text-[12px] font-medium text-[#DC2626]">{fieldErrors.pincode}</p>
          )}
        </div>

        {/* Address Type & Auto-Save Controls */}
        <div className="space-y-2.5 rounded-[10px] border border-[#D6E8F5] bg-white p-3 sm:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[12px] font-semibold text-[#64748B]">Address Type:</span>
              {ADDRESS_LABELS.map((lbl) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => onChangeAddressLabel(lbl)}
                  className={`rounded-[8px] px-2.5 py-1 text-[12px] font-semibold transition-colors ${
                    addressLabel === lbl
                      ? 'bg-[#007BFF] text-white'
                      : 'border border-[#D6E8F5] bg-[#F8FBFF] text-[#334155] hover:border-[#007BFF]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] font-semibold text-[#0B2038]">
              <input
                type="checkbox"
                checked={saveAddress}
                onChange={(e) => onChangeSaveAddress(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#007BFF] focus:ring-2 focus:ring-[#007BFF]/30"
              />
              <span>Set as default / save address</span>
            </label>
          </div>

          {addressLabel === 'Office' && (
            <div className="border-t border-[#E8F2FA] pt-2.5">
              <label className="flex items-center gap-1.5 text-[12px] font-semibold text-[#334155]">
                <Clock className="h-3.5 w-3.5 text-[#007BFF]" aria-hidden="true" />
                <span>Office Delivery Timing</span>
              </label>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                {OFFICE_TIMING_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onChangeOfficeTiming(preset)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                      officeTiming === preset
                        ? 'bg-[#007BFF] text-white'
                        : 'border border-[#D6E8F5] bg-white text-[#475569] hover:border-[#007BFF]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
                <input
                  type="text"
                  maxLength={48}
                  value={officeTiming}
                  onChange={(e) => onChangeOfficeTiming(e.target.value)}
                  placeholder="e.g. Mon–Sat, 9:30 AM - 6:00 PM"
                  className="min-w-[180px] flex-1 rounded-[8px] border border-[#CBD5E1] bg-white px-2.5 py-1 text-[12px] text-[#0B2038] focus:border-[#007BFF] focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Save & Cancel Buttons */}
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          disabled={savingAddressOnly}
          onClick={onSaveAddress}
          className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-gradient-to-r from-[#007BFF] to-[#0056D6] px-4 text-[13.5px] font-semibold text-white shadow-[0_6px_14px_-6px_rgba(0,86,214,0.55)] transition-all hover:brightness-105 disabled:opacity-60"
        >
          {savingAddressOnly ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{savingAddressOnly ? 'Saving...' : 'Save Address'}</span>
        </button>

        {canCancel && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-10 items-center rounded-[10px] border border-[#D6E8F5] bg-white px-4 text-[13.5px] font-semibold text-[#334155] transition-colors hover:border-[#007BFF] hover:text-[#0056D6]"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}

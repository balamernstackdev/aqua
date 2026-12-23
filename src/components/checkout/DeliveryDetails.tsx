import React from 'react';
import { BookmarkCheck, Mail, Plus } from 'lucide-react';
import type { AddressType } from '@/components/AccountAddressesSection';
import type { LocalSavedAddress } from './types';
import { AddressForm } from './AddressForm';
import { AddressSelection } from './AddressSelection';

interface DeliveryDetailsProps {
  savedAddresses: LocalSavedAddress[];
  activeAddressKey: string | null;
  addressFormMode: 'closed' | 'new' | 'edit' | 'required';
  addressToast: string;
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
  onSelectAddress: (addr: LocalSavedAddress) => void;
  onEditAddress: (addr: LocalSavedAddress) => void;
  onDeleteAddress: (addr: LocalSavedAddress) => void;
  onStartNewAddress: () => void;
  onCancelForm: () => void;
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
}

export function DeliveryDetails({
  savedAddresses,
  activeAddressKey,
  addressFormMode,
  addressToast,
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
  onSelectAddress,
  onEditAddress,
  onDeleteAddress,
  onStartNewAddress,
  onCancelForm,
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
}: DeliveryDetailsProps) {
  const showForm = addressFormMode !== 'closed' || savedAddresses.length === 0;

  return (
    <section
      aria-labelledby="checkout-step-1-heading"
      className="chk-fade-up rounded-[14px] border border-[#D6E8F5] bg-white p-4 shadow-[0_8px_24px_-18px_rgba(0,86,214,0.2)] sm:rounded-[16px] sm:p-6"
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#007BFF] to-[#0056D6] font-display text-[14px] font-bold text-white shadow-[0_4px_12px_-4px_rgba(0,86,214,0.55)]"
          >
            1
          </span>
          <h2
            id="checkout-step-1-heading"
            className="font-display text-[17px] font-bold tracking-tight text-[#0B2038] sm:text-[19px]"
          >
            Delivery Details
          </h2>
        </div>

        {savedAddresses.length > 0 && addressFormMode !== 'new' && (
          <button
            type="button"
            onClick={onStartNewAddress}
            className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#007BFF]/45 bg-white px-3 text-[13px] font-semibold text-[#0056D6] transition-all hover:border-[#007BFF] hover:bg-[#EAF7FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New Address</span>
          </button>
        )}
      </div>

      {addressToast && (
        <div
          role="status"
          className="mt-3.5 flex items-center gap-2 rounded-[10px] border border-[#16A34A]/25 bg-[#DCFCE7]/70 px-3.5 py-2 text-[12.5px] font-semibold text-[#15803D]"
        >
          <BookmarkCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{addressToast}</span>
        </div>
      )}

      {/* Saved Addresses (compact selectable cards) */}
      {savedAddresses.length > 0 && (
        <div className="mt-4">
          <AddressSelection
            addresses={savedAddresses}
            activeAddressKey={activeAddressKey}
            onSelect={onSelectAddress}
            onEdit={onEditAddress}
            onDelete={onDeleteAddress}
          />
        </div>
      )}

      {/* Optional Email Input when a saved address is selected & form is closed */}
      {!showForm && (
        <div className="mt-4 border-t border-[#E8F2FA] pt-4">
          <label
            htmlFor="chk-email-quick"
            className="block text-[13px] font-semibold text-[#334155]"
          >
            Email Address <span className="font-normal text-[#64748B]">(Optional)</span>
          </label>
          <div className="relative mt-1.5">
            <Mail
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#007BFF]"
              aria-hidden="true"
            />
            <input
              id="chk-email-quick"
              type="email"
              value={customerEmail}
              onChange={(e) => onChangeEmail(e.target.value)}
              placeholder="Enter email for order updates"
              className="h-[44px] w-full rounded-[10px] border border-[#CBD5E1] bg-white pl-9 pr-3 text-base text-[#0B2038] placeholder:text-[#94A3B8] transition-all focus:border-[#007BFF] focus:outline-none focus:ring-2 focus:ring-[#007BFF]/20 sm:h-[46px] sm:text-[14px]"
            />
          </div>
          {fieldErrors.customerEmail && (
            <p className="mt-1 text-[12px] font-medium text-[#DC2626]">
              {fieldErrors.customerEmail}
            </p>
          )}
        </div>
      )}

      {/* Expandable New / Edit Address Form (shown only when needed) */}
      {showForm && (
        <div className="mt-4">
          <AddressForm
            mode={addressFormMode === 'closed' ? 'required' : addressFormMode}
            customerName={customerName}
            mobileNumber={mobileNumber}
            customerEmail={customerEmail}
            shippingAddress={shippingAddress}
            selectedState={selectedState}
            selectedCity={selectedCity}
            customCity={customCity}
            pincode={pincode}
            addressLabel={addressLabel}
            officeTiming={officeTiming}
            saveAddress={saveAddress}
            availableCities={availableCities}
            fieldErrors={fieldErrors}
            savingAddressOnly={savingAddressOnly}
            canCancel={savedAddresses.length > 0}
            onChangeName={onChangeName}
            onChangeMobile={onChangeMobile}
            onChangeEmail={onChangeEmail}
            onChangeStreet={onChangeStreet}
            onChangeState={onChangeState}
            onChangeCity={onChangeCity}
            onChangeCustomCity={onChangeCustomCity}
            onChangePincode={onChangePincode}
            onChangeAddressLabel={onChangeAddressLabel}
            onChangeOfficeTiming={onChangeOfficeTiming}
            onChangeSaveAddress={onChangeSaveAddress}
            onSaveAddress={onSaveAddress}
            onCancel={onCancelForm}
          />
        </div>
      )}
    </section>
  );
}

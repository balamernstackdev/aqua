import React from 'react';
import { Building2, Clock, Home, MapPin, Pencil, Trash2 } from 'lucide-react';
import { parseAddressLabel } from '@/components/AccountAddressesSection';
import type { LocalSavedAddress } from './types';

interface SavedAddressCardProps {
  address: LocalSavedAddress;
  isSelected: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete?: () => void;
}

export function SavedAddressCard({
  address,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
}: SavedAddressCardProps) {
  const parsed = parseAddressLabel(address.label);
  const TypeIcon =
    parsed.type === 'Office' ? Building2 : parsed.type === 'Home' ? Home : MapPin;

  const formattedLocation = [address.cityName, address.stateName]
    .filter(Boolean)
    .join(', ');
  const fullAddress = `${address.shippingAddress}${formattedLocation ? `, ${formattedLocation}` : ''}${
    address.pincode ? ` - ${address.pincode}` : ''
  }`;

  return (
    <div
      onClick={onSelect}
      role="radio"
      aria-checked={isSelected}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`group relative cursor-pointer rounded-[12px] p-3.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] sm:p-4 ${
        isSelected
          ? 'border-[1.5px] border-[#007BFF] shadow-[0_6px_18px_-12px_rgba(0,123,255,0.45)]'
          : 'border border-[#DCE6F0] bg-white hover:border-[#7DD3FC] hover:bg-[#FAFDFF]'
      }`}
      style={
        isSelected
          ? {
              background:
                'linear-gradient(145deg, #F3FAFF 0%, #E7F6FF 100%)',
            }
          : undefined
      }
    >
      <div className="flex items-start gap-3">
        {/* Radio indicator */}
        <span
          aria-hidden="true"
          className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
            isSelected
              ? 'border-[#007BFF] bg-[#007BFF]'
              : 'border-[#CBD5E1] bg-white group-hover:border-[#7DD3FC]'
          }`}
        >
          {isSelected && <span className="h-2 w-2 rounded-full bg-white" />}
        </span>

        {/* Address Info */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-[6px] bg-[#E0F2FE] px-2 py-0.5 text-[11px] font-bold text-[#0056D6]">
              <TypeIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>{parsed.type}</span>
            </span>

            {address.isDefault && (
              <span className="inline-flex items-center rounded-[6px] bg-[#DCFCE7] px-2 py-0.5 text-[11px] font-bold text-[#16A34A]">
                Default
              </span>
            )}

            {parsed.type === 'Office' && parsed.officeTiming && (
              <span className="inline-flex items-center gap-1 rounded-[6px] bg-white/90 px-2 py-0.5 text-[11px] font-medium text-[#475569] ring-1 ring-[#D6E8F5]">
                <Clock className="h-3 w-3 text-[#007BFF]" aria-hidden="true" />
                <span>{parsed.officeTiming}</span>
              </span>
            )}
          </div>

          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[14px] font-bold text-[#0B2038]">
            <span>{address.recipientName}</span>
            <span className="text-[#CBD5E1]" aria-hidden="true">
              •
            </span>
            <span className="text-[13px] font-semibold text-[#334155]">
              {address.mobileNumber}
            </span>
          </p>

          <p className="mt-1 break-words text-[13px] leading-relaxed text-[#475569] sm:text-[13.5px]">
            {fullAddress}
          </p>
        </div>

        {/* Actions: Edit & Delete */}
        <div
          className="flex shrink-0 items-center gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${parsed.type} address`}
            className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-[#D6E8F5] bg-white px-2.5 text-[12px] font-semibold text-[#0056D6] transition-colors hover:border-[#007BFF] hover:bg-[#EAF7FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
          >
            <Pencil className="h-3 w-3" aria-hidden="true" />
            <span>Edit</span>
          </button>

          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              aria-label={`Delete ${parsed.type} address`}
              title="Delete saved address"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-transparent text-[#94A3B8] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

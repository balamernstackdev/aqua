import React from 'react';
import { ChevronRight, Edit3, ShieldCheck, User } from 'lucide-react';

interface AccountDetailsProps {
  fullName: string;
  email: string;
  mobileNumber: string;
  cityArea?: string | null;
  companyName?: string | null;
  gstNumber?: string | null;
  onEditDetails: () => void;
  onManageSecurity: () => void;
}

export function AccountDetails({
  fullName,
  email,
  mobileNumber,
  cityArea,
  companyName,
  gstNumber,
  onEditDetails,
  onManageSecurity,
}: AccountDetailsProps) {
  const rows: Array<{ label: string; value: string }> = [
    { label: 'Full Name', value: fullName },
    { label: 'Email Address', value: email },
    { label: 'Mobile Number', value: mobileNumber || '—' },
    ...(cityArea ? [{ label: 'City / Area', value: cityArea }] : []),
    ...(companyName ? [{ label: 'Company Name', value: companyName }] : []),
    ...(gstNumber ? [{ label: 'GSTIN', value: gstNumber }] : []),
  ];

  return (
    <section
      aria-labelledby="account-details-heading"
      className="acct-fade-up flex flex-col justify-between rounded-[16px] border border-[#D6E8F5] bg-white p-5 shadow-[0_8px_24px_-18px_rgba(0,86,214,0.18)]"
    >
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#E6F0F8] pb-3.5">
          <h2
            id="account-details-heading"
            className="flex items-center gap-2 font-display text-[18px] font-bold text-[#0B2038] sm:text-[19px]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF7FF] text-[#007BFF]">
              <User className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
            </span>
            <span>Account Details</span>
          </h2>

          <button
            type="button"
            onClick={onEditDetails}
            className="inline-flex h-[34px] items-center gap-1.5 rounded-[9px] border border-[#CFE3F2] bg-white px-3 text-[12.5px] font-semibold text-[#0B2038] transition-colors hover:border-[#007BFF] hover:bg-[#EAF7FF] hover:text-[#0056D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
          >
            <Edit3 className="h-3.5 w-3.5 text-[#007BFF]" aria-hidden="true" />
            <span>Edit Details</span>
          </button>
        </div>

        <dl className="divide-y divide-[#EEF5FB]">
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex flex-col gap-0.5 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
            >
              <dt className="shrink-0 text-[13px] font-medium text-[#64748B] sm:text-[13.5px]">
                {row.label}
              </dt>
              <dd className="min-w-0 break-words text-[14px] font-semibold text-[#0B2038] [overflow-wrap:anywhere] sm:text-right">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Bottom Manage Account Security link */}
      <div className="mt-4 border-t border-[#E6F0F8] pt-3.5">
        <button
          type="button"
          onClick={onManageSecurity}
          className="group flex w-full items-center justify-between gap-2 rounded-[10px] bg-[#F5FAFE] px-3.5 py-2.5 text-left text-[13.5px] font-semibold text-[#0056D6] transition-colors hover:bg-[#EAF7FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
        >
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-[17px] w-[17px] text-[#007BFF]" aria-hidden="true" />
            <span>Manage Account Security</span>
          </span>
          <ChevronRight
            className="h-4 w-4 text-[#007BFF] transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </button>
      </div>
    </section>
  );
}

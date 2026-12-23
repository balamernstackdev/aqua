import React from 'react';

export interface GroupedSpecSection {
  groupName: string;
  rows: Array<{ key: string; value: string }>;
}

interface TechnicalSpecificationsTableProps {
  groups: GroupedSpecSection[];
}

export function TechnicalSpecificationsTable({ groups }: TechnicalSpecificationsTableProps) {
  if (!groups || groups.length === 0) {
    return (
      <p className="pdp-body text-[#64748B]">
        Detailed technical specifications for this product can be confirmed via our product support team.
      </p>
    );
  }

  return (
    <div className="pdp-tab-enter space-y-4">
      {groups.map(({ groupName, rows }) => (
        <div
          key={groupName}
          className="overflow-hidden rounded-[12px] border border-[#D6E8F5] bg-white"
        >
          <div className="border-b border-[#D6E8F5] bg-[#EAF7FF]/70 px-4 py-2">
            <h3 className="pdp-label font-semibold uppercase tracking-wider text-[#0056D6]">
              {groupName}
            </h3>
          </div>

          <dl className="divide-y divide-[#E8F2FA]">
            {rows.map((row, idx) => (
              <div
                key={`${groupName}-${row.key}-${idx}`}
                className={`grid gap-1 px-4 py-2.5 text-[13px] sm:grid-cols-12 sm:gap-4 ${
                  idx % 2 === 1 ? 'bg-[#F5F9FC]' : 'bg-white'
                }`}
              >
                <dt className="break-words font-medium text-[#64748B] sm:col-span-5 md:col-span-4">
                  {row.key}
                </dt>
                <dd className="break-words font-semibold text-[#0B2038] sm:col-span-7 md:col-span-8">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}

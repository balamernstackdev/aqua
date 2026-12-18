import React, { useMemo, useState } from 'react';
import { Building2, Eye, Mail, MapPin, Phone, Search, Trash2, X } from 'lucide-react';
import type { AdminB2bRow, AdminEnquiryRow } from './types';

interface AdminEnquiriesPanelProps {
  enquiries: AdminEnquiryRow[];
  b2bRequests: AdminB2bRow[];
  onUpdateEnquiryStatus: (id: number, status: string) => Promise<void>;
  onDeleteEnquiry: (id: number) => Promise<void>;
  onUpdateB2bStatus: (id: number, status: string) => Promise<void>;
  onDeleteB2b: (id: number) => Promise<void>;
}

const ENQUIRY_STATUS_STYLES: Record<string, string> = {
  new: 'bg-[#ECFDF0] text-[#007B16] border-[#009B1C]/25',
  contacted: 'bg-amber-50 text-amber-800 border-amber-200',
  qualified: 'bg-[#E0F2FE] text-[#0369A1] border-[#0369A1]/25',
  in_review: 'bg-amber-50 text-amber-800 border-amber-200',
  quoted: 'bg-[#E0F2FE] text-[#0369A1] border-[#0369A1]/25',
  closed: 'bg-slate-100 text-slate-600 border-slate-200',
};

export function AdminEnquiriesPanel({
  enquiries,
  b2bRequests,
  onUpdateEnquiryStatus,
  onDeleteEnquiry,
  onUpdateB2bStatus,
  onDeleteB2b,
}: AdminEnquiriesPanelProps) {
  const [subTab, setSubTab] = useState<'enquiries' | 'b2b'>('enquiries');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedEnquiry, setSelectedEnquiry] = useState<AdminEnquiryRow | null>(null);
  const [selectedB2b, setSelectedB2b] = useState<AdminB2bRow | null>(null);

  const filteredEnquiries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((e) => {
      if (statusFilter && e.status !== statusFilter) return false;
      if (!q) return true;
      const hay = `${e.name} ${e.mobileNumber} ${e.cityArea} ${e.intendedUse} ${e.productName || ''} ${e.message || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [enquiries, search, statusFilter]);

  const filteredB2b = useMemo(() => {
    const q = search.trim().toLowerCase();
    return b2bRequests.filter((r) => {
      if (statusFilter && r.status !== statusFilter) return false;
      if (!q) return true;
      const hay = `${r.companyName} ${r.contactName} ${r.mobileNumber} ${r.email} ${r.cityArea} ${r.serviceType}`.toLowerCase();
      return hay.includes(q);
    });
  }, [b2bRequests, search, statusFilter]);

  const statusOptions =
    subTab === 'enquiries'
      ? [
          ['', 'All'],
          ['new', 'New'],
          ['contacted', 'Contacted'],
          ['qualified', 'Qualified'],
          ['closed', 'Closed'],
        ]
      : [
          ['', 'All'],
          ['new', 'New'],
          ['in_review', 'In Review'],
          ['quoted', 'Quoted'],
          ['closed', 'Closed'],
        ];

  return (
    <div className="mt-6 space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setSubTab('enquiries');
                setStatusFilter('');
              }}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                subTab === 'enquiries'
                  ? 'bg-white text-[#0369A1] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Product Enquiries ({enquiries.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setSubTab('b2b');
                setStatusFilter('');
              }}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                subTab === 'b2b'
                  ? 'bg-white text-[#0369A1] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              B2B Requests ({b2bRequests.length})
            </button>
          </div>

          <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                subTab === 'enquiries'
                  ? 'Search name, mobile, city, or product...'
                  : 'Search company, contact, email, or service...'
              }
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm text-[#172338] focus:border-[#0369A1] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {statusOptions.map(([val, label]) => (
              <button
                key={val || 'all'}
                type="button"
                onClick={() => setStatusFilter(val)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  statusFilter === val
                    ? 'bg-[#0369A1] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {subTab === 'enquiries' ? filteredEnquiries.length : filteredB2b.length} results
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="overflow-x-auto">
          {subTab === 'enquiries' ? (
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Lead</th>
                  <th className="px-4 py-3.5">Requirement / Product</th>
                  <th className="px-4 py-3.5">Submitted</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEnquiries.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center">
                      <Mail className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
                      <p className="mt-2 text-sm font-semibold text-slate-800">
                        No matching enquiries
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredEnquiries.map((e) => (
                    <tr key={e.id} className="transition-colors hover:bg-[#F7FAFF]/70">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#172338]">{e.name}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {e.mobileNumber} • {e.cityArea}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <p className="font-semibold text-[#0369A1]">
                          {e.productName || e.intendedUse}
                        </p>
                        {e.productName && (
                          <p className="text-[11px] text-slate-500">{e.intendedUse}</p>
                        )}
                        {e.message && (
                          <p className="mt-1 line-clamp-1 max-w-md text-slate-600">{e.message}</p>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500">
                        {new Date(e.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={e.status}
                          aria-label={`Status for enquiry from ${e.name}`}
                          onChange={(ev) => void onUpdateEnquiryStatus(e.id, ev.target.value)}
                          className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold focus:outline-none ${
                            ENQUIRY_STATUS_STYLES[e.status] || 'border-slate-300 bg-white'
                          }`}
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="qualified">Qualified</option>
                          <option value="closed">Closed</option>
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedEnquiry(e)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0369A1] hover:text-[#0369A1]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>View</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void onDeleteEnquiry(e.id)}
                            title="Delete enquiry"
                            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 hover:border-[#FF4208] hover:text-[#FF4208]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Company &amp; Contact</th>
                  <th className="px-4 py-3.5">Service / Capacity</th>
                  <th className="px-4 py-3.5">Submitted</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredB2b.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center">
                      <Building2 className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
                      <p className="mt-2 text-sm font-semibold text-slate-800">
                        No matching B2B requests
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredB2b.map((r) => (
                    <tr key={r.id} className="transition-colors hover:bg-[#F7FAFF]/70">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#172338]">{r.companyName}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {r.contactName} • {r.mobileNumber} • {r.cityArea}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <p className="font-semibold text-[#0369A1]">{r.serviceType}</p>
                        {r.capacityRequirement && (
                          <p className="text-slate-600">Capacity: {r.capacityRequirement}</p>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500">
                        {new Date(r.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={r.status}
                          aria-label={`Status for B2B request from ${r.companyName}`}
                          onChange={(ev) => void onUpdateB2bStatus(r.id, ev.target.value)}
                          className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold focus:outline-none ${
                            ENQUIRY_STATUS_STYLES[r.status] || 'border-slate-300 bg-white'
                          }`}
                        >
                          <option value="new">New</option>
                          <option value="in_review">In Review</option>
                          <option value="quoted">Quoted</option>
                          <option value="closed">Closed</option>
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedB2b(r)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0369A1] hover:text-[#0369A1]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>View</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void onDeleteB2b(r.id)}
                            title="Delete B2B request"
                            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 hover:border-[#FF4208] hover:text-[#FF4208]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ENQUIRY DETAIL MODAL */}
      {selectedEnquiry && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedEnquiry(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0369A1]">
                  Product Enquiry #{selectedEnquiry.id}
                </p>
                <h2 className="mt-0.5 font-display text-lg font-bold text-slate-950">
                  {selectedEnquiry.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 p-6 text-xs">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-3">
                  <span className="text-slate-500">Mobile</span>
                  <a
                    href={`tel:${selectedEnquiry.mobileNumber}`}
                    className="mt-1 flex items-center gap-1.5 font-semibold text-[#0369A1] hover:underline"
                  >
                    <Phone className="h-3.5 w-3.5" /> {selectedEnquiry.mobileNumber}
                  </a>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <span className="text-slate-500">City / Area</span>
                  <p className="mt-1 flex items-center gap-1.5 font-semibold text-slate-900">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" /> {selectedEnquiry.cityArea}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <span className="text-slate-500">Intended Use</span>
                  <p className="mt-1 font-semibold text-slate-900">{selectedEnquiry.intendedUse}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <span className="text-slate-500">Product</span>
                  <p className="mt-1 font-semibold text-slate-900">
                    {selectedEnquiry.productName || 'General Guidance'}
                  </p>
                </div>
              </div>
              {selectedEnquiry.message && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="font-bold uppercase tracking-wider text-slate-500">Message</p>
                  <p className="mt-1.5 whitespace-pre-line text-sm text-slate-800">
                    {selectedEnquiry.message}
                  </p>
                </div>
              )}
            </div>
            <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-6 py-3.5">
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* B2B DETAIL MODAL */}
      {selectedB2b && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedB2b(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0369A1]">
                  B2B Service Request #{selectedB2b.id}
                </p>
                <h2 className="mt-0.5 font-display text-lg font-bold text-slate-950">
                  {selectedB2b.companyName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedB2b(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 p-6 text-xs">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-3">
                  <span className="text-slate-500">Contact Person</span>
                  <p className="mt-1 font-semibold text-slate-900">{selectedB2b.contactName}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <span className="text-slate-500">Mobile &amp; Email</span>
                  <p className="mt-1 font-semibold text-slate-900">{selectedB2b.mobileNumber}</p>
                  <p className="text-slate-600">{selectedB2b.email}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <span className="text-slate-500">Service Type</span>
                  <p className="mt-1 font-semibold text-[#0369A1]">{selectedB2b.serviceType}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <span className="text-slate-500">Capacity / GSTIN</span>
                  <p className="mt-1 font-semibold text-slate-900">
                    {selectedB2b.capacityRequirement || '—'}
                  </p>
                  {selectedB2b.gstNumber && (
                    <p className="font-mono text-slate-500">GST: {selectedB2b.gstNumber}</p>
                  )}
                </div>
              </div>
              {selectedB2b.message && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="font-bold uppercase tracking-wider text-slate-500">Details</p>
                  <p className="mt-1.5 whitespace-pre-line text-sm text-slate-800">
                    {selectedB2b.message}
                  </p>
                </div>
              )}
            </div>
            <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-6 py-3.5">
              <button
                type="button"
                onClick={() => setSelectedB2b(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

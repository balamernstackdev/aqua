import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  Mail,
  Package,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { AdminStatusBadge, AdminSummaryCard, AdminTableLoadingRow, getEnquiryStatusBadge } from './AdminUi';
import type { AdminB2bRow, AdminEnquiryRow } from './types';

interface AdminEnquiriesPanelProps {
  enquiries: AdminEnquiryRow[];
  b2bRequests: AdminB2bRow[];
  loading?: boolean;
  onDeleteEnquiry: (id: number) => Promise<void>;
  onUpdateB2bStatus: (id: number, status: string) => Promise<void>;
  onDeleteB2b: (id: number) => Promise<void>;
}

export function AdminEnquiriesPanel({
  enquiries,
  b2bRequests,
  loading = false,
  onDeleteEnquiry,
  onUpdateB2bStatus,
  onDeleteB2b,
}: AdminEnquiriesPanelProps) {
  const [subTab, setSubTab] = useState<'enquiries' | 'b2b'>('enquiries');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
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

  const activeList = subTab === 'enquiries' ? enquiries : b2bRequests;
  const newCount = activeList.filter((r) => r.status === 'new').length;
  const progressedStatus = subTab === 'enquiries' ? 'qualified' : 'quoted';
  const progressedLabel = subTab === 'enquiries' ? 'Qualified' : 'Quoted';
  const progressedCount = activeList.filter((r) => r.status === progressedStatus).length;
  const closedCount = activeList.filter((r) => r.status === 'closed').length;

  const statsLoading = loading && activeList.length === 0;

  return (
    <div className="mt-5 space-y-5">
      {/* Compact Summary Cards */}
      <section aria-label="Enquiries summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminSummaryCard
          label={subTab === 'enquiries' ? 'Total Enquiries' : 'B2B Requests'}
          value={activeList.length}
          loading={statsLoading}
          icon={subTab === 'enquiries' ? Mail : Building2}
          accent="blue"
          active={statusFilter === ''}
          onClick={() => setStatusFilter('')}
        />
        <AdminSummaryCard
          label="New"
          value={newCount}
          loading={statsLoading}
          icon={Clock}
          accent="amber"
          active={statusFilter === 'new'}
          onClick={() => setStatusFilter('new')}
        />
        <AdminSummaryCard
          label={progressedLabel}
          value={progressedCount}
          loading={statsLoading}
          icon={CheckCircle2}
          accent="teal"
          active={statusFilter === progressedStatus}
          onClick={() => setStatusFilter(progressedStatus)}
        />
        <AdminSummaryCard
          label="Closed"
          value={closedCount}
          loading={statsLoading}
          icon={Archive}
          accent="slate"
          active={statusFilter === 'closed'}
          onClick={() => setStatusFilter('closed')}
        />
      </section>

      {/* Toolbar */}
      <div className="admin-card flex flex-col gap-3 p-4">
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
                  ? 'bg-white text-[#0878D1] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B1F33]'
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
                  ? 'bg-white text-[#0878D1] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B1F33]'
              }`}
            >
              B2B Requests ({b2bRequests.length})
            </button>
          </div>

          <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search enquiries"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                subTab === 'enquiries'
                  ? 'Search name, mobile, city, or product...'
                  : 'Search company, contact, email, or service...'
              }
              className="admin-input w-full py-2 pl-9 pr-3 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by enquiry status">
            {statusOptions.map(([val, label]) => (
              <button
                key={val || 'all'}
                type="button"
                aria-pressed={statusFilter === val}
                onClick={() => setStatusFilter(val)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  statusFilter === val
                    ? 'bg-[#0878D1] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {statsLoading
              ? 'Loading...'
              : `${subTab === 'enquiries' ? filteredEnquiries.length : filteredB2b.length} results`}
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          {subTab === 'enquiries' ? (
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th scope="col" className="px-4 py-3.5">Lead</th>
                  <th scope="col" className="px-4 py-3.5">Requirement / Product</th>
                  <th scope="col" className="px-4 py-3.5">Submitted</th>
                  <th scope="col" className="px-4 py-3.5">Status</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {statsLoading ? (
                  <AdminTableLoadingRow colSpan={5} label="Loading enquiries..." />
                ) : filteredEnquiries.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center">
                      <Mail className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
                      <p className="mt-2 text-sm font-semibold text-[#0B1F33]">
                        No matching enquiries
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredEnquiries.map((e) => {
                    const badge = getEnquiryStatusBadge(e.status);
                    return (
                      <tr key={e.id} className="transition-colors hover:bg-[#F5F8FC]/80">
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-[#0B1F33]">{e.name}</p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {e.mobileNumber} • {e.cityArea}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          <div className="flex items-start gap-3">
                            {(e.productImageUrl || e.productSlug) ? (
                              <Link
                                to={`/admin/enquiries/${e.id}`}
                                className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-1 hover:border-[#0878D1]"
                              >
                                <img
                                  src={e.productImageUrl || '/images/cat-domestic.webp'}
                                  alt={e.productImageAlt || e.productName || 'Product'}
                                  className="h-full w-full object-contain"
                                />
                              </Link>
                            ) : (
                              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-400">
                                <Package className="h-4 w-4" aria-hidden="true" />
                              </span>
                            )}

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <Link
                                  to={`/admin/enquiries/${e.id}`}
                                  className="font-semibold text-[#0878D1] hover:underline"
                                >
                                  {e.productName || e.intendedUse}
                                </Link>
                                {e.productSlug && (
                                  <Link
                                    to={`/products/${e.productSlug}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="Open Product Listing Page"
                                    className="inline-flex items-center gap-0.5 rounded bg-[#EBF5FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#0878D1] hover:bg-[#DBEAFE]"
                                  >
                                    <span>Listing</span>
                                    <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                                  </Link>
                                )}
                              </div>
                              <p className="mt-0.5 text-[11px] text-slate-500">
                                {e.productCategoryName ? `${e.productCategoryName} • ` : ''}
                                {e.intendedUse}
                              </p>
                              {e.message && (
                                <p className="mt-1 line-clamp-1 max-w-md text-slate-600">{e.message}</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500">
                          {new Date(e.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="px-4 py-3.5">
                          <AdminStatusBadge label={badge.label} tone={badge.tone} showDot />
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Link
                              to={`/admin/enquiries/${e.id}`}
                              className="admin-btn-secondary min-h-[34px] px-2.5 py-1.5 text-xs"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>View</span>
                            </Link>
                            <button
                              type="button"
                              onClick={() => void onDeleteEnquiry(e.id)}
                              title="Delete enquiry"
                              aria-label={`Delete enquiry from ${e.name}`}
                              className="inline-flex min-h-[34px] items-center justify-center rounded-xl border border-slate-200 bg-white px-2 text-slate-400 transition-colors hover:border-[#DC2626] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          ) : (
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th scope="col" className="px-4 py-3.5">Company &amp; Contact</th>
                  <th scope="col" className="px-4 py-3.5">Service / Capacity</th>
                  <th scope="col" className="px-4 py-3.5">Submitted</th>
                  <th scope="col" className="px-4 py-3.5">Status</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {statsLoading ? (
                  <AdminTableLoadingRow colSpan={5} label="Loading B2B requests..." />
                ) : filteredB2b.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center">
                      <Building2 className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
                      <p className="mt-2 text-sm font-semibold text-[#0B1F33]">
                        No matching B2B requests
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredB2b.map((r) => {
                    const badge = getEnquiryStatusBadge(r.status);
                    return (
                      <tr key={r.id} className="transition-colors hover:bg-[#F5F8FC]/80">
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-[#0B1F33]">{r.companyName}</p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {r.contactName} • {r.mobileNumber} • {r.cityArea}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          <p className="font-semibold text-[#0878D1]">{r.serviceType}</p>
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
                          <AdminStatusBadge label={badge.label} tone={badge.tone} showDot />
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedB2b(r)}
                              className="admin-btn-secondary min-h-[34px] px-2.5 py-1.5 text-xs"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>View</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => void onDeleteB2b(r.id)}
                              title="Delete B2B request"
                              aria-label={`Delete B2B request from ${r.companyName}`}
                              className="inline-flex min-h-[34px] items-center justify-center rounded-xl border border-slate-200 bg-white px-2 text-slate-400 transition-colors hover:border-[#DC2626] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* B2B DETAIL MODAL */}
      {selectedB2b && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedB2b(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F33]/55 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0878D1]">
                  B2B Service Request #{selectedB2b.id}
                </p>
                <h2 className="mt-0.5 text-lg font-bold text-[#0B1F33]">
                  {selectedB2b.companyName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedB2b(null)}
                aria-label="Close B2B request dialog"
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 p-6 text-xs">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-3">
                  <span className="text-slate-500">Contact Person</span>
                  <p className="mt-1 font-semibold text-[#0B1F33]">{selectedB2b.contactName}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <span className="text-slate-500">Mobile &amp; Email</span>
                  <p className="mt-1 font-semibold text-[#0B1F33]">{selectedB2b.mobileNumber}</p>
                  <p className="text-slate-600">{selectedB2b.email}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <span className="text-slate-500">Service Type</span>
                  <p className="mt-1 font-semibold text-[#0878D1]">{selectedB2b.serviceType}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <span className="text-slate-500">Capacity / GSTIN</span>
                  <p className="mt-1 font-semibold text-[#0B1F33]">
                    {selectedB2b.capacityRequirement || '—'}
                  </p>
                  {selectedB2b.gstNumber && (
                    <p className="font-mono text-slate-500">GST: {selectedB2b.gstNumber}</p>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-3">
                <label htmlFor="b2b-modal-status" className="block font-semibold text-slate-500">
                  Request Status
                </label>
                <select
                  id="b2b-modal-status"
                  value={selectedB2b.status}
                  onChange={(e) => {
                    const nextStatus = e.target.value;
                    setSelectedB2b((prev) => (prev ? { ...prev, status: nextStatus } : prev));
                    void onUpdateB2bStatus(selectedB2b.id, nextStatus);
                  }}
                  className="admin-input mt-1.5 w-full px-3 py-2 text-xs font-semibold"
                >
                  <option value="new">New</option>
                  <option value="in_review">In Review</option>
                  <option value="quoted">Quoted</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              {selectedB2b.message && (
                <div className="rounded-xl border border-slate-200 bg-[#F5F8FC] p-4">
                  <p className="font-bold uppercase tracking-wider text-slate-500">Details</p>
                  <p className="mt-1.5 whitespace-pre-line text-sm text-slate-800">
                    {selectedB2b.message}
                  </p>
                </div>
              )}
            </div>
            <div className="flex justify-end border-t border-slate-200 bg-[#F8FAFC] px-6 py-3.5">
              <button
                type="button"
                onClick={() => setSelectedB2b(null)}
                className="admin-btn-secondary px-4 py-2 text-xs"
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

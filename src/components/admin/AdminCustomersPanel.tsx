import React, { useState } from 'react';
import { Building2, Eye, Mail, MapPin, Phone, Search, Users, X } from 'lucide-react';
import type { AdminUserRow } from './types';

interface AdminCustomersPanelProps {
  users: AdminUserRow[];
  search: string;
  onSearchChange: (q: string) => void;
  roleFilter: string;
  onRoleFilterChange: (role: string) => void;
  accountTypeFilter: string;
  onAccountTypeFilterChange: (type: string) => void;
  onUpdateUser: (
    id: number,
    patch: { role?: 'customer' | 'admin'; accountType?: 'individual' | 'b2b'; isActive?: boolean }
  ) => Promise<void>;
}

export function AdminCustomersPanel({
  users,
  search,
  onSearchChange,
  roleFilter,
  onRoleFilterChange,
  accountTypeFilter,
  onAccountTypeFilterChange,
  onUpdateUser,
}: AdminCustomersPanelProps) {
  const [selectedUser, setSelectedUser] = useState<AdminUserRow | null>(null);

  return (
    <div className="mt-6 space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search customers by name, email, or mobile..."
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm text-[#172338] focus:border-[#0369A1] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={accountTypeFilter}
            onChange={(e) => onAccountTypeFilterChange(e.target.value)}
            aria-label="Filter by account type"
            className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-slate-700 focus:border-[#0369A1] focus:bg-white focus:outline-none sm:w-44"
          >
            <option value="">All Account Types</option>
            <option value="individual">Individual</option>
            <option value="b2b">B2B / Business</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['', 'All Users'],
                ['customer', 'Customers'],
                ['admin', 'Admins'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val || 'all'}
                type="button"
                onClick={() => onRoleFilterChange(val)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  roleFilter === val
                    ? 'bg-[#0369A1] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {users.length} {users.length === 1 ? 'account' : 'accounts'}
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Customer / User</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Account Type</th>
                <th className="px-4 py-3.5">Orders</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <Users className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
                    <p className="mt-2 text-sm font-semibold text-slate-800">No matching users</p>
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="transition-colors hover:bg-[#F7FAFF]/70">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#172338]">{u.fullName}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {u.email} • {u.mobileNumber}
                      </p>
                      {u.companyName && (
                        <p className="mt-0.5 text-[11px] font-medium text-[#0369A1]">
                          {u.companyName}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={u.role}
                        aria-label={`Role for ${u.fullName}`}
                        onChange={(e) =>
                          void onUpdateUser(u.id, { role: e.target.value as 'customer' | 'admin' })
                        }
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold ${
                          u.role === 'admin'
                            ? 'border-[#172338] bg-[#172338] text-[#FFD101]'
                            : 'border-slate-300 bg-white text-slate-800'
                        }`}
                      >
                        <option value="customer">Customer</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={u.accountType}
                        aria-label={`Account type for ${u.fullName}`}
                        onChange={(e) =>
                          void onUpdateUser(u.id, {
                            accountType: e.target.value as 'individual' | 'b2b',
                          })
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                      >
                        <option value="individual">Individual</option>
                        <option value="b2b">B2B / Business</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-bold text-[#172338]">
                      {u.orderCount}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => void onUpdateUser(u.id, { isActive: !u.isActive })}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                          u.isActive
                            ? 'bg-[#ECFDF0] text-[#007B16]'
                            : 'bg-orange-100 text-[#C93000]'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            u.isActive ? 'bg-[#009B1C]' : 'bg-[#C93000]'
                          }`}
                          aria-hidden="true"
                        />
                        {u.isActive ? 'Active' : 'Deactivated'}
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedUser(u)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0369A1] hover:text-[#0369A1]"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* USER DETAIL MODAL */}
      {selectedUser && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedUser(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0369A1]">
                  Account Profile
                </p>
                <h2 className="mt-0.5 font-display text-lg font-bold text-slate-950">
                  {selectedUser.fullName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 p-6 text-xs">
              <div className="rounded-xl border border-slate-200 p-3.5 space-y-2">
                <p className="flex items-center gap-2 text-slate-700">
                  <Mail className="h-4 w-4 text-[#0369A1]" /> {selectedUser.email}
                </p>
                <p className="flex items-center gap-2 text-slate-700">
                  <Phone className="h-4 w-4 text-[#009B1C]" /> {selectedUser.mobileNumber}
                </p>
                {selectedUser.cityArea && (
                  <p className="flex items-center gap-2 text-slate-700">
                    <MapPin className="h-4 w-4 text-slate-400" /> {selectedUser.cityArea}
                  </p>
                )}
                {selectedUser.companyName && (
                  <p className="flex items-center gap-2 text-slate-700">
                    <Building2 className="h-4 w-4 text-slate-400" /> {selectedUser.companyName}
                  </p>
                )}
              </div>
              <dl className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 p-3">
                  <dt className="text-slate-500">Orders Placed</dt>
                  <dd className="mt-0.5 font-display text-base font-bold text-[#172338]">
                    {selectedUser.orderCount}
                  </dd>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <dt className="text-slate-500">Joined</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {new Date(selectedUser.createdAt).toLocaleDateString('en-IN')}
                  </dd>
                </div>
              </dl>
            </div>
            <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-6 py-3.5">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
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

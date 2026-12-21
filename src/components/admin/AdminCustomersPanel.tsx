import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Edit3,
  Eye,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  AdminCustomerEditModal,
  type CustomerEditTarget,
  type CustomerUpdatePayload,
} from './AdminCustomerEditModal';
import { AdminPagination, AdminStatusBadge, AdminSummaryCard, AdminTableLoadingRow } from './AdminUi';
import type { AdminUserRow } from './types';

interface AdminCustomersPanelProps {
  users: AdminUserRow[];
  loading?: boolean;
  search: string;
  onSearchChange: (q: string) => void;
  roleFilter: string;
  onRoleFilterChange: (role: string) => void;
  accountTypeFilter: string;
  onAccountTypeFilterChange: (type: string) => void;
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (nextPage: number) => void;
  onUserUpdated: (id: number, updated: CustomerUpdatePayload) => void;
}

export function AdminCustomersPanel({
  users,
  loading = false,
  search,
  onSearchChange,
  roleFilter,
  onRoleFilterChange,
  accountTypeFilter,
  onAccountTypeFilterChange,
  page,
  totalPages,
  total,
  onPageChange,
  onUserUpdated,
}: AdminCustomersPanelProps) {
  const [editingUser, setEditingUser] = useState<CustomerEditTarget | null>(null);

  const customersOnPage = users.filter((u) => u.role === 'customer').length;
  const b2bOnPage = users.filter((u) => u.accountType === 'b2b').length;
  const adminsOnPage = users.filter((u) => u.role === 'admin').length;

  return (
    <div className="mt-5 space-y-5">
      {/* Compact Summary Cards */}
      <section aria-label="Customers summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminSummaryCard
          label="Total Users"
          value={total}
          icon={Users}
          accent="blue"
          active={roleFilter === '' && accountTypeFilter === ''}
          onClick={() => {
            onRoleFilterChange('');
            onAccountTypeFilterChange('');
          }}
        />
        <AdminSummaryCard
          label="Customers (Page)"
          value={customersOnPage}
          icon={UserCheck}
          accent="teal"
          active={roleFilter === 'customer'}
          onClick={() => onRoleFilterChange('customer')}
        />
        <AdminSummaryCard
          label="B2B (Page)"
          value={b2bOnPage}
          icon={Building2}
          accent="amber"
          active={accountTypeFilter === 'b2b'}
          onClick={() => onAccountTypeFilterChange('b2b')}
        />
        <AdminSummaryCard
          label="Admins (Page)"
          value={adminsOnPage}
          icon={ShieldCheck}
          accent="slate"
          active={roleFilter === 'admin'}
          onClick={() => onRoleFilterChange('admin')}
        />
      </section>

      {/* Toolbar */}
      <div className="admin-card flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search customers by name, email, or mobile"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search customers by name, email, or mobile..."
              className="admin-input w-full py-2 pl-9 pr-3 text-sm"
            />
          </div>

          <select
            value={accountTypeFilter}
            onChange={(e) => onAccountTypeFilterChange(e.target.value)}
            aria-label="Filter by account type"
            className="admin-input w-full px-3 py-2 text-sm sm:w-48"
          >
            <option value="">All Account Types</option>
            <option value="individual">Individual</option>
            <option value="b2b">B2B / Business</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by user role">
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
                aria-pressed={roleFilter === val}
                onClick={() => onRoleFilterChange(val)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  roleFilter === val
                    ? 'bg-[#0878D1] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <span className="text-xs font-semibold text-slate-500">
            {total} {total === 1 ? 'account' : 'accounts'}
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3.5">Customer / User</th>
                <th scope="col" className="px-4 py-3.5">Role</th>
                <th scope="col" className="px-4 py-3.5">Account Type</th>
                <th scope="col" className="px-4 py-3.5">Orders</th>
                <th scope="col" className="px-4 py-3.5">Status</th>
                <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && users.length === 0 ? (
                <AdminTableLoadingRow colSpan={6} label="Loading customer accounts..." />
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <Users className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
                    <p className="mt-2 text-sm font-semibold text-[#0B1F33]">No matching users</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Adjust your search or role filters to find customer accounts.
                    </p>
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="transition-colors hover:bg-[#F5F8FC]/80">
                    <td className="px-4 py-3.5">
                      <Link
                        to={`/admin/customers/${u.id}`}
                        className="font-semibold text-[#0B1F33] hover:text-[#0878D1] hover:underline"
                      >
                        {u.fullName}
                      </Link>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {u.email} • {u.mobileNumber}
                      </p>
                      {u.companyName && (
                        <p className="mt-0.5 text-[11px] font-medium text-[#0878D1]">
                          {u.companyName}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      <AdminStatusBadge
                        label={u.role === 'admin' ? 'Admin' : 'Customer'}
                        tone={u.role === 'admin' ? 'navy' : 'slate'}
                      />
                    </td>

                    <td className="px-4 py-3.5">
                      <AdminStatusBadge
                        label={u.accountType === 'b2b' ? 'B2B / Business' : 'Individual'}
                        tone={u.accountType === 'b2b' ? 'blue' : 'slate'}
                      />
                    </td>

                    <td className="px-4 py-3.5 text-xs font-bold text-[#0B1F33]">
                      {u.orderCount}
                    </td>

                    <td className="px-4 py-3.5">
                      <AdminStatusBadge
                        label={u.isActive ? 'Active' : 'Deactivated'}
                        tone={u.isActive ? 'green' : 'red'}
                        showDot
                      />
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Link
                          to={`/admin/customers/${u.id}`}
                          aria-label={`View details for ${u.fullName}`}
                          className="admin-btn-secondary min-h-[34px] px-3 py-1.5 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>View</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => setEditingUser(u)}
                          aria-label={`Edit ${u.fullName}`}
                          className="admin-btn-secondary min-h-[34px] px-3 py-1.5 text-xs"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <AdminPagination
        page={page}
        totalPages={totalPages}
        total={total}
        itemLabel="accounts"
        onPageChange={onPageChange}
      />

      {/* Edit Customer Modal */}
      <AdminCustomerEditModal
        customer={editingUser}
        onClose={() => setEditingUser(null)}
        onSaved={onUserUpdated}
      />
    </div>
  );
}

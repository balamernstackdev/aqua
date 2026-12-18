'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

export type UserRole = 'customer' | 'admin';

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  mobileNumber: string;
  role: UserRole;
  accountType: 'individual' | 'b2b';
  companyName: string | null;
  gstNumber: string | null;
  cityArea: string | null;
  isActive?: boolean;
  createdAt?: string;
}

export interface UserOrderSummary {
  id: number;
  orderNumber: string;
  paymentMethod: string;
  paymentStatus?: string;
  orderStatus: string;
  subtotalAmount: number | null;
  currency: string;
  shippingAddress?: string;
  cityArea?: string;
  pincode?: string;
  itemCount: number;
  createdAt: string;
}

export interface UserB2BRequestSummary {
  id: number;
  companyName: string;
  serviceType: string;
  capacityRequirement: string | null;
  status: string;
  createdAt: string;
}

export interface UserEnquirySummary {
  id: number;
  productName: string | null;
  intendedUse: string;
  cityArea: string;
  status: string;
  message: string | null;
  createdAt: string;
}

export interface SavedAddress {
  id: number;
  label: string;
  recipientName: string;
  mobileNumber: string;
  email: string | null;
  shippingAddress: string;
  stateName: string;
  cityName: string;
  pincode: string;
  isDefault: boolean;
  updatedAt: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAdmin: boolean;
  addresses: SavedAddress[];
  orders: UserOrderSummary[];
  b2bRequests: UserB2BRequestSummary[];
  enquiries: UserEnquirySummary[];
  loading: boolean;
  refreshAuth: () => Promise<void>;
  setUserDirect: (user: AuthUser | null) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [orders, setOrders] = useState<UserOrderSummary[]>([]);
  const [b2bRequests, setB2bRequests] = useState<UserB2BRequestSummary[]>([]);
  const [enquiries, setEnquiries] = useState<UserEnquirySummary[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await apiFetch('/api/auth/me', { cache: 'no-store' });
      if (!res.ok) {
        setUser(null);
        setAddresses([]);
        setOrders([]);
        setB2bRequests([]);
        setEnquiries([]);
        return;
      }
      const data = await res.json();
      setUser(data.user || null);
      setAddresses(Array.isArray(data.addresses) ? data.addresses : []);
      setOrders(Array.isArray(data.orders) ? data.orders : []);
      setB2bRequests(Array.isArray(data.b2bRequests) ? data.b2bRequests : []);
      setEnquiries(Array.isArray(data.enquiries) ? data.enquiries : []);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAuth();
  }, [refreshAuth]);

  const signOut = useCallback(async () => {
    try {
      await apiFetch('/api/auth/signout', { method: 'POST' });
    } finally {
      setUser(null);
      setAddresses([]);
      setOrders([]);
      setB2bRequests([]);
      setEnquiries([]);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin: user?.role === 'admin',
        addresses,
        orders,
        b2bRequests,
        enquiries,
        loading,
        refreshAuth,
        setUserDirect: setUser,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}

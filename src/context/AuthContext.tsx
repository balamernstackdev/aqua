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

export interface UserOrderItemPreview {
  id: number;
  productName: string;
  productSlug: string;
  variantLabel: string | null;
  sku: string | null;
  quantity: number;
  unitPrice: number | null;
  lineTotal: number | null;
  productImageUrl: string | null;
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
  itemsPreview?: UserOrderItemPreview[];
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
  productSlug?: string | null;
  productImageUrl?: string | null;
  productImageAlt?: string | null;
  productCategoryName?: string | null;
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
  error: string | null;
  refreshAuth: () => Promise<void>;
  setUserDirect: (user: AuthUser | null) => void;
  signOut: () => Promise<void>;
}

const AUTH_CACHE_KEY = 'auro_auth_snapshot_v1';

interface AuthSnapshot {
  user: AuthUser | null;
  addresses: SavedAddress[];
  orders: UserOrderSummary[];
  b2bRequests: UserB2BRequestSummary[];
  enquiries: UserEnquirySummary[];
}

function readAuthSnapshot(): AuthSnapshot | null {
  try {
    const raw = window.sessionStorage.getItem(AUTH_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthSnapshot>;
    if (!parsed || typeof parsed !== 'object' || !('user' in parsed)) return null;
    return {
      user: parsed.user ?? null,
      addresses: Array.isArray(parsed.addresses) ? parsed.addresses : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      b2bRequests: Array.isArray(parsed.b2bRequests) ? parsed.b2bRequests : [],
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
    };
  } catch {
    return null;
  }
}

function writeAuthSnapshot(snapshot: AuthSnapshot | null) {
  try {
    if (!snapshot || !snapshot.user) {
      window.sessionStorage.removeItem(AUTH_CACHE_KEY);
      return;
    }
    window.sessionStorage.setItem(AUTH_CACHE_KEY, JSON.stringify(snapshot));
  } catch {
    // ignore sessionStorage quota/security errors
  }
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [initialSnapshot] = useState<AuthSnapshot | null>(() => readAuthSnapshot());
  const [user, setUser] = useState<AuthUser | null>(initialSnapshot?.user ?? null);
  const [addresses, setAddresses] = useState<SavedAddress[]>(initialSnapshot?.addresses ?? []);
  const [orders, setOrders] = useState<UserOrderSummary[]>(initialSnapshot?.orders ?? []);
  const [b2bRequests, setB2bRequests] = useState<UserB2BRequestSummary[]>(
    initialSnapshot?.b2bRequests ?? []
  );
  const [enquiries, setEnquiries] = useState<UserEnquirySummary[]>(
    initialSnapshot?.enquiries ?? []
  );
  const [loading, setLoading] = useState(() => initialSnapshot === null);
  const [error, setError] = useState<string | null>(null);

  const setUserDirect = useCallback((nextUser: AuthUser | null) => {
    setUser(nextUser);
    if (!nextUser) {
      setAddresses([]);
      setOrders([]);
      setB2bRequests([]);
      setEnquiries([]);
      writeAuthSnapshot(null);
      return;
    }
    const existing = readAuthSnapshot();
    writeAuthSnapshot({
      user: nextUser,
      addresses: existing?.addresses ?? [],
      orders: existing?.orders ?? [],
      b2bRequests: existing?.b2bRequests ?? [],
      enquiries: existing?.enquiries ?? [],
    });
  }, []);

  const refreshAuth = useCallback(async () => {
    setError(null);
    try {
      const res = await apiFetch('/api/auth/me', { cache: 'no-store' });
      if (!res.ok) {
        if (res.status >= 500) {
          setError('Unable to load your account right now. Please try again.');
        }
        if (res.status === 401 || res.status === 403 || res.status < 500) {
          setUser(null);
          setAddresses([]);
          setOrders([]);
          setB2bRequests([]);
          setEnquiries([]);
          writeAuthSnapshot(null);
        }
        return;
      }
      const data = await res.json();
      const nextSnapshot: AuthSnapshot = {
        user: data.user || null,
        addresses: Array.isArray(data.addresses) ? data.addresses : [],
        orders: Array.isArray(data.orders) ? data.orders : [],
        b2bRequests: Array.isArray(data.b2bRequests) ? data.b2bRequests : [],
        enquiries: Array.isArray(data.enquiries) ? data.enquiries : [],
      };
      setUser(nextSnapshot.user);
      setAddresses(nextSnapshot.addresses);
      setOrders(nextSnapshot.orders);
      setB2bRequests(nextSnapshot.b2bRequests);
      setEnquiries(nextSnapshot.enquiries);
      writeAuthSnapshot(nextSnapshot);
    } catch {
      setError('Unable to reach the server. Check your connection and retry.');
      if (!readAuthSnapshot()) {
        setUser(null);
        setAddresses([]);
        setOrders([]);
        setB2bRequests([]);
        setEnquiries([]);
      }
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
      writeAuthSnapshot(null);
      try {
        window.localStorage.removeItem('auro_water_saved_addresses_v1');
        for (let i = window.sessionStorage.length - 1; i >= 0; i -= 1) {
          const k = window.sessionStorage.key(i);
          if (k && k.startsWith('auro_order_confirmation_')) {
            window.sessionStorage.removeItem(k);
          }
        }
      } catch {
        // ignore storage cleanup errors
      }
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
        error,
        refreshAuth,
        setUserDirect,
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

'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  mobileNumber: string;
  accountType: 'individual' | 'b2b';
  companyName: string | null;
  gstNumber: string | null;
  cityArea: string | null;
}

export interface UserOrderSummary {
  id: number;
  orderNumber: string;
  paymentMethod: string;
  orderStatus: string;
  subtotalAmount: number | null;
  currency: string;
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

interface AuthContextValue {
  user: AuthUser | null;
  orders: UserOrderSummary[];
  b2bRequests: UserB2BRequestSummary[];
  loading: boolean;
  refreshAuth: () => Promise<void>;
  setUserDirect: (user: AuthUser | null) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [orders, setOrders] = useState<UserOrderSummary[]>([]);
  const [b2bRequests, setB2bRequests] = useState<UserB2BRequestSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (!res.ok) {
        setUser(null);
        setOrders([]);
        setB2bRequests([]);
        return;
      }
      const data = await res.json();
      setUser(data.user || null);
      setOrders(Array.isArray(data.orders) ? data.orders : []);
      setB2bRequests(Array.isArray(data.b2bRequests) ? data.b2bRequests : []);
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
      await fetch('/api/auth/signout', { method: 'POST' });
    } finally {
      setUser(null);
      setOrders([]);
      setB2bRequests([]);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        orders,
        b2bRequests,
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

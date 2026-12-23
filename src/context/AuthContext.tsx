'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { apiFetch, clearSessionToken } from '@/lib/api';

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

export interface CustomerNotification {
  id: number;
  orderId: number | null;
  orderNumber: string | null;
  eventType:
    | 'order_placed'
    | 'payment_paid'
    | 'payment_failed'
    | 'payment_updated'
    | 'status_updated'
    | 'tracking_updated'
    | string;
  title: string;
  message: string;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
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
  courierName?: string | null;
  trackingNumber?: string | null;
  dispatchNotes?: string | null;
  confirmedAt?: string | null;
  dispatchedAt?: string | null;
  deliveredAt?: string | null;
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
  notifications: CustomerNotification[];
  unreadNotificationsCount: number;
  notificationsLoading: boolean;
  notificationsLoaded: boolean;
  loading: boolean;
  error: string | null;
  refreshAuth: () => Promise<void>;
  refreshNotifications: (options?: { silent?: boolean }) => Promise<void>;
  markNotificationRead: (id: number) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  setUserDirect: (user: AuthUser | null) => void;
  signOut: () => Promise<void>;
}

const AUTH_CACHE_KEY = 'auro_auth_snapshot_v1';
let inFlightAuthMeRequest: Promise<{ ok: boolean; status: number; data: Record<string, unknown> | null }> | null = null;

interface AuthSnapshot {
  user: AuthUser | null;
  addresses: SavedAddress[];
  orders: UserOrderSummary[];
  b2bRequests: UserB2BRequestSummary[];
  enquiries: UserEnquirySummary[];
  unreadNotificationsCount?: number;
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
      unreadNotificationsCount:
        typeof parsed.unreadNotificationsCount === 'number' ? parsed.unreadNotificationsCount : 0,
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

function areNotificationsEqual(
  prev: CustomerNotification[],
  next: CustomerNotification[]
): boolean {
  if (prev === next) return true;
  if (prev.length !== next.length) return false;
  for (let i = 0; i < prev.length; i += 1) {
    const a = prev[i];
    const b = next[i];
    if (
      a.id !== b.id ||
      a.orderId !== b.orderId ||
      a.orderNumber !== b.orderNumber ||
      a.eventType !== b.eventType ||
      a.title !== b.title ||
      a.message !== b.message ||
      a.isRead !== b.isRead ||
      a.readAt !== b.readAt ||
      a.createdAt !== b.createdAt
    ) {
      return false;
    }
  }
  return true;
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
  const [notifications, setNotifications] = useState<CustomerNotification[]>([]);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState<number>(
    initialSnapshot?.unreadNotificationsCount ?? 0
  );
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsLoaded, setNotificationsLoaded] = useState(false);
  const notificationsInFlightRef = useRef<Promise<void> | null>(null);
  const [loading, setLoading] = useState(() => initialSnapshot === null);
  const [error, setError] = useState<string | null>(null);

  const setUserDirect = useCallback((nextUser: AuthUser | null) => {
    setUser(nextUser);
    if (!nextUser) {
      setAddresses([]);
      setOrders([]);
      setB2bRequests([]);
      setEnquiries([]);
      setNotifications([]);
      setUnreadNotificationsCount(0);
      setNotificationsLoaded(false);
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
      unreadNotificationsCount: existing?.unreadNotificationsCount ?? 0,
    });
  }, []);

  const refreshNotifications = useCallback(async (options?: { silent?: boolean }) => {
    if (notificationsInFlightRef.current) {
      return notificationsInFlightRef.current;
    }
    const silent = Boolean(options?.silent);
    if (!silent) {
      setNotificationsLoading(true);
    }
    const promise = (async () => {
      try {
        const res = await apiFetch('/api/auth/notifications', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        const nextItems: CustomerNotification[] = Array.isArray(data.items) ? data.items : [];
        setNotifications((prev) => (areNotificationsEqual(prev, nextItems) ? prev : nextItems));
        const count = Number(data.unreadCount || 0);
        setUnreadNotificationsCount((prev) => (prev === count ? prev : count));
        const existing = readAuthSnapshot();
        if (existing && existing.user && existing.unreadNotificationsCount !== count) {
          writeAuthSnapshot({ ...existing, unreadNotificationsCount: count });
        }
      } catch {
        // keep existing notifications on transient network error
      } finally {
        setNotificationsLoaded((prev) => (prev ? prev : true));
        if (!silent) {
          setNotificationsLoading(false);
        }
        notificationsInFlightRef.current = null;
      }
    })();
    notificationsInFlightRef.current = promise;
    return promise;
  }, []);

  const markNotificationRead = useCallback(async (id: number) => {
    let wasUnread = false;
    setNotifications((prev) =>
      prev.map((n) => {
        if (n.id === id) {
          if (!n.isRead) wasUnread = true;
          return { ...n, isRead: true, readAt: n.readAt || new Date().toISOString() };
        }
        return n;
      })
    );
    if (wasUnread) {
      setUnreadNotificationsCount((c) => Math.max(0, c - 1));
    }
    try {
      await apiFetch(`/api/auth/notifications/${id}/read`, { method: 'PATCH' });
    } catch {
      // keep optimistic update
    }
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    setNotifications((prev) =>
      prev.map((n) => (n.isRead ? n : { ...n, isRead: true, readAt: new Date().toISOString() }))
    );
    setUnreadNotificationsCount(0);
    const existing = readAuthSnapshot();
    if (existing && existing.user) {
      writeAuthSnapshot({ ...existing, unreadNotificationsCount: 0 });
    }
    try {
      await apiFetch('/api/auth/notifications/read-all', { method: 'POST' });
    } catch {
      // keep optimistic update
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    setError(null);
    try {
      const reqPromise =
        inFlightAuthMeRequest ??
        (inFlightAuthMeRequest = apiFetch('/api/auth/me', { cache: 'no-store' })
          .then(async (res) => {
            const data = res.ok
              ? ((await res.json()) as Record<string, unknown>)
              : null;
            return { ok: res.ok, status: res.status, data };
          })
          .finally(() => {
            inFlightAuthMeRequest = null;
          }));

      const res = await reqPromise;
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
          setNotifications([]);
          setUnreadNotificationsCount(0);
          setNotificationsLoaded(false);
          writeAuthSnapshot(null);
        }
        return;
      }
      const data = res.data || {};
      const nextSnapshot: AuthSnapshot = {
        user: (data.user as AuthUser | null) || null,
        addresses: Array.isArray(data.addresses) ? (data.addresses as SavedAddress[]) : [],
        orders: Array.isArray(data.orders) ? (data.orders as UserOrderSummary[]) : [],
        b2bRequests: Array.isArray(data.b2bRequests)
          ? (data.b2bRequests as UserB2BRequestSummary[])
          : [],
        enquiries: Array.isArray(data.enquiries) ? (data.enquiries as UserEnquirySummary[]) : [],
        unreadNotificationsCount: Number(data.unreadNotificationsCount || 0),
      };
      if (!data?.user) {
        clearSessionToken();
        setNotifications([]);
        setNotificationsLoaded(false);
      }
      setUser(nextSnapshot.user);
      setAddresses(nextSnapshot.addresses);
      setOrders(nextSnapshot.orders);
      setB2bRequests(nextSnapshot.b2bRequests);
      setEnquiries(nextSnapshot.enquiries);
      setUnreadNotificationsCount(nextSnapshot.unreadNotificationsCount ?? 0);
      writeAuthSnapshot(nextSnapshot);
    } catch {
      setError('Unable to reach the server. Check your connection and retry.');
      if (!readAuthSnapshot()) {
        setUser(null);
        setAddresses([]);
        setOrders([]);
        setB2bRequests([]);
        setEnquiries([]);
        setNotifications([]);
        setUnreadNotificationsCount(0);
        setNotificationsLoaded(false);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAuth();
  }, [refreshAuth]);

  const userId = user?.id ?? null;

  // Lightweight background polling for signed-in users so admin status/tracking updates appear
  useEffect(() => {
    if (!userId) return;
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void refreshNotifications({ silent: true });
      }
    }, 60000);
    return () => window.clearInterval(interval);
  }, [userId, refreshNotifications]);

  const signOut = useCallback(async () => {
    try {
      await apiFetch('/api/auth/signout', { method: 'POST' });
    } finally {
      setUser(null);
      setAddresses([]);
      setOrders([]);
      setB2bRequests([]);
      setEnquiries([]);
      setNotifications([]);
      setUnreadNotificationsCount(0);
      setNotificationsLoaded(false);
      clearSessionToken();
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

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      user,
      isAdmin: user?.role === 'admin',
      addresses,
      orders,
      b2bRequests,
      enquiries,
      notifications,
      unreadNotificationsCount,
      notificationsLoading,
      notificationsLoaded,
      loading,
      error,
      refreshAuth,
      refreshNotifications,
      markNotificationRead,
      markAllNotificationsRead,
      setUserDirect,
      signOut,
    }),
    [
      user,
      addresses,
      orders,
      b2bRequests,
      enquiries,
      notifications,
      unreadNotificationsCount,
      notificationsLoading,
      notificationsLoaded,
      loading,
      error,
      refreshAuth,
      refreshNotifications,
      markNotificationRead,
      markAllNotificationsRead,
      setUserDirect,
      signOut,
    ]
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}

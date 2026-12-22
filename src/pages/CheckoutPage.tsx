import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Banknote,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import {
  ADDRESS_LABELS,
  formatAddressLabel,
  OFFICE_TIMING_PRESETS,
  parseAddressLabel,
  type AddressType,
} from '@/components/AccountAddressesSection';
import { getCartItemKey, useCart } from '@/context/CartContext';
import { useAuth, type SavedAddress } from '@/context/AuthContext';
import { apiFetch, apiUrl } from '@/lib/api';
import { formatInr } from '@/lib/currency';
import {
  INDIA_STATES_AND_CITIES,
  matchIndiaLocation,
  OTHER_CITY_OPTION,
} from '@/lib/indiaLocations';
import { usePageMeta } from '@/lib/usePageMeta';
import { cacheOrderConfirmation, type OrderConfirmationData } from './OrderSuccessPage';

const RZP_IN_FLIGHT_KEY = 'auro_rzp_in_flight_order_v1';
const RZP_IN_FLIGHT_TOKEN_KEY = 'auro_rzp_in_flight_token_v1';

interface PaymentConfig {
  razorpayEnabled: boolean;
  codEnabled?: boolean;
  b2bInvoiceEnabled?: boolean;
  codInstructions?: string | null;
  mode: 'test' | 'live' | 'unconfigured';
}

interface AvailableCoupon {
  code: string;
  description: string | null;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number | null;
  categoryId?: number | null;
  categoryName?: string | null;
  productId?: number | null;
  productName?: string | null;
  expiresAt: string | null;
}

interface AppliedCoupon {
  couponId: number;
  code: string;
  description: string | null;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  discountAmount: number;
  originalSubtotal: number;
  finalTotal: number;
}

function submitRazorpayHostedCheckout(fields: Record<string, string>) {
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = 'https://api.razorpay.com/v1/checkout/embedded';
  form.style.display = 'none';

  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }

  document.body.appendChild(form);
  form.submit();
}

const LEGACY_ADDRESS_STORAGE_KEY = 'auro_water_saved_addresses_v1';
const USER_ADDRESS_STORAGE_PREFIX = 'auro_water_saved_addresses_v1_u';

interface LocalSavedAddress {
  localKey: string;
  dbId?: number;
  label: string;
  recipientName: string;
  mobileNumber: string;
  email: string;
  shippingAddress: string;
  stateName: string;
  cityName: string;
  pincode: string;
  isDefault?: boolean;
  source: 'db' | 'order' | 'local';
}

function readLocalAddresses(storageKey: string | null): LocalSavedAddress[] {
  if (!storageKey) return [];
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalAddresses(storageKey: string | null, list: LocalSavedAddress[]) {
  if (!storageKey) return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(list.slice(0, 10)));
  } catch {
    // ignore storage quota errors
  }
}

export function CheckoutPage() {
  usePageMeta(
    'Final Checkout',
    'Complete your Auro Water order online via Razorpay or with Cash on Delivery (COD).',
    '/checkout',
    { noIndex: true }
  );

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { items, totalItems, clearCart } = useCart();
  const { user, loading: authLoading, addresses: dbAddresses, orders: userOrders, refreshAuth } = useAuth();
  const userAddressStorageKey = user ? `${USER_ADDRESS_STORAGE_PREFIX}${user.id}` : null;

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [customCity, setCustomCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [addressLabel, setAddressLabel] = useState<AddressType>('Home');
  const [officeTiming, setOfficeTiming] = useState<string>(OFFICE_TIMING_PRESETS[0]);
  const [saveAddress, setSaveAddress] = useState(true);
  const [localSavedAddresses, setLocalSavedAddresses] = useState<LocalSavedAddress[]>([]);
  const [activeAddressKey, setActiveAddressKey] = useState<string | null>(null);
  const [autoAppliedInitial, setAutoAppliedInitial] = useState(false);
  const [savingAddressOnly, setSavingAddressOnly] = useState(false);
  const [addressToast, setAddressToast] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'razorpay'>('cod');
  const [notes, setNotes] = useState('');

  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig | null>(null);
  const [couponInput, setCouponInput] = useState('');
  const [availableCoupons, setAvailableCoupons] = useState<AvailableCoupon[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [couponApplying, setCouponApplying] = useState(false);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusLabel, setStatusLabel] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const checkAbortedRazorpayReturn = () => {
      try {
        const pendingOrder = window.sessionStorage.getItem(RZP_IN_FLIGHT_KEY);
        if (!pendingOrder) return;
        const pendingToken = window.sessionStorage.getItem(RZP_IN_FLIGHT_TOKEN_KEY) || '';
        window.sessionStorage.removeItem(RZP_IN_FLIGHT_KEY);
        window.sessionStorage.removeItem(RZP_IN_FLIGHT_TOKEN_KEY);
        setSubmitting(false);
        setStatusLabel('');
        void apiFetch('/api/orders/razorpay/cancel', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderNumber: pendingOrder, token: pendingToken }),
          keepalive: true,
        }).catch(() => {});
        const params = new URLSearchParams({ payment_cancelled: '1', order: pendingOrder });
        if (pendingToken) params.set('token', pendingToken);
        navigate(`/cart?${params.toString()}`, { replace: true });
      } catch {
        // ignore sessionStorage access errors
      }
    };

    checkAbortedRazorpayReturn();
    const handlePageShow = () => checkAbortedRazorpayReturn();
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, [navigate]);

  useEffect(() => {
    const paymentError = (searchParams.get('payment_error') || '').trim();
    const paymentCancelled = searchParams.get('payment_cancelled') === '1';
    const refOrder = (searchParams.get('order') || '').trim();

    if (!paymentError && !paymentCancelled) return;

    const params = new URLSearchParams();
    if (paymentError) params.set('payment_error', paymentError);
    if (paymentCancelled) params.set('payment_cancelled', '1');
    if (refOrder) params.set('order', refOrder);
    navigate(`/cart?${params.toString()}`, { replace: true });
  }, [searchParams, setSearchParams, navigate]);

  const { allItemsHavePrice, estimatedSubtotal } = useMemo(() => {
    if (items.length === 0) {
      return { allItemsHavePrice: false, estimatedSubtotal: null as number | null };
    }
    let total = 0;
    for (const item of items) {
      if (item.unitPrice == null || item.unitPrice <= 0) {
        return { allItemsHavePrice: false, estimatedSubtotal: null as number | null };
      }
      total += item.unitPrice * item.quantity;
    }
    return {
      allItemsHavePrice: true,
      estimatedSubtotal: Math.round(total * 100) / 100,
    };
  }, [items]);

  const payableTotal = useMemo(() => {
    if (estimatedSubtotal == null) return null;
    if (!appliedCoupon) return estimatedSubtotal;
    return Math.max(1, Math.round((estimatedSubtotal - appliedCoupon.discountAmount) * 100) / 100);
  }, [estimatedSubtotal, appliedCoupon]);

  // Clear applied coupon if cart total changes below the evaluated subtotal
  useEffect(() => {
    if (!appliedCoupon) return;
    if (estimatedSubtotal == null || Math.abs(estimatedSubtotal - appliedCoupon.originalSubtotal) > 0.01) {
      setAppliedCoupon(null);
      setCouponSuccess('');
    }
  }, [estimatedSubtotal, appliedCoupon]);

  useEffect(() => {
    let active = true;
    apiFetch('/api/coupons/available', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data.items)) setAvailableCoupons(data.items);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function applyCouponCode(codeOverride?: string) {
    const code = (codeOverride ?? couponInput).trim().toUpperCase();
    setCouponError('');
    setCouponSuccess('');
    if (!code) {
      setCouponError('Please enter a coupon code.');
      return;
    }
    if (estimatedSubtotal == null || estimatedSubtotal <= 0) {
      setCouponError('Coupons require verified pricing for all cart items.');
      return;
    }
    setCouponApplying(true);
    try {
      const res = await apiFetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          subtotal: estimatedSubtotal,
          mobileNumber,
          items: items.map((it) => ({
            productSlug: it.slug,
            variantId: it.variantId ?? null,
            variantSku: it.variantSku ?? null,
            quantity: it.quantity,
          })),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.coupon) {
        setAppliedCoupon(null);
        setCouponError(data?.error || 'Coupon could not be applied.');
        return;
      }
      setCouponInput(data.coupon.code);
      setAppliedCoupon(data.coupon);
      setCouponSuccess(
        data.message || `Coupon ${data.coupon.code} applied!`
      );
    } catch {
      setCouponError('Unable to validate coupon right now.');
    } finally {
      setCouponApplying(false);
    }
  }

  function removeAppliedCoupon() {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponError('');
    setCouponSuccess('');
  }

  const razorpayUnavailable =
    paymentConfig !== null && !paymentConfig.razorpayEnabled;
  const codUnavailable =
    paymentConfig !== null && paymentConfig.codEnabled === false;

  useEffect(() => {
    if ((!allItemsHavePrice || razorpayUnavailable) && paymentMethod === 'razorpay' && !codUnavailable) {
      setPaymentMethod('cod');
    } else if (codUnavailable && !razorpayUnavailable && allItemsHavePrice && paymentMethod === 'cod') {
      setPaymentMethod('razorpay');
    }
  }, [allItemsHavePrice, razorpayUnavailable, codUnavailable, paymentMethod]);

  useEffect(() => {
    let active = true;
    async function fetchPaymentConfig() {
      try {
        const res = await apiFetch('/api/orders/payment-config', { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as PaymentConfig;
        if (active) {
          setPaymentConfig(data);
        }
      } catch {
        // leave null; handled gracefully if user attempts online payment
      }
    }
    void fetchPaymentConfig();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.removeItem(LEGACY_ADDRESS_STORAGE_KEY);
    } catch {
      // ignore storage cleanup errors
    }
    if (authLoading) return;
    if (!user || !userAddressStorageKey) {
      setLocalSavedAddresses([]);
      setActiveAddressKey(null);
      setAutoAppliedInitial(false);
      setCustomerName('');
      setCustomerEmail('');
      setMobileNumber('');
      setShippingAddress('');
      setSelectedState('');
      setSelectedCity('');
      setCustomCity('');
      setPincode('');
      setCompanyName('');
      setGstNumber('');
      return;
    }
    setLocalSavedAddresses(readLocalAddresses(userAddressStorageKey));
  }, [authLoading, user, userAddressStorageKey]);

  useEffect(() => {
    if (!user) return;
    setCustomerName((prev) => prev || user.fullName);
    setCustomerEmail((prev) => prev || user.email);
    setMobileNumber((prev) => prev || user.mobileNumber);
    if (user.cityArea && !shippingAddress) {
      const matched = matchIndiaLocation(user.cityArea);
      setSelectedState((prev) => prev || matched.state);
      setSelectedCity((prev) => prev || matched.city);
      setCustomCity((prev) => prev || matched.customCity);
    }
    setCompanyName((prev) => prev || user.companyName || '');
    setGstNumber((prev) => prev || user.gstNumber || '');
  }, [user, shippingAddress]);

  const savedAddressOptions = useMemo<LocalSavedAddress[]>(() => {
    if (!user) return [];
    const merged: LocalSavedAddress[] = [];
    const seen = new Set<string>();

    const makeDedupKey = (addr: string, pin: string) =>
      `${addr.trim().toLowerCase()}::${pin.trim().toLowerCase()}`;

    for (const a of dbAddresses as SavedAddress[]) {
      const dedup = makeDedupKey(a.shippingAddress, a.pincode);
      if (seen.has(dedup)) continue;
      seen.add(dedup);
      merged.push({
        localKey: `db-${a.id}`,
        dbId: a.id,
        label: a.label || 'Saved',
        recipientName: a.recipientName,
        mobileNumber: a.mobileNumber,
        email: a.email || '',
        shippingAddress: a.shippingAddress,
        stateName: a.stateName || '',
        cityName: a.cityName || '',
        pincode: a.pincode,
        isDefault: a.isDefault,
        source: 'db',
      });
    }

    if (user) {
      for (const ord of userOrders) {
        if (!ord.shippingAddress || !ord.pincode) continue;
        const dedup = makeDedupKey(ord.shippingAddress, ord.pincode);
        if (seen.has(dedup)) continue;
        seen.add(dedup);
        const parsedLoc = matchIndiaLocation(ord.cityArea || '');
        merged.push({
          localKey: `ord-${ord.id}`,
          label: 'Past Order',
          recipientName: user.fullName,
          mobileNumber: user.mobileNumber,
          email: user.email,
          shippingAddress: ord.shippingAddress,
          stateName: parsedLoc.state,
          cityName: parsedLoc.city === OTHER_CITY_OPTION ? parsedLoc.customCity : parsedLoc.city,
          pincode: ord.pincode,
          source: 'order',
        });
      }
    }

    for (const loc of localSavedAddresses) {
      const dedup = makeDedupKey(loc.shippingAddress, loc.pincode);
      if (seen.has(dedup)) continue;
      seen.add(dedup);
      merged.push(loc);
    }

    return merged;
  }, [dbAddresses, userOrders, user, localSavedAddresses]);

  function applySavedAddress(addr: LocalSavedAddress) {
    setActiveAddressKey(addr.localKey);
    setCustomerName(addr.recipientName || user?.fullName || '');
    setMobileNumber(addr.mobileNumber || user?.mobileNumber || '');
    setCustomerEmail(addr.email || user?.email || '');
    setShippingAddress(addr.shippingAddress);
    setPincode(addr.pincode);
    setFieldErrors({});
    setAddressToast('');

    const combinedCityState =
      addr.cityName && addr.stateName
        ? `${addr.cityName}, ${addr.stateName}`
        : addr.cityName || addr.stateName || '';
    const matched = matchIndiaLocation(combinedCityState);
    if (matched.state) {
      setSelectedState(matched.state);
      setSelectedCity(matched.city);
      setCustomCity(matched.customCity);
    } else {
      setSelectedState(addr.stateName || '');
      if (addr.cityName) {
        setSelectedCity(OTHER_CITY_OPTION);
        setCustomCity(addr.cityName);
      } else {
        setSelectedCity('');
        setCustomCity('');
      }
    }
  }

  function startNewAddress() {
    setActiveAddressKey('new');
    setShippingAddress('');
    setSelectedState('');
    setSelectedCity('');
    setCustomCity('');
    setPincode('');
    setFieldErrors({});
    setAddressToast('');
  }

  // Auto-select the default/most recent saved address once on initial load
  useEffect(() => {
    if (autoAppliedInitial || savedAddressOptions.length === 0) return;
    if (shippingAddress.trim().length > 0 || pincode.trim().length > 0) {
      setAutoAppliedInitial(true);
      return;
    }
    const defaultAddr =
      savedAddressOptions.find((a) => a.isDefault) || savedAddressOptions[0];
    if (defaultAddr) {
      applySavedAddress(defaultAddr);
      setAutoAppliedInitial(true);
    }
  }, [savedAddressOptions, autoAppliedInitial, shippingAddress, pincode]);

  function persistLocalAddressSnapshot() {
    if (!user || !userAddressStorageKey || !saveAddress || !shippingAddress.trim() || !pincode.trim()) return;
    const resolvedCityVal =
      selectedCity === OTHER_CITY_OPTION ? customCity.trim() : selectedCity.trim();
    const newEntry: LocalSavedAddress = {
      localKey: `local-${Date.now()}`,
      label: formatAddressLabel(addressLabel, officeTiming),
      recipientName: customerName.trim(),
      mobileNumber: mobileNumber.trim(),
      email: customerEmail.trim(),
      shippingAddress: shippingAddress.trim(),
      stateName: selectedState,
      cityName: resolvedCityVal,
      pincode: pincode.trim(),
      isDefault: true,
      source: 'local',
    };
    const filtered = localSavedAddresses.filter(
      (a) =>
        !(
          a.shippingAddress.trim().toLowerCase() === newEntry.shippingAddress.toLowerCase() &&
          a.pincode.trim().toLowerCase() === newEntry.pincode.toLowerCase()
        )
    );
    const updated = [newEntry, ...filtered];
    setLocalSavedAddresses(updated);
    writeLocalAddresses(userAddressStorageKey, updated);
  }

  async function handleSaveAddressNow() {
    setErrorMsg('');
    setAddressToast('');
    const resolvedCityVal =
      selectedCity === OTHER_CITY_OPTION ? customCity.trim() : selectedCity.trim();
    if (!customerName.trim() || !mobileNumber.trim() || !shippingAddress.trim() || !selectedState || !resolvedCityVal || !pincode.trim()) {
      setErrorMsg('Please fill Name, Mobile, Street Address, State, City, and PIN before saving.');
      return;
    }

    setSavingAddressOnly(true);
    try {
      persistLocalAddressSnapshot();
      if (user) {
        const res = await apiFetch('/api/auth/addresses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            label: formatAddressLabel(addressLabel, officeTiming),
            recipientName: customerName.trim(),
            mobileNumber: mobileNumber.trim(),
            email: customerEmail.trim(),
            shippingAddress: shippingAddress.trim(),
            stateName: selectedState,
            cityName: resolvedCityVal,
            pincode: pincode.trim(),
            isDefault: true,
          }),
        });
        if (!res.ok) {
          const d = await res.json().catch(() => null);
          setErrorMsg(d?.error || 'Could not save address to your account.');
          return;
        }
        await refreshAuth();
      }
      setAddressToast('Address saved! You can select it anytime for future orders.');
    } finally {
      setSavingAddressOnly(false);
    }
  }

  async function handleDeleteSavedAddress(addr: LocalSavedAddress) {
    if (addr.dbId && user) {
      await apiFetch(`/api/auth/addresses/${addr.dbId}`, { method: 'DELETE' });
      await refreshAuth();
    }
    const nextLocal = localSavedAddresses.filter(
      (a) =>
        !(
          a.localKey === addr.localKey ||
          (a.shippingAddress.trim().toLowerCase() === addr.shippingAddress.trim().toLowerCase() &&
            a.pincode.trim().toLowerCase() === addr.pincode.trim().toLowerCase())
        )
    );
    setLocalSavedAddresses(nextLocal);
    writeLocalAddresses(userAddressStorageKey, nextLocal);
    if (activeAddressKey === addr.localKey) {
      setActiveAddressKey(null);
    }
  }

  const availableCities = useMemo(() => {
    const found = INDIA_STATES_AND_CITIES.find((s) => s.state === selectedState);
    return found ? found.cities : [];
  }, [selectedState]);

  const resolvedCityName =
    selectedCity === OTHER_CITY_OPTION ? customCity.trim() : selectedCity.trim();
  const cityArea =
    resolvedCityName && selectedState
      ? `${resolvedCityName}, ${selectedState}`
      : resolvedCityName;

  function buildOrderItemsPayload() {
    return items.map((i) => ({
      productSlug: i.slug,
      productName: i.name,
      sku: i.variantSku || i.sku,
      variantId: i.variantId ?? null,
      variantSku: i.variantSku ?? null,
      variantLabel: i.variantLabel ?? null,
      quantity: i.quantity,
    }));
  }

  async function handleCodCheckout() {
    setStatusLabel('Placing COD Order...');
    const res = await apiFetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName,
        customerEmail,
        mobileNumber,
        shippingAddress,
        cityArea,
        stateName: selectedState,
        cityName: resolvedCityName,
        saveAddress,
        addressLabel: formatAddressLabel(addressLabel, officeTiming),
        pincode,
        companyName,
        gstNumber,
        paymentMethod: 'cod',
        couponCode: appliedCoupon?.code || '',
        notes,
        items: buildOrderItemsPayload(),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      if (data.fieldErrors) setFieldErrors(data.fieldErrors);
      setErrorMsg(data.error || 'Unable to place order. Ensure backend & PostgreSQL are running.');
      setSubmitting(false);
      setStatusLabel('');
      return;
    }

    persistLocalAddressSnapshot();
    clearCart();
    if (user) void refreshAuth();
    const orderConfirmation: OrderConfirmationData = {
      orderNumber: data.order.orderNumber,
      confirmationToken: data.order.confirmationToken,
      paymentMethod: data.order.paymentMethod,
      paymentStatus: data.order.paymentStatus,
      orderStatus: data.order.orderStatus || 'placed',
      subtotalAmount: data.order.subtotalAmount,
      itemCount: data.order.itemCount,
      message: data.message,
      createdAt: data.order.createdAt,
    };
    cacheOrderConfirmation(orderConfirmation);
    setSubmitting(false);
    setStatusLabel('');
    const query = new URLSearchParams({ order: orderConfirmation.orderNumber });
    if (orderConfirmation.confirmationToken) {
      query.set('token', orderConfirmation.confirmationToken);
    }
    navigate(`/checkout/success?${query.toString()}`, {
      state: { order: orderConfirmation },
    });
  }

  async function handleRazorpayCheckout() {
    setStatusLabel('Redirecting to Razorpay Checkout...');

    const createRes = await apiFetch('/api/orders/razorpay/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName,
        customerEmail,
        mobileNumber,
        shippingAddress,
        cityArea,
        stateName: selectedState,
        cityName: resolvedCityName,
        saveAddress,
        addressLabel: formatAddressLabel(addressLabel, officeTiming),
        pincode,
        companyName,
        gstNumber,
        couponCode: appliedCoupon?.code || '',
        notes,
        items: buildOrderItemsPayload(),
      }),
    });

    const createData = await createRes.json();
    if (!createRes.ok) {
      if (createData.fieldErrors) setFieldErrors(createData.fieldErrors);
      setErrorMsg(createData.error || 'Unable to start Razorpay payment.');
      setSubmitting(false);
      setStatusLabel('');
      return;
    }

    const orderNumber: string = createData.order.orderNumber;
    const itemCount: number = createData.order.itemCount;
    const razorpayOrderId: string = createData.razorpayOrder.id;

    persistLocalAddressSnapshot();
    cacheOrderConfirmation({
      orderNumber,
      confirmationToken: createData.order.confirmationToken,
      paymentMethod: 'razorpay',
      paymentStatus: 'pending',
      orderStatus: createData.order.orderStatus || 'placed',
      subtotalAmount: createData.order.subtotalAmount,
      itemCount,
      createdAt: createData.order.createdAt,
    });

    const returnOrigin = window.location.origin;
    const callbackEndpoint = new URL(apiUrl('/api/orders/razorpay/callback'), returnOrigin);
    callbackEndpoint.searchParams.set('order', orderNumber);
    callbackEndpoint.searchParams.set('return_origin', returnOrigin);

    const cancelUrl = new URL('/cart', returnOrigin);
    cancelUrl.searchParams.set('payment_cancelled', '1');
    cancelUrl.searchParams.set('order', orderNumber);
    if (createData.order.confirmationToken) {
      cancelUrl.searchParams.set('token', String(createData.order.confirmationToken));
    }

    try {
      window.sessionStorage.setItem(RZP_IN_FLIGHT_KEY, orderNumber);
      if (createData.order.confirmationToken) {
        window.sessionStorage.setItem(
          RZP_IN_FLIGHT_TOKEN_KEY,
          String(createData.order.confirmationToken)
        );
      }
    } catch {
      // ignore sessionStorage errors
    }

    const fields: Record<string, string> = {
      key_id: String(createData.keyId),
      amount: String(createData.razorpayOrder.amount),
      currency: String(createData.razorpayOrder.currency || 'INR'),
      order_id: razorpayOrderId,
      name: 'Auro Water',
      description: `Order ${orderNumber}`,
      'prefill[name]': customerName.trim(),
      'prefill[contact]': mobileNumber.trim(),
      'notes[order_number]': orderNumber,
      callback_url: callbackEndpoint.toString(),
      cancel_url: cancelUrl.toString(),
    };
    if (customerEmail.trim()) {
      fields['prefill[email]'] = customerEmail.trim();
    }

    submitRazorpayHostedCheckout(fields);
  }

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setFieldErrors({});
    if (items.length === 0) return;

    const nextFieldErrors: Record<string, string> = {};
    if (!selectedState) {
      nextFieldErrors.state = 'Please select your state.';
    }
    if (!resolvedCityName || resolvedCityName.length < 2) {
      nextFieldErrors.cityArea = 'Please select or enter your city / area.';
    }
    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setErrorMsg('Please complete the required state and city fields.');
      return;
    }

    setSubmitting(true);
    try {
      if (paymentMethod === 'razorpay') {
        await handleRazorpayCheckout();
      } else {
        await handleCodCheckout();
      }
    } catch {
      setErrorMsg('Unable to reach the backend API. Please ensure the Express server is running.');
      setSubmitting(false);
      setStatusLabel('');
    }
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-2 pb-8 sm:px-6 sm:pt-2.5 sm:pb-10 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-3 hidden text-xs text-slate-500 md:block">
        <Link to="/" className="hover:text-[#0369A1]">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link to="/cart" className="hover:text-[#0369A1]">
          Cart
        </Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-900">Checkout</span>
      </nav>

      <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
        Final Checkout
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Confirm delivery details and complete your order online via Razorpay or with Cash on Delivery (COD).
      </p>

      {items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <ShoppingCart className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 font-display text-lg font-bold text-slate-900">Your cart is empty</p>
          <Link
            to="/products"
            className="mt-4 inline-flex rounded-lg bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <form onSubmit={handlePlaceOrder} noValidate className="min-w-0 space-y-6 lg:col-span-8">
            {!user && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0369A1]/20 bg-[#E0F2FE] px-4 py-3 text-xs text-slate-700">
                <span>Sign in to auto-fill your details and track orders in your account.</span>
                <div className="flex gap-3 font-semibold text-[#0369A1]">
                  <Link to="/auth/signin" className="underline">
                    Sign In
                  </Link>
                  <Link to="/auth/signup" className="underline">
                    Sign Up
                  </Link>
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-[#FF4208]/30 bg-orange-50 p-4 text-sm text-slate-800"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#FF4208]" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  1. Delivery &amp; Contact Information
                </h2>
                {savedAddressOptions.length > 0 && (
                  <button
                    type="button"
                    onClick={startNewAddress}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#0369A1]/30 bg-[#E0F2FE]/70 px-3 py-1.5 text-xs font-semibold text-[#0369A1] hover:bg-[#0369A1] hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Use New Address</span>
                  </button>
                )}
              </div>

              {/* Saved Address Selector */}
              {savedAddressOptions.length > 0 && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-[#F7FAFF] p-3.5">
                  <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#172338]">
                    <MapPin className="h-3.5 w-3.5 text-[#0369A1]" aria-hidden="true" />
                    <span>Select a Saved Address ({savedAddressOptions.length})</span>
                  </div>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {savedAddressOptions.map((addr) => {
                      const isSelected = activeAddressKey === addr.localKey;
                      return (
                        <div
                          key={addr.localKey}
                          className={`relative flex items-start justify-between gap-2 rounded-xl border p-3 text-left text-xs transition-all ${
                            isSelected
                              ? 'border-[#0369A1] bg-white ring-2 ring-[#0369A1]/20 shadow-xs'
                              : 'border-slate-200 bg-white hover:border-[#0369A1]/45'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => applySavedAddress(addr)}
                            className="min-w-0 flex-1 text-left focus-visible:outline-none"
                          >
                            <div className="flex flex-wrap items-center gap-1.5">
                              {(() => {
                                const parsed = parseAddressLabel(addr.label);
                                return (
                                  <>
                                    <span className="rounded-md bg-[#E0F2FE] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#0369A1]">
                                      {parsed.type}
                                    </span>
                                    {parsed.type === 'Office' && parsed.officeTiming && (
                                      <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                                        <Clock className="h-2.5 w-2.5 text-[#0369A1]" aria-hidden="true" />
                                        <span>{parsed.officeTiming}</span>
                                      </span>
                                    )}
                                  </>
                                );
                              })()}
                              {addr.isDefault && (
                                <span className="rounded-md bg-[#ECFDF0] px-2 py-0.5 text-[10px] font-bold text-[#007B16]">
                                  Default
                                </span>
                              )}
                              {isSelected && (
                                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#0369A1]">
                                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                  Using
                                </span>
                              )}
                            </div>
                            <p className="mt-1.5 truncate font-bold text-[#172338]">
                              {addr.recipientName} · {addr.mobileNumber}
                            </p>
                            <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-slate-600">
                              {addr.shippingAddress}
                              {addr.cityName || addr.stateName
                                ? `, ${[addr.cityName, addr.stateName].filter(Boolean).join(', ')}`
                                : ''}{' '}
                              — {addr.pincode}
                            </p>
                          </button>

                          {(addr.source === 'db' || addr.source === 'local') && (
                            <button
                              type="button"
                              onClick={() => void handleDeleteSavedAddress(addr)}
                              aria-label={`Delete saved address ${addr.label}`}
                              title="Delete saved address"
                              className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-orange-50 hover:text-[#FF4208]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {addressToast && (
                <div
                  role="status"
                  className="mt-4 flex items-center gap-2 rounded-xl border border-[#009B1C]/25 bg-[#ECFDF0] px-3.5 py-2.5 text-xs font-medium text-[#007B16]"
                >
                  <BookmarkCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{addressToast}</span>
                </div>
              )}

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="chk-name" className="block text-xs font-semibold text-slate-700">
                    Full Name <span className="text-[#FF4208]">*</span>
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0369A1] focus:outline-none"
                  />
                  {fieldErrors.customerName && (
                    <p className="mt-1 text-xs text-[#FF4208]">{fieldErrors.customerName}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="chk-mobile" className="block text-xs font-semibold text-slate-700">
                    Mobile Number <span className="text-[#FF4208]">*</span>
                  </label>
                  <input
                    id="chk-mobile"
                    type="tel"
                    required
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0369A1] focus:outline-none"
                  />
                  {fieldErrors.mobileNumber && (
                    <p className="mt-1 text-xs text-[#FF4208]">{fieldErrors.mobileNumber}</p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="chk-email" className="block text-xs font-semibold text-slate-700">
                    Email Address (Optional)
                  </label>
                  <input
                    id="chk-email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0369A1] focus:outline-none"
                  />
                  {fieldErrors.customerEmail && (
                    <p className="mt-1 text-xs text-[#FF4208]">{fieldErrors.customerEmail}</p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="chk-addr" className="block text-xs font-semibold text-slate-700">
                    Delivery Street Address <span className="text-[#FF4208]">*</span>
                  </label>
                  <textarea
                    id="chk-addr"
                    rows={2}
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0369A1] focus:outline-none"
                  />
                  {fieldErrors.shippingAddress && (
                    <p className="mt-1 text-xs text-[#FF4208]">{fieldErrors.shippingAddress}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="chk-state" className="block text-xs font-semibold text-slate-700">
                    State / Union Territory <span className="text-[#FF4208]">*</span>
                  </label>
                  <select
                    id="chk-state"
                    required
                    value={selectedState}
                    onChange={(e) => {
                      const nextState = e.target.value;
                      setSelectedState(nextState);
                      setSelectedCity('');
                      setCustomCity('');
                      setFieldErrors((prev) => ({ ...prev, state: '', cityArea: '' }));
                    }}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
                  >
                    <option value="">Select state...</option>
                    {INDIA_STATES_AND_CITIES.map((entry) => (
                      <option key={entry.state} value={entry.state}>
                        {entry.state}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.state && (
                    <p className="mt-1 text-xs text-[#FF4208]">{fieldErrors.state}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="chk-city" className="block text-xs font-semibold text-slate-700">
                    City / District <span className="text-[#FF4208]">*</span>
                  </label>
                  <select
                    id="chk-city"
                    required
                    disabled={!selectedState}
                    value={selectedCity}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedCity(val);
                      if (val !== OTHER_CITY_OPTION) {
                        setCustomCity('');
                      }
                      setFieldErrors((prev) => ({ ...prev, cityArea: '' }));
                    }}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <option value="">
                      {selectedState ? 'Select city...' : 'Select state first'}
                    </option>
                    {availableCities.map((cityName) => (
                      <option key={cityName} value={cityName}>
                        {cityName}
                      </option>
                    ))}
                    {selectedState && (
                      <option value={OTHER_CITY_OPTION}>Other City / Area</option>
                    )}
                  </select>
                  {fieldErrors.cityArea && selectedCity !== OTHER_CITY_OPTION && (
                    <p className="mt-1 text-xs text-[#FF4208]">{fieldErrors.cityArea}</p>
                  )}
                </div>

                {selectedCity === OTHER_CITY_OPTION && (
                  <div>
                    <label htmlFor="chk-custom-city" className="block text-xs font-semibold text-slate-700">
                      Enter City / Area Name <span className="text-[#FF4208]">*</span>
                    </label>
                    <input
                      id="chk-custom-city"
                      type="text"
                      required
                      value={customCity}
                      onChange={(e) => {
                        setCustomCity(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, cityArea: '' }));
                      }}
                      placeholder="Enter your town or area"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
                    />
                    {fieldErrors.cityArea && (
                      <p className="mt-1 text-xs text-[#FF4208]">{fieldErrors.cityArea}</p>
                    )}
                  </div>
                )}

                <div>
                  <label htmlFor="chk-pin" className="block text-xs font-semibold text-slate-700">
                    PIN / Postal Code <span className="text-[#FF4208]">*</span>
                  </label>
                  <input
                    id="chk-pin"
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0369A1] focus:outline-none"
                  />
                  {fieldErrors.pincode && (
                    <p className="mt-1 text-xs text-[#FF4208]">{fieldErrors.pincode}</p>
                  )}
                </div>

                {/* Auto-save address controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-3 sm:col-span-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#172338]">
                      <input
                        type="checkbox"
                        checked={saveAddress}
                        onChange={(e) => setSaveAddress(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-[#0369A1] focus:ring-2 focus:ring-[#0369A1]/30"
                      />
                      <span>Auto-save address for future orders</span>
                    </label>

                    {saveAddress && (
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        {ADDRESS_LABELS.map((lbl) => (
                          <button
                            key={lbl}
                            type="button"
                            onClick={() => setAddressLabel(lbl)}
                            className={`rounded-full px-2.5 py-0.5 font-semibold transition-colors ${
                              addressLabel === lbl
                                ? 'bg-[#0369A1] text-white'
                                : 'border border-slate-200 bg-white text-slate-600 hover:border-[#0369A1]/40'
                            }`}
                          >
                            {lbl}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {saveAddress && addressLabel === 'Office' && (
                    <div className="w-full border-t border-slate-200/80 pt-2.5">
                      <label className="flex items-center gap-1.5 text-[11px] font-semibold text-[#172338]">
                        <Clock className="h-3.5 w-3.5 text-[#0369A1]" aria-hidden="true" />
                        <span>Office Delivery Timing</span>
                      </label>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {OFFICE_TIMING_PRESETS.map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setOfficeTiming(preset)}
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                              officeTiming === preset
                                ? 'bg-[#0369A1] text-white'
                                : 'border border-slate-200 bg-white text-slate-600 hover:border-[#0369A1]/40'
                            }`}
                          >
                            {preset}
                          </button>
                        ))}
                        <input
                          type="text"
                          maxLength={48}
                          value={officeTiming}
                          onChange={(e) => setOfficeTiming(e.target.value)}
                          placeholder="e.g. Mon–Sat, 9:30 AM - 6:00 PM"
                          className="min-w-[180px] flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900 focus:border-[#0369A1] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={savingAddressOnly}
                    onClick={() => void handleSaveAddressNow()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#0369A1]/40 bg-white px-3 py-1.5 text-xs font-semibold text-[#0369A1] transition-colors hover:bg-[#0369A1] hover:text-white disabled:opacity-60"
                  >
                    <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{savingAddressOnly ? 'Saving...' : 'Save Address Now'}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">2. Payment Option</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label
                  className={`flex items-start gap-3 rounded-xl border p-4 transition-colors ${
                    codUnavailable
                      ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-65'
                      : paymentMethod === 'cod'
                        ? 'cursor-pointer border-[#0369A1] bg-[#E0F2FE]/60 ring-1 ring-[#0369A1]'
                        : 'cursor-pointer border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    disabled={codUnavailable}
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="mt-1 h-4 w-4 text-[#0369A1]"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 font-display text-sm font-bold text-slate-900">
                      <Banknote className="h-4 w-4 text-[#009B1C]" />
                      <span>Cash on Delivery (COD)</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {codUnavailable
                        ? 'Cash on Delivery is currently unavailable.'
                        : paymentConfig?.codInstructions ||
                          'Pay in cash upon delivery at your doorstep or site.'}
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 rounded-xl border p-4 transition-colors ${
                    !allItemsHavePrice || razorpayUnavailable
                      ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-65'
                      : paymentMethod === 'razorpay'
                        ? 'cursor-pointer border-[#0369A1] bg-[#E0F2FE]/60 ring-1 ring-[#0369A1]'
                        : 'cursor-pointer border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    disabled={!allItemsHavePrice || razorpayUnavailable}
                    checked={paymentMethod === 'razorpay'}
                    onChange={() => setPaymentMethod('razorpay')}
                    className="mt-1 h-4 w-4 text-[#0369A1]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 font-display text-sm font-bold text-slate-900">
                      <CreditCard className="h-4 w-4 text-[#0369A1]" />
                      <span>Pay Online (Razorpay)</span>
                      {paymentConfig?.mode === 'test' && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
                          Test Mode
                        </span>
                      )}
                      {razorpayUnavailable && (
                        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                          Unavailable
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {razorpayUnavailable
                        ? 'Online payment is currently unavailable. Please use Cash on Delivery (COD).'
                        : allItemsHavePrice
                          ? 'UPI, Debit/Credit Cards, NetBanking & Wallets secured by Razorpay.'
                          : 'Available when all cart items have verified pricing. Use COD for enquiry-priced items.'}
                    </p>
                  </div>
                </label>
              </div>

              {paymentMethod === 'razorpay' && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#0369A1]/20 bg-[#F7FAFF] px-3.5 py-2.5 text-xs text-slate-700">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#0369A1]" />
                  <span>
                    You will be redirected to complete payment securely on Razorpay Checkout
                    {payableTotal != null
                      ? ` for ${formatInr(payableTotal)}.`
                      : '.'}
                  </span>
                </div>
              )}

              <div className="mt-4">
                <label htmlFor="chk-notes" className="block text-xs font-semibold text-slate-700">
                  Order / Delivery Notes (Optional)
                </label>
                <textarea
                  id="chk-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0369A1] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center rounded-xl bg-[#0369A1] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#075985] disabled:opacity-60"
            >
              {submitting
                ? statusLabel || 'Processing...'
                : paymentMethod === 'razorpay'
                  ? payableTotal != null
                    ? `Pay ${formatInr(payableTotal)} with Razorpay`
                    : 'Pay Online with Razorpay'
                  : 'Cash on Delivery'}
            </button>
          </form>

          <aside className="min-w-0 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">Items ({totalItems})</h2>
              <ul className="mt-4 divide-y divide-slate-100">
                {items.map((item) => (
                  <li key={getCartItemKey(item)} className="flex items-start justify-between gap-3 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">{item.name}</p>
                      {item.variantLabel && (
                        <p className="text-[11px] font-medium text-[#0369A1]">{item.variantLabel}</p>
                      )}
                      <p className="text-xs text-[#8B8B8B]">
                        Qty: {item.quantity}
                        {(item.variantSku || item.sku) ? ` • SKU: ${item.variantSku || item.sku}` : ''}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-slate-700">
                      {item.unitPrice != null
                        ? formatInr(item.unitPrice * item.quantity)
                        : 'Confirm'}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 border-t border-slate-200 pt-4 text-sm">
                {/* Coupon Code Box */}
                {allItemsHavePrice && (
                  <div className="mb-4 space-y-2 border-b border-slate-100 pb-4">
                    <label
                      htmlFor="chk-coupon"
                      className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600"
                    >
                      <Tag className="h-3.5 w-3.5 text-[#0369A1]" aria-hidden="true" />
                      <span>Promo / Coupon Code</span>
                    </label>
                    {appliedCoupon ? (
                      <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs">
                        <div className="min-w-0">
                          <p className="font-mono font-bold text-emerald-800">
                            {appliedCoupon.code}
                          </p>
                          <p className="text-[11px] text-emerald-700">
                            Saved {formatInr(appliedCoupon.discountAmount)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={removeAppliedCoupon}
                          aria-label="Remove coupon"
                          className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-100"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          id="chk-coupon"
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                          placeholder="Enter code"
                          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs uppercase text-slate-900 focus:border-[#0369A1] focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={couponApplying || !couponInput.trim()}
                          onClick={() => void applyCouponCode()}
                          className="shrink-0 rounded-lg bg-[#0B1F33] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0369A1] disabled:opacity-50"
                        >
                          {couponApplying ? '...' : 'Apply'}
                        </button>
                      </div>
                    )}

                    {couponError && (
                      <p role="alert" className="text-[11px] font-medium text-red-600">
                        {couponError}
                      </p>
                    )}
                    {couponSuccess && !couponError && (
                      <p role="status" className="text-[11px] font-medium text-emerald-700">
                        {couponSuccess}
                      </p>
                    )}

                    {!appliedCoupon && availableCoupons.length > 0 && (
                      <div className="pt-1">
                        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Available Offers
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {availableCoupons.slice(0, 4).map((c) => (
                            <button
                              key={c.code}
                              type="button"
                              disabled={couponApplying}
                              onClick={() => {
                                setCouponInput(c.code);
                                void applyCouponCode(c.code);
                              }}
                              title={
                                c.description ||
                                (c.productName
                                  ? `Valid on ${c.productName}`
                                  : c.categoryName
                                    ? `Valid on ${c.categoryName}`
                                    : undefined)
                              }
                              className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#0369A1]/50 bg-[#F0F9FF] px-2.5 py-1 text-[10px] font-bold text-[#0369A1] hover:bg-[#E0F2FE] disabled:opacity-50"
                            >
                              <span className="font-mono">{c.code}</span>
                              <span className="font-medium text-slate-600">
                                {c.discountType === 'percentage'
                                  ? `${c.discountValue}% off`
                                  : `₹${c.discountValue} off`}
                                {c.productName
                                  ? ` · ${c.productName}`
                                  : c.categoryName
                                    ? ` · ${c.categoryName}`
                                    : ''}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {appliedCoupon && estimatedSubtotal != null && (
                  <div className="mb-2 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center justify-between">
                      <span>Subtotal</span>
                      <span>{formatInr(estimatedSubtotal)}</span>
                    </div>
                    <div className="flex items-center justify-between font-semibold text-emerald-700">
                      <span>Coupon ({appliedCoupon.code})</span>
                      <span>− {formatInr(appliedCoupon.discountAmount)}</span>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between font-bold text-slate-900">
                  <span>Order Total</span>
                  <span>
                    {payableTotal != null
                      ? formatInr(payableTotal)
                      : 'Confirm on Dispatch'}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

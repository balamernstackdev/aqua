import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ShoppingCart } from 'lucide-react';
import {
  formatAddressLabel,
  OFFICE_TIMING_PRESETS,
  parseAddressLabel,
  type AddressType,
} from '@/components/AccountAddressesSection';
import { CheckoutBanner } from '@/components/checkout/CheckoutBanner';
import { CheckoutOrderSummary } from '@/components/checkout/CheckoutOrderSummary';
import { CheckoutSkeleton } from '@/components/checkout/CheckoutSkeleton';
import { DeliveryDetails } from '@/components/checkout/DeliveryDetails';
import { MobileStickyPaymentBar } from '@/components/checkout/MobileStickyPaymentBar';
import { PaymentMethodSelector } from '@/components/checkout/PaymentMethodSelector';
import { PaymentProcessingState } from '@/components/checkout/PaymentProcessingState';
import type {
  AppliedCoupon,
  AvailableCoupon,
  LocalSavedAddress,
  PaymentConfig,
} from '@/components/checkout/types';
import { useAuth, type SavedAddress } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { apiFetch, apiUrl } from '@/lib/api';
import {
  INDIA_STATES_AND_CITIES,
  matchIndiaLocation,
  OTHER_CITY_OPTION,
} from '@/lib/indiaLocations';
import { usePageMeta } from '@/lib/usePageMeta';
import { cacheOrderConfirmation, type OrderConfirmationData } from './OrderSuccessPage';

const RZP_IN_FLIGHT_KEY = 'auro_rzp_in_flight_order_v1';
const RZP_IN_FLIGHT_TOKEN_KEY = 'auro_rzp_in_flight_token_v1';
const LEGACY_ADDRESS_STORAGE_KEY = 'auro_water_saved_addresses_v1';
const USER_ADDRESS_STORAGE_PREFIX = 'auro_water_saved_addresses_v1_u';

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
    'Checkout',
    'Complete your ULTRA GROUPS order online via Razorpay or with Cash on Delivery (COD).',
    '/checkout',
    { noIndex: true }
  );

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { items, totalItems, updateQuantity, removeItem, clearCart } = useCart();
  const {
    user,
    loading: authLoading,
    addresses: dbAddresses,
    orders: userOrders,
    refreshAuth,
  } = useAuth();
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
  const [addressFormMode, setAddressFormMode] = useState<'closed' | 'new' | 'edit' | 'required'>('closed');
  const [autoAppliedInitial, setAutoAppliedInitial] = useState(false);
  const [savingAddressOnly, setSavingAddressOnly] = useState(false);
  const [addressToast, setAddressToast] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'razorpay'>('razorpay');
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

  // Mobile sticky bar visibility (only shown when main pay button is out of view and keyboard is closed)
  const mainPayButtonRef = useRef<HTMLButtonElement | null>(null);
  const [mainPayBtnVisible, setMainPayBtnVisible] = useState(true);
  const [inputFocused, setInputFocused] = useState(false);

  useEffect(() => {
    const btn = mainPayButtonRef.current;
    if (!btn || typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setMainPayBtnVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(btn);
    return () => observer.disconnect();
  }, [items.length, authLoading]);

  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        setInputFocused(true);
      }
    };
    const onFocusOut = () => setInputFocused(false);
    window.addEventListener('focusin', onFocusIn);
    window.addEventListener('focusout', onFocusOut);
    return () => {
      window.removeEventListener('focusin', onFocusIn);
      window.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  // Aborted Razorpay return detection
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
      setCouponSuccess(data.message || `Coupon ${data.coupon.code} applied!`);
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

  const razorpayUnavailable = paymentConfig !== null && !paymentConfig.razorpayEnabled;
  const codUnavailable = paymentConfig !== null && paymentConfig.codEnabled === false;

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
        if (active) setPaymentConfig(data);
      } catch {
        // leave null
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
      // ignore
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

    for (const loc of localSavedAddresses) {
      const dedup = makeDedupKey(loc.shippingAddress, loc.pincode);
      if (seen.has(dedup)) continue;
      seen.add(dedup);
      merged.push(loc);
    }

    return merged;
  }, [dbAddresses, userOrders, user, localSavedAddresses]);

  function populateFormFromAddress(addr: LocalSavedAddress) {
    setCustomerName(addr.recipientName || user?.fullName || '');
    setMobileNumber(addr.mobileNumber || user?.mobileNumber || '');
    setCustomerEmail(addr.email || user?.email || '');
    setShippingAddress(addr.shippingAddress);
    setPincode(addr.pincode);

    const parsed = parseAddressLabel(addr.label);
    setAddressLabel(parsed.type);
    if (parsed.officeTiming) setOfficeTiming(parsed.officeTiming);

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

  function applySavedAddress(addr: LocalSavedAddress) {
    setActiveAddressKey(addr.localKey);
    populateFormFromAddress(addr);
    setAddressFormMode('closed');
    setFieldErrors({});
    setErrorMsg('');
    setAddressToast('');
  }

  function startEditAddress(addr: LocalSavedAddress) {
    setActiveAddressKey(addr.localKey);
    populateFormFromAddress(addr);
    setAddressFormMode('edit');
    setFieldErrors({});
    setAddressToast('');
  }

  function startNewAddress() {
    setActiveAddressKey('new');
    setShippingAddress('');
    setSelectedState('');
    setSelectedCity('');
    setCustomCity('');
    setPincode('');
    setAddressLabel('Home');
    setAddressFormMode('new');
    setFieldErrors({});
    setAddressToast('');
  }

  function handleCancelAddressForm() {
    const fallback =
      savedAddressOptions.find((a) => a.localKey === activeAddressKey) ||
      savedAddressOptions.find((a) => a.isDefault) ||
      savedAddressOptions[0];
    if (fallback) {
      applySavedAddress(fallback);
    } else {
      setAddressFormMode('closed');
    }
  }

  // Auto-select default/first saved address once on initial load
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
    return newEntry.localKey;
  }

  async function handleSaveAddressNow() {
    setErrorMsg('');
    setAddressToast('');
    const resolvedCityVal =
      selectedCity === OTHER_CITY_OPTION ? customCity.trim() : selectedCity.trim();
    const errs: Record<string, string> = {};
    if (!customerName.trim()) errs.customerName = 'Please enter your full name.';
    if (!mobileNumber.trim()) errs.mobileNumber = 'Please enter your mobile number.';
    if (!shippingAddress.trim()) errs.shippingAddress = 'Please enter your delivery street address.';
    if (!selectedState) errs.state = 'Please select your state.';
    if (!resolvedCityVal) errs.cityArea = 'Please select or enter your city.';
    if (!pincode.trim()) errs.pincode = 'Please enter your PIN code.';

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setErrorMsg('Please fill all required address fields before saving.');
      return;
    }

    setFieldErrors({});
    setSavingAddressOnly(true);
    try {
      const localKey = persistLocalAddressSnapshot();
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
            isDefault: saveAddress,
          }),
        });
        if (!res.ok) {
          const d = await res.json().catch(() => null);
          setErrorMsg(d?.error || 'Could not save address to your account.');
          return;
        }
        const savedData = await res.json().catch(() => null);
        await refreshAuth();
        if (savedData?.address?.id) {
          setActiveAddressKey(`db-${savedData.address.id}`);
        } else if (localKey) {
          setActiveAddressKey(localKey);
        }
      }
      setAddressFormMode('closed');
      setAddressToast('Address saved and selected for delivery.');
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
      setAddressFormMode('required');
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
    setStatusLabel('Placing your COD order...');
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
      if (data.fieldErrors) {
        setFieldErrors(data.fieldErrors);
        setAddressFormMode('required');
      }
      setErrorMsg(data.error || 'Unable to place order. Please check your details and try again.');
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
      if (createData.fieldErrors) {
        setFieldErrors(createData.fieldErrors);
        setAddressFormMode('required');
      }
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
      // ignore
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

  const disabledReason = useMemo(() => {
    if (items.length === 0) return 'Your cart is empty.';
    if (paymentMethod === 'razorpay' && (razorpayUnavailable || !allItemsHavePrice)) {
      return 'Online payment is unavailable for this order. Please select Cash on Delivery.';
    }
    if (paymentMethod === 'cod' && codUnavailable) {
      return 'Cash on Delivery is unavailable. Please select Pay Online.';
    }
    return null;
  }, [items.length, paymentMethod, razorpayUnavailable, allItemsHavePrice, codUnavailable]);

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    if (submitting || items.length === 0 || disabledReason) return;

    setErrorMsg('');
    setFieldErrors({});

    const nextFieldErrors: Record<string, string> = {};
    if (!customerName.trim()) nextFieldErrors.customerName = 'Please enter your full name.';
    if (!mobileNumber.trim()) nextFieldErrors.mobileNumber = 'Please enter your mobile number.';
    if (!shippingAddress.trim()) nextFieldErrors.shippingAddress = 'Please enter your street address.';
    if (!selectedState) nextFieldErrors.state = 'Please select your state.';
    if (!resolvedCityName || resolvedCityName.length < 2) {
      nextFieldErrors.cityArea = 'Please select or enter your city / area.';
    }
    if (!pincode.trim()) nextFieldErrors.pincode = 'Please enter your PIN code.';

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setAddressFormMode('required');
      setErrorMsg('Please complete the required delivery details highlighted below.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
      setErrorMsg('Unable to reach the server. Please check your connection and try again.');
      setSubmitting(false);
      setStatusLabel('');
    }
  }

  if (authLoading) {
    return <CheckoutSkeleton />;
  }

  return (
    <div className="min-h-screen bg-[#F5FAFE] pb-24 lg:pb-12">
      <PaymentProcessingState visible={submitting} label={statusLabel} />

      {/* Compact Water-Themed Checkout Banner */}
      <CheckoutBanner />

      <div className="mx-auto max-w-[1440px] px-3 pt-4 sm:px-6 sm:pt-5 lg:px-8">
        {items.length === 0 ? (
          <div className="chk-fade-up mx-auto max-w-lg rounded-[16px] border border-[#D6E8F5] bg-white p-10 text-center shadow-[0_8px_24px_-18px_rgba(0,86,214,0.2)]">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF7FF] text-[#007BFF]">
              <ShoppingCart className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-display text-[20px] font-bold text-[#0B2038]">
              Your cart is empty
            </h2>
            <p className="mt-1.5 text-[13.5px] text-[#64748B]">
              Add water purifiers, RO systems, or spare parts to proceed with checkout.
            </p>
            <Link
              to="/products"
              className="mt-5 inline-flex h-11 items-center rounded-[10px] bg-gradient-to-r from-[#007BFF] to-[#0056D6] px-6 text-[14px] font-semibold text-white shadow-[0_8px_18px_-6px_rgba(0,86,214,0.55)]"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <form
            id="checkout-main-form"
            onSubmit={handlePlaceOrder}
            noValidate
            className="grid items-start gap-4 sm:gap-5 lg:grid-cols-[minmax(0,57fr)_minmax(0,43fr)] lg:gap-6"
          >
            {/* LEFT SECTION (57%): Delivery Details + Payment Method */}
            <div className="min-w-0 space-y-4 sm:space-y-5">
              {!user && (
                <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-[12px] border border-[#BAE6FD] bg-[#EAF7FF] px-4 py-3 text-[13px] text-[#0B2038]">
                  <span>Sign in to auto-fill saved addresses and track your orders.</span>
                  <div className="flex items-center gap-3 font-semibold text-[#0056D6]">
                    <Link to="/auth/signin?redirect=%2Fcheckout" className="underline hover:text-[#007BFF]">
                      Sign In
                    </Link>
                    <Link to="/auth/signup?redirect=%2Fcheckout" className="underline hover:text-[#007BFF]">
                      Sign Up
                    </Link>
                  </div>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="chk-fade-up flex items-start gap-2.5 rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 text-[13.5px] font-medium text-[#DC2626]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Step 1: Delivery Details */}
              <DeliveryDetails
                savedAddresses={savedAddressOptions}
                activeAddressKey={activeAddressKey}
                addressFormMode={addressFormMode}
                addressToast={addressToast}
                customerName={customerName}
                mobileNumber={mobileNumber}
                customerEmail={customerEmail}
                shippingAddress={shippingAddress}
                selectedState={selectedState}
                selectedCity={selectedCity}
                customCity={customCity}
                pincode={pincode}
                addressLabel={addressLabel}
                officeTiming={officeTiming}
                saveAddress={saveAddress}
                availableCities={availableCities}
                fieldErrors={fieldErrors}
                savingAddressOnly={savingAddressOnly}
                onSelectAddress={applySavedAddress}
                onEditAddress={startEditAddress}
                onDeleteAddress={(addr) => void handleDeleteSavedAddress(addr)}
                onStartNewAddress={startNewAddress}
                onCancelForm={handleCancelAddressForm}
                onChangeName={(v) => {
                  setCustomerName(v);
                  setFieldErrors((p) => ({ ...p, customerName: '' }));
                }}
                onChangeMobile={(v) => {
                  setMobileNumber(v);
                  setFieldErrors((p) => ({ ...p, mobileNumber: '' }));
                }}
                onChangeEmail={(v) => {
                  setCustomerEmail(v);
                  setFieldErrors((p) => ({ ...p, customerEmail: '' }));
                }}
                onChangeStreet={(v) => {
                  setShippingAddress(v);
                  setFieldErrors((p) => ({ ...p, shippingAddress: '' }));
                }}
                onChangeState={(nextState) => {
                  setSelectedState(nextState);
                  setSelectedCity('');
                  setCustomCity('');
                  setFieldErrors((p) => ({ ...p, state: '', cityArea: '' }));
                }}
                onChangeCity={(val) => {
                  setSelectedCity(val);
                  if (val !== OTHER_CITY_OPTION) setCustomCity('');
                  setFieldErrors((p) => ({ ...p, cityArea: '' }));
                }}
                onChangeCustomCity={(val) => {
                  setCustomCity(val);
                  setFieldErrors((p) => ({ ...p, cityArea: '' }));
                }}
                onChangePincode={(val) => {
                  setPincode(val);
                  setFieldErrors((p) => ({ ...p, pincode: '' }));
                }}
                onChangeAddressLabel={setAddressLabel}
                onChangeOfficeTiming={setOfficeTiming}
                onChangeSaveAddress={setSaveAddress}
                onSaveAddress={() => void handleSaveAddressNow()}
              />

              {/* Step 2: Payment Method */}
              <PaymentMethodSelector
                paymentMethod={paymentMethod}
                paymentConfig={paymentConfig}
                allItemsHavePrice={allItemsHavePrice}
                razorpayUnavailable={razorpayUnavailable}
                codUnavailable={codUnavailable}
                payableTotal={payableTotal}
                notes={notes}
                onChangePaymentMethod={setPaymentMethod}
                onChangeNotes={setNotes}
              />
            </div>

            {/* RIGHT SECTION (43%): Sticky Order Summary */}
            <CheckoutOrderSummary
              items={items}
              totalItems={totalItems}
              allItemsHavePrice={allItemsHavePrice}
              estimatedSubtotal={estimatedSubtotal}
              payableTotal={payableTotal}
              paymentMethod={paymentMethod}
              submitting={submitting}
              statusLabel={statusLabel}
              disabledReason={disabledReason}
              couponInput={couponInput}
              appliedCoupon={appliedCoupon}
              availableCoupons={availableCoupons}
              couponApplying={couponApplying}
              couponError={couponError}
              couponSuccess={couponSuccess}
              onChangeCouponInput={setCouponInput}
              onApplyCoupon={(code) => void applyCouponCode(code)}
              onRemoveCoupon={removeAppliedCoupon}
              onUpdateQuantity={updateQuantity}
              onRemoveItem={removeItem}
              payButtonRef={mainPayButtonRef}
            />
          </form>
        )}
      </div>

      {/* Mobile Sticky Payment Bar (shown only when main pay button is out of viewport & keyboard closed) */}
      <MobileStickyPaymentBar
        visible={items.length > 0 && !mainPayBtnVisible && !inputFocused && !submitting}
        paymentMethod={paymentMethod}
        payableTotal={payableTotal}
        submitting={submitting}
        disabled={Boolean(disabledReason)}
      />
    </div>
  );
}

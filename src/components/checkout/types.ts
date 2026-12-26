export interface PaymentConfig {
  razorpayEnabled: boolean;
  razorpayKeyId?: string | null;
  codEnabled?: boolean;
  b2bInvoiceEnabled?: boolean;
  codInstructions?: string | null;
  mode: 'test' | 'live' | 'unconfigured';
}

export interface AvailableCoupon {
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

export interface AppliedCoupon {
  couponId: number;
  code: string;
  description: string | null;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  discountAmount: number;
  originalSubtotal: number;
  finalTotal: number;
}

export interface LocalSavedAddress {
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

export function formatOrderStatusLabel(status: string): string {
  return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function getOrderStatusClass(status: string): string {
  const s = status.toLowerCase();
  if (s === 'cancelled' || s === 'rejected') {
    return 'bg-orange-50 text-[#C93000]';
  }
  return 'bg-[#ECFDF0] text-[#007B16]';
}

export function formatPaymentMethodLabel(paymentMethod: string): string {
  const method = (paymentMethod || '').toLowerCase();
  if (method === 'cod') return 'Cash on Delivery (COD)';
  if (method === 'razorpay') return 'Online (Razorpay)';
  if (method === 'b2b_invoice') return 'B2B Invoice';
  return paymentMethod ? formatOrderStatusLabel(paymentMethod) : '—';
}

export function formatPaymentBadge(paymentMethod: string, paymentStatus?: string): {
  label: string;
  toneClass: string;
} {
  const raw = (paymentStatus || '').toLowerCase();
  if (raw === 'paid') {
    return { label: 'Paid', toneClass: 'bg-[#E0F2FE] text-[#0369A1]' };
  }
  if (raw === 'cod_pending' || raw === 'cod_due' || (paymentMethod === 'cod' && raw === 'pending')) {
    return { label: 'COD Due', toneClass: 'bg-[#E0F2FE] text-[#0369A1]' };
  }
  if (raw === 'failed') {
    return { label: 'Payment Failed', toneClass: 'bg-orange-50 text-[#C93000]' };
  }
  if (raw === 'cancelled') {
    return { label: 'Cancelled', toneClass: 'bg-orange-50 text-[#C93000]' };
  }
  if (raw === 'refunded') {
    return { label: 'Refunded', toneClass: 'bg-slate-100 text-slate-700' };
  }
  if (raw) {
    return {
      label: formatOrderStatusLabel(raw),
      toneClass: 'bg-[#E0F2FE] text-[#0369A1]',
    };
  }
  return {
    label: paymentMethod === 'cod' ? 'COD Due' : 'Pending',
    toneClass: 'bg-[#E0F2FE] text-[#0369A1]',
  };
}

/**
 * Masks payment gateway identifiers while preserving any short prefix (e.g. `pay_`)
 * and the trailing 4 characters for customer reference.
 */
export function maskPaymentId(paymentId: string | null | undefined): string {
  const clean = (paymentId || '').trim();
  if (!clean) return '—';

  const underscoreIdx = clean.indexOf('_');
  if (underscoreIdx > 0 && underscoreIdx < clean.length - 5) {
    const prefix = clean.slice(0, underscoreIdx + 1);
    const tail = clean.slice(-4);
    const maskLen = Math.max(8, clean.length - prefix.length - 4);
    return `${prefix}${'*'.repeat(maskLen)}${tail}`;
  }

  if (clean.length <= 4) {
    return '*'.repeat(8);
  }
  const tail = clean.slice(-4);
  const maskLen = Math.max(8, clean.length - 4);
  return `${'*'.repeat(maskLen)}${tail}`;
}

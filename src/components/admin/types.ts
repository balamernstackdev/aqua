import React from 'react';
import {
  BarChart3,
  Boxes,
  FileText,
  Home,
  Image as ImageIcon,
  Layers,
  Mail,
  MessageSquareText,
  Package,
  Settings,
  ShoppingCart,
  Tag,
  TicketPercent,
  Users,
} from 'lucide-react';

export type AdminTab =
  | 'overview'
  | 'analytics'
  | 'products'
  | 'variants'
  | 'categories'
  | 'brands'
  | 'orders'
  | 'enquiries'
  | 'reviews'
  | 'coupons'
  | 'users'
  | 'seo'
  | 'banners'
  | 'settings';

export type EditorSection = 'basic' | 'variants' | 'images' | 'specs' | 'seo';

export interface OverviewStats {
  totalProducts: number;
  activeProducts: number;
  totalVariants: number;
  totalCategories: number;
  totalBrands: number;
  totalOrders: number;
  pendingOrders: number;
  totalRevenue?: number;
  totalEnquiries: number;
  newEnquiries: number;
  totalB2b: number;
  totalCustomers: number;
  totalAdmins: number;
  seoConfiguredProducts: number;
  sampleProductsCount: number;
}

export interface ActivityPoint {
  date: string;
  enquiries: number;
  orders: number;
}

export interface RecentProductSummary {
  id: number;
  name: string;
  slug: string;
  categoryName: string;
  brandName: string;
  imageUrl: string | null;
  imageAlt: string;
  isActive: boolean;
  isSample: boolean;
  availabilityStatus: string;
  updatedAt: string;
}

export interface AdminCategoryRow {
  id: number;
  name: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  imageUrl: string | null;
  imageAlt?: string | null;
  displayOrder: number;
  productCount: number;
}

export interface AdminBrandRow {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  logoAlt: string | null;
  websiteUrl: string | null;
  productCount: number;
}

export interface AdminVariantRow {
  id: number;
  productId: number;
  productName: string;
  productSlug: string;
  categoryName: string;
  brandName: string;
  sku: string | null;
  variantName: string | null;
  attributes: Record<string, string>;
  unitPrice: number | null;
  availabilityStatus: 'in_stock' | 'made_to_order' | 'enquire' | 'out_of_stock' | string;
  stockQuantity: number | null;
  isDefault: boolean;
  isActive: boolean;
  displayOrder: number;
  updatedAt: string;
}

export interface AdminOrderRow {
  id: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string | null;
  mobileNumber: string;
  shippingAddress: string;
  cityArea: string;
  pincode: string;
  companyName?: string | null;
  gstNumber?: string | null;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  subtotalAmount: number | null;
  courierName?: string | null;
  trackingNumber?: string | null;
  dispatchNotes?: string | null;
  confirmedAt?: string | null;
  dispatchedAt?: string | null;
  deliveredAt?: string | null;
  cancelledAt?: string | null;
  itemCount: number;
  itemsPreview?: Array<{
    productName: string;
    variantLabel: string | null;
    sku: string | null;
    quantity: number;
  }>;
  createdAt: string;
}

export interface AdminOrderDetail extends AdminOrderRow {
  notes: string | null;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  paidAt?: string | null;
  items: Array<{
    id: number;
    productName: string;
    productSlug: string;
    productImageUrl?: string | null;
    productImageAlt?: string | null;
    variantLabel: string | null;
    sku: string | null;
    quantity: number;
    unitPrice: number | null;
    lineTotal: number | null;
  }>;
}

export interface AdminEnquiryRow {
  id: number;
  name: string;
  mobileNumber: string;
  cityArea: string;
  intendedUse: string;
  productId?: number | null;
  productName: string | null;
  productSlug?: string | null;
  productImageUrl?: string | null;
  productImageAlt?: string | null;
  productCategoryName?: string | null;
  productCategorySlug?: string | null;
  productBrandName?: string | null;
  productSku?: string | null;
  productModelNumber?: string | null;
  productUnitPrice?: number | null;
  productAvailabilityStatus?: string | null;
  productShortDescription?: string | null;
  message: string | null;
  sourcePage?: string | null;
  status: string;
  createdAt: string;
}

export interface AdminB2bRow {
  id: number;
  companyName: string;
  contactName: string;
  mobileNumber: string;
  email: string;
  cityArea: string;
  gstNumber?: string | null;
  serviceType: string;
  capacityRequirement: string | null;
  message?: string | null;
  status: string;
  createdAt: string;
}

export interface AdminUserRow {
  id: number;
  fullName: string;
  email: string;
  mobileNumber: string;
  role: 'customer' | 'admin';
  accountType: 'individual' | 'b2b';
  companyName: string | null;
  cityArea: string | null;
  isActive: boolean;
  orderCount: number;
  createdAt: string;
}

export interface AdminCustomerOrderPreview {
  productName: string;
  productSlug: string;
  variantLabel: string | null;
  sku: string | null;
  quantity: number;
  unitPrice: number | null;
  lineTotal: number | null;
}

export interface AdminCustomerOrder {
  id: number;
  orderNumber: string;
  orderStatus: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotalAmount: number | null;
  currency: string;
  cityArea: string;
  pincode: string;
  itemCount: number;
  itemsPreview: AdminCustomerOrderPreview[];
  createdAt: string;
}

export interface AdminCustomerAddress {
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

export interface AdminCustomerEnquiry {
  id: number;
  productName: string | null;
  intendedUse: string;
  cityArea: string;
  status: string;
  message: string | null;
  createdAt: string;
}

export interface AdminCustomerB2bRequest {
  id: number;
  companyName: string;
  serviceType: string;
  capacityRequirement: string | null;
  status: string;
  createdAt: string;
}

export interface AdminCustomerDetail {
  id: number;
  fullName: string;
  email: string;
  maskedEmail: string;
  mobileNumber: string;
  maskedMobileNumber: string;
  role: 'customer' | 'admin';
  accountType: 'individual' | 'b2b';
  companyName: string | null;
  gstNumber: string | null;
  cityArea: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  stats: {
    orderCount: number;
    totalSpent: number;
    addressCount: number;
    enquiryCount: number;
    b2bRequestCount: number;
  };
  orders: AdminCustomerOrder[];
  addresses: AdminCustomerAddress[];
  enquiries: AdminCustomerEnquiry[];
  b2bRequests: AdminCustomerB2bRequest[];
}

export interface AdminReviewRow {
  id: number;
  productId: number;
  productName: string;
  productSlug: string;
  productImageUrl: string | null;
  reviewerName: string;
  reviewerLocation: string | null;
  rating: number;
  title: string | null;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  isTestimonial: boolean;
  isVerifiedPurchase: boolean;
  adminNote: string | null;
  createdAt: string;
}

export interface AdminCouponRow {
  id: number;
  code: string;
  description: string | null;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number | null;
  usageLimit: number | null;
  usedCount: number;
  perUserLimit: number | null;
  categoryId: number | null;
  categoryName: string | null;
  productId: number | null;
  productName: string | null;
  startsAt: string | null;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminNavItem {
  id: AdminTab;
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { id: 'overview', label: 'Overview', path: '/admin', icon: Home },
  { id: 'analytics', label: 'Analytics & Reports', path: '/admin/analytics', icon: BarChart3 },
  { id: 'products', label: 'Products', path: '/admin/products', icon: Package },
  { id: 'variants', label: 'Variants', path: '/admin/variants', icon: Boxes },
  { id: 'categories', label: 'Categories', path: '/admin/categories', icon: Layers },
  { id: 'brands', label: 'Brands', path: '/admin/brands', icon: Tag },
  { id: 'orders', label: 'Orders', path: '/admin/orders', icon: ShoppingCart },
  { id: 'enquiries', label: 'Enquiries', path: '/admin/enquiries', icon: Mail },
  { id: 'reviews', label: 'Reviews', path: '/admin/reviews', icon: MessageSquareText },
  { id: 'coupons', label: 'Coupons', path: '/admin/coupons', icon: TicketPercent },
  { id: 'users', label: 'Customers', path: '/admin/customers', icon: Users },
  { id: 'seo', label: 'SEO & Content', path: '/admin/seo', icon: FileText },
  { id: 'banners', label: 'Banners', path: '/admin/banners', icon: ImageIcon },
  { id: 'settings', label: 'Settings', path: '/admin/settings', icon: Settings },
];

export function resolveAdminTabFromSection(section?: string): AdminTab {
  if (!section) return 'overview';
  const normalized = section.toLowerCase();
  const matched = ADMIN_NAV_ITEMS.find(
    (item) => item.id === normalized || item.path.endsWith(`/${normalized}`)
  );
  return matched ? matched.id : 'overview';
}

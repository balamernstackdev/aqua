import React from 'react';
import {
  Boxes,
  FileText,
  Home,
  Layers,
  Mail,
  Package,
  Settings,
  ShoppingCart,
  Tag,
  Users,
} from 'lucide-react';

export type AdminTab =
  | 'overview'
  | 'products'
  | 'variants'
  | 'categories'
  | 'brands'
  | 'orders'
  | 'enquiries'
  | 'users'
  | 'seo'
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
  productName: string | null;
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

export interface AdminNavItem {
  id: AdminTab;
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { id: 'overview', label: 'Overview', path: '/admin', icon: Home },
  { id: 'products', label: 'Products', path: '/admin/products', icon: Package },
  { id: 'variants', label: 'Variants', path: '/admin/variants', icon: Boxes },
  { id: 'categories', label: 'Categories', path: '/admin/categories', icon: Layers },
  { id: 'brands', label: 'Brands', path: '/admin/brands', icon: Tag },
  { id: 'orders', label: 'Orders', path: '/admin/orders', icon: ShoppingCart },
  { id: 'enquiries', label: 'Enquiries', path: '/admin/enquiries', icon: Mail },
  { id: 'users', label: 'Customers', path: '/admin/customers', icon: Users },
  { id: 'seo', label: 'SEO & Content', path: '/admin/seo', icon: FileText },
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

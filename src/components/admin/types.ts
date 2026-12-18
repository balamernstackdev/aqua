import React from 'react';
import {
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

export interface AdminNavItem {
  id: AdminTab;
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { id: 'overview', label: 'Overview', path: '/admin', icon: Home },
  { id: 'products', label: 'Products', path: '/admin/products', icon: Package },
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

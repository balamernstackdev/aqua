import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Boxes,
  CheckCircle2,
  Edit3,
  ExternalLink,
  FileText,
  FolderTree,
  Layers,
  Loader2,
  Package,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  Star,
  Tag,
  Trash2,
  X,
  ZoomIn,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { apiFetch, apiUrl } from '@/lib/api';
import { siteConfig } from '@/lib/config';
import { usePageMeta } from '@/lib/usePageMeta';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminTopBar } from '@/components/admin/AdminTopBar';
import { AdminMetricCard } from '@/components/admin/AdminMetricCard';
import { AdminActivityChart } from '@/components/admin/AdminActivityChart';
import { AdminRecentEnquiries } from '@/components/admin/AdminRecentEnquiries';
import { AdminRecentProductsTable } from '@/components/admin/AdminRecentProductsTable';
import {
  ADMIN_NAV_ITEMS,
  resolveAdminTabFromSection,
  type ActivityPoint,
  type AdminTab,
  type EditorSection,
  type OverviewStats,
  type RecentProductSummary,
} from '@/components/admin/types';

interface AdminProductRow {
  id: number;
  name: string;
  slug: string;
  sku: string | null;
  modelNumber: string | null;
  unitPrice: number | null;
  availabilityStatus: string;
  isFeatured: boolean;
  isActive: boolean;
  isSample: boolean;
  category: { id: number; name: string };
  brand: { id: number; name: string };
  primaryImageUrl: string | null;
  variantCount: number;
  specCount: number;
}

interface VariantDraft {
  id?: number;
  sku: string;
  variantName: string;
  attrRows: Array<{ key: string; value: string }>;
  unitPrice: string;
  availabilityStatus: 'in_stock' | 'made_to_order' | 'enquire' | 'out_of_stock';
  stockQuantity: string;
  isDefault: boolean;
  isActive: boolean;
}

interface ProductFormState {
  id?: number;
  name: string;
  slug: string;
  sku: string;
  modelNumber: string;
  categoryId: number;
  brandId: number;
  shortDescription: string;
  description: string;
  useCasesText: string;
  availabilityStatus: 'in_stock' | 'made_to_order' | 'enquire' | 'out_of_stock';
  unitPrice: string;
  warrantyDetails: string;
  serviceDetails: string;
  isFeatured: boolean;
  isActive: boolean;
  metaTitle: string;
  metaDescription: string;
  faqItems: Array<{ question: string; answer: string }>;
  geoSummary: string;
  geoRegions: string;
  geoKeyFacts: string[];
  images: Array<{ url: string; alt: string; isPrimary: boolean }>;
  specifications: Array<{ group: string; key: string; value: string }>;
  variants: VariantDraft[];
}

interface AdminCategoryRow {
  id: number;
  name: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
  displayOrder: number;
  productCount: number;
}

interface AdminBrandRow {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  logoAlt: string | null;
  websiteUrl: string | null;
  productCount: number;
}

interface AdminOrderRow {
  id: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string | null;
  mobileNumber: string;
  shippingAddress: string;
  cityArea: string;
  pincode: string;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  subtotalAmount: number | null;
  itemCount: number;
  createdAt: string;
}

interface AdminOrderDetail extends AdminOrderRow {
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

interface AdminEnquiryRow {
  id: number;
  name: string;
  mobileNumber: string;
  cityArea: string;
  intendedUse: string;
  productName: string | null;
  message: string | null;
  status: string;
  createdAt: string;
}

interface AdminB2bRow {
  id: number;
  companyName: string;
  contactName: string;
  mobileNumber: string;
  email: string;
  cityArea: string;
  serviceType: string;
  capacityRequirement: string | null;
  status: string;
  createdAt: string;
}

interface AdminUserRow {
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

export function AdminPage() {
  usePageMeta('Admin Dashboard', 'Manage Auro Water products, categories, brands, orders, and enquiries.', '/admin', {
    noIndex: true,
  });

  const navigate = useNavigate();
  const { section } = useParams<{ section?: string }>();
  const { user, isAdmin, loading: authLoading, signOut } = useAuth();
  const { reload: reloadStorefrontCatalogue } = useCatalogue();

  const tab = resolveAdminTabFromSection(section);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Overview state
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState<string | null>(null);
  const [chartDays, setChartDays] = useState<7 | 30 | 90>(30);
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [activitySeries, setActivitySeries] = useState<ActivityPoint[]>([]);
  const [recentOrders, setRecentOrders] = useState<AdminOrderRow[]>([]);
  const [recentEnquiries, setRecentEnquiries] = useState<AdminEnquiryRow[]>([]);
  const [recentProducts, setRecentProducts] = useState<RecentProductSummary[]>([]);

  // Categories & Brands (shared across tabs + product modal)
  const [categories, setCategories] = useState<AdminCategoryRow[]>([]);
  const [brands, setBrands] = useState<AdminBrandRow[]>([]);

  // Products state
  const [products, setProducts] = useState<AdminProductRow[]>([]);
  const [prodSearch, setProdSearch] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState(0);
  const [prodStatusFilter, setProdStatusFilter] = useState('all');
  const [prodPage, setProdPage] = useState(1);
  const [prodTotalPages, setProdTotalPages] = useState(1);
  const [prodTotal, setProdTotal] = useState(0);
  const [prodLoading, setProdLoading] = useState(false);

  // Product Editor modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorSection, setEditorSection] = useState<EditorSection>('basic');
  const [editorSaving, setEditorSaving] = useState(false);
  const [productForm, setProductForm] = useState<ProductFormState | null>(null);

  // Category & Brand modals
  const [catForm, setCatForm] = useState<{
    id?: number;
    name: string;
    slug: string;
    shortDescription: string;
    description: string;
    imageUrl: string;
    displayOrder: number;
  } | null>(null);
  const [brandForm, setBrandForm] = useState<{
    id?: number;
    name: string;
    slug: string;
    description: string;
    logoUrl: string;
    websiteUrl: string;
  } | null>(null);

  // Orders, Enquiries, Users
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [orderSearch, setOrderSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderDetail | null>(null);
  const [previewOrderImage, setPreviewOrderImage] = useState<{
    url: string;
    alt: string;
    name: string;
    slug?: string;
    unitPrice?: number | null;
  } | null>(null);
  const [enquiries, setEnquiries] = useState<AdminEnquiryRow[]>([]);
  const [b2bRequests, setB2bRequests] = useState<AdminB2bRow[]>([]);
  const [usersList, setUsersList] = useState<AdminUserRow[]>([]);
  const [userSearch, setUserSearch] = useState('');

  function notify(type: 'ok' | 'err', text: string) {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  }

  function handleSelectTab(nextTab: AdminTab) {
    const target = ADMIN_NAV_ITEMS.find((item) => item.id === nextTab);
    navigate(target ? target.path : '/admin');
  }

  function handleGlobalProductSearch(q: string) {
    setProdSearch(q);
    setProdPage(1);
    handleSelectTab('products');
  }

  const loadOverview = useCallback(async (daysParam: 7 | 30 | 90 = chartDays) => {
    setOverviewLoading(true);
    setOverviewError(null);
    try {
      const res = await apiFetch(`/api/admin/overview?days=${daysParam}`, { cache: 'no-store' });
      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        throw new Error(errBody?.error || 'Could not load dashboard overview from the API server.');
      }
      const data = await res.json();
      setStats(data.stats || null);
      setActivitySeries(Array.isArray(data.activitySeries) ? data.activitySeries : []);
      setRecentOrders(Array.isArray(data.recentOrders) ? data.recentOrders : []);
      setRecentEnquiries(Array.isArray(data.recentEnquiries) ? data.recentEnquiries : []);
      setRecentProducts(Array.isArray(data.recentProducts) ? data.recentProducts : []);
    } catch (err) {
      setOverviewError(
        err instanceof Error ? err.message : 'Unable to reach admin overview API.'
      );
    } finally {
      setOverviewLoading(false);
    }
  }, [chartDays]);

  const loadCategoriesAndBrands = useCallback(async () => {
    const [cRes, bRes] = await Promise.all([
      apiFetch('/api/admin/categories', { cache: 'no-store' }),
      apiFetch('/api/admin/brands', { cache: 'no-store' }),
    ]);
    if (cRes.ok) {
      const cData = await cRes.json();
      setCategories(cData.items || []);
    }
    if (bRes.ok) {
      const bData = await bRes.json();
      setBrands(bData.items || []);
    }
  }, []);

  const loadProducts = useCallback(async () => {
    setProdLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(prodPage),
        limit: '20',
        status: prodStatusFilter,
      });
      if (prodSearch.trim()) params.set('q', prodSearch.trim());
      if (prodCatFilter > 0) params.set('categoryId', String(prodCatFilter));

      const res = await apiFetch(`/api/admin/products?${params.toString()}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setProducts(data.items || []);
        setProdTotalPages(data.pagination?.totalPages || 1);
        setProdTotal(data.pagination?.total || 0);
      }
    } finally {
      setProdLoading(false);
    }
  }, [prodPage, prodSearch, prodCatFilter, prodStatusFilter]);

  const loadOrders = useCallback(async () => {
    const params = new URLSearchParams();
    if (orderSearch.trim()) params.set('q', orderSearch.trim());
    const res = await apiFetch(`/api/admin/orders?${params.toString()}`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      setOrders(data.items || []);
    }
  }, [orderSearch]);

  const loadEnquiries = useCallback(async () => {
    const [eRes, bRes] = await Promise.all([
      apiFetch('/api/admin/enquiries', { cache: 'no-store' }),
      apiFetch('/api/admin/b2b-requests', { cache: 'no-store' }),
    ]);
    if (eRes.ok) {
      const eData = await eRes.json();
      setEnquiries(eData.items || []);
    }
    if (bRes.ok) {
      const bData = await bRes.json();
      setB2bRequests(bData.items || []);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    const params = new URLSearchParams();
    if (userSearch.trim()) params.set('q', userSearch.trim());
    const res = await apiFetch(`/api/admin/users?${params.toString()}`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      setUsersList(data.items || []);
    }
  }, [userSearch]);

  useEffect(() => {
    if (!isAdmin) return;
    void loadOverview();
    void loadCategoriesAndBrands();
  }, [isAdmin, loadOverview, loadCategoriesAndBrands]);

  useEffect(() => {
    if (!isAdmin) return;
    if (tab === 'products' || tab === 'seo') void loadProducts();
    if (tab === 'orders') void loadOrders();
    if (tab === 'enquiries') void loadEnquiries();
    if (tab === 'users') void loadUsers();
  }, [isAdmin, tab, loadProducts, loadOrders, loadEnquiries, loadUsers]);

  // Open New Product modal
  function openCreateProduct() {
    setProductForm({
      name: '',
      slug: '',
      sku: '',
      modelNumber: '',
      categoryId: categories[0]?.id || 1,
      brandId: brands[0]?.id || 1,
      shortDescription: '',
      description: '',
      useCasesText: '',
      availabilityStatus: 'in_stock',
      unitPrice: '',
      warrantyDetails: '',
      serviceDetails: '',
      isFeatured: false,
      isActive: true,
      metaTitle: '',
      metaDescription: '',
      faqItems: [],
      geoSummary: '',
      geoRegions: '',
      geoKeyFacts: [],
      images: [{ url: '/images/cat-domestic.webp', alt: '', isPrimary: true }],
      specifications: [],
      variants: [],
    });
    setEditorSection('basic');
    setEditorOpen(true);
  }

  // Open Edit Product modal
  async function openEditProduct(productId: number, initialSection: EditorSection = 'basic') {
    const res = await apiFetch(`/api/admin/products/${productId}`, { cache: 'no-store' });
    if (!res.ok) {
      notify('err', 'Failed to load product details.');
      return;
    }
    const { product } = await res.json();
    setProductForm({
      id: product.id,
      name: product.name || '',
      slug: product.slug || '',
      sku: product.sku || '',
      modelNumber: product.modelNumber || '',
      categoryId: product.categoryId,
      brandId: product.brandId,
      shortDescription: product.shortDescription || '',
      description: product.description || '',
      useCasesText: (product.useCases || []).join(', '),
      availabilityStatus: product.availabilityStatus || 'in_stock',
      unitPrice: product.unitPrice != null ? String(product.unitPrice) : '',
      warrantyDetails: product.warrantyDetails || '',
      serviceDetails: product.serviceDetails || '',
      isFeatured: Boolean(product.isFeatured),
      isActive: Boolean(product.isActive),
      metaTitle: product.metaTitle || '',
      metaDescription: product.metaDescription || '',
      faqItems: Array.isArray(product.faqItems) ? product.faqItems : [],
      geoSummary: product.geoSummary || '',
      geoRegions: product.geoRegions || '',
      geoKeyFacts: Array.isArray(product.geoKeyFacts) ? product.geoKeyFacts : [],
      images:
        Array.isArray(product.images) && product.images.length > 0
          ? product.images
          : [{ url: '', alt: '', isPrimary: true }],
      specifications: Array.isArray(product.specifications) ? product.specifications : [],
      variants: Array.isArray(product.variants)
        ? product.variants.map((v: {
            id: number;
            sku: string | null;
            variantName: string | null;
            attributes: Record<string, string>;
            unitPrice: number | null;
            availabilityStatus: VariantDraft['availabilityStatus'];
            stockQuantity: number | null;
            isDefault: boolean;
            isActive: boolean;
          }) => ({
            id: v.id,
            sku: v.sku || '',
            variantName: v.variantName || '',
            attrRows: Object.entries(v.attributes || {}).map(([key, value]) => ({ key, value })),
            unitPrice: v.unitPrice != null ? String(v.unitPrice) : '',
            availabilityStatus: v.availabilityStatus || 'in_stock',
            stockQuantity: v.stockQuantity != null ? String(v.stockQuantity) : '',
            isDefault: Boolean(v.isDefault),
            isActive: v.isActive !== false,
          }))
        : [],
    });
    setEditorSection(initialSection);
    setEditorOpen(true);
  }

  async function saveProductForm(e: React.FormEvent) {
    e.preventDefault();
    if (!productForm) return;
    setEditorSaving(true);
    try {
      const payload = {
        name: productForm.name,
        slug: productForm.slug,
        sku: productForm.sku || null,
        modelNumber: productForm.modelNumber || null,
        categoryId: Number(productForm.categoryId),
        brandId: Number(productForm.brandId),
        shortDescription: productForm.shortDescription || null,
        description: productForm.description || null,
        useCases: productForm.useCasesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        availabilityStatus: productForm.availabilityStatus,
        unitPrice: productForm.unitPrice.trim() !== '' ? Number(productForm.unitPrice) : null,
        warrantyDetails: productForm.warrantyDetails || null,
        serviceDetails: productForm.serviceDetails || null,
        isFeatured: productForm.isFeatured,
        isActive: productForm.isActive,
        metaTitle: productForm.metaTitle || null,
        metaDescription: productForm.metaDescription || null,
        faqItems: productForm.faqItems.filter((f) => f.question.trim() && f.answer.trim()),
        geoSummary: productForm.geoSummary || null,
        geoRegions: productForm.geoRegions || null,
        geoKeyFacts: productForm.geoKeyFacts.map((f) => f.trim()).filter(Boolean),
        images: productForm.images.filter((img) => img.url.trim()),
        specifications: productForm.specifications.filter((sp) => sp.key.trim() && sp.value.trim()),
        variants: productForm.variants.map((v, idx) => {
          const attributes: Record<string, string> = {};
          for (const row of v.attrRows) {
            if (row.key.trim() && row.value.trim()) {
              attributes[row.key.trim()] = row.value.trim();
            }
          }
          return {
            id: v.id,
            sku: v.sku.trim() || null,
            variantName: v.variantName.trim() || null,
            attributes,
            unitPrice: v.unitPrice.trim() !== '' ? Number(v.unitPrice) : null,
            availabilityStatus: v.availabilityStatus,
            stockQuantity: v.stockQuantity.trim() !== '' ? Number(v.stockQuantity) : null,
            isDefault: v.isDefault,
            isActive: v.isActive,
            displayOrder: idx,
          };
        }),
      };

      const url = productForm.id ? `/api/admin/products/${productForm.id}` : '/api/admin/products';
      const method = productForm.id ? 'PATCH' : 'POST';

      const res = await apiFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('err', data.error || 'Could not save product.');
        return;
      }

      setEditorOpen(false);
      setProductForm(null);
      notify('ok', data.message || 'Product saved.');
      await Promise.all([loadProducts(), loadOverview(), reloadStorefrontCatalogue()]);
    } catch {
      notify('err', 'Network error while saving product.');
    } finally {
      setEditorSaving(false);
    }
  }

  async function quickPatchProduct(id: number, patch: Record<string, unknown>) {
    const res = await apiFetch(`/api/admin/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await Promise.all([loadProducts(), reloadStorefrontCatalogue()]);
    } else {
      const d = await res.json();
      notify('err', d.error || 'Update failed.');
    }
  }

  async function deleteProduct(id: number, name: string, hard = false) {
    const msg = hard
      ? `Permanently delete "${name}" and all its variants/specs?`
      : `Archive "${name}" so it is hidden from the storefront?`;
    if (!window.confirm(msg)) return;
    const res = await apiFetch(`/api/admin/products/${id}${hard ? '?hard=true' : ''}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (!res.ok) {
      notify('err', data.error || 'Could not remove product.');
      return;
    }
    notify('ok', data.message);
    await Promise.all([loadProducts(), loadOverview(), reloadStorefrontCatalogue()]);
  }

  async function saveCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!catForm) return;
    const url = catForm.id ? `/api/admin/categories/${catForm.id}` : '/api/admin/categories';
    const method = catForm.id ? 'PATCH' : 'POST';
    const res = await apiFetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(catForm),
    });
    const data = await res.json();
    if (!res.ok) {
      notify('err', data.error || 'Could not save category.');
      return;
    }
    setCatForm(null);
    notify('ok', 'Category saved.');
    await Promise.all([loadCategoriesAndBrands(), loadOverview(), reloadStorefrontCatalogue()]);
  }

  async function deleteCategory(id: number, name: string) {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    const res = await apiFetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
      notify('err', data.error || 'Failed to delete category.');
      return;
    }
    notify('ok', 'Category deleted.');
    await Promise.all([loadCategoriesAndBrands(), loadOverview(), reloadStorefrontCatalogue()]);
  }

  async function saveBrand(e: React.FormEvent) {
    e.preventDefault();
    if (!brandForm) return;
    const url = brandForm.id ? `/api/admin/brands/${brandForm.id}` : '/api/admin/brands';
    const method = brandForm.id ? 'PATCH' : 'POST';
    const res = await apiFetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(brandForm),
    });
    const data = await res.json();
    if (!res.ok) {
      notify('err', data.error || 'Could not save brand.');
      return;
    }
    setBrandForm(null);
    notify('ok', 'Brand saved.');
    await Promise.all([loadCategoriesAndBrands(), loadOverview(), reloadStorefrontCatalogue()]);
  }

  async function deleteBrand(id: number, name: string) {
    if (!window.confirm(`Delete brand "${name}"?`)) return;
    const res = await apiFetch(`/api/admin/brands/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
      notify('err', data.error || 'Failed to delete brand.');
      return;
    }
    notify('ok', 'Brand deleted.');
    await Promise.all([loadCategoriesAndBrands(), loadOverview(), reloadStorefrontCatalogue()]);
  }

  async function openOrderModal(orderId: number) {
    const res = await apiFetch(`/api/admin/orders/${orderId}`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      setSelectedOrder(data.order);
    }
  }

  async function updateOrderStatus(orderId: number, patch: { orderStatus?: string; paymentStatus?: string }) {
    const res = await apiFetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      notify('ok', 'Order status updated.');
      await Promise.all([loadOrders(), loadOverview()]);
      if (selectedOrder && selectedOrder.id === orderId) {
        await openOrderModal(orderId);
      }
    }
  }

  async function updateEnquiryStatus(id: number, status: string) {
    const res = await apiFetch(`/api/admin/enquiries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify('ok', 'Enquiry status updated.');
      await Promise.all([loadEnquiries(), loadOverview()]);
    }
  }

  async function updateB2bStatus(id: number, status: string) {
    const res = await apiFetch(`/api/admin/b2b-requests/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify('ok', 'B2B request updated.');
      await loadEnquiries();
    }
  }

  async function updateUserRecord(id: number, patch: { role?: 'customer' | 'admin'; accountType?: 'individual' | 'b2b'; isActive?: boolean }) {
    const res = await apiFetch(`/api/admin/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      notify('err', data.error || 'Could not update user.');
      return;
    }
    notify('ok', 'User updated.');
    await Promise.all([loadUsers(), loadOverview()]);
  }

  if (authLoading) {
    return (
      <div className="mx-auto flex max-w-4xl items-center justify-center px-4 py-20 text-sm text-slate-600">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#0369A1]" /> Checking administrator session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-card">
          <ShieldCheck className="mx-auto h-10 w-10 text-[#0369A1]" />
          <h1 className="mt-4 font-display text-2xl font-bold text-slate-950">Admin Sign In Required</h1>
          <p className="mt-2 text-sm text-slate-600">
            Sign in with an administrator account to manage products, variants, orders, enquiries, and user roles.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/auth/signin?redirect=/admin"
              className="rounded-lg bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#075985]"
            >
              Sign In to Continue
            </Link>
            <Link
              to="/"
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:border-[#0369A1]"
            >
              Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-2xl border border-orange-200 bg-white p-8 shadow-card">
          <ShieldAlert className="mx-auto h-10 w-10 text-[#FF4208]" />
          <h1 className="mt-4 font-display text-2xl font-bold text-slate-950">Access Denied</h1>
          <p className="mt-2 text-sm text-slate-600">
            Your account (<strong>{user.email}</strong>) has the <strong>Customer</strong> role. Administrator privileges are required to access the Admin Console.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/account"
              className="rounded-lg bg-[#0369A1] px-4 py-2 text-sm font-semibold text-white"
            >
              Go to My Account
            </Link>
            <Link
              to="/products"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Browse Catalogue
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F5F8FD] text-slate-900">
      <AdminSidebar
        activeTab={tab}
        onSelectTab={handleSelectTab}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        badges={{
          orders: stats?.pendingOrders ?? 0,
          enquiries: stats?.newEnquiries ?? 0,
        }}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopBar
          activeTab={tab}
          onSelectTab={handleSelectTab}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          globalSearch={globalSearch}
          onGlobalSearchChange={setGlobalSearch}
          onSearchProducts={handleGlobalProductSearch}
          categories={categories}
          brands={brands}
          newEnquiriesCount={stats?.newEnquiries ?? 0}
          pendingOrdersCount={stats?.pendingOrders ?? 0}
          recentEnquiries={recentEnquiries}
          recentOrders={recentOrders}
          user={{ fullName: user.fullName, email: user.email }}
          onSignOut={async () => {
            await signOut();
            navigate('/auth/signin');
          }}
        />

        <main id="admin-main-content" className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {/* Page Heading + Action Buttons */}
          {tab === 'overview' ? (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-[#172338] sm:text-3xl">
                  Overview
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Manage your catalogue and store activity.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    void loadOverview();
                    void loadCategoriesAndBrands();
                    notify('ok', 'Overview refreshed from PostgreSQL.');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:border-[#0369A1]/50 hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={openCreateProduct}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Product</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-[#172338] sm:text-3xl">
                  {ADMIN_NAV_ITEMS.find((i) => i.id === tab)?.label || 'Admin'}
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Manage Auro Water catalogue records and customer workflows stored in PostgreSQL.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    void loadOverview();
                    void loadCategoriesAndBrands();
                    if (tab === 'products' || tab === 'seo') void loadProducts();
                    if (tab === 'orders') void loadOrders();
                    if (tab === 'enquiries') void loadEnquiries();
                    if (tab === 'users') void loadUsers();
                    notify('ok', 'Data refreshed.');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[#0369A1]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={openCreateProduct}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0369A1] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#075985]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Product</span>
                </button>
              </div>
            </div>
          )}

          {/* Toast */}
          {toast && (
            <div
              role="status"
              className={`mt-4 flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
                toast.type === 'ok'
                  ? 'border-[#009B1C]/30 bg-[#ECFDF0] text-[#007B16]'
                  : 'border-[#FF4208]/30 bg-orange-50 text-[#C93000]'
              }`}
            >
              <div className="flex items-center gap-2">
                {toast.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                <span>{toast.text}</span>
              </div>
              <button type="button" onClick={() => setToast(null)} aria-label="Dismiss notification">
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* TAB 1: OVERVIEW */}
          {tab === 'overview' && (
            <div className="mt-6 space-y-6">
              {overviewError && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-200 bg-orange-50 px-5 py-4 text-sm text-slate-800"
                >
                  <div className="flex items-center gap-2.5">
                    <AlertCircle className="h-5 w-5 shrink-0 text-[#FF4208]" aria-hidden="true" />
                    <span>{overviewError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void loadOverview()}
                    className="rounded-lg bg-[#0369A1] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#075985]"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* 4 Summary Metric Cards */}
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <AdminMetricCard
                  title="Products"
                  value={stats ? stats.totalProducts : '—'}
                  subtitle={
                    stats
                      ? `${stats.activeProducts} active · ${stats.totalVariants} variants`
                      : undefined
                  }
                  icon={Boxes}
                  accent="blue"
                  loading={overviewLoading && !stats}
                  onClick={() => handleSelectTab('products')}
                />
                <AdminMetricCard
                  title="Categories"
                  value={stats ? stats.totalCategories : '—'}
                  icon={Layers}
                  accent="green"
                  loading={overviewLoading && !stats}
                  onClick={() => handleSelectTab('categories')}
                />
                <AdminMetricCard
                  title="Brands"
                  value={stats ? stats.totalBrands : '—'}
                  icon={Tag}
                  accent="amber"
                  loading={overviewLoading && !stats}
                  onClick={() => handleSelectTab('brands')}
                />
                <AdminMetricCard
                  title="Orders"
                  value={stats && stats.totalOrders > 0 ? stats.totalOrders : '—'}
                  subtitle={
                    stats && stats.totalOrders > 0
                      ? `${stats.pendingOrders} awaiting fulfillment`
                      : 'No orders yet'
                  }
                  icon={ShoppingCart}
                  accent="blue"
                  loading={overviewLoading && !stats}
                  onClick={() => handleSelectTab('orders')}
                />
              </div>

              {/* Enquiries & Orders Chart + Recent Enquiries Panel */}
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="min-w-0 lg:col-span-8">
                  <AdminActivityChart
                    series={activitySeries}
                    days={chartDays}
                    onDaysChange={(nextDays) => setChartDays(nextDays)}
                    loading={overviewLoading}
                    error={overviewError}
                  />
                </div>

                <div className="min-w-0 lg:col-span-4">
                  <AdminRecentEnquiries
                    enquiries={recentEnquiries}
                    loading={overviewLoading && recentEnquiries.length === 0}
                    onViewAll={() => handleSelectTab('enquiries')}
                  />
                </div>
              </div>

              {/* Recently Updated Products Table */}
              <AdminRecentProductsTable
                products={recentProducts}
                loading={overviewLoading && recentProducts.length === 0}
                onViewAllProducts={() => handleSelectTab('products')}
                onEditProduct={(productId) => void openEditProduct(productId, 'basic')}
              />
            </div>
          )}

      {/* TAB 2: PRODUCTS & VARIANTS */}
      {tab === 'products' && (
        <div className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="relative w-full min-w-0 flex-1 sm:min-w-[220px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={prodSearch}
                onChange={(e) => {
                  setProdSearch(e.target.value);
                  setProdPage(1);
                }}
                placeholder="Search by product name, slug, SKU, or model..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-[#0369A1] focus:outline-none"
              />
            </div>

            <select
              value={prodCatFilter}
              onChange={(e) => {
                setProdCatFilter(Number(e.target.value));
                setProdPage(1);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:w-auto"
            >
              <option value={0}>All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <select
              value={prodStatusFilter}
              onChange={(e) => {
                setProdStatusFilter(e.target.value);
                setProdPage(1);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:w-auto"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="inactive">Archived Only</option>
            </select>

            <span className="text-xs font-medium text-slate-600">{prodTotal} products</span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category / Brand</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Variants</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {prodLoading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                      Loading products...
                    </td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                      No matching products found.
                    </td>
                  </tr>
                ) : (
                  products.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.primaryImageUrl || '/images/cat-domestic.webp'}
                            alt={p.name}
                            className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-0.5"
                          />
                          <div>
                            <p className="font-semibold text-slate-900">{p.name}</p>
                            <p className="text-xs text-slate-500">
                              {p.sku ? `SKU: ${p.sku}` : p.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        <p className="font-semibold">{p.category.name}</p>
                        <p className="text-slate-500">{p.brand.name}</p>
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-slate-900">
                        {p.unitPrice != null ? `₹${p.unitPrice.toLocaleString('en-IN')}` : 'On Enquiry'}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => void openEditProduct(p.id, 'variants')}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            p.variantCount > 0
                              ? 'bg-[#E0F2FE] text-[#0369A1] hover:bg-[#0369A1] hover:text-white'
                              : 'border border-slate-200 text-slate-600 hover:border-[#0369A1] hover:text-[#0369A1]'
                          }`}
                        >
                          <Boxes className="h-3 w-3" />
                          <span>{p.variantCount > 0 ? `${p.variantCount} Variants` : '+ Add Variant'}</span>
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void quickPatchProduct(p.id, { isActive: !p.isActive })}
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              p.isActive
                                ? 'bg-[#ECFDF0] text-[#007B16]'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {p.isActive ? 'Active' : 'Archived'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void quickPatchProduct(p.id, { isFeatured: !p.isFeatured })}
                            title="Toggle Featured"
                            className={`rounded-full p-1 ${
                              p.isFeatured ? 'bg-amber-100 text-amber-600' : 'text-slate-300 hover:text-amber-500'
                            }`}
                          >
                            <Star className={`h-3.5 w-3.5 ${p.isFeatured ? 'fill-amber-500' : ''}`} />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void openEditProduct(p.id, 'basic')}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0369A1] hover:text-[#0369A1]"
                          >
                            <Edit3 className="h-3.5 w-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteProduct(p.id, p.name, true)}
                            title="Delete product"
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:border-[#FF4208] hover:text-[#FF4208]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {prodTotalPages > 1 && (
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>Page {prodPage} of {prodTotalPages}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={prodPage <= 1}
                  onClick={() => setProdPage((p) => p - 1)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={prodPage >= prodTotalPages}
                  onClick={() => setProdPage((p) => p + 1)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: CATEGORIES */}
      {tab === 'categories' && (
        <div className="mt-6 space-y-5">
          <div className="flex justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900">Manage Categories ({categories.length})</h2>
            <button
              type="button"
              onClick={() =>
                setCatForm({
                  name: '',
                  slug: '',
                  shortDescription: '',
                  description: '',
                  imageUrl: '/images/cat-domestic.webp',
                  displayOrder: categories.length + 1,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Add Category
            </button>
          </div>

          {catForm && (
            <form onSubmit={saveCategory} className="space-y-4 rounded-2xl border border-[#0369A1]/30 bg-[#F7FAFF] p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-slate-900">
                  {catForm.id ? 'Edit Category' : 'New Category'}
                </h3>
                <button type="button" onClick={() => setCatForm(null)}><X className="h-4 w-4" /></button>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  placeholder="Category Name"
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Slug (auto if blank)"
                  value={catForm.slug}
                  onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  placeholder="Display Order"
                  value={catForm.displayOrder}
                  onChange={(e) => setCatForm({ ...catForm, displayOrder: Number(e.target.value) })}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="Image URL (e.g. /images/cat-domestic.webp)"
                value={catForm.imageUrl}
                onChange={(e) => setCatForm({ ...catForm, imageUrl: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Short description"
                value={catForm.shortDescription}
                onChange={(e) => setCatForm({ ...catForm, shortDescription: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Full description"
                value={catForm.description}
                onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setCatForm(null)} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold">Cancel</button>
                <button type="submit" className="rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white">Save Category</button>
              </div>
            </form>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <div key={c.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-slate-900">{c.name}</h3>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      {c.productCount} products
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-xs text-slate-500">/{c.slug} • Order #{c.displayOrder}</p>
                  {c.shortDescription && <p className="mt-2 text-xs text-slate-600">{c.shortDescription}</p>}
                </div>
                <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() =>
                      setCatForm({
                        id: c.id,
                        name: c.name,
                        slug: c.slug,
                        shortDescription: c.shortDescription || '',
                        description: c.description || '',
                        imageUrl: c.imageUrl || '',
                        displayOrder: c.displayOrder,
                      })
                    }
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0369A1]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteCategory(c.id, c.name)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-500 hover:border-[#FF4208] hover:text-[#FF4208]"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: BRANDS */}
      {tab === 'brands' && (
        <div className="mt-6 space-y-5">
          <div className="flex justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900">Manage Brands ({brands.length})</h2>
            <button
              type="button"
              onClick={() =>
                setBrandForm({ name: '', slug: '', description: '', logoUrl: '', websiteUrl: '' })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Add Brand
            </button>
          </div>

          {brandForm && (
            <form onSubmit={saveBrand} className="space-y-4 rounded-2xl border border-[#0369A1]/30 bg-[#F7FAFF] p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-slate-900">
                  {brandForm.id ? 'Edit Brand' : 'New Brand'}
                </h3>
                <button type="button" onClick={() => setBrandForm(null)}><X className="h-4 w-4" /></button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Brand Name"
                  value={brandForm.name}
                  onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Slug (auto if blank)"
                  value={brandForm.slug}
                  onChange={(e) => setBrandForm({ ...brandForm, slug: e.target.value })}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Logo URL (e.g. /images/brands/misty.webp)"
                  value={brandForm.logoUrl}
                  onChange={(e) => setBrandForm({ ...brandForm, logoUrl: e.target.value })}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Website URL (optional)"
                  value={brandForm.websiteUrl}
                  onChange={(e) => setBrandForm({ ...brandForm, websiteUrl: e.target.value })}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Brand description"
                value={brandForm.description}
                onChange={(e) => setBrandForm({ ...brandForm, description: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setBrandForm(null)} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold">Cancel</button>
                <button type="submit" className="rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white">Save Brand</button>
              </div>
            </form>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {brands.map((b) => (
              <div key={b.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-slate-900">{b.name}</h3>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      {b.productCount} products
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-xs text-slate-500">/{b.slug}</p>
                  {b.description && <p className="mt-2 line-clamp-2 text-xs text-slate-600">{b.description}</p>}
                </div>
                <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() =>
                      setBrandForm({
                        id: b.id,
                        name: b.name,
                        slug: b.slug,
                        description: b.description || '',
                        logoUrl: b.logoUrl || '',
                        websiteUrl: b.websiteUrl || '',
                      })
                    }
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0369A1]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteBrand(b.id, b.name)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-500 hover:border-[#FF4208] hover:text-[#FF4208]"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: ORDERS */}
      {tab === 'orders' && (
        <div className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full min-w-0 flex-1 sm:min-w-[240px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search order #, customer name, mobile, or city..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Total / Items</th>
                  <th className="px-4 py-3">Order Status</th>
                  <th className="px-4 py-3">Payment Status</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-500">No orders found.</td>
                  </tr>
                ) : (
                  orders.map((o) => (
                    <tr key={o.id}>
                      <td className="px-4 py-3">
                        <p className="font-mono font-bold text-slate-900">{o.orderNumber}</p>
                        <p className="text-xs text-slate-500">{new Date(o.createdAt).toLocaleString('en-IN')}</p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <p className="font-semibold text-slate-900">{o.customerName}</p>
                        <p className="text-slate-500">{o.mobileNumber} • {o.cityArea}</p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <p className="font-semibold text-slate-900">
                          {o.subtotalAmount != null ? `₹${o.subtotalAmount.toLocaleString('en-IN')}` : 'Confirm'}
                        </p>
                        <p className="text-slate-500">{o.itemCount} items • {o.paymentMethod.toUpperCase()}</p>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={o.orderStatus}
                          onChange={(e) => void updateOrderStatus(o.id, { orderStatus: e.target.value })}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold"
                        >
                          <option value="placed">Placed</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="dispatched">Dispatched</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={o.paymentStatus}
                          onChange={(e) => void updateOrderStatus(o.id, { paymentStatus: e.target.value })}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold"
                        >
                          <option value="pending">Pending</option>
                          <option value="cod_due">COD Due</option>
                          <option value="paid">Paid</option>
                          <option value="failed">Failed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => void openOrderModal(o.id)}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0369A1] hover:border-[#0369A1]"
                        >
                          View Items
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: ENQUIRIES & B2B */}
      {tab === 'enquiries' && (
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-display text-lg font-bold text-slate-900">Product Enquiries ({enquiries.length})</h2>
            <div className="mt-4 space-y-3">
              {enquiries.length === 0 ? (
                <p className="text-sm text-slate-500">No enquiries recorded.</p>
              ) : (
                enquiries.map((e) => (
                  <div key={e.id} className="rounded-xl border border-slate-200 p-4 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{e.name} • {e.mobileNumber}</p>
                        <p className="text-slate-500">{e.cityArea} • {e.intendedUse}</p>
                        {e.productName && <p className="mt-1 font-semibold text-[#0369A1]">{e.productName}</p>}
                        {e.message && <p className="mt-1.5 text-slate-700">{e.message}</p>}
                      </div>
                      <select
                        value={e.status}
                        onChange={(ev) => void updateEnquiryStatus(e.id, ev.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="qualified">Qualified</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-display text-lg font-bold text-slate-900">B2B Requests ({b2bRequests.length})</h2>
            <div className="mt-4 space-y-3">
              {b2bRequests.length === 0 ? (
                <p className="text-sm text-slate-500">No B2B requests recorded.</p>
              ) : (
                b2bRequests.map((r) => (
                  <div key={r.id} className="rounded-xl border border-slate-200 p-4 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{r.companyName}</p>
                        <p className="text-slate-500">{r.contactName} • {r.mobileNumber} • {r.email}</p>
                        <p className="mt-1 font-semibold text-[#0369A1]">{r.serviceType}</p>
                        {r.capacityRequirement && <p className="text-slate-600">Capacity: {r.capacityRequirement}</p>}
                      </div>
                      <select
                        value={r.status}
                        onChange={(ev) => void updateB2bStatus(r.id, ev.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold"
                      >
                        <option value="new">New</option>
                        <option value="in_review">In Review</option>
                        <option value="quoted">Quoted</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}

      {/* TAB 7: USERS & ROLES */}
      {tab === 'users' && (
        <div className="mt-6 space-y-5">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search users by name, email, or mobile..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm"
            />
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Account Type</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3">Account Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {usersList.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{u.fullName}</p>
                      <p className="text-xs text-slate-500">{u.email} • {u.mobileNumber}</p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={u.role}
                        onChange={(e) =>
                          void updateUserRecord(u.id, { role: e.target.value as 'customer' | 'admin' })
                        }
                        className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${
                          u.role === 'admin'
                            ? 'border-[#172338] bg-[#172338] text-[#FFD101]'
                            : 'border-slate-300 bg-white text-slate-800'
                        }`}
                      >
                        <option value="customer">Customer</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={u.accountType}
                        onChange={(e) =>
                          void updateUserRecord(u.id, {
                            accountType: e.target.value as 'individual' | 'b2b',
                          })
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold"
                      >
                        <option value="individual">Individual</option>
                        <option value="b2b">B2B / Business</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-700">{u.orderCount}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => void updateUserRecord(u.id, { isActive: !u.isActive })}
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          u.isActive
                            ? 'bg-[#ECFDF0] text-[#007B16]'
                            : 'bg-orange-100 text-[#C93000]'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Deactivated'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 8: SEO, AEO & GEO */}
      {tab === 'seo' && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                SEO / AEO / GEO Configured
              </p>
              <p className="mt-2 font-display text-2xl font-bold text-[#172338]">
                {stats ? `${stats.seoConfiguredProducts} / ${stats.totalProducts}` : '—'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Products with custom meta tags, FAQs, or GEO summaries.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Sample Catalogue Records
              </p>
              <p className="mt-2 font-display text-2xl font-bold text-amber-600">
                {stats ? stats.sampleProductsCount : '—'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Flagged with `is_sample = TRUE` in PostgreSQL.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Dynamic XML Sitemap
              </p>
              <a
                href={apiUrl('/sitemap.xml')}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 font-display text-lg font-bold text-[#0369A1] hover:underline"
              >
                <span>Open sitemap.xml</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              <p className="mt-1 text-xs text-slate-500">
                Live XML index of active products, categories, and brands.
              </p>
            </div>
            <div className="rounded-2xl border border-[#009B1C]/25 bg-[#F4FBF6] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#007B16]">
                GEO AI Discovery (LLMs)
              </p>
              <div className="mt-2 flex flex-wrap gap-3">
                <a
                  href={apiUrl('/llms.txt')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-display text-base font-bold text-[#007B16] hover:underline"
                >
                  <span>llms.txt</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={apiUrl('/llms-full.txt')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-display text-base font-bold text-[#0369A1] hover:underline"
                >
                  <span>llms-full.txt</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Markdown feeds for ChatGPT, Perplexity, Gemini &amp; Claude citations.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#172338]">
                  Product SEO, AEO &amp; GEO Manager
                </h2>
                <p className="text-xs text-slate-500">
                  Select any product below to edit its SEO meta tags, AEO FAQ answers, and GEO AI citation summary.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSelectTab('products')}
                className="text-xs font-semibold text-[#0369A1] hover:underline"
              >
                Go to All Products &rarr;
              </button>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Product</th>
                    <th className="px-4 py-2.5">Public URL</th>
                    <th className="px-4 py-2.5 text-right">Edit SEO / AEO / GEO</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.slice(0, 10).map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-2.5 font-semibold text-slate-900">{p.name}</td>
                      <td className="px-4 py-2.5 font-mono text-xs text-slate-500">/products/{p.slug}</td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => void openEditProduct(p.id, 'seo')}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-[#0369A1] hover:border-[#0369A1]"
                        >
                          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit SEO / AEO / GEO</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 9: SETTINGS */}
      {tab === 'settings' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#172338]">
              <Settings className="h-5 w-5 text-[#0369A1]" aria-hidden="true" />
              <span>Storefront &amp; Contact Configuration</span>
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Read-only runtime environment configuration currently loaded by the frontend bundle.
            </p>
            <dl className="mt-4 divide-y divide-slate-100 text-sm">
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-slate-500">Public Site URL</dt>
                <dd className="font-mono text-xs font-semibold text-slate-900">{siteConfig.siteUrl}</dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-slate-500">Support Phone (`VITE_CONTACT_PHONE`)</dt>
                <dd className="text-xs font-semibold text-slate-900">{siteConfig.contactPhone || 'Not configured'}</dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-slate-500">Support Email (`VITE_CONTACT_EMAIL`)</dt>
                <dd className="text-xs font-semibold text-slate-900">{siteConfig.contactEmail || 'Not configured'}</dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-slate-500">WhatsApp (`VITE_WHATSAPP_NUMBER`)</dt>
                <dd className="text-xs font-semibold text-slate-900">{siteConfig.whatsappNumber || 'Not configured'}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-[#172338]">
              Admin Account &amp; Future Extensions
            </h2>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Signed in as <strong>{user.fullName}</strong> ({user.email}). To update your password or mobile number, visit your Account page.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <Link
                to="/account"
                className="inline-flex items-center rounded-xl bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#075985]"
              >
                Open Account &amp; Security
              </Link>
              <Link
                to="/"
                className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-[#0369A1]"
              >
                Open Storefront
              </Link>
            </div>
            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
              <p className="font-semibold text-slate-800">Note on Persistent Settings</p>
              <p className="mt-1">
                To edit contact details, homepage banners, or global FAQ entries directly from this Settings tab without redeploying environment variables, add a `site_settings` PostgreSQL table and `GET/PUT /api/admin/settings` endpoint.
              </p>
            </div>
          </section>
        </div>
      )}

      {/* PRODUCT & VARIANT EDITOR MODAL */}
      {editorOpen && productForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-950">
                  {productForm.id ? `Edit Product: ${productForm.name}` : 'Create New Product'}
                </h2>
                <p className="text-xs text-slate-500">
                  Configure details, variants, images, technical specifications, and SEO / AEO / GEO metadata.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 border-b border-slate-200 bg-slate-50 px-6 py-2.5">
              {(
                [
                  ['basic', 'General Details'],
                  ['variants', `Variants (${productForm.variants.length})`],
                  ['images', `Images (${productForm.images.length})`],
                  ['specs', `Specs (${productForm.specifications.length})`],
                  ['seo', 'SEO, AEO & GEO'],
                ] as Array<[EditorSection, string]>
              ).map(([sec, label]) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setEditorSection(sec)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    editorSection === sec
                      ? 'bg-[#0369A1] text-white'
                      : 'bg-white text-slate-700 hover:text-[#0369A1]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <form onSubmit={saveProductForm} className="flex-1 overflow-y-auto p-6">
              {editorSection === 'basic' && (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Product Name *</label>
                      <input
                        type="text"
                        required
                        value={productForm.name}
                        onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">URL Slug (auto if blank)</label>
                      <input
                        type="text"
                        value={productForm.slug}
                        onChange={(e) => setProductForm({ ...productForm, slug: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Category *</label>
                      <select
                        value={productForm.categoryId}
                        onChange={(e) => setProductForm({ ...productForm, categoryId: Number(e.target.value) })}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Brand *</label>
                      <select
                        value={productForm.brandId}
                        onChange={(e) => setProductForm({ ...productForm, brandId: Number(e.target.value) })}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      >
                        {brands.map((b) => (
                          <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Base SKU</label>
                      <input
                        type="text"
                        value={productForm.sku}
                        onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Model Number</label>
                      <input
                        type="text"
                        value={productForm.modelNumber}
                        onChange={(e) => setProductForm({ ...productForm, modelNumber: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Base Unit Price (INR)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={productForm.unitPrice}
                        onChange={(e) => setProductForm({ ...productForm, unitPrice: e.target.value })}
                        placeholder="Leave blank if priced on enquiry or by variant"
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Availability Status</label>
                      <select
                        value={productForm.availabilityStatus}
                        onChange={(e) =>
                          setProductForm({
                            ...productForm,
                            availabilityStatus: e.target.value as ProductFormState['availabilityStatus'],
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      >
                        <option value="in_stock">Available (In Stock)</option>
                        <option value="made_to_order">Made to Order</option>
                        <option value="enquire">Confirm on Enquiry</option>
                        <option value="out_of_stock">Currently Unavailable</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Short Description</label>
                    <input
                      type="text"
                      value={productForm.shortDescription}
                      onChange={(e) => setProductForm({ ...productForm, shortDescription: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Full Description</label>
                    <textarea
                      rows={3}
                      value={productForm.description}
                      onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Use Cases (comma-separated)</label>
                    <input
                      type="text"
                      value={productForm.useCasesText}
                      onChange={(e) => setProductForm({ ...productForm, useCasesText: e.target.value })}
                      placeholder="Home Kitchens, Offices, Schools"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Warranty Details</label>
                      <input
                        type="text"
                        value={productForm.warrantyDetails}
                        onChange={(e) => setProductForm({ ...productForm, warrantyDetails: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Service &amp; Installation Details</label>
                      <input
                        type="text"
                        value={productForm.serviceDetails}
                        onChange={(e) => setProductForm({ ...productForm, serviceDetails: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-6 pt-1">
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                      <input
                        type="checkbox"
                        checked={productForm.isActive}
                        onChange={(e) => setProductForm({ ...productForm, isActive: e.target.checked })}
                        className="h-4 w-4 rounded border-slate-300 text-[#0369A1]"
                      />
                      Active on Storefront
                    </label>
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                      <input
                        type="checkbox"
                        checked={productForm.isFeatured}
                        onChange={(e) => setProductForm({ ...productForm, isFeatured: e.target.checked })}
                        className="h-4 w-4 rounded border-slate-300 text-[#0369A1]"
                      />
                      Featured Product
                    </label>
                  </div>
                </div>
              )}

              {editorSection === 'variants' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-600">
                      Add configurations (e.g. Tank Type: LLDPE vs SS 304, Capacity: 25 LPH vs 50 LPH) with individual SKUs and prices.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setProductForm({
                          ...productForm,
                          variants: [
                            ...productForm.variants,
                            {
                              sku: '',
                              variantName: '',
                              attrRows: [{ key: 'Variant', value: '' }],
                              unitPrice: productForm.unitPrice || '',
                              availabilityStatus: 'in_stock',
                              stockQuantity: '',
                              isDefault: productForm.variants.length === 0,
                              isActive: true,
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0369A1] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Variant
                    </button>
                  </div>

                  {productForm.variants.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500">
                      No variants configured. This product will use its base SKU and price.
                    </div>
                  ) : (
                    productForm.variants.map((v, vIdx) => (
                      <div key={vIdx} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-800">Variant #{vIdx + 1}</span>
                          <div className="flex items-center gap-3">
                            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                              <input
                                type="radio"
                                name="defaultVariant"
                                checked={v.isDefault}
                                onChange={() =>
                                  setProductForm({
                                    ...productForm,
                                    variants: productForm.variants.map((item, idx) => ({
                                      ...item,
                                      isDefault: idx === vIdx,
                                    })),
                                  })
                                }
                              />
                              Default
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                setProductForm({
                                  ...productForm,
                                  variants: productForm.variants.filter((_, idx) => idx !== vIdx),
                                })
                              }
                              className="text-xs font-semibold text-[#FF4208] hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-4">
                          <input
                            type="text"
                            placeholder="Variant SKU (e.g. 3500S)"
                            value={v.sku}
                            onChange={(e) => {
                              const next = [...productForm.variants];
                              next[vIdx] = { ...v, sku: e.target.value };
                              setProductForm({ ...productForm, variants: next });
                            }}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <input
                            type="text"
                            placeholder="Display Label (optional)"
                            value={v.variantName}
                            onChange={(e) => {
                              const next = [...productForm.variants];
                              next[vIdx] = { ...v, variantName: e.target.value };
                              setProductForm({ ...productForm, variants: next });
                            }}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <input
                            type="number"
                            step="0.01"
                            placeholder="Price (INR)"
                            value={v.unitPrice}
                            onChange={(e) => {
                              const next = [...productForm.variants];
                              next[vIdx] = { ...v, unitPrice: e.target.value };
                              setProductForm({ ...productForm, variants: next });
                            }}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <select
                            value={v.availabilityStatus}
                            onChange={(e) => {
                              const next = [...productForm.variants];
                              next[vIdx] = {
                                ...v,
                                availabilityStatus: e.target.value as VariantDraft['availabilityStatus'],
                              };
                              setProductForm({ ...productForm, variants: next });
                            }}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                          >
                            <option value="in_stock">In Stock</option>
                            <option value="made_to_order">Made to Order</option>
                            <option value="enquire">Enquire</option>
                            <option value="out_of_stock">Out of Stock</option>
                          </select>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                              Attributes (e.g. NORMAL TANK = SS 304)
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const next = [...productForm.variants];
                                next[vIdx] = { ...v, attrRows: [...v.attrRows, { key: '', value: '' }] };
                                setProductForm({ ...productForm, variants: next });
                              }}
                              className="text-[11px] font-semibold text-[#0369A1] hover:underline"
                            >
                              + Add Attribute
                            </button>
                          </div>
                          {v.attrRows.map((ar, aIdx) => (
                            <div key={aIdx} className="flex gap-2">
                              <input
                                type="text"
                                placeholder="Attribute Name"
                                value={ar.key}
                                onChange={(e) => {
                                  const next = [...productForm.variants];
                                  const attrs = [...v.attrRows];
                                  attrs[aIdx] = { ...ar, key: e.target.value };
                                  next[vIdx] = { ...v, attrRows: attrs };
                                  setProductForm({ ...productForm, variants: next });
                                }}
                                className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                              />
                              <input
                                type="text"
                                placeholder="Value"
                                value={ar.value}
                                onChange={(e) => {
                                  const next = [...productForm.variants];
                                  const attrs = [...v.attrRows];
                                  attrs[aIdx] = { ...ar, value: e.target.value };
                                  next[vIdx] = { ...v, attrRows: attrs };
                                  setProductForm({ ...productForm, variants: next });
                                }}
                                className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const next = [...productForm.variants];
                                  next[vIdx] = {
                                    ...v,
                                    attrRows: v.attrRows.filter((_, idx) => idx !== aIdx),
                                  };
                                  setProductForm({ ...productForm, variants: next });
                                }}
                                className="px-2 text-xs text-slate-400 hover:text-[#FF4208]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {editorSection === 'images' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-600">Manage product gallery images.</p>
                    <button
                      type="button"
                      onClick={() =>
                        setProductForm({
                          ...productForm,
                          images: [...productForm.images, { url: '', alt: '', isPrimary: false }],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0369A1] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Image
                    </button>
                  </div>
                  {productForm.images.map((img, idx) => (
                    <div key={idx} className="grid items-center gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-12">
                      <input
                        type="text"
                        placeholder="Image URL (/images/products/...)"
                        value={img.url}
                        onChange={(e) => {
                          const next = [...productForm.images];
                          next[idx] = { ...img, url: e.target.value };
                          setProductForm({ ...productForm, images: next });
                        }}
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs sm:col-span-5"
                      />
                      <input
                        type="text"
                        placeholder="Descriptive Alt Text (SEO/EEO)"
                        value={img.alt}
                        onChange={(e) => {
                          const next = [...productForm.images];
                          next[idx] = { ...img, alt: e.target.value };
                          setProductForm({ ...productForm, images: next });
                        }}
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs sm:col-span-4"
                      />
                      <label className="flex items-center gap-1 text-xs font-semibold sm:col-span-2">
                        <input
                          type="radio"
                          name="primaryImg"
                          checked={img.isPrimary}
                          onChange={() =>
                            setProductForm({
                              ...productForm,
                              images: productForm.images.map((item, i) => ({
                                ...item,
                                isPrimary: i === idx,
                              })),
                            })
                          }
                        />
                        Primary
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setProductForm({
                            ...productForm,
                            images: productForm.images.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-slate-400 hover:text-[#FF4208] sm:col-span-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {editorSection === 'specs' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-600">Structured specifications power product tables, SEO schema, and AEO answers.</p>
                    <button
                      type="button"
                      onClick={() =>
                        setProductForm({
                          ...productForm,
                          specifications: [...productForm.specifications, { group: 'General', key: '', value: '' }],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0369A1] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Specification
                    </button>
                  </div>
                  {productForm.specifications.map((sp, idx) => (
                    <div key={idx} className="grid items-center gap-2 sm:grid-cols-12">
                      <input
                        type="text"
                        placeholder="Group"
                        value={sp.group}
                        onChange={(e) => {
                          const next = [...productForm.specifications];
                          next[idx] = { ...sp, group: e.target.value };
                          setProductForm({ ...productForm, specifications: next });
                        }}
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs sm:col-span-3"
                      />
                      <input
                        type="text"
                        placeholder="Key (e.g. PURIFICATION CAPACITY)"
                        value={sp.key}
                        onChange={(e) => {
                          const next = [...productForm.specifications];
                          next[idx] = { ...sp, key: e.target.value };
                          setProductForm({ ...productForm, specifications: next });
                        }}
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs sm:col-span-4"
                      />
                      <input
                        type="text"
                        placeholder="Value (e.g. 12 LPH)"
                        value={sp.value}
                        onChange={(e) => {
                          const next = [...productForm.specifications];
                          next[idx] = { ...sp, value: e.target.value };
                          setProductForm({ ...productForm, specifications: next });
                        }}
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs sm:col-span-4"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setProductForm({
                            ...productForm,
                            specifications: productForm.specifications.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-slate-400 hover:text-[#FF4208] sm:col-span-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {editorSection === 'seo' && (
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Custom SEO Meta Title</label>
                    <input
                      type="text"
                      value={productForm.metaTitle}
                      onChange={(e) => setProductForm({ ...productForm, metaTitle: e.target.value })}
                      placeholder="Defaults to Product Name — Category"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Custom SEO Meta Description</label>
                    <textarea
                      rows={2}
                      value={productForm.metaDescription}
                      onChange={(e) => setProductForm({ ...productForm, metaDescription: e.target.value })}
                      placeholder="Defaults to product short description"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  {/* GEO (Generative Engine Optimization) */}
                  <div className="space-y-3 rounded-xl border border-[#009B1C]/20 bg-[#F4FBF6] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-[#007B16]">
                          GEO — Generative Engine Optimization (AI Citations &amp; llms.txt)
                        </p>
                        <p className="text-[11px] text-slate-600">
                          Self-contained factual summary, service regions, and key claims cited by AI search engines.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const catName = categories.find((c) => c.id === Number(productForm.categoryId))?.name || 'Water Treatment';
                          const brandName = brands.find((b) => b.id === Number(productForm.brandId))?.name || 'Auro Water';
                          const pricePart = productForm.unitPrice.trim()
                            ? ` Priced at ₹${Number(productForm.unitPrice).toLocaleString('en-IN')}.`
                            : '';
                          const draftSummary = `${productForm.name} by ${brandName} is a ${catName} solution offered by Auro Water.${productForm.shortDescription ? ` ${productForm.shortDescription}` : ''}${pricePart}`;
                          setProductForm({
                            ...productForm,
                            geoSummary: draftSummary.trim(),
                            geoRegions: productForm.geoRegions || 'Pan-India',
                          });
                        }}
                        className="rounded-lg border border-[#009B1C]/30 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#007B16] hover:bg-[#ECFDF0]"
                      >
                        Auto-fill from Product
                      </button>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        GEO AI-Citable Summary
                      </label>
                      <textarea
                        rows={2}
                        value={productForm.geoSummary}
                        onChange={(e) => setProductForm({ ...productForm, geoSummary: e.target.value })}
                        placeholder="Concise 2-sentence factual overview with brand, category, capacity, and application for LLM extraction."
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        GEO Target Regions / Serviceability
                      </label>
                      <input
                        type="text"
                        value={productForm.geoRegions}
                        onChange={(e) => setProductForm({ ...productForm, geoRegions: e.target.value })}
                        placeholder="e.g. Pan-India, Residential & Commercial Facilities"
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                      />
                    </div>

                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700">
                          GEO Key Factual Claims (Schema PropertyValue &amp; llms-full.txt)
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setProductForm({
                              ...productForm,
                              geoKeyFacts: [...productForm.geoKeyFacts, ''],
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-[#009B1C] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#007B16]"
                        >
                          <Plus className="h-3 w-3" /> Add Fact
                        </button>
                      </div>
                      {productForm.geoKeyFacts.map((fact, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={fact}
                            placeholder="Factual specification or service claim (e.g. 500 LPH stainless steel skid)"
                            onChange={(e) => {
                              const next = [...productForm.geoKeyFacts];
                              next[idx] = e.target.value;
                              setProductForm({ ...productForm, geoKeyFacts: next });
                            }}
                            className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setProductForm({
                                ...productForm,
                                geoKeyFacts: productForm.geoKeyFacts.filter((_, i) => i !== idx),
                              })
                            }
                            className="text-slate-400 hover:text-[#FF4208]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-slate-200 pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">Custom Product AEO FAQs (JSON-LD FAQPage)</span>
                      <button
                        type="button"
                        onClick={() =>
                          setProductForm({
                            ...productForm,
                            faqItems: [...productForm.faqItems, { question: '', answer: '' }],
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0369A1] px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add FAQ
                      </button>
                    </div>
                    {productForm.faqItems.map((fq, idx) => (
                      <div key={idx} className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Question"
                            value={fq.question}
                            onChange={(e) => {
                              const next = [...productForm.faqItems];
                              next[idx] = { ...fq, question: e.target.value };
                              setProductForm({ ...productForm, faqItems: next });
                            }}
                            className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setProductForm({
                                ...productForm,
                                faqItems: productForm.faqItems.filter((_, i) => i !== idx),
                              })
                            }
                            className="text-slate-400 hover:text-[#FF4208]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          placeholder="Direct factual answer for users and answer engines"
                          value={fq.answer}
                          onChange={(e) => {
                            const next = [...productForm.faqItems];
                            next[idx] = { ...fq, answer: e.target.value };
                            setProductForm({ ...productForm, faqItems: next });
                          }}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editorSaving}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0369A1] px-5 py-2 text-sm font-semibold text-white hover:bg-[#075985] disabled:opacity-60"
                >
                  {editorSaving ? 'Saving...' : 'Save Product & Variants'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ORDER DETAIL MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="font-mono text-lg font-bold text-slate-950">{selectedOrder.orderNumber}</p>
                <p className="text-xs text-slate-500">
                  {selectedOrder.customerName} • {selectedOrder.mobileNumber}
                </p>
              </div>
              <button type="button" onClick={() => setSelectedOrder(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <p className="text-xs text-slate-600">
                <strong>Shipping Address:</strong> {selectedOrder.shippingAddress}, {selectedOrder.cityArea} ({selectedOrder.pincode})
              </p>
              {selectedOrder.notes && (
                <p className="text-xs text-slate-600">
                  <strong>Notes:</strong> {selectedOrder.notes}
                </p>
              )}
              {(selectedOrder.razorpayOrderId || selectedOrder.razorpayPaymentId) && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                  {selectedOrder.razorpayOrderId && (
                    <p>
                      <strong>Razorpay Order ID:</strong>{' '}
                      <span className="font-mono">{selectedOrder.razorpayOrderId}</span>
                    </p>
                  )}
                  {selectedOrder.razorpayPaymentId && (
                    <p className="mt-1">
                      <strong>Razorpay Payment ID:</strong>{' '}
                      <span className="font-mono text-[#007B16]">{selectedOrder.razorpayPaymentId}</span>
                    </p>
                  )}
                  {selectedOrder.paidAt && (
                    <p className="mt-1 text-slate-500">
                      Paid on {new Date(selectedOrder.paidAt).toLocaleString('en-IN')}
                    </p>
                  )}
                </div>
              )}
              <div className="border-t border-slate-200 pt-2">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Ordered Products ({selectedOrder.items.reduce((sum, x) => sum + x.quantity, 0)})
                </p>
                <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
                  {selectedOrder.items.map((it) => {
                    const imgSrc = it.productImageUrl || '/images/cat-domestic.webp';
                    const imgAlt = it.productImageAlt || it.productName;
                    return (
                      <li key={it.id} className="flex items-center justify-between gap-3 p-3 text-xs">
                        <div className="flex min-w-0 items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewOrderImage({
                                url: imgSrc,
                                alt: imgAlt,
                                name: it.productName,
                                slug: it.productSlug,
                                unitPrice: it.unitPrice,
                              })
                            }
                            aria-label={`View image of ${it.productName}`}
                            title="Click to view product image"
                            className="group relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-1 transition hover:border-[#0369A1]"
                          >
                            <img src={imgSrc} alt={imgAlt} className="h-full w-full object-contain" />
                            <span className="absolute inset-0 flex items-center justify-center bg-[#172338]/40 opacity-0 transition group-hover:opacity-100">
                              <ZoomIn className="h-4 w-4 text-white" aria-hidden="true" />
                            </span>
                          </button>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              {it.productSlug ? (
                                <Link
                                  to={`/products/${it.productSlug}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-semibold text-[#0369A1] hover:underline"
                                >
                                  <span className="truncate">{it.productName}</span>
                                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                                </Link>
                              ) : (
                                <p className="font-semibold text-slate-900">{it.productName}</p>
                              )}
                              {it.variantLabel && (
                                <span className="inline-block rounded bg-[#E0F2FE] px-1.5 py-0.5 text-[10px] font-semibold text-[#0369A1]">
                                  {it.variantLabel}
                                </span>
                              )}
                            </div>

                            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-slate-500">
                              <span>
                                Qty: <strong className="text-slate-800">{it.quantity}</strong>
                              </span>
                              <span>•</span>
                              <span>
                                Price:{' '}
                                <strong className="text-slate-800">
                                  {it.unitPrice != null
                                    ? `₹${it.unitPrice.toLocaleString('en-IN')}`
                                    : 'On Enquiry'}
                                </strong>
                              </span>
                              {it.sku && (
                                <>
                                  <span>•</span>
                                  <span>SKU: {it.sku}</span>
                                </>
                              )}
                            </div>

                            <div className="mt-1.5 flex flex-wrap items-center gap-3">
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewOrderImage({
                                    url: imgSrc,
                                    alt: imgAlt,
                                    name: it.productName,
                                    slug: it.productSlug,
                                    unitPrice: it.unitPrice,
                                  })
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-[#0369A1]"
                              >
                                <ZoomIn className="h-3 w-3" aria-hidden="true" />
                                View Image
                              </button>
                              {it.productSlug && (
                                <Link
                                  to={`/products/${it.productSlug}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0369A1] hover:underline"
                                >
                                  <span>Open Product</span>
                                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                </Link>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          <p className="text-sm font-bold text-[#172338]">
                            {it.lineTotal != null
                              ? `₹${it.lineTotal.toLocaleString('en-IN')}`
                              : it.unitPrice != null
                                ? `₹${(it.unitPrice * it.quantity).toLocaleString('en-IN')}`
                                : 'Confirm'}
                          </p>
                          {it.unitPrice != null && (
                            <p className="text-[11px] text-slate-400">
                              ₹{it.unitPrice.toLocaleString('en-IN')} × {it.quantity}
                            </p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <span className="rounded-md bg-white px-2 py-0.5 font-semibold uppercase text-slate-700 ring-1 ring-slate-200">
                    {selectedOrder.paymentMethod}
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5 font-semibold capitalize text-slate-700 ring-1 ring-slate-200">
                    Payment: {selectedOrder.paymentStatus.replace('_', ' ')}
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5 font-semibold capitalize text-slate-700 ring-1 ring-slate-200">
                    Order: {selectedOrder.orderStatus}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-medium text-slate-500">Order Total: </span>
                  <span className="font-display text-base font-bold text-[#172338]">
                    {(() => {
                      const computed = selectedOrder.items.reduce(
                        (sum, x) =>
                          sum + (x.lineTotal != null ? x.lineTotal : x.unitPrice != null ? x.unitPrice * x.quantity : 0),
                        0
                      );
                      const total = selectedOrder.subtotalAmount ?? (computed > 0 ? computed : null);
                      return total != null ? `₹${total.toLocaleString('en-IN')}` : 'Confirm';
                    })()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ORDER ITEM IMAGE PREVIEW LIGHTBOX */}
      {previewOrderImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewOrderImage.name}
          onClick={() => setPreviewOrderImage(null)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
          >
            <div className="mb-3 flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-[#172338]">
                  {previewOrderImage.name}
                </p>
                {previewOrderImage.unitPrice != null && (
                  <p className="mt-0.5 text-xs font-semibold text-[#0369A1]">
                    Unit Price: ₹{previewOrderImage.unitPrice.toLocaleString('en-IN')}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setPreviewOrderImage(null)}
                aria-label="Close product image preview"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Close
              </button>
            </div>
            <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-slate-50 p-4">
              <img
                src={previewOrderImage.url}
                alt={previewOrderImage.alt}
                className="max-h-full max-w-full object-contain"
              />
            </div>
            {previewOrderImage.slug && (
              <div className="mt-3 flex justify-end">
                <Link
                  to={`/products/${previewOrderImage.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#075985]"
                >
                  <span>Open Product Page</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
        </main>
      </div>
    </div>
  );
}

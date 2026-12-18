export interface CategorySummary {
  id: number;
  name: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  imageUrl: string | null;
  imageAlt: string;
  displayOrder: number;
  isSample: boolean;
  productCount: number;
}

export interface BrandSummary {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  logoAlt: string;
  isSample: boolean;
  productCount: number;
}

export interface ProductCardItem {
  id: number;
  name: string;
  slug: string;
  sku: string | null;
  modelNumber: string | null;
  shortDescription: string | null;
  unitPrice?: number | null;
  variantCount?: number;
  minVariantPrice?: number | null;
  useCases?: string[];
  specificationsSummary?: string;
  availabilityStatus: string;
  isFeatured: boolean;
  isSample: boolean;
  category: {
    id: number;
    name: string;
    slug: string;
  };
  brand: {
    id: number;
    name: string;
    slug: string;
  };
  primaryImage: {
    url: string;
    alt: string;
  } | null;
}

export interface ProductVariantOption {
  id?: number;
  sku: string;
  variantName?: string;
  price: number;
  unitPrice?: number | null;
  attributes: Record<string, string>;
  availabilityStatus?: string;
  stockQuantity?: number | null;
  isDefault?: boolean;
}

export interface ProductFaqItem {
  question: string;
  answer: string;
}

export interface ProductDetail extends ProductCardItem {
  description: string | null;
  useCases: string[];
  warrantyDetails: string | null;
  serviceDetails: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  faqItems?: ProductFaqItem[];
  geoSummary?: string | null;
  geoRegions?: string | null;
  geoKeyFacts?: string[];
  updatedAt?: string;
  variants?: ProductVariantOption[];
  images: Array<{
    id: number;
    url: string;
    alt: string;
    isPrimary: boolean;
  }>;
  specifications: Array<{
    id: number;
    group: string;
    key: string;
    value: string;
  }>;
  relatedProducts: ProductCardItem[];
}

export interface PaginatedProductsResponse {
  items: ProductCardItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
  filters: {
    q: string | null;
    category: string | null;
    brand: string | null;
    sort: string;
  };
  dataSource?: 'api' | 'sample_csv_fallback';
}

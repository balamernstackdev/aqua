import rawRows from '@/data/sampleCatalogue.json';
import type { BrandSummary, CategorySummary, ProductDetail, ProductVariantOption } from './types';

interface RawCsvRow {
  name: string;
  slug: string;
  sku: string;
  model_number: string;
  category_slug: string;
  category_name: string;
  brand_slug: string;
  brand_name: string;
  short_description: string;
  description: string;
  use_cases: string;
  availability_status: string;
  warranty_details: string;
  service_details: string;
  image_url: string;
  image_alt: string;
  unit_price?: string;
  specifications: string;
  variants?: ProductVariantOption[];
  is_featured: string;
  is_sample: string;
}

const CATEGORY_COPY: Record<string, { short: string; full: string; image: string; order: number }> = {
  'domestic-ro-systems': {
    short: 'Wall-mounted, under-sink, and high-output residential reverse osmosis units.',
    full: 'Browse domestic RO systems ranging from compact 12 LPH kitchen models to 80 LPH light-commercial drinking water units.',
    image: '/images/cat-domestic.webp',
    order: 1,
  },
  'domestic-water-purifiers': {
    short: 'Electric UV/UF purifiers and non-electric gravity purifiers for homes.',
    full: 'Explore electric UV, UF, and non-electric gravity water purifiers suited for low-TDS municipal water and countertop installations.',
    image: '/images/cat-domestic.webp',
    order: 2,
  },
  'domestic-spares-filters': {
    short: 'Spun cartridges, inline filters, RO membranes, pumps, SMPS, and housings.',
    full: 'Replacement domestic filtration consumables and electrical spares including 10-inch sediment cartridges, carbon blocks, membranes, booster pumps, solenoid valves, and pre-filter housings.',
    image: '/images/cat-spares.webp',
    order: 3,
  },
  'commercial-industrial-ro': {
    short: 'Skid-mounted RO water plants from 100 LPH to 8000 LPH for institutions and industry.',
    full: 'Commercial and industrial reverse osmosis water treatment plants engineered for offices, schools, hotels, hospitals, and manufacturing facilities.',
    image: '/images/cat-industrial.webp',
    order: 4,
  },
  'industrial-spares-membranes': {
    short: '4040/8040 membranes, FRP vessels, high-pressure pumps, dosing kits, and panels.',
    full: 'Industrial RO plant components including 4040 and 8040 membrane elements, FRP housings, vertical multistage pumps, dosing pumps, control panels, and flow instrumentation.',
    image: '/images/cat-industrial-spares.jpg',
    order: 5,
  },
  'water-dispensers': {
    short: 'Floor-standing, tabletop, bottleless dispensers, and stainless-steel water coolers.',
    full: 'Hot, normal, and cold drinking water dispensers alongside stainless-steel commercial storage coolers for workplaces, schools, and clinics.',
    image: '/images/cat-dispensers.webp',
    order: 6,
  },
  'water-softeners-treatment': {
    short: 'Whole-house softeners, iron removal filters, sand/carbon vessels, and DM plants.',
    full: 'Water treatment vessels and softening systems designed for hard borewell water, iron reduction, turbidity pre-treatment, and industrial demineralization.',
    image: '/images/cat-industrial.webp',
    order: 7,
  },
  'ultrafiltration-systems': {
    short: 'Domestic, whole-house, commercial, and industrial hollow-fiber UF skids.',
    full: 'Ultrafiltration (UF) systems for point-of-use kitchens, whole-house sediment and microbial barrier filtration, and industrial RO pre-treatment.',
    image: '/images/cat-industrial.webp',
    order: 8,
  },
};

export const BRAND_LOGOS: Record<string, string> = {
  misty: '/images/brands/misty.webp',
  chrome: '/images/brands/chrome.webp',
  merlin: '/images/brands/merlin.webp',
  wave: '/images/brands/wave.webp',
};

function buildCatalogue() {
  const rows = rawRows as RawCsvRow[];
  const catMap = new Map<string, CategorySummary>();
  const brandMap = new Map<string, BrandSummary>();
  const products: ProductDetail[] = [];

  let catId = 1;
  let brandId = 1;
  let prodId = 1;

  for (const r of rows) {
    if (!catMap.has(r.category_slug)) {
      const meta = CATEGORY_COPY[r.category_slug];
      catMap.set(r.category_slug, {
        id: catId++,
        name: r.category_name,
        slug: r.category_slug,
        shortDescription: meta?.short || `Browse ${r.category_name} in the Auro Water catalogue.`,
        description: meta?.full || `Explore ${r.category_name} listed for enquiry at Auro Water.`,
        imageUrl: meta?.image || '/images/cat-domestic.webp',
        imageAlt: r.category_name,
        displayOrder: meta?.order || 99,
        isSample: r.is_sample === 'true',
        productCount: 0,
      });
    }
    const cat = catMap.get(r.category_slug)!;
    cat.productCount += 1;

    if (!brandMap.has(r.brand_slug)) {
      const brandIsSample = r.is_sample === 'true';
      brandMap.set(r.brand_slug, {
        id: brandId++,
        name: r.brand_name,
        slug: r.brand_slug,
        description: brandIsSample
          ? `Sample catalogue brand placeholder (${r.brand_name}). Replace with verified brand details when importing real inventory.`
          : `Browse ${r.brand_name} water purification systems and spares available at Auro Water.`,
        logoUrl: BRAND_LOGOS[r.brand_slug] || null,
        logoAlt: r.brand_name,
        isSample: brandIsSample,
        productCount: 0,
      });
    }
    const brand = brandMap.get(r.brand_slug)!;
    brand.productCount += 1;

    const specs = (r.specifications || '')
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s, idx) => {
        const eqIdx = s.indexOf('=');
        const left = eqIdx >= 0 ? s.slice(0, eqIdx) : s;
        const value = eqIdx >= 0 ? s.slice(eqIdx + 1).trim() : '';
        const colonIdx = left.indexOf(':');
        const group = colonIdx >= 0 ? left.slice(0, colonIdx).trim() : 'General';
        const key = colonIdx >= 0 ? left.slice(colonIdx + 1).trim() : left.trim();
        return { id: idx + 1, group, key, value };
      })
      .filter((s) => s.key && s.value);

    const imageUrls = (r.image_url || '/images/cat-domestic.webp')
      .split('|')
      .map((u) => u.trim())
      .filter(Boolean);
    const primaryUrl = imageUrls[0] || '/images/cat-domestic.webp';
    const imageAlt = r.image_alt || r.name;
    const parsedPrice = r.unit_price && !Number.isNaN(Number(r.unit_price)) ? Number(r.unit_price) : null;

    products.push({
      id: prodId++,
      name: r.name,
      slug: r.slug,
      sku: r.sku || null,
      modelNumber: r.model_number || null,
      shortDescription: r.short_description || null,
      unitPrice: parsedPrice,
      description: r.description || null,
      useCases: (r.use_cases || '')
        .split('|')
        .map((u) => u.trim())
        .filter(Boolean),
      availabilityStatus: r.availability_status || 'enquire',
      warrantyDetails: r.warranty_details || null,
      serviceDetails: r.service_details || null,
      isFeatured: r.is_featured === 'true',
      isSample: r.is_sample === 'true',
      category: { id: cat.id, name: cat.name, slug: cat.slug },
      brand: { id: brand.id, name: brand.name, slug: brand.slug },
      primaryImage: { url: primaryUrl, alt: imageAlt },
      images: imageUrls.map((url, idx) => ({
        id: idx + 1,
        url,
        alt: idx === 0 ? imageAlt : `${r.name} — view ${idx + 1}`,
        isPrimary: idx === 0,
      })),
      specifications: specs,
      variants: r.variants,
      relatedProducts: [],
    });
  }

  return {
    categories: Array.from(catMap.values()).sort((a, b) => a.displayOrder - b.displayOrder),
    brands: Array.from(brandMap.values()).sort((a, b) => a.name.localeCompare(b.name)),
    products,
  };
}

export const catalogueStore = buildCatalogue();

export function getProductBySlugLocal(slug: string): ProductDetail | null {
  const found = catalogueStore.products.find((p) => p.slug === slug);
  if (!found) return null;
  const related = catalogueStore.products
    .filter((p) => p.category.slug === found.category.slug && p.slug !== found.slug)
    .slice(0, 4);
  return { ...found, relatedProducts: related };
}

export function getCategoryBySlugLocal(slug: string) {
  const cat = catalogueStore.categories.find((c) => c.slug === slug);
  if (!cat) return null;
  return {
    ...cat,
    products: catalogueStore.products.filter((p) => p.category.slug === slug),
  };
}

export function getBrandBySlugLocal(slug: string) {
  const brand = catalogueStore.brands.find((b) => b.slug === slug);
  if (!brand) return null;
  return {
    ...brand,
    products: catalogueStore.products.filter((p) => p.brand.slug === slug),
  };
}

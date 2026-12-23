export type HeroFeatureIconKey =
  | 'shield'
  | 'layers'
  | 'gauge'
  | 'building'
  | 'droplets'
  | 'wrench'
  | 'zap'
  | 'check';

export interface HeroFeatureItem {
  label: string;
  icon: HeroFeatureIconKey;
}

export interface HeroProductSlot {
  src: string;
  alt: string;
  /** CSS left/width/height percentages relative to the 4-product marble stage */
  left: string;
  bottom: string;
  widthPct: number;
  maxHeightPct: number;
  zIndex: number;
  depthFactor: number;
  delayMs: number;
  reflectionOpacity: number;
}

export interface HeroThemeConfig {
  bgGradient: string;
  waveAccent: string;
  dropletStroke: string;
  showWindowGlow?: boolean;
  leafOpacity: number;
}

export interface HeroBannerSlide {
  id: string;
  tagline?: string;
  headlineTop: string;
  headlineAccent: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  primaryCtaLabel: string;
  primaryCtaTo: string;
  secondaryCtaLabel: string;
  secondaryCtaTo: string;
  features?: HeroFeatureItem[];
  products?: HeroProductSlot[];
  mobileProducts?: HeroProductSlot[];
  theme?: HeroThemeConfig;
  isActive?: boolean;
  displayOrder?: number;
}

export const HERO_BANNERS_CACHE_KEY = 'auro_water_hero_banners_v3';

export const THEME_BY_ID: Record<string, HeroThemeConfig> = {
  'better-water': {
    bgGradient:
      'linear-gradient(112deg, #073866 0%, #0A5B9B 42%, #1989CE 72%, #68C8FA 100%)',
    waveAccent: '#48E5FF',
    dropletStroke: '#7CEAFF',
    showWindowGlow: true,
    leafOpacity: 0.9,
  },
  'commercial-ro': {
    bgGradient:
      'linear-gradient(112deg, #042342 0%, #06457A 44%, #0B6DB8 74%, #2CA5EB 100%)',
    waveAccent: '#00D9FF',
    dropletStroke: '#57E0FF',
    showWindowGlow: false,
    leafOpacity: 0.55,
  },
  'water-dispensers': {
    bgGradient:
      'linear-gradient(112deg, #052B50 0%, #075C9E 42%, #1684CC 70%, #52C4FA 100%)',
    waveAccent: '#00D9FF',
    dropletStroke: '#8EEBFF',
    showWindowGlow: true,
    leafOpacity: 1,
  },
};

export const TAGLINE_BY_ID: Record<string, string> = {
  'better-water': 'PROFESSIONAL WATER SOLUTIONS',
  'commercial-ro': 'INDUSTRIAL WATER ENGINEERING',
  'water-dispensers': 'PROFESSIONAL WATER SOLUTIONS',
};

export const FEATURES_BY_ID: Record<string, HeroFeatureItem[]> = {
  'better-water': [
    { label: 'Multi-Stage RO Filtration', icon: 'droplets' },
    { label: 'Hygienic Design', icon: 'shield' },
    { label: 'Reliable Performance', icon: 'gauge' },
    { label: 'Homes & Offices', icon: 'building' },
  ],
  'commercial-ro': [
    { label: '100–8000 LPH Capacity', icon: 'gauge' },
    { label: 'Skid-Mounted Systems', icon: 'layers' },
    { label: 'High Performance', icon: 'zap' },
    { label: 'Industrial Applications', icon: 'building' },
  ],
  'water-dispensers': [
    { label: 'Hygienic Design', icon: 'shield' },
    { label: 'Stainless Steel Construction', icon: 'layers' },
    { label: 'High Performance', icon: 'gauge' },
    { label: 'Ideal for Offices & Schools', icon: 'building' },
  ],
};

export const PRODUCTS_BY_ID: Record<string, HeroProductSlot[]> = {
  'better-water': [
    {
      src: '/images/hero/domestic-1.webp',
      alt: 'Black RO Water Purifier',
      left: '3%',
      bottom: '22%',
      widthPct: 22.5,
      maxHeightPct: 58,
      zIndex: 12,
      depthFactor: 0.7,
      delayMs: 120,
      reflectionOpacity: 0.22,
    },
    {
      src: '/images/hero/domestic-2.webp',
      alt: 'White and Copper RO Water Purifier',
      left: '25.5%',
      bottom: '19%',
      widthPct: 26,
      maxHeightPct: 70,
      zIndex: 20,
      depthFactor: 1.15,
      delayMs: 40,
      reflectionOpacity: 0.28,
    },
    {
      src: '/images/hero/domestic-3.webp',
      alt: 'White and Blue Domestic RO Purifier',
      left: '51.5%',
      bottom: '22%',
      widthPct: 23,
      maxHeightPct: 60,
      zIndex: 14,
      depthFactor: 0.85,
      delayMs: 170,
      reflectionOpacity: 0.24,
    },
    {
      src: '/images/hero/domestic-4.webp',
      alt: 'Transparent Tank RO Water Purifier',
      left: '74%',
      bottom: '24%',
      widthPct: 21,
      maxHeightPct: 53,
      zIndex: 10,
      depthFactor: 0.55,
      delayMs: 220,
      reflectionOpacity: 0.2,
    },
  ],
  'commercial-ro': [
    {
      src: '/images/hero/commercial-1.webp',
      alt: 'Compact Commercial RO Plant',
      left: '5%',
      bottom: '22%',
      widthPct: 20,
      maxHeightPct: 54,
      zIndex: 12,
      depthFactor: 0.65,
      delayMs: 120,
      reflectionOpacity: 0.2,
    },
    {
      src: '/images/hero/commercial-2.webp',
      alt: 'Stainless Steel Skid-Mounted RO Plant',
      left: '23%',
      bottom: '19%',
      widthPct: 33,
      maxHeightPct: 68,
      zIndex: 20,
      depthFactor: 1.15,
      delayMs: 40,
      reflectionOpacity: 0.26,
    },
    {
      src: '/images/hero/commercial-4.webp',
      alt: 'Industrial Blue Cabinet RO System',
      left: '53%',
      bottom: '22%',
      widthPct: 26,
      maxHeightPct: 56,
      zIndex: 15,
      depthFactor: 0.8,
      delayMs: 170,
      reflectionOpacity: 0.22,
    },
    {
      src: '/images/hero/commercial-3.webp',
      alt: 'Compact Skid RO Unit',
      left: '72%',
      bottom: '20.5%',
      widthPct: 20,
      maxHeightPct: 36,
      zIndex: 18,
      depthFactor: 0.95,
      delayMs: 230,
      reflectionOpacity: 0.22,
    },
  ],
  'water-dispensers': [
    {
      src: '/images/hero/dispenser-1.webp',
      alt: 'Curved Single-Tap Stainless Steel Water Dispenser',
      left: '9%',
      bottom: '20%',
      widthPct: 19.5,
      maxHeightPct: 66,
      zIndex: 13,
      depthFactor: 0.72,
      delayMs: 120,
      reflectionOpacity: 0.25,
    },
    {
      src: '/images/hero/dispenser-3.webp',
      alt: 'Curved Dual-Tap Stainless Steel Water Dispenser',
      left: '29%',
      bottom: '17.5%',
      widthPct: 23,
      maxHeightPct: 80,
      zIndex: 20,
      depthFactor: 1.18,
      delayMs: 40,
      reflectionOpacity: 0.3,
    },
    {
      src: '/images/hero/dispenser-4.webp',
      alt: 'Slim Dual-Tap Stainless Steel Water Cooler',
      left: '54%',
      bottom: '20%',
      widthPct: 19.5,
      maxHeightPct: 64,
      zIndex: 14,
      depthFactor: 0.85,
      delayMs: 170,
      reflectionOpacity: 0.24,
    },
    {
      src: '/images/hero/dispenser-2.webp',
      alt: 'Compact Single-Tap Stainless Steel Water Cooler',
      left: '75%',
      bottom: '22%',
      widthPct: 16.5,
      maxHeightPct: 52,
      zIndex: 10,
      depthFactor: 0.58,
      delayMs: 230,
      reflectionOpacity: 0.2,
    },
  ],
};

export const MOBILE_PRODUCTS_BY_ID: Record<string, HeroProductSlot[]> = {
  'better-water': [
    {
      src: '/images/hero/domestic-1.webp',
      alt: 'Black RO Water Purifier',
      left: '1%',
      bottom: '14%',
      widthPct: 26,
      maxHeightPct: 76,
      zIndex: 12,
      depthFactor: 0.7,
      delayMs: 100,
      reflectionOpacity: 0.2,
    },
    {
      src: '/images/hero/domestic-2.webp',
      alt: 'White and Copper RO Water Purifier',
      left: '23%',
      bottom: '11%',
      widthPct: 31,
      maxHeightPct: 86,
      zIndex: 20,
      depthFactor: 1.15,
      delayMs: 30,
      reflectionOpacity: 0.24,
    },
    {
      src: '/images/hero/domestic-3.webp',
      alt: 'White and Blue Domestic RO Purifier',
      left: '51%',
      bottom: '13%',
      widthPct: 27,
      maxHeightPct: 78,
      zIndex: 14,
      depthFactor: 0.85,
      delayMs: 140,
      reflectionOpacity: 0.22,
    },
    {
      src: '/images/hero/domestic-4.webp',
      alt: 'Transparent Tank RO Water Purifier',
      left: '74%',
      bottom: '15%',
      widthPct: 25,
      maxHeightPct: 70,
      zIndex: 10,
      depthFactor: 0.55,
      delayMs: 180,
      reflectionOpacity: 0.18,
    },
  ],
  'commercial-ro': [
    {
      src: '/images/hero/commercial-1.webp',
      alt: 'Compact Commercial RO Plant',
      left: '2%',
      bottom: '14%',
      widthPct: 25,
      maxHeightPct: 74,
      zIndex: 12,
      depthFactor: 0.65,
      delayMs: 100,
      reflectionOpacity: 0.18,
    },
    {
      src: '/images/hero/commercial-2.webp',
      alt: 'Stainless Steel Skid-Mounted RO Plant',
      left: '21%',
      bottom: '11%',
      widthPct: 45,
      maxHeightPct: 86,
      zIndex: 20,
      depthFactor: 1.15,
      delayMs: 30,
      reflectionOpacity: 0.24,
    },
    {
      src: '/images/hero/commercial-4.webp',
      alt: 'Industrial Blue Cabinet RO System',
      left: '57%',
      bottom: '14%',
      widthPct: 33,
      maxHeightPct: 72,
      zIndex: 15,
      depthFactor: 0.8,
      delayMs: 140,
      reflectionOpacity: 0.2,
    },
    {
      src: '/images/hero/commercial-3.webp',
      alt: 'Compact Skid RO Unit',
      left: '72%',
      bottom: '11.5%',
      widthPct: 26,
      maxHeightPct: 48,
      zIndex: 18,
      depthFactor: 0.95,
      delayMs: 180,
      reflectionOpacity: 0.2,
    },
  ],
  'water-dispensers': [
    {
      src: '/images/hero/dispenser-1.webp',
      alt: 'Curved Single-Tap Stainless Steel Water Dispenser',
      left: '5%',
      bottom: '13%',
      widthPct: 23,
      maxHeightPct: 78,
      zIndex: 13,
      depthFactor: 0.72,
      delayMs: 100,
      reflectionOpacity: 0.22,
    },
    {
      src: '/images/hero/dispenser-3.webp',
      alt: 'Curved Dual-Tap Stainless Steel Water Dispenser',
      left: '27%',
      bottom: '11%',
      widthPct: 27,
      maxHeightPct: 88,
      zIndex: 20,
      depthFactor: 1.18,
      delayMs: 30,
      reflectionOpacity: 0.26,
    },
    {
      src: '/images/hero/dispenser-4.webp',
      alt: 'Slim Dual-Tap Stainless Steel Water Cooler',
      left: '53%',
      bottom: '13%',
      widthPct: 23,
      maxHeightPct: 76,
      zIndex: 14,
      depthFactor: 0.85,
      delayMs: 140,
      reflectionOpacity: 0.22,
    },
    {
      src: '/images/hero/dispenser-2.webp',
      alt: 'Compact Single-Tap Stainless Steel Water Cooler',
      left: '75%',
      bottom: '15%',
      widthPct: 20,
      maxHeightPct: 66,
      zIndex: 10,
      depthFactor: 0.58,
      delayMs: 180,
      reflectionOpacity: 0.18,
    },
  ],
};

export const CTA_LABEL_OVERRIDE: Record<string, string> = {
  'better-water': 'Explore Domestic RO',
  'commercial-ro': 'Explore Industrial RO',
  'water-dispensers': 'Explore Dispensers',
};

export const DEFAULT_SLIDES: HeroBannerSlide[] = [
  {
    id: 'better-water',
    tagline: TAGLINE_BY_ID['better-water'],
    headlineTop: 'Better Water,',
    headlineAccent: 'Made Simple',
    description:
      'Reliable, high-performance water purifiers for homes, businesses and industry.',
    imageUrl: '/images/hero-banner-1.webp',
    imageAlt: 'Domestic RO water purifiers displayed on a glowing circular marble platform',
    primaryCtaLabel: 'Explore Domestic RO',
    primaryCtaTo: '/categories/domestic-ro-systems',
    secondaryCtaLabel: 'Get Product Guidance',
    secondaryCtaTo: '/enquiry',
    features: FEATURES_BY_ID['better-water'],
    products: PRODUCTS_BY_ID['better-water'],
    mobileProducts: MOBILE_PRODUCTS_BY_ID['better-water'],
    theme: THEME_BY_ID['better-water'],
  },
  {
    id: 'commercial-ro',
    tagline: TAGLINE_BY_ID['commercial-ro'],
    headlineTop: 'Commercial RO,',
    headlineAccent: 'Built to Scale',
    description:
      'High-capacity 100–8000 LPH RO plants, pre-treatment vessels and industrial membranes.',
    imageUrl: '/images/hero-banner-2.webp',
    imageAlt: 'Commercial and industrial RO plants displayed on a glowing circular marble platform',
    primaryCtaLabel: 'Explore Industrial RO',
    primaryCtaTo: '/categories/commercial-industrial-ro',
    secondaryCtaLabel: 'Get Product Guidance',
    secondaryCtaTo: '/enquiry',
    features: FEATURES_BY_ID['commercial-ro'],
    products: PRODUCTS_BY_ID['commercial-ro'],
    mobileProducts: MOBILE_PRODUCTS_BY_ID['commercial-ro'],
    theme: THEME_BY_ID['commercial-ro'],
  },
  {
    id: 'water-dispensers',
    tagline: TAGLINE_BY_ID['water-dispensers'],
    headlineTop: 'Drinking Water,',
    headlineAccent: 'On Demand',
    description:
      'Stainless steel water dispensers and coolers for offices, schools, clinics and campuses.',
    imageUrl: '/images/hero-banner-6.webp',
    imageAlt:
      'Four stainless steel water dispensers arranged on a circular marble platform with cyan LED ring',
    primaryCtaLabel: 'Explore Dispensers',
    primaryCtaTo: '/categories/water-dispensers',
    secondaryCtaLabel: 'Get Product Guidance',
    secondaryCtaTo: '/enquiry',
    features: FEATURES_BY_ID['water-dispensers'],
    products: PRODUCTS_BY_ID['water-dispensers'],
    mobileProducts: MOBILE_PRODUCTS_BY_ID['water-dispensers'],
    theme: THEME_BY_ID['water-dispensers'],
  },
];

export function enrichSlide(raw: HeroBannerSlide): HeroBannerSlide {
  return {
    ...raw,
    tagline: raw.tagline || TAGLINE_BY_ID[raw.id] || 'PROFESSIONAL WATER SOLUTIONS',
    primaryCtaLabel: CTA_LABEL_OVERRIDE[raw.id] || raw.primaryCtaLabel,
    features:
      raw.features && raw.features.length > 0
        ? raw.features
        : FEATURES_BY_ID[raw.id] || FEATURES_BY_ID['water-dispensers'],
    products:
      raw.products && raw.products.length > 0
        ? raw.products
        : PRODUCTS_BY_ID[raw.id] || PRODUCTS_BY_ID['water-dispensers'],
    mobileProducts:
      raw.mobileProducts && raw.mobileProducts.length > 0
        ? raw.mobileProducts
        : MOBILE_PRODUCTS_BY_ID[raw.id] || MOBILE_PRODUCTS_BY_ID['water-dispensers'],
    theme: raw.theme || THEME_BY_ID[raw.id] || THEME_BY_ID['water-dispensers'],
  };
}

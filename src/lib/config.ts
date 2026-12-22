export const siteConfig = {
  name: 'Auro Water',
  companyName: (import.meta.env.VITE_COMPANY_NAME || 'Ultra Groups').trim(),
  siteUrl: (import.meta.env.VITE_SITE_URL || 'http://localhost:5172').replace(/\/+$/, ''),
  contactPhone: (import.meta.env.VITE_CONTACT_PHONE || '+91 94448 47920').trim(),
  contactPhones: String(
    import.meta.env.VITE_CONTACT_PHONES || '+91 94448 47920, +91 98945 67920, +91 93636 47920'
  )
    .split(',')
    .map((p: string) => p.trim())
    .filter(Boolean) as string[],
  contactEmail: (import.meta.env.VITE_CONTACT_EMAIL || 'oporinfo@gmail.com').trim(),
  whatsappNumber: (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/[^\d]/g, ''),
  businessAddressLine1: (
    import.meta.env.VITE_BUSINESS_ADDRESS_LINE1 || '3/770, Rasi Complex, Alagar Kovil Main Road'
  ).trim(),
  businessAddressLine2: (
    import.meta.env.VITE_BUSINESS_ADDRESS_LINE2 || 'Surveyor Colony, Madurai - 625007, Tamil Nadu, India'
  ).trim(),
  businessAddress: (
    import.meta.env.VITE_BUSINESS_ADDRESS ||
    '3/770, Rasi Complex, Alagar Kovil Main Road, Surveyor Colony, Madurai - 625007, Tamil Nadu, India'
  ).trim(),
  businessAddressShort: (
    import.meta.env.VITE_BUSINESS_ADDRESS_SHORT || 'Surveyor Colony, Madurai - 625007, Tamil Nadu, India'
  ).trim(),
  businessHours: (import.meta.env.VITE_BUSINESS_HOURS || '').trim(),
};

export function getWhatsAppHref(message?: string): string | null {
  if (!siteConfig.whatsappNumber) return null;
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${siteConfig.whatsappNumber}${text}`;
}

export function getAvailabilityLabel(status: string): {
  label: string;
  tone: 'green' | 'blue' | 'amber' | 'grey';
} {
  switch (status) {
    case 'in_stock':
      return { label: 'Available', tone: 'green' };
    case 'made_to_order':
      return { label: 'Made to Order', tone: 'blue' };
    case 'out_of_stock':
      return { label: 'Currently Unavailable', tone: 'grey' };
    case 'enquire':
    default:
      return { label: 'Confirm on Enquiry', tone: 'amber' };
  }
}

export const INTENDED_USE_OPTIONS = [
  'Domestic / Home',
  'Commercial / Office',
  'Industrial / Plant',
  'Spares & Maintenance',
  'Dealer / Bulk Requirement',
  'Other',
] as const;

export const HOMEPAGE_FAQS = [
  {
    question: 'How do I choose between an RO system, a UV purifier, and an Ultrafiltration (UF) system?',
    answer:
      'Selection depends primarily on your source water TDS (Total Dissolved Solids) and impurities. Reverse Osmosis (RO) is typically used for borewell, tanker, or high-TDS water where dissolved salts need reduction. UV and UF purifiers are generally chosen for low-TDS municipal water where sediment and microbial filtration are needed without removing dissolved minerals.',
  },
  {
    question: 'What information should I share when requesting product guidance from Auro Water?',
    answer:
      'Sharing your water source (municipal, borewell, or mixed), approximate daily water requirement (household size or LPH capacity), city/area, and whether you need a complete system or replacement spares helps the Auro Water team recommend compatible options.',
  },
  {
    question: 'Do commercial and industrial RO plants require raw water testing before sizing?',
    answer:
      'Yes. For commercial and industrial systems (100 LPH to 8000 LPH), raw water TDS, hardness, iron, turbidity, and daily operating hours determine pre-treatment vessels, membrane count, and high-pressure pump sizing.',
  },
  {
    question: 'Can I enquire or order water purifiers, commercial RO plants, or dispensers online?',
    answer:
      'Yes. You can browse and filter the catalogue under Domestic RO Systems, Commercial & Industrial RO, or Water Dispensers, add items to your cart for online or Cash on Delivery (COD) checkout, or submit a product enquiry.',
  },
  {
    question: 'How are pricing, warranty, and installation service confirmed?',
    answer:
      'Because water-treatment configurations vary by raw water quality, site plumbing, and capacity, pricing, warranty terms, and installation/AMC scope are confirmed directly after you place an order or submit an enquiry.',
  },
];

export const siteConfig = {
  name: 'Auro Water',
  siteUrl: (import.meta.env.VITE_SITE_URL || 'http://localhost:3000').replace(/\/+$/, ''),
  contactPhone: (import.meta.env.VITE_CONTACT_PHONE || '').trim(),
  contactEmail: (import.meta.env.VITE_CONTACT_EMAIL || '').trim(),
  whatsappNumber: (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/[^\d]/g, ''),
  businessAddress: (import.meta.env.VITE_BUSINESS_ADDRESS || '').trim(),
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
    question: 'Can I enquire or order individual spare parts such as membranes, cartridges, or pumps?',
    answer:
      'Yes. You can filter the catalogue under Domestic Spares & Filters or Industrial Spares & Membranes, add items to your cart for Cash on Delivery (COD) checkout, or submit a product enquiry.',
  },
  {
    question: 'How are pricing, warranty, and installation service confirmed?',
    answer:
      'Because water-treatment configurations vary by raw water quality, site plumbing, and capacity, pricing, warranty terms, and installation/AMC scope are confirmed directly after you place an order or submit an enquiry.',
  },
];

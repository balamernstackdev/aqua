export const MAX_HERO_BANNERS = 15;

export const PRESET_BANNER_IMAGES = [
  { label: 'Domestic RO Purifiers (Banner 1)', url: '/images/hero-banner-1.webp' },
  { label: 'Commercial RO Plants (Banner 2)', url: '/images/hero-banner-2.webp' },
  { label: 'Spares & Filters (Banner 4)', url: '/images/hero-banner-4.webp' },
  { label: 'Water Dispensers (Banner 6)', url: '/images/hero-banner-6.webp' },
  { label: 'Filter Housings & Cartridges (Banner 9)', url: '/images/hero-banner-9.jpg' },
  { label: 'Metal & Brass RO Fittings (Banner 10)', url: '/images/hero-banner-10.jpg' },
];

export const QUICK_BANNER_ROUTES = [
  { label: 'Domestic RO Systems', to: '/categories/domestic-ro-systems' },
  { label: 'Commercial & Industrial RO', to: '/categories/commercial-industrial-ro' },
  { label: 'Domestic Spares & Filters', to: '/categories/domestic-spares-filters' },
  { label: 'Industrial Spares & Membranes', to: '/categories/industrial-spares-membranes' },
  { label: 'Water Dispensers', to: '/categories/water-dispensers' },
  { label: 'All Products', to: '/products' },
  { label: 'Brands', to: '/brands' },
  { label: 'Product Guidance / Enquiry', to: '/enquiry' },
];

export async function compressBannerFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('Selected file is not a valid image.'));
      img.onload = () => {
        const maxWidth = 1500;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const dataUrl = canvas.toDataURL('image/webp', 0.84);
        if (dataUrl.startsWith('data:image/webp')) {
          resolve(dataUrl);
        } else {
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

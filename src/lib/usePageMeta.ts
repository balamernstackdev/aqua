import { useEffect } from 'react';
import { siteConfig } from './config';

export interface PageMetaOptions {
  noIndex?: boolean;
  ogType?: 'website' | 'product' | 'article';
  ogImage?: string;
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function usePageMeta(
  title: string,
  description?: string,
  canonicalPath?: string,
  options?: PageMetaOptions
) {
  const noIndex = options?.noIndex ?? false;
  const ogType = options?.ogType ?? 'website';
  const ogImage = options?.ogImage;

  useEffect(() => {
    const fullTitle = title.includes(siteConfig.name) ? title : `${title} | ${siteConfig.name}`;
    document.title = fullTitle;

    const resolvedDescription =
      description ||
      'Browse Auro Water’s structured catalogue of domestic RO systems, water purifiers, commercial and industrial RO plants, water softeners, UF systems, and filtration spares.';

    const resolvedCanonical = canonicalPath
      ? `${siteConfig.siteUrl}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`
      : window.location.href.split('#')[0];

    const resolvedImage = ogImage
      ? ogImage.startsWith('http')
        ? ogImage
        : `${siteConfig.siteUrl}${ogImage.startsWith('/') ? ogImage : `/${ogImage}`}`
      : `${siteConfig.siteUrl}/images/hero-water.webp`;

    setMetaTag('name', 'description', resolvedDescription);
    setMetaTag('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');

    // Open Graph (SEO & Social / AI previews)
    setMetaTag('property', 'og:site_name', siteConfig.name);
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:description', resolvedDescription);
    setMetaTag('property', 'og:type', ogType);
    setMetaTag('property', 'og:url', resolvedCanonical);
    setMetaTag('property', 'og:image', resolvedImage);

    // Twitter Card
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', fullTitle);
    setMetaTag('name', 'twitter:description', resolvedDescription);
    setMetaTag('name', 'twitter:image', resolvedImage);

    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', resolvedCanonical);
  }, [title, description, canonicalPath, noIndex, ogType, ogImage]);
}

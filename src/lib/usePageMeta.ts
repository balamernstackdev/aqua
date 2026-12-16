import { useEffect } from 'react';
import { siteConfig } from './config';

export function usePageMeta(title: string, description?: string, canonicalPath?: string) {
  useEffect(() => {
    document.title = title.includes(siteConfig.name) ? title : `${title} | ${siteConfig.name}`;
    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }
    if (canonicalPath) {
      let link = document.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      link.setAttribute('href', `${siteConfig.siteUrl}${canonicalPath}`);
    }
  }, [title, description, canonicalPath]);
}

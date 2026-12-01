import type { MetadataRoute } from 'next';
import { PROFILE } from '@/data/portfolio';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = PROFILE.seo.siteUrl.replace(/\/$/, '');
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

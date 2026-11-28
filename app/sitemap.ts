import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const configured = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '');
  if (!configured) return [];
  const base = configured.replace(/\/$/, '');
  const paths = ['', '/updates', '/terms', '/privacy', '/copyright'];
  return paths.map(path => ({ url: `${base}${path}`, changeFrequency: path === '' ? 'daily' : 'weekly', priority: path === '' ? 1 : 0.5 }));
}

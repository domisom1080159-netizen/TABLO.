import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const configured = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '');
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/my', '/admin', '/upload', '/login', '/auth/'] }],
    ...(configured ? { sitemap: `${configured.replace(/\/$/, '')}/sitemap.xml` } : {}),
  };
}

import { MetadataRoute } from 'next';
import { getAllCompanies, getAllPatterns } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://leet-camp.vercel.app').replace(/\/$/, '');

  const companies = getAllCompanies();
  const patterns = getAllPatterns();

  const companyRoutes = companies.map((c) => ({
    url: `${baseUrl}/company/${encodeURIComponent(c.company)}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const patternRoutes = patterns.map((p) => ({
    url: `${baseUrl}/patterns/${encodeURIComponent(p.slug)}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 1.0,
    },
    ...[
      '/prepare',
      '/lookup',
      '/patterns',
      '/custom/dp',
      '/practice',
      '/progress',
      '/compare',
    ].map((path) => ({
      url: `${baseUrl}${path}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
    ...companyRoutes,
    ...patternRoutes,
  ];
}

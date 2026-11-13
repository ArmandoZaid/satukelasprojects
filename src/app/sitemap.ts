import type { MetadataRoute } from 'next';
import { getServerArticles, getServerPortfolio, getServerServices } from '@/lib/server-content';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://satukelasprojects.com').replace(/\/+$/, '');
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/portfolio`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/ar-demo`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/articles`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
  ];

  let serviceRoutes: MetadataRoute.Sitemap = [];
  try {
    const services = await getServerServices();
    serviceRoutes = services
      .filter((s) => s.slug)
      .map((service) => ({
        url: `${baseUrl}/services/${service.slug}`,
        lastModified: now,
        changeFrequency: 'monthly' as const,
        priority: 0.8,
      }));
  } catch {
    serviceRoutes = [];
  }

  let articleRoutes: MetadataRoute.Sitemap = [];
  try {
    const articles = await getServerArticles();
    articleRoutes = articles
      .filter((a) => a.status === 'published' && a.slug)
      .map((article) => {
        let lastMod = now;
        if (article.updated_at) {
          const parsed = new Date(article.updated_at);
          if (!isNaN(parsed.getTime())) {
            lastMod = parsed;
          }
        }
        return {
          url: `${baseUrl}/articles/${article.slug}`,
          lastModified: lastMod,
          changeFrequency: 'monthly' as const,
          priority: 0.7,
        };
      });
  } catch {
    articleRoutes = [];
  }

  let portfolioRoutes: MetadataRoute.Sitemap = [];
  try {
    const portfolio = await getServerPortfolio();
    portfolioRoutes = portfolio
      .filter((p) => p.slug)
      .map((item) => {
        let lastMod = now;
        if (item.created_at) {
          const parsed = new Date(item.created_at);
          if (!isNaN(parsed.getTime())) {
            lastMod = parsed;
          }
        }
        return {
          url: `${baseUrl}/portfolio/${item.slug}`,
          lastModified: lastMod,
          changeFrequency: 'monthly' as const,
          priority: 0.7,
        };
      });
  } catch {
    portfolioRoutes = [];
  }

  return [...staticRoutes, ...serviceRoutes, ...articleRoutes, ...portfolioRoutes];
}

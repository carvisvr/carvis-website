import type { MetadataRoute } from 'next';

const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://carvis.health';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    '',
    '/platform',
    '/brain',
    '/liver',
    '/lung',
    '/technology',
    '/results',
    '/team',
    '/contact',
  ];
  return routes.map((r) => ({
    url: `${site}${r}`,
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: r === '' ? 1 : 0.7,
  }));
}

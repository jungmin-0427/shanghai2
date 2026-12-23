import type { MetadataRoute } from 'next'
import { walkingRoutes } from '@/data/routes'
import { getRoutePath } from '@/lib/travel'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://shanghaikok.vercel.app'

  return [
    {
      url: baseUrl,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${baseUrl}/places`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/routes`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    ...walkingRoutes.map(({ id }) => ({
      url: `${baseUrl}${getRoutePath(id)}`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    {
      url: `${baseUrl}/privacy`,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ]
}

import type { APIRoute } from 'astro';
import { renderIndex, sitemapIndexItems } from '../lib/sitemap';

/**
 * Sitemap index. Each section has its own file under /sitemaps/ so Search
 * Console shows coverage per category instead of one flat list.
 */
export const GET: APIRoute = async () => {
  const xml = renderIndex(sitemapIndexItems());
  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=UTF-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};

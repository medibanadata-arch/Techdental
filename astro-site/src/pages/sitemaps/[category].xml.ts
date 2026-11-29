import type { APIRoute } from 'astro';
import { SITEMAP_CATEGORIES, buildSitemap, renderUrlset } from '../../lib/sitemap';

/**
 * One sitemap per category: /sitemaps/pages.xml, /sitemaps/services.xml,
 * /sitemaps/branches.xml, /sitemaps/doctors.xml, /sitemaps/team.xml,
 * /sitemaps/blog.xml and /sitemaps/medicines.xml.
 */
export const GET: APIRoute = async ({ params }) => {
  const category = String(params.category ?? '').replace(/\.xml$/i, '');
  if (!SITEMAP_CATEGORIES.some((item) => item.key === category)) {
    return new Response('Sitemap category not found', { status: 404 });
  }

  const xml = renderUrlset(buildSitemap(category));
  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=UTF-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};

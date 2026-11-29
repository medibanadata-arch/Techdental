import { all } from './db';
import { SITE_URL, absoluteUrl } from './shared';
import { teamSlug } from './pages/people';
import { branchPath, CORE_PATHS, PRICE_LIST_PATHS } from './publicPaths';

/**
 * Categorised XML sitemaps.
 *
 * `/sitemap.xml` is a sitemap index; every category below gets its own
 * `/sitemaps/<key>.xml` file so Search Console reports coverage per section
 * instead of one flat list of 200+ URLs.
 */

export interface SitemapImage {
  loc: string;
  title?: string;
  caption?: string;
}

export interface SitemapEntry {
  loc: string;
  lastmod?: string | null;
  priority?: string | null;
  changefreq?: string | null;
  alternates: Record<string, string>;
  images?: SitemapImage[];
}

export interface SitemapCategory {
  key: string;
  label: string;
  description: string;
  changefreq: string;
}

export const SITEMAP_CATEGORIES: SitemapCategory[] = [
  { key: 'pages', label: 'Main pages', description: 'Home, about, contact, pricing and other core pages', changefreq: 'weekly' },
  { key: 'services', label: 'Dental services', description: 'Every treatment page in English and Bangla', changefreq: 'weekly' },
  { key: 'branches', label: 'Branches', description: 'Mirpur, Badda, Uttara and Jatrabari branch pages', changefreq: 'monthly' },
  { key: 'doctors', label: 'Doctors', description: 'Doctor directory and individual profiles', changefreq: 'monthly' },
  { key: 'team', label: 'Team', description: 'Management team and staff profiles', changefreq: 'monthly' },
  { key: 'blog', label: 'Dentistry articles', description: 'Oral health guides and treatment articles', changefreq: 'weekly' },
  { key: 'medicines', label: 'Medicines', description: 'Dental medicine guides and dosage information', changefreq: 'monthly' },
];

function atom(value: any): string | null {
  if (!value) return null;
  const raw = String(value);
  const date = new Date(raw.includes('T') ? raw : raw.replace(' ', 'T') + 'Z');
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().replace(/\.\d{3}Z$/, '+00:00');
}

export function xmlEscape(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function clean(value: any): string {
  return String(value ?? '').trim();
}

function parseArray(value: any): any[] {
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string' || !value.trim()) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function image(src: any, title?: string, caption?: string): SitemapImage | null {
  // Some JSON columns store objects such as { src, caption, lang }.
  const raw = clean(typeof src === 'object' && src !== null ? src.src || src.url || src.image : src);
  if (!raw || raw === '[object Object]' || /^data:/i.test(raw)) return null;
  const objectCaption = typeof src === 'object' && src !== null ? clean(src.caption || src.alt || src.title) : '';
  return {
    loc: absoluteUrl(raw),
    title: clean(title).slice(0, 200) || undefined,
    caption: (clean(caption) || objectCaption).slice(0, 500) || undefined,
  };
}

function pushImages(entry: SitemapEntry, list: Array<SitemapImage | null>) {
  const seen = new Set((entry.images ?? []).map((item) => item.loc));
  const images = entry.images ?? [];
  for (const item of list) {
    if (!item || seen.has(item.loc)) continue;
    seen.add(item.loc);
    images.push(item);
  }
  if (images.length) entry.images = images;
}

class UrlList {
  entries: SitemapEntry[] = [];
  private seen = new Map<string, SitemapEntry>();

  add(
    path: string,
    lastmod: string | null = null,
    priority: string | null = null,
    alternates: Record<string, string> = {},
    images: Array<SitemapImage | null> = [],
    changefreq: string | null = null
  ) {
    const loc = `${SITE_URL}/${String(path).replace(/^\/+/, '')}`;
    const existing = this.seen.get(loc);
    if (existing) {
      existing.lastmod = existing.lastmod || lastmod;
      existing.priority = existing.priority || priority;
      existing.changefreq = existing.changefreq || changefreq;
      existing.alternates = { ...existing.alternates, ...alternates };
      pushImages(existing, images);
      return existing;
    }
    const entry: SitemapEntry = { loc, lastmod, priority, changefreq, alternates, images: [] };
    pushImages(entry, images);
    this.seen.set(loc, entry);
    this.entries.push(entry);
    return entry;
  }
}

const SITE = SITE_URL;

function alternatesFor(enPath: string, bnPath?: string | null): Record<string, string> {
  const en = `${SITE}${enPath}`;
  if (!bnPath) return {};
  return { en, bn: `${SITE}${bnPath}`, 'x-default': en };
}

/* ----------------------------- categories ----------------------------- */

function pagesCategory(): SitemapEntry[] {
  const list = new UrlList();

  const doctorsAlternates = alternatesFor(CORE_PATHS.doctors.en, CORE_PATHS.doctors.bn);
  const branchesAlternates = alternatesFor(CORE_PATHS.branches.en, CORE_PATHS.branches.bn);
  const aboutAlternates = alternatesFor(CORE_PATHS.about.en, CORE_PATHS.about.bn);
  const appointmentAlternates = alternatesFor(CORE_PATHS.appointment.en, CORE_PATHS.appointment.bn);
  const priceListAlternates = alternatesFor(PRICE_LIST_PATHS.en, PRICE_LIST_PATHS.bn);
  const patientRightsAlternates = alternatesFor('/patient-rights', '/bn/patient-rights');

  list.add('', null, '1.0', {}, [], 'daily');
  list.add(CORE_PATHS.branches.en, null, '0.8', branchesAlternates, [], 'weekly');
  list.add(CORE_PATHS.branches.bn, null, '0.6', branchesAlternates, [], 'weekly');
  list.add(CORE_PATHS.about.en, null, '0.8', aboutAlternates, [], 'monthly');
  list.add(CORE_PATHS.about.bn, null, '0.6', aboutAlternates, [], 'monthly');
  list.add(PRICE_LIST_PATHS.en, null, '0.8', priceListAlternates, [], 'monthly');
  list.add(PRICE_LIST_PATHS.bn, null, '0.6', priceListAlternates, [], 'monthly');
  list.add('/patient-rights', null, '0.6', patientRightsAlternates, [], 'yearly');
  list.add('/bn/patient-rights', null, '0.5', patientRightsAlternates, [], 'yearly');
  list.add('/how-to-pay', null, '0.6', {}, [], 'yearly');
  list.add(CORE_PATHS.appointment.en, null, '0.8', appointmentAlternates, [], 'monthly');
  list.add(CORE_PATHS.appointment.bn, null, '0.7', appointmentAlternates, [], 'monthly');
  list.add('/complaint-box', null, '0.4', {}, [], 'yearly');

  // Gallery page with its real images, so image search can discover them.
  const galleryImages = all<any>('SELECT * FROM featured_images WHERE is_active = 1 ORDER BY sort_order')
    .map((row) => image(row.src, row.alt || row.title, row.title || row.alt))
    .filter(Boolean);
  list.add('/gallery', null, '0.6', {}, galleryImages, 'monthly');

  // Human-readable sitemap page that lists every URL by category.
  list.add('/sitemap', null, '0.3', {}, [], 'monthly');

  // Public custom pages. Core slugs already have their own routes.
  const CORE_PAGE_SLUGS = new Set([
    'home', 'blog', 'services', 'price-list', 'doctors', 'medicines', 'branches',
    'about', 'team', 'appointment', 'mirpur', 'uttara', 'badda', 'jatrabari',
    'branch-mirpur', 'branch-uttara', 'branch-badda', 'branch-jatrabari',
    'best-dentist-in-dhaka', 'best-dentist', 'best-dentist-in-dhaka-bangladesh',
    'about-tech-dental-care', 'about-us',
  ]);
  for (const page of all<any>('SELECT * FROM pages ORDER BY id')) {
    const slug = clean(page.slug);
    if (!slug || CORE_PAGE_SLUGS.has(slug) || page.robots_index === 0) continue;
    list.add(`/page/${slug}`, atom(page.updated_at), '0.4', {}, [], 'yearly');
  }

  return list.entries;
}

function servicesCategory(): SitemapEntry[] {
  const list = new UrlList();
  const listAlternates = alternatesFor(CORE_PATHS.services.en, CORE_PATHS.services.bn);
  list.add(CORE_PATHS.services.en, null, '0.9', listAlternates, [], 'weekly');
  list.add(CORE_PATHS.services.bn, null, '0.7', listAlternates, [], 'weekly');

  for (const service of all<any>("SELECT * FROM services WHERE status = 'Published' ORDER BY rank_order")) {
    if (!service.slug || service.robots_index === 0) continue;
    const enPath = `/service/${service.slug}`;
    const bnPath = service.slug_bn ? `/bn/service/${service.slug_bn}` : null;
    const lastmod = atom(service.updated_at);
    const alternates = alternatesFor(enPath, bnPath);
    const title = clean(service.title);
    const caption = clean(service.short_desc);
    const images = [
      image(service.hero_main, `${title} at Tech Dental`, caption),
      ...parseArray(service.hero_thumbs).map((src, index) =>
        image(src, `${title} — photo ${index + 2} at Tech Dental`, caption)
      ),
    ];
    list.add(enPath, lastmod, '0.8', alternates, images, 'monthly');
    if (bnPath) list.add(bnPath, lastmod, '0.7', alternates, images, 'monthly');
  }
  return list.entries;
}

function branchesCategory(): SitemapEntry[] {
  const list = new UrlList();
  const galleryByBranch = new Map<string, any[]>();
  for (const row of all<any>('SELECT * FROM featured_images WHERE is_active = 1 ORDER BY sort_order')) {
    const key = clean(row.branch).toLowerCase();
    if (!key) continue;
    const bucket = galleryByBranch.get(key) ?? [];
    bucket.push(row);
    galleryByBranch.set(key, bucket);
  }

  for (const branch of all<any>('SELECT * FROM locations ORDER BY sort_order')) {
    if (!branch.slug || branch.robots_index === 0) continue;
    const enPath = branchPath(branch, false);
    const bnPath = branchPath(branch, true);
    const alternates = alternatesFor(enPath, bnPath);
    const lastmod = atom(branch.updated_at);
    const key = clean(branch.slug).toLowerCase();
    const photos = (galleryByBranch.get(key) ?? [])
      .map((row) => image(row.src, row.alt || row.title, `${branch.name} — ${row.title || row.alt || 'clinic photo'}`))
      .filter(Boolean);
    list.add(enPath, lastmod, '0.7', alternates, photos, 'monthly');
    list.add(bnPath, lastmod, '0.6', alternates, photos, 'monthly');
  }
  return list.entries;
}

function doctorsCategory(): SitemapEntry[] {
  const list = new UrlList();
  const alternates = alternatesFor(CORE_PATHS.doctors.en, CORE_PATHS.doctors.bn);
  list.add(CORE_PATHS.doctors.en, null, '0.9', alternates, [], 'weekly');
  list.add(CORE_PATHS.doctors.bn, null, '0.7', alternates, [], 'weekly');

  for (const doctor of all<any>('SELECT * FROM doctors ORDER BY rank_order')) {
    if (doctor.robots_index === 0) continue;
    const name = clean(doctor.name);
    const role = clean(doctor.designation) || 'Dental Surgeon';
    const photo = image(doctor.img, `${name} — ${role} at Tech Dental`, `${name}, ${role} at Tech Dental Care`);
    list.add(`/doctors/${doctor.slug || doctor.id}`, atom(doctor.updated_at), '0.7', {}, [photo], 'monthly');
  }
  return list.entries;
}

function teamCategory(): SitemapEntry[] {
  const list = new UrlList();
  const alternates = alternatesFor(CORE_PATHS.team.en, CORE_PATHS.team.bn);
  list.add(CORE_PATHS.team.en, null, '0.6', alternates, [], 'monthly');
  list.add(CORE_PATHS.team.bn, null, '0.5', alternates, [], 'monthly');

  for (const member of all<any>('SELECT * FROM team_members WHERE is_active = 1 ORDER BY id')) {
    const slug = teamSlug(member.name);
    if (!slug) continue;
    const name = clean(member.name);
    const role = clean(member.role);
    const photo = image(member.image, clean(member.photo_alt) || `${name}${role ? ` — ${role}` : ''} at Tech Dental`, `${name}${role ? `, ${role}` : ''} at Tech Dental Care`);
    list.add(`/team/${slug}`, atom(member.updated_at), '0.5', {}, [photo], 'yearly');
  }
  return list.entries;
}

function blogCategory(): SitemapEntry[] {
  const list = new UrlList();
  const blogAlternates = alternatesFor('/dentistry', '/bn/dentistry');
  const othersAlternates = alternatesFor('/dentistry/others', '/bn/dentistry/others');
  list.add('/dentistry', null, '0.9', blogAlternates, [], 'daily');
  list.add('/bn/dentistry', null, '0.7', blogAlternates, [], 'daily');
  list.add('/dentistry/others', null, '0.7', othersAlternates, [], 'weekly');
  list.add('/bn/dentistry/others', null, '0.5', othersAlternates, [], 'weekly');

  const posts = all<any>(
    "SELECT * FROM posts WHERE (status IS NULL OR status IN ('Published','published','1',1)) AND slug IS NOT NULL ORDER BY id"
  );

  for (const post of posts) {
    if (post.robots_index === 0) continue;
    const plain = clean(String(post.content ?? '').replace(/<[^>]+>/g, ''));
    if ([...plain].length < 300) continue;
    const hasBn = Boolean(clean(post.content_bn));
    const alternates = alternatesFor(`/dentistry/${post.slug}`, hasBn ? `/bn/dentistry/${post.slug}` : null);
    const title = clean(post.title);
    const cover = image(post.img, `${title} — Tech Dental`, clean(post.excerpt));
    list.add(`/dentistry/${post.slug}`, atom(post.updated_at), '0.7', alternates, [cover], 'monthly');
    if (hasBn) list.add(`/bn/dentistry/${post.slug}`, atom(post.updated_at), '0.6', alternates, [cover], 'monthly');
  }
  return list.entries;
}

function medicinesCategory(): SitemapEntry[] {
  const list = new UrlList();
  const alternates = alternatesFor('/medication', '/bn/medication');
  list.add('/medication', null, '0.9', alternates, [], 'weekly');
  list.add('/bn/medication', null, '0.7', alternates, [], 'weekly');

  const postSlugs = all<{ slug: string }>('SELECT slug FROM posts WHERE slug IS NOT NULL')
    .map((row) => row.slug)
    .filter(Boolean);
  const placeholders = postSlugs.map(() => '?').join(',');
  const medicineSql =
    'SELECT * FROM medicines WHERE is_active = 1' +
    (postSlugs.length ? ` AND slug NOT IN (${placeholders})` : '') +
    ' ORDER BY sort_order';

  for (const medicine of all<any>(medicineSql, postSlugs)) {
    const slug = medicine.slug || medicine.id;
    const name = clean(medicine.name);
    const hasBn = Boolean(clean(medicine.intro_bn));
    const linkAlternates = alternatesFor(`/medication/${slug}`, hasBn ? `/bn/medication/${slug}` : null);
    const images = [
      image(medicine.image, `${name} — Tech Dental medicine guide`, clean(medicine.quick_use)),
      ...parseArray(medicine.gallery).map((item, index) =>
        image(item, `${name} — photo ${index + 2}`, clean(item?.caption) || clean(medicine.quick_use))
      ),
    ];
    list.add(`/medication/${slug}`, atom(medicine.updated_at), '0.7', linkAlternates, images, 'monthly');
  }
  return list.entries;
}

const BUILDERS: Record<string, () => SitemapEntry[]> = {
  pages: pagesCategory,
  services: servicesCategory,
  branches: branchesCategory,
  doctors: doctorsCategory,
  team: teamCategory,
  blog: blogCategory,
  medicines: medicinesCategory,
};

export function buildSitemap(category: string): SitemapEntry[] {
  const builder = BUILDERS[category];
  return builder ? builder() : [];
}

/* ----------------------------- rendering ----------------------------- */

export function renderUrlset(entries: SitemapEntry[]): string {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n';
  for (const url of entries) {
    xml += '  <url>\n';
    xml += `    <loc>${xmlEscape(url.loc)}</loc>\n`;
    if (url.lastmod) xml += `    <lastmod>${xmlEscape(url.lastmod)}</lastmod>\n`;
    if (url.changefreq) xml += `    <changefreq>${xmlEscape(url.changefreq)}</changefreq>\n`;
    if (url.priority) xml += `    <priority>${xmlEscape(url.priority)}</priority>\n`;
    for (const [lang, href] of Object.entries(url.alternates)) {
      xml += `    <xhtml:link rel="alternate" hreflang="${lang}" href="${xmlEscape(href)}"/>\n`;
    }
    for (const img of url.images ?? []) {
      xml += '    <image:image>\n';
      xml += `      <image:loc>${xmlEscape(img.loc)}</image:loc>\n`;
      if (img.title) xml += `      <image:title>${xmlEscape(img.title)}</image:title>\n`;
      if (img.caption) xml += `      <image:caption>${xmlEscape(img.caption)}</image:caption>\n`;
      xml += '    </image:image>\n';
    }
    xml += '  </url>\n';
  }
  xml += '</urlset>';
  return xml;
}

export interface SitemapIndexItem {
  key: string;
  label: string;
  count: number;
  loc: string;
  lastmod?: string | null;
}

export function sitemapIndexItems(): SitemapIndexItem[] {
  return SITEMAP_CATEGORIES.map((category) => {
    const entries = buildSitemap(category.key);
    const dates = entries.map((entry) => entry.lastmod).filter(Boolean).sort() as string[];
    return {
      key: category.key,
      label: category.label,
      count: entries.length,
      loc: `${SITE}/sitemaps/${category.key}.xml`,
      lastmod: dates.length ? dates[dates.length - 1] : null,
    };
  });
}

export function renderIndex(items: SitemapIndexItem[]): string {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<!-- Tech Dental Care sitemap index: one file per section. -->\n';
  xml += '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  for (const item of items) {
    xml += `  <!-- ${xmlEscape(item.label)}: ${item.count} URLs -->\n`;
    xml += '  <sitemap>\n';
    xml += `    <loc>${xmlEscape(item.loc)}</loc>\n`;
    if (item.lastmod) xml += `    <lastmod>${xmlEscape(item.lastmod)}</lastmod>\n`;
    xml += '  </sitemap>\n';
  }
  xml += '</sitemapindex>';
  return xml;
}

import { all } from '../db';
import { SITE_URL, locations, navMenu } from '../shared';
import { buildSitemap, SITEMAP_CATEGORIES } from '../sitemap';
import { branchPath, CORE_PATHS, PRICE_LIST_PATHS } from '../publicPaths';
import { teamSlug } from './people';

/**
 * Human-readable sitemap.
 *
 * `/sitemap.xml` is machine-only: Search Console reads it but visitors cannot.
 * This module turns the same categorised data into an HTML page so every URL
 * is visible, grouped by section, and easy to scan.
 */

export interface SitemapLink {
  /** Site-relative path, e.g. `/service/composite-filling-cost-bd`. */
  href: string;
  label: string;
  /** True for Bangla duplicates so the page can badge them. */
  bn?: boolean;
}

export interface SitemapGroup {
  key: string;
  label: string;
  description: string;
  links: SitemapLink[];
}

function clean(value: any): string {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

function pretty(path: string): string {
  let text = path;
  try {
    text = decodeURIComponent(path);
  } catch {
    /* keep raw */
  }
  text = text.replace(/^\/bn\//, '').replace(/^\//, '').replace(/\/$/, '');
  const last = text.split('/').filter(Boolean).pop() || text;
  const words = last.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!words) return 'Homepage';
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function labelMap(): Map<string, string> {
  const map = new Map<string, string>();
  const set = (path: string, label: any) => {
    const value = clean(label);
    if (path && value) map.set(path, value);
  };

  /* Core pages and their Bangla twins. */
  set('/', 'Homepage');
  set(CORE_PATHS.branches.en, 'Contact & branch locator');
  set(CORE_PATHS.branches.bn, 'যোগাযোগ ও শাখা');
  set(CORE_PATHS.about.en, 'About Tech Dental');
  set(CORE_PATHS.about.bn, 'টেক ডেন্টাল সম্পর্কে');
  set(PRICE_LIST_PATHS.en, 'Treatment price list');
  set(PRICE_LIST_PATHS.bn, 'চিকিৎসার মূল্য তালিকা');
  set('/patient-rights', 'Patient rights & responsibilities');
  set('/bn/patient-rights', 'রোগীর অধিকার');
  set('/how-to-pay', 'How to pay');
  set(CORE_PATHS.appointment.en, 'Book an appointment');
  set(CORE_PATHS.appointment.bn, 'অ্যাপয়েন্টমেন্ট');
  set('/complaint-box', 'Complaint box');
  set('/gallery', 'Clinic gallery');
  set('/sitemap', 'Sitemap');
  set(CORE_PATHS.services.en, 'All dental services');
  set(CORE_PATHS.services.bn, 'সকল ডেন্টাল সার্ভিস');
  set(CORE_PATHS.doctors.en, 'All doctors');
  set(CORE_PATHS.doctors.bn, 'সকল ডাক্তার');
  set(CORE_PATHS.team.en, 'Corporate team');
  set(CORE_PATHS.team.bn, 'কর্পোরেট টিম');
  set('/dentistry', 'Dentistry articles');
  set('/bn/dentistry', 'ডেন্টিস্ট্রি আর্টিকেল');
  set('/dentistry/others', 'Other articles');
  set('/bn/dentistry/others', 'অন্যান্য আর্টিকেল');
  set('/medication', 'Medicine guides');
  set('/bn/medication', 'ঔষধ নির্দেশিকা');

  /* Branches. */
  for (const branch of locations() as any[]) {
    const name = clean(branch.name) || clean(branch.slug);
    set(branchPath(branch, false), name);
    set(branchPath(branch, true), name);
  }

  /* Services. */
  for (const service of all<any>('SELECT * FROM services WHERE status = \'Published\'')) {
    if (!service.slug) continue;
    set(`/service/${service.slug}`, service.title);
    if (service.slug_bn) set(`/bn/service/${service.slug_bn}`, service.title_bn || service.title);
  }

  /* Doctors. */
  for (const doctor of all<any>('SELECT * FROM doctors')) {
    if (!doctor.slug) continue;
    set(`/doctors/${doctor.slug}`, doctor.name);
    set(`/bn/doctor/${doctor.slug}`, doctor.name);
  }

  /* Team members. */
  for (const member of all<any>('SELECT * FROM team_members WHERE is_active = 1')) {
    const slug = teamSlug(member.name);
    if (slug) set(`/team/${slug}`, member.name);
  }

  /* Blog posts. */
  for (const post of all<any>('SELECT slug, title, title_bn FROM posts WHERE slug IS NOT NULL')) {
    set(`/dentistry/${post.slug}`, post.title);
    set(`/bn/dentistry/${post.slug}`, post.title_bn || post.title);
  }

  /* Medicine guides. */
  for (const medicine of all<any>('SELECT slug, name, name_bn FROM medicines WHERE is_active = 1')) {
    const slug = medicine.slug || medicine.id;
    if (!slug) continue;
    set(`/medication/${slug}`, medicine.name);
    set(`/bn/medication/${slug}`, medicine.name_bn || medicine.name);
  }

  /* Custom pages. */
  for (const page of all<any>('SELECT slug, title FROM pages')) {
    if (!page.slug) continue;
    set(`/page/${page.slug}`, page.title);
  }

  return map;
}

export function sitemapGroups(): SitemapGroup[] {
  const labels = labelMap();

  return SITEMAP_CATEGORIES.map((category) => {
    const seen = new Set<string>();
    const links: SitemapLink[] = [];

    for (const entry of buildSitemap(category.key)) {
      const path = entry.loc.startsWith(SITE_URL) ? entry.loc.slice(SITE_URL.length) || '/' : entry.loc;
      if (!path || seen.has(path)) continue;
      seen.add(path);
      links.push({
        href: path,
        label: labels.get(path) || pretty(path),
        bn: path === '/bn' || path.startsWith('/bn/'),
      });
    }

    return {
      key: category.key,
      label: category.label,
      description: category.description,
      links,
    };
  }).filter((group) => group.links.length > 0);
}

export function sitemapPageProps() {
  const groups = sitemapGroups();
  const total = groups.reduce((sum, group) => sum + group.links.length, 0);

  return {
    groups,
    locations: locations(),
    nav_menu: navMenu(),
    seo: {
      title: `Sitemap — All ${total} Pages on Tech Dental Care`,
      description:
        'Complete sitemap of Tech Dental Care: every service, doctor, branch, dentistry article and medicine guide in English and Bangla, grouped by category.',
      path: '/sitemap',
    },
  };
}

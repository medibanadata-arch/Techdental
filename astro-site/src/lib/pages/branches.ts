import { all, get, model, models } from '../db';
import { SITE_URL, applyBangla, locations, navMenu, uniqueBy } from '../shared';
import { getBranchContent } from '../../data/branchContent';
import { BRANCH_PATHS, branchPath, corePath } from '../publicPaths';
import { plainText } from '../../app/utils/plainText';

export { BRANCH_PATHS, branchPath };

/** Resolve a branch the same way BranchController::publicShow does. */
export function resolveBranch(slug: string): any | null {
  const clean = String(slug)
    .toLowerCase()
    .replace(/branch-|-branch|branch/g, '')
    .replace(/^[-\s]+|[-\s]+$/g, '');
  const needle = clean.toLowerCase();
  const rows = all('SELECT * FROM locations');
  for (const row of rows) {
    const slugValue = String(row.slug ?? '').toLowerCase();
    const shortName = String(row.short_name ?? '').toLowerCase();
    const name = String(row.name ?? '').toLowerCase();
    if (
      slugValue === String(slug).toLowerCase() ||
      slugValue === needle ||
      shortName === String(slug).toLowerCase() ||
      (needle && shortName.includes(needle)) ||
      (needle && name.includes(needle)) ||
      String(row.id) === String(slug)
    ) {
      return model('locations', row);
    }
  }
  return null;
}

export function branchIndexProps() {
  return {
    branches: locations(),
    nav_menu: navMenu(),
  };
}

export function branchIndexSeo(isBn = false) {
  return {
    title: isBn
      ? 'ঢাকায় টেক ডেন্টালের ডেন্টাল ক্লিনিক শাখা — মিরপুর, উত্তরা, বাড্ডা ও যাত্রাবাড়ী'
      : 'Dental Clinic Branches in Dhaka — Mirpur, Uttara, Badda & Jatrabari',
    description: isBn
      ? 'ঢাকায় আপনার নিকটবর্তী টেক ডেন্টাল কেয়ার শাখা খুঁজুন। মিরপুর, উত্তরা, বাড্ডা ও যাত্রাবাড়ী শাখার ঠিকানা, খোলার সময়, ফোন নম্বর ও দিকনির্দেশনা দেখুন।'
      : 'Find your nearest Tech Dental Care branch in Dhaka. View addresses, opening hours, phone numbers and directions for Mirpur, Uttara, Badda and Jatrabari.',
    path: corePath('branches', isBn),
  };
}

export function branchShowProps(slug: string, isBn = false) {
  const branch = resolveBranch(slug);
  if (!branch) return null;
  if (isBn) applyBangla(branch, ['seo_content']);

  const branchKey = String(branch.slug ?? branch.short_name ?? branch.name ?? '')
    .replace(/branch/gi, '')
    .replace(/-/g, '')
    .trim()
    .toLowerCase();

  const gallery = uniqueBy(
    models(
      'featured_images',
      all('SELECT * FROM featured_images WHERE is_active = 1 ORDER BY sort_order').filter((row: any) => {
        const value = String(row.branch ?? '');
        return (
          value === String(branch.short_name ?? '') ||
          value === String(branch.name ?? '') ||
          value === String(branch.slug ?? '') ||
          (branchKey && value.toLowerCase().includes(branchKey)) ||
          value === 'all'
        );
      })
    ),
    'src'
  );

  const baseBranch = String(branch.short_name ?? branch.name ?? '')
    .replace(/\s*branch\s*$/i, '')
    .trim();

  let doctors = models(
    'doctors',
    all('SELECT * FROM doctors WHERE branch LIKE ? OR branch_location = ? ORDER BY rank_order', [
      `%${baseBranch}%`,
      baseBranch,
    ])
  );
  // The legacy branch pages always listed the two shared senior specialists
  // alongside the branch team.
  const sharedDoctors = models(
    'doctors',
    all(
      "SELECT * FROM doctors WHERE name IN ('Prof. Dr. Nafees Uddin Chowdhury', 'Dr. Md. Ashraful Hashem Johny') ORDER BY rank_order"
    )
  );
  doctors = uniqueBy([...doctors, ...sharedDoctors], 'id');
  if (!doctors.length) {
    doctors = models('doctors', all('SELECT * FROM doctors ORDER BY rank_order LIMIT 6'));
  }

  const services = all(
    "SELECT id, slug, title, title_bn, price, hero_main AS image, short_desc FROM services WHERE status = 'Published' ORDER BY rank_order, id"
  );

  return {
    branch,
    gallery,
    doctors,
    services,
    locations: locations(),
    nav_menu: navMenu(),
    is_bn: isBn,
  };
}

export function branchShowSeo(branch: any, isBn = false) {
  const rawName = branch?.short_name || branch?.name || 'Mirpur';
  const cleanBranch = String(rawName).replace(/branch/gi, '').trim();
  const branchName = `${cleanBranch} Branch`;
  const hotline = branch?.phone || '09638-000505';
  const branchUrl = branchPath(branch, isBn);
  const pageCanonical = `${SITE_URL}${branchUrl}`;
  const extras = getBranchContent(branch?.slug || branch?.short_name || branch?.name);
  const metaTitle = isBn
    ? extras.seo.bn.title
    : branch?.seo_title || extras.seo.en.title || `Best Dental Clinic in ${branchName} - Tech Dental Care`;
  const metaDescription = isBn
    ? extras.seo.bn.description
    : branch?.meta_desc ||
      extras.seo.en.description ||
      `Visit Tech Dental ${branchName} in Dhaka for painless root canal therapy, dental implants, cosmetic veneers and general dental treatments.`;
  const robots = `${branch?.robots_index !== false ? 'index' : 'noindex'}, ${
    branch?.robots_follow !== false ? 'follow' : 'nofollow'
  }`;
  const faqs = Array.isArray(branch?.faqs) ? branch.faqs : [];

  let schema: any;
  if (branch?.schema_json) {
    try {
      schema = JSON.parse(branch.schema_json);
    } catch {
      schema = undefined;
    }
  }
  if (!schema) {
    const base = {
      '@context': 'https://schema.org',
      '@type': branch?.schema_type || 'Dentist',
      name: `Tech Dental Care - ${branchName}`,
      description: metaDescription,
      url: pageCanonical,
      telephone: hotline,
      address: {
        '@type': 'PostalAddress',
        streetAddress: branch?.address || '',
        addressLocality: 'Dhaka',
        addressCountry: 'BD',
      },
      priceRange: '৳৳',
    };
    schema = faqs.length
      ? {
          '@context': 'https://schema.org',
          '@graph': [
            base,
            {
              '@type': 'FAQPage',
              mainEntity: faqs
                .filter((f: any) => f && f.q)
                .map((f: any) => ({
                  '@type': 'Question',
                  name: f.q,
                  acceptedAnswer: { '@type': 'Answer', text: plainText(f.a) },
                })),
            },
          ],
        }
      : base;
  }

  return {
    title: metaTitle,
    description: metaDescription,
    canonical: pageCanonical,
    type: 'website',
    robots,
    image: branch?.image,
    schema,
    noSuffix: true,
  };
}

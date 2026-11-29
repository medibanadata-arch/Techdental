/**
 * Central alt-text catalog for the public site.
 *
 * Every entry below was written after looking at the actual file: the service
 * artwork is mostly before/after comparisons and diagrams, so a bare service
 * title is not a useful description. `imageAlt()` falls back to a readable
 * version of the (already descriptive) file name, then to the caller's text.
 */

const IMAGE_ALT: Record<string, string> = {
  // Service hero artwork
  'dental-implant-permanent-and-natural-tooth-replacement-600x600.webp':
    'Diagram of a dental implant with the titanium screw, abutment and crown replacing a missing tooth',
  'common-tooth-replacement-treatment-options-600x600.webp':
    'Tooth replacement options — dental bridge, denture and implant — shown on dental models',
  'flexible-partial-denture-600x600.webp':
    'Hand holding a flexible partial denture made to replace missing teeth naturally',
  'broken-teeth-treatment-600x600.webp':
    'Before and after repair of broken and chipped front teeth at Tech Dental',
  'the-four-primary-types-of-dental-bridges-1-600x600.webp':
    'Four types of dental bridges illustrated on upper and lower dental models',
  'premium-zirconia-dental-crown-600x600.webp':
    'Zirconia dental crowns and caps on a dark background showing their natural tooth shade',
  'wisdom-teeth-removal-600x600.webp':
    'Wisdom tooth being removed with dental forceps, shown over a dental X-ray',
  'orthodontic-treatment-600x600.webp':
    'Metal braces and clear aligners compared for orthodontic treatment',
  'composite-fillings-600x600.webp':
    'Tooth-coloured composite filling before and after treatment, with the cavity circled',
  'direct-composite-veneers-teeth-in-bangladesh-instant-smile-transformation-600x600.webp':
    'Direct composite veneers before and after smile transformation at Tech Dental',
  'invisalign-clear-aligners-treatment-dhaka.webp':
    'Clear aligner being fitted over the teeth for invisible braces treatment',
  'porcelain-crown-600x600.webp':
    'Porcelain dental crown compared with a metal crown on a dark background',
  'orthodontic-transformation-at-tech-dental-from-metal-braces-to-clear-aligners-600x600.webp':
    'Braces treatment before and after at Tech Dental, showing a straighter smile',
  'premium-dental-crowns-and-teeth-caps-600x600.webp':
    'Metal, porcelain and zirconia dental crowns compared side by side',
  'teeth-gap-treatment-before-after.webp':
    'Teeth gap treatment before and after with composite veneers',
  'teeth-scaling-polishing-600x600.webp':
    'Teeth scaling and polishing before and after, showing removed tartar and stains',
  'tooth-extraction-600x600.webp':
    'Tooth extraction procedure demonstrated on a dental model with forceps',
  'tooth-filling-600x600.webp':
    'Tooth filling before and after on a molar, restoring the decayed surface',
  'root-canal-treatment-rct-2-600x600.webp':
    'Root canal treatment illustration showing the tooth nerve, root canals and endodontic files',
  'professional-teeth-whitening-600x600.webp':
    'Professional teeth whitening before and after, showing a brighter smile',

  // Brand and clinic
  'tech-dental-logo.webp': 'Tech Dental Care logo — dental clinic in Dhaka, Bangladesh',
  'tech-dental-header-logo.webp': 'Tech Dental Care logo — dental clinic in Dhaka, Bangladesh',
  'tech-dental-logo-complete.webp': 'Tech Dental Care logo — dental clinic in Dhaka, Bangladesh',
  'tech-dental-favicon.webp': 'Tech Dental Care tooth icon',
  'sterilization-autoclave.webp': 'Class B autoclave used to sterilise dental instruments at Tech Dental',
  'sterilization-disinfection.webp': 'Dental instruments being disinfected before sterilisation at Tech Dental',
  'sterilization-packaging-seal.webp': 'Sterilised dental instruments sealed in sterilisation pouches',
  'sterilization-ultrasonic-cleaning.webp': 'Ultrasonic cleaner cleaning dental instruments at Tech Dental',
};

function baseName(src: string): string {
  return String(src || '')
    .split('?')[0]
    .split('#')[0]
    .split('/')
    .pop()!
    .toLowerCase();
}

/** Turn `before-and-after-teeth-whitening-600x600.webp` into a readable phrase. */
export function humanizeImageFile(src: string): string {
  const name = baseName(src);
  if (!name) return '';
  const stem = name
    .replace(/\.(webp|jpe?g|png|gif|avif|svg)$/i, '')
    .replace(/[-_]\d{2,4}x\d{2,4}$/i, '')
    .replace(/^\d{10,}[-_]/,'')
    .replace(/[-_]+/g, ' ')
    .trim();
  if (!stem) return '';
  return stem.charAt(0).toUpperCase() + stem.slice(1);
}

export function imageAlt(src: string | undefined | null, fallback = '', suffix = ''): string {
  const name = baseName(String(src || ''));
  const known = IMAGE_ALT[name];
  const base = known || humanizeImageFile(String(src || '')) || fallback;
  if (!base) return '';
  return suffix ? `${base} — ${suffix}` : base;
}

/** The title attribute mirrors the alt, but never duplicates an empty value. */
export function imageTitle(alt: string): string | undefined {
  return alt || undefined;
}

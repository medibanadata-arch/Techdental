import React, { useState, useEffect } from "react";
import { Link, usePage } from "@inertiajs/react";
import { ChevronDown, ChevronUp, Home } from "lucide-react";
import { TopHeader } from "@/components/TopHeader";
import { GlobalFooter } from "@/Components/GlobalFooter";
import Seo from "@/Components/Seo";
import { plainText } from "@/utils/plainText";
import type { PageProps } from '@inertiajs/core';
import { useLanguage } from "@/utils/useLanguage";

interface UseItem {
  label: string;
  label_bn?: string;
  text: string;
  text_bn?: string;
}

interface WarningItem {
  icon?: string;
  label: string;
  label_bn?: string;
  text: string;
  text_bn?: string;
}

interface FaqItem {
  q: string;
  q_bn?: string;
  a: string;
  a_bn?: string;
}

interface MedicineItem {
  id: number;
  slug: string;
  name: string;
  name_bn?: string;
  generic: string;
  generic_bn?: string;
  category: string;
  tag: string;
  tag_bn?: string;
  image: string;
  quick_use: string;
  quick_use_bn?: string;
  pharma: string;
  pharma_bn?: string;
  dosage: string;
  dosage_bn?: string;
  dental_usage: string;
  dental_usage_bn?: string;
  uses_text: string;
  uses_text_bn?: string;
  side_effects: string;
  side_effects_bn?: string;
  subtitle: string;
  subtitle_bn?: string;
  seo_title?: string;
  seo_title_bn?: string;
  seo_content?: string;
  seo_content_bn?: string;
  meta_desc?: string;
  meta_desc_bn?: string;
  canonical_url?: string;
  robots_index?: boolean;
  robots_follow?: boolean;
  schema_type?: string;
  schema_json?: string;
  verified_badge: string;
  verified_badge_bn?: string;
  published_date: string;
  intro: string;
  intro_bn?: string;
  uses_items: UseItem[];
  dosage_admin: string;
  dosage_admin_bn?: string;
  dosage_timing: string;
  dosage_timing_bn?: string;
  side_effects_items: (string | { text: string; text_bn?: string })[];
  warnings: WarningItem[];
  price_per_tablet: string;
  price_per_strip: string;
  price_manufacturer: string;
  price_note?: { label: string; text: string }[];
  price_note_bn?: { label: string; text: string }[];
  gallery: { src: string; caption: string; lang?: string }[];
  faqs: FaqItem[];
  section_titles?: Record<string, string>;
  author: {
    img?: string;
    name?: string;
    name_bn?: string;
    bio?: string;
    bio_bn?: string;
    reviewed_by?: string;
    reviewed_by_bn?: string;
    last_updated?: string;
    disclaimer?: string;
    disclaimer_bn?: string;
  };
  related: { id: number; slug: string; brand: string; name: string; name_bn?: string; generic: string; generic_bn?: string; pharma?: string; pharma_bn?: string; quick_use?: string; quick_use_bn?: string }[];
}

interface Props extends PageProps {
  item: MedicineItem;
  related: MedicineItem[];
  locations?: any[];
  nav_menu?: any;
  is_bn?: boolean;
  canonical_url?: string;
  hreflang?: Record<string, string>;
}

const WarningIcon: React.FC<{ icon?: string; className?: string }> = ({ icon, className }) => {
  switch (icon) {
    case 'ban':
      return <i className={`fa-solid fa-ban ${className || 'text-[#8b1d41] mt-0.5 shrink-0'}`} />;
    case 'user-doctor':
      return <i className={`fa-solid fa-user-doctor ${className || 'text-[#8b1d41] mt-0.5 shrink-0'}`} />;
    default:
      return <i className={`fa-solid fa-triangle-exclamation ${className || 'text-[#8b1d41] mt-0.5 shrink-0'}`} />;
  }
};

const toBnDigit = (num: number | string): string => {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).replace(/\d/g, (d) => bnDigits[Number(d)] || d);
};

/**
 * "Last Updated" always shows the current month and year, so it rolls over
 * automatically every month without editing each medicine (e.g. Nov 2026).
 */
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_BN = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
];
const currentLastUpdated = (isBn: boolean): string => {
  const now = new Date();
  return isBn
    ? `${MONTHS_BN[now.getMonth()]} ${toBnDigit(now.getFullYear())}`
    : `${MONTHS_EN[now.getMonth()]} ${now.getFullYear()}`;
};

/** Imported Q&A text often still carries its original "Q:" / "প্রশ্ন:" or "1." prefix; the UI prints its own label. */
const cleanQuestion = (text?: string): string =>
  (text || '')
    .replace(/^\s*(?:(?:প্রশ্ন|প্রশ্নঃ|Q|q)\s*[:：]\s*)+/u, '')
    .replace(/^\s*(?:\d+|[০-৯]+)[.)।]\s*/, '')
    .trim();

/**
 * Trailing dosage forms dropped from the "… সম্পর্কে বিস্তারিত" heading so the
 * title reads "ইনটিমেট ১০ সম্পর্কে বিস্তারিত" instead of repeating "ট্যাবলেট".
 * Words are NFC-normalised so both spellings of "য়" match.
 */
const DOSAGE_FORM_RE = new RegExp(
  '(?:\\s+(?:' +
    [
      'Capsule/Suspension', 'Tablet', 'Capsule', 'Ointment', 'Suspension', 'Syrup',
      'Injection', 'Cream', 'Gel', 'Drops',
      'ট্যাবলেট', 'ক্যাপসুল', 'মলম', 'অয়েন্টমেন্ট', 'সাসপেনশন', 'সিরাপ',
      'ইনজেকশন', 'ক্রিম', 'জেল', 'ড্রপস',
    ]
      .map((word) => word.normalize('NFC').replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('|') +
    '))+$',
  'iu',
);

/** True when an admin field contains HTML markup (links, headings, images, lists...). */
const hasRichHtml = (value?: string): boolean => !!value && /<[a-z][\s\S]*>/i.test(value);

const stripHtmlTags = (value: string): string =>
  value.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();

/** Renders admin-authored rich HTML; plain text keeps its line breaks. */
const RichBody: React.FC<{ value?: string; className?: string }> = ({ value, className = '' }) => {
  if (!value) return null;
  if (hasRichHtml(value)) {
    return (
      <div
        className={`rich-content-view ${className}`}
        dangerouslySetInnerHTML={{ __html: value }}
      />
    );
  }
  return <p className={`whitespace-pre-line ${className}`}>{value}</p>;
};

interface SeoSection {
  title: string;
  html: string;
}

/** Split rich SEO content into one clean card per H2 section. */
const splitSeoByH2 = (html?: string): SeoSection[] => {
  if (!html || !html.trim()) return [];
  let matches = Array.from(html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi));
  if (matches.length === 0) {
    // Many medicine write-ups only use H3 subheadings.
    matches = Array.from(html.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi));
  }
  if (matches.length === 0) {
    return [{ title: '', html: html.trim() }];
  }

  const sections: SeoSection[] = [];
  const firstIndex = matches[0].index ?? 0;
  const intro = html.slice(0, firstIndex).trim();
  if (stripHtmlTags(intro)) {
    sections.push({ title: '', html: intro });
  }

  matches.forEach((match, i) => {
    const start = (match.index ?? 0) + match[0].length;
    const end = i + 1 < matches.length ? (matches[i + 1].index ?? html.length) : html.length;
    const body = html.slice(start, end).trim();
    const title = stripHtmlTags(match[1]);
    if (title || stripHtmlTags(body)) {
      sections.push({ title, html: body });
    }
  });

  return sections;
};

export default function MedicinesPublicSingle({
  item,
  related = [],
  locations = [],
  nav_menu,
  is_bn,
  canonical_url,
  hreflang,
}: Props) {
  const [selectedBranch, setSelectedBranch] = useState("mirpur");
  const [tocOpen, setTocOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const { isBn, setLanguage } = useLanguage();
  const page = usePage();
  const siteUrl = String((page.props as any)?.site_url || 'https://techdentalcare.com').replace(/\/+$/, '');

  useEffect(() => {
    if (typeof is_bn === 'boolean') {
      setLanguage(is_bn ? 'bn' : 'en');
    }
  }, [is_bn]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const h = window.location.hash;
      if (h === '#more-about' || h === '#faq' || h.startsWith('#faq-')) {
        setInfoOpen(true);
      }
    }
  }, []);

  // Strict Language Separation: If backend field is not filled in Bangla, it stays blank
  const displayName = isBn ? (item.name_bn || '') : item.name;
  const displayGeneric = isBn ? (item.generic_bn || '') : item.generic;
  const displayPharma = isBn ? (item.pharma_bn || '') : item.pharma;
  const displaySubtitle = isBn ? (item.subtitle_bn || '') : item.subtitle;
  const displayIntro = isBn ? (item.intro_bn || '') : item.intro;
  const displayTag = isBn ? (item.tag_bn || '') : item.tag;
  const displayUsesText = isBn ? (item.uses_text_bn || '') : item.uses_text;
  const displayDosage = isBn ? (item.dosage_bn || '') : item.dosage;
  const displayDosageAdmin = isBn ? (item.dosage_admin_bn || '') : item.dosage_admin;
  const displayDosageTiming = isBn ? (item.dosage_timing_bn || '') : item.dosage_timing;
  const displayDentalUsage = isBn ? (item.dental_usage_bn || '') : item.dental_usage;
  const displaySideEffects = isBn ? (item.side_effects_bn || '') : item.side_effects;
  const displayVerifiedBadge = isBn ? (item.verified_badge_bn || 'মেডিকেলি ভেরিফাইড') : (item.verified_badge || 'Medically Verified');
  const displayPublishedDate = isBn ? 'হালনাগাদ ২০২৬' : (item.published_date || 'Updated 2026');

  // Check if dosage form already exists in name to prevent duplicate "Tablet Tablet"
  const hasDosageFormInName = /tablet|ট্যাবলেট|capsule|ক্যাপসুল|syrup|সিরাপ|gel|জেল|suspension|mouthwash/i.test(displayName || '');

  // Section Headings: Strict separation by language
  const sec = item.section_titles || {};
  const titleUses = isBn
    ? (sec.uses_bn || `${displayName || 'ঔষধ'} এর ব্যবহার ও প্রয়োগ`)
    : (sec.uses || `What is ${displayName || 'Medicine'} Used For?`);

  const titleDosage = isBn
    ? (sec.dosage_bn || 'সেবনবিধি ও মাত্রা')
    : (sec.dosage || 'Recommended Dosage');

  const titleSideEffects = isBn
    ? (sec.side_effects_bn || 'সাধারণ পার্শ্বপ্রতিক্রিয়া')
    : (sec.side_effects || 'Common Side Effects');

  const titleWarnings = isBn
    ? (sec.warnings_bn || 'জরুরি সতর্কতা ও সাবধানতা')
    : (sec.warnings || 'Important Warnings & Precautions');

  const titlePrice = isBn
    ? (sec.price_bn || `${displayName || 'ঔষধ'} এর বর্তমান বাজারমূল্য`)
    : (sec.price || `${displayName || 'Medicine'} Price in Bangladesh`);

  const titleGallery = isBn
    ? (sec.gallery_bn || `${displayName || 'ঔষধ'} প্যাকেট ও ফটো রেফারেন্স`)
    : (sec.gallery || `${displayName || 'Medicine'} Tablet Packet`);

  // Format clean name for "More about {Name}" (e.g. "Xyril 25 Tablet" -> "Xyril 25")
  const cleanMedicineName = (displayName || item.name || '')
    .normalize('NFC')
    .replace(DOSAGE_FORM_RE, '')
    .trim() || displayName || (isBn ? 'তথ্য' : 'Medicine');

  const titleFaq = isBn
    ? (sec.faq_bn || `${displayName || cleanMedicineName} সম্পর্কে সচরাচর জিজ্ঞাসা (FAQ)`)
    : (sec.faq || `Frequently Asked Questions (FAQ) About ${displayName || cleanMedicineName}`);

  const titleAuthor = isBn
    ? (sec.author_bn || 'মেডিকেল রিভিউয়ার ও বিশেষজ্ঞ পরিচিতি')
    : (sec.author || 'Medical Reviewer & Specialist');

  const titleToc = isBn
    ? (sec.toc_bn || 'সূচিপত্র')
    : (sec.toc || 'Table of Contents');

  const displaySeoTitle = isBn
    ? `${cleanMedicineName} সম্পর্কে বিস্তারিত`
    : `More about ${cleanMedicineName}`;

  // Gallery images are language-tagged so an English page never shows Bangla-only
  // reference photos and vice versa. Untagged images (added in the admin) show in both.
  const pageLang = isBn ? 'bn' : 'en';
  const taggedGallery = (item.gallery || []).filter((g) => !g.lang || g.lang === pageLang);
  const displayGallery = taggedGallery.length > 0 ? taggedGallery : (item.gallery || []);

  const displaySeoContent = isBn
    ? (item.seo_content_bn || '')
    : (item.seo_content || '');

  // Bangla pages must never fall back to the English meta description.
  const pageDescription = isBn
    ? (item.meta_desc_bn || displayIntro || '')
    : (item.meta_desc || displaySubtitle || displayIntro || '');

  const seoSections = splitSeoByH2(displaySeoContent);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const apply = () => setTocOpen(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  // FAQs are strictly per language: no English fallback in Bangla mode.
  const faqList = (Array.isArray(item.faqs) ? item.faqs : []).filter((f) =>
    isBn ? !!(f.q_bn && f.a_bn) : !!(f.q && f.a),
  );
  // The article's own price lines, verbatim (pack size, "approximately", manufacturer...).
  const priceNotes = (isBn ? item.price_note_bn : item.price_note) || [];
  const priceRowIcon = (label: string, i: number) => {
    if (/tablet|ট্যাবলেট|ট্যাব/i.test(label)) return 'fa-coins';
    if (/strip|স্ট্রিপ|পাতা/i.test(label)) return 'fa-tablets';
    if (/manufact|প্রস্তুতকারক|কোম্পানি|কোম্পানী/i.test(label)) return 'fa-industry';
    return ['fa-coins', 'fa-tablets', 'fa-industry'][i] || 'fa-circle-info';
  };
  const hasPrice = !!(item.price_per_tablet || item.price_per_strip || priceNotes.length);
  // "More about" now holds the leftover rich content and the FAQ, so hide it when both are empty.
  const hasMoreAbout = !!displaySeoContent || faqList.length > 0 || displayGallery.length > 0;

  // Table of Contents Numbers: English (1., 2.) in EN mode; Bengali (১., ২.) in BN mode
  const tocNumber = (i: number) => (isBn ? toBnDigit(i + 1) : String(i + 1));
  const tocSections = [
    { href: '#overview', label: titleUses },
    { href: '#dosage', label: titleDosage },
    { href: '#side-effects', label: titleSideEffects },
    { href: '#warnings', label: titleWarnings },
    ...(hasPrice ? [{ href: '#price', label: titlePrice }] : []),
    ...(item.author ? [{ href: '#author', label: titleAuthor }] : []),
    ...(hasMoreAbout ? [{ href: '#more-about', label: displaySeoTitle }] : []),
  ];
  const tocTopItems = tocSections.map((s, i) => ({ ...s, label: `${tocNumber(i)}. ${s.label}` }));
  const moreAboutNumber = tocSections.findIndex((s) => s.href === '#more-about') + 1;

  // Author details - strictly separation by language, no English fallback in Bangla mode
  const authorName = isBn
    ? (item.author?.name_bn || 'ডা. আয়শা সিদ্দিকা')
    : (item.author?.name || 'Dr. Aysha Siddika');

  const authorBio = isBn
    ? (item.author?.bio_bn || 'ডা. আয়শা সিদ্দিকা টেক ডেন্টালের সহকারী মেডিকেল ডিরেক্টর এবং একজন অভিজ্ঞ ডেন্টাল সার্জন।')
    : (item.author?.bio || 'Dr. Aysha Siddika is an experienced dental surgeon and the Assistant Medical Director at Tech Dental.');

  const authorReviewedBy = isBn
    ? (item.author?.reviewed_by_bn || authorName)
    : (item.author?.reviewed_by || authorName);

  const authorDisclaimer = isBn
    ? (item.author?.disclaimer_bn || 'সতর্কতা: এখানে উল্লেখিত ওষুধের তথ্য শুধুমাত্র সাধারণ সচেতনতার জন্য। চিকিৎসকের পরামর্শ ও প্রেসক্রিপশন ছাড়া কোনো ওষুধ সেবন করবেন না। ভুল ওষুধ সেবনে শারীরিক ক্ষতির দায় টেক ডেন্টাল কর্তৃপক্ষ বহন করবে না।')
    : (item.author?.disclaimer || 'Disclaimer:  The medication information provided here is for general awareness only. Do not take any medication without a doctor\'s advice and prescription. Tech Dental authorities will not be held responsible for any physical harm caused by incorrect medication use.');

  const seoTitleSuffix = isBn
    ? (item.seo_title_bn?.trim() || 'ব্যবহার, ডোজ ও পার্শ্বপ্রতিক্রিয়া')
    : (item.seo_title && !/^more about\b/i.test(item.seo_title.trim())
        ? item.seo_title
        : 'Uses, Dosage, Side Effects & Price in Bangladesh');

  const medSlug = item.slug || String(item.id);
  const medPath = `${isBn ? '/bn' : ''}/medication/${medSlug}`;
  const medCanonical = `${siteUrl}${medPath}`;
  const medImage = item.image
    ? (/^https?:\/\//i.test(item.image) ? item.image : `${siteUrl}${item.image.startsWith('/') ? '' : '/'}${item.image}`)
    : undefined;

  const medSchemas: any[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'Drug',
      name: displayName || item.name,
      alternateName: displayGeneric || undefined,
      description: pageDescription || undefined,
      image: medImage,
      url: medCanonical,
      inLanguage: isBn ? 'bn' : 'en',
      activeIngredient: displayGeneric || undefined,
      manufacturer: displayPharma
        ? { '@type': 'Organization', name: displayPharma }
        : undefined,
      nonProprietaryName: displayGeneric || undefined,
      prescriptionStatus: item.tag || undefined,
      offers: hasPrice
        ? {
            '@type': 'Offer',
            priceCurrency: 'BDT',
            price: (item.price_per_tablet || '').replace(/[^0-9.]/g, '') || undefined,
            availability: 'https://schema.org/InStock',
            url: medCanonical,
          }
        : undefined,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: isBn ? 'হোম' : 'Home', item: `${siteUrl}${isBn ? '/bn' : ''}/` },
        { '@type': 'ListItem', position: 2, name: isBn ? 'ঔষধ' : 'Medicines', item: `${siteUrl}${isBn ? '/bn' : ''}/medication` },
        { '@type': 'ListItem', position: 3, name: displayName || item.name, item: medCanonical },
      ],
    },
  ];

  if (faqList.length > 0) {
    medSchemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqList.map((f) => ({
        '@type': 'Question',
        name: isBn ? f.q_bn : f.q,
        acceptedAnswer: { '@type': 'Answer', text: plainText(isBn ? f.a_bn : f.a) },
      })),
    });
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased" style={{ fontFamily: "'Times New Roman', Times, 'SolaimanLipi', 'Noto Sans Bengali', 'Hind Siliguri', serif" }}>
      <Seo
        title={displayName ? `${displayName} – ${seoTitleSuffix}` : cleanMedicineName}
        description={pageDescription}
        canonical={medCanonical}
        image={medImage || '/images/og-default.jpg'}
        type="article"
        alternates={{
          en: `${siteUrl}/medication/${medSlug}`,
          bn: `${siteUrl}/bn/medication/${medSlug}`,
          'x-default': `${siteUrl}/medication/${medSlug}`,
        }}
        schema={medSchemas}
      />

      <TopHeader
        locations={locations}
        selectedBranch={selectedBranch}
        onBranchChange={setSelectedBranch}
        navMenu={nav_menu}
        showBranchPicker={false}
        showLanguageSwitcher={true}
        showBookButton={false}
      />

      <div className="w-full px-4 sm:px-8 py-6 space-y-6">

        {/* Hero Card */}
        <div className="relative overflow-hidden bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-7 shadow-xs">
          <div className="relative space-y-4">
            {/* Top Navigation & Verified Badges */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs">
              <nav className="inline-flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200 text-slate-600 font-medium">
                <Link href="/" className="hover:text-[#8b1d41] transition flex items-center gap-1">
                  <Home className="text-[11px] text-[#8b1d41]" width={11} height={11} /> {isBn ? 'হোম' : 'Home'}
                </Link>
                <span className="text-slate-300">/</span>
                <Link href="/medication" className="hover:text-[#8b1d41] transition">{isBn ? 'ঔষধ' : 'Medicine'}</Link>
                <span className="text-slate-300">/</span>
                <span className="text-[#721533] font-semibold truncate">{displayName}</span>
              </nav>

              <span className="bg-[#fdf2f4] text-[#721533] text-[11px] font-bold px-3 py-1 rounded-full border border-[#fce7ea] inline-flex items-center gap-1.5">
                <i className="fa-solid fa-shield-halved text-[#8b1d41]" /> {displayVerifiedBadge}
              </span>

              {item.published_date && (
                <span className="bg-slate-100 text-slate-700 text-[11px] font-bold px-3 py-1 rounded-full border border-slate-200 inline-flex items-center gap-1.5">
                  <i className="fa-regular fa-calendar-check text-[#8b1d41]" /> {displayPublishedDate}
                </span>
              )}
            </div>

            {/* Main Title & Subtitle */}
            <div className="space-y-1.5 text-center sm:text-left">
              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                {displayName} {!hasDosageFormInName && <span className="text-[#8b1d41]">{isBn ? 'ট্যাবলেট' : 'Tablet'}</span>}
              </h1>
              {displaySubtitle && (
                <p className="text-xs sm:text-sm text-slate-600 font-medium">{displaySubtitle}</p>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* TOC Sidebar */}
          <aside className="lg:col-span-3 border border-slate-200/80 rounded-2xl overflow-hidden bg-white shadow-xs lg:sticky lg:top-6">
            <button
              onClick={() => setTocOpen((prev) => !prev)}
              aria-expanded={tocOpen}
              className="w-full p-4 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between font-bold text-slate-900 text-xs sm:text-sm"
            >
              <span className="flex items-center gap-2">
                <i className="fa-solid fa-list-ul text-[#8b1d41]" />
                <span>{titleToc}</span>
              </span>
              {tocOpen ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
            </button>

            {tocOpen && (
              <div className="p-4 bg-white text-xs sm:text-sm font-medium text-slate-700 space-y-2.5">
                {tocTopItems.map((t) => (
                  <p key={t.href}>
                    <a
                      href={t.href}
                      onClick={() => {
                        if (t.href === '#more-about') setInfoOpen(true);
                      }}
                      className="hover:text-[#8b1d41] transition block py-0.5"
                    >
                      {t.label}
                    </a>
                  </p>
                ))}

                {faqList.length > 0 && hasMoreAbout && (
                  <div className="pl-3 space-y-1.5 text-xs text-slate-600 border-l-2 border-[#fce7ea] mt-2 pt-1">
                    {faqList.map((f, i) => {
                      const qText = cleanQuestion(isBn ? f.q_bn : f.q);
                      if (!qText) return null;
                      const prefix = isBn
                        ? `${toBnDigit(moreAboutNumber)}.${toBnDigit(i + 1)}.`
                        : `${moreAboutNumber}.${i + 1}.`;
                      return (
                        <p key={i}>
                          <a
                            href={`#faq-${i + 1}`}
                            onClick={() => setInfoOpen(true)}
                            className="hover:text-[#8b1d41] transition block truncate"
                          >
                            {prefix} {qText}
                          </a>
                        </p>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </aside>

          <main className="lg:col-span-9 space-y-6">

            {/* Top Overview Box */}
            <div className="bg-white p-5 sm:p-7 rounded-2xl border border-slate-200/90 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-start">
              <div className="md:col-span-5 flex flex-col items-center justify-center space-y-3 w-full mx-auto">
                <img
                  src={item.image?.replace(/^\/public\//, '/')}
                  alt={`${displayName} — medicine box and packaging`}
                  title={`${displayName} — medicine box and packaging`}
                  className="w-full h-auto max-h-[360px] object-contain hover:scale-[1.03] transition-transform duration-300"
                  onError={(e: any) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = 'https://placehold.co/600x400/f1f5f9/64748b?text=' + encodeURIComponent(displayName);
                  }}
                />
                <p className="text-[11px] text-slate-500 font-medium text-center">
                  {displayGallery[0]?.caption || `${displayName} ${isBn ? 'প্যাকেজিং রেফারেন্স।' : 'packaging.'}`}
                </p>
              </div>

              <div className="md:col-span-7 space-y-3">
                <h2 className="text-[#721533] font-bold text-xl">{displayName}</h2>
                {(displayGeneric || displayPharma) && (
                  <div className="text-xs text-slate-500 font-medium">
                    {displayGeneric && <><strong>{isBn ? 'জেনেরিক:' : 'Generic:'}</strong> {displayGeneric}</>}
                    {displayGeneric && displayPharma && ' | '}
                    {displayPharma && <><strong>{isBn ? 'কোম্পানি:' : 'Pharma:'}</strong> {displayPharma}</>}
                  </div>
                )}
                {displayIntro && (
                  <RichBody value={displayIntro} className="text-sm text-slate-700 leading-relaxed" />
                )}
              </div>
            </div>

            {/* Section 1: Uses */}
            <section id="overview" className="scroll-mt-6 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                <span className="w-2 h-5 bg-[#8b1d41] rounded-full inline-block" />
                <span>{titleUses}</span>
              </h2>
              {displayUsesText && (
                <RichBody value={displayUsesText} className="text-xs sm:text-sm text-slate-600 leading-relaxed" />
              )}

              {Array.isArray(item.uses_items) && item.uses_items.length > 0 && (
                <div className="space-y-2 text-xs sm:text-sm text-slate-700 pt-1">
                  {item.uses_items.map((u, i) => {
                    const labelText = isBn ? (u.label_bn || '') : u.label;
                    const descText = isBn ? (u.text_bn || '') : u.text;
                    if (isBn && !labelText && !descText) return null;
                    if (!isBn && !labelText && !descText) return null;
                    return (
                      <div key={i} className="flex items-start gap-2.5 py-1">
                        <i className="fa-solid fa-circle-check text-[#8b1d41] mt-0.5 shrink-0" />
                        <div>{labelText && <strong>{labelText}: </strong>}{descText}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Section 2: Dosage */}
            <section id="dosage" className="scroll-mt-6 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                <span className="w-2 h-5 bg-[#8b1d41] rounded-full inline-block" />
                <span>{titleDosage}</span>
              </h2>
              {displayDosage && (
                <RichBody value={displayDosage} className="text-xs sm:text-sm text-slate-700 font-medium" />
              )}
              {(displayDosageAdmin || displayDosageTiming) && (
                <div className="space-y-3 text-xs sm:text-sm pt-1">
                  {displayDosageAdmin && (
                    <div className="py-1">
                      <strong className="text-slate-900 block mb-0.5 flex items-center gap-1.5">
                        <i className="fa-solid fa-glass-water text-[#8b1d41]" /> {isBn ? 'সেবন নির্দেশিকা:' : 'Administration:'}
                      </strong>
                      <RichBody value={displayDosageAdmin} className="text-slate-600 leading-relaxed" />
                    </div>
                  )}
                  {displayDosageTiming && (
                    <div className="py-1">
                      <strong className="text-slate-900 block mb-0.5 flex items-center gap-1.5">
                        <i className="fa-solid fa-clock text-[#8b1d41]" /> {isBn ? 'উপযুক্ত সময়:' : 'Optimal Timing:'}
                      </strong>
                      <RichBody value={displayDosageTiming} className="text-slate-600 leading-relaxed" />
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Section 3: Side Effects */}
            <section id="side-effects" className="scroll-mt-6 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                <span className="w-2 h-5 bg-[#8b1d41] rounded-full inline-block" />
                <span>{titleSideEffects}</span>
              </h2>
              {displaySideEffects && (
                <RichBody value={displaySideEffects} className="text-xs sm:text-sm text-slate-600 leading-relaxed" />
              )}
              {Array.isArray(item.side_effects_items) && item.side_effects_items.length > 0 && (
                <div className="space-y-2 text-xs sm:text-sm pt-1">
                  {item.side_effects_items.map((s, i) => {
                    const text = isBn
                      ? (typeof s === 'object' ? (s.text_bn || '') : '')
                      : (typeof s === 'object' ? (s.text || s.effect || '') : s);
                    if (isBn && !text) return null;
                    if (!isBn && !text) return null;
                    return (
                      <div key={i} className="flex items-center gap-2 py-0.5">
                        <i className="fa-solid fa-circle text-[6px] text-[#8b1d41]" />
                        <span className="font-semibold text-[#8b1d41]">{text}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Section 4: Warnings */}
            <section id="warnings" className="scroll-mt-6 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                <span className="w-2 h-5 bg-[#8b1d41] rounded-full inline-block" />
                <span>{titleWarnings}</span>
              </h2>
              {Array.isArray(item.warnings) && item.warnings.length > 0 && (
                <div className="space-y-3 text-xs sm:text-sm text-slate-700 pt-1">
                  {item.warnings.map((w, i) => {
                    const label = isBn ? (w.label_bn || '') : w.label;
                    const text = isBn ? (w.text_bn || '') : w.text;
                    if (isBn && !label && !text) return null;
                    if (!isBn && !label && !text) return null;
                    return (
                      <div key={i} className="flex items-start gap-2.5 py-1">
                        <WarningIcon icon={w.icon} />
                        <div className="flex-1 min-w-0">
                        {label ? <strong>{`${label}: `}</strong> : null}
                        {hasRichHtml(text) ? (
                          <div className="rich-content-view text-xs sm:text-sm text-slate-700" dangerouslySetInnerHTML={{ __html: text }} />
                        ) : (
                          <span>{text}</span>
                        )}
                      </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Section 5: Price */}
            {hasPrice && (
            <section id="price" className="scroll-mt-6 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-2 h-5 bg-[#8b1d41] rounded-full inline-block" />
                  <span>{titlePrice}</span>
                </h2>
                <span className="text-[11px] font-bold text-slate-600 bg-slate-100 border border-slate-200 px-3 py-1.5 sm:py-1 rounded-xl sm:rounded-full text-center shrink-0 leading-tight">
                  {displayPublishedDate}
                </span>
              </div>

              <div className="space-y-2.5 text-xs sm:text-sm text-slate-700 pt-1">
                {priceNotes.length > 0 ? (
                  priceNotes.map((n, i) => (
                    <div key={i} className="flex items-start gap-2.5 py-1">
                      <i className={`fa-solid ${priceRowIcon(n.label, i)} text-[#8b1d41] w-4 text-center mt-0.5`} />
                      <span>{'· '}{n.label ? <strong>{`${n.label}: `}</strong> : null}{isBn ? toBnDigit(n.text) : n.text}</span>
                    </div>
                  ))
                ) : (
                  <>
                    {item.price_per_tablet && (
                      <div className="flex items-center gap-2.5 py-1">
                        <i className="fa-solid fa-coins text-[#8b1d41] w-4 text-center" />
                        <span><strong>{isBn ? 'প্রতি ট্যাবলেটের মূল্য:' : 'Price per Tablet:'}</strong> {isBn ? toBnDigit(item.price_per_tablet) : item.price_per_tablet}</span>
                      </div>
                    )}
                    {item.price_per_strip && (
                      <div className="flex items-center gap-2.5 py-1">
                        <i className="fa-solid fa-tablets text-[#8b1d41] w-4 text-center" />
                        <span><strong>{isBn ? 'প্রতি পাতার মূল্য:' : 'Price per Strip:'}</strong> {isBn ? toBnDigit(item.price_per_strip) : item.price_per_strip}</span>
                      </div>
                    )}
                    {(item.price_manufacturer || item.pharma) && (
                      <div className="flex items-center gap-2.5 py-1">
                        <i className="fa-solid fa-industry text-[#8b1d41] w-4 text-center" />
                        <span><strong>{isBn ? 'প্রস্তুতকারক কোম্পানি:' : 'Manufacturer:'}</strong> {displayPharma || item.price_manufacturer}</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </section>
            )}

            {/* Medical Reviewer Profile */}
            {item.author && (
              <section id="author" className="scroll-mt-6 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-2 h-4 bg-[#8b1d41] rounded-full inline-block" />
                    <span>{titleAuthor}</span>
                  </h3>
                </div>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5 text-left w-full sm:w-auto">
                    <img src={item.author.img || 'https://ui-avatars.com/api/?name=Dr.+Aysha+Siddika&background=881337&color=fff&size=160'} alt={`${authorName} — dental specialist at Tech Dental`} title={`${authorName} — dental specialist at Tech Dental`} className="w-12 h-12 rounded-full object-cover shrink-0 ring-2 ring-[#fdf2f4] shadow-2xs mt-0.5" />
                    <div className="space-y-1 text-xs">
                      <h4 className="font-extrabold text-slate-900 text-sm">
                        {authorName}
                      </h4>
                      <p className="text-slate-600 font-medium text-[11px] leading-relaxed">
                        {authorBio}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-start gap-1 shrink-0 w-full sm:w-auto pt-3 sm:pt-0 text-[11px] text-slate-600">
                    <div className="flex items-center gap-1.5 w-full">
                      <i className="fa-solid fa-circle-check text-[#8b1d41] w-4 text-center shrink-0" />
                      <span className="inline-block">
                        {isBn ? 'পর্যালোচনা করেছেন: ' : 'Reviewed by: '}
                        <strong className="text-slate-900 font-semibold">
                          {authorReviewedBy}
                        </strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 w-full">
                      <i className="fa-regular fa-clock text-[#8b1d41] w-4 text-center shrink-0" />
                      <span className="inline-block">
                        {isBn ? 'সর্বশেষ হালনাগাদ: ' : 'Last Updated: '}
                        <strong className="text-slate-900 font-semibold">{currentLastUpdated(isBn)}</strong>
                      </span>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Additional Information Accordion (Bottom SEO Box) */}
            {hasMoreAbout && (
            <div id="more-about" className="border border-slate-200 rounded-2xl bg-white shadow-xs overflow-hidden scroll-mt-6 mb-6">
              <button
                type="button"
                onClick={() => setInfoOpen(!infoOpen)}
                aria-expanded={infoOpen}
                className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left focus:outline-none cursor-pointer hover:bg-slate-50/70 transition-colors"
              >
                <span className="flex items-center gap-2.5 text-sm sm:text-[15px] text-slate-900 font-bold leading-tight">
                  <span className="h-4 w-1 rounded-full bg-[#8b1d41] inline-block shrink-0" />
                  <span>{displaySeoTitle}</span>
                </span>
                <ChevronDown className={`w-4 h-4 text-slate-500 transform transition-transform duration-300 flex-shrink-0 ${infoOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Always rendered so crawlers can read the More About links; hidden visually until opened. */}
              <div className="border-t border-slate-100 px-4 sm:px-5 py-5 bg-slate-50/50 space-y-4" hidden={!infoOpen}>
                  {/* One minimal card per H2 SEO section */}
                  {seoSections.map((section, i) => (
                    <section
                      key={`seo-${i}`}
                      className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                    >
                      {section.title && (
                        <h3 className="mb-3 flex items-start gap-2.5 text-[15px] sm:text-base font-extrabold leading-snug text-slate-900">
                          <span className="mt-[5px] h-3.5 w-1 shrink-0 rounded-full bg-[#8b1d41]" />
                          <span>{section.title}</span>
                        </h3>
                      )}
                      {section.html && (
                        <div
                          className="more-about-content rich-content-view seo-content-view text-xs sm:text-sm text-slate-600 leading-relaxed"
                          dangerouslySetInnerHTML={{ __html: section.html }}
                        />
                      )}
                    </section>
                  ))}

                  {/* Product photos — inside More About, before the FAQ */}
                  {displayGallery.length > 0 && (
                    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                      <h3 className="mb-4 flex items-center gap-2.5 text-sm font-bold text-slate-900 uppercase tracking-wider">
                        <span className="w-1 h-4 bg-[#8b1d41] rounded-full inline-block" />
                        <span>{titleGallery}</span>
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {displayGallery.map((g, i) => (
                          <div key={i} className="flex flex-col items-center text-center space-y-2">
                            <div className="w-full h-48 sm:h-56 bg-slate-50 border border-slate-200/80 rounded-xl p-3 flex items-center justify-center overflow-hidden">
                              <img src={g.src} alt={g.caption || `${displayName} — medicine packaging photo ${i + 1}`} title={g.caption || `${displayName} — medicine packaging photo ${i + 1}`} className="max-h-full max-w-full object-contain" />
                            </div>
                            <p className="text-[11px] text-slate-500 font-medium">{displayName}</p>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Frequently Asked Questions — its own clean card */}
                  {faqList.length > 0 && (
                    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                      <h3 className="flex items-center gap-2.5 text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">
                        <span className="w-1 h-4 bg-[#8b1d41] rounded-full inline-block" />
                        <span>{titleFaq}</span>
                      </h3>

                      <div className="divide-y divide-slate-100">
                        {faqList.map((f, i) => {
                          const qText = cleanQuestion(isBn ? f.q_bn : f.q);
                          const aText = isBn ? (f.a_bn || '') : f.a;
                          if (!qText) return null;
                          return (
                            <div key={i} id={`faq-${i + 1}`} className="space-y-1.5 py-3.5 first:pt-0 last:pb-0 scroll-mt-6">
                              <h4 className="font-bold text-sm sm:text-[15px] text-slate-900 leading-snug">
                                <span className="text-[#8b1d41] font-extrabold mr-1.5">{isBn ? 'প্রশ্ন:' : 'Q:'}</span>
                                <span>{qText}</span>
                              </h4>
                              {aText && (
                                <RichBody value={aText} className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-0.5" />
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {authorDisclaimer && (
                        <div className="mt-5 pt-4 border-t border-slate-100 bg-slate-50/70 p-4 rounded-xl text-center">
                          <p className="text-[11px] sm:text-xs text-slate-500 italic leading-relaxed">
                            {authorDisclaimer}
                          </p>
                        </div>
                      )}
                    </section>
                  )}
                </div>
            </div>
            )}
          </main>
        </div>
      </div>

      <GlobalFooter hideCtaStrip={true} />
    </div>
  );
}

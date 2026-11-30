import React, { useState, useMemo, useEffect, useRef } from "react";
import { usePage } from "@inertiajs/react";
import { ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import { TopHeader } from "@/components/TopHeader";
import { GlobalFooter } from "@/Components/GlobalFooter";
import Seo from "@/Components/Seo";
import { plainText } from "@/utils/plainText";
import { imageAlt } from "@/utils/imageAlt";
import { WHATSAPP_URL, BOOKING_URL } from "@/utils/contact";
import type { PageProps } from '@inertiajs/core';

interface ServiceItem {
  id: number;
  slug: string;
  slug_bn?: string;
  title: string;
  title_bn?: string;
  category?: string;
  price: string;
  price_suffix: string;
  short_desc: string;
  short_desc_bn?: string;
  hero_main: string;
  hero_thumbs: string[];
  features: { title: string; sub: string }[];
  pricing_cards: { img: string; title: string; title_bn?: string; price: string; note?: string; popular?: boolean }[];
  results: string[];
  details_heading: string;
  details_heading_bn?: string;
  details_html: string;
  details_html_bn?: string;
  seo_images: string[];
  faqs: { q: string; a: string }[];
  faqs_bn?: { q: string; a: string }[];
  reviews: { stars: number; text: string; by: string }[];
  seo_title?: string;
  seo_title_bn?: string;
  meta_desc?: string;
  meta_desc_bn?: string;
  canonical_url?: string;
  robots_index?: boolean;
  robots_follow?: boolean;
  schema_type?: string;
  schema_json?: string;
}

interface Props extends PageProps {
  item: ServiceItem;
  doctors: any[];
  locations: any[];
  related: ServiceItem[];
  nav_menu?: any;
  is_bn?: boolean;
  language_urls?: { en: string; bn: string | null };
}

const BN_FEATURE_TITLES: Record<string, string> = {
  'Comfortable': 'আরামদায়ক',
  'Treatment Time': 'চিকিৎসার সময়',
  'SUCCESS RATE': 'সফলতার হার',
  'PRESERVATION': 'দাঁত সংরক্ষণ',
  'Aesthetic Result': 'সৌন্দর্য ফলাফল',
  'Durability': 'স্থায়িত্ব',
  'Warranty': 'ওয়ারেন্টি',
  'CONVENIENCE': 'সুবিধা',
  'PROTECTION': 'সুরক্ষা',
  'Durability & Protection': 'স্থায়িত্ব ও সুরক্ষা',
  'Premium Quality': 'প্রিমিয়াম মান',
  'ORAL HEALTH BENEFITS': 'মুখের স্বাস্থ্য উপকারিতা',
  'RECOMMENDED FREQUENCY': 'প্রস্তাবিত সময়',
  'Procedure': 'চিকিৎসা পদ্ধতি',
  'Visits': 'ভিজিট',
  'Success Rate': 'সফলতার হার',
  'Highest Hygiene': 'সর্বোচ্চ পরিচ্ছন্নতা',
  'PROCEDURE SAFETY': 'প্রক্রিয়ার নিরাপত্তা',
};

const BN_FEATURE_SUBS: Record<string, string> = {
  'Pain-free Care': 'ব্যথামুক্ত সেবা',
  '3–6 Months Full Process': '৩–৬ মাসে সম্পূর্ণ প্রক্রিয়া',
  '98%': '৯৮%',
  'Bone Protection': 'হাড়ের সুরক্ষা',
  'Matches Natural Teeth Perfectly': 'প্রাকৃতিক দাঁতের সাথে নিখুঁত মিল',
  '3–5 days': '৩–৫ দিন',
  'Unbreakable & Flexible Strength': 'ভাঙনরোধী ও নমনীয় শক্তি',
  '2–5 Years Limited Warranty': '২–৫ বছরের সীমিত ওয়ারেন্টি',
  'Blends Naturally with Gums': 'মাড়ির সাথে প্রাকৃতিকভাবে মিশে যায়',
  '3–5 Days': '৩–৫ দিন',
  'Restores Natural Shape & Color': 'স্বাভাবিক আকৃতি ও রঙ ফিরিয়ে দেয়',
  '1 to 3 Working Days': '১–৩ কর্মদিবস',
  '10–15 Years Long Lasting': '১০–১৫ বছর দীর্ঘস্থায়ী',
  '2-Year Service Warranty': '২ বছরের সার্ভিস ওয়ারেন্টি',
  'Blends Seamlessly with Real Teeth': 'আসল দাঁতের সাথে অনায়াসে মিশে যায়',
  '2–3 Days': '২–৩ দিন',
  '10–15 Years Reliable Support': '১০–১৫ বছর নির্ভরযোগ্য সহায়তা',
  '5–10 Years Limited Warranty': '৫–১০ বছরের সীমিত ওয়ারেন্টি',
  'Ultra-Natural Translucent Finish': 'অতি প্রাকৃতিক স্বচ্ছ ফিনিশ',
  '15–20 Years': '১৫–২০ বছর',
  '10–15 Years Limited Warranty': '১০–১৫ বছরের সীমিত ওয়ারেন্টি',
  'Preserves Natural Jaw Alignment': 'চোয়ালের স্বাভাবিক অবস্থান রক্ষা করে',
  '30–60 Minutes / 1 Day Only': '৩০–৬০ মিনিট / মাত্র ১ দিন',
  'Permanent Relief & Solution': 'স্থায়ী উপশম ও সমাধান',
  'Post-Extraction Care Support': 'এক্সট্রাকশনের পর যত্ন ও সহায়তা',
  'Aligns Natural Teeth & Jaw': 'দাঁত ও চোয়ালের স্বাভাবিক অবস্থান ঠিক করে',
  '6–24 Months (Depends on Case)': '৬–২৪ মাস (রোগীর অবস্থার ওপর নির্ভরশীল)',
  'Permanent Smile Correction': 'স্থায়ী হাসি সংশোধন',
  'Life-long Post-Care Support': 'আজীবন পরবর্তী যত্ন ও সহায়তা',
  'Matches Natural Tooth Color': 'প্রাকৃতিক দাঁতের রঙের সাথে মিল',
  '30–60 Minutes': '৩০–৬০ মিনিট',
  '5–10 Years Long Lasting': '৫–১০ বছর দীর্ঘস্থায়ী',
  '1-Year Service Warranty': '১ বছরের সার্ভিস ওয়ারেন্টি',
  '1 Hours / 1 Day Only': '১ ঘণ্টা / মাত্র ১ দিন',
  '2-Year, 2 Times Replacement': '২ বছর, ২ বার প্রতিস্থাপন',
  'Virtually Invisible & Discreet': 'প্রায় অদৃশ্য ও অস্পষ্ট',
  '6–18 Months (Varies)': '৬–১৮ মাস (ভিন্ন হতে পারে)',
  'Removable & Comfortable': 'খুলে ফেলা যায় ও আরামদায়ক',
  '100% Removable for Eating & Brushing': 'খাওয়া ও ব্রাশের জন্য ১০০% খোলা যায়',
  'Superior Translucency & Natural Look': 'উন্নত স্বচ্ছতা ও প্রাকৃতিক রূপ',
  '2 Sessions (Typically 7–10 Days)': '২ সেশন (সাধারণত ৭–১০ দিন)',
  '10–15 Years High Strength': '১০–১৫ বছর উচ্চ শক্তি',
  'Restores Full Biting & Chewing Power': 'সম্পূর্ণ কামড় ও চিবানোর ক্ষমতা ফিরিয়ে দেয়',
  'Nearly Invisible Aligners Available': 'প্রায় অদৃশ্য অ্যালাইনার পাওয়া যায়',
  '6–18 Months on Average': 'গড়ে ৬–১৮ মাস',
  'Long-Lasting Permanent Correction': 'দীর্ঘস্থায়ী স্থায়ী সংশোধন',
  'Lifelike & Natural Tooth Appearance': 'প্রাণবন্ত ও প্রাকৃতিক দাঁতের চেহারা',
  '2 Visits for a Custom Precision Fit': 'নিখুঁত ফিটের জন্য ২ ভিজিট',
  'Strengthens Teeth for 10-15+ Years': '১০–১৫+ বছর দাঁতকে শক্তিশালী রাখে',
  'Crafted from Zirconia & E.max': 'জিরকোনিয়া ও ই-ম্যাক্স দিয়ে তৈরি',
  'Removes Stains & Restores Shine': 'দাগ দূর করে উজ্জ্বলতা ফিরিয়ে দেয়',
  '30–45 Minutes': '৩০–৪৫ মিনিট',
  'Prevents Gum Disease & Bad Breath': 'মাড়ির রোগ ও মুখের দুর্গন্ধ প্রতিরোধ করে',
  'Every 6–12 Months': 'প্রতি ৬–১২ মাসে',
  'Preserves Natural Facial Structure': 'মুখের স্বাভাবিক গঠন রক্ষা করে',
  'Permanent Solution (with Implant/Bridge)': 'স্থায়ী সমাধান (ইমপ্লান্ট/ব্রিজসহ)',
  'Post-Extraction Care & Support': 'এক্সট্রাকশনের পর যত্ন ও সহায়তা',
  '7–10 Years Long Lasting': '৭–১০ বছর দীর্ঘস্থায়ী',
  '1-Year Quality Guarantee': '১ বছরের মানের নিশ্চয়তা',
  'PAIN-FREE TREATMENT': 'ব্যথামুক্ত চিকিৎসা',
  '1–2 SESSIONS ONLY': 'মাত্র ১–২ সেশন',
  'LIFETIME SUCCESS': 'আজীবন সফলতা',
  '100% STERILE TOOLS': '১০০% জীবাণুমুক্ত যন্ত্র',
  '4 to 8 Shades Whiter Smile': '৪–৮ শেড উজ্জ্বল হাসি',
  '45–60 Minutes': '৪৫–৬০ মিনিট',
  '6 Months to 2 Years': '৬ মাস থেকে ২ বছর',
  'Enamel Safe & Pain-Free': 'এনামেলের জন্য নিরাপদ ও ব্যথামুক্ত',
};

const bnFeatureTitle = (text: string) => BN_FEATURE_TITLES[text] || text;
const bnFeatureSub = (text: string) => BN_FEATURE_SUBS[text] || text;

export default function ServicesPublicSingle({
  item,
  doctors = [],
  locations = [],
  related = [],
  nav_menu,
  is_bn = false,
  language_urls,
}: Props) {
  const page = usePage();
  const siteUrl = String((page.props as any)?.site_url || 'https://techdentalcare.com').replace(/\/+$/, '');
  const isBn = Boolean(is_bn);

  const [selectedBranch, setSelectedBranch] = useState("");
  const [seoOpen, setSeoOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [slideIndex, setSlideIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [lightbox, setLightbox] = useState<{ images: string[]; index: number } | null>(null);
  const heroTouchX = useRef<number | null>(null);
  const lightboxTouchX = useRef<number | null>(null);

  const galleryKey = (path: string) => path
    .split('/')
    .pop()!
    .toLowerCase()
    .replace(/-\d+x\d+(?=\.[a-z0-9]+$)/, '');

  const heroImages = Array.from(
    new Map(
      [item?.hero_main, ...(Array.isArray(item?.hero_thumbs) ? item!.hero_thumbs : [])]
        .filter(Boolean)
        .map((path) => [galleryKey(path as string), path as string]),
    ).values(),
  );

  // Hero carousel autoplay, paused on hover, inside the lightbox and for
  // visitors who prefer reduced motion.
  useEffect(() => {
    if (heroPaused || lightbox || heroImages.length < 2) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % heroImages.length);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [heroPaused, lightbox, heroImages.length]);

  // Lightbox: keyboard navigation (Esc / arrows) and background scroll lock.
  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightbox(null);
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        setLightbox((current) => {
          if (!current) return current;
          const step = event.key === 'ArrowRight' ? 1 : -1;
          return { ...current, index: (current.index + step + current.images.length) % current.images.length };
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [lightbox]);

  if (!item) return null;

  const L = isBn
    ? {
        details: 'বিস্তারিত',
        doctors: 'ডাক্তার',
        branches: 'শাখা',
        review: 'রিভিউ',
        faq: 'প্রশ্ন',
        book: 'অ্যাপয়েন্টমেন্ট নিন',
        whatsapp: 'হোয়াটসঅ্যাপ',
        popular: 'জনপ্রিয়',
        results: 'বাস্তব রোগীর ফলাফল',
        faqHeading: 'সচরাচর জিজ্ঞাসিত প্রশ্ন (FAQ)',
        startingPrice: 'শুরুর মূল্য',
        category: 'ডেন্টাল',
        moreAbout: 'সম্পর্কে আরও জানুন',
        demoNote: 'ডেমো মূল্য, প্রয়োজনে সম্পাদনা করুন',
        detailTab: 'বিস্তারিত',
      }
    : {
        details: 'Details',
        doctors: 'Doctors',
        branches: 'Branches',
        review: 'Review',
        faq: 'FAQ',
        book: 'Book Appointment',
        whatsapp: 'WhatsApp',
        popular: 'Popular',
        results: 'Real cases',
        faqHeading: 'Frequently Asked Questions (FAQ)',
        startingPrice: 'Starting Price',
        category: item.category || 'Dental',
        moreAbout: 'More About',
        demoNote: 'Demo price, edit as needed',
        detailTab: 'Details',
      };

  const title = isBn ? (item.title_bn || item.title) : item.title;
  const shortDesc = isBn
    ? (item.short_desc_bn || item.meta_desc_bn || item.short_desc)
    : item.short_desc;
  const detailsHeading = isBn
    ? (item.details_heading_bn || `${title} সম্পর্কে আরও জানুন`)
    : (item.details_heading || `More About ${title}`);
  const detailsHtml = isBn ? (item.details_html_bn || item.details_html) : item.details_html;

  // The legacy service body starts with the short description paragraph on the
  // English site, so keep it inside "More About" instead of repeating it above.
  const detailsLead = !isBn && String(item.short_desc || '').trim() ? String(item.short_desc).trim() : '';
  const detailsBody = detailsLead
    ? `<p>${detailsLead.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>${detailsHtml}`
    : detailsHtml;

  // Dynamic item data from database — no fallback to hardcoded mock arrays on deletion
  const features = (Array.isArray(item.features) ? item.features : []).map((f) =>
    isBn ? { title: bnFeatureTitle(f.title), sub: bnFeatureSub(f.sub) } : f
  );
  const pricingCards = (Array.isArray(item.pricing_cards) ? item.pricing_cards : []).map((card) => {
    if (!isBn) return card;
    // Use the real Bangla treatment name when available; never rewrite a real
    // treatment name into a synthetic "Basic/Standard/Premium" tier.
    return { ...card, title: card.title_bn || card.title };
  });
  const results = Array.isArray(item.results) ? item.results : [];
  const reviews = Array.isArray(item.reviews) ? item.reviews : [];
  const faqs = isBn
    ? (Array.isArray(item.faqs_bn) && item.faqs_bn.length ? item.faqs_bn : (Array.isArray(item.faqs) ? item.faqs : []))
    : (Array.isArray(item.faqs) ? item.faqs : []);

  const shortName = (() => {
    const heading = isBn
      ? (item.details_heading_bn || `${title} সম্পর্কে আরও জানুন`)
      : (item.details_heading || item.title || 'Treatment');
    return heading
      .replace(/^More About\s+/i, '')
      .replace(/\s*সম্পর্কে আরও জানুন\s*$/, '')
      .trim();
  })();

  const pricingHeading = isBn
    ? `${shortName} এর ধরন ও মূল্য`
    : `Types of ${shortName} with prices`;

  const pagePath = isBn
    ? `/bn/service/${item.slug_bn || item.slug}`
    : `/service/${item.slug}`;
  const pageTitle = isBn
    ? (item.seo_title_bn || title)
    : (item.seo_title || title);
  const pageDesc = isBn
    ? (item.meta_desc_bn || item.short_desc_bn || item.short_desc || '')
    : (item.meta_desc || item.short_desc || `Learn more about ${item.title} at Tech Dental Care. Specialist dental treatments with modern equipment in Dhaka.`);
  const pageRobots = `${item.robots_index !== false ? 'index' : 'noindex'}, ${item.robots_follow !== false ? 'follow' : 'nofollow'}`;

  const alternates = {
    en: `${siteUrl}/service/${item.slug}`,
    ...(item.slug_bn ? { bn: `${siteUrl}/bn/service/${item.slug_bn}` } : {}),
    'x-default': `${siteUrl}/service/${item.slug}`,
  };

  const serviceJsonLd = useMemo(() => {
    const url = `${siteUrl}${pagePath}`;
    const graph: any[] = [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        "name": title,
        "description": pageDesc,
        "serviceType": shortName,
        "url": url,
        ...(item.hero_main ? { "image": `${siteUrl}${item.hero_main}` } : {}),
        "provider": {
          "@type": "Dentist",
          "name": "Tech Dental Care",
          "url": siteUrl,
          "telephone": "+8809638000505",
          "address": {
            "@type": "PostalAddress",
            "streetAddress": "827 (2nd Floor), Shewrapara, Begum Rokeya Sarani",
            "addressLocality": "Mirpur, Dhaka",
            "postalCode": "1216",
            "addressCountry": "BD",
          },
        },
        "areaServed": { "@type": "City", "name": "Dhaka" },
        "offers": {
          "@type": "Offer",
          "priceCurrency": "BDT",
          ...((item.price || '').replace(/[^\d]/g, '') ? { "price": (item.price || '').replace(/[^\d]/g, '') } : {}),
          "availability": "https://schema.org/InStock",
          "url": url,
        },
      },
    ];

    if (faqs.filter((f) => f.q).length > 0) {
      graph.push({
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        "mainEntity": faqs.filter((f) => f.q).map((f) => ({
          "@type": "Question",
          "name": f.q,
          "acceptedAnswer": { "@type": "Answer", "text": plainText(f.a) },
        })),
      });
    }

    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": isBn ? 'হোম' : 'Home', "item": siteUrl },
        { "@type": "ListItem", "position": 2, "name": isBn ? 'সেবাসমূহ' : 'Services', "item": `${siteUrl}${isBn ? '/bn/services' : '/our-services'}` },
        { "@type": "ListItem", "position": 3, "name": title, "item": url },
      ],
    });

    return { "@context": "https://schema.org", "@graph": graph };
  }, [isBn, title, shortName, pageDesc, pagePath, faqs, item, siteUrl]);

  return (
    <div className="min-h-screen antialiased" style={{ fontFamily: "'Inter', 'SolaimanLipi', 'Noto Sans Bengali', 'Hind Siliguri', sans-serif", background: '#F8F9FC', color: '#1B1220' }}>
      <Seo
        title={pageTitle}
        description={pageDesc}
        path={pagePath}
        image={item.hero_main}
        type="website"
        robots={pageRobots}
        alternates={alternates}
        schema={serviceJsonLd}
        noSuffix={isBn}
      />

      {/* 1. Header with Brand & Synchronized Branch Selector & Navigation Drawer */}
      <TopHeader
        locations={locations.length ? locations : []}
        selectedBranch={selectedBranch}
        onBranchChange={setSelectedBranch}
        navMenu={nav_menu}
        showLanguageSwitcher={true}
        languageUrls={language_urls}
      />

      {/* HERO SECTION */}
      <section
        className="w-full px-5 pb-10 pt-7 lg:px-10 lg:pb-16 lg:pt-[72px]"
        style={{ background: '#5B1233', color: '#fff' }}
      >
        <div className="mx-auto grid max-w-[1100px] grid-cols-1 gap-7 lg:grid-cols-[1.1fr_.9fr] lg:items-center lg:gap-14">
          <div>
            <p className="m-0 text-[13px] font-bold uppercase tracking-[0.08em]" style={{ color: '#F9B4C2' }}>
              {L.category}
            </p>
            <h1
              className="mb-3.5 mt-2.5 font-bold leading-[1.05] tracking-[-0.01em]"
              style={{ fontSize: 'clamp(34px, 5.6vw, 58px)' }}
            >
              {title}
            </h1>
            <p className="mb-5 max-w-[460px] text-[17px] leading-relaxed" style={{ color: '#F3D5DC' }}>
              {shortDesc || `Advanced ${shortName || 'dental care'} with modern equipment and specialist dentists at Tech Dental, Dhaka.`}
            </p>
            <div className="mb-6 flex items-baseline gap-2.5">
              <b className="font-bold leading-none" style={{ fontSize: 'clamp(34px, 5vw, 46px)' }}>
                {item.price || '৳ 35,000'}
              </b>
              <span className="text-sm" style={{ color: '#F3D5DC' }}>
                {isBn ? L.startingPrice : (item.price_suffix || L.startingPrice)}
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={BOOKING_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[52px] flex-1 items-center justify-center rounded-full px-7 text-base font-bold text-white transition hover:brightness-110 sm:flex-none"
                style={{ background: '#E11D48' }}
              >
                {L.book}
              </a>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[52px] flex-1 items-center justify-center rounded-full px-7 text-base font-bold text-white transition hover:brightness-110 sm:flex-none"
                style={{ background: '#0F766E' }}
              >
                {L.whatsapp}
              </a>
            </div>
          </div>

          {heroImages.length > 0 && (
            <div
              className="mx-auto w-full max-w-[460px] lg:mx-0 lg:ml-auto"
              aria-roledescription="carousel"
              aria-label={`${title} photos`}
            >
              <div
                className="relative w-full cursor-zoom-in overflow-hidden rounded-xl"
                style={{ aspectRatio: '1 / 1', background: '#7F1D45' }}
                onMouseEnter={() => setHeroPaused(true)}
                onMouseLeave={() => setHeroPaused(false)}
                onTouchStart={(event) => {
                  heroTouchX.current = event.touches[0].clientX;
                  setHeroPaused(true);
                }}
                onTouchEnd={(event) => {
                  if (heroTouchX.current !== null) {
                    const delta = event.changedTouches[0].clientX - heroTouchX.current;
                    if (Math.abs(delta) > 40) {
                      setSlideIndex((prev) => (prev + (delta < 0 ? 1 : -1) + heroImages.length) % heroImages.length);
                    }
                  }
                  heroTouchX.current = null;
                  setHeroPaused(false);
                }}
              >
                <div
                  className="flex h-full"
                  style={{
                    transform: `translateX(-${slideIndex * 100}%)`,
                    transition: 'transform .6s cubic-bezier(.2,.7,.2,1)',
                  }}
                >
                  {heroImages.map((img, i) => (
                    <img
                      key={img}
                      src={img}
                      alt={imageAlt(img, `${title} — treatment photo ${i + 1} at Tech Dental`)}
                      title={imageAlt(img, `${title} — treatment photo ${i + 1} at Tech Dental`)}
                      className="h-full w-full flex-none object-cover"
                      loading={i === 0 ? 'eager' : 'lazy'}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setLightbox({ images: heroImages, index: slideIndex })}
                  className="absolute inset-0 h-full w-full cursor-zoom-in"
                  aria-label={`Enlarge ${title} photo`}
                />
                <span
                  className="pointer-events-none absolute bottom-3 right-3 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  style={{ background: 'rgba(27,18,32,.6)' }}
                >
                  {slideIndex + 1} / {heroImages.length} · Tap to enlarge
                </span>
              </div>
              {heroImages.length > 1 && (
                <div className="mt-3.5 flex justify-center gap-2">
                  {heroImages.map((img, i) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => setSlideIndex(i)}
                      aria-label={`Show photo ${i + 1}`}
                      aria-current={slideIndex === i}
                      className="relative h-2 rounded-full p-0 transition-all duration-300 after:absolute after:-inset-x-1 after:-inset-y-[18px] after:content-['']"
                      style={{
                        width: slideIndex === i ? 24 : 8,
                        background: slideIndex === i ? '#F9B4C2' : 'rgba(243,213,220,.45)',
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <main className="mx-auto max-w-[1100px] px-5 pb-6">
        {/* INFO CARDS */}
        {features.length > 0 && (
          <div className="relative mt-5 grid grid-cols-2 gap-2.5 lg:-mt-9 lg:grid-cols-4 lg:gap-4">
            {features.map((f, i) => (
              <div
                key={i}
                className="rounded-2xl bg-white p-4"
                style={{ boxShadow: '0 8px 24px rgba(91,18,51,.08)' }}
              >
                <b className="block text-[15px] font-bold leading-snug">{f.title}</b>
                <span className="text-sm leading-snug" style={{ color: '#5B6475' }}>{f.sub}</span>
              </div>
            ))}
          </div>
        )}

        {/* PRICING SECTION */}
        {pricingCards.length > 0 && (
          <>
            <h2
              className="mb-4 mt-11 text-center font-bold leading-tight"
              style={{ fontSize: 'clamp(28px, 4vw, 40px)' }}
            >
              {pricingHeading}
            </h2>
            <div
              className="mx-auto max-w-[800px] overflow-hidden rounded-[20px] bg-white"
              style={{ boxShadow: '0 8px 24px rgba(91,18,51,.08)' }}
            >
              {pricingCards.map((card, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-3 border-b px-5 py-5 last:border-b-0 lg:px-7 lg:py-6"
                  style={{
                    borderColor: '#F1E2E6',
                    background: card.popular ? '#FDE4E8' : undefined,
                  }}
                >
                  <div>
                    <b className="text-[17px] font-bold">{card.title}</b>
                    {card.popular && (
                      <small className="block text-xs font-bold" style={{ color: '#BE123C' }}>{L.popular}</small>
                    )}
                    {card.note && (
                      <small className="block text-xs font-semibold" style={{ color: '#5B6475' }}>{card.note}</small>
                    )}
                  </div>
                  <span className="whitespace-nowrap text-2xl font-bold lg:text-[26px]" style={{ color: '#BE123C' }}>
                    {card.price}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}

        {/* RESULTS SECTION */}
        {results.length > 0 && (
          <>
            <h2
              className="mb-4 mt-11 font-bold leading-tight"
              style={{ fontSize: 'clamp(28px, 4vw, 40px)' }}
            >
              {L.results}
            </h2>
            <div
              className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0"
              style={{ scrollSnapType: 'x mandatory' }}
            >
              {results.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setLightbox({ images: results, index: i })}
                  className="relative aspect-[4/3] w-[min(280px,80%)] flex-none cursor-zoom-in overflow-hidden rounded-[20px] lg:w-auto"
                  style={{ background: '#FDE4E8', scrollSnapAlign: 'start' }}
                  aria-label={`Enlarge ${title} real case ${i + 1}`}
                >
                  <img
                    src={img}
                    alt={imageAlt(img, `${title} before and after result ${i + 1} at Tech Dental`)}
                    title={imageAlt(img, `${title} before and after result ${i + 1} at Tech Dental`)}
                    className="h-full w-full object-contain"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          </>
        )}
      </main>

      {/* LIGHTBOX */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          className="fixed inset-0 z-[100] flex items-center justify-center px-3 pb-12 pt-14"
          style={{ background: 'rgba(27,18,32,.92)' }}
          onClick={(event) => {
            if (event.target === event.currentTarget) setLightbox(null);
          }}
        >
          <img
            src={lightbox.images[lightbox.index]}
            alt={imageAlt(lightbox.images[lightbox.index], `${title} — enlarged photo ${lightbox.index + 1} at Tech Dental`)}
            title={imageAlt(lightbox.images[lightbox.index], `${title} — enlarged photo ${lightbox.index + 1} at Tech Dental`)}
            className="max-h-full max-w-full rounded-lg object-contain"
            style={{ touchAction: 'pan-y' }}
            onClick={(event) => event.stopPropagation()}
            onTouchStart={(event) => { lightboxTouchX.current = event.touches[0].clientX; }}
            onTouchEnd={(event) => {
              if (lightboxTouchX.current === null) return;
              const delta = event.changedTouches[0].clientX - lightboxTouchX.current;
              if (Math.abs(delta) > 40) {
                setLightbox((current) => current
                  ? { ...current, index: (current.index + (delta < 0 ? 1 : -1) + current.images.length) % current.images.length }
                  : current);
              }
              lightboxTouchX.current = null;
            }}
          />
          <button
            type="button"
            onClick={() => setLightbox(null)}
            className="absolute right-2.5 top-2.5 flex h-12 w-12 items-center justify-center rounded-full text-white transition hover:bg-white/25"
            style={{ background: 'rgba(255,255,255,.14)' }}
            aria-label="Close photo viewer"
          >
            <X size={24} />
          </button>
          <button
            type="button"
            onClick={() => setLightbox((current) => current
              ? { ...current, index: (current.index - 1 + current.images.length) % current.images.length }
              : current)}
            className="absolute left-2.5 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full text-white transition hover:bg-white/25"
            style={{ background: 'rgba(255,255,255,.14)' }}
            aria-label="Previous photo"
          >
            <ChevronLeft size={28} />
          </button>
          <button
            type="button"
            onClick={() => setLightbox((current) => current
              ? { ...current, index: (current.index + 1) % current.images.length }
              : current)}
            className="absolute right-2.5 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full text-white transition hover:bg-white/25"
            style={{ background: 'rgba(255,255,255,.14)' }}
            aria-label="Next photo"
          >
            <ChevronRight size={28} />
          </button>
          <div className="absolute bottom-3.5 left-0 right-0 text-center text-sm" style={{ color: '#F3D5DC' }}>
            {lightbox.index + 1} / {lightbox.images.length}
          </div>
        </div>
      )}

      {/* SEO CONTENT SECTION (Tabbed Accordion) */}
      <section className="mt-10 pb-10">
        <div className="mx-auto w-full max-w-[1100px] px-5">
          <div className="w-full bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">

            {/* Accordion Toggle Header */}
            <button
              type="button"
              onClick={() => setSeoOpen(!seoOpen)}
              aria-expanded={seoOpen}
              className="w-full flex justify-between items-center p-4 sm:p-5 focus:outline-none hover:bg-gray-50 transition cursor-pointer gap-3"
            >
              <span className="font-bold text-gray-900 text-left text-sm sm:text-base md:text-lg">
                {detailsHeading}
              </span>
              <ChevronDown
                className={`w-5 h-5 text-gray-500 transform transition-transform duration-300 shrink-0 ${seoOpen ? 'rotate-180' : ''
                  }`}
              />
            </button>

            {/* Always in the DOM (hidden when collapsed) so the SEO body and
                every FAQ answer stay crawlable. */}
            <div
              hidden={!seoOpen}
              className="p-6 sm:p-8 border-t border-gray-100 animate-in fade-in duration-200"
            >
                <div className="w-full text-gray-700 text-sm sm:text-base leading-relaxed">
                  {detailsBody ? (
                    <div
                      className="more-about-content rich-content-view wp-editor-content prose max-w-none text-slate-800 leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: detailsBody }}
                    />
                  ) : (
                    <div className="space-y-4 text-slate-700">
                      <p>
                        <strong>{isBn ? `উন্নত ${title} – নিখুঁত হাসির জন্য` : `Advanced ${title || 'Dental Treatments'} for a Perfect Smile:`}</strong>{' '}
                        {isBn
                          ? 'আপনার হাসির সৌন্দর্য ও মুখের স্বাভাবিক কার্যকারিতা ফিরিয়ে আনা এখন আরও সহজ। আমরা আধুনিক প্রযুক্তি ও অভিজ্ঞ চিকিৎসকের মাধ্যমে দীর্ঘস্থায়ী ও প্রাকৃতিক ফলাফল নিশ্চিত করি।'
                          : 'Reclaiming your beautiful smile and optimal oral functionality has never been more achievable. We provide precision procedures and robust clinical outcomes that look, feel, and function naturally.'}
                      </p>
                      <p>
                        {isBn
                          ? 'ঢাকার মিরপুর, উত্তরা, বাদ্দা ও যাত্রাবাড়ী শাখায় আমাদের বিশেষজ্ঞ দল আন্তর্জাতিক মানের স্টেরিলাইজেশন ও ডিজিটাল প্রযুক্তি ব্যবহার করে।'
                          : 'Our expert dental team utilizes precision digital technology and advanced sterilization protocols across Mirpur, Uttara, Badda, and Jatrabari clinics in Dhaka.'}
                      </p>
                    </div>
                  )}
                </div>

                {faqs.filter(f => f.q).length > 0 && (
                  <div className="mt-8 pt-6 border-t border-gray-200">
                    <h2 className="font-bold text-gray-900 text-base sm:text-lg md:text-xl mb-3">
                      {L.faqHeading}
                    </h2>
                    <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
                      {faqs.filter(f => f.q).map((f, i) => (
                        <div key={i}>
                          <button
                            type="button"
                            onClick={() => setOpenFaq(openFaq === i ? null : i)}
                            aria-expanded={openFaq === i}
                            className="w-full flex justify-between items-start gap-4 p-4 text-left hover:bg-gray-50 transition cursor-pointer"
                          >
                            <span className="font-semibold text-gray-900 text-sm sm:text-base">
                              {i + 1}. {f.q}
                            </span>
                            <ChevronDown
                              className={`w-5 h-5 text-gray-500 transform transition-transform duration-300 shrink-0 ${openFaq === i ? 'rotate-180' : ''}`}
                            />
                          </button>
                          <div hidden={openFaq !== i} className="px-4 pb-4 -mt-1">
                            {f.a ? (
                              <div
                                className="rich-content-view wp-editor-content prose max-w-none text-slate-700 text-sm sm:text-base leading-relaxed"
                                dangerouslySetInnerHTML={{ __html: f.a }}
                              />
                            ) : null}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          </div>
        </div>
      </section>
      <GlobalFooter hideCtaStrip={true} />
    </div>
  );
}

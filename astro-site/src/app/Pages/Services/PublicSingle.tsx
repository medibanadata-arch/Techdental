import React, { useState, useMemo, useEffect, useRef } from "react";
import { usePage } from "@inertiajs/react";
import { ChevronDown, ChevronLeft, ChevronRight, X, Sparkles, Clock, ShieldCheck, BadgeCheck, Tag } from "lucide-react";
import { TopHeader } from "@/components/TopHeader";
import { GlobalFooter } from "@/Components/GlobalFooter";
import Seo from "@/Components/Seo";
import { plainText } from "@/utils/plainText";
import { imageAlt } from "@/utils/imageAlt";
import { HOTLINE, WHATSAPP_URL, BOOKING_URL } from "@/utils/contact";
import type { PageProps } from '@inertiajs/core';

/** One icon per hero feature row, in the order the four features are shown. */
const FeatureIcons = [Sparkles, Clock, ShieldCheck, BadgeCheck];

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

/**
 * Short labels for the four info cards. The full wording lives in the
 * database and in "More About"; the cards only have room for the key fact.
 */
const SHORT_FEATURE_SUBS: Record<string, string> = {
  '1 Hours / 1 Day Only': '1 Hour / 1 Day',
  '1 to 3 Working Days': '1–3 Days',
  '1-Year Quality Guarantee': '1-Year Guarantee',
  '1-Year Service Warranty': '1-Year Warranty',
  '100% Removable for Eating & Brushing': '100% Removable',
  '100% STERILE TOOLS': '100% Sterile Tools',
  '10–15 Years High Strength': '10–15 Years',
  '10–15 Years Limited Warranty': '10–15 Years',
  '10–15 Years Long Lasting': '10–15 Years',
  '10–15 Years Reliable Support': '10–15 Years',
  '15–20 Years': '15–20 Years',
  '1–2 SESSIONS ONLY': '1–2 Sessions',
  '2 Sessions (Typically 7–10 Days)': '2 Sessions',
  '2 Visits for a Custom Precision Fit': '2 Visits',
  '2-Year Service Warranty': '2-Year Warranty',
  '2-Year, 2 Times Replacement': '2 Years, 2 Replacements',
  '2–3 Days': '2–3 Days',
  '2–5 Years Limited Warranty': '2–5 Years',
  '30–45 Minutes': '30–45 Minutes',
  '30–60 Minutes': '30–60 Minutes',
  '30–60 Minutes / 1 Day Only': '30–60 Minutes',
  '3–5 Days': '3–5 Days',
  '3–5 days': '3–5 Days',
  '3–6 Months Full Process': '3–6 Months',
  '4 to 8 Shades Whiter Smile': '4–8 Shades Whiter',
  '45–60 Minutes': '45–60 Minutes',
  '5–10 Years Limited Warranty': '5–10 Years',
  '5–10 Years Long Lasting': '5–10 Years',
  '6 Months to 2 Years': '6 Months–2 Years',
  '6–18 Months (Varies)': '6–18 Months',
  '6–18 Months on Average': '6–18 Months',
  '6–24 Months (Depends on Case)': '6–24 Months',
  '7–10 Years Long Lasting': '7–10 Years',
  '98%': '98%',
  'Aligns Natural Teeth & Jaw': 'Natural Alignment',
  'Blends Naturally with Gums': 'Blends with Gums',
  'Blends Seamlessly with Real Teeth': 'Blends with Real Teeth',
  'Bone Protection': 'Bone Protection',
  'Crafted from Zirconia & E.max': 'Zirconia & E.max',
  'Enamel Safe & Pain-Free': 'Enamel Safe',
  'Every 6–12 Months': 'Every 6–12 Months',
  'LIFETIME SUCCESS': 'Lifetime Success',
  'Life-long Post-Care Support': 'Lifelong Support',
  'Lifelike & Natural Tooth Appearance': 'Natural Appearance',
  'Long-Lasting Permanent Correction': 'Permanent Correction',
  'Matches Natural Teeth Perfectly': 'Perfect Natural Match',
  'Matches Natural Tooth Color': 'Natural Tooth Color',
  'Nearly Invisible Aligners Available': 'Invisible Aligners',
  'PAIN-FREE TREATMENT': 'Pain-Free',
  'Pain-free Care': 'Pain-Free',
  'Permanent Relief & Solution': 'Permanent Relief',
  'Permanent Smile Correction': 'Permanent Correction',
  'Permanent Solution (with Implant/Bridge)': 'Permanent Solution',
  'Post-Extraction Care & Support': 'Post-Extraction Care',
  'Post-Extraction Care Support': 'Post-Extraction Care',
  'Preserves Natural Facial Structure': 'Preserves Facial Shape',
  'Preserves Natural Jaw Alignment': 'Preserves Jaw Alignment',
  'Prevents Gum Disease & Bad Breath': 'Prevents Gum Disease',
  'Removable & Comfortable': 'Removable',
  'Removes Stains & Restores Shine': 'Removes Stains',
  'Restores Full Biting & Chewing Power': 'Full Biting Power',
  'Restores Natural Shape & Color': 'Natural Shape & Color',
  'Strengthens Teeth for 10-15+ Years': '10–15+ Years Strong',
  'Superior Translucency & Natural Look': 'Natural Translucency',
  'Ultra-Natural Translucent Finish': 'Natural Finish',
  'Unbreakable & Flexible Strength': 'Flexible Strength',
  'Virtually Invisible & Discreet': 'Virtually Invisible',
};

const shortFeatureSub = (text: string) => SHORT_FEATURE_SUBS[text.trim()] || text;

const BN_SHORT_FEATURE_SUBS: Record<string, string> = {
  '1 Hours / 1 Day Only': '১ ঘণ্টা / ১ দিন',
  '1 to 3 Working Days': '১–৩ দিন',
  '1-Year Quality Guarantee': '১ বছরের নিশ্চয়তা',
  '1-Year Service Warranty': '১ বছরের ওয়ারেন্টি',
  '100% Removable for Eating & Brushing': '১০০% খোলা যায়',
  '100% STERILE TOOLS': '১০০% জীবাণুমুক্ত',
  '10–15 Years High Strength': '১০–১৫ বছর',
  '10–15 Years Limited Warranty': '১০–১৫ বছর',
  '10–15 Years Long Lasting': '১০–১৫ বছর',
  '10–15 Years Reliable Support': '১০–১৫ বছর',
  '15–20 Years': '১৫–২০ বছর',
  '1–2 SESSIONS ONLY': '১–২ সেশন',
  '2 Sessions (Typically 7–10 Days)': '২ সেশন',
  '2 Visits for a Custom Precision Fit': '২ ভিজিট',
  '2-Year Service Warranty': '২ বছরের ওয়ারেন্টি',
  '2-Year, 2 Times Replacement': '২ বছর, ২ বার',
  '2–3 Days': '২–৩ দিন',
  '2–5 Years Limited Warranty': '২–৫ বছর',
  '30–45 Minutes': '৩০–৪৫ মিনিট',
  '30–60 Minutes': '৩০–৬০ মিনিট',
  '30–60 Minutes / 1 Day Only': '৩০–৬০ মিনিট',
  '3–5 Days': '৩–৫ দিন',
  '3–5 days': '৩–৫ দিন',
  '3–6 Months Full Process': '৩–৬ মাস',
  '4 to 8 Shades Whiter Smile': '৪–৮ শেড উজ্জ্বল',
  '45–60 Minutes': '৪৫–৬০ মিনিট',
  '5–10 Years Limited Warranty': '৫–১০ বছর',
  '5–10 Years Long Lasting': '৫–১০ বছর',
  '6 Months to 2 Years': '৬ মাস–২ বছর',
  '6–18 Months (Varies)': '৬–১৮ মাস',
  '6–18 Months on Average': '৬–১৮ মাস',
  '6–24 Months (Depends on Case)': '৬–২৪ মাস',
  '7–10 Years Long Lasting': '৭–১০ বছর',
  '98%': '৯৮%',
  'Aligns Natural Teeth & Jaw': 'স্বাভাবিক অ্যালাইনমেন্ট',
  'Blends Naturally with Gums': 'মাড়ির সাথে মিল',
  'Blends Seamlessly with Real Teeth': 'আসল দাঁতের সাথে মিল',
  'Bone Protection': 'হাড়ের সুরক্ষা',
  'Crafted from Zirconia & E.max': 'জিরকোনিয়া ও ই-ম্যাক্স',
  'Enamel Safe & Pain-Free': 'এনামেলের জন্য নিরাপদ',
  'Every 6–12 Months': 'প্রতি ৬–১২ মাসে',
  'LIFETIME SUCCESS': 'আজীবন সফলতা',
  'Life-long Post-Care Support': 'আজীবন সহায়তা',
  'Lifelike & Natural Tooth Appearance': 'প্রাকৃতিক চেহারা',
  'Long-Lasting Permanent Correction': 'স্থায়ী সংশোধন',
  'Matches Natural Teeth Perfectly': 'নিখুঁত প্রাকৃতিক মিল',
  'Matches Natural Tooth Color': 'প্রাকৃতিক দাঁতের রঙ',
  'Nearly Invisible Aligners Available': 'প্রায় অদৃশ্য অ্যালাইনার',
  'PAIN-FREE TREATMENT': 'ব্যথামুক্ত',
  'Pain-free Care': 'ব্যথামুক্ত সেবা',
  'Permanent Relief & Solution': 'স্থায়ী সমাধান',
  'Permanent Smile Correction': 'স্থায়ী সংশোধন',
  'Permanent Solution (with Implant/Bridge)': 'স্থায়ী সমাধান',
  'Post-Extraction Care & Support': 'এক্সট্রাকশন-পরবর্তী যত্ন',
  'Post-Extraction Care Support': 'এক্সট্রাকশন-পরবর্তী যত্ন',
  'Preserves Natural Facial Structure': 'মুখের গঠন রক্ষা',
  'Preserves Natural Jaw Alignment': 'চোয়ালের অবস্থান রক্ষা',
  'Prevents Gum Disease & Bad Breath': 'মাড়ির রোগ প্রতিরোধ',
  'Removable & Comfortable': 'খুলে ফেলা যায়',
  'Removes Stains & Restores Shine': 'দাগ দূর করে',
  'Restores Full Biting & Chewing Power': 'পূর্ণ কামড়ের ক্ষমতা',
  'Restores Natural Shape & Color': 'স্বাভাবিক আকৃতি ও রঙ',
  'Strengthens Teeth for 10-15+ Years': '১০–১৫+ বছর শক্ত',
  'Superior Translucency & Natural Look': 'প্রাকৃতিক স্বচ্ছতা',
  'Ultra-Natural Translucent Finish': 'প্রাকৃতিক ফিনিশ',
  'Unbreakable & Flexible Strength': 'নমনীয় শক্তি',
  'Virtually Invisible & Discreet': 'প্রায় অদৃশ্য',
};

const bnShortFeatureSub = (text: string) =>
  BN_SHORT_FEATURE_SUBS[text.trim()] || bnFeatureSub(text);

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
    isBn
      ? { title: bnFeatureTitle(f.title), sub: bnShortFeatureSub(f.sub) }
      : { ...f, sub: shortFeatureSub(f.sub) }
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

  const chooseLabel = shortName
    .replace(/^Tooth\s+/i, '')
    .replace(/^Teeth\s+(Braces|Caps|Gap Filling)/i, '$1')
    .toLowerCase();

  const heroTitle = isBn ? `${shortName}, নিখুঁতভাবে সম্পন্ন।` : `${shortName}, done right.`;
  const heroEyebrow = `${L.category} · ${shortName}`;
  const pricingHeading = isBn
    ? `আপনার ${shortName} বেছে নিন`
    : `Choose your ${chooseLabel}`;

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

      {/* HERO SECTION — branch-page layout: photo left, details right */}
      <section className="w-full px-5 pb-9 pt-4 min-[900px]:px-10 min-[900px]:pb-16 min-[900px]:pt-10">
        <div className="mx-auto grid max-w-[1100px] grid-cols-1 gap-6 min-[900px]:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] min-[900px]:items-stretch min-[900px]:gap-14">
          {/* Photo carousel */}
          <div
            className="relative aspect-square overflow-hidden rounded-3xl bg-[#F8E9EE] min-[900px]:aspect-auto min-[900px]:h-full"
            aria-roledescription="carousel"
            aria-label={`${title} photos`}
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
              className="absolute inset-0 flex"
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
            {heroImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setSlideIndex((prev) => (prev - 1 + heroImages.length) % heroImages.length)}
                  className="absolute left-3.5 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-[#1B1620] shadow-[0_4px_14px_rgba(20,6,12,.16)] transition hover:scale-105 hover:bg-white min-[900px]:left-[18px] min-[900px]:grid"
                  aria-label="Previous photo"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIndex((prev) => (prev + 1) % heroImages.length)}
                  className="absolute right-3.5 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-[#1B1620] shadow-[0_4px_14px_rgba(20,6,12,.16)] transition hover:scale-105 hover:bg-white min-[900px]:right-[18px] min-[900px]:grid"
                  aria-label="Next photo"
                >
                  <ChevronRight size={20} />
                </button>
                <div className="pointer-events-none absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5">
                  {heroImages.map((img, i) => (
                    <i
                      key={`${img}-dot`}
                      className="h-[7px] rounded-full transition-all duration-300"
                      style={{
                        width: slideIndex === i ? 20 : 7,
                        background: slideIndex === i ? '#fff' : 'rgba(255,255,255,.6)',
                      }}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Details */}
          <div className="max-[899px]:text-center min-[900px]:self-start">
            <span
              className="inline-flex items-center rounded-full px-3.5 py-[7px] text-[12px] font-bold uppercase tracking-[0.06em]"
              style={{ background: '#FBF1F4', color: '#8B1538', border: '1px solid #F1DFE6' }}
            >
              {heroEyebrow}
            </span>
            <h1
              className="mb-0 mt-3 font-semibold leading-[1.06] tracking-[-0.01em]"
              style={{ fontSize: 'clamp(34px, 8.5vw, 58px)', color: '#1B1620' }}
            >
              {heroTitle}
            </h1>
            <div className="mt-5 flex flex-wrap gap-3 max-[640px]:gap-2.5">
              <a
                href={`tel:${HOTLINE}`}
                aria-label={isBn ? 'কল করুন' : 'Call us'}
                className="inline-flex h-[52px] items-center justify-center gap-2.5 whitespace-nowrap rounded-2xl border border-[#E3DDE0] bg-white px-6 text-[15px] font-medium text-[#1B1B22] transition hover:-translate-y-px hover:border-[#8B1538] hover:text-[#8B1538] max-[640px]:min-w-0 max-[640px]:flex-1 max-[640px]:px-0"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 flex-none" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2" />
                  <path d="M15 7a2 2 0 0 1 2 2" />
                  <path d="M15 3a6 6 0 0 1 6 6" />
                </svg>
                <span className="max-[640px]:sr-only">{isBn ? 'কল' : 'Call'}</span>
              </a>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={L.whatsapp}
                className="inline-flex h-[52px] items-center justify-center gap-2.5 whitespace-nowrap rounded-2xl border border-[#E3DDE0] bg-white px-6 text-[15px] font-medium text-[#1B1B22] transition hover:-translate-y-px hover:border-[#25D366] hover:text-[#128C4A] max-[640px]:min-w-0 max-[640px]:flex-1 max-[640px]:px-0"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 flex-none" fill="currentColor" style={{ color: '#25D366' }} aria-hidden="true">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>
                <span className="max-[640px]:sr-only">{L.whatsapp}</span>
              </a>
              <a
                href={BOOKING_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={isBn ? 'অ্যাপয়েন্টমেন্ট নিন' : 'Book Appointment'}
                className="inline-flex h-[52px] items-center justify-center gap-2.5 whitespace-nowrap rounded-2xl border border-[#8B1538] bg-[#8B1538] px-6 text-[15px] font-semibold text-white transition hover:-translate-y-px hover:border-[#6E102C] hover:bg-[#6E102C] max-[640px]:min-w-0 max-[640px]:flex-1 max-[640px]:px-0"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 flex-none" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="17" rx="3" />
                  <path d="M8 2v4M16 2v4M3 10h18M9 15l2 2 4-4" />
                </svg>
                <span className="max-[640px]:sr-only">{isBn ? 'বুক করুন' : 'Book'}</span>
              </a>
            </div>
            <ul className="mt-[22px] list-none border-t p-0 text-left" style={{ borderColor: '#E8E6EC' }}>
              <li className="flex gap-3.5 border-b py-4" style={{ borderColor: '#E8E6EC' }}>
                <Tag size={22} strokeWidth={1.8} className="mt-0.5 flex-none" style={{ color: '#8A1538' }} />
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-semibold" style={{ color: '#6B6573' }}>
                    {isBn ? L.startingPrice : (item.price_suffix || L.startingPrice)}
                  </div>
                  <div className="text-[16px] font-bold leading-snug" style={{ color: '#1B1620' }}>
                    {item.price || '৳ 35,000'}
                  </div>
                </div>
              </li>
              {features.map((f, i) => {
                const Icon = (FeatureIcons[i % FeatureIcons.length] || FeatureIcons[0]) as React.ComponentType<{ size?: number; strokeWidth?: number; className?: string; style?: React.CSSProperties }>;
                return (
                  <li
                    key={`${f.title}-${i}`}
                    className="flex gap-3.5 border-b py-4"
                    style={{ borderColor: '#E8E6EC' }}
                  >
                    <Icon size={22} strokeWidth={1.8} className="mt-0.5 flex-none" style={{ color: '#8A1538' }} />
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-semibold" style={{ color: '#6B6573' }}>
                        {f.title}
                      </div>
                      <div className="text-[16px] font-bold leading-snug" style={{ color: '#1B1620' }}>
                        {f.sub}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-[1100px] px-5">

        {/* PRICING SECTION */}
        {pricingCards.length > 0 && (
          <>
            <h2
              className="mb-4 mt-11 text-left font-bold leading-tight min-[900px]:text-center"
              style={{ fontSize: 'clamp(24px, 4vw, 38px)' }}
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
                  className="flex items-center justify-between gap-3 border-b px-5 py-5 last:border-b-0 min-[900px]:px-7 min-[900px]:py-6"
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
              className="mb-4 mt-11 text-left font-bold leading-tight min-[900px]:text-center"
              style={{ fontSize: 'clamp(24px, 4vw, 38px)' }}
            >
              {L.results}
            </h2>
            <div
              className="-mx-5 flex gap-3 overflow-x-auto scroll-pl-5 px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-[900px]:mx-0 min-[900px]:grid min-[900px]:grid-cols-3 min-[900px]:gap-6 min-[900px]:overflow-visible min-[900px]:px-0"
              style={{ scrollSnapType: 'x mandatory' }}
            >
              {results.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setLightbox({ images: results, index: i })}
                  className="relative aspect-[3/4] w-[min(280px,80%)] flex-none cursor-zoom-in overflow-hidden rounded-[20px] min-[900px]:w-auto"
                  style={{ background: '#FDE4E8', scrollSnapAlign: 'start' }}
                  aria-label={`Enlarge ${title} real case ${i + 1}`}
                >
                  <img
                    src={img}
                    alt={imageAlt(img, `${title} before and after result ${i + 1} at Tech Dental`)}
                    title={imageAlt(img, `${title} before and after result ${i + 1} at Tech Dental`)}
                    className="h-full w-full object-cover"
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
      <section className="mt-11 pb-10">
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

import React, { useState, useMemo, useEffect } from "react";
import { Link, Head, usePage } from "@inertiajs/react";
import { TopHeader } from "@/components/TopHeader";
import { GlobalFooter } from "@/Components/GlobalFooter";
import Seo from "@/Components/Seo";
import type { PageProps } from '@inertiajs/core';
import { useLanguage } from "@/utils/useLanguage";
import { ChevronDown, ChevronUp, HelpCircle, ShieldCheck, Clock, CalendarCheck, MapPin, Phone, BadgeCheck } from "lucide-react";

interface FaqItem {
  q: string;
  q_bn?: string;
  a: string;
  a_bn?: string;
}

interface PostItem {
  id: number;
  slug: string;
  title: string;
  title_bn?: string;
  excerpt: string;
  excerpt_bn?: string;
  content: string;
  content_bn?: string;
  img: string;
  category: string;
  category_bn?: string;
  author_name: string;
  author_name_bn?: string;
  author_avatar?: string;
  author_bio?: string;
  author_bio_bn?: string;
  published_at: string;
  meta_desc?: string;
  faqs?: FaqItem[];
  section_titles?: Record<string, string>;
  cta_box?: Record<string, string>;
}

interface Props extends PageProps {
  post: PostItem;
  related: PostItem[];
  locations?: any[];
  nav_menu?: any;
  is_bn?: boolean;
  canonical_url?: string;
  hreflang?: Record<string, string>;
}

const formatDate = (d?: string, isBn = false) => {
  if (!d) return '';
  try {
    return new Date(d).toLocaleDateString(isBn ? 'bn-BD' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return d;
  }
};

/** Extract h2 headings from content HTML to build the table of contents */
const extractToc = (html: string, hasFaqs: boolean = false) => {
  const matches: { text: string; id: string }[] = [];
  const re = /<h2[^>]*>([\s\S]*?)<\/h2>/gi;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(html)) && i < 20) {
    const text = m[1].replace(/<[^>]+>/g, '').trim();
    if (text) {
      if (hasFaqs && /(?:faq|frequently asked|সাধারণ জিজ্ঞাসা|প্রশ্নোত্তর)/i.test(text)) {
        continue;
      }
      matches.push({ text, id: `toc-${i + 1}` });
      i++;
    }
  }
  return matches;
};

/** True when HTML still carries readable text or a visible media block. */
const hasVisibleContent = (html: string): boolean =>
  /<(img|figure|iframe|video|table|hr|blockquote|ul|ol)\b/i.test(html || '') || htmlToText(html).length > 0;

/**
 * Split the article at every H2 so each SEO section gets its own clean card.
 * Heading ids injected by `injectTocIds` stay on the H2, keeping TOC anchors working.
 */
const splitSectionsByH2 = (
  html: string,
): { intro: string; sections: { id: string; title: string; body: string }[] } => {
  const source = html || '';
  const chunks = source.split(/(?=<h2[\s>])/i);
  const startsWithHeading = /^<h2[\s>]/i.test(chunks[0] || '');
  const intro = startsWithHeading ? '' : (chunks.shift() || '');
  const sections = chunks.map((chunk) => {
    const match = chunk.match(/^<h2([^>]*)>([\s\S]*?)<\/h2>/i);
    if (!match) return { id: '', title: '', body: chunk };
    const id = (match[1].match(/\bid=["']([^"']+)["']/i) || [])[1] || '';
    return { id, title: match[2], body: chunk.slice(match[0].length) };
  });
  return { intro, sections };
};

/** Inject ids into h2 tags so TOC links scroll to them */
const injectTocIds = (html: string): string => {
  let i = 0;
  return html.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (full, attrs, inner) => {
    i++;
    return `<h2 id="toc-${i}" ${attrs}>${inner}</h2>`;
  });
};

const toBnDigit = (num: number | string): string => {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).replace(/\d/g, (d) => bnDigits[Number(d)] || d);
};

/** Imported Q&A text often still carries its original "1." / "১." prefix; the UI numbers items itself. */
const cleanQuestion = (text?: string): string =>
  (text || '').replace(/^\s*(?:\d+|[০-৯]+)[.)।]\s*/, '').trim();

/** Lower-cased, punctuation-free text for duplicate detection. */
const squash = (text: string): string =>
  (text || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

const htmlToText = (html: string): string =>
  (html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Posts usually store a truncated copy of the opening paragraph in `excerpt`, and the
 * page rendered that paragraph twice (intro box + article body). Split it instead:
 * the complete opening paragraph is shown once, in the intro box, keeping its links.
 */
const splitOpeningParagraph = (excerpt: string, content: string): { html: string; rest: string } | null => {
  const needle = squash((excerpt || '').replace(/\s*(?:\.\.\.|…)\s*$/u, ''));
  if (needle.length < 20 || !content) return null;
  const match = content.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i);
  if (!match) return null;
  // Only move a genuine opening paragraph: nothing readable may precede it
  // (a heading first means the paragraph belongs to that section and must stay).
  const before = content.slice(0, match.index ?? 0).replace(/<!--[\s\S]*?-->/g, '');
  if (htmlToText(before) !== '') return null;
  const first = squash(htmlToText(match[1]));
  if (!first.startsWith(needle)) return null;
  return { html: match[1], rest: content.replace(match[0], '') };
};

/** Drop a content heading that only repeats the page title (the H1 already shows it). */
const stripTitleHeading = (html: string, title: string): string => {
  const t = squash(title);
  if (!t || !html) return html;
  return html.replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (full, _level, inner) =>
    squash(htmlToText(inner)) === t ? '' : full,
  );
};

export default function BlogPublicSingle({
  post,
  related = [],
  locations = [],
  nav_menu,
  is_bn,
  canonical_url,
  hreflang,
}: Props) {
  const [selectedBranch, setSelectedBranch] = useState("mirpur");
  const [tocOpen, setTocOpen] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const { isBn, setLanguage } = useLanguage();
  const page = usePage();
  const siteUrl = String((page.props as any)?.site_url || 'https://techdentalcare.com').replace(/\/+$/, '');

  useEffect(() => {
    if (typeof is_bn === 'boolean') {
      setLanguage(is_bn ? 'bn' : 'en');
    }
  }, [is_bn]);

  const activeTitle = isBn ? (post?.title_bn || '') : post?.title;
  const activeExcerpt = isBn ? (post?.excerpt_bn || '') : post?.excerpt;
  const rawContent = isBn ? (post?.content_bn || '') : (post?.content || '');
  const authorName = isBn
    ? (post?.author_name_bn || 'ডা. আয়েশা সিদ্দিকা, বিডিএস')
    : (post?.author_name || 'Dr. Aysha Siddika, BDS');
  const authorBio = isBn
    ? (post?.author_bio_bn || 'ডা. আয়েশা সিদ্দিকা টেক ডেন্টাল মিরপুর শাখার সহকারী মেডিকেল ডিরেক্টর ও সিনিয়র ডেন্টাল সার্জন, যিনি ৮ বছরেরও বেশি সময় ধরে আধুনিক দন্তচিকিৎসা, রুট ক্যানেল ও এস্থেটিক ডেন্টিস্ট্রিতে বিশেষজ্ঞ সেবা দিচ্ছেন। তিনি শহীদ সোহরাওয়ার্দী মেডিকেল কলেজ থেকে বিডিএস এবং ওরাল সার্জারিতে পিজিটি সম্পন্ন করেছেন। বিএমডিসি রেজিস্ট্রেশন নং ৭৮৯৭।')
    : (post?.author_bio || 'Dr. Ayesha Siddika is the Assistant Medical Director and Senior Dental Surgeon at Tech Dental\'s Mirpur branch, with over 8 years of clinical experience. She earned her BDS from Shaheed Suhrawardy Medical College and completed PGT in Oral Surgery and Conservative Dentistry. Specializing in Aesthetic Dentistry, BMDC registered (No. 7897).');

  const contentHtml = rawContent;
  // Per-language SEO: Bangla pages use the Bangla meta fields and never fall back to English copy.
  const seoTitle = isBn
    ? (post?.seo_title_bn || post?.title_bn || activeTitle || 'ডেন্টাল ব্লগ')
    : (post?.seo_title || activeTitle || 'Dental Blog');
  const metaDescription = isBn
    ? (post?.meta_desc_bn || post?.excerpt_bn || activeExcerpt || post?.meta_desc || '')
    : (post?.meta_desc || activeExcerpt || '');
  const focusKeyword = isBn
    ? (post?.focus_keyword_bn || post?.focus_keyword || '')
    : (post?.focus_keyword || '');
  const authorAvatar = post?.author_avatar || "/uploads/images/dr-ayesha-siddika-avatar.webp";

  const sec = post?.section_titles || {};
  const cta = post?.cta_box || {};

  // Strict separation by language
  const titleToc = isBn ? (sec.toc_bn || "সূচিপত্র") : (sec.toc || "Table of Contents");
  const titleFaq = isBn ? (sec.faq_bn || "সাধারণ প্রশ্নোত্তর (FAQ)") : (sec.faq || "Frequently Asked Questions");
  const titleCta = isBn ? (sec.cta_bn || "আপনার চিকিৎসার জন্য টেক ডেন্টাল কেন বেছে নেবেন?") : (sec.cta || "Why Choose Tech Dental for Your Treatment?");
  const titleAuthor = isBn ? (sec.author_bn || "লেখক ও বিশেষজ্ঞ পরিচিতি") : (sec.author || "About the Author");
  const titleRelated = isBn ? (sec.related_bn || "সম্পর্কিত অন্যান্য ব্লগ ও গাইড") : (sec.related || "Related Articles");

  const ctaDesc = isBn
    ? (cta.desc_bn || "যেকোনো দাঁত ও মাড়ির সমস্যার সঠিক ও আধুনিক রোগ নির্ণয় অত্যন্ত গুরুত্বপূর্ণ। টেক ডেন্টাল কেয়ার সাশ্রয়ী মূল্যে আন্তর্জাতিক মানের ডেন্টাল ট্রিটমেন্ট এবং বিশেষজ্ঞ ডক্টরস কনসালটেশন প্রদান করে। আমাদের অভিজ্ঞ টিম আপনার প্রতিটি সমস্যা গুরুত্বের সাথে পর্যবেক্ষণ করে নিরাপদ ও স্থায়ী সমাধান নিশ্চিত করে।")
    : (cta.desc || "For any gum problem, an accurate diagnosis using modern technology is vital. Tech Dental offers expert consultations and international-standard treatments at affordable prices. Our experienced team of doctors ensures long-term solutions by carefully observing every detail of your dental health.");

  const ctaBannerTitle = isBn
    ? (cta.banner_title_bn || "আবারও প্রাণবন্ত হাসতে প্রস্তুত?")
    : (cta.banner_title || "Ready to smile again?");

  const ctaBannerSubtitle = isBn
    ? (cta.banner_subtitle_bn || "দাঁতের চিকিৎসায় আর অবহেলা নয়! আজই আপনার অ্যাপয়েন্টমেন্ট নিশ্চিত করুন।")
    : (cta.banner_subtitle || "Don't delay your dental health! Book your appointment today.");

  const ctaAddress = isBn
    ? (cta.address_bn || "৮২৭ (২য় তলা), শেওড়াপাড়া, বেগম রোকেয়া সরণি, মিরপুর, ঢাকা ১২১৬।")
    : (cta.address || "827 (2nd Floor), Shewrapara, Begum Rokeya Sarani, Mirpur, Dhaka 1216.");

  const ctaBranches = isBn
    ? (cta.branches_bn || "উত্তরা, বাড্ডা, যাত্রাবাড়ী।")
    : (cta.branches || "Uttara, Badda, Jatrabari.");

  const ctaWebsite = cta.website || "www.techdentalcare.com";
  const ctaPhone = isBn ? "০৯৬৩৮-০০০৫০৫" : (cta.phone || "09638-000505");

  // FAQs are strictly per language: a Bangla page never falls back to the English Q&A.
  const faqList = (Array.isArray(post?.faqs) ? post.faqs : []).filter((f) =>
    isBn ? !!(f.q_bn && f.a_bn) : !!(f.q && f.a),
  );
  const hasFaqs = faqList.length > 0;

  // The excerpt is often a truncated copy of the opening paragraph. Show that paragraph
  // once (in the intro box) instead of repeating it at the top of the article body.
  const intro = useMemo(
    () => splitOpeningParagraph(activeExcerpt || '', contentHtml || ''),
    [activeExcerpt, contentHtml],
  );
  const excerptDuplicated = useMemo(() => {
    const needle = squash((activeExcerpt || '').replace(/\s*(?:\.\.\.|…)\s*$/u, ''));
    if (needle.length < 20) return false;
    return squash(htmlToText(contentHtml || '')).includes(needle);
  }, [activeExcerpt, contentHtml]);
  const showIntroBox = !!activeExcerpt && (!!intro || !excerptDuplicated);
  // Some imported articles repeat the H1 as their first content heading.
  const bodyHtml = stripTitleHeading(intro ? intro.rest : contentHtml, activeTitle || '');

  const preparedHtml = useMemo(() => injectTocIds(bodyHtml), [bodyHtml]);
  const tocItems = useMemo(() => extractToc(bodyHtml, hasFaqs), [bodyHtml, hasFaqs]);
  const articleSections = useMemo(() => splitSectionsByH2(preparedHtml), [preparedHtml]);

  const blogPath = `/dentistry/${post?.slug || ''}`;
  const bnBlogPath = `/bn/dentistry/${post?.slug || ''}`;
  const seoPath = isBn ? bnBlogPath : blogPath;
  const canonicalUrl = `${siteUrl}${seoPath}`;
  const seoImage = post?.img || '/images/og-default.jpg';

  const postJsonLd = useMemo(() => {
    const url = canonicalUrl;
    const published = post?.published_at ? new Date(post.published_at).toISOString() : undefined;
    const graph: any[] = [
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        headline: activeTitle || 'Dental Article',
        description: metaDescription || '',
        url,
        ...(seoImage ? { image: /^https?:\/\//i.test(seoImage) ? seoImage : `${siteUrl}${seoImage}` } : {}),
        ...(published ? { datePublished: published, dateModified: published } : {}),
        inLanguage: isBn ? 'bn-BD' : 'en-US',
        ...(post?.category ? { articleSection: isBn ? (post.category_bn || post.category) : post.category } : {}),
        ...(focusKeyword ? { keywords: focusKeyword.split(',').map((k: string) => k.trim()).filter(Boolean) } : {}),
        author: {
          '@type': 'Person',
          name: authorName,
          ...(post?.author_bio ? { description: authorBio } : {}),
        },
        publisher: {
          '@type': 'Organization',
          name: 'Tech Dental Care',
          url: siteUrl,
        },
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: isBn ? 'হোম' : 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: isBn ? 'ডেন্টাল ব্লগ' : 'Dental Blog', item: `${siteUrl}${isBn ? '/bn/dentistry' : '/dentistry'}` },
          { '@type': 'ListItem', position: 3, name: activeTitle || 'Article', item: url },
        ],
      },
    ];

    if (hasFaqs) {
      const questions = faqList
        .map((f) => ({
          q: isBn ? f.q_bn : f.q,
          a: isBn ? f.a_bn : f.a,
        }))
        .filter((f) => f.q && f.a)
        .map((f) => ({
          '@type': 'Question',
          name: cleanQuestion(f.q),
          acceptedAnswer: { '@type': 'Answer', text: (f.a || '').replace(/<[^>]+>/g, ' ').trim() },
        }));
      if (questions.length) {
        graph.push({
          '@type': 'FAQPage',
          '@id': `${url}#faq`,
          mainEntity: questions,
        });
      }
    }

    return { '@context': 'https://schema.org', '@graph': graph };
  }, [activeTitle, authorBio, authorName, canonicalUrl, faqList, hasFaqs, isBn, metaDescription, post, seoImage, siteUrl, focusKeyword]);

  if (!post) return null;

  const TocList = () => (
    <ol className="text-sm space-y-3.5 text-[#4c0519] font-medium">
      {tocItems.map((item, i) => (
        <li key={i} className="flex gap-2">
          <span>{isBn ? `${toBnDigit(i + 1)}.` : `${i + 1}.`}</span>
          <a href={`#${item.id}`} className="hover:underline hover:text-[#881337]">{item.text}</a>
        </li>
      ))}
      {tocItems.length === 0 && (
        <li className="flex gap-2">
          <span>1.</span>
          <a href="#post-top" className="hover:underline hover:text-[#881337]">{isBn ? "মূল নিবন্ধ" : "Article"}</a>
        </li>
      )}
      {hasFaqs && (
        <li className="flex gap-2 pt-1 border-t border-rose-100">
          <span>{isBn ? 'প্রশ্নোত্তর' : 'FAQ'}.</span>
          <a href="#faq" className="hover:underline hover:text-[#881337] font-bold">
            {titleFaq}
          </a>
        </li>
      )}
    </ol>
  );

  return (
    <div className="min-h-screen text-gray-800 antialiased overflow-x-clip bg-[#f3f4f6]" style={{ fontFamily: "'Times New Roman', Times, 'SolaimanLipi', 'Noto Sans Bengali', 'Hind Siliguri', serif" }}>
      <Seo
        title={seoTitle}
        description={metaDescription}
        keywords={focusKeyword}
        path={seoPath}
        image={seoImage}
        type="article"
        publishedTime={post.published_at ? new Date(post.published_at).toISOString() : undefined}
        modifiedTime={post.published_at ? new Date(post.published_at).toISOString() : undefined}
        author={authorName}
        section={isBn ? (post.category_bn || post.category) : post.category}
        alternates={{
          en: `${siteUrl}${blogPath}`,
          ...(post?.content_bn ? { bn: `${siteUrl}${bnBlogPath}` } : {}),
          'x-default': `${siteUrl}${blogPath}`,
        }}
        schema={postJsonLd}
        noSuffix={isBn}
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

      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-10 flex flex-col lg:flex-row gap-6 sm:gap-8 max-w-full">

        {/* Left Sidebar: Table of Contents (Hidden on Mobile) */}
        <aside className="hidden lg:block w-full lg:w-1/4 lg:flex-shrink-0">
          <div className="sticky top-8 bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <div
              onClick={() => setTocOpen(!tocOpen)}
              className="flex justify-between items-center p-4 border-b border-gray-200 bg-gray-50/50 cursor-pointer select-none"
            >
              <p className="font-bold text-gray-900 text-sm">
                {titleToc}
              </p>
              <i className={`fas fa-chevron-up text-gray-600 transition-transform duration-300 ${tocOpen ? '' : 'rotate-180'}`} />
            </div>
            {tocOpen && (
              <div className="p-4 max-h-[calc(100vh-8rem)] overflow-y-auto transition-all duration-300">
                <TocList />
              </div>
            )}
          </div>
        </aside>

        {/* Right Main Content */}
        <main className="w-full lg:w-3/4 overflow-hidden">

          {/* Article Header Box */}
          <div id="post-top" className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-gray-200 mb-6 sm:mb-8">
            <div className="text-center">
              <h1 className="text-xl sm:text-4xl tracking-tight sm:tracking-normal font-bold text-gray-900 mb-4 leading-tight">{activeTitle}</h1>

              {/* Breadcrumbs */}
              <div className="flex flex-nowrap justify-start sm:justify-center items-center bg-gray-50 border border-gray-100 text-gray-600 rounded-lg text-sm px-4 py-2 mb-4 gap-2 overflow-x-auto no-scrollbar whitespace-nowrap">
                <Link href="/" className="text-[#9f1239] hover:underline flex items-center gap-1 shrink-0">
                  <i className="fas fa-home" /> {isBn ? "হোম" : "Home"}
                </Link>
                <span className="text-gray-300 shrink-0">/</span>
                <Link href="/dentistry" className="text-[#9f1239] hover:underline shrink-0">
                  {isBn ? "ডেন্টাল ব্লগ" : "Dental Blog"}
                </Link>
                <span className="text-gray-300 shrink-0">/</span>
                <span className="text-gray-700 shrink-0">{(activeTitle || '').slice(0, 32)}...</span>
              </div>

              {/* Meta Info */}
              <div className="flex flex-wrap justify-center items-center gap-x-4 sm:gap-x-6 gap-y-2 text-xs sm:text-sm font-medium text-gray-600 bg-gray-50 py-3 px-4 sm:px-6 rounded-lg w-full sm:w-auto mx-auto max-w-fit">
                <div className="flex items-center gap-2">
                  <i className="far fa-calendar-alt text-[#9f1239]" />
                  <span>{formatDate(post.published_at, isBn)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <img
                    src={authorAvatar}
                    alt={`${authorName} — author at Tech Dental`}
                    title={`${authorName} — author at Tech Dental`}
                    className="w-6 h-6 rounded-full border border-gray-300 object-cover"
                  />
                  <span className="text-[#881337] font-semibold">{authorName}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Table of Contents */}
          <div className="block lg:hidden w-full mb-6 sm:mb-8 bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <div
              onClick={() => setTocOpen(!tocOpen)}
              className="flex justify-between items-center p-4 border-b border-gray-200 bg-gray-50/50 cursor-pointer select-none"
            >
              <p className="font-bold text-gray-900 text-sm">
                {titleToc}
              </p>
              <i className={`fas fa-chevron-up text-gray-600 transition-transform duration-300 ${tocOpen ? '' : 'rotate-180'}`} />
            </div>
            {tocOpen && (
              <div className="p-4 max-h-[calc(100vh-8rem)] overflow-y-auto">
                <TocList />
              </div>
            )}
          </div>

          {/* Image and Introduction Flex Container */}
          <div className="flex flex-col lg:flex-row gap-6 sm:gap-8 mb-6 sm:mb-8 w-full">
            {/* Featured Image (Left) */}
            <div className={`w-full ${showIntroBox ? 'lg:w-1/2' : ''} rounded-xl overflow-hidden border border-gray-200 shadow-sm bg-white`}>
              <img
                src={post.img}
                alt={`${activeTitle} — Tech Dental dentistry article`}
                title={`${activeTitle} — Tech Dental dentistry article`}
                className="w-full h-auto object-cover aspect-video sm:aspect-[2/1]"
              />
            </div>

            {/* Introduction Box (Right) */}
            {showIntroBox && (
              <div className="w-full lg:w-1/2 bg-white p-5 sm:p-8 rounded-xl shadow-sm border border-gray-200 border-l-4 border-l-[#881337] flex flex-col justify-center">
                {intro ? (
                  <div
                    className="text-gray-700 text-[15px] sm:text-[16px] leading-relaxed [&_a]:text-[#881337] [&_a]:underline"
                    dangerouslySetInnerHTML={{ __html: intro.html }}
                  />
                ) : (
                  <p className="text-gray-700 text-[15px] sm:text-[16px] leading-relaxed">{activeExcerpt}</p>
                )}
              </div>
            )}
          </div>

          {/* Article Body — one clean card per H2 SEO section */}
          <div className="space-y-4 sm:space-y-5">
            {hasVisibleContent(articleSections.intro) && (
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                <div
                  className="rich-content-view wp-editor-content blog-content-body max-w-none text-gray-700 text-[15px] sm:text-[16px] leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: articleSections.intro }}
                />
              </div>
            )}

            {articleSections.sections.map((section, i) => (
              <section
                key={`article-section-${i}`}
                className="scroll-mt-6 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
              >
                {section.title && (
                  <h2
                    id={section.id || undefined}
                    className="mb-3 flex items-start gap-2.5 text-[20px] sm:text-[22px] font-extrabold leading-snug text-slate-900 scroll-mt-6"
                  >
                    <span className="mt-[6px] h-4 w-1 shrink-0 rounded-full bg-[#8b1d41]" />
                    <span dangerouslySetInnerHTML={{ __html: section.title }} />
                  </h2>
                )}

                {hasVisibleContent(section.body) && (
                  <div
                    className="rich-content-view wp-editor-content blog-content-body max-w-none text-gray-700 text-[15px] sm:text-[16px] leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: section.body }}
                  />
                )}
              </section>
            ))}
          </div>

          {/* FAQ Accordion Section (if post has faqs) */}
          {hasFaqs && (
            <div id="faq" className="mt-8 mb-6 sm:mb-8 bg-white p-5 sm:p-8 rounded-2xl shadow-sm border border-gray-200 scroll-mt-6">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2 border-b border-gray-100 pb-3">
                <span className="w-2 h-6 bg-[#881337] rounded-full inline-block" />
                <span>{titleFaq}</span>
              </h2>

              <div className="space-y-3">
                {faqList.map((f, i) => {
                  const qText = cleanQuestion(isBn ? f.q_bn : f.q);
                  const aText = isBn ? (f.a_bn || '') : f.a;
                  if (!qText && !aText) return null;
                  const isOpen = openFaq === i;

                  return (
                    <div
                      key={i}
                      className={`border rounded-xl overflow-hidden transition-all duration-200 ${
                        isOpen
                          ? 'border-[#881337]/50 shadow-xs bg-[#fdf2f4]/15'
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : i)}
                        className="w-full p-4 text-left font-semibold text-gray-900 text-sm sm:text-[15px] flex items-center justify-between transition gap-3 cursor-pointer"
                      >
                        <span className="flex items-center gap-3">
                          <span
                            className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 transition ${
                              isOpen ? 'bg-[#881337] text-white' : 'bg-rose-50 text-[#881337]'
                            }`}
                          >
                            {isBn ? toBnDigit(i + 1) : i + 1}
                          </span>
                          <span className={isOpen ? 'text-[#881337]' : 'text-gray-900'}>{qText}</span>
                        </span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-[#881337] shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 pt-1 text-sm text-gray-700 border-t border-rose-100/70 leading-relaxed bg-white/80">
                          {aText}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Why Choose Tech Dental — Contact Block */}
          <div className="p-5 sm:p-8 rounded-xl shadow-md border border-gray-200 mb-6 sm:mb-8 bg-gradient-to-br from-slate-50 to-white relative w-full overflow-hidden">
            {/* Left Accent Border */}
            <div className="absolute top-0 left-0 w-1.5 h-full bg-[#881337]" />

            <h2 className="!border-none !pb-0 !mb-4 text-[#4c0519] text-2xl font-bold">
              {titleCta}
            </h2>
            <p className="mb-4 text-gray-700 leading-relaxed">
              {ctaDesc}
            </p>

            {/* Call to action Banner */}
            <div className="bg-white rounded-lg p-4 my-6 shadow-sm border border-gray-200 flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
              <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center shrink-0 shadow-inner border border-gray-100">
                <i className="far fa-calendar-check text-[#881337] text-xl" />
              </div>
              <div className="flex flex-col justify-center h-full pt-1">
                <h3 className="font-bold text-gray-900 text-[16px] mb-1">
                  {ctaBannerTitle}
                </h3>
                <p className="text-[#881337] text-[14.5px] font-semibold m-0">
                  {ctaBannerSubtitle}
                </p>
              </div>
            </div>

            {/* Contact Info List */}
            <ul className="space-y-5 mt-8">
              <li className="flex items-start gap-4">
                <div className="bg-white shadow-sm border border-gray-100 w-9 h-9 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                  <i className="fas fa-map-marker-alt text-[#9f1239] text-[15px]" />
                </div>
                <div className="flex flex-col sm:flex-row sm:items-start w-full pt-1.5">
                  <div className="flex justify-between sm:w-[140px] shrink-0 font-semibold text-gray-900 pr-3">
                    <span>{isBn ? "প্রধান শাখা" : "Address"}</span>
                    <span className="hidden sm:inline text-gray-300">:</span>
                  </div>
                  <div className="text-gray-700 mt-0.5 sm:mt-0">
                    {ctaAddress}
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <div className="bg-white shadow-sm border border-gray-100 w-9 h-9 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                  <i className="fas fa-code-branch text-[#9f1239] text-[14px]" />
                </div>
                <div className="flex flex-col sm:flex-row sm:items-start w-full pt-1.5">
                  <div className="flex justify-between sm:w-[140px] shrink-0 font-semibold text-gray-900 pr-3">
                    <span>{isBn ? "অন্যান্য ব্রাঞ্চ" : "Other Branches"}</span>
                    <span className="hidden sm:inline text-gray-300">:</span>
                  </div>
                  <div className="text-gray-700 mt-0.5 sm:mt-0">
                    {ctaBranches}
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <div className="bg-white shadow-sm border border-gray-100 w-9 h-9 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                  <i className="fas fa-globe text-[#9f1239] text-[14px]" />
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center w-full pt-1.5">
                  <div className="flex justify-between sm:w-[140px] shrink-0 font-semibold text-gray-900 pr-3">
                    <span>{isBn ? "ওয়েবসাইট" : "Website"}</span>
                    <span className="hidden sm:inline text-gray-300">:</span>
                  </div>
                  <div className="mt-1 sm:mt-0">
                    <a href={ctaWebsite.startsWith('http') ? ctaWebsite : `https://${ctaWebsite}`} target="_blank" rel="noopener noreferrer" className="text-[#881337] font-medium hover:underline transition-colors break-all">
                      {ctaWebsite}
                    </a>
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <div className="bg-white shadow-sm border border-gray-100 w-9 h-9 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                  <i className="fas fa-phone-alt text-[#9f1239] text-[14px]" />
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center w-full pt-1.5">
                  <div className="flex justify-between sm:w-[140px] shrink-0 font-semibold text-gray-900 pr-3">
                    <span>{isBn ? "হটলাইন" : "Phone"}</span>
                    <span className="hidden sm:inline text-gray-300">:</span>
                  </div>
                  <div className="mt-1 sm:mt-0">
                    <a href={`tel:${ctaPhone.replace(/[^0-9+]/g, '')}`} className="text-[#881337] font-bold text-[17px] hover:underline transition-colors">
                      {ctaPhone}
                    </a>
                  </div>
                </div>
              </li>
            </ul>
          </div>

          {/* Footer Areas (Author & Related) */}
          <div className="mt-8 sm:mt-12 flex flex-col gap-8 sm:gap-12 w-full">

            {/* About the Author */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 sm:p-8 transition-shadow hover:shadow-md">
              <h3 className="text-xl font-bold font-serif mb-5 sm:mb-6 text-gray-900 border-b border-gray-100 pb-3">
                {titleAuthor}
              </h3>
              <div className="flex flex-col sm:flex-row gap-5 sm:gap-6 items-start sm:items-center">
                <div className="shrink-0 mx-auto sm:mx-0">
                  <img
                    src={authorAvatar}
                    alt={`${authorName} — author at Tech Dental`}
                    title={`${authorName} — author at Tech Dental`}
                    className="w-[80px] h-[80px] rounded-full object-cover border-2 border-gray-200 shadow-sm p-0.5 bg-white"
                  />
                </div>
                <div className="text-center sm:text-left">
                  <h4 className="text-[18px] font-serif font-bold text-[#4c0519] mb-2">{authorName}</h4>
                  <p className="text-gray-700 text-[14.5px] leading-[1.8] text-justify">
                    {authorBio}
                  </p>
                </div>
              </div>
            </div>

            {/* Related Articles */}
            {related.length > 0 && (
              <div className="mb-10 w-full overflow-hidden">
                <h3 className="text-xl font-bold font-serif pb-3 border-b border-gray-300 text-gray-900 mb-6">
                  {titleRelated}
                </h3>
                <div className="border border-gray-200 p-6 bg-white rounded-xl shadow-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {related.map((r) => {
                      const rTitle = (isBn && r.title_bn) ? r.title_bn : r.title;
                      const rExcerpt = (isBn && r.excerpt_bn) ? r.excerpt_bn : r.excerpt;
                      return (
                        <div key={r.id} className="group">
                          <Link href={`/dentistry/${r.slug}`} className="block">
                            {r.img && (
                              <img src={r.img} alt={`${rTitle} — Tech Dental dentistry article`} title={`${rTitle} — Tech Dental dentistry article`} className="w-full h-44 object-cover mb-3 border border-gray-200 rounded-lg group-hover:opacity-95 transition" />
                            )}
                            <h4 className="font-bold text-gray-900 text-[16px] group-hover:text-[#881337] transition-colors mb-2 leading-snug">{rTitle}</h4>
                            {rExcerpt && (
                              <p className="text-gray-600 text-[13.5px] line-clamp-2 leading-relaxed">{rExcerpt}</p>
                            )}
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

          </div>

        </main>
      </div>

      <GlobalFooter hideCtaStrip={true} />
    </div>
  );
}

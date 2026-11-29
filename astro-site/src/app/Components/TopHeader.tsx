import React, { useState, useMemo, useEffect } from "react";
import { MapPin, Menu, X, ChevronDown, Globe, Calendar } from "lucide-react";
import { usePage, router, Link } from "@inertiajs/react";
import { useLanguage } from "@/utils/useLanguage";
import { BOOKING_URL } from "@/utils/contact";
import {
  branchKeyFromPath,
  branchPathFromKey,
  branchPathFromSlug,
  priceListPath,
} from "../../lib/publicPaths";

interface TopHeaderProps {
  locations?: any[];
  selectedBranch?: string;
  onBranchChange?: (branch: string) => void;
  navMenu?: any;
  showBranchPicker?: boolean;
  showLanguageSwitcher?: boolean;
  showBookButton?: boolean;
  headerLogo?: string;
  brandNameLine1?: string;
  brandNameLine2?: string;
  /** Explicit language URLs for pages whose slug changes between languages (e.g. services). */
  languageUrls?: { en: string; bn: string | null };
}

interface DrawerMenuItemProps {
  item: any;
  onClose: () => void;
  depth?: number;
  isOpen: boolean;
  onToggle: () => void;
}

const DrawerMenuItem: React.FC<DrawerMenuItemProps> = ({
  item,
  onClose,
  depth = 0,
  isOpen,
  onToggle,
}) => {
  const [openChildKey, setOpenChildKey] = useState<string | number | null>(null);
  const hasChildren = Array.isArray(item.children) && item.children.length > 0;
  const isLinkable = Boolean(item.url && item.url !== '#');

  const handleToggle = (e: React.MouseEvent) => {
    if (hasChildren) {
      e.preventDefault();
      e.stopPropagation();
      onToggle();
    }
  };

  return (
    <div className="relative group/item">
      <div
        onClick={hasChildren && !isLinkable ? handleToggle : undefined}
        className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs transition-all cursor-pointer ${
          depth === 0
            ? 'text-slate-800 hover:text-sky-600 hover:bg-sky-50/80 font-extrabold'
            : depth === 1
            ? 'text-slate-700 hover:text-sky-600 hover:bg-slate-100/90 font-semibold'
            : 'text-slate-600 hover:text-sky-600 hover:bg-slate-100/60 font-medium'
        }`}
      >
        <a
          href={item.url || '#'}
          onClick={(e) => {
            if (hasChildren && !isLinkable) {
              handleToggle(e);
            } else {
              onClose();
            }
          }}
          className="flex items-center gap-2.5 flex-1 no-underline text-inherit cursor-pointer"
        >
          <span
            className={`w-1.5 h-1.5 rounded-full transition-transform ${
              depth === 0
                ? 'bg-sky-500'
                : depth === 1
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{item.title}</span>
        </a>

        {hasChildren && (
          <button
            type="button"
            onClick={handleToggle}
            className="p-1 hover:bg-sky-100 text-slate-400 hover:text-sky-600 rounded-lg transition-colors cursor-pointer ml-2"
            aria-label={`Toggle ${item.title} sub-menu`}
          >
            <ChevronDown
              size={14}
              className={`transition-transform duration-200 ${
                isOpen ? 'rotate-180 text-sky-600' : ''
              }`}
            />
          </button>
        )}
      </div>

      {/* Sub-menu Dropdown Items - ONLY visible when clicked open */}
      {hasChildren && isOpen && (
        <div className="pl-3 pr-1 py-1 space-y-1 border-l-2 border-sky-300 ml-3.5 my-1 animate-in fade-in slide-in-from-top-1 duration-150 bg-slate-50/60 rounded-r-xl">
          {item.children.map((child: any, idx: number) => {
            const childKey = child.id ?? child.title ?? idx;
            return (
              <DrawerMenuItem
                key={childKey}
                item={child}
                isOpen={openChildKey === childKey}
                onToggle={() => setOpenChildKey((prev) => (prev === childKey ? null : childKey))}
                onClose={onClose}
                depth={depth + 1}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export const TopHeader: React.FC<TopHeaderProps> = ({
  locations = [],
  selectedBranch = "",
  onBranchChange = () => {},
  navMenu,
  showBranchPicker,
  showLanguageSwitcher,
  showBookButton,
  headerLogo: propLogo,
  brandNameLine1: propLine1,
  brandNameLine2: propLine2,
  languageUrls,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openDrawerMenuKey, setOpenDrawerMenuKey] = useState<string | number | null>(null);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [isBranchDropdownOpen, setIsBranchDropdownOpen] = useState(false);
  const { language, setLanguage, isBn } = useLanguage();

  // Safely detect current route & shared site settings
  let currentPath = '';
  let pageProps: any = {};
  try {
    const page = usePage();
    pageProps = page?.props || {};
    currentPath = page?.url || '';
  } catch {
    // outside inertia context
  }
  if (!currentPath && typeof window !== 'undefined') {
    currentPath = window.location.pathname;
  }
  const cleanPath = (currentPath || '').toLowerCase().split('?')[0];
  const pathWithoutBn = cleanPath.startsWith('/bn/')
    ? cleanPath.replace('/bn', '')
    : (cleanPath === '/bn' ? '/' : cleanPath);

  const siteSettings = pageProps.site_settings || {};
  const headerSettings = siteSettings.header_settings;

  const currentPageKey = useMemo(() => {
    const p = pathWithoutBn;
    if (p === '/' || p === '') return 'home';
    if (branchKeyFromPath(p)) return 'branch';
    if (p.startsWith('/our-services') || p.startsWith('/service/')) return 'services';
    if (p.startsWith('/doctors') || p.startsWith('/doctor/')) return 'doctors';
    if (
      p.startsWith('/dentistry') ||
      p.startsWith('/guides') ||
      p.startsWith('/dental-guides') ||
      p.startsWith('/medication') ||
      p.startsWith('/medicine') ||
      p.startsWith('/posts') ||
      p.startsWith('/post')
    ) {
      return 'blog';
    }
    if (p.startsWith('/book-an-appointment')) return 'appointment';
    if (p.startsWith('/page/about') || p.startsWith('/about-tech-dental')) return 'about';
    return 'default';
  }, [pathWithoutBn]);

  const activePageConfig = headerSettings?.pages?.[currentPageKey] || headerSettings?.pages?.default;

  const pageCustomLogo = activePageConfig?.override_logo ? activePageConfig.custom_logo : null;
  const activeLogo = pageCustomLogo || propLogo || siteSettings.header_logo;
  const activeLine1 = propLine1 ?? siteSettings.brand_name_line1 ?? 'TECH';
  const activeLine2 = propLine2 ?? siteSettings.brand_name_line2 ?? 'DENTAL';
  const isSticky = headerSettings?.global?.sticky !== false;
  const currentVariant = activePageConfig?.variant || 'full';
  const showAnnouncement = currentVariant === 'announcement';
  const announcementText = activePageConfig?.announcement_text || headerSettings?.global?.announcement_text || 'Welcome to Tech Dental – Painless Digital Dental Care across Dhaka';

  // Only show Language Switcher on Medicine Pharmacy and Dental Blog / Guides
  const isLanguageSwitcherVisible = useMemo(() => {
    if (showLanguageSwitcher === false) return false;
    if (showLanguageSwitcher === true) return true;

    return (
      pathWithoutBn === '/medication' ||
      pathWithoutBn.startsWith('/medication/') ||
      pathWithoutBn === '/medicine' ||
      pathWithoutBn.startsWith('/medicine/') ||
      pathWithoutBn === '/our-services' ||
      pathWithoutBn.startsWith('/service/') ||
      pathWithoutBn === '/service' ||
      pathWithoutBn.startsWith('/service/') ||
      pathWithoutBn === '/dentistry' ||
      pathWithoutBn.startsWith('/dentistry/') ||
      pathWithoutBn === '/dental-guides' ||
      pathWithoutBn.startsWith('/dental-guides/') ||
      pathWithoutBn === '/guides' ||
      pathWithoutBn.startsWith('/guides/') ||
      pathWithoutBn === '/posts' ||
      pathWithoutBn.startsWith('/posts/') ||
      pathWithoutBn === '/post' ||
      pathWithoutBn.startsWith('/post/') ||
      pathWithoutBn === '/patient-rights' ||
      pathWithoutBn.startsWith('/patient-rights/')
    );
  }, [showLanguageSwitcher, pathWithoutBn]);

  // Hide branch picker on Blog, Dental Guides, Medicines, and related Single views or per page config
  const isBranchPickerVisible = useMemo(() => {
    if (showBranchPicker === false) return false;

    // Blog, Dental Guides, Medicines, and related single views ALWAYS hide branch picker
    const isEditorialOrMedicine =
      pathWithoutBn === '/dentistry' ||
      pathWithoutBn.startsWith('/dentistry/') ||
      pathWithoutBn === '/medication' ||
      pathWithoutBn.startsWith('/medication/') ||
      pathWithoutBn === '/medicine' ||
      pathWithoutBn.startsWith('/medicine/') ||
      pathWithoutBn === '/dental-guides' ||
      pathWithoutBn.startsWith('/dental-guides/') ||
      pathWithoutBn === '/guides' ||
      pathWithoutBn.startsWith('/guides/') ||
      pathWithoutBn === '/posts' ||
      pathWithoutBn.startsWith('/posts/') ||
      pathWithoutBn === '/post' ||
      pathWithoutBn.startsWith('/post/') ||
      pathWithoutBn === '/patient-rights' ||
      pathWithoutBn.startsWith('/patient-rights/');

    if (isEditorialOrMedicine) {
      return false;
    }

    if (currentVariant === 'minimal' && activePageConfig?.show_branch_picker !== true) {
      return false;
    }

    if (activePageConfig && activePageConfig.show_branch_picker !== undefined) {
      return Boolean(activePageConfig.show_branch_picker);
    }

    if (showBranchPicker === true) return true;

    return true;
  }, [showBranchPicker, pathWithoutBn, activePageConfig, currentVariant]);

  // Book Appointment CTA Button: Hidden on Blog, Medicines, and related Single views or when showBookButton === false
  const isBookButtonVisible = useMemo(() => {
    if (showBookButton === false) return false;

    const isEditorialOrMedicine =
      pathWithoutBn === '/dentistry' ||
      pathWithoutBn.startsWith('/dentistry/') ||
      pathWithoutBn === '/medication' ||
      pathWithoutBn.startsWith('/medication/') ||
      pathWithoutBn === '/medicine' ||
      pathWithoutBn.startsWith('/medicine/') ||
      pathWithoutBn === '/dental-guides' ||
      pathWithoutBn.startsWith('/dental-guides/') ||
      pathWithoutBn.startsWith('/guides') ||
      pathWithoutBn.startsWith('/posts') ||
      pathWithoutBn.startsWith('/post');

    if (isEditorialOrMedicine) {
      return false;
    }

    if (showBookButton === true) return true;
    return true;
  }, [showBookButton, pathWithoutBn]);

  // Language switch handler: toggles language, and dynamically updates URL with /bn/ on single blog & medicine
  const handleLanguageSwitch = (targetLang: 'en' | 'bn') => {
    setLanguage(targetLang);

    // Pages whose slug differs between languages pass explicit URLs.
    if (languageUrls) {
      const target = targetLang === 'bn' ? languageUrls.bn : languageUrls.en;
      if (target) {
        if (cleanPath !== String(target).toLowerCase()) router.visit(target);
        return;
      }
    }

    // Only for single blog & medicine & patient rights: dynamically switch URL
    const singleBlogMatch = cleanPath.match(/^(?:\/bn)?\/dentistry\/([^\/]+)$/i);
    const singleMedicineMatch = cleanPath.match(/^(?:\/bn)?\/medication\/([^\/]+)$/i);
    const branchKey = branchKeyFromPath(cleanPath);
    const isPatientRights = cleanPath.match(/^(?:\/bn)?\/patient-rights(?:\/.*)?$/i);
    const isServiceList = cleanPath === '/our-services' || cleanPath === '/bn/services';
    const singleServiceMatch = cleanPath.match(/^(?:\/bn)?\/services?\/([^\/]+)$/i);
    const isBlogList = pathWithoutBn === '/dentistry';
    const isBlogOthers = pathWithoutBn === '/dentistry/others';

    if (isBlogList) {
      router.visit(targetLang === 'bn' ? '/bn/dentistry' : '/dentistry');
    } else if (isBlogOthers) {
      router.visit(targetLang === 'bn' ? '/bn/dentistry/others' : '/dentistry/others');
    } else if (isServiceList) {
      router.visit(targetLang === 'bn' ? '/bn/services' : '/our-services');
    } else if (singleServiceMatch) {
      if (languageUrls) {
        const target = targetLang === 'bn' ? languageUrls.bn : languageUrls.en;
        if (target) router.visit(target);
      } else {
        const targetUrl = targetLang === 'bn'
          ? `/bn/services/${singleServiceMatch[1]}`
          : `/service/${singleServiceMatch[1]}`;
        if (cleanPath !== targetUrl.toLowerCase()) {
          router.visit(targetUrl);
        }
      }
    } else if (isPatientRights) {
      const targetUrl = targetLang === 'bn' ? '/bn/patient-rights' : '/patient-rights';
      if (cleanPath !== targetUrl.toLowerCase()) {
        router.visit(targetUrl);
      }
    } else if (branchKey) {
      const targetUrl = branchPathFromKey(branchKey, targetLang === 'bn');
      if (cleanPath !== targetUrl.toLowerCase()) {
        router.visit(targetUrl);
      }
    } else if (singleBlogMatch) {
      const slug = singleBlogMatch[1];
      const targetUrl = targetLang === 'bn' ? `/bn/dentistry/${slug}` : `/dentistry/${slug}`;
      if (cleanPath !== targetUrl.toLowerCase()) {
        router.visit(targetUrl);
      }
    } else if (singleMedicineMatch) {
      const slug = singleMedicineMatch[1];
      const targetUrl = targetLang === 'bn' ? `/bn/medication/${slug}` : `/medication/${slug}`;
      if (cleanPath !== targetUrl.toLowerCase()) {
        router.visit(targetUrl);
      }
    }
  };

  // Format branches dynamically so names NEVER appear blank
  const formattedBranches = useMemo(() => {
    const list = Array.isArray(locations) && locations.length > 0
      ? locations
      : [
          { id: '1', slug: 'mirpur', name: 'Mirpur' },
          { id: '2', slug: 'uttara', name: 'Uttara' },
          { id: '3', slug: 'badda', name: 'Badda' },
          { id: '4', slug: 'jatrabari', name: 'Jatrabari' },
        ];

    return list.map((loc: any) => {
      const rawName = loc.name || loc.branch_name || loc.city || loc.shortName || `Branch ${loc.id}`;
      // Clean display name (e.g., 'Mirpur 10 Branch' -> 'Mirpur')
      let cleanName = rawName.replace(/branch/gi, '').replace(/\b\d+\b/g, '').trim();
      if (!cleanName) cleanName = rawName;

      const slug = (loc.slug || cleanName.toLowerCase().replace(/\s+/g, '-')).trim();

      return {
        id: String(loc.id || loc.location_id || slug),
        slug: slug,
        name: cleanName,
      };
    });
  }, [locations]);

  // Determine active branch on canonical branch URLs (old-site slugs).
  const activeBranch = useMemo(() => {
    const key = branchKeyFromPath(cleanPath) || branchKeyFromPath(pathWithoutBn);

    if (key) {
      const match = formattedBranches.find(
        (b) => b.slug === key || b.id === key
      );
      if (match) return match;
    }
    if (selectedBranch) {
      const match = formattedBranches.find(
        (b) => b.slug === String(selectedBranch).toLowerCase() || b.id === String(selectedBranch)
      );
      if (match) return match;
    }
    return null;
  }, [formattedBranches, cleanPath, pathWithoutBn, selectedBranch]);

  // Parse Menu Items from saved NavMenu or fallback
  const rawMenuItems = useMemo(() => {
    if (navMenu && navMenu.items_json) {
      try {
        const parsed = typeof navMenu.items_json === 'string' ? JSON.parse(navMenu.items_json) : navMenu.items_json;
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.error("Failed to parse navMenu items_json", e);
      }
    }
    return [
      { title: 'Doctors', url: '/doctors', level: 0 },
      { title: 'Dr. Aysha Siddika', url: '/doctors/dr-aysha-siddika', level: 1 },
      { title: 'Dr. Sayera Tabussum Elmee', url: '/doctors/dr-sayera-tabassum-elmee', level: 1 },
      { title: 'Dr. Roquaya Akhter', url: '/doctors/dr-roquaya-akhter', level: 1 },
      { title: 'Dr. Hasna Hena Bhuiyan Nishi', url: '/doctors/dr-hasna-hena-bhuiy-nishi', level: 1 },
      { title: 'Dr Afsana Mim', url: '/doctors/dr-afsana-mim', level: 1 },
      { title: 'See All', url: '/doctors', level: 1 },
      { title: 'Branch', url: '#', level: 0 },
      { title: 'Mirpur', url: '/mirpur-branch', level: 1 },
      { title: 'Uttara', url: '/best-dentist-in-uttara', level: 1 },
      { title: 'Badda', url: '/best-dentist-in-badda', level: 1 },
      { title: 'Jatrabari', url: '/best-dentist-jatrabari-en', level: 1 },
      { title: 'Services', url: '/our-services', level: 0 },
      { title: 'Fillings', url: '/service/tooth-filling-cost-bd', level: 1 },
      { title: 'Fiber Bridge', url: '/service/dental-bridge-cost-bangladesh-en', level: 1 },
      { title: 'Veneers', url: '/service/direct-composite-veneers-teeth', level: 1 },
      { title: 'Scaling & Polishing', url: '/service/teeth-scaling-polishing-price-bd', level: 1 },
      { title: 'Tooth Extraction', url: '/service/tooth-extraction-cost-bangaldesh', level: 1 },
      { title: 'Braces', url: '/service/teeth-braces-cost-bangladesh', level: 1 },
      { title: 'See All', url: '/our-services', level: 1 },
      { title: 'Price List', url: priceListPath(false), level: 0 },
      { title: 'Blog', url: '#', level: 0 },
      { title: 'Dental', url: '/dentistry', level: 1 },
      { title: 'Medicine', url: '/medication', level: 1 },
      { title: 'Others', url: '/dentistry/others', level: 1 },
      { title: 'About us', url: '#', level: 0 },
      { title: 'About Tech Dental', url: '/about-tech-dental', level: 1 },
      { title: 'Corporate Team', url: '/corporate-tram-en', level: 1 },
    ];
  }, [navMenu]);

  // Transform flat menu items array with `level` into nested tree structure
  const menuTree = useMemo(() => {
    if (!Array.isArray(rawMenuItems) || rawMenuItems.length === 0) return [];

    const tree: any[] = [];
    const stack: { item: any; level: number }[] = [];

    // Filter out Privacy Policy and Terms of Service as they belong only to footer
    const filteredItems = rawMenuItems.filter((item) => {
      const t = String(item.title || '').trim().toLowerCase();
      const u = String(item.url || '').trim().toLowerCase();
      if (t === 'privacy policy' || t === 'terms of service' || t === 'terms & conditions') return false;
      if (u.includes('privacy-policy') || u.includes('terms-of-service')) return false;
      return true;
    });

    filteredItems.forEach((rawItem) => {
      const level = Number(rawItem.level || 0);
      let targetUrl = rawItem.url || '#';

      // Branch submenu items link straight to the canonical old-site URL.
      const titleLower = String(rawItem.title || '').toLowerCase().trim();
      if (['mirpur', 'uttara', 'badda', 'jatrabari'].includes(titleLower)) {
        targetUrl = branchPathFromKey(titleLower, false);
      } else if (targetUrl.startsWith('/page/branch-')) {
        targetUrl = branchPathFromSlug(targetUrl.replace('/page/branch-', ''), false);
      } else if (targetUrl === '/page/badda') {
        targetUrl = '/best-dentist-in-badda';
      } else if (targetUrl === '/page/jatrabari') {
        targetUrl = '/best-dentist-jatrabari-en';
      } else if (targetUrl === '/page/about') {
        targetUrl = '/about-tech-dental';
      } else if (targetUrl === '/page/team') {
        targetUrl = '/corporate-tram-en';
      } else if (targetUrl === '/page/medicines') {
        targetUrl = '/medication';
      } else if (targetUrl === '/page/blog') {
        targetUrl = '/dentistry';
      }

      const item = { ...rawItem, url: targetUrl, children: [] };

      while (stack.length > 0 && stack[stack.length - 1].level >= level) {
        stack.pop();
      }

      if (stack.length === 0) {
        tree.push(item);
      } else {
        stack[stack.length - 1].item.children.push(item);
      }

      stack.push({ item, level });
    });

    return tree;
  }, [rawMenuItems]);

  return (
    <>
      {showAnnouncement && (
        <div className="w-full bg-gradient-to-r from-[#800038] via-[#a51547] to-[#800038] text-white py-1.5 px-4 text-center text-xs font-bold tracking-wide flex items-center justify-center gap-2">
          <span className="w-2 h-2 rounded-full bg-pink-400 animate-pulse" />
          <span>{announcementText}</span>
        </div>
      )}
      <header className={`w-full flex items-center justify-between px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 pt-4 pb-3 bg-white border-b border-slate-100 ${isSticky ? 'sticky top-0' : ''} z-40`}>
        
        {/* Left Side: Hamburger Menu Icon (Mobile Only) + Brand Logo + Desktop Nav */}
        <div className="flex items-center gap-4 sm:gap-6 md:gap-7 lg:gap-8">
          {/* Hamburger Menu Icon Button on Left of Logo - Mobile Only */}
          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            className="p-2 text-slate-700 hover:text-sky-600 hover:bg-slate-100 rounded-xl transition-all cursor-pointer border border-slate-200 shadow-2xs flex items-center justify-center md:hidden"
            title="Open Site Navigation Menu"
            aria-label="Open Navigation Menu"
          >
            <Menu size={20} />
          </button>

          {/* Brand Logo */}
          <a href="/" className="flex items-center gap-2 no-underline group shrink-0" aria-label="Tech Dental Home">
            {activeLogo ? (
              <img
                src={activeLogo}
                alt="Tech Dental Care logo — dental clinic in Dhaka, Bangladesh"
                title="Tech Dental Care — dental clinic in Dhaka, Bangladesh"
                className="h-7 sm:h-9 md:h-10 lg:h-11 w-auto max-w-[150px] sm:max-w-[190px] md:max-w-[230px] object-contain transition-transform duration-200 group-hover:scale-[1.03]"
              />
            ) : (
              <>
                <svg
                  className="w-[34px] h-[34px] transition-transform duration-200 group-hover:scale-105"
                  viewBox="0 0 120 120"
                  fill="none"
                >
                  {/* Sparkle */}
                  <path
                    d="M42 22L45 10L48 22L60 25L48 28L45 40L42 28L30 25L42 22Z"
                    fill="#111111"
                  />
                  {/* Maroon Tooth */}
                  <path
                    d="M24 55C24 40 38 34 50 34C60 34 68 40 78 40C88 40 96 46 96 55C96 70 88 95 82 108C78 114 70 114 66 106L60 92L54 106C50 114 42 114 38 108C32 95 24 70 24 55Z"
                    fill="#800038"
                  />
                  {/* Dark Tooth Base */}
                  <path
                    d="M24 75C26 95 34 105 38 108C42 114 50 114 54 106L60 92L66 106C70 114 78 114 82 108C86 105 94 95 96 75C80 82 40 82 24 75Z"
                    fill="#111111"
                  />
                </svg>

                <div className="flex flex-col leading-none">
                  <span className="text-[1.1rem] font-extrabold text-primary-maroon">
                    TECH
                  </span>
                  <span className="text-[0.9rem] font-black text-primary-black">
                    DENTAL
                  </span>
                </div>
              </>
            )}
          </a>

          {/* Desktop Navigation Menu: Starts right after logo, Appointment excluded */}
          <nav className="hidden md:flex items-center gap-4 lg:gap-6 xl:gap-7 ml-2 lg:ml-4">
            {menuTree
              .filter((item) => {
                const t = String(item.title || "").toLowerCase().trim();
                return t !== "appointment" && item.url !== "/book-an-appointment" && item.url !== BOOKING_URL;
              })
              .map((item) => {
                const hasChildren = Array.isArray(item.children) && item.children.length > 0;
                const isItemActive =
                  (item.url && item.url !== '#' && (item.url === '/' ? pathWithoutBn === '/' : pathWithoutBn === item.url || pathWithoutBn.startsWith(item.url + '/'))) ||
                  (hasChildren && item.children.some((child: any) => pathWithoutBn === child.url || pathWithoutBn.startsWith(child.url + '/')));

                if (hasChildren) {
                  const isOpen = openDropdown === item.title;
                  const isLinkable = Boolean(item.url && item.url !== '#');
                  const parentClass = `inline-flex items-center text-[14px] lg:text-[15px] font-bold transition-colors no-underline py-1 relative ${
                    isItemActive || isOpen
                      ? "text-blue-600 font-bold"
                      : "text-slate-700 hover:text-blue-600"
                  }`;
                  return (
                    <div
                      key={item.id || item.title}
                      className="relative group py-2"
                      onMouseEnter={() => setOpenDropdown(item.title)}
                      onMouseLeave={() => setOpenDropdown(null)}
                    >
                      <div className="flex items-center gap-0.5">
                        {isLinkable ? (
                          <Link
                            href={item.url}
                            onClick={() => setOpenDropdown(null)}
                            className={parentClass}
                          >
                            <span>{item.title}</span>
                            {(isItemActive || isOpen) && (
                              <span className="absolute -bottom-1 left-0 right-0 h-[2.5px] bg-blue-600 rounded-full" />
                            )}
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setOpenDropdown(isOpen ? null : item.title)}
                            className={`${parentClass} cursor-pointer select-none`}
                          >
                            <span>{item.title}</span>
                            {(isItemActive || isOpen) && (
                              <span className="absolute -bottom-1 left-0 right-0 h-[2.5px] bg-blue-600 rounded-full" />
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setOpenDropdown(isOpen ? null : item.title)}
                          className="p-0.5 text-slate-500 hover:text-blue-600 transition-colors cursor-pointer"
                          aria-label={`Toggle ${item.title} sub-menu`}
                          aria-expanded={isOpen}
                        >
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-200 ${
                              isOpen ? "rotate-180 text-blue-600" : "group-hover:text-blue-600"
                            }`}
                          />
                        </button>
                      </div>

                      {/* Dropdown Card matching demo image */}
                      <div
                        className={`absolute left-0 top-full pt-1.5 z-50 transition-all duration-200 ${
                          isOpen
                            ? "opacity-100 visible translate-y-0"
                            : "opacity-0 invisible -translate-y-1.5 pointer-events-none"
                        }`}
                      >
                        <div className="bg-white border border-slate-100 rounded-2xl shadow-xl p-2 min-w-[250px] w-max ring-1 ring-black/5">
                          {item.children.map((child: any) => {
                            const isChildActive = pathWithoutBn === child.url || pathWithoutBn.startsWith(child.url + '/');
                            const isSeeAll = String(child.title || '').trim().toLowerCase() === 'see all';
                            return (
                              <React.Fragment key={child.id || child.title}>
                                {isSeeAll && <div className="my-1 border-t border-slate-100" />}
                                <Link
                                  href={child.url}
                                  onClick={() => setOpenDropdown(null)}
                                  className={`block whitespace-nowrap px-3.5 py-2.5 text-sm rounded-xl transition-colors no-underline ${
                                    isSeeAll
                                      ? "font-bold text-blue-600 hover:bg-blue-50/70 hover:text-blue-700"
                                      : isChildActive
                                        ? "text-blue-600 bg-blue-50/70 font-semibold"
                                        : "text-slate-700 font-medium hover:text-slate-950 hover:bg-slate-50"
                                  }`}
                                >
                                  {child.title}
                                  {isSeeAll && <span aria-hidden="true"> →</span>}
                                </Link>
                              </React.Fragment>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.id || item.title}
                    href={item.url}
                    className={`inline-flex items-center text-[14px] lg:text-[15px] font-bold transition-colors no-underline py-1 relative ${
                      isItemActive
                        ? "text-blue-600 font-bold"
                        : "text-slate-700 hover:text-blue-600"
                    }`}
                  >
                    <span>{item.title}</span>
                    {isItemActive && (
                      <span className="absolute -bottom-1 left-0 right-0 h-[2.5px] bg-blue-600 rounded-full" />
                    )}
                  </Link>
                );
              })}
          </nav>
        </div>

        {/* Right Side: Language Switcher (EN | বাংলা) + Branch Dropdown Selector */}
        <div className="flex items-center gap-2">
          {/* Language Switcher Pill - Only visible on Medicine Pharmacy & Dental Blog */}
          {isLanguageSwitcherVisible && (
            <div
              id="headerLanguageSwitcher"
              className="flex items-center h-7 sm:h-8 md:h-11 p-0.5 bg-slate-100/90 rounded-full border border-slate-200/90 shadow-2xs select-none"
              title={language === 'bn' ? 'ভাষা পরিবর্তন করুন (বাংলা / ইংরেজি)' : 'Switch Language (English / Bangla)'}
            >
              <button
                type="button"
                onClick={() => handleLanguageSwitch('en')}
                className={`h-full px-2 sm:px-2.5 md:px-3 rounded-full text-[10px] sm:text-[11px] md:text-xs font-bold transition-all cursor-pointer ${
                  language === 'en'
                    ? 'bg-white text-slate-900 shadow-xs font-black'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => handleLanguageSwitch('bn')}
                className={`h-full px-2 sm:px-2.5 md:px-3 rounded-full text-[10px] sm:text-[11px] md:text-xs font-bold transition-all cursor-pointer ${
                  language === 'bn'
                    ? 'bg-[#800038] text-white shadow-xs font-black'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                বাংলা
              </button>
            </div>
          )}

          {/* Book Appointment CTA Button (Mobile & Desktop Web) - Hidden on Blog & Medicine */}
          {isBookButtonVisible && (
            <a
              href={BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="book-btn h-7 sm:h-8 md:h-11 px-2.5 sm:px-3 md:px-5 gap-1 md:gap-2 text-[11px] sm:text-xs md:text-[15px] font-sans font-medium shrink-0"
              aria-label="Book Appointment"
            >
              <i className="ti ti-calendar-plus" />
              <span>Book</span>
            </a>
          )}

          {/* Variant-specific CTA Actions */}
          {currentVariant === 'minimal' && (
            <a
              href={BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-[#800038] hover:bg-[#990044] text-white px-3 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-bold shadow-xs hover:shadow transition-all no-underline shrink-0"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Appointment</span>
            </a>
          )}
        </div>
      </header>

      {/* Slide-over Drawer / Modal Menu */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex animate-in fade-in duration-200">
          <div className="w-80 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col p-6 animate-in slide-in-from-left duration-200 border-r border-slate-200 overflow-y-auto">
            
            <div className="space-y-4">
              {/* Drawer Top Header: Clean Close Button on Top Right */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  {activeLogo ? (
                    <img
                      src={activeLogo}
                      alt="Tech Dental Care logo — dental clinic in Dhaka, Bangladesh"
                      title="Tech Dental Care — dental clinic in Dhaka, Bangladesh"
                      className="h-8 max-h-9 w-auto max-w-[170px] object-contain"
                    />
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[1.05rem] font-extrabold text-primary-maroon">TECH</span>
                      <span className="text-[0.88rem] font-black text-primary-black">DENTAL</span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setIsMenuOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                  aria-label="Close navigation menu"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Menu Items List */}
              <div className="space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 pb-2">
                  Select Page:
                </div>
                {menuTree.map((item: any, idx: number) => {
                  const itemKey = item.id ?? item.title ?? idx;
                  return (
                    <DrawerMenuItem
                      key={itemKey}
                      item={item}
                      isOpen={openDrawerMenuKey === itemKey}
                      onToggle={() =>
                        setOpenDrawerMenuKey((prev) => (prev === itemKey ? null : itemKey))
                      }
                      onClose={() => setIsMenuOpen(false)}
                      depth={0}
                    />
                  );
                })}
              </div>
            </div>

            {/* Backdrop Click to Close */}
          </div>
          <div className="flex-1 cursor-pointer" onClick={() => setIsMenuOpen(false)} />
        </div>
      )}
    </>
  );
};

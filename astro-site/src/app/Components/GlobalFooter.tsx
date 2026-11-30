import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Sparkles, Calendar, ArrowRight, Phone, MapPin } from 'lucide-react';

import { HOTLINE_DISPLAY, WHATSAPP, WHATSAPP_DISPLAY, WHATSAPP_INTL, BOOKING_URL, resolveBookingUrl } from '@/utils/contact';

interface LinkItem {
  label: string;
  url: string;
}

interface BranchItem {
  name: string;
  address?: string;
  url: string;
}

interface GlobalFooterProps {
  hideCtaStrip?: boolean;
  className?: string;
  customSettings?: any; // For live preview in backend
}

/**
 * Tabler outline icons (the exact glyphs used in the owner's footer mockup),
 * inlined so the footer does not depend on an icon webfont CDN.
 */
const TablerIcon: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const PhoneCallIcon: React.FC = () => (
  <TablerIcon>
    <path d="M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2" />
    <path d="M15 7a2 2 0 0 1 2 2" />
    <path d="M15 3a6 6 0 0 1 6 6" />
  </TablerIcon>
);

const WhatsAppIcon: React.FC = () => (
  <TablerIcon>
    <path d="M3 21l1.65 -3.8a9 9 0 1 1 3.4 2.9l-5.05 .9" />
    <path d="M9 10a.5 .5 0 0 0 1 0v-1a.5 .5 0 0 0 -1 0v1a5 5 0 0 0 5 5h1a.5 .5 0 0 0 0 -1h-1a.5 .5 0 0 0 0 1" />
  </TablerIcon>
);

const MailIcon: React.FC = () => (
  <TablerIcon>
    <path d="M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10z" />
    <path d="M3 7l9 6l9 -6" />
  </TablerIcon>
);

const ChevronRightIcon: React.FC = () => (
  <TablerIcon>
    <path d="M9 6l6 6l-6 6" />
  </TablerIcon>
);

export const GlobalFooter: React.FC<GlobalFooterProps> = ({ hideCtaStrip = false, className = '', customSettings }) => {
  const pageProps = usePage()?.props as any;
  const siteSettings = pageProps?.site_settings || {};
  const footerSettings = customSettings || siteSettings?.footer_settings || {};

  // Check if footer is enabled (default true)
  if (footerSettings.enabled === false) {
    return null;
  }

  const brandName = footerSettings.brand_name || siteSettings?.company_name || 'Tech Dental';
  const brandLogoText = footerSettings.brand_logo_text || 'TD';
  // The transparent TECH DENTAL header logo: no tile, no background, no shadow.
  const brandLogoImage = footerSettings.brand_logo_image || siteSettings?.header_logo || '/uploads/images/tech-dental-header-logo.webp';

  const hotline = footerSettings.hotline || siteSettings?.contact_phone || HOTLINE_DISPLAY;
  const whatsapp = footerSettings.whatsapp || WHATSAPP;
  const email = footerSettings.email || siteSettings?.contact_email || 'info@techdentalcare.com';
  const copyright = footerSettings.copyright || `© ${new Date().getFullYear()} ${brandName} Care Center. All rights reserved.`;

  // Quick Links
  const quickLinksTitle = footerSettings.quick_links_title || 'Quick Links';
  const defaultQuickLinks: LinkItem[] = [
    { label: 'Home', url: '/' },
    { label: 'Services & Pricing', url: '/our-services' },
    { label: 'Specialist Doctors', url: '/doctors' },
    { label: 'Treatment Price List', url: '/tech-dental-treatment-price-list-bangladesh' },
    { label: 'Medicines & Care', url: '/medication' },
    { label: 'How to Pay', url: '/how-to-pay' },
    { label: 'About Tech Dental', url: '/about-tech-dental' },
    { label: 'Book Appointment', url: BOOKING_URL },
  ];
  const quickLinks: LinkItem[] = Array.isArray(footerSettings.quick_links) && footerSettings.quick_links.length > 0
    ? footerSettings.quick_links
    : defaultQuickLinks;

  // Branches
  const branchesTitle = footerSettings.branches_title || 'Our Branches';
  const defaultBranches: BranchItem[] = [
    { name: 'Mirpur Branch', address: 'Shewrapara, Rokeya Sarani (Pillar 318)', url: '/mirpur-branch' },
    { name: 'Uttara Branch', address: 'Sector 7, Jasimuddin Avenue, Dhaka', url: '/best-dentist-in-uttara' },
    { name: 'Badda Branch', address: 'Middle Badda, Pragati Sarani, Dhaka', url: '/best-dentist-in-badda' },
    { name: 'Jatrabari Branch', address: 'Shahid Faruk Road, Jatrabari, Dhaka', url: '/best-dentist-jatrabari-en' },
  ];
  const branches: BranchItem[] = Array.isArray(footerSettings.branches) && footerSettings.branches.length > 0
    ? footerSettings.branches
    : defaultBranches;

  // Popular Services — first six mirror the header "Services" menu, then two
  // more of the most requested treatments.
  const popularTitle = footerSettings.popular_services_title || 'Popular Services';
  const defaultPopularServices: LinkItem[] = [
    { label: 'Fillings', url: '/service/tooth-filling-cost-bd' },
    { label: 'Fiber Bridge', url: '/service/dental-bridge-cost-bangladesh-en' },
    { label: 'Veneers', url: '/service/direct-composite-veneers-teeth' },
    { label: 'Scaling & Polishing', url: '/service/teeth-scaling-polishing-price-bd' },
    { label: 'Tooth Extraction', url: '/service/tooth-extraction-cost-bangaldesh' },
    { label: 'Braces', url: '/service/teeth-braces-cost-bangladesh' },
    { label: 'Dental Implants', url: '/service/dental-implants-cost-in-bangladesh' },
    { label: 'Root Canal Treatment', url: '/service/tooth-root-canal-cost-bd' },
  ];
  const popularServices: LinkItem[] = Array.isArray(footerSettings.popular_services) && footerSettings.popular_services.length > 0
    ? footerSettings.popular_services
    : defaultPopularServices;

  // Emergency & Support
  const supportTitle = footerSettings.support_title || 'Emergency & Support';
  const supportSubtext = footerSettings.support_subtext || 'Need urgent assistance or want to schedule a dental checkup? Reach out directly:';

  // Bottom Links
  const defaultBottomLinks: LinkItem[] = [
    { label: 'Facebook', url: footerSettings.facebook_url || 'https://www.facebook.com/techdentalcare' },
    { label: 'Patient Rights', url: '/patient-rights' },
    { label: 'Complaint Box', url: '/complaint-box' },
    { label: 'Privacy Policy', url: '/page/privacy-policy' },
    { label: 'Terms of Service', url: '/page/terms-of-service' },
  ];
  const bottomLinks: LinkItem[] = Array.isArray(footerSettings.bottom_links) && footerSettings.bottom_links.length > 0
    ? footerSettings.bottom_links
    : defaultBottomLinks;

  // Optional Top CTA Ribbon
  const showCtaStrip = !hideCtaStrip && footerSettings.show_cta_strip === true;
  const ctaBadge = footerSettings.cta_badge || 'Painless Clinical Dentistry in Dhaka';
  const ctaTitle = footerSettings.cta_title || 'Ready to Restore Your Healthy Smile?';
  const ctaSubtext = footerSettings.cta_subtext || 'Consult with our specialist oral surgeons across Mirpur, Uttara, Badda, and Jatrabari branches.';
  const ctaButtonText = footerSettings.cta_button_text || 'Make Appointment';
  const ctaButtonUrl = resolveBookingUrl(footerSettings.cta_button_url);

  const cleanWaNumber = whatsapp.replace(/[^0-9]/g, '') || WHATSAPP_INTL;

  const renderLink = (item: LinkItem, innerContent: React.ReactNode, extraClass: string = '') => {
    const isExternal = item.url.startsWith('http') || item.url.startsWith('//');
    if (isExternal) {
      return (
        <a href={item.url} target="_blank" rel="noopener noreferrer" className={extraClass}>
          {innerContent}
        </a>
      );
    }
    return (
      <Link href={item.url} className={extraClass}>
        {innerContent}
      </Link>
    );
  };

  return (
    <footer className={`w-full ${className || 'mt-0'}`}>
      {/* Optional Top CTA Ribbon (hidden unless explicitly enabled) */}
      {showCtaStrip && (
        <div className="w-full bg-gradient-to-r from-[#800038] via-[#a51547] to-[#800038] text-white px-6 py-8 sm:py-10 border-b border-rose-900/40">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left space-y-1.5">
              <span className="text-[11px] font-extrabold tracking-widest uppercase text-rose-200 inline-flex items-center gap-1.5">
                <Sparkles size={13} />
                {ctaBadge}
              </span>
              <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white">{ctaTitle}</h3>
              <p className="text-xs sm:text-sm text-rose-100/90 max-w-xl">{ctaSubtext}</p>
            </div>
            <div className="flex items-center gap-3 flex-wrap justify-center">
              <a
                href={`tel:${hotline.replace(/[^0-9]/g, '')}`}
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm backdrop-blur transition-all flex items-center gap-2 border border-white/20 shadow-sm active:scale-95"
              >
                <Phone size={15} />
                <span>{hotline}</span>
              </a>
              <a
                href={ctaButtonUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 rounded-xl bg-white hover:bg-rose-50 text-[#800038] font-black text-xs sm:text-sm shadow-md transition-all flex items-center gap-2 hover:shadow-lg active:scale-95"
              >
                <Calendar size={15} />
                <span>{ctaButtonText}</span>
                <ArrowRight size={14} />
              </a>
            </div>
          </div>
        </div>
      )}

      <div className="td-footer">
        <div className="td-card">
          <div className="td-main">
            {/* Left column: brand + emergency support */}
            <div className="td-left">
              <div className="td-brand">
                {brandLogoImage ? (
                  <a href="/" className="td-brand-logo" aria-label={`${brandName} home`}>
                    <img
                      src={brandLogoImage}
                      alt={`${brandName} logo`}
                      title={`${brandName} logo`}
                      className="td-brand-img"
                    />
                  </a>
                ) : (
                  <div className="td-logo">{brandLogoText}</div>
                )}
              </div>

              <div className="td-support">
                <h4>{supportTitle}</h4>
                <p>{supportSubtext}</p>

                <div className="td-rows">
                  <a
                    className="td-row"
                    href={`tel:${hotline.replace(/[^0-9]/g, '')}`}
                    aria-label={`Call us ${hotline}`}
                  >
                    <span className="td-row-ic call">
                      <PhoneCallIcon />
                    </span>
                    <span className="td-row-tx">
                      <small>Call us</small>
                      <b>{hotline}</b>
                    </span>
                  </a>

                  {whatsapp && (
                    <a
                      className="td-row"
                      href={`https://wa.me/${cleanWaNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`WhatsApp ${WHATSAPP_DISPLAY}`}
                    >
                      <span className="td-row-ic wa">
                        <WhatsAppIcon />
                      </span>
                      <span className="td-row-tx">
                        <small>WhatsApp</small>
                        <b>{WHATSAPP_DISPLAY}</b>
                      </span>
                    </a>
                  )}

                  <a className="td-row" href={`mailto:${email}`} aria-label={`Email ${email}`}>
                    <span className="td-row-ic mail">
                      <MailIcon />
                    </span>
                    <span className="td-row-tx">
                      <small>Email</small>
                      <b>{email}</b>
                    </span>
                  </a>
                </div>
              </div>
            </div>

            {/* Right side: branches, services, quick links */}
            <div className="td-body">
              <div className="td-col">
                <h4>{branchesTitle}</h4>
                {branches.map((b, idx) => {
                  const isExternal = b.url.startsWith('http') || b.url.startsWith('//');
                  const inner = (
                    <>
                      <b>{b.name}</b>
                      {b.address && <span>{b.address}</span>}
                    </>
                  );
                  return (
                    <div className="td-branch" key={idx}>
                      <MapPin aria-hidden="true" />
                      {isExternal ? (
                        <a href={b.url} target="_blank" rel="noopener noreferrer">
                          {inner}
                        </a>
                      ) : (
                        <Link href={b.url}>{inner}</Link>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="td-col">
                <h4>{popularTitle}</h4>
                <ul className="td-links">
                  {popularServices.map((link, idx) => (
                    <li key={idx}>
                      {renderLink(
                        link,
                        <>
                          <ChevronRightIcon />
                          <span>{link.label}</span>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="td-col">
                <h4>{quickLinksTitle}</h4>
                <ul className="td-links">
                  {quickLinks.map((link, idx) => (
                    <li key={idx}>
                      {renderLink(
                        link,
                        <>
                          <ChevronRightIcon />
                          <span>{link.label}</span>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="td-bar">
            <div className="td-bar-in">
              <nav>
                {bottomLinks.map((link, idx) => (
                  <React.Fragment key={idx}>
                    {renderLink(link, link.label)}
                  </React.Fragment>
                ))}
              </nav>
              <span className="td-copy">{copyright}</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default GlobalFooter;

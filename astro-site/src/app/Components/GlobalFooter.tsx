import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { PhoneCall, Mail, ChevronRight, Sparkles, Calendar, ArrowRight, Phone } from 'lucide-react';

import { HOTLINE_DISPLAY, WHATSAPP, WHATSAPP_INTL, BOOKING_URL, resolveBookingUrl } from '@/utils/contact';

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

/** WhatsApp glyph (lucide has no brand icons). */
const WhatsAppIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 448 512" fill="currentColor" aria-hidden="true">
    <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z" />
  </svg>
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
  const brandLogoImage = footerSettings.brand_logo_image || '/favicon-192x192.png';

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
        <div className="td-main">
          {/* Left blush panel */}
          <div className="td-panel">
            <div className="td-brand">
              {brandLogoImage ? (
                <img
                  src={brandLogoImage}
                  alt={`${brandName} logo`}
                  title={`${brandName} logo`}
                  className="h-12 w-12 rounded-xl object-cover"
                  style={{ boxShadow: '0 4px 10px rgba(163, 32, 79, 0.22)' }}
                />
              ) : (
                <div className="td-logo">{brandLogoText}</div>
              )}
              <b>{brandName}</b>
            </div>

            <h2>
              Care that
              <br />
              doesn&apos;t hurt.
            </h2>

            <h4>{supportTitle}</h4>
            <p>{supportSubtext}</p>

            <div className="td-icons">
              <a className="td-ib call" href={`tel:${hotline.replace(/[^0-9]/g, '')}`} aria-label="Call us">
                <PhoneCall strokeWidth={2.2} />
              </a>
              {whatsapp && (
                <a
                  className="td-ib wa"
                  href={`https://wa.me/${cleanWaNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp direct help"
                >
                  <WhatsAppIcon />
                </a>
              )}
              <a className="td-ib mail" href={`mailto:${email}`} aria-label="Email us">
                <Mail strokeWidth={2.2} />
              </a>
            </div>
          </div>

          {/* Right side */}
          <div className="td-body">
            <div className="td-cols">
              <div>
                <h4>{quickLinksTitle}</h4>
                <ul className="td-links">
                  {quickLinks.map((link, idx) => (
                    <li key={idx}>
                      {renderLink(
                        link,
                        <>
                          <ChevronRight strokeWidth={2.6} />
                          <span>{link.label}</span>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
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

              <div>
                <h4>{popularTitle}</h4>
                <ul className="td-links">
                  {popularServices.map((link, idx) => (
                    <li key={idx}>
                      {renderLink(
                        link,
                        <>
                          <ChevronRight strokeWidth={2.6} />
                          <span>{link.label}</span>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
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
    </footer>
  );
};

export default GlobalFooter;

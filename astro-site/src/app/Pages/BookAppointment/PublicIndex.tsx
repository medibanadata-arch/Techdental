import React from "react";
import { usePage } from "@inertiajs/react";
import { TopHeader } from "@/components/TopHeader";
import { GlobalFooter } from "@/Components/GlobalFooter";
import Seo from "@/Components/Seo";
import type { PageProps } from '@inertiajs/core';
import { getWebsiteTexts } from '@/data/websiteTexts';
import { BOOKING_URL } from '@/utils/contact';
import { CalendarCheck, ExternalLink } from "lucide-react";

interface Props extends PageProps {
  locations?: any[];
  nav_menu?: any;
}

/**
 * Appointment page.
 *
 * Booking itself is handled by TDMS (the clinic's serial-booking system), so
 * this page embeds that flow directly. Every "Book" button on the site links
 * to the same BOOKING_URL; this page exists so the URL stays available and the
 * flow can also be reached from the header/footer navigation.
 */
export default function BookAppointmentPublicIndex({ locations = [], nav_menu }: Props) {
  const page = usePage();
  const copy = getWebsiteTexts((page.props as any)?.site_settings?.website_texts);
  const isBn = (page.props as any)?.locale === 'bn';

  return (
    <div className="min-h-screen flex flex-col w-full bg-slate-50">
      <Seo
        title={copy.appointment_seo_title}
        description={copy.appointment_seo_desc}
        path={isBn ? '/bn/appointment' : '/book-an-appointment'}
      />

      <TopHeader locations={locations} navMenu={nav_menu} />

      <main className="flex-1 w-full">
        <section className="w-full bg-[#8a214d] text-white">
          <div className="mx-auto w-full max-w-5xl px-4 sm:px-8 py-8 sm:py-10 text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-xs font-bold mb-4">
              <CalendarCheck size={14} />
              <span>{isBn ? 'অনলাইন সিরিয়াল' : 'Online Serial Booking'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
              {copy.appointment_h1 || (isBn ? 'অ্যাপয়েন্টমেন্ট বুক করুন' : 'Book an Appointment')}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-rose-50/90 max-w-2xl mx-auto">
              {isBn
                ? 'নিচের ফর্মে আপনার পছন্দের শাখা, তারিখ ও সময় নির্বাচন করে সিরিয়াল নিশ্চিত করুন।'
                : 'Choose your branch, date and time below to confirm your serial.'}
            </p>
          </div>
        </section>

        <section className="mx-auto w-full max-w-5xl px-3 sm:px-8 py-6 sm:py-10">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <iframe
              src={BOOKING_URL}
              title={isBn ? 'টেক ডেন্টাল অনলাইন সিরিয়াল বুকিং' : 'Tech Dental online serial booking'}
              width="100%"
              height={720}
              style={{ border: 'none', width: '100%', minHeight: 720, overflow: 'hidden' }}
              frameBorder={0}
              loading="lazy"
            />
          </div>

          <p className="mt-4 text-center text-xs sm:text-sm text-slate-500">
            {isBn ? 'ফর্মটি দেখা যাচ্ছে না?' : "Can't see the booking form?"}{' '}
            <a
              href={BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#800038] hover:underline inline-flex items-center gap-1"
            >
              {isBn ? 'নতুন ট্যাবে খুলুন' : 'Open it in a new tab'}
              <ExternalLink size={12} />
            </a>
          </p>
        </section>
      </main>

      <GlobalFooter />
    </div>
  );
}

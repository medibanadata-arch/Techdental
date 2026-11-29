import React from "react";
import { TopHeader } from "@/Components/TopHeader";
import { GlobalFooter } from "@/Components/GlobalFooter";

interface SitemapLink {
  href: string;
  label: string;
  bn?: boolean;
}

interface SitemapGroup {
  key: string;
  label: string;
  description: string;
  links: SitemapLink[];
}

interface SitemapProps {
  groups?: SitemapGroup[];
  locations?: any[];
  nav_menu?: any;
}

export default function SitemapPublicIndex({ groups = [], locations = [], nav_menu }: SitemapProps) {
  const total = groups.reduce((sum, group) => sum + group.links.length, 0);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <TopHeader locations={locations} navMenu={nav_menu} />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <header className="max-w-3xl">
          <p className="text-[11px] font-black uppercase tracking-[0.22em] text-sky-600">
            Tech Dental Care
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Sitemap
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Every page on this website, grouped by category. {total} links in total — all dental
            services, doctors, branches, articles and medicine guides in English and Bangla.
          </p>
        </header>

        <nav aria-label="Sitemap categories" className="mt-6 flex flex-wrap gap-2">
          {groups.map((group) => (
            <a
              key={group.key}
              href={`#${group.key}`}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 no-underline hover:border-sky-400 hover:text-sky-700 transition-colors"
            >
              {group.label}
              <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-black text-slate-500">
                {group.links.length}
              </span>
            </a>
          ))}
        </nav>

        {groups.map((group) => (
          <section key={group.key} id={group.key} className="mt-12 scroll-mt-24">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-slate-200 pb-3">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">{group.label}</h2>
              <span className="text-xs font-bold text-slate-400">
                {group.links.length} {group.links.length === 1 ? "page" : "pages"}
              </span>
            </div>
            <p className="mt-2 text-xs sm:text-sm text-slate-500">{group.description}</p>

            <ul className="mt-4 grid gap-x-8 gap-y-1.5 sm:grid-cols-2 lg:grid-cols-3 list-none p-0 m-0">
              {group.links.map((link) => (
                <li key={link.href} className="min-w-0">
                  <a
                    href={link.href}
                    className="group flex items-start gap-2 rounded-lg px-2 py-1.5 -mx-2 no-underline text-slate-700 hover:text-sky-700 hover:bg-white transition-colors"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400 group-hover:bg-sky-600" />
                    <span className="min-w-0 text-[13px] sm:text-sm font-medium leading-snug break-words">
                      {link.label}
                      {link.bn && (
                        <span className="ml-1.5 inline-block rounded bg-rose-50 px-1.5 py-0.5 align-middle text-[9px] font-black uppercase tracking-wide text-rose-700">
                          বাংলা
                        </span>
                      )}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>

      <GlobalFooter locations={locations} />
    </div>
  );
}

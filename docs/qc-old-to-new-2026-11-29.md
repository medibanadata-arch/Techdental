# Old site -> new site QC (2026-11-29)

Full audit of the old WordPress site (`techdentalcare.com`, 434 crawled URLs) against the
new Astro site: does every old URL still resolve, and does the old content exist at the
new canonical URL?

- Old URL list: `docs/old-site-url-audit.md` (434 unique URLs, crawled 2026-11-28)
- New site under test: local production build (`astro-site`, port 4322) and the Railway
  deployment
- Raw results: `docs/qc-data/old-url-status.json`, `docs/qc-data/link-health.json`
- Deployed: commit `a772affd` on `main`, Railway service `astro`
  (`https://astro-production-a6c53551.up.railway.app`). The full 434-URL sweep was re-run
  against the live deployment with identical results (31 / 152 / 251 / 0).

## 1. Results at a glance

| Result | Count |
|---|---:|
| Old URLs checked | 434 |
| Still 200 on the same path | 31 |
| 301 -> 200 (renamed route, content present) | 152 |
| 404 (by design, see section 2) | 251 |
| 301 -> 404 (broken chains) | 0 |
| Old URLs that end on a 200 page | 183 |
| Canonical tag mismatches | 0 |

Every old URL ends in exactly one of three states: the same page, a single permanent
redirect to the new page, or a deliberate 404. There are no redirect loops and no
redirect chains that end on a 404.

## 2. The 251 old URLs that return 404

| Category | Count | Why |
|---|---:|---|
| Old content URLs whose page moved to a new canonical path | 87 | One canonical URL per page; old aliases are not re-created (see Appendix A for where each page lives now) |
| Google Maps artefacts (`/<page>/maps.app.goo.gl/<token>`) | 80 | Crawler noise, never real pages |
| WordPress date archives (`/2025/12/21`, ...) | 45 | Not content pages |
| Doctor alias URLs (`/dr-<name>`, `/bn/dr-<name>`) | 13 | Profile lives at `/doctors/<slug>` or `/bn/doctor/<slug>` |
| Paginated archives (`/page/2`, ...) | 9 | Not content pages |
| WordPress category archives | 7 | Not content pages |
| WordPress author archives | 6 | Not content pages |
| Removed on purpose (Google-review pages, `patiant-safety`) | 4 | Deleted content, must not come back |

Deliberate removals that stay 404 (never redirected): the 3 departed doctors
(`dr-afsana-haque-joty`, `dr-reshma-islam`, `dr-tasnova-rahman-mohona`), the 2 old
Google-review pages, `patiant-safety`, and the old job posts.

## 3. Content parity by page type

Automated text comparison (4-word shingles, script/nav stripped) between the old page and
the page that now serves the content. 179 pages could be compared with both versions 200.

| Page group | Old URL example | New canonical URL | Status | Content check |
|---|---|---|---|---|
| Home | `/` | `/` | 200 | Rebuilt English homepage, 1,321 words; `/home` now 301 -> `/` |
| About | `/about-tech-dental-en` | `/about-tech-dental` | 200 | 979 words, full history and facility copy |
| Team + leadership | `/corporate-tram`, `/message-from-ceo` | `/corporate-tram-en` | 200 | 1,089 words; CEO, Medical Director and HR messages restored (overlap 0.56-0.65) |
| Bengali team | `/bn/corporate-tram` | `/bn/corporate-tram` | 200 | 773 words, Bengali translations of all three messages |
| Services hub | `/dental-treatments-list-tech-dental` | `/our-services` | 200 | 342 words + 20 service cards |
| Branch - Mirpur | `/best-dental-mirpur` | `/mirpur-branch` | 200 | Branch copy, doctors, prices, map, FAQ |
| Branch - Uttara | `/tech-dental-uttara-branch` | `/best-dentist-in-uttara` | 200 | Branch copy, doctors, prices, map, FAQ |
| Branch - Badda | `/best-dental-clinic-in-badda` | `/best-dentist-in-badda` | 200 | Branch copy, doctors, prices, map, FAQ |
| Branch - Jatrabari | `/best-dental-jatrabari` | `/best-dentist-jatrabari-en` | 200 | Branch copy, doctors, prices, map, FAQ |
| Price list | `/price-list` | `/tech-dental-treatment-price-list-bangladesh` | 200 | 3,113 words, full price tables |
| Doctors hub | `/doctors` | `/doctors` | 200 | 2,589 words, 14 profiles |
| Doctor profile | `/dr-aysha-siddika` | `/doctors/dr-aysha-siddika` | 200 | Profile, schedule, services, FAQ |
| Dental blog hub | `/blog-en` | `/dentistry` | 301 -> 200 | Hub rebuilt with the published posts |
| Medical blog hub | `/blog-en/medical` | `/medication` | 301 -> 200 | Rebuilt as a medicine A-Z hub |
| Blog article | `/dental/dhaka-dental-college-hospital-updated-2026` | `/dentistry/dhaka-dental-college-hospital-updated-2026` | 200 | 2,228 words, 5 tables, overlap 0.70 vs old 1,986 words |
| Medicine article | `/blog-en/medical/<old-slug>` | `/medication/<new-slug>` | 301 -> 200 | 49 old slugs mapped 1:1 |
| Bengali pages | `/bn/...` | `/bn/...` | 200 | Bengali versions kept where they existed |

Overall overlap across the 179 compared pages: average 0.50; 73 pages >= 0.60,
57 pages 0.40-0.60, 27 pages 0.30-0.40, 22 pages below 0.30. The low scores are hub and
listing pages whose old text was mostly navigation, plus pages whose old copy was
rewritten and expanded on purpose.

## 4. Gaps found and fixed in this pass

1. **Blog post 17** (`/dentistry/dhaka-dental-college-hospital-updated-2026`) had lost most
   of the old article body (703 words left). The old article was restored: 2,228 rendered
   words, 5 tables, opening hours, floor plan and FAQ. Old-site links were rewritten to the
   new canonical service pages.
2. **Team page** had lost the CEO / Medical Director / HR messages (they used to be three
   separate pages). All three are back on `/corporate-tram-en` (1,089 words) and translated
   on `/bn/corporate-tram` (773 words). Old message URLs 301 to the team page.
3. **Home "More About" drawer** was rendered only after a click, so its links and FAQ
   answers were invisible to crawlers. It now stays in the HTML (`hidden` until opened).
4. **FAQ structured data** contained raw HTML (`<p>`, `<a>`) in `acceptedAnswer.text` on
   every page type. A `plainText()` helper now strips markup in all 12 FAQ schema builders;
   verified 0 answers with HTML on 10 representative pages.
5. **Doctor profile stat links** (`href="#"`) were dead on 8 profiles; they now point to
   the matching service or branch page.
6. **Medicines** had no long-form content at all. All 49 medicine pages now have English
   and Bengali `seo_content` (2 H2 sections each) with internal and external links.
7. **Footer** linked to `/privacy-policy` and `/terms-of-service`, which 301'd. It now
   links straight to `/page/privacy-policy` and `/page/terms-of-service`.
8. **Canonical mismatches**: 1 old URL served a page whose canonical tag pointed at the
   lowercase slug. Mixed-case content URLs now 301 to the lowercase canonical
   (`/doctors/Dr-Sayera-Tabassum-Elmee` -> `/doctors/dr-sayera-tabassum-elmee`).
9. **Duplicate homepage URL** `/home` served a second copy of `/`; it now 301s to `/`.
10. **72 broken or obsolete links** inside page copy were repaired (see section 6).

## 5. "More About" links added

Every "More About" drawer now ends with a `more-about-links` paragraph of reliable internal
and external links (services, branches, doctors, price list, appointment) plus verified
authority sources (WHO, NHS, MedlinePlus, DailyMed, ADA, CDC, PubMed, Wikipedia, BMDC).

| Content type | Pages | Internal links | External links |
|---|---:|---:|---:|
| Home | 1 | 17 | 2 |
| Branch pages (EN) | 4 | 49 | 11 |
| Branch pages (BN) | 4 | 20 | 8 |
| Doctors hub | 1 | 8 | 3 |
| Doctor profiles | 11 | 83 | 26 |
| Price list (EN) | 1 | 17 | 2 |
| Price list (BN) | 1 | 7 | 2 |
| Medicine pages (EN) | 49 | 392 | 196 |
| Medicine pages (BN) | 49 | 392 | 196 |
| Service pages (EN) | 20 | 185 | 58 |
| Service pages (BN) | 20 | 129 | 65 |
| **Total** | **161** | **1,299** | **569** |

## 6. Link health

All hrefs inside the content database (More About blocks, service details, medicine
content, post bodies, both languages) were extracted and requested:

| Check | Result |
|---|---|
| Unique internal URLs | 68 |
| Internal URLs returning 200 | 68 (100%) |
| Unique external URLs | 119 |
| External URLs returning 2xx/3xx | 106 |
| External URLs returning 403 | 13 (bot protection only, see below) |
| External URLs returning 404/5xx | 0 |

Repaired in this pass: 72 hrefs, including `/branches` -> `/bn/contact`,
`/about` -> `/bn/about-tech-dental-en`, trailing-slash links that cost an extra 301,
old `/en/...` service URLs, `/physician/...`, three dead doctor-directory sites, a
malformed Wikipedia URL, a broken CDC infection-control URL, an ADA x-ray URL that moved,
and Google-translate Wikipedia links replaced with the real Wikipedia articles.

The 13 remaining 403s are publisher bot walls, not broken pages: BMDC registration
verification (5), `bmdc.org.bd`, ISO, ResearchGate, Wiley (2), Johns Hopkins,
ScienceDirect and Taylor & Francis. They open normally in a browser.

## 7. Canonical and indexing hygiene

- One canonical URL per page: `/home` 301 -> `/`; trailing slashes 301 to the clean path;
  mixed-case slugs 301 to lowercase; `/blog` -> `/dentistry`; `/medicines` -> `/medication`.
- 0 canonical tag mismatches across the 183 old URLs that end on a 200 page.
- Sitemap: 215 URLs, all `https://`, no 404s, no duplicates.
- Bengali pages never fall back to English meta descriptions; 0 NUL bytes in Bengali HTML.
- Favicon uses the client tooth icon with a transparent background (`?v=4`).

## 8. Open items

1. **Bengali homepage is not ported.** The old site had a full Bengali homepage at
   `/bn/home`. The new site has no `/bn` route, so `/bn/home` and `/bn/home/bn/home` return
   404 by design. Every inner page does have a Bengali version. Recommendation: either
   build a Bengali homepage at `/bn` (needs Bengali hero/section copy) or 301 `/bn/home`
   to `/` until then. This is the only real content gap left.
2. **Custom domain DNS.** `techdentalcare.com` still points at the old WordPress host.
   Set `CNAME @ -> jxc6wr16.up.railway.app` and the `_railway-verify` TXT record
   `railway-verify=e20cb795105e6a9055ba331151dbdd62fd178ab600cd60d87c6681125242bb98`
   to move the live domain to Railway.
3. **13 external links** are behind bot protection (403). No action needed unless they
   stop working in a browser.
4. **25 old URLs are intentionally gone** (job posts, 3 departed doctors, old Google-review
   pages, `patiant-safety`). They must stay 404.

## 9. How to re-run

```powershell
# local production build
cd "D:\tech dental z\astro-site"
npm run build
$env:PORT=4322; $env:HOST='127.0.0.1'; node dist/server/entry.mjs

# old URL status (writes old-url-status.json)
node C:\Users\Tech\...\Temp\opencode\qc-old-status.mjs
```

## Appendix A - where the 404'd content pages live now

These old URLs return 404 on purpose (no alias pages). The table shows the new canonical
URL that carries the same content, so you can verify that nothing was lost. `/bn/home` is
the one page that was not ported (see section 8).

| Old URL (404) | New canonical URL | Content |
|---|---|---|
| `/about-tech-dental-en` | `/about-tech-dental` | content present |
| `/advanced-sterilization-at-tech-dental` | `/dentistry/advanced-sterilization-at-tech-dental` | content present |
| `/best-dental-clinic-in-badda` | `/best-dentist-in-badda` | content present |
| `/best-dental-clinic-in-badda-en` | `/best-dentist-in-badda` | content present |
| `/best-dental-jatrabari` | `/best-dentist-jatrabari-en` | content present |
| `/best-dental-mirpur` | `/mirpur-branch` | content present |
| `/best-dentist-dental-doctor-list-in-uttara` | `/best-dentist-in-uttara` | content present |
| `/best-dentist-dhaka` | `/` | content present |
| `/best-dentist-dhaka-en` | `/` | content present |
| `/best-dentist-uttara-en` | `/best-dentist-in-uttara` | content present |
| `/blog-en` | `/dentistry` | content present |
| `/bn/best-dental-clinic-in-badda` | `/bn/best-dentist-badda` | content present |
| `/bn/dental-cap-bridge` | `/bn/service/dental-bridge-cost-bangladesh` | content present |
| `/bn/dental-filling-cost-bd-2025` | `/bn/service/tooth-filling-cost` | content present |
| `/bn/dental-filling-solution` | `/bn/service/tooth-filling-cost` | content present |
| `/bn/dentistry/invisalign-clear-aligner` | `/bn/service/invisalign-clear-aligners-cost-bd` | content present |
| `/bn/dentistry/medication-to-reduce-swollen-gums-and-pain` | `/bn/medication` | content present |
| `/bn/dentistry/teeth-pain-solution-guide` | `/bn/dentistry/toothache-relief` | content present |
| `/bn/dr-roquaya-akhter` | `/bn/doctor/dr-roquaya-akhter` | content present |
| `/bn/dr-saima-binte-zaman-shoili` | `/bn/doctor/dr-saima-binte-zaman-shoili` | content present |
| `/bn/fiber-bridge` | `/bn/service/dental-bridge-cost-bangladesh` | content present |
| `/bn/gap-teeth-treatment-tech-dental` | `/bn/service/teeth-gap-filling-cost-bangladesh` | content present |
| `/bn/home` | - | not ported - no Bengali homepage yet (section 8) |
| `/bn/home/bn/home` | - | not ported - no Bengali homepage yet (section 8) |
| `/bn/invisalign-clear-aligners` | `/bn/service/invisalign-clear-aligners-cost-bd` | content present |
| `/bn/mirpur-branch` | `/bn/best-dentist-mirpur` | content present |
| `/bn/scaling-polishing` | `/bn/service/teeth-scaling-polishing-price-bn` | content present |
| `/bn/service/fiber-bridge` | `/bn/service/dental-bridge-cost-bangladesh` | content present |
| `/bn/tech-dental-doctor` | `/bn/doctor` | content present |
| `/bn/wisdom-teeth-removal` | `/bn/service/wisdom-teeth-removal-cost-bd` | content present |
| `/case-study-aesthetic-rehabilitation-via-direct-composite-veneers` | `/dentistry/case-study-aesthetic-rehabilitation-via-direct-composite-veneers` | content present |
| `/case-study-dental-implant-en` | `/dentistry/case-study-dental-implant-en` | content present |
| `/case-study-orthodontic-correction-en` | `/dentistry/case-study-orthodontic-correction-en` | content present |
| `/case-study-teeth-whitening-en` | `/dentistry/case-study-teeth-whitening-en` | content present |
| `/composite-filling` | `/service/composite-filling-cost-bd` | content present |
| `/dental-crown-info` | `/dentistry/dental-crown-info` | content present |
| `/dental-emergency-24-7` | `/dentistry/dental-emergency-24-7` | content present |
| `/dental-filling-cost-bd-2025` | `/service/tooth-filling-cost-bd` | content present |
| `/dental-implants` | `/service/dental-implants-cost-in-bangladesh` | content present |
| `/dental-implants-bangladesh` | `/dentistry/dental-implants-bangladesh` | content present |
| `/dental-treatments-list-tech-dental` | `/our-services` | content present |
| `/digital-smile-design-center` | `/dentistry/digital-smile-design-center` | content present |
| `/discover-the-maxillofacial-surgery-center-at-tech-dental` | `/dentistry/maxillofacial-surgery-center` | content present |
| `/dr-aysha-siddika` | `/doctors/dr-aysha-siddika` | content present |
| `/dr-hasna-hena-bhuiy-nishi` | `/doctors/dr-hasna-hena-bhuiy-nishi` | content present |
| `/dr-md-ashraful-hashem-johny` | `/doctors/dr-md-ashraful-hashem-johny` | content present |
| `/dr-roquaya-akhter` | `/doctors/dr-roquaya-akhter` | content present |
| `/dr-saima-binte-zaman-shoili` | `/doctors/dr-saima-binte-zaman-shoili` | content present |
| `/dr-sanjida-farabi-2` | `/doctors/sanjida-farabi` | content present |
| `/en/book-an-appointment` | `/book-an-appointment` | content present |
| `/en/dental-implant-cost-bangladesh` | `/service/dental-implants-cost-in-bangladesh` | content present |
| `/en/dental-implants-bangladesh` | `/dentistry/dental-implants-bangladesh` | content present |
| `/en/dental-implants-near-me` | `/dentistry/dental-implants-near-me` | content present |
| `/en/full-mouth-dental-implants-bd` | `/service/dental-implants-cost-in-bangladesh` | content present |
| `/en/root-canal-treatment-rct-cost-in-dhaka` | `/service/tooth-root-canal-cost-bd` | content present |
| `/en/service/dental-filling` | `/service/tooth-filling-cost-bd` | content present |
| `/en/service/dental-scaling` | `/service/teeth-scaling-polishing-price-bd` | content present |
| `/en/service/teeth-scaling-polishing-price-bd` | `/service/teeth-scaling-polishing-price-bd` | content present |
| `/en/service/teeth-whitening` | `/service/tooth-whitening-cost-bd-en` | content present |
| `/en/service/tooth-root-canal-cost-bd` | `/service/tooth-root-canal-cost-bd` | content present |
| `/en/teeth-cap-price-in-bangladesh` | `/service/teeth-cap-price-bd` | content present |
| `/en/tooth-crown-cost` | `/service/porcelain-crown-price-bd` | content present |
| `/en/zirconia-implants-bangladesh` | `/service/zirconia-cap-price-bd` | content present |
| `/find-our-clinic` | `/contact` | content present |
| `/find-your-nearest-tech-dental-clinic` | `/dentistry/find-your-nearest-tech-dental-clinic` | content present |
| `/gap-teeth-treatment-tech-dental` | `/service/teeth-gap-filling-cost-bd` | content present |
| `/mirpur-branch-en` | `/mirpur-branch` | content present |
| `/orthodontics` | `/service/orthodontic-treatment-cost-bangladesh` | content present |
| `/restoring-smiles-with-world-class-expertise-the-dental-implants-centre-at-tech-dental` | `/dentistry/dental-implants-centre` | content present |
| `/root-canal` | `/service/tooth-root-canal-cost-bd` | content present |
| `/root-canal-treatment` | `/service/tooth-root-canal-cost-bd` | content present |
| `/root-canal-treatment-cost-risk-all-info` | `/service/tooth-root-canal-cost-bd` | content present |
| `/scaling-polishing` | `/service/teeth-scaling-polishing-price-bd` | content present |
| `/scaling-polishing-treatment` | `/service/teeth-scaling-polishing-price-bd` | content present |
| `/service/doctor-consultation` | `/doctors` | content present |
| `/special-needs-patient-care-center-at-tech-dental` | `/dentistry/special-needs-patient-care` | content present |
| `/tech-dental-uttara-branch` | `/best-dentist-in-uttara` | content present |
| `/tech-dentals-orthodontic-centre` | `/dentistry/orthodontic-centre` | content present |
| `/tech-physio` | `/dentistry/tech-physio-launch` | content present |
| `/tooth-whitening` | `/service/tooth-whitening-cost-bd-en` | content present |
| `/top-10-dentist-in-jatrabari` | `/best-dentist-jatrabari-en` | content present |

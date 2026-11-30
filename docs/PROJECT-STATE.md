# Tech Dental — Project State (handoff)

Last updated: 29 Nov 2026
Repo: `D:\tech dental z` · branch `main` · remote `https://github.com/medibanadata-arch/Techdental.git`

Read this file first in a new session. It records the architecture, deploy steps,
chat-agent rules, and the open issues so nothing has to be rediscovered.

---

## 1. What this project is

Replacement of the old Laravel site for Tech Dental (techdentalcare.com) with the
same design, URLs, content and admin, plus a Bengali live-chat agent ("তানিয়া").

- **Astro SSR** (`@astrojs/node`, standalone) serving React pages through an Inertia shim → `astro-site/`
- **Original Laravel app** still in the repo (parity copy of the chat logic)
- Both read/write the **same** `database/database.sqlite`

Live: https://astro-production-a6c53551.up.railway.app
Railway: project `tech-dental`, service `astro`, Docker builder, `Dockerfile.astro`
Env: `PORT=3000`, `NODE_ENV=production`, `RAILWAY_DOCKERFILE_PATH=Dockerfile.astro`

Local: build then run `astro-site/dist/server/entry.mjs` on port 4322.

---

## 2. Commands

```powershell
# build
cd "D:\tech dental z\astro-site"; npm run build

# run locally (PowerShell)
cd "D:\tech dental z\astro-site"
$p = Get-NetTCPConnection -LocalPort 4322 -State Listen -ErrorAction SilentlyContinue |
     Select-Object -First 1 -ExpandProperty OwningProcess
if ($p) { Stop-Process -Id $p -Force }
$env:PORT='4322'; $env:HOST='127.0.0.1'
Start-Process node -ArgumentList "dist/server/entry.mjs" -WorkingDirectory "D:\tech dental z\astro-site" -WindowStyle Hidden

# push + deploy
cd "D:\tech dental z"
git add -A; git commit -m "..."; git push origin main
railway up --service astro --ci
```

Notes
- If `git push` fails with `CONNECT tunnel failed, response 502` the local proxy
  (`HTTP(S)_PROXY=http://127.0.0.1:40000`) is down. Workaround:
  `$env:HTTPS_PROXY=''; $env:HTTP_PROXY=''; git -c http.proxy= -c https.proxy= push origin main`
- PowerShell mangles Bengali output. For Bengali text use Node scripts and read the
  result with the file-read tool, never `console.log` through PowerShell pipes.
- `railway ssh` times out; rely on `railway up --ci` + live HTTP checks.

---

## 3. Key files

| Area | Path |
|---|---|
| Chat endpoint (Astro) | `astro-site/src/lib/api/aiChat.ts` |
| Chat defaults | `astro-site/src/lib/aiTrainingData.ts` |
| Admin handlers (Astro) | `astro-site/src/lib/admin/handlers/ai.ts` |
| Admin UI (Astro) | `astro-site/src/app/Pages/AiAssistant/AdminIndex.tsx` |
| Chat + admin (Laravel) | `app/Http/Controllers/AiAssistantController.php` |
| Admin UI (Laravel) | `resources/js/Pages/AiAssistant/AdminIndex.tsx` |
| Training text source of truth | `docs/live-chat-agent-tania.md` |
| Docker image | `Dockerfile.astro` |
| DB ignore rules (critical) | `database/.gitignore` → `*.sqlite*` + `!database.sqlite` |
| Gap-teeth catalog image | `public/uploads/ai/faka-dat-composite-veneer-cost.webp` (580×960, 99,646 B) |

Parity rule: any chat change must be applied to **both** Astro and Laravel copies.

---

## 4. Chat agent ("তানিয়া")

### Storage
- Single field: `ai_chat_settings.training_data` (persona + knowledge base merged).
- `ai_chat_settings.system_prompt` is intentionally **empty**; the prompt is built
  from `training_data` only. The old "System Instructions / Clinic Context" textarea
  was removed from both admin UIs.
- Source of truth on disk: `docs/live-chat-agent-tania.md`
  (currently 8,668 chars / 21,997 bytes, emoji list 😊 🦷 ✨ 📍 — 📞 removed by owner).
- Admin "Load Clinic Template" loads the same text (`DEFAULT_TRAINING_TEMPLATE`).
- Code defaults mirrored in `aiTrainingData.ts` and `AiAssistantController::DEFAULT_TRAINING_DATA`.

### Current settings (DB row id=1)
- `gemini_enabled = 1`, `gemini_model = gemini-3.5-flash-lite`
- `fallback_reply = "Test fallback"`  ← **placeholder, must be replaced**
- 4 keyword rules remain in `ai_chat_replies` (ids 1, 4, 5, 7)

### Request flow (`handleAiChat`)
1. Gemini (when enabled + API key) with system instruction = training data + 10 strict guidelines.
2. Keyword rules from `ai_chat_replies` (active, by priority).
3. `fallback_reply`, else a built-in Bangla fallback.

### Guidelines (in `aiChat.ts` / PHP controller)
1. answer only from training data
2. exact prices from training data
3. mention branches + hotline 09638-000505 when helpful
4. WhatsApp 01400-786162 only if explicitly asked
5. reply in the patient's language (Bangla/Banglish → Bangla, English → English)
6. include YouTube link if present in training data
7. output only the final patient-facing message (no reasoning)
8. doctor/schedule answers only from training data, else hotline
9. booking = hotline or online booking form only, never collect details
10. NO-GUESS rule: never confirm anything absent from training data (bKash/card/EMI,
    insurance, parking, prices…), point to the hotline instead

### Gap-teeth image
`chatReplyImage()` returns `/uploads/ai/faka-dat-composite-veneer-cost.webp` only when
the answer is about gap teeth **and** contains an amount, and is **not** about
braces/aligners. Applies to both Gemini replies and keyword replies.

### Memory
Only the last **10 messages** of the current conversation are sent, each truncated to
1,500 chars (`normalizeChatHistory`). Nothing older is remembered; admin
"Patient Search History (50)" is a log only, not memory.

---

## 5. Open issues (nothing implemented yet — owner must confirm)

1. **Language flips (main issue).** English questions are sometimes answered in Bangla.
   Causes: (a) four fixed Bangla sentences in the training text that the model copies
   verbatim — greeting, general branch answer, premium-option question, "more details?";
   (b) the whole knowledge base is Bengali; (c) last-10-message history bias; (d) no
   code-level language detection.
   Proposed short fix (agreed direction): remove the quotation marks around those four
   sentences (no English text needed) + add a per-request language directive with a
   Banglish keyword list, defaulting to Bangla when unsure. Not started.
2. **Unprompted salam.** Bot opens with "আসসালামু আলাইকুম"/"ওয়ালাইকুম আসসালাম" even when
   the patient never greeted. Fix: add a line "রোগী সালাম না দিলে নিজে থেকে সালাম বলবে না".
3. **Keyword rules.** Owner asked to delete all 4. Not done. Note rule id=1 has English
   keywords (`location, address, branch, timing, hours`) but a Bangla-only reply, so on
   Gemini failure an English question gets Bangla. If the rules are deleted, the
   `fallback_reply` placeholder must be replaced with a polite bilingual message first.
4. **`fallback_reply` = "Test fallback"** — a patient could see this.
5. **Railway filesystem is ephemeral.** Admin edits and uploads are lost on redeploy
   unless volumes are attached at `/app/database` and `/app/public/uploads`.
6. **Per-branch Google review links (pending owner data).** `src/data/branchReviews.ts`
   still needs the real "Reviews" tab URL for Uttara, Badda and Jatrabari (Mirpur has the
   listing URL), plus confirmed rating and review count. Placeholder ratings/counts are
   marked `TODO` in that file.

---

## 6. Verified state

- Legacy QC: 342/342 old URLs return 200, 0 title mismatches.
- Branch pages: EN/BN switch, bilingual SEO, compact fonts, "More About Mirpur" /
  "… ব্রাঞ্চ সম্পর্কে বিস্তারিত", FAQ tabs show only their own category.
- Service-detail hero now matches the branch-page hero exactly: large photo
  carousel on the left (square on mobile, stretched to the full hero height on
  desktop exactly like the branch photo, rounded 28px, arrows + dots + lightbox)
  and details on the right — category pill, H1, one row of Call / WhatsApp /
  Book buttons (icon-only, equal-width on mobile), then the same icon list with
  Starting Price first followed by the four feature rows (Aesthetic Result,
  Treatment Time, Durability, Warranty). On mobile the photo sits above the
  centred details. The old maroon band, hero lead paragraph, large price block
  and half-overlap info cards were removed; pricing, results, reviews and FAQ
  below are unchanged. The branch page itself keeps its original hero.
- "Last Updated" is computed at render time (Nov 2026 / নভেম্বর ২০২৬, rolls over).
- Gap-teeth image shows only for gap-teeth cost answers (verified local + live).
- Chat: persona = তানিয়া, greeting, gap cost → image, broken tooth → no image,
  bKash/insurance/parking → "no info + hotline", English → English (when it complies).
- SEO/UX pass: every "More About" block on service, branch, doctor and price-list pages
  carries internal links plus external Google Maps/YouTube links (77 internal content
  links checked, 0 broken). The `More About` accordions on doctor and medicine pages are
  now always in the HTML (`hidden` until opened) so crawlers can read them.
- 4 new EN/BN guides (digital RVG X-ray, intraoral camera, live patient portal, 4-step
  sterilization) are published and linked from the About technology cards.
- Dermatologist post removed with 301s to `/blog` and `/bn/blog`; doctor cards no longer
  show Degree/Specialty text; doctors page H1 is
  "Best Dentists in Dhaka – Meet Our Specialist Dental Surgeons".
- Sitemap: 208 URLs, 0 duplicates, 20 EN + 20 BN services, 470 hreflang links.
- Media rename pass: 75 files renamed with 301 redirects (`src/lib/imageRedirects.ts`)
  and 163 DB references updated.
- Bengali pages no longer contain stray U+0000 bytes; `src/middleware.ts` drops the byte
  while streaming HTML. 0 heading-level skips on the checked public pages.
- Doctor profile saves no longer fail silently: the `deg` cap in
  `src/lib/admin/handlers/doctors.ts` was 255 while a real profile had 260 characters,
  so every save returned 422 and the public page kept the old data. The cap is now 2000,
  and both doctor editors (`Doctors/Index.tsx`, `Doctors/Edit.tsx`) show the validation
  error in an alert instead of doing nothing.
- Root cause of "backend changes never reach the frontend": `route()` in
  `src/lib/routes.ts` ignored scalar parameters, so `route('doctors.update', 5)` produced
  `/doctors/` (no id). The PUT hit no admin route and was dropped. `fillParams` now
  accepts a scalar like Ziggy, which fixes every admin edit that passes an id directly
  (doctors, posts, pages, services, medicines, branches, media, users, featured images).
- Branch Google review buttons point at each branch's own review list
  (`search.google.com/local/reviews?placeid=…`) and use the live ratings/counts
  (Mirpur 4.9/1.3K, Uttara 4.8/344, Badda 4.9/521, Jatrabari 4.7/235).

## 7. Recent commits

```
0bec01ba Sync training data defaults with the emoji edit made in the admin panel
40eeaf05 Add no-guess guard so chat never confirms facilities missing from training data
86936221 Replace Tania training data with the new role + knowledge base text
24dbbbc8 Merge chat context and knowledge base into a single Tania training data field
2f4070cc Replace gap-teeth catalog image and show it only for gap cost answers
539b2d84 Ship SQLite database in Astro image and guard against empty DB
```

---

## 8. Guardrails

- Do not change prices, addresses, schedules, warranties, design, URLs or routing
  without an explicit request.
- Keep Astro and Laravel copies in sync.
- Keep `!database.sqlite` in `database/.gitignore`, otherwise `railway up` skips the DB
  and the live site fails with `no such table: redirects`.
- After changing `training_data` in the admin panel, the change lives only in the local
  DB file; it reaches production only on the next `railway up`.

---

## 9. November 2026 canonical URL overhaul

Every public page now has exactly one canonical URL, matching the old WordPress slug.

- Canonical paths live in `src/lib/publicPaths.ts`:
  - Mirpur `/mirpur-branch` / `/bn/best-dentist-mirpur`
  - Badda `/best-dentist-in-badda` / `/bn/best-dentist-badda`
  - Uttara `/best-dentist-in-uttara` / `/bn/best-dentist-uttara`
  - Jatrabari `/best-dentist-jatrabari-en` / `/bn/best-dentist-jatrabari`
  - Price list `/tech-dental-treatment-price-list-bangladesh` / `/bn/tech-dental-treatment-price-list-bn`
  - About `/about-tech-dental` / `/bn/about-tech-dental-en`
  - Team `/corporate-tram-en` / `/bn/corporate-tram`
  - Services `/our-services` / `/bn/services`
  - Branches `/contact` / `/bn/contact`
  - Appointment `/book-an-appointment` / `/bn/appointment`
  - Doctors `/doctors` / `/bn/doctor`; doctor single `/doctors/<slug>` / `/bn/doctor/<slug>`
- Legacy aliases 404; only trailing slashes 301 to the clean path. `/blog` → `/dentistry`
  and `/medicines` → `/medication` are the only section renames.
- Renamed blog and medicine item URLs 301 directly to the canonical item. The 49 old
  medicine slugs (`napa-extra-tablet`, `xyril-25mg-bd`, `bactrocin-ontment-bd`, ...)
  are mapped in `src/lib/medicineAliases.ts` and resolve in one hop.
- Doctor pages use the old slug (`/doctors/dr-aysha-siddika`); numeric `/doctors/<id>`
  returns 404. The three departed doctors and all job pages are gone (404).
- `redirects` table rows are deactivated. `src/pages/[...path].astro` still resolves
  archived content, but a canonical mismatch now 301s to the canonical path instead of
  rendering a duplicate.
- Sitemap rebuilt from the canonical paths: 215 URLs, 0 duplicates, all 200 and
  self-canonical. Old live sitemap parity: 245 old URLs, 74 live at the same URL,
  97 redirected to their canonical URL, 74 intentionally gone (jobs, departed doctors,
  removed posts).
- Favicon repaired: `public/favicon.ico` was a 0-byte file. Rebuilt from the site's own
  tooth icon `uploads/images/tech-dental-favicon.webp`, keeping its transparent
  background (no white square in the tab). Generated a real multi-size ICO,
  16/32/48/180/192/512 PNGs and `apple-touch-icon.png`. `BaseLayout.astro` /
  `AdminShell.astro` use correct MIME types plus `?v=4` cache busting.
  `home_content.favicon` points at `/favicon.ico`.
- Homepage video gallery, Gallery lightbox and About page video use
  `src/app/Components/YouTubePlayer.tsx`: clicking the middle of the video toggles
  play/pause through the YouTube IFrame API (`enablejsapi=1`). The top 8% and bottom
  56px stay uncovered so YouTube's title, progress bar, volume and fullscreen controls
  keep working.
- Removed the bottom-right "TECH DENTAL" logo from 10 images with a Laplace/SOR
  inpaint (original files backed up in the temp `watermark-backup` folder):
  `medicines/image-15.webp`, `medicines/tooth-cavity-progression-stages-bengali.webp`,
  `medicines/dental-cavity-remedies-infographic-bengali.webp`,
  `old-site/services/professional-root-canal-results-at-tech-dental-300x169.webp`,
  `old-site/services/root-canal-treatment-result-tech-dental.jpeg`,
  `posts/root-canal-crown-before-after-bangla.webp`,
  `posts/tooth-cavity-progression-stages-bengali.webp`,
  `posts/tooth-cavity-progression-stages-bengali-300x169.webp`,
  `posts/dental-cavity-remedies-infographic-bengali.webp`,
  `posts/dental-cavity-remedies-infographic-bengali-300x169.webp`.
- `old-site/services/wisdom-teeth-removal.png` cannot be decoded by sharp
  (`libspng read error`); it was not scanned and was left untouched.

---

## 10. Full old-site QC (29 Nov 2026)

Report: `docs/qc-old-to-new-2026-11-29.md`; raw data in `docs/qc-data/`.

- All 434 old URLs re-checked: 31 same-path 200, 152 `301 -> 200`, 251 deliberate 404,
  0 redirect chains ending on a 404. 183 old URLs end on a 200 page. 0 canonical-tag
  mismatches.
- The 251 404s: 87 old content URLs that moved (Appendix A of the report lists the new
  home of each), 80 Google Maps crawler artefacts, 45 date archives, 13 doctor aliases,
  9 paginated archives, 7 category + 6 author archives, 4 removed review/safety pages.
- Content restored where the rebuild had dropped it: blog post 17
  (`/dentistry/dhaka-dental-college-hospital-updated-2026`, 2,228 words, 5 tables) and the
  three leadership messages on `/corporate-tram-en` (+ Bengali on `/bn/corporate-tram`).
- "More About" drawers are always in the SSR HTML (`hidden` until opened) and now carry
  1,299 internal + 569 external link placements across 161 pages. All 68 unique internal
  URLs return 200; 119 unique external URLs resolve except 13 publisher bot walls (403).
- 72 broken/obsolete hrefs repaired inside page copy (old `/en/...`, `/physician/...`,
  `/branches`, trailing-slash links, dead doctor directories, malformed Wikipedia URL,
  moved CDC/ADA pages, Google-translate links).
- FAQ JSON-LD is plain text on every page type (`src/app/utils/plainText.ts`, 12 schema
  builders); footer links straight to `/page/privacy-policy` and `/page/terms-of-service`.
- Canonical hygiene: `/home` 301 -> `/`; mixed-case content URLs 301 to lowercase, scoped
  to real content prefixes so the 80 Maps artefacts 404 directly instead of hopping.
- Open: the old Bengali homepage `/bn/home` has no new equivalent (no `/bn` route) - the
  only content gap left; custom-domain DNS still points at the old host.

---

## 11. Booking routing -> TDMS (29 Nov 2026)

Every "Book" control on the site now opens the TDMS serial-booking flow directly:

`https://tdms.techdentalcare.com/serial?source=website&embed=1`

- Single source of truth: `BOOKING_URL` and `resolveBookingUrl()` in
  `src/app/utils/contact.ts`. `resolveBookingUrl` maps empty, `#`, `#book`,
  `/book-an-appointment`, `/bn/appointment`, `/appointment` to `BOOKING_URL`.
- CTAs use a plain `<a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">`,
  never an Inertia `Link` (the destination is external). Covered components/pages:
  `TopHeader`, `GlobalFooter` (CTA strip + quick links), `QuickActions`, `Home`
  (branch pickers, AI chat actions), `Branch/PublicShow`, `Doctors/PublicIndex` +
  `PublicSingle`, `Services/PublicSingle`, `About/PublicIndex`,
  `CustomPages/Show` + `BestDentist`, `PriceList/PublicIndex`, `Team/PublicIndex`,
  `Posts/Show`.
- The old in-page appointment modals were removed (`AppointmentModal` is now unused).
- `/book-an-appointment` and `/bn/appointment` are kept as real pages that embed the
  same TDMS URL in a 720px iframe (`embed=1`) with an "open in a new tab" fallback, so
  header/footer links and any inline copy still reach booking.
- DB content links rewritten to `BOOKING_URL`: 194 cells across `medicines`, `posts`,
  `services`, `locations`, `doctors`, `price_settings`, `home_content`. `locations.booking_url`
  (4 rows), the nav-menu Appointment item, `home_content.footer_settings.cta_button_url`
  and `ai_chat_replies` action URLs also point at `BOOKING_URL`. Only the appointment
  page's own `pages.canonical_url` keeps the internal path.
- `/page/appointment` 302s to `/book-an-appointment` like the other custom-page aliases.

---

## 12. Legal pages content (29 Nov 2026)

`/page/privacy-policy` and `/page/terms-of-service` now carry full content written
from an audit of what the live site actually does. Both are stored in `pages.content`
(HTML), render through `CustomPages/Show`, and are linked from the footer and sitemap.

- Privacy Policy (~1,850 words, 13 sections): who we are (4 branches, hotline, WhatsApp,
  email), data collected (TDMS booking, complaint box fields, AI chat query + IP,
  server logs), no first-party visitor cookies (only the `td_admin_session` staff
  cookie), third-party table (TDMS, YouTube, Google Fonts, Google Maps, Unsplash,
  Facebook, WhatsApp), international transfers, retention periods, security, rights,
  children, marketing, changes, contact.
- Terms of Service (~1,700 words, 18 sections): medical disclaimer and emergencies,
  appointment confirmation, cancellation/rescheduling/no-show, fees and payment methods,
  treatment outcomes and warranty wording, patient responsibilities, acceptable use,
  AI assistant limits, IP, third-party services, privacy link, disclaimers, liability,
  indemnity, Bangladesh law / Dhaka courts, changes, contact.
- `seo_title`, `meta_desc`, `canonical_url` (`/page/privacy-policy`,
  `/page/terms-of-service`) and `updated_at` are set; `robots_index/follow` remain on.
- `/privacy-policy` and `/terms-of-service` still 301 to the `/page/...` canonical URLs.
- Open: no Bengali version yet (the `pages` table has no `content_bn` column and
  `/bn/page/<slug>` is not routed).

---

## 13. Uttara branch correction + service image sizing (29 Nov 2026)

### Uttara branch address and map link

The Uttara branch was still carrying the old "House 18, Road 14, Sector 3" address.
The verified Google listing (4.9, 275 reviews) is **Tech Dental Uttara** at
**Aakash Plaza (2nd Floor), Plot-21, Road-7/D, Sector-09, Uttara, Dhaka-1230**
(coordinates 23.87669, 90.400752, place id `ChIJCVanUwLFVTcRc2KJ62bFm0o`).

- `locations.map_url` is now
  `https://www.google.com/maps/search/?api=1&query=Tech+Dental+Uttara&query_place_id=ChIJCVanUwLFVTcRc2KJ62bFm0o`.
- `address`, `address_main`, `address_sub`, `landmark`, `meta_desc` updated.
- The stale map link inside `locations.seo_content`, `seo_content_bn`, `faqs` and
  `faqs_bn` now points to the same place id.
- Also updated: `pages` (privacy policy + legacy `branch-uttara`), doctor 13
  (Dr. Roquaya Akhter chamber address/FAQ/meta), `home_content.faqs`,
  `payment_methods_settings.branches_data`, `ai_chat_replies`, and the hardcoded
  fallbacks in `dentalData.ts`, `BranchPickerModal`, `BranchesSection`,
  `GrapesJsEditor`, `HowToPay/PublicShow`, `HowToPay/AdminIndex`,
  `lib/admin/handlers/howtopay.ts`.

### Service image sizing

All service `hero_main`/`hero_thumbs` files are square (mostly 600×600), but the
templates used wide fixed-height frames with `object-cover`, which cropped roughly
25–50% of each image (including titles printed inside the artwork).

- `/our-services` cards: image wrapper changed from `h-32 sm:h-48 md:h-56` to
  `aspect-square w-full`, so every card shows the full image.
- `/service/<slug>` hero: `h-80 sm:h-96 md:h-[450px]` → `aspect-square`, so the hero
  is larger and uncropped.
- `/service/<slug>` thumbnails: `h-24 sm:h-32` → `aspect-square`.
- Branch mobile service cards: `aspect-[4/3]` → `aspect-square`.
- Existing square/contain frames (pricing cards, results gallery, home service rows)
  were already correct and were left alone.



---

## 14. Categorised sitemaps, image SEO audit, service page restore (29 Nov 2026)

### Sitemap index by category

`/sitemap.xml` is now a sitemap index. Each section has its own file under
`/sitemaps/` so Search Console reports coverage per category:

| File | URLs |
| --- | --- |
| `/sitemaps/pages.xml` | 16 |
| `/sitemaps/services.xml` | 42 |
| `/sitemaps/branches.xml` | 8 |
| `/sitemaps/doctors.xml` | 13 |
| `/sitemaps/team.xml` | 13 |
| `/sitemaps/blog.xml` | 72 |
| `/sitemaps/medicines.xml` | 51 |

Total 215 URLs, no duplicates, and 302 unique `<image:image>` entries. All image
URLs return 200 with an image content type. `src/lib/sitemap.ts` builds every
section; `/sitemaps/[category].xml.ts` serves it.

### Image alt and title audit

- Added `src/app/utils/imageAlt.ts`: hand-written alt text for the 20 service
  hero artworks (based on what each image actually shows) plus brand/sterilisation
  images, with a readable filename fallback.
- Every public `<img>` now has a descriptive alt and a matching title: services,
  service listing, branches, doctors, team, blog, medicines, gallery, about,
  how-to-pay, patient rights, header/footer logos and the AI chat.
- Database rich HTML: 103 `<img>` tags gained a `title` attribute and 3 empty
  `alt` values in blog posts were filled in.
- Crawl of all 215 sitemap pages: 382 unique uploaded images used, 0 broken,
  0 missing alt, 0 missing title.

### Unused images removed

162 files (5.44 MB) under `astro-site/public/uploads/` had no reference in the
database, source code or public HTML. They were archived to
`unused-images-20261129-172411.zip` outside the repo and deleted.

### Service page design restored

The earlier thumbnail move and square image frames were reverted at the user's
request: `/service/<slug>` is back to the original `h-80 sm:h-96 md:h-[450px]`
hero with the three thumbnails under it in the left column, and `/our-services`
cards are back to `h-32 sm:h-48 md:h-56`. Alt/title improvements were kept.

### Live verification (29 Nov 2026, deploy 0fc03923)

Checked on `https://astro-production-a6c53551.up.railway.app`:

- `/sitemap.xml` is the index; all 7 child sitemaps return 200 (215 URLs).
- 302 unique `<image:image>` URLs all return 200 with an image content type.
- Crawl of all 215 sitemap pages: 382 unique uploaded images, 0 broken,
  0 missing `alt`, 0 missing `title`.
- `/service/<slug>` shows the restored `h-80 sm:h-96 md:h-[450px]` hero with
  three thumbnails beneath it; `/our-services` cards are back to
  `h-32 sm:h-48 md:h-56`.
- Deleted upload files return 404 and are no longer referenced.
- Canonicals and `robots.txt` still point at `https://techdentalcare.com`.

## 15. Media cleanup, Maps directions, header dropdowns, HTML sitemap (29 Nov 2026)

### Media library cleanup

The database media table still listed files that no longer existed under
`public/uploads`, and many filenames were raw Gemini/phone exports.

- 34 unreferenced media rows removed (33 unused + 1 `picsum.photos` test row).
- 193 files deleted (6.82 MB): 33 unused media files, 150 unused medicine
  images, 4 old doctor photos, 4 unused post covers and 2 unused logos.
- Archive: `deleted-media-20261129-174735.zip` plus a text list, stored outside
  the repo. Database backup: `database.backup-media-20261129-174735.sqlite`.
- 110 remaining media rows rewritten with descriptive SEO `title`, `alt_text`
  and a real `file_name` (doctor/team names, curated clinic descriptions, and
  "<service> — dental treatment illustration at Tech Dental" for type images).
- Media row 162 now points at the existing
  `/uploads/images/types/type-braces-ceramic-1200x900.webp`.
- Result: 110 media rows, 441 upload files, 0 `Gemini_Generated_Image_*`
  titles/alts, 0 empty alt values.

### Google Maps directions

All four branches now use the official Google Maps share links supplied by the
owner, so the Directions button opens the verified Tech Dental listing:

| Branch | Directions link |
| --- | --- |
| Mirpur | `https://maps.app.goo.gl/JVtg66MtTumQuXVg7` |
| Uttara | `https://maps.app.goo.gl/PDhr54CTvosQCDtY7` |
| Badda | `https://maps.app.goo.gl/wBrgA91uKSpNCnjM7` |
| Jatrabari | `https://maps.app.goo.gl/X6i3wZ9SaFS9hH9h8` |

The links live in `locations.map_url`, `BranchPickerModal.tsx` fallbacks and
`dentalData.ts`, so the homepage modal, branch pages and every quick-action
button share the same URL. Review links keep the verified place IDs
(`ChIJ3eBg9dLHVTcRXT43h-ceSkU`, `ChIJCVanUwLFVTcRc2KJ62bFm0o`,
`ChIJxT9V5DHHVTcRg3gMO0JjcTE`, `ChIJQYL9ycS5VTcRyTVzCEPpsZQ`). Badda and
Jatrabari addresses were corrected to the Google Business listings
(`Hazi Abdur Rashid Mension, Uttar Badda Bazar` and `31/C, Shaheed Faruk Road`).

### Header dropdowns for Doctors and Services

`nav_menus.items_json` now nests:

- Doctors (links to `/doctors`) → 5 doctors: Aysha Siddika and Sayera Tabussum
  Elmee from Mirpur, then Roquaya Akhter (Uttara), Hasna Hena Bhuiyan Nishi
  (Badda) and Afsana Mim (Jatrabari).
- Services (links to `/our-services`) → Fillings, Fiber Bridge, Veneers,
  Scaling & Polishing, Tooth Extraction and Braces (owner-selected list, mapped
  to `/service/tooth-filling-cost-bd`, `dental-bridge-cost-bangladesh-en`,
  `direct-composite-veneers-teeth`, `teeth-scaling-polishing-price-bd`,
  `tooth-extraction-cost-bangaldesh` and `teeth-braces-cost-bangladesh`).
  Both dropdowns end with a "See All" link (`/doctors`, `/our-services`) after
  a divider, styled bold blue.

`TopHeader.tsx` renders a parent with children as a clickable link plus a
separate chevron toggle, so the dropdown works like Branch but the label still
navigates. The mobile drawer parent link also navigates; only the chevron
expands its sub-menu. Desktop menu labels are bold, and dropdown items use
`whitespace-nowrap` with a `w-max` card so long doctor names such as
"Dr. Sayera Tabussum Elmee" stay on one line.

### HTML sitemap

`/sitemap` is a human-readable page listing every URL by category (Main pages,
Dental services, Branches, Doctors, Team, Dentistry articles, Medicines) with a
Bangla badge on `/bn/...` links. The footer quick-link entry was removed at the
owner's request (30 Nov 2026); the page stays live and in `/sitemaps/pages.xml`.

- 216 links, all returning 200 on the local server.
- `/sitemap` itself is included in `/sitemaps/pages.xml` (now 17 URLs), so the
  total across all category files is 216.
- `src/lib/pages/sitemap.ts` reuses `buildSitemap()` and maps each path to a real
  title from the database (service, doctor, team, post, medicine, page).

### Corporate team page

The "Messages from Our Leadership" block (`#leadership-messages`) was removed
from `/corporate-tram-en` and `/bn/corporate-tram` at the owner's request,
along with its now-unused `LEADERSHIP_MESSAGES` and `BOOKING_URL` imports. The
leadership cards, CEO assistant, digital marketing and call centre sections are
unchanged. `src/app/data/leadershipMessages.ts` is kept for reference but no
longer imported.

### Footer Facebook link (30 Nov 2026)

The footer's Facebook link now points to `https://www.facebook.com/techdentalcare`
(previously `https://facebook.com/techdentalbd`) in `home_content.footer_settings`,
`GlobalFooter.tsx`, the admin `Settings/HeaderFooter` defaults and the settings
handler defaults. The "Sitemap" item was removed from the footer quick links.

### AI assistant: Instructions + Training Data boxes (30 Nov 2026)

`/ai-assistant` → "Company Training Data (Knowledge Base)" now has **two**
textareas instead of one:

1. **Instructions (System Prompt)** → `ai_chat_settings.system_prompt` (persona,
   tone, language/behaviour rules, complaint handling).
2. **Training Data (Knowledge Base)** → `ai_chat_settings.training_data`
   (branches, doctors, services, fees, discounts).

Both save through the existing settings endpoint (the `system_prompt` column was
already accepted by the handler). "Load Clinic Template" fills both boxes.
`src/lib/api/aiChat.ts` now sends the instructions and the knowledge base as two
labelled sections of the Gemini system prompt, and the admin "Test Live AI"
button posts both. Existing single-field rows are auto-split at the
"২. নলেজ বেইজ" heading in the UI, and the live row was migrated in the database
(instructions 2,173 chars, knowledge base 6,659 chars). The blue "Tip" banner and
the red YouTube-suggestion guide were removed from the tab at the owner's request.

### Sans-serif English typography (30 Nov 2026)

All English/Latin text site-wide now uses the self-hosted **Inter** variable
sans-serif face; the serif (Times New Roman / Lora) stack has been removed.

- `src/styles/app.css` declares two `@font-face` blocks for `Inter` (latin and
  latin-ext, `font-weight: 100 900`) served from
  `/fonts/filament/filament/inter/`, and the `--font-*` variables now start with
  `'Inter'` followed by `'SolaimanLipi'`.
- `tailwind.config.js` uses the same stack for `sans`, `inter` and `serif`, so
  existing `font-serif` classes render sans-serif too.
- Inline `fontFamily` styles in 15 public pages (blog, branch, doctors,
  medicines, price list, services, team, custom page builders) were rewritten to
  the Inter stack. The `Lora` Google Fonts request on the team page was removed.
- `BaseLayout.astro` preloads the Inter latin woff2 next to SolaimanLipi.
- `Inter` has no Bengali glyphs and its `unicode-range` is Latin-only, so Bangla
  text continues to render in SolaimanLipi — no mixed fonts.

### Service page redesign, tooth-filling mockup (30 Nov 2026)

All 20 service detail pages (English and Bangla) now use the layout from the
owner's `tooth-filling.html` mockup while keeping the existing database content,
images and the "More About" accordion.

- `src/app/Pages/Services/PublicSingle.tsx` hero is maroon `#5B1233` with a
  pink `#F9B4C2` category eyebrow, Inter bold title, short-description lead,
  starting price, crimson `#E11D48` Book Appointment button (still
  `BOOKING_URL`) and teal `#0F766E` WhatsApp button.
- The right column is a square autoplay carousel (4s, pauses on hover/touch and
  for `prefers-reduced-motion`) built from `hero_main` + `hero_thumbs`, with
  arrow-free dots, a photo counter, swipe support and a full-screen lightbox
  (Esc / arrow keys / swipe / prev-next buttons). Every image keeps its
  descriptive `alt` and `title`.
- The four `features` render as white info cards that overlap the hero on
  desktop; `pricing_cards` render as the mockup's image-less white list with the
  popular row in blush `#FDE4E8` and crimson prices; `results` render as the
  swipeable "Real cases" gallery (mobile scroll row, 3-column grid on desktop)
  that opens the same lightbox. Case photos use a fixed 4:3 frame with
  `object-cover`, so the tile is full-bleed with no blush side gaps (extreme
  edges may crop).
- Desktop hero image is the large block from the owner's marked screenshot:
  from 1200px the hero grid is `1fr / 1.35fr` with a 32px gap, so the image is
  about 613px wide, and it uses a 4:3 frame. On mobile the hero image is a
  full-bleed 1:1 square with no top padding (it starts directly under the
  header) and no maroon gutter, followed by dots, eyebrow, title, price,
  buttons and info cards. The hero counter shows only `n / total`
  (no "Tap to enlarge").
- On desktop the four info cards overlap the hero by 44px (`-mt-11`), so roughly
  half of each card sits on the maroon and half on the white section below;
  mobile keeps them fully below the hero.
- "Real cases" cards on mobile are 3:4 portrait (`min(280px, 80%)`) with
  `scroll-pl-5`, so the whole BEFORE/AFTER photo is visible with the 20px
  inset; the desktop gallery keeps three equal 3:4 columns (same ratio as
  mobile).
- Info-card sub-labels are shortened for display only (`7–10 Years`, `Natural
  Tooth Color`, `1-Year Guarantee`, Bangla equivalents) through
  `SHORT_FEATURE_SUBS` / `BN_SHORT_FEATURE_SUBS`; the database keeps the full
  wording. The gap above "More About" matches the 44px used between the other
  sections.
- Headings are Inter (no DM Serif import), body text stays Inter/SolaimanLipi.
  The "More About" accordion and FAQ keep their previous markup and behaviour,
  now aligned to the same 1100px column.
- Verified locally with the React renderer at 1440px and 390px (via CDP device
  emulation): `document.scrollWidth === innerWidth`, no horizontal overflow,
  and all 40 English/Bangla service URLs return 200 with the new hero and the
  More About section.

### Global footer redesign, owner's footer mockup (30 Nov 2026)

`src/app/Components/GlobalFooter.tsx` now renders the owner's approved footer
(`tech-dental-footer (1).html`) instead of the previous dark four-column footer.
The markup and styles are scoped to `.td-footer` in `src/styles/app.css`, so
they cannot leak into page sections.

- Footer palette is driven by CSS variables on `.td-footer`: `--footer-bg`
  `#6B0F2A`, `--footer-bottom-bg` `#4F0A20`, `--footer-text` `#FFFFFF`,
  `--footer-accent` `#F8C9BD`, `--footer-divider` `rgba(255,255,255,.14)`.
  The whole footer is deep maroon with pure-white text (no gray/opacity on
  text); section headings keep a 5px peach bar and link chevrons are peach.
- The left column carries the transparent TECH DENTAL header logo
  (`/uploads/images/tech-dental-header-logo.webp`) with no tile, background or
  shadow behind it; the maroon logo is turned white with
  `filter: brightness(0) invert(1)`. Below it: "Emergency & Support" copy and
  three icon buttons — phone and WhatsApp are peach `#F8C9BD` tiles with maroon
  icons, mail is transparent with a 1px peach border and peach icon.
  The old "Care that doesn't hurt." headline was removed.
- The footer spans the full viewport width: the left column is
  `clamp(360px, 28vw, 540px)` and the link columns fill the rest, with no
  1200px cap; the bottom bar is full width too.
- On mobile/tablet the logo stays left-aligned and the stack order is: logo →
  Quick Links → Our Branches → Popular Services → Emergency & Support → bottom
  bar.
- Right side: three columns — Quick Links, Our Branches, Popular Services —
  with white serif headings, peach chevron links and white branch names and
  addresses. All four columns stack on mobile, exactly as the mockup.
- Popular Services mirrors the header Services menu (Fillings, Fiber Bridge,
  Veneers, Scaling & Polishing, Tooth Extraction, Braces) plus Dental Implants
  and Root Canal Treatment, each linking to its service page.
- Bottom bar on `#4F0A20` with a `rgba(255,255,255,.14)` divider: Facebook,
  Patient Rights, Complaint Box, Privacy Policy, Terms of Service, then the
  copyright, all white.
- Link hover turns the label peach `#F8C9BD` with a subtle underline.
- Headings use a self-hosted Fraunces 600 (`/fonts/fraunces/…woff2`) to match
  the mockup; body copy stays Inter/SolaimanLipi. The optional CTA ribbon is
  still supported but stays hidden unless `show_cta_strip` is true (currently
  false), so the footer begins immediately after page content.
- Verified locally at 1440px and 390px (`document.scrollWidth === innerWidth`,
  no overflow) and on 13 representative EN/BN pages: the new footer, the
  favicon logo and Popular Services are present, with no NUL bytes.

### Live verification (29 Nov 2026, deploy d65a5059)

Checked on `https://astro-production-a6c53551.up.railway.app`:

- `/sitemap` returns 200 with 216 internal links in 7 category groups and 71
  Bangla badges.
- All 216 sitemap URLs return 200 (local crawl), and the live crawl of the same
  216 pages found 382 unique upload images with 0 broken, 0 missing `alt` and
  0 missing `title`.
- `/home` contains all four `maps.app.goo.gl` directions links; `/mirpur-branch`
  and `/best-dentist-in-badda` use the same short links.
- Header parents render at `font-weight: 700`; dropdown cards are `250px` wide
  with `white-space: nowrap`, so every doctor name is one line (measured 40px
  per item).
- `/sitemap.xml` returns 7 child sitemaps: pages 17, services 42, branches 8,
  doctors 13, team 13, blog 72, medicines 51 = 216 URLs.



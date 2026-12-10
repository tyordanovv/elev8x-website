# elev8x.eu

Multi-page, three-language (EN, DE, BG) static site built with [Astro](https://astro.build) and deployed to GitHub Pages.

## Develop

```sh
npm install
npm run dev          # http://localhost:4321
npm run build        # static site in dist/
npm run check:site   # SEO and link checks on dist/
```

## Edit content

Every page is a Markdown file in `src/content/pages/{en,de,bg}/`. Translations of the same page share the same `key`; that key drives the language switcher, `hreflang` tags and breadcrumbs.

- **Frontmatter** holds the SEO fields (`title` ≤ 70 chars, `description` 70–170 chars), the hero, results, steps, "who does what", FAQ, related pages and the case-study diagrams (`flow` for before/after, `pipeline` for multi-lane flows).
- **Body** is the page's prose in Markdown. Link to other pages with their path in the same language.
- **New page:** copy a page of the same type, change `key`, `path`, `parent` and the copy, then add translations with the same `key`.
- The build fails if a title or description is too long or a field is missing.

Shared interface text (menu, buttons, footer) is in `src/i18n/ui.ts`. Company facts are in `src/config/site.ts`.

## Before the first deploy

1. Fill the `TODO` fields in `src/config/site.ts` (legal name, address, ЕИК, managing director). `npm run check:site` fails while they are empty.
2. Optional: set `bookingUrl`, `sameAs` profiles, and `showSlavi` once Slavi approves his profile.
3. In GitHub, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml`: build, checks, deploy to GitHub Pages, then an IndexNow ping. Pull requests run the build and checks only.

## Other scripts

- `npm run og` renders the social preview images in `public/og/` with headless Chrome. Run it after changing the homepage headline.

## Analytics and cookies

- **Cloudflare Web Analytics** (`cloudflareAnalyticsToken` in `src/config/site.ts`) is cookieless and loads for every visitor.
- **Google Analytics 4** (`googleAnalyticsId`) sets cookies. It loads only after the visitor accepts "Analytics" in the cookie banner (`src/components/Consent.astro`, built on vanilla-cookieconsent). The banner and the footer's "Cookie settings" link appear only when the ID is set.
- Events (sent only with consent): `generate_lead` when a contact form is sent, `email_click`, `phone_click`, `booking_click` and `cta_click`. To send your own, call `window.elxTrack('name', { ... })`.
- In GA4, mark `generate_lead` as a key event (Admin → Events).

## Language detection

The English home page (`/`) sends first-time visitors to `/de/` or `/bg/` (script at the top of `src/layouts/Base.astro`): a language picked in the switcher wins (saved in localStorage as `elx-lang`), then the browser's languages, then the time zone (DACH → German, Bulgaria → Bulgarian). Crawlers and clicks from our own pages are not redirected, and no other page redirects.

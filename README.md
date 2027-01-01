# Connecta Web Page

Marketing site for Connecta, built with React, TypeScript, and Vite.

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Outputs a production build to `dist/`.

## Search and social previews

Run `npm run check:seo` after building to check the HTML, sitemap, internal
links, structured data and social images. Each indexable route needs a
1200 × 630 PNG in `public/social/` named after its page key and language,
such as `business-es.png`. Update the image when its headline changes.

The sitemap is published at `https://connecta.gt/sitemap.xml`. Use the
verified domain property in Search Console to submit it and inspect the
published URLs.

## Optional analytics

To enable GA4, set `VITE_GA_MEASUREMENT_ID` to the public web stream ID
in `.env.production.local` or the build environment before building.
Without an ID the site loads no Google Analytics script. Use GA4's
history-based page views for client-side navigation. Successful form
submissions emit `generate_lead` with `form_type` set to `contact` or
`demo`. Mark this event as a key event in GA4 to report conversions.

## Deployment

The production build targets `connecta.gt` on GitHub Pages. The product
pages at `/business/` and `/en/business/` link to the DigitalOcean app at
`business.connecta.gt`. The build also generates redirects for the former
`/medassistant/` paths.

**First deployment on the new domain** — Publishing this build changes the
Pages custom domain. Keep the existing site on `connectaia.com` until Cloudflare
is active for `connecta.gt` and the GoDaddy forwarding change is coordinated.
Claim the domain in GitHub Pages before pointing the apex and `www` records
at GitHub. Confirm HTTPS for both hosts and preserve the mail and application
records on the old domain.

To deploy the checked-out version from `main`, run

```bash
npm run deploy
```

This runs `npm run build` and pushes the contents of `dist/` to the
`gh-pages` branch (via the `gh-pages` npm package), which GitHub Pages
serves automatically. There's no need to switch branches or push manually —
`main` stays the source branch, `gh-pages` stays the built output.

GitHub Pages settings (Settings → Pages) must have the source branch set to
`gh-pages` and the custom domain set to `connecta.gt`.

// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import siteFiles from './integrations/site-files.mjs';
import noindexUntilLive from './integrations/noindex-until-live.mjs';

const site = 'https://www.sammullins.co.uk';

// Ticket 003: static, URL-identical output (trailing slash, directory format).
export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'never',
  },
  prefetch: false,
  devToolbar: { enabled: false },
  vite: {
    server: {
      // Allow Tailscale MagicDNS hosts (*.ts.net) for live dev previews over `tailscale serve`.
      allowedHosts: ['.ts.net'],
    },
  },
  integrations: [
    siteFiles(),
    // Ticket 701: no indexing on *.netlify.app or deploy previews until the domain moves over (1204).
    noindexUntilLive({ liveUrl: site }),
    sitemap({
      // Style guide example pages (ticket 1306) are hidden and noindex; keep them out of the sitemap too.
      filter: (page) =>
        !page.includes('/secret/') &&
        !page.includes('/style-guide/') &&
        !page.includes('/page-structure-example') &&
        !page.includes('/pm-desk/'),
    }),
  ],
  image: {
    // Responsive AVIF/WebP generated at build time from AVIF masters (ticket 402).
    responsiveStyles: true,
  },
  markdown: {
    // Prism (class-based) instead of Shiki: Shiki's inline styles are incompatible with the strict CSP.
    syntaxHighlight: 'prism',
  },
  security: {
    // Ticket 702: Astro emits a CSP <meta> with hashes for every script and style it produces.
    // Headers that cannot live in <meta> (frame-ancestors etc.) are set in netlify.toml.
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self' https://sammullins.goatcounter.com",
        // 'self' for the live demo pages under /demos/ that a gallery can open (day 4 article).
        "frame-src 'self' https://www.youtube-nocookie.com",
        "base-uri 'none'",
        "form-action 'none'",
        "object-src 'none'",
      ],
    },
  },
});

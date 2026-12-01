# Launch

What happened at the domain cutover (ticket 1204), what was checked, and what is still being watched. Times are UK time.

## Timeline (1 December 2026)

Times are from PR merge records and the `Date` headers of the checks; the domain move has no exact time.

| When  | What                                                                                                    |
| ----- | ------------------------------------------------------------------------------------------------------- |
| 13:28 | PR #91 merged (social cards, `robots.txt`, AIdvent modal, copy polish, home LCP fix).                   |
| After 13:28 | Sam moved `www.sammullins.co.uk` and `sammullins.co.uk` from the old Netlify site to `sammullinscouk`, with `www` as primary. |
| Before 13:56 | Domain and legacy URL checks on production (below). Site still `noindex` on purpose while Sam tested on the real hostname. |
| 13:56 to 13:59 | Fresh production deploy, so the build saw `URL=https://www.sammullins.co.uk` and dropped the `noindex` header. |
| 13:59 | Indexing checks on production (below). Site indexable.                                                  |

## Checks on production

**Domain and TLS**

- DNS: Netlify DNS (NS1). `www` and the apex both resolve to Netlify.
- `http://www…` → 301 → `https://www…`. `http://sammullins.co.uk` → 301 → `https://sammullins.co.uk` → 301 → `https://www…` (two hops, normal on Netlify).
- Certificate: Let's Encrypt wildcard (`*.sammullins.co.uk`, `sammullins.co.uk`), valid to 16 January 2027. Netlify renews it.
- HSTS: `max-age=63072000; includeSubDomains; preload`. The only other subdomain name found, `photos`, has no address record and serves nothing, so `includeSubDomains` breaks nothing.

**Legacy URLs (ticket 602, run against production with curl)**

- All 50 legacy page URLs (`_docs/legacy/urls.txt`) end in a 200.
- All 306 media paths (`_docs/legacy/media-referenced.txt`) return 200.
- 16 old xStatic docs URLs redirect off-site to `mulliman.github.io/xStatic-for-Umbraco/` on purpose (ticket 604). Every other redirect lands on `www`.

**Indexing**

- Before the redeploy every path sent `X-Robots-Tag: noindex, nofollow`, as designed (`integrations/noindex-until-live.mjs`).
- After the redeploy, 54 paths (the 50 legacy URLs, `robots.txt`, the sitemap, a 404 and `/media/`) send no `X-Robots-Tag`. The generated `_headers` file is gone.
- `robots.txt` allows everything and names `https://www.sammullins.co.uk/sitemap-index.xml`. The sitemap lists 56 URLs, all on `www`.
- Canonical URLs point at `www`.

## Known differences from the plan

- `sammullinscouk.netlify.app` still serves the site with a 200 instead of redirecting to the primary domain, as the 1204 ticket expected. It is harmless: every page's canonical URL is on `www`. Revisit only if Search Console reports `netlify.app` URLs.

## Still to do

- [ ] Search Console (704): submit `sitemap-index.xml` and request indexing for the home page, `/aidvent/` and the newest article. Sam.
- [ ] Watch GoatCounter (filter on `404:`) and the Search Console coverage report daily until 8 December, then weekly until 22 December. Add redirects for real misses with the `redirect` skill and log them below.
- [ ] Decommission the old Netlify site after 31 December (1205). It is the rollback until then: move the two domains back, then redeploy `sammullinscouk` so it goes back to `noindex`.

## Post-launch log

| Date | Finding | Action |
| ---- | ------- | ------ |

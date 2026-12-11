---
title: "Cloudflare for xStatic: Workers, Pages, Buckets"
description: "Don't just implement with AI, ideate and innovate: how Claude helped with xStatic's Cloudflare integration."
date: "2026-12-07"
cover:
  src: "../../assets/media/xstatic-cloudflare-deployers/cover.avif"
  alt: "AIdvent 2026, Day 7. Cloudflare for xStatic: Workers, Pages, Buckets, set inside a big orange cloud against a dark sky."
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026", "umbraco", "xstatic", "fyi"]
advent:
  calendar: "aidvent-2026"
  day: 7
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Cloudflare for xStatic: Workers, Pages, Buckets"
    subheading: "Don't just implement with AI, ideate and innovate: how Claude helped with xStatic's Cloudflare integration."
    logo:
      src: "../../assets/media/xstatic-cloudflare-deployers/header-emblem.avif"
      alt: ""
      decorative: true
    image:
      src: "../../assets/media/xstatic-cloudflare-deployers/header-backdrop.avif"
      alt: ""
      decorative: true
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          AI isn't just for writing code; it's also useful for working out what to build next. Once [xStatic](/software/xstatic-for-umbraco/), my static site generator for [Umbraco](https://umbraco.com/), was [upgraded and my new testing and release processes were in place](/articles/one-issue-is-all-it-takes/), I wanted to see where the package could be improved. Talking it through with Claude turned up a handful of good ideas, several of which I'll cover in later articles. The first one is Cloudflare integration.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "From an idea to a working package"
        lead: "I already rated Cloudflare from building The Imposter, so when Claude suggested it, the scope came together fast."
      - type: "prose"
        markdown: |-
          Cloudflare was an easy yes. I already use Cloudflare Workers and Durable Objects for [The Imposter](/articles/curing-the-imposter-syndrome/), my party game, so I had an account and already rated their products. It felt like a strong fit for xStatic, and a good example of what it can deploy to.
      - type: "indexList"
        variant: "numbered"
        width: "narrow"
        items:
          - title: "Ideate"
            text: "Claude suggested Cloudflare when I talked through what to build next for xStatic once the upgrade and CI pipeline were in place."
          - title: "Research and build"
            text: "Claude Code researched Cloudflare's APIs and wrote the deployers, creators, and unit tests."
          - title: "Cross-check"
            text: "Other agents reviewed the code and tests, and everything ran through xStatic's CI pipeline."
          - title: "Test for real"
            text: "I ran the deployers against a real Cloudflare account myself before shipping; don't rely on agent tests alone."
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "The third option the AI missed"
        lead: "Handing the research over gets you working code quickly, but it can still miss what changed recently."
      - type: "prose"
        markdown: |-
          There was one catch with handing the research over. Claude proposed two deployers, one for Cloudflare Pages and one for R2 storage buckets. Both looked sensible, passed review, and shipped in xStatic 17.3, 18, and the 19 beta.

          It wasn't until I started planning this article and checking Cloudflare's current documentation that the gap showed up. Pages still works, but Cloudflare now recommends [Workers static assets](https://developers.cloudflare.com/workers/static-assets/) for new projects, and puts new hosting features there rather than into Pages ([their migration guide](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/)). The AI had built two solid options and missed the current default. I went back and added a third deployer for Workers, with a creator to set the Worker up for you, and shipped it later in xStatic 18.2.0 for Umbraco 18. I'll merge 18 into 19 for launch, and may only backport it to 17 if someone asks.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "What manual testing caught"
        lead: "Unit tests and CI passed, then testing against a real Cloudflare account turned up a bug across every creator."
      - type: "prose"
        markdown: |-
          The three deployers have 23 tests between them, and they went through the same CI as everything else. My release checklist still says any deployer that changed gets tried against a real Cloudflare, Netlify, or FTP account before it ships.

          As far as I remember, it was my manual pass on a deployer that turned something up: when xStatic couldn't create a deployment target, for example because a secret pointed at an environment variable I hadn't set, all the editor saw was "An error occurred". The reason was in the response, but Umbraco's notification didn't read that field. It now shows the real reason, and the fix covers every deployment target creator in xStatic.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "What's in the package"
        lead: "Five additions inside xStatic.Cloudflare, all discovered automatically with xStatic's default setup."
      - type: "prose"
        markdown: |-
          Installing `xStatic.Cloudflare` and restarting your Umbraco site adds three deployment targets, two automatic creators, and a pair of post-generation actions for Cloudflare's routing and header rules.
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "Workers deployer and creator"
            icon: "fast"
            meta: ["18.2.0 · Umbraco 18", "19 at launch"]
            text: "Publishes the site as an assets-only Worker through Cloudflare's static assets Direct Upload API. The creator refuses a Worker name that's already in use, so it can't overwrite a live site."
          - title: "Pages deployer"
            icon: "cloud"
            meta: ["17.3+ · 18 · 19 beta"]
            text: "Uses Cloudflare's Direct Upload API, so you don't need a Git repository. It hashes every file and only uploads what's changed."
          - title: "Pages project creator"
            icon: "wand"
            meta: ["17.3+ · 18 · 19 beta"]
            text: "Give it an account ID, an API token, and a project name, and it creates the Pages project and the xStatic deployment target for you."
          - title: "R2 deployer"
            icon: "database"
            meta: ["17.3+ · 18 · 19 beta"]
            text: "Uploads the generated files to a bucket through R2's S3-compatible API. It doesn't delete files you've since removed from the site."
          - title: "_headers and _redirects actions"
            icon: "file-code"
            meta: ["Post-generation actions"]
            text: "Two post-generation actions that write Cloudflare's _headers and _redirects files, including an option to add headers for Cloudflare's Markdown for Agents so Markdown versions of your pages are served properly to AI agents."
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Workers, Pages or a bucket?"
        lead: "Cloudflare's own docs explain the platform better than I can, so here's the short version and the links."
      - type: "prose"
        markdown: |-
          Start with Cloudflare's docs for [Workers static assets](https://developers.cloudflare.com/workers/static-assets/), [Pages](https://developers.cloudflare.com/pages/), and [R2 public buckets](https://developers.cloudflare.com/r2/buckets/public-buckets/).

          For a live site, both Pages and Workers work well in xStatic. R2 is storage, not a host: Cloudflare rate-limits a bucket's `r2.dev` address and says it's for development, so a live site in a bucket needs its own domain.
      - type: "indexList"
        variant: "columns"
        size: "small"
        items:
          - title: "Workers static assets"
            icon: "fast"
            text: "Start here for a new site on Umbraco 18 (or 19 at launch). Cloudflare recommends it for new projects and puts new hosting features here."
          - title: "Cloudflare Pages"
            icon: "cloud"
            text: "Pick this if you already have a Pages Direct Upload project you want to keep, or if you're running Umbraco 17."
          - title: "R2 storage buckets"
            icon: "database"
            text: "Best for a copy of the site you can still browse, a backup of generated files, or keeping several versions side by side."
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "AI features still need a human check"
        lead: "AI helped at every stage, yet checking the docs and using it for real caught the two gaps that mattered most."
      - type: "prose"
        markdown: |-
          AI was useful from the first idea through to code, tests, and review. Even so, checking the recommendations against current docs and actually using the finished deployers still turned up improvements the agents missed.

          As developers, that's what we need to concentrate on going forward: using and verifying what the agents build, against current docs and real accounts, because that's still where you catch the things worth improving.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Install the package"
        lead: "Two steps to add Workers, Pages, and R2 to an Umbraco project."
      - type: "steps"
        items:
          - text: "Add `xStatic.Cloudflare` from your Umbraco project folder."
            code:
              lang: "powershell"
              code: "dotnet add package xStatic.Cloudflare"
              effect: "changes"
          - text: "Restart the site. With xStatic's default automatic setup, the Cloudflare deployers and creators appear under **xStatic > Deployment Targets**."
  - type: "intro"
    surface: "default"
    lead: "Grab the package from NuGet or read the step-by-step setup guide for Workers, Pages, and R2."
    cta:
      label: "View on NuGet"
      href: "https://www.nuget.org/packages/xStatic.Cloudflare"
    secondaryCta:
      label: "Read the setup guide"
      href: "https://mulliman.github.io/xStatic-for-Umbraco/Deploying-to-Cloudflare.html"
---

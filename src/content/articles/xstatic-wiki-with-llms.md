---
title: "Docs are cheap now: the xStatic wiki with LLMs"
description: "How Claude Opus 5.5 built a 48-page xStatic wiki from the codebase, the CI checks and PR rules that keep it honest, and what they missed."
date: "2026-12-15"
cover:
  src: "../../assets/media/xstatic-wiki-with-llms/cover.avif"
  alt: "AIdvent 2026, Day 15. Docs are cheap now: the xStatic wiki with LLMs, above an open wiki spread with a code block, a ticked pull-request checkbox, and a green CI check seal."
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026", "umbraco", "xstatic"]
advent:
  calendar: "aidvent-2026"
  day: 15
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Docs are cheap now: the xStatic wiki with LLMs"
    subheading: "How Claude Opus 5.5 built a 48-page xStatic wiki from the codebase, the CI checks and PR rules that keep it honest, and what they missed."
    logo:
      src: "../../assets/media/xstatic-wiki-with-llms/header-emblem.avif"
      alt: ""
      decorative: true
    image:
      src: "../../assets/media/xstatic-wiki-with-llms/header-backdrop.avif"
      alt: ""
      decorative: true
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          For most of [xStatic](/software/xstatic-for-umbraco/)'s life, documentation was the job I'd get round to later. My static site generator for [Umbraco](https://umbraco.com/) had 17 old pages on my website and a handful of short files in the repo, much of it pre-Umbraco 14 and still telling you to register xStatic in `Startup.cs`.
      - type: "prose"
        markdown: |-
          In November I had Claude Opus 5.5 build a 48-page wiki straight from the code and a content plan covering what already existed. It took barely any of my own time.

          One set of Markdown files now builds both an HTML docs site on GitHub Pages and an offline copy inside the Umbraco backoffice, replacing the old external Netlify dashboard.
      - type: "diagram"
        width: "content"
        alt: "Markdown files in Wiki/, guided by STYLE.md and CONTENT-PLAN.md, pass through wiki.mjs check in CI and compile-client-docs.mjs to build both the GitHub Pages HTML docs site and the offline backoffice bundle."
        caption: "One Markdown source, checked in CI, compiled to both GitHub Pages and the Umbraco backoffice."
        code: |-
          flowchart LR
            W["Wiki/*.md<br/>STYLE.md + CONTENT-PLAN.md"] --> C["wiki.mjs check (CI)"]
            C --> R["compile-client-docs.mjs"]
            R --> P["GitHub Pages HTML docs"]
            R --> B["Offline Umbraco backoffice reader"]
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Keeping it up to date"
        lead: "Writing docs once is easy now. Stopping them going stale is the real job."
      - type: "prose"
        markdown: |-
          Docs rot the moment code moves on, and an agent will just as happily leave an old setting in place unless updates are wired into the workflow. To be fair, so did I, for years. So the wiki gets the same maintenance rules as the code.
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "Docs change in the same pull request"
            icon: "file-code"
            text: "`AGENTS.md` has a \"Keep the wiki true\" rule: whenever a change touches behaviour, a setting, a UI label, an endpoint, or an extension interface, the matching wiki page is updated in the same PR, backed by a checkbox in the PR template. Agents happily update docs when asked; the rule makes sure they are always asked."
          - title: "One page per topic"
            icon: "pen-line"
            text: "`CONTENT-PLAN.md` maps every topic to a single owning page, next to a short `STYLE.md` for people and agents alike (British English, \"you\", verb-led steps, and exact backoffice labels). When a feature changes, an agent updates the existing page instead of spinning up a second copy that drifts."
          - title: "Automated drift checks in CI"
            icon: "review"
            text: "`node Tools/Wiki/wiki.mjs check` runs on every pull request and fails on dead links to source files that moved or disappeared, broken page links, missing anchors or images, sidebar omissions, and untagged code fences. The docs build also checks that every internal link resolves."
      - type: "code"
        lang: "bash"
        effect: "read-only"
        code: "node Tools/Wiki/wiki.mjs check"
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "What the checks missed"
        lead: "Automated checks catch broken links and missing fences, not a sample that crashes at start-up."
      - type: "prose"
        markdown: |-
          None of those checks read for meaning. The style guide says every C# sample must compile against the current API, but nothing enforces it yet.

          On the [Cloudflare page](https://mulliman.github.io/xStatic-for-Umbraco/Deploying-to-Cloudflare.html) (for the [Cloudflare deployers](/articles/xstatic-cloudflare-deployers/)), a setup sample called `.Automatic()` and then `AddCloudflareDeployers()`, registering the same deployers twice and crashing at start-up. A cross-model audit caught it, along with five pages still telling you to register actions by hand.

          As for my part, I should probably go and scan through it now.

          ### The GitHub wiki was switched off

          The other failure was simpler. The first publish workflow pushed to the repo's GitHub wiki, which turned out to be switched off. Every `/wiki/` link in the backoffice, NuGet packages, and Umbraco Marketplace was a 404 until I pointed them at GitHub Pages instead.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "A box in the pull request template"
        lead: "The cheapest win for a package maintainer is making sure agents are always asked."
      - type: "prose"
        markdown: |-
          If you maintain a package, start with a docs checkbox in the pull request template and one rule in `AGENTS.md`. Just don't let the agent be the only thing reading the result.
  - type: "intro"
    surface: "default"
    lead: "Browse the live xStatic documentation, or copy the style guide, content plan, and checker from the repo."
    cta:
      label: "Read the xStatic docs"
      href: "https://mulliman.github.io/xStatic-for-Umbraco/"
    secondaryCta:
      label: "View Tools/Wiki on GitHub"
      href: "https://github.com/Mulliman/xStatic-for-Umbraco/tree/master/Tools/Wiki"
---

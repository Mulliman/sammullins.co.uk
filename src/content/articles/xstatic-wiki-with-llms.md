---
title: "Docs are cheap now: the xStatic wiki with LLMs"
description: "How Claude Opus 5.5 built a 48-page xStatic wiki from the codebase in five days, the CI checks and PR rules that keep it honest, and what they missed."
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
    subheading: "How Claude Opus 5.5 built a 48-page xStatic wiki from the codebase in five days, the CI checks and PR rules that keep it honest, and what they missed."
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
          For most of the life of [xStatic](/software/xstatic-for-umbraco/), my static site generator for [Umbraco](https://umbraco.com/), the documentation was the job I'd get round to later. There were 17 pages on my website and nine short pages on extending it in the repo, one of them empty, plus a configuration page, and much of it predated Umbraco 14. It still told you to register xStatic in `Startup.cs`, which nobody has needed to do since 14.1. I don't think that's unusual for open source. Docs are slow to write, they go out of date with the next release, and they are the first thing to slip when time is short.
      - type: "figures"
        width: "narrow"
        items:
          - title: "Wiki pages"
            value: "48"
            text: "Up from 42 in the first commit, written from the code."
          - title: "Commits in 5 days"
            value: "74"
            text: "Between 21 and 25 November, with barely any of my own time."
          - title: "Targets from one source"
            value: "2"
            text: "GitHub Pages HTML docs and the offline Umbraco backoffice reader."
      - type: "prose"
        markdown: |-
          That changed in November. On 21 November I added a wiki to the repo: 42 pages, written by Claude Opus 5.5 from the code, covering installation, a first-site tutorial, every backoffice screen, each deployer and the extension points. It started from a content plan that listed what already existed (the old pages, the repo docs and seven videos), what was still accurate, and which new page would own each topic. Four days later it had grown to 48 pages. That was 74 commits to the wiki in five days, between 21 and 25 November, and barely any of my own time. The same Markdown, through the same renderer, builds both an HTML docs site on GitHub Pages and an offline copy inside the Umbraco backoffice, which replaced the external Netlify site the dashboard used to call. It's now the only documentation in the repo.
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
        heading: "Cheap isn't the same as right"
        lead: "Getting the words was the easy part. The work was treating the wiki like code."
      - type: "prose"
        markdown: |-
          Getting the words was the easy part. The work was making sure they stay true, because a model will write a confident page about a setting that was renamed two versions ago. To be fair, so did I, for years. So the wiki gets the same treatment as the code.
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "STYLE.md and the content plan"
            icon: "pen-line"
            text: "`STYLE.md` is short, and it's written for people and agents alike: talk to the reader as \"you\", British English, numbered steps that start with a verb, backoffice labels in bold exactly as they appear on screen, and every fact true for the current code. The content plan sits next to it and says which page owns which topic, so an agent changing how auto-publish works updates the auto-publish page rather than starting a new one."
          - title: "Automated link and fence checks"
            icon: "review"
            text: "`node Tools/Wiki/wiki.mjs check` fails on broken page links, missing anchors, missing images, links to source files that no longer exist, pages left out of the sidebar, and code fences without a language. CI runs it on every pull request, and the docs site build has its own test that every internal link and image resolves."
          - title: "Keep the wiki true"
            icon: "file-code"
            text: "The rule that does the most work is that docs change in the same pull request as the code. The repo's `AGENTS.md` calls it \"Keep the wiki true\": if a change touches a behaviour, a setting, a UI label, an endpoint or an extension interface, the page that describes it is updated in the same change, and the pull request template has a box for it. Agents will happily update docs when asked; the rule just means they're always asked. They don't always get it right, though."
      - type: "code"
        lang: "bash"
        effect: "read-only"
        code: "node Tools/Wiki/wiki.mjs check"
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "What the checks missed"
        lead: "Automated checks catch broken links and missing fences, not a code sample that crashes at start-up."
      - type: "prose"
        markdown: |-
          None of that reads for meaning. The style guide says every C# sample must compile against the current API, and the first commit said they did, but nothing checks it. The [Cloudflare page](https://mulliman.github.io/xStatic-for-Umbraco/Deploying-to-Cloudflare.html) (for the [Cloudflare deployers](/articles/xstatic-cloudflare-deployers/)) had a setup sample that called `.Automatic()` and then `AddCloudflareDeployers()`. It looked right, but it registers the same deployers twice, and the site fails at start-up. A cross-model audit of the recent xStatic work caught it, along with five pages that still told you to register actions by hand, which xStatic no longer needs. The fixes went into the same pull request as the code fixes from that audit.

          As for my part, I should probably go and scan through it now.

          ### The GitHub wiki was switched off

          The other failure was simpler. The first version was set up to publish to the repo's GitHub wiki, which turned out to be switched off. The publish job failed on every push, and every wiki link, including the one in the backoffice, the NuGet project links and the Umbraco Marketplace listing, was a 404. The Pages site uses the same page names, so pointing the links there fixed all of it at once.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "A box in the pull request template"
        lead: "The cheapest win for a package maintainer is making sure agents are always asked."
      - type: "prose"
        markdown: |-
          For a package maintainer, the cheapest win is the rule that does the most work: a docs box in the pull request template and a line in `AGENTS.md`. Just don't let the agent be the only thing reading the result. The [xStatic docs](https://mulliman.github.io/xStatic-for-Umbraco/) are live, and the style guide, content plan and checker are in [`Tools/Wiki`](https://github.com/Mulliman/xStatic-for-Umbraco/tree/master/Tools/Wiki) to copy.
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

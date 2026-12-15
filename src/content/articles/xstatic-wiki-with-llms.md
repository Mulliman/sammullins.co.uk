---
title: "Docs are cheap now: the xStatic wiki with LLMs"
description: "Fixing the weakest part of xStatic, not the code, but the docs: a 48-page wiki built from the codebase, how I keep it current, and where I'm taking it next."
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
    subheading: "Fixing the weakest part of xStatic, not the code, but the docs: a 48-page wiki built from the codebase, how I keep it current, and where I'm taking it next."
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
          The weakest part of [xStatic](/software/xstatic-for-umbraco/), my static site generator for [Umbraco](https://umbraco.com/), was never the code. It was the docs. For years there was inaccurate advice scattered across 17 old pages on my website and a handful of short files in the repo, still telling you to register xStatic in `Startup.cs` long after Umbraco 14 dropped it. This is because docs are boring to write and take intentional effort to audit.
      - type: "prose"
        markdown: |-
          With LLMs, that excuse is gone. In November I had Claude Opus 5.5 build a 48-page wiki straight from the codebase and a content plan covering what already existed. It took barely any of my own time, and one set of Markdown files now builds both an HTML docs site on GitHub Pages and an offline copy inside the Umbraco backoffice, replacing the old external Netlify dashboard.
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
          Docs rot the moment code moves on, and an agent will just as happily leave an old setting in place unless updates are wired into the workflow. Maybe agents and developers aren't so different after all! To avoid this going forward the wiki gets some maintenance rules which are simple by default and can be expanded and formalised if I find that they are not getting honoured.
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
        heading: "What the checks can't read"
        lead: "Every check passed. The Cloudflare sample still crashed at start-up."
      - type: "prose"
        markdown: |-
          None of those checks read for meaning. The style guide says every C# sample must compile against the current API, yet the wiki has 60 C# blocks across 21 pages and none of them are run today.

          On the [Cloudflare page](https://mulliman.github.io/xStatic-for-Umbraco/Deploying-to-Cloudflare.html) (for the [Cloudflare deployers](/articles/xstatic-cloudflare-deployers/)), the setup sample compiled fine, then crashed at start-up because calling `.Automatic()` followed by `AddCloudflareDeployers()` registered the same deployers twice. A cross-model audit caught it, along with five pages still telling you to register actions by hand.
      - type: "split"
        ratio: "1:1"
        compare: true
        columns:
          - - type: "code"
              lang: "csharp"
              filename: "Original sample (crashed at start-up)"
              code: |-
                var xStatic = builder.Services.AddXStatic()
                    .Automatic();
                xStatic.DeployServiceBuilder.AddCloudflareDeployers();
                xStatic.Build();

                builder.Services.AddCloudflareActions();
          - - type: "code"
              lang: "csharp"
              filename: "Fixed sample (still a fragment)"
              code: |-
                var xStatic = builder.Services.AddXStatic();
                xStatic.DeployServiceBuilder.AddCloudflareDeployers();
                // ...register the rest, then call xStatic.Build();

                builder.Services.AddCloudflareActions(); // optional
      - type: "prose"
        markdown: |-
          Even the fixed version is still an incomplete fragment with a prose warning underneath it, so nothing stops the next change from breaking it again.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Taking docs as code further"
        lead: "Rules ask the agent to update the docs. The next step is docs that can fail the build."
      - type: "prose"
        markdown: |-
          xStatic runs only the link, fence, and PR rules above today. To push quality further and treat the wiki properly as code, there are three things I'm looking into next.
      - type: "indexList"
        variant: "numbered"
        width: "narrow"
        size: "small"
        items:
          - title: "Run the samples, don't just compile them"
            text: "Compiling alone wouldn't have caught the Cloudflare bug, because the failure happened when Umbraco wired up dependency injection. As far as I can tell, moving setup samples into `XStatic.IntegrationTests` (the in-process Umbraco tests from [Day 10](/articles/layered-testing-for-an-umbraco-package/)) and pulling them into the wiki with Simon Cropp's [MarkdownSnippets](https://github.com/SimonCropp/MarkdownSnippets) would let the page show a short excerpt while CI actually runs the code."
          - title: "Lint the prose"
            text: "Joseph Kato's [Vale](https://vale.sh/) turns the word-level parts of `STYLE.md` (British spellings and banned filler words) into a deterministic CI check, catching style slips before a pull request even opens."
          - title: "Make the cross-check automatic"
            text: "What actually caught the Cloudflare crash was a second model reading for meaning. Running that kind of check automatically on every PR that touches `Wiki/` or the public builder API, for example with Anthropic's [Claude Code GitHub Action](https://github.com/anthropics/claude-code-action), applies the same cross-checking approach from [Day 8](/articles/delegate-and-cross-check-skills/) to the docs."
      - type: "prose"
        markdown: |-
          Improving the docs is easy enough now that it's worth doing on most projects, even private ones that aren't open source. Up-to-date docs aren't just for outside users; they give you, your teammates, and your coding agents a quick way to see how a codebase works and how the pieces fit together, instead of rediscovering it from scratch six months later.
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

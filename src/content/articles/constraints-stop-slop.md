---
title: "Five constraints that stop my site becoming slop"
description: "AI defaults to generic copy and generic websites. Thoughtful guardrails turn it into a way to build and write something good."
date: "2026-12-01"
cover:
  src: "../../assets/media/constraints-stop-slop/cover.avif"
  alt: "AIdvent 2026, Day 1: Five constraints that stop my site becoming slop. Sam Mullins logo on a dark evergreen background."
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
advent:
  calendar: "aidvent-2026"
  day: 1
# Laid out with the sam-article-style skill. Sam's lifecycle (29 November 2026): build, draft, design,
# verify, publish (Sam: publish fits the title better than read); the premise (from the Gemini 4 Neon review): each stage has the constraint that keeps agents
# from producing slop.
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Five constraints that stop my site becoming slop"
    subheading: "AI defaults to generic copy and generic websites. Thoughtful guardrails turn it into a way to build and write something good."
    logo:
      src: "../../assets/media/constraints-stop-slop/header-emblem.avif"
      alt: ""
      decorative: true
    image:
      src: "../../assets/media/constraints-stop-slop/header-backdrop.avif"
      alt: ""
      decorative: true
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          Despite putting a large amount of engineering time into the platform my old site was built on ([xStatic](/software/xstatic-for-umbraco/)), I never found the time to get round to writing the articles. It was just too arduous to use my PC only, write the content by hand, and build each Umbraco page component by component. I didn't even consider upgrading through 10 Umbraco versions!

          So when I rebuilt this site, I took an agent-first approach, where everything is streamlined for quick copywriting from many devices. I moved to Markdown files on [Astro](https://astro.build/), which I can split across my computer and my laptop, and reach from my phone through my agent development environments. But leaving all of the decisions to the agent would only give me an inconsistent yet generic project that reads like it was written by a robot, not by me. What keeps that out is a constraint at each stage, from the first build to the moment a page goes live.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        number: 1
        heading: "Build: a spec and tests before any code"
        lead: "Without them, an agent copies what's in front of it, mistakes and all."
      - type: "prose"
        markdown: |-
          Earlier this year I asked an earlier Gemini 3 model for a 1:1 port of the old UIkit styles, component by component, so the agent kept the old site's structure when really it needed building from the ground up. It was not successful: about a tenth of the content made it across, and the build produced five pages. A port has no spec beyond "make it like this", and that's exactly the brief that turns into slop, especially on older models. The second attempt, with [Claude Opus 5.5](https://www.anthropic.com/claude) and a spec-first process, brought the majority of the site across in pretty much one shot.

          ### What the spec looked like

          Before any code was written, I directed the model to grill me about my goals for the site, one question at a time. The answers became [a decisions record](https://github.com/Mulliman/sammullins.co.uk/blob/main/_docs/decisions.md), and from that it built a task graph as files in the repo: [one ticket per file](https://github.com/Mulliman/sammullins.co.uk/tree/main/_tasks), each listing the tickets it depends on, so everything was done in the order it needed to be. All of it went in the repo's first commit, before the scaffold. The agents worked ticket by ticket from there, picking up only those whose dependencies were done.

          ### Spec then check

          A spec only helps while the agents follow it, so the rules that mattered became deterministic checks that models can't argue with. `pnpm verify` runs the local checks on my machine, in the same order as CI, and I don't push until it passes.
      - type: "indexList"
        variant: "columns"
        width: "narrow"
        size: "small"
        items:
          - title: "Types"
            icon: "braces"
            text: "TypeScript on its strictest settings, and a [Zod](https://zod.dev/) schema for every page."
          - title: "Tests"
            icon: "test"
            text: "Unit tests fail on a hard-coded colour, a fixed pixel gap, or docs and agent skills that no longer match the code."
          - title: "Lint"
            icon: "review"
            text: "[ESLint](https://eslint.org/), with the Astro and jsx-a11y plugins, catches bugs and obvious accessibility mistakes, and [Prettier](https://prettier.io/) formats every file the same way."
          - title: "Security"
            icon: "secure"
            text: "pnpm won't install a package version [less than a week old](https://pnpm.io/settings#minimumreleaseage), `pnpm audit` blocks known high-severity holes, and [CodeQL](https://codeql.github.com/) scans every pull request for insecure code."
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        number: 2
        heading: "Draft: a voice guide before any prose"
        lead: "Without one, it just won't sound like me."
      - type: "prose"
        markdown: |-
          ### Rules from what I'd actually written

          If I'm putting my name to an article I want the words to still sound like me. So I took my old articles and distilled them into a voice guide. A writing skill points every drafting agent at that guide before it touches a piece, and some of the rules read like this:
      # Quoted from _docs/voice.md (the guide's own words).
      - type: "code"
        lang: "markdown"
        filename: "_docs/voice.md"
        excerpt: true
        source: "https://github.com/Mulliman/sammullins.co.uk/blob/main/_docs/voice.md?plain=1"
        code: |-
          - British English: favourite, honour, customisation, licence (noun). Prefer -ise spellings. Keep "program" for software, as Sam does.
          - No hype. Never use "revolutionary", "game-changing", "seamless", "delve", "leverage", "unlock", "supercharge", "cutting-edge", "robust" or "empower".
          - No em dashes (—) or en dashes as punctuation. Use full stops, commas, semicolons or brackets.
          - Keep Sam's own phrases from his answers, and scope every claim to what's backed (the narrower true word over the wider one).

          ### How he introduces topics

          - Definition first, then the context. "Hugin is a cross platform, open source photo stitcher" (`articles/5-cool-things-i-used-to-build-panocapture-and-postcapture.md`).
          - Personal origin story, often a problem he hit. "Before I built xStatic I'd never even heard of Netlify" (`articles/5-cool-things-i-used-to-build-xstatic.md`, 11 words). "...this gave Soraya the idea... and then I decided to turn it in to a website" (`software/is-baby-in-a-book.md`).

          ### Recurring structures

          - **Numbered series.** "5 cool things I used to build..." with numbered H2s ("## 1\. SignalR", "## 2\. Cosmos DB"). Three parts were published in April 2021 with a shared "Other articles in the series" muted card grid at the end. Each item gets a short paragraph and a tool name.
      - type: "prose"
        markdown: |-
          ### Ideas come from me, and the guide improves over time

          I dictate the idea, structure, and narrative of the article, and the model asks questions until it knows what the piece is about. It drafts with [the guide](https://github.com/Mulliman/sammullins.co.uk/blob/main/_docs/voice.md) loaded, Claude Opus and Gemini review the drafts overnight, and a fact-check lists every claim and what backs it. If it doesn't know a version or a date, it leaves a gap and asks me.

          It still doesn't come out sounding completely like me on the first pass. This is the first article written this way, and I went through it line by line changing phrases that didn't feel right. Those edits get fed back into the writing skill and the guide, so each draft starts closer to my voice than the last.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        number: 3
        heading: "Design: blocks before layout"
        lead: "Without them, every page an agent writes comes out looking a bit different."
      - type: "prose"
        markdown: |-
          If you just let the agents build the HTML however they want, each page could look very different. So every page here is a list of blocks, and each of the 24 block types has a Zod schema very similar to how I'd create sites in Umbraco and Sitecore. The build fails if anyone, human or agent, writes a page the site can't render. This section starts like this in the article's file:
      - type: "code"
        lang: "yaml"
        filename: "constraints-stop-slop.md"
        excerpt: true
        source: "https://github.com/Mulliman/sammullins.co.uk/blob/main/src/content/articles/constraints-stop-slop.md?plain=1"
        code: |-
          - type: "section"
            surface: "muted"
            blocks:
              - type: "intro"
                number: 3
                heading: "Design: blocks before layout"
              - type: "prose"
                markdown: "If you just let the agents build the HTML…"
      - type: "prose"
        markdown: |-
          ### The trade-off

          Articles are quick to lay out and still look like one site, even when adding something different like [the calendar](/aidvent/). The cost is giving up one-off layouts: an agent can only use the blocks that exist, so anything new is a code and schema change first. That friction is useful, though. It makes me consider whether a new pattern should be reusable, and encourages building it well from the start instead of hacking HTML into a single page. It also means site helpers have to keep up: when I started laying articles out in `section` blocks like this one, the reading-time calculator broke until the code caught up.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        number: 4
        heading: "Verify: the pages, not just the code"
        lead: "Without it, an agent can quietly make the site worse and still say it's done."
      - type: "indexList"
        variant: "columns"
        width: "narrow"
        size: "small"
        items:
          - title: "Accessibility"
            icon: "users"
            text: "[axe](https://github.com/dequelabs/axe-core) checks every page against WCAG 2.2 AA."
          - title: "Speed"
            icon: "fast"
            text: "[Lighthouse](https://developer.chrome.com/docs/lighthouse/overview) scores five representative pages: at least 95 for performance, 100 for accessibility, and the main content painted within 2 seconds."
          - title: "Valid pages"
            icon: "network"
            text: "Every page is checked for valid HTML with [html-validate](https://html-validate.org/), and every internal link has to resolve."
          - title: "URLs"
            icon: "share"
            text: "The build fails on a broken or chained redirect, and a test checks that every URL from the old site still resolves."
      - type: "prose"
        markdown: |-
          ### Cheap to add, so add them all

          The code can pass every test and the pages can still be worse, so these run on the built site, the same files that go live. With agents doing the work it's so quick I don't have to choose between creating a GitHub action or going to the pub quiz. The accessibility and old-URL tests went in on the first day and Lighthouse on the second, each one a ticket an agent picked up. The repo is [public](https://github.com/Mulliman/sammullins.co.uk), so all of it is there to read.

          ### What it caught on the first run

          The first time Lighthouse ran, the original home page failed. It scored 89 to 94 for performance against a budget of 95, because the hero photo and its blurred backdrop were being decoded on the main thread just as the page first painted. Nothing looked wrong, and every test passed. The agent switched the images to decode in the background and shrank the backdrop to a 160px file, since it's blurred anyway, and the home page then scored 97 to 99.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        number: 5
        heading: "Publish: I approve what matters"
        lead: "Without it, AI prose goes live unreviewed, or an agent loosens its own rules."
      - type: "prose"
        markdown: |-
          ### Not everything needs me

          I originally planned to approve every change myself. Then I watched [a talk by poteto](https://www.youtube.com/watch?v=O_zcc6Xl12g), and its point stuck: if your verification is good enough, you don't need a human in the loop. The checks in the first four sections are that verification. So [a script](https://github.com/Mulliman/sammullins.co.uk/blob/main/scripts/merge-policy.mjs) sorts every pull request into one of three tiers:
      - type: "indexList"
        variant: "columns"
        width: "narrow"
        size: "small"
        items:
          - title: "Bookkeeping"
            icon: "bot"
            text: "Non-major updates from [Renovate](https://docs.renovatebot.com/), plus tickets and docs, auto-merge unattended once their checks pass."
          - title: "Code"
            icon: "code"
            text: "Components, styles, scripts, and tests can be merged by the agent that opened the PR once every required check is green."
          - title: "Me"
            icon: "review"
            text: "Content, redirects, hosting and headers, CI, major or manual dependency changes, and the rules the agents follow wait for my `sam-approved` label."
      - type: "prose"
        markdown: |-
          A change that mixes tiers goes to the highest one, and the script runs from the main branch, so a pull request can't loosen the rules that judge it. Until I add the label after the latest push, the merge check stays red, and the agents aren't allowed to add it for me. This article waited like every other.
  # Sam (30 November 2026): the close is a line of text and two buttons, like the end of the home page.
  - type: "intro"
    surface: "default"
    lead: "The whole site is public: the code, the decisions record, the tickets, and the skills the agents use."
    cta:
      label: "See the code on GitHub"
      href: "https://github.com/Mulliman/sammullins.co.uk"
    secondaryCta:
      label: "Read the decisions record"
      href: "https://github.com/Mulliman/sammullins.co.uk/blob/main/_docs/decisions.md"
---

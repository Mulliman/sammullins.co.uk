---
title: "Prosodic: from plugins to a Rust engine"
description: "How a poetry scansion tool moved from editor plugins to its own desktop app, and why the Rust port's first parity number was wrong."
date: "2026-12-15"
cover:
  src: "../../assets/media/prosodic-plugins-to-rust/cover.avif"
  alt: "AIdvent 2026, Day 15. Prosodic: from plugins to a Rust engine, under the line 'Twas the night before Christmas marked up for scansion, with night and Christ stressed."
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
advent:
  calendar: "aidvent-2026"
  day: 15
# Words from sammullins-content/articles/prosodic-plugins-to-rust/draft.md, copied verbatim. Layout only.
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Prosodic: from plugins to a Rust engine"
    subheading: "How a poetry scansion tool moved from editor plugins to its own desktop app, and why the Rust port's first parity number was wrong."
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          [Prosodic](https://github.com/quadrismegistus/prosodic) is a Python library, led by Ryan Heuser, that reads a line of English verse and works out its metre: which syllables are stressed, what feet the line is made of, and where it breaks the pattern. I use it to check the scansion of children's poems, and for the first few months I used it the way you'd expect, through plugins in editors I already had.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Two plugins and a container"
        lead: "Every writing session depended on a container being up."
      - type: "prose"
        markdown: |-
          Prosodic 2, the version I was running, couldn't run natively on Windows (it depended on Unix process forking), so in September 2025 I put it in a Docker container behind a small API. In October I wrote an Obsidian plugin that sent each `POEM` code block to that API and drew badges for metre and line quality. In January I wrote a VS Code extension that did the same thing in a second editor.

          They worked, but every writing session depended on a container being up, and I had two front ends to keep in step with one API. The bigger limit was where they lived. A plugin gets the parts of the editor its host lets it touch, which here meant decorations inside a code block. I wanted somewhere to generate verses, compare drafts and leave notes on individual lines, and neither editor was built for that.
      - type: "indexList"
        variant: "numbered"
        width: "narrow"
        size: "small"
        items:
          - title: "Prosodic in a Docker container"
            meta: ["Sep 2025"]
            text: "A small Python API, because Prosodic 2 needed Linux."
          - title: "Obsidian plugin"
            meta: ["Oct 2025"]
            text: "Badges for metre and line quality on each POEM code block."
          - title: "VS Code extension"
            meta: ["Jan 2026"]
            text: "The same thing in a second editor."
          - title: "Poetry Studio"
            meta: ["Feb 2026"]
            text: "An Electron app, scaffolded by Jules."
          - title: "The Rust engine"
            meta: ["Jun 2026"]
            text: "A port of Prosodic's parser, built into the app."
          - title: "Enhanced mode"
            meta: ["Oct 2026"]
            text: "Scores each line against the poem's own metre."
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "An app of my own"
        lead: "A plugin's main advantage is that someone else has already built the editor."
      - type: "prose"
        markdown: |-
          So in February I asked [Jules](https://jules.google), Google's coding agent, to scaffold a desktop app instead. Poetry Studio is an Electron app that knows what a verse is. The first commit landed on 19 February, and by the next day it was generating verses and taking notes on lines. A plugin's main advantage is that someone else has already built the editor. Once an agent can get that far by the next day, that advantage is a lot smaller.

          The app still called the Python service, though, and inherited its problems. By June a file of drafts was slow to analyse, and the service gradually ate memory until it took WSL down with it. Caching and batching took the worst of that away, but Prosodic 2's parser was pure Python, and it still needed Linux.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Porting the engine"
        lead: "A port has to agree with the original line by line, not just run quickly."
      - type: "prose"
        markdown: |-
          The implementation plan for the port called a full Rust rewrite of the parser "a multi-week research task". Prosodic scores every possible reading of a line against a set of violable constraints (Optimality Theory, for the linguists), so a port has to agree with it line by line, not just run quickly.

          Jules produced a prototype on 21 June. It was a start, but its README described a memory-mapped dictionary the code didn't have, and it didn't parse metre at all. The next day, working with Claude Sonnet 4.6, I swapped Prosodic out of the service for the Rust engine, and the commit claimed 15 to 60 times the speed and 40 out of 40 on syllable counts.

          ### The parity number was wrong

          The parity number was wrong, and not in an obvious way. The test corpus was generated by calling the API, and after the cutover the API answered with Rust, so the test was comparing Rust with itself. I caught it the same evening, reading back over the work. Once the corpus was regenerated from Prosodic, syllable counts held up at 95%, but stress counts agreed only 30% of the time, and the engine matched Prosodic on 53% of measurements overall.
      - type: "figures"
        variant: "ladder"
        width: "narrow"
        items:
          - title: "Claimed on 22 June"
            value: "40/40"
            text: "Syllable counts, with Rust checked against itself."
          - title: "Measured against Prosodic"
            value: "53"
            suffix: "%"
            text: "Agreement over every measurement, once the corpus came from Prosodic."
          - title: "Full constraint parser, 24 June"
            value: "96.2"
            suffix: "%"
            text: "Agreement over the same 40-line corpus."
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Measured properly"
        lead: "Both engines, the same lines, every cache in the service switched off."
      - type: "prose"
        markdown: |-
          By 24 June the full constraint parser was in, and it agreed with Prosodic on 96.2% of the measurements over a 40-line corpus, with every gated measure at 95% or above. It still does. When I re-ran the benchmark for this piece, I found it had been leaving Prosodic's line cache on, so I fixed that first. Through the live API, with the service's caches off, Rust now takes a median of 3.5 ms a line against Prosodic's 56 ms, about 16 times faster. On lines Prosodic had never seen, it took nearer 130 ms. That's both engines on the same lines, which the 15 to 60 times wasn't.
      - type: "figures"
        width: "narrow"
        items:
          - title: "Rust"
            value: "3.5"
            suffix: " ms"
            text: "Median per line, over the live API."
          - title: "Prosodic"
            value: "56"
            suffix: " ms"
            text: "Median per line, same lines, same API."
          - title: "Faster"
            value: "16"
            suffix: "×"
            text: "With every service cache off."
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "What actually changed"
        lead: "No Docker and no Python to scan a poem."
      - type: "prose"
        markdown: |-
          The engine is now a native binary with its dictionary file beside it. Poetry Studio builds both into the app and talks to the binary over standard input and output, so a fresh install needs no Docker and no Python to scan a poem.
      - type: "diagram"
        width: "content"
        alt: "Before: the Obsidian plugin and the VS Code extension both call an HTTP API in a Docker container, which runs Prosodic in Python. After: Poetry Studio runs the rust-prosodic binary, with its dictionary beside it, over standard input and output."
        caption: "Before: two plugins and a container. After: one app and a binary."
        code: |-
          flowchart TB
            subgraph Before
              O[Obsidian plugin] --> A[HTTP API in Docker]
              V[VS Code extension] --> A
              A --> P[Prosodic, Python]
            end
            subgraph After
              S[Poetry Studio] -- stdin and stdout --> R[rust-prosodic binary]
              R --- D[Dictionary file]
            end
      - type: "prose"
        markdown: |-
          ### Rules I could change

          The Rust engine is a port of Prosodic's rules, so the hard thinking was done there, but owning it meant I could change those rules. Prosodic was built for iambic pentameter and charges a penalty for two weak syllables in one position, so anapestic verse, which is made of them, almost never scans cleanly; "'Twas the night before Christmas" gets labelled trochaic. In October I added an enhanced mode that works out the poem's metre first and scores each line against it. On an eight-line excerpt of Byron's *The Destruction of Sennacherib*, clean lines went from one to four. That's the kind of change I'd never have made to someone else's library.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Parity before speed"
      - type: "prose"
        markdown: |-
          When porting an engine with an agent, build the parity test from the original before believing any speed-up; mine compared Rust with itself until I checked it. And when a plugin spends more effort working around its host than doing its job, it's worth asking an agent to scaffold the app and seeing how far it gets in a day.
  - type: "cards"
    surface: "muted"
    variant: "text"
    columns: 2
    heading: "More rebuilt with agents"
    items:
      - title: "Curing The Imposter syndrome"
        text: "How my 2020 party game went from offline and stuck on upgrades to healthier than ever, by rebuilding it from scratch with AI."
        href: "/articles/curing-the-imposter-syndrome/"
        cta: "Read the article"
      - title: "We all dev on a multi-sub machine"
        text: "Multi-model delegation, and cross-checking one provider's work with another."
        href: "/articles/delegate-and-cross-check-skills/"
        cta: "Read the article"
  - type: "intro"
    surface: "default"
    lead: "The engine is a port of Ryan Heuser's work, and the original is open source."
    cta:
      label: "Prosodic on GitHub"
      href: "https://github.com/quadrismegistus/prosodic"
---

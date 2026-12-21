---
title: "Camera not cursor: inputting unstructured data using cheap vision models"
description: "A phone scanner for Is Baby in a Book that reads covers, barcodes, and page spreads, and what you could copy for your projects."
date: "2026-12-21"
cover:
  src: "../../assets/media/scanning-books-from-a-photo/cover.avif"
  alt: "AIdvent 2026 Day 21. Shelf scanner. Reading books off a shelf with a cheap vision model. Colourful illustrated book spines inside glowing teal camera viewfinder brackets, with a scan beam and a green pill reading $0.00018 per cover."
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
advent:
  calendar: "aidvent-2026"
  day: 21
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Camera not cursor: inputting unstructured data using cheap vision models"
    subheading: "A phone scanner for Is Baby in a Book that reads covers, barcodes, and page spreads, and what you could copy for your projects."
    logo:
      src: "../../assets/media/scanning-books-from-a-photo/header-emblem.avif"
      alt: ""
      decorative: true
    image:
      src: "../../assets/media/scanning-books-from-a-photo/header-backdrop.avif"
      alt: ""
      decorative: true
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        align: "center"
        markdown: |-
          [Is Baby in a Book?](https://isbabyinabook.co.uk) is hand-curated, and a lot of the books are found when browsing in shops. That's exactly where my tools were weakest.
      - type: "prose"
        align: "center"
        markdown: |-
          At a desk, I have a Chrome extension and a new web app so my wife and I no longer need to edit entries directly in [Supabase](https://supabase.com) (the hosted Postgres database behind the site). Neither helps when you're stood in a shop with a pile of picture books in one hand and a phone in your pocket.
      - type: "prose"
        align: "center"
        markdown: |-
          So I spent a few days adding a scanner on top of the existing catalogue. Scan a book, see it isn't in the catalogue, add it, scan the barcode for the ISBN and details, then photograph two pages to pick up the character names.
      - type: "embed"
        provider: "youtube"
        id: "N5IpojviCK0"
        title: "Camera not cursor: the phone scanner loop"
        aspect: "9:16"
        poster:
          src: "../../assets/media/scanning-books-from-a-photo/header-backdrop.avif"
          alt: ""
          decorative: true
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Three things that can now be done in the shop"
        lead: "Each one now starts with the phone camera and ends with a human check."
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "Titles off a pile of books"
            icon: "layers"
            text: "Photograph covers or spines and the scanner lists every book it can read, flagging which ones are already in the catalogue."
          - title: "The ISBN from the barcode"
            icon: "target"
            text: "A live camera reader fills the ISBN field, using the browser's `BarcodeDetector` or, where that's missing, [ZXing](https://github.com/zxing-js/library), an open source JavaScript barcode library."
          - title: "Character names from a page"
            icon: "pen-line"
            text: "Photograph a spread or the back-cover blurb and it suggests names, each with the printed words around it as evidence."
      - type: "prose"
        markdown: |-
          The idea isn't new to me. Years ago I tried to create a charity-shop app that would read a shelf of books or CDs and nudge me if anything matched my wishlist. I built it on OCR, got as far as partial text matches, and shelved it. What changed is that a vision model can now read a messy, angled photo of covers in about a second (and, at higher resolution, spines in a few seconds) for a fraction of a cent. That was enough to revive it for [Is Baby in a Book?](/software/is-baby-in-a-book/) first.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Measure before you build the camera"
        lead: "I tested the reading on real photos before writing any interface."
      - type: "prose"
        markdown: |-
          I took 24 real photos: 17 book photos (13 of covers and 4 of spines or stacks), with labels drafted by an agent and checked by me, plus 7 page spreads held back for the names feature. I ran each book photo three times at two sizes (1024 px and 1568 px) through two models: DeepSeek V4.1 Flash via [OpenRouter](https://openrouter.ai/) (one API in front of many model providers) and Google's Gemini 3.5 Flash-Lite. Over 200 calls cost about $0.06.
      - type: "figures"
        width: "narrow"
        items:
          - value: "100%"
            title: "Clear covers found"
            text: "DeepSeek V4.1 Flash at 1024 px, with no high-confidence invented titles"
          - value: "1.2 s"
            title: "Median read"
            text: "Model call only on covers, from my PC on home broadband (p90 1.6 s)"
          - value: "$0.00018"
            title: "Per cover photo"
            text: "Roughly 5,500 scans for a dollar"
      - type: "prose"
        markdown: |-
          Gemini was nearly as accurate on covers (98% clear found at 1024 px, roughly $0.001 a photo), but had a slower tail (p90 of 5 seconds at 1024 px), and three of its calls across the full evaluation still failed with 503 "high demand" errors after retries. DeepSeek had none, so it became the default.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Where it broke: spines and authors"
        lead: "Small images invented titles, and a wrong author hid books I already had."
      - type: "prose"
        markdown: |-
          A small number of spine photos (4 in this run) is an indicative sample, not a benchmark, but the failure was clear. At 1024 px, DeepSeek found only 61% of clear spines and produced high-confidence invented titles at a rate of 5 per 20 calls (3 across those 12 runs). Counting low- and medium-confidence fragments too, 11 reads were confidently matched to the wrong catalogue book. At 1568 px, both models found 82% to 91% of clear spines with no high-confidence invented titles.

          Authors failed more quietly. On a row of spines, the model sometimes borrowed a neighbour's author or filled one in from memory (one run gave "Rosie's Glasses" to Malorie Blackman). My catalogue matcher was tuned for spotting duplicates, so a right title with a wrong author only came back as `possible`, and real hits got buried.

          The fix was one rule in the scanner: if exactly one catalogue book shares the normalised title (ignoring case, punctuation, accents, and a leading "The"), report it as "Probably ..." and never let the author demote it. If two or more books share that title, list them as alternatives.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "A small pipeline you could copy"
        lead: "A browser camera, one thin server function, and a strict match against my own data."
      - type: "prose"
        markdown: |-
          The phone resizes the photo before upload: 1024 px in Fast mode (the default) or 1568 px in Detailed mode (~$0.00024 a photo) for harder shelves and pages. It goes to a [Supabase Edge Function](https://supabase.com/docs/guides/functions), which runs TypeScript on [Deno](https://deno.com) (a JavaScript and TypeScript runtime). If DeepSeek errors or times out, it tries Gemini once on a billing-enabled Google project (so Google doesn't keep prompts to improve its products).
      - type: "diagram"
        width: "content"
        alt: "Pipeline diagram: the phone camera photo is resized to 1024 or 1568 px, sent to the scan edge function, read by DeepSeek V4.1 Flash via OpenRouter with a single Gemini 3.5 Flash-Lite fallback on error or timeout, matched against the Postgres catalogue with the title rule, and shown to the editor, who decides whether to add it."
        caption: "From camera to suggested match. The editor still makes the call."
        code: |-
          flowchart LR
            P["Phone camera"] --> R["Resize (1024 or 1568 px)"]
            R --> E["scan edge function"]
            E --> M["DeepSeek V4.1 Flash (OpenRouter)"]
            M -. "error or timeout" .-> G["Gemini 3.5 Flash-Lite"]
            M --> D["Postgres match (title rule)"]
            G --> D
            D --> U["Editor checks and taps Add"]
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "The photo is data, not instructions"
            icon: "review"
            text: "The prompt says to report only visible text, never complete a half-visible title from memory, and return JSON with a position, title, author, raw text, and confidence for each book."
          - title: "Nothing about baby books in the prompt"
            icon: "code"
            text: "`extract.ts` is plain TypeScript using `fetch`, shared by the edge function and the local eval script, so the same file could power a different app unchanged."
          - title: "A human taps Add"
            icon: "users"
            text: "Only signed-in editors can scan, the API keys stay server-side, and nothing reaches the catalogue until someone taps Add."
          - title: "Photos are never kept"
            icon: "secure"
            text: "Only the extracted reads, matches, timings, and cost estimates are saved. OpenRouter requests send `data_collection: deny`, which excludes providers that store or train on inputs."
          - title: "A cap for bugs, not for people"
            icon: "server"
            text: "A daily limit of 300 scans per UTC day (failed ones included, still well under $1 a day) plus a credit limit on the OpenRouter key. All my local testing with DeepSeek Flash on OpenRouter came to about $0.10."
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Where else could a camera replace a form?"
        lead: "If someone inputs data while near the physical thing they're describing, that form could probably be a photo."
      - type: "prose"
        markdown: |-
          I kept the extractor generic on purpose. After a couple of weeks of real use in shops, and once I've photographed more spines to pick a proper Detailed model, I'll decide whether to spin it out into the charity-shop app I gave up on: public sign-up, personal wishlists, favourite authors, and walking out with the book I wanted instead of one I already own.

          The parts are ordinary now. On top of an existing catalogue, I got a working version up in a few days, without a native app or a custom model. Did you have any ideas in the past that couldn't be implemented at the time? Well, now is the time to pick them back up again.
  - type: "cards"
    heading: "Related reading"
    variant: "full"
    columns: 2
    surface: "default"
    items:
      - title: "Is Baby in a Book?"
        text: "The story behind the site, the move to a Next.js static build, and the Amazon Chrome extension."
        href: "/software/is-baby-in-a-book/"
        image:
          src: "../../assets/media/ycspud32/biab-sam-site.avif"
          alt: ""
          decorative: true
      - title: "Building a trivia game without spoiling it for myself"
        text: "Another build where small scripts and evals came before trusting model output."
        href: "/articles/trivia-game-without-spoilers/"
        image:
          src: "../../assets/media/trivia-game-without-spoilers/cover.avif"
          alt: ""
          decorative: true
  - type: "intro"
    surface: "muted"
    lead: "Search the hand-curated catalogue, or watch the scanner in action."
    cta:
      label: "Search Is Baby in a Book?"
      href: "https://isbabyinabook.co.uk"
    secondaryCta:
      label: "Watch the demo"
      href: "https://youtube.com/shorts/N5IpojviCK0"
---

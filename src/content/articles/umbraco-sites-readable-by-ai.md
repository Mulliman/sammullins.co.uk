---
title: "Five things that actually make a site readable by AI"
description: "Most of making a site readable by AI is ordinary web work. The five things that matter, checked against my own apps and xStatic for Umbraco."
date: "2026-12-18"
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026", "umbraco", "xstatic"]
advent:
  calendar: "aidvent-2026"
  day: 18
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Five things that actually make a site readable by AI"
    subheading: "Most of making a site readable by AI is ordinary web work. The five things that matter, checked against my own apps and xStatic for Umbraco."
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          In November I added a set of AI outputs to [xStatic](/software/xstatic-for-umbraco/), my package that turns an Umbraco site into static files. Building them made one thing obvious: most of what makes a site readable to AI crawlers, AI search and agents is ordinary web work, not new AI files. Here are the five things that matter, in the order I'd do them, with what xStatic handles and what it leaves to you.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        number: 1
        heading: "Put the words in the HTML"
        lead: "Most AI crawlers don't run JavaScript, so a page built in the browser looks empty to them."
      - type: "prose"
        markdown: |-
          When Vercel and MERJ tracked AI crawler traffic at the end of 2024, [none of the major AI crawlers ran JavaScript](https://vercel.com/blog/the-rise-of-the-ai-crawler), GPTBot and ClaudeBot included. Gemini borrows Googlebot's rendering, but most AI readers get exactly what the server sent. I tried it on two of my own React apps from this year, [The Imposter](/articles/curing-the-imposter-syndrome/) and [Polyrizzems](/articles/polyrizzems-web-app-first/), and this is all a crawler gets from either of them:
      - type: "code"
        lang: "html"
        filename: "What a crawler gets from The Imposter and Polyrizzems"
        code: |-
          <body>
            <div id="root"></div>
          </body>
      - type: "prose"
        markdown: |-
          Fine for a party game, not for a page you'd like an AI to quote. xStatic gets this for free, because it renders each Umbraco page on the server and writes the finished HTML. A normal Razor site is fine too; it's headless front ends that need checking.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        number: 2
        heading: "Choose your bots by job"
        lead: "Training, AI search and fetches a person asks for are separate bots, so you can allow some and block others."
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "OpenAI"
            icon: "bot"
            text: |-
              **GPTBot** for training

              **OAI-SearchBot** for ChatGPT search

              **ChatGPT-User** for fetches a person asks for ([docs](https://developers.openai.com/api/docs/bots))
          - title: "Anthropic"
            icon: "bot"
            text: |-
              **ClaudeBot** for training

              **Claude-SearchBot** for Claude's search

              **Claude-User** for fetches a person asks for ([docs](https://support.claude.com/en/articles/8896518))
          - title: "Perplexity"
            icon: "bot"
            text: |-
              **PerplexityBot** for Perplexity's search

              **Perplexity-User** for fetches a person asks for ([docs](https://docs.perplexity.ai/docs/resources/perplexity-crawlers))
          - title: "Google"
            icon: "secure"
            text: |-
              **Google-Extended** for training and grounding in Google's AI products, but not AI Overviews or AI Mode ([docs](https://developers.google.com/search/docs/fundamentals/gen-ai-controls))
          - title: "Apple"
            icon: "secure"
            text: |-
              **Applebot-Extended** for training Apple's models, without affecting search ([docs](https://support.apple.com/en-us/119829))
      - type: "prose"
        markdown: |-
          So you can stay out of training and still turn up in AI search. Two catches: OpenAI and Perplexity say their user fetchers may ignore `robots.txt`, because a person asked for the page, and none of it is enforced. xStatic copies whatever `robots.txt` your Umbraco site serves, so the decision stays with you. If I add one more AI feature to xStatic, it'll be a starter `robots.txt` with these bots already named.
      - type: "callout"
        tone: "warning"
        title: "Check your CDN too"
        body: "Your CDN can turn a bot away before robots.txt is even read. Cloudflare said that from mid-September, new domains would block training and agent bots by default on pages that show ads, and that sites blocking training also block Googlebot, Bingbot and Applebot ([Cloudflare's announcement](https://blog.cloudflare.com/content-independence-day-ai-options/)). If you deploy with the [Cloudflare deployers](/articles/xstatic-cloudflare-deployers/), those settings live in the Cloudflare dashboard, not in xStatic."
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        number: 3
        heading: "Give agents a Markdown copy"
        lead: "Agents read clean Markdown with fewer tokens than HTML full of navigation and scripts."
      - type: "prose"
        markdown: |-
          [Cloudflare says](https://blog.cloudflare.com/markdown-for-agents/) Claude Code and OpenCode already ask for Markdown with an `Accept: text/markdown` header. It's the reverse of [day 4](/articles/dogfood-your-own-styles/): when agents report to me I want HTML, but when they read my pages I give them Markdown.

          xStatic writes an `index.md` next to every `index.html` at build time, with the navigation and scripts stripped out and a `<link rel="alternate" type="text/markdown">` in the page's head pointing to it. Listing pages were the awkward case: a page of `<article>` cards came out as only the first card, until the converter learned to narrow to `<article>` only when there's exactly one.

          The copy sits at its own URL, so an agent asking for the normal page still gets the HTML. That works, it just costs more tokens. Serving the Markdown on the same URL takes a few lines on most hosts: a small worker, an edge function, or an IIS or nginx rewrite rule that checks the `Accept` header. Add `Vary: Accept` so a cache doesn't hand the Markdown to a browser, and a canonical `Link` header on the `.md` file so search engines don't treat it as a second page.
      - type: "intro"
        lead: "This site builds the same Markdown copies. See what an agent gets from this page."
        cta:
          label: "Open the Agent view"
          href: "#agent-view"
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        number: 4
        heading: "Skip the tricks, do the basics"
        lead: "Almost nothing reads llms.txt, and AI search runs on ordinary SEO."
      - type: "prose"
        markdown: |-
          [llms.txt](https://llmstxt.org/) is a proposed Markdown index at the root of a site. xStatic generates one, and this site publishes one just in case, but Ahrefs looked at 137,000 sites, of which 28% had one, and found [97% of those files got no requests at all](https://ahrefs.com/blog/llmstxt-study/) in May. Google is blunter:
      - type: "quote"
        text: "You don't need to create new machine readable files, AI text files, markup, or Markdown to appear in Google Search."
        attribution: "Google Search Central"
        source: "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide"
      - type: "prose"
        markdown: |-
          What counts is titles, descriptions, one `h1`, alt text and working links, plus, Bing says, an accurate `lastmod` in your sitemap and [IndexNow](https://www.indexnow.org/) pings, which are [especially important for AI search](https://blogs.bing.com/webmaster/2025/7/Keeping-Content-Discoverable-with-Sitemaps-in-AI-Powered-Search/). xStatic doesn't write the sitemap or JSON-LD; those belong in your Umbraco templates. Its optional `xStatic.AI` package checks the rest over the built pages before a deploy, at no token cost. It warns rather than blocks, and most of what it finds is ordinary SEO hygiene.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        number: 5
        heading: "Measure before you build more"
        lead: "Search engines now report AI citations themselves, and your logs show the rest."
      - type: "prose"
        markdown: |-
          Bing Webmaster Tools has an [AI Performance report](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/) showing citations in Copilot and Bing's AI summaries, and Search Console has a generative AI performance report for AI Overviews and AI Mode. Your CDN logs show the bots above, and your analytics shows referrals from `chatgpt.com`, `claude.ai` and `perplexity.ai`. On [day 16](/articles/21gb-model-on-a-12gb-gpu/) I nearly passed over the fastest model my laptop can run because I assumed it wouldn't fit, so measure before you build more. If you're on xStatic, start here:
      - type: "steps"
        items:
          - text: "Check a page with `curl` to see what a crawler gets. If the body is empty, fix that first."
            code:
              lang: "bash"
              code: "curl -s -A \"GPTBot\" https://your-site.example/ | head -60"
              effect: "read-only"
          - text: "Decide your `robots.txt` lines, for example staying out of training while staying in AI search."
            code:
              lang: "text"
              filename: "robots.txt"
              code: |-
                User-agent: GPTBot
                Disallow: /

                User-agent: OAI-SearchBot
                Allow: /
              effect: "changes"
          - text: "Switch on the Markdown copies by setting the generator to `StaticHtmlWithMarkdownSiteGenerator` and the transformer factory to `GeoHtmlTransformerListFactory`."
  - type: "intro"
    surface: "default"
    lead: "xStatic can also export your pages as RAG chunks for your own assistant. The setup for all of it is in the docs."
    cta:
      label: "Read the AI and GEO docs"
      href: "https://mulliman.github.io/xStatic-for-Umbraco/AI-and-GEO.html"
    secondaryCta:
      label: "xStatic.AI guide"
      href: "https://mulliman.github.io/xStatic-for-Umbraco/AI-Integration.html"
---

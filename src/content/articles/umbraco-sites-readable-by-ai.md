---
title: "Seven ways to make a site work well with AI chatbots"
description: "Chatbots read your site for their users, and one of your own can answer your customers and editors alike. Seven things that matter, checked against my own apps and xStatic for Umbraco."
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
    heading: "Seven ways to make a site work well with AI chatbots"
    subheading: "Chatbots read your site for their users, and one of your own can answer your customers and editors alike. Seven things that matter, checked against my own apps and xStatic for Umbraco."
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          In November I added a set of AI outputs to [xStatic](/software/xstatic-for-umbraco/), my package that turns an Umbraco site into static files. Building them made two things obvious. Most of what makes a site work well with AI chatbots, whether they're training on it, searching it, or fetching a page for someone, is ordinary web work but there are a few specific techniques and new opportunities. 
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
        heading: "Which bit of bot to block?"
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
          - title: "Google"
            icon: "secure"
            text: |-
              **Google-Extended** for training and grounding in Google's AI products, but not AI Overviews or AI Mode ([docs](https://developers.google.com/search/docs/fundamentals/gen-ai-controls))
          - title: "Apple"
            icon: "secure"
            text: |-
              **Applebot-Extended** for training Apple's models, without affecting search ([docs](https://support.apple.com/en-us/119829))
          - title: "Perplexity"
            icon: "bot"
            text: |-
              **PerplexityBot** for Perplexity's search

              **Perplexity-User** for fetches a person asks for ([docs](https://docs.perplexity.ai/docs/resources/perplexity-crawlers))
      - type: "prose"
        markdown: |-
          So you can stay out of training and still turn up in AI search. Two catches: OpenAI and Perplexity say their user fetchers may ignore `robots.txt`, because a person asked for the page, and none of it is enforced. xStatic copies whatever `robots.txt` your Umbraco site serves, so the decision stays with you.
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
          [Cloudflare says](https://blog.cloudflare.com/markdown-for-agents/) Claude Code and OpenCode already ask for Markdown with an `Accept: text/markdown` header. When agents report to me I want HTML, but when they read my pages I give them Markdown.

          xStatic can write an `index.md` next to every `index.html` at build time, with the navigation and scripts stripped out and a `<link rel="alternate" type="text/markdown">` in the page's head pointing to it.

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
        heading: "Build a chatbot from your own pages"
        lead: "One chatbot built from your own pages can answer a customer's question and an editor's check, with the same sources."
      - type: "diagram"
        width: "content"
        alt: "xStatic builds the Umbraco site into static pages and RAG chunks, each with its URL, heading path and content hash. A vector store pusher sends them to a vector store after each build, and one chatbot searches it for customers and editors alike, answering with links to the pages and headings it used."
        caption: "Only changed chunks need embedding again, because each one carries a content hash."
        code: |-
          flowchart LR
            U["Umbraco content"] --> X["xStatic build"]
            X --> H["Static pages"]
            X --> C["RAG chunks: URL, heading path, hash"]
            C --> P["IVectorStorePusher"]
            P --> V["Vector store"]
            V --> E["Site chatbot"]
            E --> K["Customers"]
            E --> D["Editors"]
      - type: "prose"
        markdown: |-
          xStatic's RAG export splits every page into chunks at its headings, each with its URL, heading path and a content hash, and an `IVectorStorePusher` hook can push them into a vector store after each build. Point one chatbot at those chunks and treat everyone who uses it the same. A customer asks what the site says about delivery; an editor asks which pages still mention an old price. Both get answers from the same pages, with links to the page and heading they came from. When the editor fixes a page, the next build pushes only the changed chunks, and the customer's answer changes with it.

          I built the private version of this for [our twins' school emails](/articles/local-ai-for-family-data/), and the rule that made it trustworthy carries straight over: if it can't quote a source, it doesn't answer. The chunks are deployed with the site, so treat them as public.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        number: 6
        heading: "Give visitors' AI tools to use"
        lead: "WebMCP turns it round: the customer or editor brings their own AI agent, and the page gives it tools."
      - type: "prose"
        markdown: |-
          [WebMCP](https://webmachinelearning.github.io/webmcp/) lets a page offer tools to an AI agent running in the visitor's browser. You don't run a model or a vector store; the site just tells their agent how to search it. xStatic writes a `webmcp-index.json` describing two read-only tools, a site search and a page lookup, with a summary of every page. Both read the same chunks as the chatbot above, which is why the file comes out of the RAG export.

          It's early. WebMCP is a community group draft, and nothing uses the file until a script on the page registers those tools, which xStatic doesn't ship. It's on by default in the RAG export, so switch it off unless you're experimenting.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        number: 7
        heading: "Measure what the chatbots do"
        lead: "Search engines now report AI citations themselves, and your logs and your own chatbot show the rest."
      - type: "prose"
        markdown: |-
          Bing Webmaster Tools has an [AI Performance report](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/) showing citations in Copilot and Bing's AI summaries, and Search Console has a generative AI performance report for AI Overviews and AI Mode. Your CDN logs show the bots above, and your analytics shows referrals from `chatgpt.com`, `claude.ai` and `perplexity.ai`.

          If you run your own chatbot from section 5, keep the questions it couldn't answer. Each one is something a customer or editor looked for and the site doesn't say, which makes it the most useful list an editor will get from any of this.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "If you're on xStatic, start here"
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
          - text: "For a site chatbot, create an xStatic action of type `RagExportPostGenerationAction`, and set `GenerateWebMcpIndex` to false unless you're experimenting."
      - type: "intro"
        lead: "The setup for all of it is in the xStatic docs."
        cta:
          label: "Read the AI and GEO docs"
          href: "https://mulliman.github.io/xStatic-for-Umbraco/AI-and-GEO.html"
        secondaryCta:
          label: "RAG and WebMCP guide"
          href: "https://mulliman.github.io/xStatic-for-Umbraco/RAG-and-WebMCP.html"
        moreCtas:
          - label: "xStatic.AI guide"
            href: "https://mulliman.github.io/xStatic-for-Umbraco/AI-Integration.html"
---

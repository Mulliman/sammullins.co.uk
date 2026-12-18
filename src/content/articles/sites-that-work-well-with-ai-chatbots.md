---
title: "Seven ways to make a site work well with AI chatbots"
description: "Chatbots read your site for their users, and one of your own can answer your customers and editors alike. Seven things that matter, checked against what I've built this year."
date: "2026-12-18"
cover:
  src: "../../assets/media/sites-that-work-well-with-ai-chatbots/cover.avif"
  alt: "AIdvent 2026 Day 18. Seven ways to make a site work well with AI chatbots. A web page with one highlighted line, joined by a dotted line to a chat answer that carries a link back to it, below an orange question bubble."
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
advent:
  calendar: "aidvent-2026"
  day: 18
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Seven ways to make a site work well with AI chatbots"
    subheading: "Chatbots read your site for their users, and one of your own can answer your customers and editors alike. Seven things that matter, checked against what I've built this year."
    logo:
      src: "../../assets/media/sites-that-work-well-with-ai-chatbots/header-emblem.avif"
      alt: ""
      decorative: true
    image:
      src: "../../assets/media/sites-that-work-well-with-ai-chatbots/header-backdrop.avif"
      alt: ""
      decorative: true
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          In November I added a set of AI outputs to [xStatic](/software/xstatic-for-umbraco/), my package that turns a CMS site into static files. Building them made two things obvious. Most of what makes a site work well with AI chatbots, whether they're training on it, searching it, or fetching a page for someone, is ordinary web work, but there are a few specific techniques and new opportunities.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        number: 1
        heading: "Put the words in the HTML"
        lead: "Most AI crawlers read only what the server sends, so a page built in the browser can look empty to them."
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
          Fine for a party game, not for a page you'd like an AI to quote. Rendering on the server fixes it, and anything that writes finished HTML, like xStatic or this site, gets it for free. It's single page apps and headless front ends that need checking. To see what yours sends, run `curl -s -A "GPTBot" https://your-site.example/`.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        number: 2
        heading: "Which bit of bot to block?"
        lead: "Training, AI search, and fetches a person asks for are separate bots, so you can allow some and block others."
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
          So you can stay out of training and still turn up in AI search. Two catches: OpenAI and Perplexity say their user fetchers may ignore `robots.txt`, because a person asked for the page, and none of it is enforced. For example, to stay out of OpenAI's training but stay in ChatGPT search:
      - type: "code"
        lang: "text"
        filename: "robots.txt"
        code: |-
          User-agent: GPTBot
          Disallow: /

          User-agent: OAI-SearchBot
          Allow: /
      - type: "callout"
        tone: "warning"
        title: "Check your CDN too"
        body: "Your CDN can turn a bot away before robots.txt is even read. Cloudflare now offers new domains that show ads a preset that disallows AI training in robots.txt and blocks agent bots on pages with ads. Its Block setting for training also stops Googlebot, Bingbot, and Applebot, because they crawl for search and training at once, so to stay out of training but stay in search, Cloudflare says to use Disallow AI Training instead ([Cloudflare's September update](https://blog.cloudflare.com/accountable-mixed-use-ai-crawlers)). If you deploy to Cloudflare, as my [xStatic deployers](/articles/xstatic-cloudflare-deployers/) do, those settings live in its dashboard, not in your code."
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        number: 3
        heading: "Give agents a Markdown copy"
        lead: "Agents read clean Markdown with fewer tokens than HTML full of navigation and scripts."
      - type: "prose"
        markdown: |-
          [Cloudflare says](https://blog.cloudflare.com/markdown-for-agents/) Claude Code and OpenCode already ask for Markdown with an `Accept: text/markdown` header.

          The simplest way is to build an `index.md` next to every `index.html`, with the navigation and scripts stripped out and a `<link rel="alternate" type="text/markdown">` in the page's head pointing to it. xStatic and this site both do that.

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
          What counts is titles, descriptions, one `h1`, alt text, and working links, plus, Bing says, an accurate `lastmod` in your sitemap and [IndexNow](https://www.indexnow.org/) pings, which are [especially important for AI search](https://blogs.bing.com/webmaster/2025/7/Keeping-Content-Discoverable-with-Sitemaps-in-AI-Powered-Search/). A plain check over the built pages before each deploy catches most problems at no token cost. xStatic's optional AI package does that, and most of what it finds is ordinary SEO hygiene.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        number: 5
        heading: "Build a chatbot from your own pages"
        lead: "One chatbot built from your own pages can answer a customer's question and an editor's check, with the same sources."
      - type: "diagram"
        width: "content"
        alt: "The site build writes pages and RAG chunks, each with its URL, heading path, and content hash. The chunks go into a vector store after each build, and one chatbot searches it for customers and editors alike, answering with links to the pages and headings it used."
        caption: "Only changed chunks need embedding again, because each one carries a content hash."
        code: |-
          flowchart LR
            U["Your content"] --> X["Site build"]
            X --> H["Static pages"]
            X --> C["RAG chunks: URL, heading path, hash"]
            C --> V["Vector store"]
            V --> E["Site chatbot"]
            E --> K["Customers"]
            E --> D["Editors"]
      - type: "prose"
        markdown: |-
          At build time, split every page into chunks at its headings, each with its URL, heading path, and a content hash, and push them into a vector store. xStatic's RAG export does exactly this. Point one chatbot at those chunks and treat everyone who uses it the same. A customer asks what the site says about delivery; an editor asks which pages still mention an old price. Both get answers from the same pages, with links to the page and heading they came from. When the editor fixes a page, the next build pushes only the changed chunks, and the customer's answer changes with it.

          I built the private version of this for [our twins' school emails](/articles/local-ai-for-family-data/), and the rule that made it trustworthy carries straight over: if it can't quote a source, it doesn't answer. If your build publishes the chunk files with the site, as xStatic does, treat them as public.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        number: 6
        heading: "Offer tools to your visitors' AI"
        lead: "WebMCP turns it round: the customer or editor brings their own AI agent, and the page gives it tools."
      - type: "prose"
        markdown: |-
          [WebMCP](https://webmachinelearning.github.io/webmcp/) lets a page offer tools to an AI agent running in the visitor's browser. You don't run a model or a vector store; the site just tells their agent how to search it. The page registers those tools with a script. xStatic writes a `webmcp-index.json` describing two read-only ones, a site search and a page lookup, over the same chunks as the chatbot above.

          It's early. WebMCP is a community group draft, and xStatic doesn't ship the script that registers them, so on its own the file does nothing. I'd treat it as an experiment for now.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        number: 7
        heading: "Measure what the chatbots do"
        lead: "Search engines now report AI traffic themselves, and your logs and your own chatbot show the rest."
      - type: "prose"
        markdown: |-
          Bing Webmaster Tools has an [AI Performance report](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/) showing citations in Copilot and Bing's AI summaries, and Search Console has a [Generative AI performance report](https://support.google.com/webmasters/answer/16984139) showing impressions and clicks from AI Overviews and AI Mode. Your CDN logs show the bots above, and your analytics shows referrals from `chatgpt.com`, `claude.ai`, and `perplexity.ai`.

          If you run your own chatbot from section 5, keep the questions it couldn't answer. Each one is something a customer or editor looked for and the site doesn't say, which makes it the most useful list an editor will get from any of this.
  - type: "intro"
    surface: "default"
    lead: "If you want to see how xStatic handles the build-time pieces, the docs are on GitHub."
    cta:
      label: "Read the AI docs"
      href: "https://mulliman.github.io/xStatic-for-Umbraco/AI-and-GEO.html"
    secondaryCta:
      label: "RAG and WebMCP guide"
      href: "https://mulliman.github.io/xStatic-for-Umbraco/RAG-and-WebMCP.html"
---

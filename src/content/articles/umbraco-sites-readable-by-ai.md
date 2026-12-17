---
title: "Making Umbraco sites readable by AI"
description: "What AI crawlers, AI search and agents need from a website, and how xStatic handles each one for Umbraco sites, including the parts it doesn't."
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
    heading: "Making Umbraco sites readable by AI"
    subheading: "What AI crawlers, AI search and agents need from a website, and how xStatic handles each one for Umbraco sites, including the parts it doesn't."
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          AI assistants read websites in three different ways now. Some crawlers collect pages to train models, some build an index for AI search, and some fetch a page because a person has just asked a question about it. In November I added a set of AI outputs to [xStatic](/software/xstatic-for-umbraco/), my package that turns an Umbraco site into static files. Most of it applies to any site, so here it is in the order I'd do it, with how xStatic handles each one and where it doesn't.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Put the words in the HTML"
        lead: "Most AI crawlers don't run JavaScript, so they only see what the server sends."
      - type: "prose"
        markdown: |-
          The most useful thing is also the oldest. When Vercel and MERJ tracked AI crawler traffic across Vercel's network at the end of 2024, [none of the major AI crawlers ran JavaScript](https://vercel.com/blog/the-rise-of-the-ai-crawler), GPTBot and ClaudeBot included. They fetched the script files and never executed them. Gemini borrows Googlebot's rendering, but most other AI readers get exactly what the server sent, so if your content only appears once a client-side framework loads, they see an empty page.

          I checked two of my own apps from this year while writing this. [The Imposter](/articles/curing-the-imposter-syndrome/), rebuilt on day 5, and the [Polyrizzems](/articles/polyrizzems-web-app-first/) app from day 17 are both React apps, and fetched the way a crawler fetches them, each one is an empty `<div id="root">` and a script tag:
      - type: "code"
        lang: "html"
        filename: "What a crawler gets from The Imposter and Polyrizzems"
        code: |-
          <body>
            <div id="root"></div>
          </body>
      - type: "prose"
        markdown: |-
          That's fine for a party game and a polyrhythm player, but it's exactly what you don't want on a page you'd like an AI to quote.

          This is the part a static site gets for free. xStatic renders each Umbraco page on the server and writes the finished HTML, so every crawler gets the full text whether it runs scripts or not. A normal Umbraco site with Razor views is fine too; it's the headless front ends that need checking.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Decide which bots you're happy with"
        lead: "The AI companies now split their bots by job, so you can stay out of training and still be found."
      - type: "prose"
        markdown: |-
          `robots.txt` is still the main control, and the AI companies now split their bots by job:
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "OpenAI"
            icon: "bot"
            text: |-
              **GPTBot** for training

              **OAI-SearchBot** for ChatGPT search

              **ChatGPT-User** for fetches a person asks for

              [OpenAI's crawler docs](https://developers.openai.com/api/docs/bots)
          - title: "Anthropic"
            icon: "bot"
            text: |-
              **ClaudeBot** for training

              **Claude-SearchBot** for Claude's search

              **Claude-User** for fetches a person asks for

              [Anthropic's help centre](https://support.claude.com/en/articles/8896518)
          - title: "Perplexity"
            icon: "bot"
            text: |-
              **PerplexityBot** for Perplexity's search

              **Perplexity-User** for fetches a person asks for

              [Perplexity's crawler docs](https://docs.perplexity.ai/docs/resources/perplexity-crawlers)
          - title: "Google"
            icon: "secure"
            text: |-
              **Google-Extended** for training and grounding in Google's AI products. It's a token, not a separate bot, and it doesn't cover AI Overviews or AI Mode, which have their own setting in Search Console

              [Google's AI controls](https://developers.google.com/search/docs/fundamentals/gen-ai-controls)
          - title: "Apple"
            icon: "secure"
            text: |-
              **Applebot-Extended** for training Apple's models. It's a token, not a separate bot, and it doesn't affect search

              [Apple's Applebot docs](https://support.apple.com/en-us/119829)
      - type: "prose"
        markdown: |-
          So you can stay out of training and still be found in AI search, which is a decision most sites have never made on purpose. Two catches: OpenAI and Perplexity both say their user fetchers may ignore `robots.txt`, because a person asked for the page, and none of it is enforced. Cloudflare's [Content Signals](https://blog.cloudflare.com/content-signals-policy/) go a step further, letting `robots.txt` say what the content may be used for (search, AI input or training) rather than only which bot may fetch it.
      - type: "callout"
        tone: "warning"
        title: "Check your CDN too"
        body: "Your CDN can turn a bot away before robots.txt is ever read. Cloudflare said that from mid-September, new domains would block training and agent bots by default on pages that show ads, and that sites blocking training also block Googlebot, Bingbot and Applebot, because those bots do more than one job ([Cloudflare's announcement](https://blog.cloudflare.com/content-independence-day-ai-options/)). A carefully written robots.txt doesn't help if the edge has already said no."
      - type: "prose"
        markdown: |-
          xStatic doesn't write `robots.txt`. It copies whatever the site serves, which on most Umbraco sites is a content node or a file in the web root, so the decision stays with the site owner. If you deploy with the Cloudflare deployers from [day 7](/articles/xstatic-cloudflare-deployers/), the bot settings live in the Cloudflare dashboard, not in xStatic.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Give agents Markdown"
        lead: "A clean Markdown copy of each page, linked from the HTML, is the format agents read best."
      - type: "prose"
        markdown: |-
          Agents read Markdown more reliably, and with fewer tokens, than HTML full of navigation and scripts. [Cloudflare says](https://blog.cloudflare.com/markdown-for-agents/) Claude Code and OpenCode already send an `Accept: text/markdown` header when they fetch a page. The good practice is a clean Markdown version of each page, with a `<link rel="alternate" type="text/markdown">` tag in the HTML pointing to it. It's the reverse of what I said on [day 4](/articles/dogfood-your-own-styles/): when agents report to me I ask for HTML, because it's easier for a person to scan, but when they read my pages I give them Markdown.

          ### How xStatic does it

          xStatic does this at build time. With the Markdown option on, every `about/index.html` gets an `about/index.md` next to it, converted from the page's `<main>` or `<article>` with the navigation, footer and scripts stripped out, and the discovery link added to the head. Listing pages were the awkward case: a page of `<article>` cards came out as only the first card, so the converter narrows to `<article>` only when there's exactly one.

          ### Serving it on the same URL

          The `.md` copies sit at their own address, so an agent finds them through the link tag or by asking for the `.md` URL. An agent that asks for the normal page with `Accept: text/markdown` still gets the HTML. Because it's static, all the content is there; it just costs the agent more tokens.

          Answering that request with the Markdown needs something that reads the `Accept` header on each request, and static files can't do that on their own. On most hosts it's only a few lines: a small worker or edge function that checks the header and returns the page's `index.md` instead, or a URL rewrite rule on IIS or nginx. Whichever you use should add a `Vary: Accept` header, so a cache doesn't hand the Markdown to the next browser.

          On a paid Cloudflare plan, [Markdown for Agents](https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents/) is another route, but it converts your HTML to Markdown at the edge itself, so it skips xStatic's copies rather than serving them. xStatic's Cloudflare Pages and Workers deployers can also write a `_headers` file so the `.md` files go out as `text/markdown`.
      - type: "prose"
        markdown: |-
          One thing I'd add: tell search engines the Markdown copy isn't a second page. A `Link` HTTP header with `rel="canonical"` on each `.md` file, pointing back at the HTML page, does that without hiding the copy from anything that wants it.
      - type: "intro"
        lead: "This site, which is Astro on Netlify rather than xStatic, builds the same Markdown copies. See what an agent gets from this page."
        cta:
          label: "Open the Agent view"
          href: "#agent-view"
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Publish llms.txt, but don't build on it"
        lead: "It costs nothing to generate, and almost nothing reads it."
      - type: "prose"
        markdown: |-
          [llms.txt](https://llmstxt.org/) is a proposal from Jeremy Howard: a Markdown file at the root of a site with a title, a summary and links to the pages that matter. xStatic builds one from the pages it has already generated, plus `llms-full.txt` with the whole site in one file.

          The evidence that anything reads it is thin. Ahrefs looked at 137,000 sites, of which 28% published an llms.txt file, and found [97% of those files got no requests at all](https://ahrefs.com/blog/llmstxt-study/) in May. Of the few that were read, Claude Code was near the top of the AI readers, which fits with the Markdown copies above. Google is even clearer:
      - type: "quote"
        text: "You don't need to create new machine readable files, AI text files, markup, or Markdown to appear in Google Search."
        attribution: "Google Search Central"
        source: "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide"
      - type: "prose"
        markdown: |-
          It costs nothing to generate, so I'd leave it on, but I wouldn't plan anything around it. This site publishes one, while the [xStatic wiki](/articles/xstatic-wiki-with-llms/) from day 15 is 48 pages of Markdown and doesn't yet, and with numbers like those I'm in no hurry to change that.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "The basics are what AI search uses"
        lead: "There's no special markup for AI features. Ordinary SEO and fresh dates do the work."
      - type: "prose"
        markdown: |-
          Google's guidance on AI features is blunt: there's no special file or markup for them, and the [same SEO basics apply](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide). Titles, descriptions, one `h1`, alt text and working links are still what an answer engine works from. Structured data isn't required for AI search, Google says, though it still earns rich results.

          Freshness counts too: Bing says an accurate `lastmod` date in your sitemap, and [IndexNow](https://www.indexnow.org/) pings when a page changes, are [especially important for AI search](https://blogs.bing.com/webmaster/2025/7/Keeping-Content-Discoverable-with-Sitemaps-in-AI-Powered-Search/). Set `lastmod` from when the content changed, not when the sitemap was built.

          ### What xStatic checks

          xStatic doesn't write a sitemap, so that still comes from the Umbraco site. Its optional `xStatic.AI` package checks the basics before a deploy. The audit runs plain checks over the built pages (titles, descriptions, `h1`s, alt text, broken internal links, thin pages, JSON-LD and OpenGraph) at no token cost, and adds a summary and a list of fixes if you connect a model. It's the same split as the test setup from [day 10](/articles/layered-testing-for-an-umbraco-package/): cheap checks every time, and the expensive part only when you ask for it.

          It reports missing JSON-LD but doesn't write it, because structured data belongs in the site's templates, where the content types are known. It's a warning rather than a gate: `FailOnCritical` marks the generation as failed, but it doesn't stop a deploy. Most of what it finds is ordinary SEO hygiene, and I think that's the honest conclusion.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Your own content, for your own assistant"
        lead: "Two of xStatic's outputs are for the site owner, not for outside readers."
      - type: "prose"
        markdown: |-
          ### RAG chunks

          The RAG export splits every page into heading-aware chunks, each with its URL, heading path and a content hash, for a site owner building a chatbot or site search over their own content. The hashes let an embedding job skip chunks that haven't changed, and an `IVectorStorePusher` hook can push them to a vector store after each build. The files go out with the site, so treat them as public.

          I built the private version of this on [day 11](/articles/local-ai-for-family-data/): a wiki of our twins' school emails with a vector index, which only answers when it can quote a source. Because every chunk carries its URL and heading, an assistant built on the export can do the same and say where an answer came from.

          ### WebMCP

          [WebMCP](https://webmachinelearning.github.io/webmcp/) lets a page offer tools to an AI agent in the browser, but it's a community group draft, not on the W3C standards track, and the tools are registered by JavaScript on the page. xStatic writes a `webmcp-index.json` describing a site search and a page lookup, but nothing will find it until a script registers those tools, and xStatic doesn't ship that script. It's on by default inside the RAG export, so I'd switch it off unless you're experimenting.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Check the numbers before you build more"
        lead: "The search engines now report AI citations themselves, and your logs show the rest."
      - type: "prose"
        markdown: |-
          None of this tells you whether AI readers use your site. The search engines now report it themselves. Bing Webmaster Tools has an [AI Performance report](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/), in preview since February, showing how often your pages are cited in Copilot and Bing's AI summaries, and Search Console has a generative AI performance report for AI Overviews and AI Mode. Beyond those, look for the user agents above in your host's or CDN's request logs, and for referrals from `chatgpt.com`, `claude.ai` and `perplexity.ai` in your analytics.

          xStatic can't help here, because the files sit on a CDN and the logs live with the host, but it's the step that tells you whether the rest was worth it. On [day 16](/articles/21gb-model-on-a-12gb-gpu/) I nearly passed over the fastest model my laptop can run, because I assumed it wouldn't fit, and only measuring showed otherwise. Measure your AI traffic before you build more for it.

          ### The order I'd follow on xStatic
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
    lead: "The full setup is in the xStatic docs, with separate guides for RAG and WebMCP and for xStatic.AI."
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

---
title: "5 non-AI things I found because of AI"
description: "Five bits of ordinary software I found while working with AI, and what each one does for me now."
date: "2026-12-13"
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
cover:
  src: "../../assets/media/five-non-ai-things-found-through-ai/cover.avif"
  alt: "AIdvent 2026, Day 13. 5 non-AI things I found because of AI. Below, five icons for Tailscale, Git worktrees, Matrix, Rust, and Durable Objects."
advent:
  calendar: "aidvent-2026"
  day: 13
blocks:
  - type: "hero"
    variant: "plain"
    heading: "5 non-AI things I found because of AI"
    subheading: "Five bits of ordinary software I found while working with AI, and what each one does for me now."
    logo:
      src: "../../assets/media/five-non-ai-things-found-through-ai/header-emblem.avif"
      alt: ""
      decorative: true
    image:
      src: "../../assets/media/five-non-ai-things-found-through-ai/header-backdrop.avif"
      alt: ""
      decorative: true
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          This was a year of exploring AI, but along the way I kept running into ordinary software I had never used, even though it had been there all along. Here are five that changed the way I worked this year.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        number: 1
        heading: "Tailscale"
        lead: "A private network for your own devices, without opening ports on the router."
      - type: "prose"
        markdown: |-
          [Tailscale](https://tailscale.com/) is a private network for your own devices, so they can reach each other from anywhere without opening ports on the router. It first came up when I was experimenting with agents like [OpenClaw](https://openclaw.ai/) and [Agent Zero](https://github.com/agent0ai/agent-zero), and wanted to use the local models and agents on my PCs from my phone without putting them on the open internet.

          My laptop, desktop, and phone are all on it now. The small tools I run on the desktop only listen on the machine itself, and [`tailscale serve`](https://tailscale.com/docs/features/tailscale-serve) shares the ones I pick over HTTPS. That's how Sketchbook, the sketch pad I use with Claude (which I wrote about on [day 9](/articles/communicating-with-agents-through-a-sketch-pad/)), opens on my phone, added to the home screen like an app. It's also how I reach [Hermes Agent](https://github.com/NousResearch/hermes-agent), the open-source agent I run at home, from my phone without anything leaving my own network.

          I run [OpenWrt](https://openwrt.org/) on my router, so I am happy to tinker with networking, but a tailnet is so much easier and safer. It is number one on this list for a reason. If you are a developer, look at what Tailscale offers and think about which services and apps you could host yourself without opening them up to the world.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        number: 2
        heading: "Git worktrees"
        lead: "One checkout per parallel agent, so they stop breaking each other's builds."
      - type: "prose"
        markdown: |-
          I'd used Git for years without needing a [worktree](https://git-scm.com/docs/git-worktree), an extra working folder for the same repository, on its own branch, sharing one history. When I wrote and tested my code by hand, I was rarely doing two things at once. Then I started running more than one agent at a time, and two agents in one folder edit the same files and break each other's builds. Since the summer I've put parallel agents in their own worktrees, and I get far more done because of it.
      - type: "prose"
        markdown: |-
          They aren't without issues. Each one takes up disk space, needs its dependencies installed again, and, if you want to test end to end, needs its own complete copy of every system the app talks to. For a small web app that's a doddle, but for a large CMS site with a big database and Solr indexes it gets much trickier. In my experience it's almost always worth the upfront effort.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        number: 3
        heading: "Matrix, with Element"
        lead: "Self-hosted chat for Hermes on the same laptop as my local models."
      - type: "prose"
        markdown: |-
          When I set Hermes up in June, I chatted to it over Discord and Telegram at first. That put my messages, and the agent's replies, through someone else's service. When I looked for a chat server that wouldn't store data outside my control, [Matrix](https://matrix.org/), an open and decentralised messaging network, was the top recommendation, with [Element](https://element.io/) as the app on my phone.

          Hermes [can talk over Matrix](https://hermes-agent.nousresearch.com/docs/user-guide/messaging/matrix), so it now runs through a self-hosted Matrix server on the same laptop as my local models (I wrote about that setup on [day 11](/articles/local-ai-for-family-data/)). Neither my messages nor the agent's replies leave my own network.

          If you want control of your messages to your agents, family, friends, or workmates, Matrix is worth considering, with Tailscale to serve it. The initial setup is fairly straightforward, but if you store a lot of important data on it, make sure you have good backups in place.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        number: 4
        heading: "Rust this, that, and everything"
        lead: "A language I never meant to learn, hiding in half my tools."
      - type: "prose"
        markdown: |-
          I didn't go looking for [Rust](https://www.rust-lang.org/), a systems language built for speed and memory safety, but this year it kept turning up across both code and tools. Porting everything to Rust has become such a cliché in 2026 that I saw someone joke on X that J.K. Rowling was rewriting Harry Potter in Rust. I never intended to learn it, but once LLMs got this good at coding, even I couldn't resist vibe coding a faster version of something.
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "uv, ripgrep, pnpm, and Turborepo"
            text: "Several tools I use every day turned out to be Rust: [uv](https://docs.astral.sh/uv/) for Python packages, [ripgrep](https://github.com/BurntSushi/ripgrep) for searching code (it's also what Claude Code searches with), [pnpm](https://pnpm.io/) for JavaScript packages, and [Turborepo](https://turborepo.com/) for running monorepo builds. pnpm and Turborepo were both rewritten in Rust, from TypeScript and Go."
          - title: "Zed"
            text: "When I wanted an editor that could run other companies' agents and my local models side by side, [Zed](https://zed.dev/) came closest."
          - title: "RustDesk"
            text: "Then there's [RustDesk](https://rustdesk.com/), a free, open-source remote desktop app. I picked it up because I didn't want to pay for multiple Windows Pro licences, and it lets me control both my computers from one place. I only noticed later that it's written in Rust too."
          - title: "Prosodic in Rust"
            text: "I used [Prosodic](https://github.com/quadrismegistus/prosodic), Ryan Heuser's Python library, to analyse the scansion of poems I was writing, but the tools I built on it were laggy. I had agents build a Rust version, and I went from waiting seconds for results to having them in the blink of an eye."
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        number: 5
        heading: "Cloudflare Durable Objects"
        lead: "A Cloudflare Worker with its own storage: one object per game room."
      - type: "prose"
        markdown: |-
          When I asked Claude Code how to rebuild The Imposter, my party game, so it would be cheap and easy to host, it suggested something I'd not used: a [Durable Object](https://developers.cloudflare.com/durable-objects/), a special kind of Cloudflare Worker that combines code with its own storage. Its plan was one per game, keyed by the join code. That object holds the game's state and every player's WebSocket, and an alarm clears its storage once the game goes idle. Along with the Worker that serves the app, it replaced the API, SignalR hub, Cosmos DB, and Firebase hosting the old version needed.

          It's now a shared base class in my party games repo, and three games run on it. [Day 5](/articles/curing-the-imposter-syndrome/) has the whole story, and [The Imposter](https://imposter.sammullinsai.workers.dev/) is live if you want to play.
---

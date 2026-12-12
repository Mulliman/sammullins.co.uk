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
          This year I kept running into problems that came from working with AI but weren't really about AI. Two agents in one folder broke each other's builds, and I wanted to reach the tools on my desktop from my phone. The fixes were often ordinary bits of software I'd never have gone looking for. Here are five.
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
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        number: 2
        heading: "Git worktrees"
        lead: "One checkout per parallel agent, so they stop breaking each other's builds."
      - type: "prose"
        markdown: |-
          I'd used Git for years without needing a [worktree](https://git-scm.com/docs/git-worktree), an extra working folder for the same repository, on its own branch, sharing one history. Then I started running more than one agent at a time, and two agents in one folder edit the same files and break each other's builds. Since the summer I've been putting parallel agents in their own worktrees, and [T3 Code](https://t3.codes/), which I use to run them, can make one per thread.
      - type: "figures"
        width: "narrow"
        items:
          - title: "Image variants rebuilt"
            value: "~1,500"
          - title: "Cold worktree build"
            value: "8"
            suffix: " min"
          - title: "Warm cache build"
            value: "~1"
            suffix: " min"
      - type: "prose"
        markdown: |-
          They aren't free. A fresh worktree of this site starts with an empty image cache, so the first build regenerated about 1,500 image variants and took 8 minutes instead of about 1, and with three agents doing it at once they fought over the CPU. Copying the warm cache into each new worktree before its first build fixed it.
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
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        number: 4
        heading: "Rust this, that, and everything"
        lead: "I didn't go looking for Rust, but this year it kept turning up."
      - type: "prose"
        markdown: |-
          I didn't go looking for [Rust](https://www.rust-lang.org/), a systems language built for speed and memory safety, but this year it kept turning up across both code and tools.
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "Prosodic in Rust"
            text: "Agents ported [Prosodic](https://github.com/quadrismegistus/prosodic), Ryan Heuser's Python library for scanning verse, to a native Rust engine."
          - title: "Zed"
            text: "When I wanted an editor that could run other companies' agents and my local models side by side, [Zed](https://zed.dev/) came closest."
          - title: "RustDesk"
            text: "Then there's [RustDesk](https://rustdesk.com/), a free, open-source remote desktop app. I picked it up because I didn't want to pay for multiple Windows Pro licences, and it lets me control both my computers from one place. I only noticed later that it's written in Rust too."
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
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Start with a worktree"
        lead: "Of the five, worktrees are the quickest to try, because they're already part of Git."
      - type: "steps"
        items:
          - text: "Create a second folder on a new branch:"
            code:
              lang: "bash"
              effect: "changes"
              code: "git worktree add -b try-it ../myrepo-try-it"
          - text: "Install dependencies first, and copy any build cache across if your first build is slow, because the new folder only has your tracked files. Then point an agent at the new folder and carry on in the old one."
          - text: "Remove the folder afterwards:"
            code:
              lang: "bash"
              effect: "changes"
              code: "git worktree remove ../myrepo-try-it"
---

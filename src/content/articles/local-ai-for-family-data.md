---
title: "Local AI data is for your family, not Silicon Valley"
description: "How I built a source-checked wiki of our twins' school and specialist emails with Hermes Agent and models on my own laptop to see how realistic it is to control your own data."
date: "2026-12-11"
cover:
  src: "../../assets/media/local-ai-for-family-data/cover.avif"
  alt: "AIdvent 2026, Day 11. Local AI data is for your family, not Silicon Valley. Locally sourced. Ingredients: local storage, local models, local interfaces, local messaging. A kraft-paper crate label on dark wood, with a red stamp reading 100%, no Silicon Valley additives."
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
advent:
  calendar: "aidvent-2026"
  day: 11
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Local AI data is for your family, not Silicon Valley"
    subheading: "How I built a source-checked wiki of our twins' school and specialist emails with Hermes Agent and models on my own laptop to see how realistic it is to control your own data."
    logo:
      src: "../../assets/media/local-ai-for-family-data/header-emblem.avif"
      alt: ""
      decorative: true
    image:
      src: "../../assets/media/local-ai-for-family-data/header-backdrop.avif"
      alt: ""
      decorative: true
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          Our twins are four, and between school and specialists a fair few people are involved in their care. That means a lot of emails, letters, and appointment updates coming in day to day. Rarely do they require immediate attention until a form or a meeting suddenly needs one detail from an email I read months ago.

          I wanted to build a small knowledge base for it all, but so much of the advice is to avoid giving hosted LLMs your personal data, let alone the data of another person that can't consent. So this was my chance to build a fully local system: local data storage, local AI models, local interfaces, and local messaging.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Why not just use an assistant"
      - type: "prose"
        markdown: |-
          The easy route was to hand everything to a consumer assistant, Grok or any of the others, and ask it questions. I didn't. This is about the most sensitive information I hold, about two people who can't consent to where it goes, and once it's on someone else's servers their policies decide what happens to it, not me. I'd also be paying another subscription, to a company I'd rather not support, for something I need now and then.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "The setup"
      - type: "prose"
        markdown: |-
          The agent is [Hermes Agent](https://github.com/NousResearch/hermes-agent), an open source agent from Nous Research that keeps its memory and skills in local files and can run jobs on a schedule. I picked it over OpenClaw because it improves its own skills as it goes, and it felt the safer of the two. I have only yesterday updated to using the new [Qwen 4 35B A3B](https://huggingface.co/Qwen) model after it performed better in some local benchmarking I ran overnight. For simplicity I run it in [LM Studio](https://lmstudio.ai) on the laptop's 12 GB RTX 4080 mobile graphics card at about 30 tokens a second. It's a mixture-of-experts model, so only about 3 billion of its 35 billion parameters work on each token, which is why it runs at a usable speed on a laptop.
      - type: "indexList"
        variant: "numbered"
        width: "narrow"
        items:
          - title: "Mail lands in a folder"
            text: "I built a small Python sync tool with Claude, from a short brief: outbound connections only, never change anything in Gmail, and keep the credentials away from the agents. It copies new email from Gmail to a local folder every 15 minutes, as Markdown, with the original HTML and attachments alongside. It's read-only at the protocol level: it opens the mailbox with IMAP's `EXAMINE` rather than `SELECT`, so the server refuses any change, and fetches with `BODY.PEEK[]`, so nothing is even marked as read. The app password lives in Windows Credential Manager. The agent never touches the mailbox and has no idea what the login is."
          - title: "A script filters it"
            text: "A small Python script picks out the ones that matter, using a list of senders and a few keywords, and skips the rest: the bank, the energy supplier, the furniture orders. It also pulls the text out of PDF attachments, because the letters that matter most tend to arrive as PDFs."
          - title: "Hermes files it"
            text: "Once a day, a scheduled Hermes job reads whatever is new and files it into a wiki of Markdown pages: one for each person and organisation, one for each appointment or meeting, and a page of notes for each week. It's about 180 pages now."
      - type: "prose"
        markdown: |-
          The wiki part comes from Andrej Karpathy's [LLM Wiki idea](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f). Rather than searching the raw emails every time I ask a question, the model reads each email once and folds it into pages that already exist, so the knowledge builds up instead of being rediscovered on every query.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Every line has a source"
      - type: "prose"
        markdown: |-
          A model summarising letters from specialists is only useful if I can trust it, so the wiki is built to be checked. Every page lists the files it came from. Every paragraph the model writes carries a marker pointing at the line of the email behind it, and a confidence rating. Where two sources disagree, the page is flagged rather than quietly picking one.

          When I ask a question, Hermes searches a vector index of the wiki and the filtered emails, falling back to plain text search if the index is out of date. It reads the top few pages and answers with quotes and the files they came from. If it can't quote a source, it doesn't answer from memory. Checking a detail against the original email takes seconds.

          None of that was there at the start. The first version just copied emails across. The PDF text came next, then the source markers, then the vector index, then the filter script, which replaced me sorting the inbox by hand. The least expected fix was that the @ in an email address broke the agent's file reader when it appeared in a folder name. That's now written into the skill as a known pitfall, so it doesn't trip over it again.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Where it falls short of a frontier model"
      - type: "prose"
        markdown: |-
          After a lot of time with hosted frontier models, a local one takes some getting used to. Nothing here is broken. It's slower, louder, and needs more help to get the job done.
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "Speed"
            text: "Thirty tokens a second is fine for reading an answer, but an agent job reads, searches and writes over and over, and every step waits on the laptop. Hosted models have got me used to that feeling instant; here, it doesn't."
          - title: "Noise"
            text: "The graphics card works hard while the model runs, and the fans make sure everyone knows. I used to have the daily filing job scheduled for 3pm, and I could tell the time by the fan noise. It runs overnight now."
          - title: "Context length"
            text: "I run it with a 128k context window, which sounds like plenty until a job reads a long PDF, a few wiki pages and its own instructions in one go. Frontier models give you far more room, so I'd stopped thinking about it. Here, I have to. This is where the vector index earns its place: rather than loading the whole wiki, a question only pulls in the few pages that match, which leaves room for the source emails behind them."
          - title: "Trust"
            text: "I trust it less. I've had plenty of occasions where a 35B model just wasn't enough for the job, and that's part of why every line in the wiki carries a source. Qwen 4 seems better so far, but it's only been a day."
          - title: "Lots of tool calls"
            text: "It gets to an answer in many small steps: more searches, more file reads, and more retries than a frontier model needs for the same question, and a long chain is where it's most likely to wander off. So the model gets the narrow part of the job. A plain script does the filtering and the PDF text; the model reads an email and updates the matching pages."
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "A knowledge base, not a daily tool"
      - type: "prose"
        markdown: |-
          I set it up as a knowledge base rather than a daily tool. It only interrupts me for something urgent, like a deadline or a new appointment. Everything else is filed quietly until I need it.

          Most of what I ask it is mundane: when is the school disco? The bigger use is paperwork. When a form needs dates, names and what was said at which meeting, the wiki pulls it together with the source for each line.

          Is it worth it? It's early, and honestly my wife has most of this under control already. But it was a very good technical exercise, and the limits taught me more than a frontier model would have. The same problems turn up in large enterprise systems, where you can't just stuff everything into the context window of a capable model.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Decide where it lives first"
      - type: "prose"
        markdown: |-
          Before pointing AI at your own family's data, work out where it will be stored. Karpathy's [LLM Wiki idea file](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) is a good place to start, because it's written to be handed straight to an agent. Then make it show its sources, so you can check it rather than trust it.

          You'll be amazed just how deep you have to go to have a fully local stack. You can't even use the standard messaging platforms like WhatsApp or Discord; instead you have to host your own, and I use [Matrix](https://matrix.org), running on the same laptop. To reach it and Hermes's web app from my phone, I use [Tailscale](https://tailscale.com), which connects my own devices into one private network, so the data never leaves my own network. And if you want your agent to interact with the internet you then have an entirely different set of problems, trying to ensure the data you've diligently defended doesn't get distributed.
---

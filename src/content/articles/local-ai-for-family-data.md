---
title: "Local AI for family data, without Silicon Valley"
description: "How I built a source-checked wiki of our twins' school and NHS emails with Hermes Agent and a model on my own laptop, and where it could still leak."
date: "2026-12-11"
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
advent:
  calendar: "aidvent-2026"
  day: 11
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Local AI for family data, without Silicon Valley"
    subheading: "How I built a source-checked wiki of our twins' school and NHS emails with Hermes Agent and a model on my own laptop, and where it could still leak."
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          Our twins are four, and they need a bit more support than most children their age. That means more people involved, and more people means more email: letters and appointment updates from school and NHS staff, arriving in no particular order. None of it matters day to day, until a form or a meeting suddenly needs one detail from an email I read months ago.

          So I built a small knowledge base for it, on my own laptop, with a model that runs there too. Nothing goes to a hosted model.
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
          The agent is [Hermes Agent](https://github.com/NousResearch/hermes-agent), an open source agent from Nous Research that keeps its memory and skills in local files and can run jobs on a schedule. I picked it over OpenClaw because it improves its own skills as it goes, and it felt the safer of the two. The model is [Qwen 3.6 35B A3B](https://huggingface.co/Qwen), running in [LM Studio](https://lmstudio.ai) on the laptop's 12 GB RTX 4080 mobile graphics card at about 30 tokens a second. It's a mixture-of-experts model, so only about 3 billion of its 35 billion parameters work on each token, which is why it runs at a usable speed on a laptop.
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
          A model summarising letters from NHS staff is only useful if I can trust it, so the wiki is built to be checked. Every page lists the files it came from. Every paragraph the model writes carries a marker pointing at the line of the email behind it, and a confidence rating. Where two sources disagree, the page is flagged rather than quietly picking one.

          When I ask a question, Hermes searches a vector index of the wiki and the filtered emails, falling back to plain text search if the index is out of date. It reads the top few pages and answers with quotes and the files they came from. If it can't quote a source, it doesn't answer from memory. Checking a detail against the original email takes seconds.

          None of that was there at the start. The first version just copied emails across. The PDF text came next, then the source markers, then the vector index, then the filter script, which replaced me sorting the inbox by hand. The least expected fix was that the @ in an email address broke the agent's file reader when it appeared in a folder name. That's now written into the skill as a known pitfall, so it doesn't trip over it again.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "What it doesn't do"
      - type: "prose"
        markdown: |-
          Because Hermes only reads copies in a folder, it can't send or delete anything. That doesn't stop the text of an email acting as instructions to the model, because a language model can't reliably tell text it should follow from text it should only read. Rules written in the prompt don't count for much against that; the controls that do are the ones outside the agent. The read-only sync is one of those, because the mail server enforces it, not the model.
      - type: "callout"
        tone: "warning"
        title: "The weak spot"
        body: "This is the weak spot. Hermes has open access to the web, because looking things up is half of how it answers my questions. So in theory, an email written to trick it could get it to post the wiki's contents somewhere. Keeping the data on my laptop stops a company training on it. It doesn't stop a determined attacker, and sandboxing the agent's network without breaking its searches is the next problem to solve."
      - type: "prose"
        markdown: |-
          Local models have their own limits. In my experience they're quite knowledgeable but not great at long chains of tool calls, so the model gets the narrow part of the job. A plain script does the filtering and the PDF text; the model reads an email and updates the matching pages.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "A knowledge base, not a daily tool"
      - type: "prose"
        markdown: |-
          I set it up as a knowledge base rather than a daily tool. It only interrupts me for something urgent, like a deadline or a new appointment. Everything else is filed quietly until I need it.

          Most of what I ask it is mundane: when is the school disco? The bigger use is paperwork. When a form needs dates, names and what was said at which meeting, the wiki pulls it together with the source for each line.

          Is it worth it? It's early, and honestly my wife has most of this under control already. But it was a very good technical exercise.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Decide where it lives first"
      - type: "prose"
        markdown: |-
          Before pointing AI at your own family's data, work out where it will be stored. Karpathy's [LLM Wiki idea file](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) is a good place to start, because it's written to be handed straight to an agent. Then make it show its sources, so you can check it rather than trust it.
---

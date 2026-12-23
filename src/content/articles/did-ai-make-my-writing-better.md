---
title: "Did AI make my writing better, or just faster?"
description: "I published an article a day in December with AI far more involved in the process. The research, editing, and page building all improved, but I still spent a lot of time directing and checking."
date: "2026-12-23"
cover:
  src: "../../assets/media/did-ai-make-my-writing-better/cover.avif"
  alt: "AIdvent 2026 Day 23. Did AI make my writing better, or just faster? A typed page with \"better, or just\" added to the title in red, between a robot arm holding a teal pencil and a red pencil striking out a line."
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
advent:
  calendar: "aidvent-2026"
  day: 23
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Did AI make my writing better, or just faster?"
    subheading: "I published an article a day in December with AI far more involved in the process. The research, editing, and page building all improved, but I still spent a lot of time directing and checking."
    logo:
      src: "../../assets/media/did-ai-make-my-writing-better/header-emblem.avif"
      alt: ""
      decorative: true
    image:
      src: "../../assets/media/did-ai-make-my-writing-better/header-backdrop.avif"
      alt: ""
      decorative: true
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          The eight articles on this site that I wrote entirely by hand were spread over nearly two years. This month I've published one a day, on a site I only started rebuilding in November.
      - type: "prose"
        markdown: |-
          So it's faster. Whether it's better is a more interesting question, and I think the answer is yes, as long as you're prepared to do the work that's left.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Research I wouldn't have done"
      - type: "prose"
        markdown: |-
          Research is where I've saved the most time, although "saved" isn't quite right, because a lot of it I'd never have done before. I'd have written what I knew, linked to the tools I used, and left it there.

          Now the claims come with references, and they're linked in the text where you can check them. For [yesterday's article on LinkedIn](/articles/linkedin-does-not-like-links-out/) I could have just moaned that nobody saw my posts. Instead it has two studies of link posts and LinkedIn's own engineering write-ups, and they changed what I thought the problem was.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "It's like having an editor again"
      - type: "prose"
        markdown: |-
          When I worked at an agency, I wrote articles for its blog with professional content editors. I'd write a first draft, they'd edit it, and we'd go back and forth until we were both happy. The article was always far better for it, and it still mostly sounded like me.

          Working with a model feels a lot like that, but far faster and more willing to use my tone of voice.

          Back then my writing had to fit the agency's voice. Now the models follow [a guide to how I write](https://github.com/Mulliman/sammullins.co.uk/blob/main/_docs/voice.md), so the edits pull the text towards my voice instead of someone else's.

          It also stops me getting stuck. I can get hyper-focused on a single sentence and reword it over and over. Having another version to react to gets me moving again.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Pages that fit the article"
      - type: "prose"
        markdown: |-
          On the old Umbraco site, I'd write the content and put it in whichever components were easiest. Rearranging a page was a chore, so I rarely did it.

          Now I can move sections around in a minute, and if the right component doesn't exist, I can have it made for that article. This month that has included:
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "A side-by-side comparison"
            text: "Made for [Day to day dogfooding your design](/articles/dogfood-your-own-styles/)."
          - title: "A carousel for YouTube Shorts"
            text: "Made for [Polyrizzems: turning a web app into a YouTube channel](/articles/polyrizzems-web-app-first/)."
      - type: "prose"
        markdown: |-
          Both are now there for the next article that needs them.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "It's not a free lunch"
      - type: "prose"
        markdown: |-
          I choose the topics and give the model the structure from the start. It does a very good job of writing the way I do, because I have [a writing skill](/articles/constraints-stop-slop/) that it uses, but I still do a lot of checking and a lot of changing. Even creating this content writing skill requires effort, and it's only useful if you continually improve and update it.

          [Day 20](/articles/cyber-resilience-act-open-source/) is a good example. I turned down three drafts in a row. They weren't badly written, but they kept slipping into a timeline of what I'd done, when I wanted a guide that other package maintainers could follow. The model couldn't have known that was wrong until I'd worked out what I wanted.

          It's really easy to write slop now, and just as easy to pretend you wrote it.

          The model will happily hand you a finished article on a subject you've barely thought about. I've found over the course of this month that I can't hand my writing over like that, at least not for articles written from my point of view; when it comes to documentation, I'm quite content to let the model take over.

          I've spent an hour or two each day reading every line, checking the sources, and looking at the real page on a real screen.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Keep the process, drop the pace"
      - type: "prose"
        markdown: |-
          I won't be writing 24 articles a month again. The LinkedIn numbers alone say daily link posts aren't a productive way to find readers, and the checking doesn't get any quicker just because the writing did.

          I'll be keeping the rest of it. Putting something on the internet is considerably easier than it was a year ago, so the next time I have something worth writing about, I'm much more likely to finish it.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "My non-negotiables"
        lead: "What makes it acceptable, and efficient, to write articles with AI."
      - type: "indexList"
        variant: "numbered"
        width: "narrow"
        items:
          - title: "Never let AI write something you wouldn't"
            text: "That includes opinions you don't hold, and anything you couldn't explain yourself."
          - title: "Always give it your tone of voice"
            text: "Have a document that the agent must use, ideally generated from things you wrote by hand. When you correct a draft, update the document too."
          - title: "The idea or the outline can be AI's, never both"
            text: "If AI suggested the idea, you define the narrative. If you've dictated a word salad of everything you know on the subject, AI can propose a good outline. If it does both without your input, that's not your article."
          - title: "Proofread it twice"
            text: "If it doesn't sound like you, change it."
          - title: "Every stat or fact from the AI needs a reference"
            text: "If the AI can't show you where it came from, cut it. LLMs hallucinate."
          - title: "Get a second opinion from a different model family"
            text: "Have it check the accuracy, the narrative, and the tone of voice."
          - title: "Say that AI was involved"
            text: "Every article on this site is labelled with who wrote it: me, or me and AI."
  - type: "intro"
    surface: "muted"
    lead: "If you want to try the same approach, start with a voice guide. Take a few things you wrote before AI, have a model describe how you write, then correct it until you recognise yourself."
    cta:
      label: "See my voice guide"
      href: "https://github.com/Mulliman/sammullins.co.uk/blob/main/_docs/voice.md"
    secondaryCta:
      label: "Open the AIdvent calendar"
      href: "/aidvent/"
---

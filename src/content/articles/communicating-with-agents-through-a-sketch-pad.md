---
title: "Communicating with agents through a sketch pad"
description: "Agents built 21 home pages from written briefs and I rejected them all. One Excalidraw sketch, shared with Claude over MCP, got the layout right that evening."
date: "2026-12-09"
cover:
  src: "../../assets/media/communicating-with-agents-through-a-sketch-pad/cover.avif"
  alt: "Communicating with agents through a sketch pad, AIdvent 2026 Day 9, over a hand-drawn stack of boxes like a page sketch."
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
advent:
  calendar: "aidvent-2026"
  day: 9
# Words from sammullins-content/articles/communicating-with-agents-through-a-sketch-pad/draft.md, copied verbatim. Layout only.
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Communicating with agents through a sketch pad"
    subheading: "Agents built 21 home pages from written briefs and I rejected them all. One Excalidraw sketch, shared with Claude over MCP, got the layout right that evening."
    logo:
      src: "../../assets/media/communicating-with-agents-through-a-sketch-pad/sketchpad-emblem.avif"
      alt: ""
      decorative: true
    image:
      src: "../../assets/media/communicating-with-agents-through-a-sketch-pad/sketchpad-backdrop.avif"
      alt: ""
      decorative: true
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          The home page on this site was built from a sketch. Before that, agents had built 21 prototype home pages from written briefs. Some got the content close to what I wanted, but I rejected every design. So one evening I drew the page as a stack of boxes in Excalidraw, and by the end of that evening an agent had rebuilt the home page from it. The sketch pad I drew it on started life for something else.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "It started with a skills map"
      - type: "prose"
        markdown: |-
          I'd been building my own agent skills framework, taking the parts I liked best from [poteto's pstack](https://github.com/cursor/plugins/tree/main/pstack) and [Matt Pocock's skills](https://github.com/mattpocock/skills) and trying to unify them. I wanted it to be memorable, so I could easily recall what each skill does and the order they work best in. Some of the ideas from my favourite game, Age of Empires, mapped well onto AI development, so the skills ended up with names like `/scout`, `/build-order`, and `/siege`.

          Explaining that to a model took a lot of words, where a diagram would say it at a glance. I wanted to sketch the skills out and show how they linked together, while using AI for some of the repetitive work.
      - type: "image"
        width: "content"
        frame: "none"
        image:
          src: "../../assets/media/communicating-with-agents-through-a-sketch-pad/skills-workflows.avif"
          alt: "A hand-drawn flow of agent skills in Sketchbook: a /build loop from /campaign through /siege and /patrol, and a /repair loop beside it, with notes on budgets and routing."
      - type: "prose"
        markdown: |-
          [Excalidraw](https://github.com/excalidraw/excalidraw) is an open-source whiteboard with a hand-drawn look. I found yctimlin's [mcp_excalidraw](https://github.com/yctimlin/mcp_excalidraw), an MCP (Model Context Protocol) server that gives an agent a live Excalidraw canvas to read and draw on. It all runs locally with no accounts, which is really nice. I cloned it, pointed Claude at it, and it worked.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "The fiddly bit"
      - type: "prose"
        markdown: |-
          It was a good proof of concept, but it only really handled one canvas at a time, and I kept fussing around getting the right file onto it at the right time.

          So I wrapped it in a small app, Sketchbook. The sidebar lists the `_sketches` folders from the projects on my disk, one click puts a sketch on the canvas, and anything Claude changes over MCP autosaves back to that file. Where I can, the sketches sit in the repo beside the code, so they're in git like everything else.

          Sketchbook is a Node server with no dependencies, and I haven't open-sourced it. You don't need my version. Building a small tool that fits your own workflow is cheap now, and I built this one because I knew I'd use it a lot.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "It works both ways"
      - type: "prose"
        markdown: |-
          I expected the agent to read my sketches. I didn't expect it to be just as useful the other way round. I can talk through an idea or give it brief notes, and Claude draws them onto the canvas. Then I do the part I'm good at: organising, ordering, and linking the items, which is much quicker than shuffling bullet points in a chat.

          From there I make changes while we talk about them, and Claude updates the sketch with its own ideas. It organises things very neatly. It can also describe the scene and take a screenshot of the canvas, so it checks what it drew rather than assuming. Because the skills sketches live in the repo, the agent updates them in the same commits as the docs, so when the words move, the picture catches up.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Planning my new home page"
      - type: "prose"
        markdown: |-
          A sketch settles layout choices that a paragraph leaves open. When I was redesigning the home page, I had a vague picture of what I wanted, but I hadn't written it up in any detail, so the agents kept making assumptions and choices that weren't what I wanted. Lazily, I tried to brute-force it by sending the job out to lots of subagents at once, hoping one would get it right. None did, and that's where the 21 rejected prototypes came from. So I drew it instead.
      - type: "image"
        width: "content"
        frame: "none"
        image:
          src: "../../assets/media/communicating-with-agents-through-a-sketch-pad/homepage-sketch.avif"
          alt: "Sketchbook with the home page sketch open: hand-drawn boxes, each holding rough notes for one section of the page, and a sidebar listing sketch folders."
      - type: "prose"
        markdown: |-
          My sketch had nine bands, from the opening question at the top to three closing lines at the bottom. Most of the text in it was rough notes; only those last three lines were close to final. Claude, working in [T3 Code](https://github.com/pingdotgg/t3code) (the app I run my coding agents in), read the sketch over MCP, turned it into a band-by-band plan in a ticket, and built the page to match.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Rough on purpose"
      - type: "prose"
        markdown: |-
          What I like most about these sketches is that agents don't try to copy them too literally. In the past, when I drew mockups in a similar style to the website, models would fixate on rough details I hadn't meant to keep. With boxes and scribbled notes there's no style to copy, so the agent takes the order and the intent and leaves the rest. I never had that problem with this approach. The order and intent held even as the content and the design changed, and the home page you can see now still has all nine bands in the order I drew them, with a few more added since.

          A written brief has to describe a layout in words. A sketch shows it, and it's rough enough that neither of us mistakes it for the finished design. Next time you can't get a layout across in words, draw the boxes.
---

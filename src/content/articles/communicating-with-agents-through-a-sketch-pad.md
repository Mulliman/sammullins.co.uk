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
          The home page on this site was built from a sketch. Before that, agents had built 21 prototype home pages from written briefs, over two days in November. They got the content closer, but I rejected every design. On the evening of 26 November I drew the page as a stack of boxes in Excalidraw, and the same evening an agent rebuilt the home page from it. The sketch pad I drew it on started life for something else.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "It started with a skills map"
      - type: "prose"
        markdown: |-
          I'd been building my own agent skills framework, taking my favourite parts of [poteto's pstack](https://github.com/cursor/plugins/tree/main/pstack) and [Matt Pocock's skills](https://github.com/mattpocock/skills) and trying to unify them. I wanted something memorable, so I could easily remember what each skill does and the order they work best in. Some of the ideas from my favourite game, Age of Empires, mapped well onto AI development, so the skills ended up with names like `/scout`, `/build-order` and `/siege`.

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
          It was a good proof of concept, but the canvas only knows about the scene in front of it. I kept having to fuss around getting the right files onto it at the right times.

          So I wrapped it in a small app, Sketchbook. The left-hand side lists the `_sketches` folders from the projects on my disk, and one click puts a sketch on the canvas. Sketchbook tracks which file is open and autosaves every few seconds, so when Claude edits the canvas through the MCP, the change lands in that file. If the canvas is suddenly wiped or swapped for a different drawing, autosave pauses rather than saving that over the sketch.

          Where I can, the sketches sit in the repo beside the code, so they're in git like everything else. This site's sketches are the exception; they sit in a folder just outside its public repo. Sketchbook itself is a Node server with no dependencies, and it lives in my tools and services library with the other local services I run, because I knew I'd use it a lot. It isn't public.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Talking over a drawing"
      - type: "prose"
        markdown: |-
          Now I make changes while chatting about them, and Claude updates the sketch with its own ideas. It organises things very neatly. It can also describe the scene and take a screenshot of the canvas, so it can check what it drew rather than assuming. On the skills project the agent updated the sketch in the same commits as the docs, so when the words moved, the picture caught up.
      - type: "image"
        width: "content"
        frame: "none"
        image:
          src: "../../assets/media/communicating-with-agents-through-a-sketch-pad/skills-tech-tree.avif"
          alt: "An Excalidraw tech tree of agent skills in five bands, Command, Plan, Build, Verify and Operate, each tile naming a skill and its model tier."
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Why the home page worked"
      - type: "prose"
        markdown: |-
          A sketch settles layout choices that a paragraph leaves open. Mine had a grid of twelve boxes for the clients I've worked with, round badges for the certifications and the package award, and a taller band for the things I've built. Written down, an agent has to guess those. I think that's a good part of why none of the 21 prototypes landed.
      - type: "image"
        width: "content"
        frame: "none"
        image:
          src: "../../assets/media/communicating-with-agents-through-a-sketch-pad/homepage-sketch.avif"
          alt: "Sketchbook with the home page sketch open: hand-drawn boxes, each holding rough notes for one section of the page, and a sidebar listing sketch folders."
      - type: "prose"
        markdown: |-
          My sketch had nine bands, from the opening question at the top to three closing lines at the bottom. Most of the text in it was rough notes; only those last three lines were close to final. Claude, working in [T3 Code](https://github.com/pingdotgg/t3code) (the app I run my coding agents in), read the sketch through the MCP, turned it into a band-by-band plan in a ticket, and built the page to match.

          The wording still needed a second pass after review that evening, which I'd expect from rough notes, and the look changed again in a site-wide redesign that went in two days later. The order didn't. The home page you can see now still has all nine bands in the order I drew them, with a few more added since.
      - type: "figures"
        width: "narrow"
        items:
          - title: "Prototypes from written briefs"
            value: "21"
            text: "Over two days in November. I rejected every design."
          - title: "Sketches"
            value: "1"
            text: "Drawn on the evening of 26 November, built the same evening."
          - title: "Bands in the sketch"
            value: "9"
            text: "Still on the home page, in the order I drew them."
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Draw the boxes"
      - type: "prose"
        markdown: |-
          When a page would take paragraphs to describe to an agent, draw the boxes instead. They don't need to be neat. Put the rough copy inside them, say which bits are final, and give the agent a live canvas with [mcp_excalidraw](https://github.com/yctimlin/mcp_excalidraw). It can export the scene to a `.excalidraw` file, so once the layout settles, the sketch goes in the repo with everything else.
---

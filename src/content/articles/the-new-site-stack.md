---
title: "The new site: the stack and why"
description: "What's in the rebuilt site: typed blocks, agents kept honest by checks, pages made for AI readers too, and how AI helps me write without losing my voice."
date: "2026-12-01"
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
advent:
  calendar: "aidvent-2026"
  day: 1
blocks:
  - type: "hero"
    variant: "plain"
    heading: "The new site: the stack and why"
    subheading: "What's in the rebuilt site: typed blocks, agents kept honest by checks, pages made for AI readers too, and how AI helps me write without losing my voice."
  - type: "body"
    surface: "default"
  - type: "cards"
    variant: "text"
    surface: "muted"
    columns: 2
    items:
      - title: "The AIdvent calendar"
        text: "Twenty-four short articles on building software with AI, one door a day until Christmas Eve."
        href: "/aidvent/"
        cta: "Open the calendar"
      - title: "xStatic for Umbraco"
        text: "The static site generator for Umbraco that my old site was built with, and that I still maintain."
        href: "/software/xstatic-for-umbraco/"
        cta: "Read more"
---

This site used to run on [xStatic](https://github.com/Mulliman/xStatic-for-Umbraco), the static site generator for Umbraco that I maintain, and the newest written article on it was from December 2022. Publishing one article meant logging into the CMS, building the page from components, then running a build and a deploy, and that was enough to stop me writing at all. So I've rebuilt it on [Astro](https://astro.build/) 7: Markdown files in a repo, built into static HTML. This first day of the calendar is about what's in it.

## Built from blocks

Every page is a list of blocks in its front matter, and every block has a schema (Zod), so the build fails if anyone, human or agent, writes a page the site can't render. Let an agent write HTML however it likes and every page comes out looking a bit different. With a fixed set of blocks, articles are quick to write and the site still looks like one site.

It also makes the fun pages cheap. The calendar you came from is one new block and a Christmas theme, and every colour on the site lives in one folder, so a theme is a file rather than a redesign.

## Agents did the building, checks do the reviewing

I built it with Claude Opus 5.5. Day to day I work in Antigravity and Claude Code, with OpenCode as a third option. Before it wrote any code, I spent a session being questioned about what the site was for, and the answers became a decisions record and a set of tickets. It worked from those, and it got the majority of the site across in pretty much one shot.

The repo is public, so it has to hold up. Every pull request runs axe against WCAG 2.2 AA on every page, plus Lighthouse budgets and HTML validation, and pnpm won't install a package version less than a week old. Agents merge their own code once every check is green, but anything touching content, hosting or the rules they follow waits for my approval.

## Made for people and for agents

Every page has a Markdown twin, which is what a language model would rather read than HTML, and the **Agent view** button at the bottom of each page flips it to that version. The footer also says who wrote the words: me, or "Sam + AI". This piece is the second kind. And if you're the sort of developer who opens the browser console on other people's sites, there's something in there for you.

## Writing with AI without losing my voice

Most of the AI in this calendar sits in the writing. I didn't want a model writing for me; I wanted the words to still sound like me. So I took my old articles and had it distil them into a skill: how I open a piece, the words I never use, British spellings, one dry joke at most. Every writing skill in my content workflow loads it before it touches a draft.

Each piece then goes the same way. I dictate the idea, the model asks clarifying questions until it knows what the piece is about, it drafts, and we adjust. A fact-check lists every claim and what backs it, which is how I found out my old site ran Umbraco 8, not the 7 I remembered. Then the site's article skill lays it out in blocks, and it's published when I merge it. The model isn't allowed to invent anything: if it doesn't know a version or a date, it leaves a gap and asks me.

## Give it a go

If you're building a site with agents, give them building blocks rather than a blank page. A fixed set of typed blocks, checked when the site builds, lets an agent write a page quickly without it looking like a different site.

The code is [on GitHub](https://github.com/Mulliman/sammullins.co.uk), and [the rest of this calendar](/aidvent/) is the real test of how quick it is to write for.

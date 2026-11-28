---
title: "The new site: the stack and why"
description: "Why I rebuilt this site on Astro rather than my own Umbraco tool, how agents built it, and how AI helps me write without losing my voice."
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
    subheading: "Why I rebuilt this site on Astro rather than my own Umbraco tool, how agents built it, and how AI helps me write without losing my voice."
  - type: "body"
    surface: "default"
  - type: "cards"
    variant: "text"
    surface: "muted"
    columns: 2
    items:
      - title: "The AIdvent calendar"
        text: "Twenty-four short articles on building software with AI, one door a day until Christmas Eve."
        href: "/aidvent-calendar/"
        cta: "Open the calendar"
      - title: "xStatic for Umbraco"
        text: "The static site generator for Umbraco that my old site was built with, and that I still maintain."
        href: "/software/xstatic-for-umbraco/"
        cta: "Read more"
---

I've maintained [xStatic](https://github.com/Mulliman/xStatic-for-Umbraco), a static site generator for Umbraco, for years. My own site was built with it, and yet the newest written article on it was from December 2022. That's not a great advert, so I've rebuilt it, and this first day of a 24-day advent calendar is about why the new one doesn't run on my own product.

## Too much ceremony for one article

Every article meant loading the site, logging into Umbraco, adding the components, styling them, putting them on the page and checking it all worked, then running the xStatic build and deploying it. That was enough friction to stop me writing at all, and that's before upgrading Umbraco. I never did: the site stayed on Umbraco 8, probably on the very first version of xStatic. I kept updating xStatic for the people who used it while not using it myself.

Umbraco could have done the job. It's good at what it's for, which is a team sharing a content environment, with permissions, workflow and logging. I don't share my site with anyone, so I didn't need any of that. The simplest tool for the job is normally a good principle, and for one person who mostly writes, that was [Astro](https://astro.build/) 7: Markdown files in a repo, with Astro components, built into static HTML.

## The first attempt stalled

This isn't the first go at a rebuild. My first attempt used the early Gemini 3 models, as a straight port of the old UIkit design, going through it one component at a time. It was hard work, and I made it harder by trying to keep the old style structure when it really needed rebuilding from the ground up. It got about a tenth of the way before the build broke: the content was in MDX, but the MDX integration was never installed, so only five pages came out. Porting the content across went even worse.

This time I used Claude Opus 5.5 and started fresh. Before it wrote any code, I spent a session being questioned about what the site was for, and the answers became a decisions record and a set of tickets. That's what it worked from. It got the majority of the site across in pretty much one shot. Most of the time since has gone on the aesthetic side, both the architecture behind the scenes and bringing the front end up to date for 2026, rather than on getting it to work at all.

## What I kept from Umbraco

The habit I kept is content architecture. Pages are built from blocks, and blocks can contain other blocks, which is what the banded sections on this site are. Each page is a list of blocks in its front matter, and every block has a schema (Zod), so the build fails if an agent writes a page the site can't render.

That matters more with agents than it did with people. Let an agent write the HTML however it likes and every page comes out looking a bit different. With a fixed set of blocks, articles are quick to write and the site still looks like one site. It also leaves room for pages that look completely different on purpose: the home page is a bit more snazzy, and this advent calendar gets its own theme, without rebuilding anything.

## The guardrails

The repo is public, so it has to hold up: every pull request runs axe against WCAG 2.2 AA on every page, plus Lighthouse budgets, and pnpm won't install a package version less than a week old. Agents work from tickets on branches and merge code themselves once every check is green, but anything touching content, hosting, CI or the rules still waits for my approval label.

## Writing with AI without losing my voice

The site was only half the friction. The other half was the writing, and that's where most of the AI in this calendar sits. I didn't want a model writing for me; I wanted the words to still sound like me. So I took what I'd already published, my old articles and my YouTube videos, and had it distil them into a voice guide: how I open a piece, the words I never use, British spellings, no em dashes, one dry joke at most. Every writing skill in my content workflow loads that guide before it touches a draft.

Each piece then goes the same way. I dictate the idea, usually rambling, and the model asks clarifying questions until it knows what the piece is actually about. It drafts, I push back, and we adjust. A fact-check lists every claim and what backs it, which is how I found out my old site ran Umbraco 8, not the 7 I remembered. Then the site's article skill lays the text out in blocks, it goes up as a pull request, and it's published when I merge it.

The rule underneath all of it is that the model can't invent anything. If it doesn't know a version or a date, it leaves a gap in square brackets and asks me.

## Give it a go

If you're rebuilding a site with agents, give them your building blocks rather than a blank page. With a fixed set of typed blocks, checked when the site builds, the agent can write a page quickly without it coming out looking like a different site.

The code is [on GitHub](https://github.com/Mulliman/sammullins.co.uk), and [the rest of this calendar](/aidvent-calendar/) is the first real test of how quick it is to write for.

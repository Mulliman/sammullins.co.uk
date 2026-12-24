---
title: "Nothing really matters"
description: "My AI skills are out of date already. What the latest models can do, what that means for developers, and why I'm making more than ever."
date: "2026-12-24"
cover:
  src: "../../assets/media/nothing-really-matters/cover.avif"
  alt: "AIdvent 2026 Day 24. Nothing really matters. Four robots with 1970s hair and glowing visors for eyes, arranged in a diamond against black."
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
advent:
  calendar: "aidvent-2026"
  day: 24
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Nothing really matters"
    subheading: "My AI skills are out of date already. What the latest models can do, what that means for developers, and why I'm making more than ever."
    logo:
      src: "../../assets/media/nothing-really-matters/header-emblem.avif"
      alt: ""
      decorative: true
    image:
      src: "../../assets/media/nothing-really-matters/header-backdrop.avif"
      alt: ""
      decorative: true
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          I've been working on my AI skills pretty much every night. I've built side projects, watched the videos, and written an article nearly every day this month. Even so, my skills are already out of date.
      - type: "prose"
        markdown: |-
          At the same time, beginners seem to be able to do more and more. xQc, a streamer, has spent December [building a Roblox game live](https://dominikgronkiewicz.com/blog/xqc-vibe-coded-roblox-game/). He describes what he wants, a swarm of agents writes it, and over 80,000 people were watching at its peak. As of mid-December it hadn't been released, but he got a long way without writing the code himself.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "image"
        width: "content"
        frame: "soft"
        image:
          src: "../../assets/media/nothing-really-matters/section-champions.avif"
          alt: "A podium: a robot wears the crown in first place, with two people in second and third."
      - type: "statement"
        lines: ["We ~~are~~ were the champions"]
      - type: "intro"
        heading: "When developers were the critical path"
      - type: "prose"
        markdown: |-
          For most of my 15 years in web development, nothing got built until a developer built it. You could have the idea, the design, and the budget, but it all queued up behind the people who could write the code. It took years to get good at, and that made it a safe, well-respected job.

          Simon Willison [listed what engineers do](https://simonwillison.net/2026/Nov/29/lennys-podcast/) in November: working out what's possible, what's a good idea, and how to make it fast and secure. He said the only part that's "sort of fading away" is typing out the code. It's also the part that used to keep everyone else out.
  - type: "section"
    surface: "default"
    blocks:
      - type: "image"
        width: "content"
        frame: "soft"
        image:
          src: "../../assets/media/nothing-really-matters/section-dust.avif"
          alt: "A row of dominoes falling: code, a tick for testing, a mouse pointer and connected agents, with a light bulb still standing at the end."
      - type: "intro"
        heading: "Another one bites the dust: a skill a month"
      - type: "indexList"
        variant: "numbered"
        width: "narrow"
        items:
          - title: "Coding went first"
            text: "I'd never written any Rust, and I still [ported Prosodic to it](/articles/rewriting-prosodic-in-rust/), a poetry library written in Python."
          - title: "Then testing"
            text: "My first 11 [browser tests for xStatic](/articles/layered-testing-for-an-umbraco-package/) took most of a weekend. This month Claire Vo, who hosts the How I AI podcast, [left Opus 5.6 running overnight](https://www.lennysnewsletter.com/p/how-i-ai-opus-56-and-sonnet-56-review). It took her platform from 967 passing tests to 1,235, although it also rewrote 27 courses without asking."
          - title: "Then the manual checks"
            text: "She also had GPT-6.3 Astra [click through her app for nearly two hours](https://www.lennysnewsletter.com/p/how-i-ai-gpt-63-astra-review-how), finding bugs as it went."
          - title: "Now it's managing the agents"
            text: "I wrote about [my skill for delegating work](/articles/delegate-and-cross-check-skills/) on day 8, and I don't really use it any more, because [T3 Code](https://t3.codes), the app I run my agents in, handles it fine."
  - type: "section"
    surface: "muted"
    blocks:
      - type: "image"
        width: "content"
        frame: "soft"
        image:
          src: "../../assets/media/nothing-really-matters/section-magic.avif"
          alt: "A robot with curly hair rising out of a top hat, next to a magic wand and stars."
      - type: "intro"
        heading: "A kind of magic: what the latest models can do"
      - type: "prose"
        markdown: |-
          The things I'm seeing people do with the latest models are crazy. Ethan Mollick, a professor who writes about AI, asked Opus 5.6 for [a film of The Call of Cthulhu](https://www.oneusefulthing.org/p/machines-i-built-in-my-sleep) made only with code, and got 49 minutes of it. He also asked for a game that mixes history and genre, and about three and a half hours later he was playing one where changing the year changes the rules. He says they're toys with flaws, and the film would have cost about $4,000 at API prices, but he never had to touch the code.

          GPT-6.3 Astra can work out what you typed from the sound of your keyboard. In [one set of tests](https://maxintel.org/astra-viral-osint-demos-tested-2026.html) it got a 307-character paragraph exactly right, after five minutes of practice on the same person's typing. The lip reading you may have seen didn't hold up; it failed that test and made most of the words up.

          Then there's the maths. In November, an Anthropic mathematician used an internal version of Claude to prove the Riemann hypothesis, which had been open since 1859. The people who maintain the proof-checking software have [full confidence in it](https://leanprover-community.github.io/blog/posts/riemann-hypothesis/). Quanta has reported [several more big results](https://www.quantamagazine.org/the-ai-avalanche-continues-to-sweep-over-math-20261211/) in December, although some of those proofs hadn't been shared yet.

          It isn't slowing down either. METR, a research group that tests AI models, measures the length of coding and research task they can finish half the time, based on how long it would take a person. That's [doubling roughly every 3.6 months](https://metr.org/blog/2026-11-20-q4-2026-capability-update/). If you just carry the line on, which METR itself calls naive, it reaches 200 hours by July 2027. That's five working weeks.
      - type: "image"
        width: "content"
        frame: "soft"
        image:
          src: "../../assets/media/nothing-really-matters/growth-chart.avif"
          alt: "Chart of the length of task the best AI model could finish from 2023 to 2026, with a straight line, a quadratic curve and an exponential curve fitted up to April 2026. GPT-6 Astra and Opus 5.5 land at about 40 hours in September, above all three."
        caption: "Drawn from [METR's published data](https://metr.org/assets/benchmark_results_1_1.yaml)."
      - type: "prose"
        markdown: |-
          The scary thing is that the labs have better models than the ones we can use. METR spent 11 weeks [inside Anthropic](https://metr.org/blog/2026-11-05-anthropic-ai-rd-acceleration-assessment/) this autumn, and its report covers models that hadn't been released. It thinks they were improving at around twice the old rate, and guesses that about 80% of the speed-up was down to AI. It's not certain about either number, and Anthropic redacted a lot of the evidence. For now, the report says AI is mostly assisting the researchers rather than working on its own, but it saw signs that could change soon.
  - type: "section"
    surface: "default"
    blocks:
      - type: "image"
        width: "content"
        frame: "soft"
        image:
          src: "../../assets/media/nothing-really-matters/section-pressure.avif"
          alt: "A pressure gauge marked with a code symbol, its needle in the red and steam escaping from both sides."
      - type: "intro"
        heading: "Under pressure: what it's doing to our jobs"
      - type: "prose"
        markdown: |-
          On [Indeed's index](https://fred.stlouisfed.org/series/IHLIDXGBTPSOFTDEVE), UK adverts for software developers were at 62 on 11 December, where 100 is February 2020. That's only slightly down on last Christmas, but it's about a third of the 2022 peak.

          What the adverts ask for is changing much faster. The share of UK and US ones that mention agentic AI [went from 5% to 12.5%](https://dealroom.co/news/183478-agentic-ai-now-in-one-in-eight-us-uk-software-job-ads-indeed/) between January and November, and senior UK roles that mention it are reported to pay a lot more.

          It could be hardest on people starting out. Mollick makes the point that you become an expert by doing exactly the kind of work we're now handing to AI. If companies stop paying juniors to do it, they'll run out of experts later.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "image"
        width: "content"
        frame: "soft"
        image:
          src: "../../assets/media/nothing-really-matters/section-show.avif"
          alt: "A person at a microphone in a spotlight, on a stage framed by red curtains."
      - type: "intro"
        heading: "The show must go on: where we go from here"
      - type: "prose"
        markdown: |-
          We can't change this, so we need to adapt. The hopeful argument is the Jevons paradox. In the 1860s, William Stanley Jevons noticed that more efficient steam engines didn't save coal. They made coal worth using in more places, so Britain burned more of it. If software gets much cheaper to make, we might want a lot more of it.

          There are some early signs, although they're mixed. In the US, [developer adverts](https://fred.stlouisfed.org/series/IHLIDXUSTPSOFTDEVE) are up about 30% since Claude Code launched in February 2025, while [job adverts overall](https://fred.stlouisfed.org/series/IHLIDXUS) are slightly down. UK developer adverts are up about 11% over the same time, but all of that came before this year. None of it proves AI is the cause, but the US government still expects [10% more jobs for developers and testers](https://www.bls.gov/ooh/computer-and-information-technology/software-developers.htm) by 2035.

          The gaps in what agents can do are a good clue about what to work on:
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "Judgement"
            text: "METR found that models usually match or beat skilled people at coding, but appear to have worse judgement when there's no clear way to score the result."
          - title: "Deciding what to build"
            text: "The write-up of Vo's [Astra review](https://www.lennysnewsletter.com/p/how-i-ai-gpt-63-astra-review-how) calls it \"an exceptional engineer and a poor product strategist\"."
          - title: "Taste"
            text: "I rejected 21 home pages for this site before [a sketch of some boxes](/articles/communicating-with-agents-through-a-sketch-pad/) sorted it out."
          - title: "Security and systems thinking"
            text: "Someone still has to understand how it all fits together, and answer for it when it breaks."
      - type: "prose"
        markdown: |-
          That's what I'd keep from this month's articles too. The tools in them will date, but the testing, the checking, and the design decisions should last a lot longer.

          I think the new markets are the ideas that were never worth a developer's time. [A wiki of our twins' school emails](/articles/local-ai-for-family-data/) has an audience of two parents. [Our book scanner](/articles/scanning-books-from-a-photo/) is for adding picture books to one website while you're stood in a shop. One step up from those, there must be a lot of small groups of people with a problem nobody has ever built software for. I'm planning a project of my own, called Surrounded by Stories, that isn't just a website.
  - type: "section"
    surface: "default"
    blocks:
      - type: "image"
        width: "content"
        frame: "soft"
        image:
          src: "../../assets/media/nothing-really-matters/section-forever.avif"
          alt: "An hourglass filled with golden sand and a code symbol, between a person and a robot."
      - type: "intro"
        heading: "Who wants to dev forever?"
      - type: "prose"
        markdown: |-
          I've often wondered whether I truly loved software development, or whether it was just the most effective way to be creative with the skills I had. I still feel attached to web development, and after 15 years that's hard to transition out of.

          But outside of work, I've been more productive in the last six months than ever before. I no longer have to be in deep focus to make progress, which is just as well, because deep focus is impossible with some rather demanding four-year-old twins.

          So maybe it was the making that I loved, and I've got more of that now, not less.
  - type: "intro"
    surface: "muted"
    lead: "If there's an idea you gave up on because you never had the time, or never had the skills, Christmas is a good time to dig it out and see how far you get. Merry Christmas!"
    cta:
      label: "Open the AIdvent calendar"
      href: "/aidvent/"
---

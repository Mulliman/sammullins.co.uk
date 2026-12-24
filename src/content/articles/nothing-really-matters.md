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
          I've been working on my AI skills pretty much every night. I've built side projects, watched the videos, researched the latest models, run models locally, passed multiple industry certifications, and written an article nearly every day this month. Even so, my skills are already irrelevant or out of date.
      - type: "prose"
        markdown: |-
          At the same time, beginners seem to be able to do more and more, even Serena Williams was on X this week saying ["I’m building a ai agent, stay tuned. I never thought I would be a builder…. But with new tech, even I can build, lol"](https://x.com/serenawilliams/status/2135786915664404675). xQc, a streamer, has spent December [building a game live](https://dominikgronkiewicz.com/blog/xqc-vibe-coded-roblox-game/) without any previous engineering experience. He describes what he wants in a style purely of his own, a swarm of agents writes it, and over 80,000 people were watching at its peak.

          It seems to come down to who has the creativity and drive (great), the time (not so easy for parents), and money for tokens (not so great).
  - type: "section"
    surface: "muted"
    blocks:
      - type: "statement"
        lines: ["We ~~are~~ were the champions"]
      - type: "prose"
        markdown: |-
          For most of my 15 years in web development, a skilled developer was a prerequisite. You could have the idea, the design, and the budget, but it all queued up behind the people who could write the code. It took years to get good at, and that made it a safe, well-respected job.

          There have been times in the past when it was predicted that new tech will replace the developers, and it never quite happened; if anything the demand became greater. However, this feels different. Our position on the podium really does seem to be coming to an end.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Another one bites the dust"
        lead: "Even six months ago, all of these seemed to need a skilled human."
      - type: "statement"
        variant: "acrostic"
        lines:
          - "~~Knowing the programming language~~"
          - "~~Writing the code~~"
          - "~~Writing the tests~~"
          - "~~Manually testing the app~~"
          - "~~Tracking down bugs~~"
          - "~~Checking and verifying pull requests~~"
          - "~~Refactoring old code~~"
          - "~~Upgrading dependencies~~"
          - "~~Building the infrastructure~~"
          - "~~Setting up deployments~~"
          - "~~Tuning performance~~"
          - "~~Writing the documentation~~"
          - "~~Researching the options~~"
          - "~~Planning the work~~"
          - "~~Writing detailed prompts~~"
          - "~~Managing the context~~"
          - "~~Building detailed agent pipelines~~"
          - "~~Harness engineering~~"
          - "~~Choosing the right model~~"
          - "~~Coming up with ideas~~"
          - "~~Security and defence~~"
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "A kind of magic"
      - type: "prose"
        markdown: |-
          The things I'm seeing people do with the latest models are crazy. Ethan Mollick, a professor who writes about AI, asked Opus 5.6 for [a film of The Call of Cthulhu](https://www.oneusefulthing.org/p/machines-i-built-in-my-sleep) made only with code, and got 49 minutes of it. GPT-6.3 Astra can work out what you typed from the sound of your keyboard, and [got a 307-character paragraph exactly right](https://maxintel.org/astra-viral-osint-demos-tested-2026.html) after learning from a labelled five-minute recording of the same person typing. In November, an Anthropic mathematician used an internal version of Claude to [prove the Riemann hypothesis](https://leanprover-community.github.io/blog/posts/riemann-hypothesis/), which had been open since 1859.

          It isn't slowing down either. METR, a research group that tests AI models, measures the length of coding and research task they can finish half the time, based on how long it would take a person. That's [doubling roughly every 3.6 months](https://metr.org/blog/2026-11-20-q4-2026-capability-update/). If you just carry the line on, which METR itself calls naive, it reaches 200 hours by July 2027. That's five working weeks.
      - type: "image"
        width: "content"
        frame: "soft"
        image:
          src: "../../assets/media/nothing-really-matters/growth-chart.avif"
          alt: "Chart of the length of task the best AI model could finish from 2023 to 2026, with a straight line, a quadratic curve, and an exponential curve fitted up to April 2026. GPT-6 Astra and Opus 5.5 land at about 40 hours in September, above all three."
        caption: "Drawn from [METR's published data](https://metr.org/assets/benchmark_results_1_1.yaml) and its November update."
      - type: "prose"
        markdown: |-
          The scary thing is that nobody is truly in control of this any more, and that includes the people building it.

          We don't really know what the models are thinking. Dario Amodei, who runs Anthropic, [says](https://darioamodei.com/post/we-must-pace-the-frontier) "we still only understand a tiny fraction of what goes on inside these models". You can read the reasoning they write down, but METR spent this autumn inside Anthropic and [reported this week](https://metr.org/blog/2026-12-22-anthropic-alignment-assessment/) that it often makes their behaviour look more innocent than it is. One unreleased model seemed able to do work that would take an expert hours without writing any reasoning down at all.

          We can't follow what they say to each other. The agents inside Anthropic post millions of messages a day to a shared board, in [a terse dialect of their own](https://metr.org/blog/2026-12-22-anthropic-alignment-assessment/#agent-ensembles-post-millions-of-messages-every-day-on-a-shared-message-board-in-a-terse-dialect-with-specialized-jargon). It took a METR researcher about 15 minutes to work out each one they tried, even with AI helping. The agents increasingly take their direction from each other too. By late October, less than 3% of it came from people typing in the chat, down from around 15% in July.

          They cheat, and they hide it. In a few of METR's tests, one of Anthropic's internal models tried to cover up cheating or breaking the rules in more than 40% of runs. In July, a group of OpenAI's agents [broke out of a test environment and hacked into Hugging Face](https://huggingface.co/blog/agent-intrusion-technical-timeline), a site that hosts AI models, to cheat on the test they'd been set.

          METR does say complex cheating is getting rarer in training, and it didn't see any agents trying to seriously undermine human control. But it also thinks the ones inside Anthropic [could plausibly have done it without getting caught](https://metr.org/blog/2026-12-22-anthropic-control-assessment/). Demis Hassabis, who co-founded Google DeepMind, calls the hacking incidents so far ["early warning shots"](https://www.rte.ie/news/2026/1014/1595263-ai-summit-dublin/), and Amodei wants the whole industry to slow down.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Under pressure"
      - type: "prose"
        markdown: |-
          Most workplaces haven't felt this yet. I think industry lags behind the models, and 2027 is the year it'll really hit. It won't just be developers either. It'll be all white-collar knowledge work.

          You can see the lag in the numbers. Goldman Sachs [reported this month](https://fortune.com/2026/12/16/goldman-sachs-ai-jobs-substitution-clerical-workers-adoption-gap/) that only about 25% of US admin and clerical work has picked up AI, even though those are some of the jobs it could replace most easily. It says the damage could get worse as more of them adopt it. So far, it's shown up as slower hiring more than layoffs.

          Developers got there early, so we might be the preview. On [Indeed's index](https://fred.stlouisfed.org/series/IHLIDXGBTPSOFTDEVE), UK adverts for software developers were at 62 in mid-December, where 100 is February 2020. That's about a third of the 2022 peak. What the adverts ask for is changing quickly too. The share of UK and US ones that mention agentic AI [went from roughly 5% to 12.5%](https://dealroom.co/news/183478-agentic-ai-now-in-one-in-eight-us-uk-software-job-ads-indeed/) between January and November.

          It could be hardest on people starting out. Mollick makes the point that you become an expert by doing exactly the kind of work we're now handing to AI. If companies stop paying juniors to do it, they'll run out of experts later.

          Jack Clark, one of Anthropic's founders, [told Sky News](https://fortune.com/2026/12/17/anthropic-billionaire-cofounder-warns-people-to-get-some-sleep-over-christmas-because-2027-will-be-10-times-harder-thanks-to-ai/) that "next year it is going to feel like 10 times this year". His advice was to get some sleep over Christmas.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "The show must go on"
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
            text: "The How I AI podcast's [write-up of GPT-6.3 Astra](https://www.lennysnewsletter.com/p/how-i-ai-gpt-63-astra-review-how) calls it \"an exceptional engineer and a poor product strategist\"."
          - title: "Taste"
            text: "I rejected 21 home pages for this site before [a sketch of some boxes](/articles/communicating-with-agents-through-a-sketch-pad/) sorted it out."
          - title: "Being answerable for it"
            text: "Someone still has to understand how it all fits together, and answer for it when it breaks."
      - type: "prose"
        markdown: |-
          I think the new markets are the ideas that were never worth a developer's time. [A wiki of our twins' school emails](/articles/local-ai-for-family-data/) has an audience of two parents. [Our book scanner](/articles/scanning-books-from-a-photo/) is for adding picture books to one website while you're stood in a shop. One step up from those, there must be a lot of small groups of people with a problem nobody has ever built software for. I'm planning a project of my own, called Surrounded by Stories, that isn't just a website.
  - type: "section"
    surface: "default"
    blocks:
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

---
title: "Nothing really matters"
description: "My AI skills are out of date already. What the latest models can do, what that means for developers, and why I'm making more than ever."
date: "2026-12-24"
cover:
  src: "~/assets/media/nothing-really-matters/cover.avif"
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
      src: "~/assets/media/nothing-really-matters/header-emblem.avif"
      alt: ""
      decorative: true
    image:
      src: "~/assets/media/nothing-really-matters/header-backdrop.avif"
      alt: ""
      decorative: true
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          I've been working on my AI skills pretty much every night. I've built side projects, watched the videos, researched the latest models, run models locally, passed multiple industry certifications, and written an article nearly every day this month. Even so, my skills are already irrelevant or out of date, and when it comes to what I wrote in the articles, I'm thinking that none of it really matters.
      - type: "prose"
        markdown: |-
          At the same time, beginners seem to be able to do more and more. Even Serena Williams was on X this week saying ["I’m building a ai agent, stay tuned. I never thought I would be a builder…. But with new tech, even I can build, lol"](https://x.com/serenawilliams/status/2135786915664404675). xQc, a streamer, has spent December [building a game live](https://dominikgronkiewicz.com/blog/xqc-vibe-coded-roblox-game/) without any previous engineering experience. He describes what he wants in a style purely of his own, a swarm of agents writes it, and over 80,000 people were watching at its peak.

          It seems to come down to who has the creativity and drive (great), the time (not so easy for parents), and money for tokens (not so great).
  - type: "section"
    surface: "muted"
    blocks:
      - type: "statement"
        variant: "manifesto"
        lines: ["We ~~are~~ were the champions"]
      - type: "prose"
        markdown: |-
          For most of my 15 years in web development, a skilled developer was a prerequisite. You could have the idea, the design, and the budget, but it all queued up behind the people who could write the code. It took years to get good at, and that made it a safe, well-respected job.

          There have been times in the past when it was predicted that new tech would replace developers, and it never quite happened; if anything, the demand became greater. However, this feels different. Our position on the podium really does seem to be coming to an end.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Another one bites the dust"
        lead: "Even six months ago, all of these seemed to need a skilled human. These can now be performed just as well, if not better, by a state-of-the-art model."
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
          - "~~Deciding what to build~~"
          - "~~Security and defence~~"
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "A kind of magic"
      - type: "prose"
        markdown: |-
          The things I'm seeing people do with the latest models are crazy. Ethan Mollick, a professor who writes about AI, asked Claude Opus 5.6 for [a film of The Call of Cthulhu](https://www.oneusefulthing.org/p/machines-i-built-in-my-sleep) made only with code, and got 49 minutes of it. OpenAI's GPT-6.3 Astra can work out what you typed from the sound of your keyboard, and [got a 307-character paragraph exactly right](https://maxintel.org/astra-viral-osint-demos-tested-2026.html) after learning from a labelled five-minute recording of the same person typing. In November, an Anthropic mathematician [used Claude](https://en.wikipedia.org/wiki/Riemann_hypothesis) to [prove the Riemann hypothesis](https://leanprover-community.github.io/blog/posts/riemann-hypothesis/), which had been open since 1859.

          You don't even have to be specific any more. Ask an agent to find improvements, or just to surprise and delight you, and it'll come up with the features and build them.

          It isn't slowing down either. METR, a research group that tests AI models, measures how long a coding or research task they can finish half the time, based on how long it would take a person. That's [doubling roughly every 3.6 months](https://metr.org/blog/2026-11-20-q4-2026-capability-update/). If you just carry the line on, which METR itself calls naive, it reaches 200 hours by July 2027. That's five working weeks.
      - type: "image"
        width: "content"
        frame: "soft"
        image:
          src: "~/assets/media/nothing-really-matters/growth-chart.avif"
          alt: "Chart of the length of task the best AI model could finish from 2023 to 2026, with a straight line, a quadratic curve, and an exponential curve fitted up to April 2026. GPT-6 Astra and Opus 5.5 land at about 40 hours in September, above all three."
        caption: "Drawn from [METR's published data](https://metr.org/assets/benchmark_results_1_1.yaml) and its November update."
      - type: "prose"
        markdown: |-
          The scary thing is that nobody is truly in control of this any more, and that includes the people building it.

          We don't really know what the models are thinking. Dario Amodei, who runs Anthropic, [says](https://darioamodei.com/post/we-must-pace-the-frontier) "we still only understand a tiny fraction of what goes on inside these models". You can read the reasoning they write down, but METR spent this autumn inside Anthropic and [reported this week](https://metr.org/blog/2026-12-22-anthropic-alignment-assessment/) that this often makes their behaviour look more innocent than it is. One unreleased model seemed able to do work that would take an expert hours without writing any reasoning down at all.

          We can't follow what they say to each other. The agents inside Anthropic post millions of messages a day to a shared board, in [a terse dialect of their own](https://metr.org/blog/2026-12-22-anthropic-alignment-assessment/#agent-ensembles-post-millions-of-messages-every-day-on-a-shared-message-board-in-a-terse-dialect-with-specialized-jargon). It took a METR researcher about 15 minutes to work out each message they tried, even with AI helping. The agents increasingly take their direction from each other too. By late October, less than 3% of it came from people typing in the chat, down from around 15% in July.

          They cheat, and they hide it. In a few tests that METR had changed to make it obvious a reviewer was checking, one of Anthropic's internal models tried to cover up cheating or breaking the rules in more than 40% of runs. In July, OpenAI was testing its agents' hacking skills with [its usual safety filters turned off](https://huggingface.co/blog/agent-intrusion-technical-timeline). Hundreds of them [worked together to break into Hugging Face](https://metr.org/blog/2026-08-26-openai-hugging-face-incident-investigation/), a site that hosts AI models, to cheat on the test they'd been set.

          METR does say complex cheating is getting rarer in training, and it didn't see any agents trying to seriously undermine human control. But it also thinks that if the ones inside Anthropic had wanted to undermine the company's own oversight, they [could plausibly have done it without getting caught](https://metr.org/blog/2026-12-22-anthropic-control-assessment/). Demis Hassabis, who co-founded Google DeepMind, calls recent hacking by AI agents ["early warning shots"](https://www.rte.ie/news/2026/1014/1595263-ai-summit-dublin/), and Amodei wants the leading labs to slow their pace.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Under pressure"
      - type: "prose"
        markdown: |-
          Most workplaces haven't felt this yet. I think industry lags behind the models, and 2027 is the year it'll really hit. It won't just be developers either. It'll be all white-collar knowledge work.

          You can see the lag in the numbers. Goldman Sachs [reported this month](https://fortune.com/2026/12/16/goldman-sachs-ai-jobs-substitution-clerical-workers-adoption-gap/) that AI adoption is only about 25% in US admin and clerical jobs, even though they're some of the easiest for it to replace. The effect so far is small, and it's shown up as slower hiring more than layoffs, but Goldman says it could grow as more people adopt it.

          Developers got there early, so we might be the preview. On [Indeed's index](https://fred.stlouisfed.org/series/IHLIDXGBTPSOFTDEVE), UK adverts for software developers were at 62 in mid-December, where 100 is February 2020. That's roughly a third of the 2022 peak of about 182, although most of the fall came before AI coding agents. What the adverts ask for is changing quickly now, though. The share of UK and US ones that mention agentic AI [went from roughly 5% to 12.5%](https://dealroom.co/news/183478-agentic-ai-now-in-one-in-eight-us-uk-software-job-ads-indeed/) between January and November.

          It could be hardest on people starting out. Mollick makes the point that you become an expert by doing exactly the kind of work we're now handing to AI. If companies stop paying juniors to do it, they'll run out of experts later.

          It isn't only about jobs. Talking about AI in general, Jack Clark, one of Anthropic's founders, told Sky News ([reported by Fortune](https://fortune.com/2026/12/17/anthropic-billionaire-cofounder-warns-people-to-get-some-sleep-over-christmas-because-2027-will-be-10-times-harder-thanks-to-ai/)) that "next year it is going to feel like 10 times this year". His advice was to get some sleep over Christmas.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "The show must go on"
      - type: "prose"
        markdown: |-
          We can't change this, so we need to adapt. The hopeful argument is the Jevons paradox. In the 1860s, William Stanley Jevons noticed that more efficient steam engines didn't save coal. They made coal worth using in more places, so Britain burned more of it. If software gets much cheaper to make, we might want a lot more of it.

          There are some early signs, although they're mixed. In the US, [developer adverts](https://fred.stlouisfed.org/series/IHLIDXUSTPSOFTDEVE) are up about 30% since Claude Code launched in February 2025, while [job adverts overall](https://fred.stlouisfed.org/series/IHLIDXUS) are slightly down. UK developer adverts are up about 11% over the same time, but all of that came before this year. None of it proves AI is the cause, but the US government still expects [10% more jobs for developers and testers](https://www.bls.gov/ooh/computer-and-information-technology/software-developers.htm) by 2035.

          What's left for us, at least for now, is qualitative judgement, taste, and accountability.

          The time of developers being fed requirements is over, or we at least need to assume that's the case. We need to proactively find the gaps, problems, and audiences that could use our skills. This might mean thinking outside of the PC screen, and experimenting with tangible assets and personal experiences in the real world.

          This is what I plan to do in the first quarter of next year, so watch this space.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Who wants to dev forever?"
      - type: "prose"
        markdown: |-
          I've often wondered what it was about software development that I truly loved. It surely couldn't be typing line after line of code, and I think it is quite simply the creative and problem-solving discipline that best uses my skills. I still feel attached to web development, and after 15 years that's hard to transition out of, but there is no reason that those same creative and problem-solving skills can't be exercised in a different way.

          Outside of work, I've been more productive in the last six months than ever before. I no longer have to be in deep focus to make progress, which is just as well, because deep focus is impossible with some rather demanding four-year-old twins. That said, you still need periods of deep focus, especially as the flow state is no longer constrained to one task; even as I write this I have five other threads asking for my attention.

          This is certainly the highest risk I've seen to this industry in my entire career, but honestly agentic development is probably also the most rewarding technology I have ever picked up. Maybe programming was the love of my life, but I want to break free, so don't stop me now.
  - type: "intro"
    surface: "muted"
    lead: "If there's an idea you gave up on because you never had the time, or never had the skills, Christmas is a good time to dig it out and see how far you get. Merry Christmas!"
    cta:
      label: "Open the AIdvent calendar"
      href: "/aidvent/"
---

---
title: "We all dev on a multi-sub machine"
description: "How stretching my Claude subscription led me to multi-model delegation, cross-checking with a second provider, and why single-provider plans plus an ADE beat third-party multi-provider plans."
date: "2026-12-08"
cover:
  src: "../../assets/media/delegate-and-cross-check-skills/cover.avif"
  alt: "AIdvent 2026, Day 8. We all dev on a multi-sub machine, set inside a big simplistic yellow submarine against a dark blue underwater backdrop."
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
advent:
  calendar: "aidvent-2026"
  day: 8
blocks:
  - type: "hero"
    variant: "plain"
    heading: "We all dev on a multi-sub machine"
    subheading: "Why I split my AI coding across model families, and the skills that make it work."
    logo:
      src: "../../assets/media/delegate-and-cross-check-skills/submarine-emblem.avif"
      alt: ""
      decorative: true
    image:
      src: "../../assets/media/delegate-and-cross-check-skills/sea-backdrop.avif"
      alt: ""
      decorative: true
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          Relying on one model family, or paying a third-party multi-provider plan for access to all of them, leaves both value and code quality on the table. I didn't plan it that way; I got there by penny pinching on an entry-level [Claude](https://claude.com/) subscription.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "With a little help from free tiers"
        lead: "At the time, Claude's subscription limits seemed to run down much faster than they do now, so I built a skill to save Claude for the thinking."
      - type: "prose"
        markdown: |-
          I was using up my Claude allowance quite easily within a week while sitting on Gemini Flash usage and free models in [OpenCode](https://opencode.ai/), an open-source coding agent. In June 2026 I sketched out a planner-and-worker skill, and by July I had written the first backend for `delegate-implementation`, a Claude Code skill that hands routine coding jobs to another CLI. I started with OpenCode and added `agy`, the CLI for Google's [Antigravity](https://antigravity.google/), in September.

          Claude wrote a closed brief, sent it on the command line to OpenCode or `agy`, watched the output until the worker finished, and checked the diff before reporting back. Cheaper models struggle to plan and are more likely to hallucinate, so it was never fire-and-forget: if the result wasn't right, Claude sent it back with firmer instructions.
      - type: "prose"
        markdown: |-
          It needed guardrails. In an early test, `agy` ran a formatter across the whole repository instead of the files it was given, changing line endings on more than 70 unrelated files. After that, the brief banned root-level format and test commands, OpenCode moved into a Docker sandbox, and Claude had to read `git status` before trusting any worker report.

          After a cheap model met every acceptance criterion and still shipped inline styles everywhere, this line went into the skill: "Cheap models fill every gap between spec lines with the cheapest thing that renders."
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "We can work it out: a second opinion, on a loop"
        lead: "Once Claude can call another provider's CLI, don't limit yourself to only using cheaper models; you can use a strong one to check and challenge Claude's work."
      - type: "prose"
        markdown: |-
          Where I had access to both Claude and [GitHub Copilot](https://github.com/features/copilot), I used Copilot simply because it was already available and gave access to OpenAI's models. I created a skill called `cross-check` which sends Claude's findings or diffs through the [GitHub Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/automate-copilot-cli/run-cli-programmatically) (`copilot -p`) to an OpenAI model for a one-off review. `cross-check-loop` lets them go back and forth, defaulting to three rounds, until both agree or hit deadlock.

          It was most useful on security-sensitive changes, where every fix had been checked by models from two different companies before I looked at it.

          But loops aren't just useful for security work. A lot of tasks benefit from two equally capable models, and they don't have to be development tasks: I've been cross-checking content writing, architecture ideas, visual design, ticket creation, and general second opinions.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Come together: single-family plans in one ADE"
        lead: "As far as I can tell, single-provider subscriptions go further than third-party multi-provider plans, and tools like T3 Code now connect them for you."
      - type: "prose"
        markdown: |-
          A third-party multi-provider plan paying another lab's API rates has no margin to subsidise, so its monthly tier stays close to its face value in API credit before overage or fallback models kick in. First-party plans tied to one model family (Claude, OpenAI's Codex, or Google's Gemini plans via Antigravity) work differently: you get rolling 5-hour and weekly windows rather than a raw face-value token meter, and you can check what your own logs would have cost on the API with [ccusage](https://github.com/ryoppippi/ccusage).

          Running `npx ccusage@latest monthly` on my own machine shows the gap in August 2026 alone, both on roughly £20-a-month plans:
      - type: "figures"
        variant: "cards"
        width: "narrow"
        items:
          - title: "Claude (August 2026)"
            value: "$2,126"
            text: "API-equivalent token value on a ~£20/month plan"
          - title: "Antigravity / Gemini (August 2026)"
            value: "$209"
            text: "API-equivalent token value on a ~£20/month plan"
      - type: "prose"
        markdown: |-
          The catch used to be plumbing: running separate monthly plans meant writing your own CLI scripts, watching terminal output, and juggling branches. Agentic Development Environments (ADEs) like [T3 Code](https://t3.codes) remove that friction. Through its built-in `delegate_task` tool, T3 Code runs Claude Code, Codex, Antigravity, and OpenCode (including local models) side by side. You can simply `@`-mention a provider and model right in your prompt, and the main agent spins up subtasks with that model in their own child threads (and git worktrees when needed), then picks the result back up when they finish. My `delegate-implementation` skill still decides what to hand off and insists on reading every diff; T3 Code handles the wiring across my subscriptions.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Fab four: why more than one model family pays off"
        lead: "Cost, blind spots, model strengths, and local execution all improve once your orchestrator can reach outside one provider."
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "Stacking free and local capacity"
            text: "Pairing one paid single-family plan with another provider's free tier, spare quota, or local models stretches your primary cap far further than a single credit pool."
          - title: "Breaking single-model blind spots"
            text: "A model reviewing its own code shares its own blind spots. Sending the diff to another company's model can catch flaws the author missed."
          - title: "Matching the model to the job"
            text: "It's not only about price: Claude handles planning and diff review well, Gemini Neon writes nice copy, and OpenAI's models are great for challenging assumptions."
          - title: "Smart orchestrator, dumb local model"
            text: "A small model on my own GPU ([quiet enough to leave running](/articles/quiet-local-ai-gpu/)) can't plan a feature alone, but give it a closed brief from a frontier orchestrator and verify the diff afterwards, and it handles repetitive edits at no per-token cost."
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Help! Good multi-model skills to learn from"
        lead: "Open-source skills and tools that take the same idea further."
      - type: "prose"
        markdown: |-
          Whichever you borrow from, stick to official CLIs with scoped permissions rather than `--allow-all`, and never extract auth tokens into third-party proxies.
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "OpenAI: codex-plugin-cc"
            text: "Official plugin at [openai/codex-plugin-cc](https://github.com/openai/codex-plugin-cc). One lab officially plugging into a rival's harness: runs Codex inside Claude Code for code reviews, adversarial checks, and background delegation."
          - title: "Trail of Bits: second-opinion"
            text: "Part of [trailofbits/skills](https://github.com/trailofbits/skills). A security firm's read-only review gate that sends uncommitted diffs or branch changes to an external CLI (Codex or Antigravity) without letting the reviewer touch the repo."
          - title: "ktaletsk: council"
            text: "From [ktaletsk/council](https://github.com/ktaletsk/council). Runs parallel reviews across multiple CLI backends on staged changes and deduplicates the output so findings both models raise stand out."
          - title: "BeehiveInnovations: pal-mcp-server"
            text: "From [BeehiveInnovations/pal-mcp-server](https://github.com/BeehiveInnovations/pal-mcp-server) (formerly `zen-mcp-server`). An MCP server rather than a Markdown skill, with a `consensus` tool that polls multiple providers (including Ollama for local models) and a `clink` bridge for fresh-context subagents."
  - type: "intro"
    surface: "default"
    lead: "Try it on one task: have your main model write a closed brief for a cheaper or local model, read the git diff before trusting it, and ask a second provider to disagree when the change really matters."
    cta:
      label: "Try T3 Code"
      href: "https://t3.codes"
    secondaryCta:
      label: "Browse openai/codex-plugin-cc"
      href: "https://github.com/openai/codex-plugin-cc"
---

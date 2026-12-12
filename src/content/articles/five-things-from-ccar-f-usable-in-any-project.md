---
title: "Five things from the CCAR-F exam you can use in any project"
description: "It is an architect exam for Claude, but most of what it teaches works in small projects and with any model."
date: "2026-12-12"
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
cover:
  src: "../../assets/media/five-things-from-ccar-f-usable-in-any-project/cover.avif"
  alt: "Five CCAR-F lessons usable in any project. Below the words, the orange Foundations badge is drawn as an open hand held up for a high five, with Claude's starburst on the palm."
advent:
  calendar: "aidvent-2026"
  day: 12
# From sammullins-content/articles/five-things-from-ccar-f-usable-in-any-project. Local preview, 11 December 2026.
# Each numbered section: summary, guide quotes introduced by task number, a paragraph of judgement, and a worked example where it helps. No personal stories (Sam, 11 December 2026).
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Five things from the CCAR-F exam you can use in any project"
    subheading: "It is an architect exam for Claude, but most of what it teaches works in small projects and with any model."
    logo:
      src: "../../assets/media/five-things-from-ccar-f-usable-in-any-project/header-emblem.avif"
      alt: ""
      decorative: true
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          Anthropic's Claude Certified Architect, Foundations exam (the CCAR-F) is set inside production systems: a customer support agent, a multi-agent research system, and Claude Code running in CI. You'd expect the lessons to be for big enterprise teams, but most of them are just as useful on a personal or open-source project.

          On day 3 I said [Foundations tests Claude itself](/articles/claude-architect-foundations-vs-professional/), and that's true of its questions on the Claude API and Claude Code. The design decisions underneath them aren't Claude-specific, though. I've picked five that work whichever model you use and cost little to add to a small project. Every quote below is from the [exam guide](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf) (PDF).
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        number: 1
        heading: "Use the simplest design that works"
        lead: "Start with a single prompt, and add steps only when it isn't enough. Then choose fixed or dynamic steps by how predictable the work is."
      - type: "prose"
        markdown: |-
          The exam tests both halves. Its sample questions keep marking the elaborate answer wrong. A routing layer is "over-engineered", and so is a trained classifier, "requiring labeled data and ML infrastructure when prompt optimization hasn't been tried". The right answer is "the proportionate first response before adding infrastructure". Anthropic's [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) post makes the same case. Task 1.6 then asks when to use each kind of multi-step design:

          > When to use fixed sequential pipelines (prompt chaining) versus dynamic adaptive decomposition based on intermediate findings

          The test I use is whether I could write the steps down before starting. If I can, a fixed chain is cheaper, easier to debug, and gives the same result twice. If the next step depends on what the last one found, as in research or debugging, the model has to choose its own steps.

          Task 1.2 asks for the same restraint from a coordinator:

          > Designing coordinator agents that analyze query requirements and dynamically select which subagents to invoke rather than always routing through the full pipeline

          A coordinator that sends every request through every subagent pays for all of them every time. Each extra step or agent is another place to fail and another set of tokens, so it has to earn its place.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        number: 2
        heading: "Enforce rules in code, not prompts"
        lead: "If a rule must always hold, enforce it with a hook, a gate, or a validation check, because an instruction in a prompt will sometimes be ignored."
      - type: "prose"
        markdown: |-
          Task 1.4 puts it plainly:

          > When deterministic compliance is required (e.g., identity verification before financial operations), prompt instructions alone have a non-zero failure rate

          The exam's example is a bank, but the same goes for a coding agent that mustn't push to main or delete a folder. Instructions in a system prompt or an AGENTS.md file (the instructions a coding agent reads at the start of each session) are still worth writing for judgement calls, such as tone, where the odd miss is cheap. For anything that must never happen, I'd rather take the ability away with read-only credentials, a denied command, or branch protection.

          - When a validation check fails, it should say which rule was broken, so the agent can fix its input rather than retry the same thing.
          - When a permission is denied, the agent should stop and ask, not look for a way round it.
          - Check the gate actually runs. A hook set up in one coding tool doesn't apply in another, and a CI check that isn't marked as required doesn't block a merge.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        number: 3
        heading: "Design tool output for the model that reads it"
        lead: "A tool's result is the model's only view of what happened, so it should carry what the model needs and say clearly when something failed."
      - type: "prose"
        markdown: |-
          Task 5.3 names the distinction that causes the most confusion:

          > The distinction between access failures (timeouts needing retry decisions) and valid empty results (successful queries with no matches)

          If a search times out and the tool returns an empty list, the model reads that as an answer: there's nothing there. It carries on, confidently wrong. The two cases need to look different.
      - type: "code"
        lang: "js"
        code: |
          // Looked, and found nothing
          { status: "ok", results: [] }

          // Couldn't look
          {
            status: "error",
            errorType: "timeout",      // worth retrying
            attempted: "search('refund policy')",
            partialResults: [],
          }
      - type: "prose"
        markdown: |-
          The failed result says what kind of failure it was, what was tried, and anything it got before failing, so the model can retry, try something else, or carry on and mention the gap.

          Task 5.1 covers the opposite problem, results that say too much:

          > How tool results accumulate in context and consume tokens disproportionately to their relevance (e.g., 40+ fields per order lookup when only 5 are relevant)

          Return the fields that matter, and offer the rest on request. In a batch of independent items, one failure shouldn't stop the run; record it and report it at the end. Where each step depends on the last, stopping is the right call.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        number: 4
        heading: "Keep the source attached"
        lead: "Every claim should keep a link to where it came from, through every summary and every agent, and the model needs a way to say the sources don't cover something."
      - type: "prose"
        markdown: |-
          Task 5.6 is about where the link gets lost:

          > How source attribution is lost during summarization steps when findings are compressed without preserving claim-source mappings

          Each time a model summarises, the link between a claim and its source is the first thing to go, unless it's part of the output. Pass sources in with IDs, ask for each claim with the ID it came from, and keep that pairing through every later step. If you store text in a vector index, keep the document and location with each chunk for the same reason.

          Task 4.3 deals with what happens when the source doesn't have the answer:

          > Designing schema fields as optional (nullable) when source documents may not contain the information, preventing the model from fabricating values to satisfy required fields

          If a schema demands a date and the source has none, the model will often make one up. Here every claim must carry a source ID and a quote, but the date can be null.
      - type: "code"
        lang: "json"
        filename: "claim.schema.json"
        code: |
          {
            "type": "object",
            "properties": {
              "claim": { "type": "string" },
              "sourceId": { "type": "string" },
              "quote": { "type": "string" },
              "publishedDate": { "type": ["string", "null"] }
            },
            "required": ["claim", "sourceId", "quote", "publishedDate"]
          }
      - type: "prose"
        markdown: |-
          Then check each quote against the stored source with code. Normalise curly quotes and whitespace first, and a plain string match will catch paraphrases passed off as quotes. When two sources disagree, keep both and flag it, rather than letting the model pick one.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        number: 5
        heading: "Review with fresh eyes, and measure by type"
        lead: "The model that did the work is the worst one to check it, and one overall score can hide the part that's failing."
      - type: "prose"
        markdown: |-
          Task 4.6 is about who does the checking:

          > Independent review instances (without prior reasoning context) are more effective at catching subtle issues than self-review instructions or extended thinking

          Asking a model to check its own answer in the same conversation mostly gets the same reasoning back. Start a new session that sees only the output, not the conversation that produced it. Using a different model for the review is my addition, not the exam's, but I think it helps, because different models have different blind spots.

          Task 5.5 is about how you score the result:

          > The risk that aggregate accuracy metrics (e.g., 97% overall) may mask poor performance on specific document types or fields

          Say an extraction step gets 97 of 100 documents right. If 90 of them are invoices it never gets wrong, all three mistakes are among the 10 receipts.
      - type: "figures"
        width: "narrow"
        items:
          - title: "Overall"
            value: "97"
            suffix: "%"
          - title: "Invoices (90)"
            value: "100"
            suffix: "%"
          - title: "Receipts (10)"
            value: "70"
            suffix: "%"
      - type: "prose"
        markdown: |-
          Break results down by the kinds of input you actually get, and test on your own examples rather than trusting one headline number.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Start with the step most likely to fail quietly"
        lead: "Find the search, fetch, or lookup in your project that returns nothing when it fails, and make it say which happened. The exam guide has plenty more ideas like these, and it's worth reading even if you never sit the exam."
        cta:
          label: "Read the exam guide"
          href: "https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf"
---

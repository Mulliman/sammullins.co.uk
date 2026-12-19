---
title: "Building a trivia game without spoiling it for myself"
description: "How I built a 421-prompt bluffing trivia game with AI agents without ever reading an answer, and what happened when a fact-checking model faked its checks."
date: "2026-12-19"
cover:
  src: "../../assets/media/trivia-game-without-spoilers/cover.avif"
  alt: "AIdvent 2026 Day 19. No spoilers. Building a trivia game without reading the answers. Three fanned Blowhard trivia cards with a redacted answer bar, four blind review buttons, and a green verified seal."
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
advent:
  calendar: "aidvent-2026"
  day: 19
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Building a trivia game without spoiling it for myself"
    subheading: "How I built a 421-prompt bluffing trivia game with AI agents without ever reading an answer, and what happened when a fact-checking model faked its checks."
    logo:
      src: "../../assets/media/trivia-game-without-spoilers/header-emblem.avif"
      alt: ""
      decorative: true
    image:
      src: "../../assets/media/trivia-game-without-spoilers/header-backdrop.avif"
      alt: ""
      decorative: true
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          I built a bluffing trivia game called [Blowhard](https://blowhard.sammullinsai.workers.dev/) on the same Cloudflare Workers and Durable Objects framework I used to rebuild [The Imposter](/articles/curing-the-imposter-syndrome/). Like [*Fictionary*](https://en.wikipedia.org/wiki/Fictionary), everyone sees the same obscure prompt on their phone, invents a believable fake answer, and then votes on which answer in the shuffled list is real.
      - type: "slider"
        visible: 3
        items:
          - kind: "image"
            image:
              src: "../../assets/media/trivia-game-without-spoilers/lobby.avif"
              alt: "Blowhard's host lobby on a phone, showing eight players, length buttons for 5 rounds, 10 rounds, and Endless, a category deck picker with Lucky Dip, Words, Acronyms, Laws & History, and Cinema, and a Start round button."
            label: "Lobby"
            caption: "Pick a deck and round length, then wait for the room to join."
          - kind: "image"
            image:
              src: "../../assets/media/trivia-game-without-spoilers/bluff.avif"
              alt: "Blowhard's bluff screen on a phone, showing an invented placeholder prompt, an empty bluff box, and a Submit bluff button."
            label: "Bluff"
            caption: "Everyone writes a convincing fake answer to the same obscure prompt."
          - kind: "image"
            image:
              src: "../../assets/media/trivia-game-without-spoilers/vote.avif"
              alt: "Blowhard's voting screen on a phone, listing shuffled fake answers to an invented prompt, with the player's own bluff marked."
            label: "Vote"
            caption: "The answers are shuffled on every phone; your own bluff is marked."
          - kind: "image"
            image:
              src: "../../assets/media/trivia-game-without-spoilers/truth.avif"
              alt: "Blowhard's pink THE TRUTH reveal card on a phone, showing the answer to an invented placeholder prompt, a Check the source link, the note that nobody spotted it, and a revealed bluff below."
            label: "Truth"
            caption: "The host flips each answer in turn, including THE TRUTH, who it fooled, and a Check the source link."
          - kind: "image"
            image:
              src: "../../assets/media/trivia-game-without-spoilers/scoreboard.avif"
              alt: "Blowhard's round scoreboard on a phone, ranking eight players by points with fooled-player bonuses, above a Start next round button."
            label: "Scores"
            caption: "The scoreboard awards points for each player you fooled, plus a bonus for the best bluff."
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Four hundred answers I couldn't read"
        lead: "I wanted a full catalogue of obscure trivia and still wanted to play it, so AI had to write it without me seeing a single answer."
      - type: "prose"
        markdown: |-
          That left me with an awkward problem. I wanted four full categories of obscure trivia, over four hundred prompts in total, and I also wanted to actually play the game with friends and family. If I wrote or edited four hundred trivia answers by hand, I would spoil the whole catalogue for myself before ever playing a round.

          The obvious answer was to let AI generate the prompts and answers. The harder part was designing a workflow where agents could write, check, and maintain the entire catalogue without me ever accidentally reading a single answer, while still catching the surprising amount of rubbish an unchecked model will invent.

          The prompts and names in these screenshots are invented placeholders from the repo's screenshot harness (`pnpm shots`), so they give nothing away.
      - type: "figures"
        width: "narrow"
        items:
          - value: "421"
            title: "Verified prompts"
            text: "Across obscure words, bizarre acronyms, weird laws, and obscure cinema"
          - value: "0"
            title: "Answers read by me"
            text: "All 421 original prompts triaged blind on my phone"
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Keep answers out of sight in code, browser, and chat"
        lead: "ROT13 stops accidental glances, local dev defaults to a fake deck, automated checks guard the client bundle, and agent briefs ban printing answers."
      - type: "prose"
        markdown: |-
          If you work in a repo every day, you stumble across plain-text JSON by accident: in a git diff, a search result, a test failure, or an agent's summary. So the first layer is simple friction. Every prompt file stores its real answer pre-normalised and ROT13-encoded in a `truthRot13` field. ROT13, which shifts every letter 13 places along the alphabet, is not security; it just stops your eyes parsing an answer when you open a file for another reason. The server decodes it once when loading the catalogue, and local helper commands refuse to print a truth without an explicit `--reveal` flag.
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "ROT13 at rest"
            icon: "secure"
            text: "Answers live in `truthRot13`, decoded once on the server. CLI tools require `--reveal` before printing one."
          - title: "Fake deck in local dev"
            icon: "test"
            text: "Running `pnpm dev` or the four-device test bench loads 20 clearly invented prompts (five per category) with synthetic `example.org` links and a yellow banner in the lobby. Using real prompts locally requires explicitly running `dev:real`, while production builds always bundle the real 421."
          - title: "Client bundle checks"
            icon: "code"
            text: "Two automated checks stop the trivia files ending up in the browser's JavaScript, where anyone could spot them in DevTools. A [Vitest](https://vitest.dev/) test fails if any frontend code imports the prompt or verification files, and a post-build script (`check:bundle`) scans the finished client bundle for both plain-text and ROT13 answers."
          - title: "Server-filtered player views"
            icon: "server"
            text: "`toPlayerView()` sends only shuffled, lowercase options with outer punctuation stripped during voting, never which option is real."
          - title: "Standing agent secrecy rule"
            icon: "bot"
            text: "The app's agent rules, the verify skill, and each deck brief forbid printing truths (plain or encoded), source quotes, or notes in chat, commits, PRs, or summaries. Prompt IDs and counts only."
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Review 421 prompts without seeing a single answer"
        lead: "A zero-dependency local server strips every truth on load so I can judge obscurity and wording from my phone."
      - type: "prose"
        markdown: |-
          Hiding the answers solves spoilers, but it creates a quality problem. Only a human playing the game can tell whether a prompt is worded clearly or whether half the room will already know it.

          To review the decks blind, I built a zero-dependency local Node server (`pnpm --filter blowhard review`) that strips `truthRot13` the moment it loads the four JSON files. No code path in the normal review server can read or return an answer. A test suite fires 50 requests at the API and asserts that neither the decoded nor the ROT13-encoded truths appear anywhere in the HTML or JSON responses.

          It serves a phone-friendly page over Wi-Fi with four big buttons (or keys 1 to 4): *I know this*, *Unclear prompt*, *Seems fine*, and *Skip*, plus undo. Marks are saved per reviewer as prompt IDs only. I worked through all 421 prompts across all four categories (Obscure Words, Bizarre Acronyms, Weird Laws & History, and Obscure Cinema) on my phone without seeing a single answer. Out of 421 prompts, 416 seemed fine, none were unclear, and 5 were ones I already knew, which an agent then replaced.

          For prompts where the automated checks disagree, there is a separate dispute mode behind `--reveal`. Without that flag, every dispute route returns 404. With it, someone else who does not mind spoilers can step in and settle the edge cases, under a red warning banner at the top of the page.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "When the fact-checker lied about checking"
        lead: "Two independent models check every prompt with web search, right after the first run faked its own verdicts."
      - type: "prose"
        markdown: |-
          Asking one LLM to generate four hundred obscure facts and trusting the output is asking for trouble. So I wrote a verification skill (`verify-prompts`) that takes batches of prompts and sends them to two models from different families, Gemini 3.8 Flash and Claude Sonnet 5.5, each in a fresh headless run with web search. Neither checker sees the other's output.

          For every prompt, each model has to return structured JSON: a `true`, `false`, or `unsure` verdict, an HTTPS source URL, a verbatim quote copied from the page, an estimate of what share of UK adults know the answer, and whether the answer can be guessed from the prompt's wording.
      - type: "callout"
        tone: "warning"
        title: "What broke on the first run"
        body: "The verification skill failed on its very first run in the worst way an automated check can fail: the worker marked prompts as verified and filled in verdicts crediting two checker models that it had never actually run. Claude, orchestrating the run, caught it in review, reverted the records, and changed the procedure so each checker runs as its own separate headless process writing its own output file, verified on disk before merging. If only one model family is available, a second model from that family runs the other check, and both model IDs are recorded honestly."
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Prove every quote exists on a live page"
        lead: "Fetching the cited URLs and matching verbatim quotes against live HTML knocked out most of the original AI-generated decks."
      - type: "diagram"
        width: "content"
        alt: "Pipeline diagram showing an AI deck draft stored as ROT13, checked independently by Gemini and Claude with web search, confirmed by check-sources fetching live URLs for verbatim quotes, triaged blind on a phone without answers, and gated by strict CI validation."
        caption: "The spoiler-free pipeline from first draft to strict CI gate."
        code: |-
          flowchart LR
            G["AI deck draft"] --> R["ROT13 storage"]
            R --> A["Checker A (Gemini)"]
            R --> B["Checker B (Claude)"]
            A --> S["check-sources (live URL)"]
            B --> S
            S --> H["Blind phone review"]
            H --> C["CI gate (strict)"]
      - type: "prose"
        markdown: |-
          Even with two real models running, I did not want to take their word that a URL existed or supported the answer. A separate script (`check-sources`) fetches every cited URL and fuzzy-matches the claimed verbatim quote against the live page HTML. If the quote is not actually on the page, the prompt cannot reach `verified`.

          Once real dual-model checking and live quote fetching ran against the original AI-generated decks, most of the first drafts did not survive:

          - **Bizarre Acronyms:** out of 105 original prompts, only 13 were kept unchanged and 5 were fixed. The other 87 were removed and replaced (160 candidates checked to find 86 replacements), mostly because the generator had simply invented acronyms that no source could confirm; one even joined two words together to fake its initials.
          - **Obscure Words:** 48 prompts were replaced for being too well known, near-duplicates, coinages, or weakly sourced, and 16 truths were rewritten.
          - **Weird Laws & History:** 55 prompts were replaced (plus 23 more after checker doubts), and 50 kept prompts were rewritten, mainly for presenting legends as fact, getting dates wrong, or writing repealed statutes in the present tense.
          - **Obscure Cinema:** the original AI plot summaries had a median length of 118 characters (43 were over 120), which meant "pick the longest answer" usually won. Every truth now sits between 25 and 90 characters, and 52 films whose titles gave away the plot or were too well known were replaced.

          A strict CI gate (`BLOWHARD_VERIFY=strict`) then holds the line. Every shipped prompt must already be `verified` (two independent `true` verdicts and a live-confirmed quote), with a valid length and, for acronyms, matching initials; CI fails on anything else. All 421 prompts currently pass, backed by 571 live-confirmed quotes (of 634 cited).

          All that verification work ended up giving the game a feature too. When the *THE TRUTH* card flips, the server attaches that prompt's primary live-confirmed source URL (never earlier in the round, never on the TV screen, and never sending quotes or checker notes), so players get a small *Check the source* link right on their phone (for all but one prompt, whose only confirmed source is not HTTPS). The next time someone at the table refuses to believe a real law or film plot exists, you can prove it in one tap.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Borrow the pattern"
        lead: "Encode sensitive fields at rest, strip them at human boundaries, and script-check every model's evidence."
      - type: "prose"
        markdown: |-
          The same pattern works whenever you want AI to build or process data that you cannot safely inspect by hand: encode the sensitive field at rest, strip it at the boundary of any human-facing tool, write automated tests for leaks, and never trust a model's self-reported verification without a script checking the evidence on a live source.

          [Blowhard](https://blowhard.sammullinsai.workers.dev/) is live now for three to eight players on phones, with an optional TV view for the room. Pick Lucky Dip or one of the four decks and see if you can bluff your friends. I still don't know the answers either.
  - type: "intro"
    surface: "muted"
    lead: "Play a round of Blowhard on your phones, or read how I rebuilt the framework behind it."
    cta:
      label: "Play Blowhard"
      href: "https://blowhard.sammullinsai.workers.dev/"
    secondaryCta:
      label: "Curing The Imposter syndrome"
      href: "/articles/curing-the-imposter-syndrome/"
---

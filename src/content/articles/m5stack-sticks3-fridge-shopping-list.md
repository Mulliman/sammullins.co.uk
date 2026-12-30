---
title: "Stick it on the fridge: a push-to-talk shopping list with an M5Stack StickS3"
description: "How I turned a Christmas-gift M5Stack StickS3 into a magnetic fridge push-to-talk shopping button backed by my self-hosted life server and synced live with Google Keep."
date: "2026-12-30"
cover:
  src: "~/assets/media/m5stack-sticks3-fridge-shopping-list/cover.avif"
  alt: "Stick it on the fridge. Push-to-talk shopping list with M5Stack StickS3. An illustrated orange M5Stack StickS3 with a green status header synced over a dotted arc to a yellow shopping checklist note on a dark brushed-steel fridge door."
authorship: "sam-ai"
archived: false
tags: ["hardware", "self-hosting", "ai"]
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Stick it on the fridge: a push-to-talk shopping list with an M5Stack StickS3"
    subheading: "How I turned a Christmas-gift M5Stack StickS3 into a magnetic fridge push-to-talk shopping button backed by my self-hosted life server and synced live with Google Keep."
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          For Christmas I was given an [M5Stack StickS3](https://docs.m5stack.com/en/core/StickS3), a thumb-sized ESP32-S3 controller with a small colour screen, a microphone, a speaker, and a magnetic back. Rather than let it join the drawer of forgotten dev boards, I stuck it on the fridge and turned it into a push-to-talk shopping list button backed by `life`, my self-hosted home server, and synced live with my wife's Google Keep shopping list.

          A fridge gadget only earns its space if three things hold up in daily use: the battery has to last weeks rather than hours, the server has to keep cloud AI calls narrow and private, and new items have to land in the exact app the rest of the household already opens in the supermarket.
      - type: "diagram"
        width: "wide"
        alt: "End-to-end flow from the fridge to the phone: holding Button A on the M5Stack StickS3 records 16 kHz PCM WAV audio in PSRAM while Wi-Fi connects, posts it over the home LAN to the isolated voice container on port 8150, passes a 100 ms RMS silence gate, transcribes via Voxtral on OpenRouter with Zero Data Retention, parses and categorises deterministically with DeepSeek Flash only as a fallback, and writes through an internal Python Google Keep bridge so the checkbox appears on the Android Keep widget and the life web app about two seconds later."
        caption: "From pressing Button A on the fridge to a checkbox on the Android Keep widget, in about two seconds."
        code: |-
          flowchart LR
            S["StickS3 on fridge<br/>Hold A: 16 kHz WAV in PSRAM"] -->|"LAN :8150<br/>Bearer token + battery"| V["voice container<br/>RMS silence gate"]
            V -->|"OpenRouter ZDR"| STT["Voxtral Small 24B<br/>input_audio STT"]
            STT --> R["Deterministic parser<br/>+ 10 UK aisles"]
            R -.->|"Rambling or unknown"| LLM["DeepSeek V4.1 Flash<br/>fallback only"]
            LLM -.-> K
            R -->|"Docker voice net"| K["keep container<br/>gkeepapi + burner account"]
            K --> G["Shared Google Keep note<br/>Android widget + /shopping"]
            V -.->|"<= 15% battery"| N["app:8100 -> ntfy<br/>phone alert"]
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Hardware on a diet: making 250 mAh last weeks"
        lead: "A tiny battery forces every firmware decision before you write a line of server code."
      - type: "prose"
        markdown: |-
          The StickS3 packs an `ESP32-S3-PICO-1-N8R8` (8 MB flash, 8 MB Octal PSRAM, 2.4 GHz Wi-Fi, and native USB-C), a 1.14-inch 240x135 LCD, an `ES8311` audio codec shared between a MEMS microphone and a 1 W speaker, a `BMI270` IMU, an IR transmitter and receiver, a 250 mAh LiPo battery, and an `M5PM1` power management IC rated down to roughly 14 microamps in shutdown standby.

          That `M5PM1` chip is the difference between a real kitchen tool and a gadget that dies every afternoon. Before flashing anything, I ran the battery maths across three operating modes on a 250 mAh cell:
      - type: "figures"
        variant: "ladder"
        direction: "up"
        width: "narrow"
        items:
          - title: "Always-on LCD"
            value: "1.5 to 3 hrs"
            text: "Screen and Wi-Fi awake continuously on 250 mAh"
          - title: "Periodic Wi-Fi polling"
            value: "4 to 6 days"
            text: "Waking on a timer to sync in the background"
          - title: "Wake-on-button + powerOff"
            value: "2 to 4 weeks"
            text: "About 10 s active burst, then ~14 uA PMIC shutdown"
      - type: "prose"
        markdown: |-
          ### Two buttons and a quiet shutdown

          In normal use the StickS3 is completely off until you press the side power button. From there it takes two controls: hold **Button A** on the front to speak one or more items, or tap **Button B** on the side to fetch and page through the aisle-sorted shopping list (five rows per page on the 240x135 display).

          While you hold Button A, the firmware records 16 kHz, 16-bit mono PCM straight into the 8 MB Octal PSRAM (`MALLOC_CAP_SPIRAM`, capped at 12 seconds) while Wi-Fi connects in parallel. Release Button A and it posts the WAV clip, shows a colour-coded status header with a distinct chime (green ascending chirp for `Added` or `Removed`, yellow double blip for `Already on list`, and a red low buzz for errors), holds the result for 3.8 seconds, and calls `M5.Power.powerOff()`. On USB-C power, `powerOff()` returns cleanly and keeps the stick awake on the desk.

          ### Keeping the battery safe and visible

          Driving a 1 W speaker at full volume off a 250 mAh cell is a quick way to trigger a brownout, so speaker volume is capped at `120/255`. Below 20%, the ready screen flips to an orange warning header and adds a low-battery strip across reply screens; at 10% or below, the header turns red and the stick plays a low wake-up beep. On USB-C it shows `CHG` in the footer, and every HTTP request attaches `X-Stick-Battery` and `X-Stick-Charging` headers so `life` can fire a rate-limited [ntfy](https://ntfy.sh/) phone notification once it drops to 15% (with a 24-hour cooldown that resets once the battery passes 25%).
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Isolation first, code before models"
        lead: "One TypeScript codebase with separate Docker entry points, strict zero-retention routing, and deterministic rules before any LLM."
      - type: "prose"
        markdown: |-
          `life` runs on my home PC as a [Docker Compose](https://docs.docker.com/compose/) stack around [Hono](https://hono.dev/) (a small TypeScript web framework) and [PocketBase](https://pocketbase.io/) (a single-binary SQLite backend). As with [my local family data wiki](/articles/local-ai-for-family-data/), I did not want to punch holes in my home server or expose the main database on the LAN just so a microcontroller on Wi-Fi could reach it.

          Instead, the codebase ships separate entry points into separate containers. `app:8100` and PocketBase (`data:8090`) stay bound to `127.0.0.1` and [Tailscale](https://tailscale.com/), my private mesh network. Only the `voice` container (`node src/voice/main.ts`) binds to the LAN on port `8150`, with a read-only filesystem, `cap_drop: [ALL]`, `no-new-privileges:true`, a timing-safe Bearer `STICK_TOKEN` check that rejects browser `Origin` headers, and no database password at all.
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "Zero Data Retention enforced in code"
            icon: "secure"
            meta: ["OpenRouter ZDR", "Host blocklist"]
            text: "Rather than pay for another speech API, `voice` reuses my existing [OpenRouter](https://openrouter.ai/) key with `provider: { zdr: true, data_collection: 'deny' }` on every request. At startup, `assertApprovedProviderUrl` in `policy.ts` blocks Anthropic, Google, Meta, OpenAI, and plain HTTP remote hosts in code, allowing only local [LM Studio](https://lmstudio.ai/) or explicitly approved zero-retention HTTPS endpoints."
          - title: "Audio straight to Voxtral"
            icon: "mic"
            meta: ["mistralai/voxtral-small-24b-2507"]
            text: "Clips that pass the silence gate go as base64 WAV inside `input_audio` chat completions to Voxtral Small 24B, returning plain UK English text verbatim."
          - title: "Deterministic parsing and 10 UK aisles first"
            icon: "code"
            meta: ["~90% of groceries", "0 routing tokens"]
            text: "`parseShoppingSpeechDeterministic` strips prefixes like 'add', 'we need', or 'remove', splits on commas and 'and', and passes each item to `categorizeDeterministic` across 10 UK supermarket aisles from Produce to Personal. Everyday items such as milk, sourdough, bananas, and bin bags cost zero LLM routing or categorisation tokens."
          - title: "DeepSeek Flash only as a fallback"
            icon: "bot"
            meta: ["deepseek/deepseek-v4.1-flash"]
            text: "The parser deliberately returns `null` on rambling speech ('we are almost out of oat milk because we had porridge all week') and the categoriser returns `null` on specialty items it does not recognise (such as gochujang). Only those edge cases wake up DeepSeek V4.1 Flash."
      - type: "code"
        lang: "ts"
        filename: "app/src/voice/clients.ts"
        excerpt: true
        code: |-
          const payload: Record<string, unknown> = {
            model: cfg.model,
            temperature: 0,
            max_tokens: maxTokens,
            messages,
          };
          if (jsonMode) payload.response_format = { type: 'json_object' };
          if (endpoint.hostname.toLowerCase().endsWith('openrouter.ai')) {
            payload.provider = { zdr: true, data_collection: 'deny' };
          }
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Meet people where they are: the burner-account Keep bridge"
        lead: "A clean self-hosted shopping page is useless if nobody else in the house wants to switch apps."
      - type: "prose"
        markdown: |-
          I built a tidy `/shopping` page inside `life`, grouped by supermarket aisle and backed by PocketBase, and then hit the most predictable snag in any home project: my wife already had a shared Google Keep checklist pinned as a widget on her Android home screen, and she had no interest in trading it for a self-hosted web app.

          Before writing any workaround, I checked every cleaner way to sync with Keep or replace it, and all three hit a wall:
      - type: "indexList"
        variant: "columns"
        width: "narrow"
        size: "small"
        items:
          - title: "PWAs have no Android widgets"
            icon: "layers"
            text: "A home-screen web shortcut to `/shopping` still takes an extra tap and a page load in the middle of a supermarket aisle."
          - title: "Google Tasks has no shared lists"
            icon: "users"
            text: "Tasks has an official API, which sounded promising until I checked and found it still does not support shared household lists."
          - title: "Keep's official API is Enterprise-only"
            icon: "secure"
            text: "Google restricts the official Keep API to Workspace Enterprise domains, so IFTTT, Zapier, Make, and n8n cannot touch a consumer Keep note."
      - type: "prose"
        markdown: |-
          ### Scoped to a single note

          The safe compromise was a dedicated burner Google account, completely outside our Google Family Group, invited as a collaborator on **only** that single shopping list note. On the server side, a tiny Python container (`keep/server.py`, built on `python:3.12-slim` with [gkeepapi](https://github.com/kiwiz/gkeepapi) `0.17.1` and [gpsoauth](https://github.com/simon-weber/gpsoauth) `1.1.1`) sits strictly on Docker's internal `voice` network with `read_only: true`, `cap_drop: [ALL]`, no host port, and no database login. A one-time helper script (`keep/get_token.py`) exchanges the burner account's EmbeddedSetup `oauth_token` cookie for an Android master token stored in `.env`.

          When an item comes in, the bridge normalises names (stripping phrases like 'a pint of' or 'fresh'), reports a duplicate if it is already unchecked, and **unticks** previously bought items instead of appending a second copy. Because `life`'s `/shopping` web page also reads and toggles through the same bridge whenever `KEEP_URL` is set, the StickS3, her Android widget, and the web page all share one source of truth.
      - type: "callout"
        tone: "warning"
        title: "Keep the blast radius to one checklist"
        body: "Never put a personal Google account's master token into an unofficial `gkeepapi` container. Use a standalone burner account outside your Google Family Group and share only the shopping note; if that token ever leaks, the worst anyone learns is that you need bananas and bin bags."
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "What broke on the bench (and on the fridge)"
        lead: "The project started as a general voice router for life and ended up as a dedicated shopping button after five real snags."
      - type: "prose"
        markdown: |-
          The design evolved in stages over the Christmas break: an initial brainstorm, the battery maths, a general voice router for `life` tasks, then a pivot to a dedicated fridge shopping list with Button B scrolling once I realised shopping was the one thing we would actually press a fridge button for every day. Adding the burner-account Keep bridge came last, right after the family reality check.

          Along the way, five specific bugs cost real debugging time:
      - type: "indexList"
        variant: "numbered"
        width: "narrow"
        items:
          - title: "The charge-only USB-C cable"
            text: "Holding the side power button put the StickS3 straight into Download Mode with its blinking green internal LED, yet Windows showed zero `VID_303A` USB enumeration. Nothing was bricked; the first USB-C cable I grabbed from the desk was charge-only. Swapping to a data cable made it appear immediately."
          - title: "M5Unified registry lag and GCC 8.4 brace-init"
            text: "In [PlatformIO](https://platformio.org/), the registry release `M5Unified@0.3.3` did not yet carry full StickS3 `ES8311` and `M5PM1` support without pulling [M5GFX](https://github.com/m5stack/M5GFX) and [M5Unified](https://github.com/m5stack/M5Unified) straight from git HEAD. Once those compiled, the ESP32 GCC 8.4 C++11 toolchain tripped on aggregate brace-initialising `StickReply` with default member values until I gave the struct an explicit constructor."
          - title: "ES8311 start-of-speech clipping ('...list, bread.')"
            text: "My first build played a confirmation chirp on the speaker before switching the shared `ES8311` codec to the microphone. Switching directions ate 200 to 300 ms of speech, so 'add to the shopping list, bread' arrived as '...list, bread.'. Pre-arming the mic on boot and straight after every result chime fixed the start; keeping a 180 ms recording tail after Button A is released stopped the last syllable getting clipped too."
          - title: "Voxtral hallucinating debt advice on silence"
            text: "Pressing Button A without speaking still recorded the mechanical click of the switch, which sailed past a naive peak threshold of `120`. Voxtral happily filled the silence with 'The first is the \"snowball\" method...', lecturing my fridge on debt repayment. Skipping the first 150 ms in `analyzePcmWav` and requiring both a peak of at least `900` and a 100 ms windowed RMS of `350` stopped silent clips before they ever reached OpenRouter."
          - title: "Phrase-first supermarket categorisation"
            text: "Single-word lookup sent 'fabric conditioner' to Personal care because it matched 'conditioner', and 'peanut butter' wanted to live in Dairy. Running multi-word `PHRASE_RULES` first, then scanning remaining tokens right-to-left from the head noun ('chicken soup' -> Cupboard, 'garlic bread' -> Bakery), cleared up those misclassifications without calling an LLM."
      - type: "code"
        lang: "ts"
        filename: "app/src/voice/policy.ts"
        excerpt: true
        code: |-
          // Skip the first ~150 ms so the physical Button A click cannot trigger false speech detection.
          const skipSamples = Math.min(Math.floor((sampleRate * skipLeadingMs) / 1000), Math.floor(totalSamples / 3));
          const windowSamples = Math.max(160, Math.floor(sampleRate / 10)); // 100 ms windows

          for (let i = skipSamples; i < totalSamples; i++) {
            const sample = view.getInt16(44 + i * 2, true);
            const abs = Math.abs(sample);
            if (abs > peak) peak = abs;
            winSumSq += sample * sample;
            winCount++;
            if (winCount >= windowSamples) {
              const rms = Math.round(Math.sqrt(winSumSq / winCount));
              if (rms > maxWindowRms) maxWindowRms = rms;
              winSumSq = 0;
              winCount = 0;
            }
          }
          const silent = peak < minPeak || maxWindowRms < minWindowRms;
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Two seconds from fridge door to supermarket aisle"
      - type: "prose"
        markdown: |-
          Now, when I finish the last of the semi-skimmed milk or spot that we are out of sourdough, I press the side button on the fridge, hold Button A, say what we need, and let go. About two seconds later the stick flashes green, plays its two-note chirp, and the checkbox pops up on my wife's Android Keep widget; four seconds after that the stick powers itself completely down until the next time.

          There are still trade-offs I am happy to live with. It depends on my desktop PC staying awake on the home LAN (which is much easier since [quieting down my GPU and case fans](/articles/quiet-local-ai-gpu/)), 2.4 GHz Wi-Fi reaching the kitchen, and an unofficial `gkeepapi` bridge that could break if Google changes Keep's internal endpoints. If it ever does, unsetting `KEEP_URL` drops `voice` and `/shopping` straight back onto PocketBase without changing a single line of firmware on the fridge.
  - type: "cards"
    heading: "Related reading"
    variant: "text"
    surface: "default"
    columns: 2
    items:
      - title: "Local AI data is for your family, not Silicon Valley"
        text: "Keeping sensitive family data local on a home machine, with credentials isolated from agents and remote access over Tailscale."
        href: /articles/local-ai-for-family-data/
      - title: "There's no point buying silicon, if you can't stand the sound"
        text: "Capping GPU power and tuning fan curves so the same home PC stays quiet enough to run local services around the clock."
        href: /articles/quiet-local-ai-gpu/
---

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

          A fridge gadget only earns its space if three things hold up in daily use: the battery has to last without constant charging, the server has to keep cloud AI calls narrow and private, and new items have to land in the exact app the rest of the household already opens in the supermarket.
      - type: "diagram"
        width: "wide"
        alt: "End-to-end flow from the fridge to the phone: holding Button A on the M5Stack StickS3 wakes it from deep sleep, records 16 kHz PCM WAV audio in PSRAM while Wi-Fi connects, posts it over the home LAN to the isolated voice container on port 8150, passes a peak 900 and RMS 1500 loudness gate, runs two parallel Voxtral transcriptions on OpenRouter with Zero Data Retention (one with shopping context and one neutral), confirms they agree in code, parses and categorises deterministically with DeepSeek Flash only as a fallback, and writes through an isolated Python bridge so the checkbox appears on the Android Keep widget and the life web app."
        caption: "From holding Button A on the fridge to a checkbox on the Android Keep widget, with two parallel Voxtral checks guarding against static."
        code: |-
          flowchart LR
            S["StickS3 on fridge<br/>Hold A: 16 kHz WAV in PSRAM"] -->|"LAN :8150<br/>Bearer token + battery"| V["voice container<br/>Loudness gate (RMS 1500)"]
            V -->|"OpenRouter ZDR (2x parallel)"| STT["Voxtral Small 24B<br/>Shopping prompt + neutral prompt"]
            STT --> C["confirmTranscript<br/>Agreement + speaking rate"]
            C --> R["Deterministic parser<br/>+ 10 UK aisles"]
            R -.->|"Rambling, unknown, or<br/>3+ unrecognised words"| LLM["DeepSeek V4.1 Flash<br/>fallback only"]
            LLM -.-> K
            R -->|"Docker voice net"| K["keep bridge<br/>isolated container"]
            K --> G["Shared Google Keep note<br/>Android widget + /shopping"]
            V -.->|"<= 15% battery"| N["app:8100 -> ntfy<br/>phone alert"]
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Hardware on a diet: deep sleep, two buttons, and 250 mAh"
        lead: "A tiny battery forces every firmware decision before you write a line of server code."
      - type: "prose"
        markdown: |-
          The StickS3 packs an `ESP32-S3-PICO-1-N8R8` (8 MB flash, 8 MB Octal PSRAM, 2.4 GHz Wi-Fi, and native USB-C), a 1.14-inch 240x135 LCD, an `ES8311` audio codec shared between a MEMS microphone and a 1 W speaker, a `BMI270` IMU, an IR transmitter and receiver, a 250 mAh LiPo battery, and an `M5PM1` power management IC.

          Leaving the screen and Wi-Fi awake drains a 250 mAh cell in a few hours, so the stick spends almost all of its life asleep. The first version called `M5.Power.powerOff()` after every reply, which meant pressing the tiny side power button before you could use the front button. Moving to ESP32 deep sleep lets Button A, Button B, or the power button wake it directly, saving full power-off for when the battery drops to 10% or below, or when the stick sits untouched for seven days. Here are M5Stack's own standby figures for those two states:
      - type: "figures"
        variant: "ladder"
        direction: "down"
        width: "narrow"
        items:
          - title: "ESP32 deep sleep (L2)"
            value: "102.40 uA"
            text: "Wakes on Button A, Button B, or power; M5Stack's L2 spec"
          - title: "Full power-off"
            value: "14.02 uA"
            text: "Used at 10% battery or below, or after 7 days unused"
      - type: "prose"
        markdown: |-
          On a 250 mAh cell, 102.40 microamps works out to roughly 100 days of sleep alone in theory, before any Wi-Fi bursts or audio recording. I have not measured real-world battery life over a full discharge yet, so I am not guessing how many weeks a charge lasts in daily kitchen use.

          ### Two buttons that wake, add, and tick off

          From deep sleep, hold **Button A** on the front and wait for the red `SPEAK NOW` screen to add or remove items by voice. While you hold it, the firmware records 16 kHz, 16-bit mono PCM straight into the 8 MB Octal PSRAM (`MALLOC_CAP_SPIRAM`, capped at 12 seconds) while Wi-Fi connects in parallel. Release Button A and it posts the WAV clip, shows a colour-coded header with a distinct chime (green ascending chirp for `Added` or `Removed`, yellow double blip for `Already on list`, and a red low buzz for errors), holds the reply for 3.8 seconds, and drops back into deep sleep. On USB-C power it stays awake on the desk so it can always be flashed.

          Tap **Button B** on the side (even from sleep) to load the aisle-sorted shopping list. Each tap of Button B moves a highlight down one item at a time, and holding B scrolls continuously. While the list is open, a quick tap on **Button A** asks `Got it?`, and a second tap on A ticks that item off (`B` or 6 seconds cancels); holding Button A still records a new item.

          ### Keeping the battery safe and visible

          Driving a 1 W speaker at full volume off a 250 mAh cell risks voltage sag, so speaker volume is capped at `120/255`. Below 20%, the ready screen flips to an orange warning header and adds a low-battery strip across reply screens; at 10% or below, the header turns red, the stick plays a low wake-up beep, and it uses full power-off when it sleeps. On USB-C it shows `CHG` in the footer, and every HTTP request attaches `X-Stick-Battery` and `X-Stick-Charging` headers so `life` can fire a rate-limited [ntfy](https://ntfy.sh/) phone notification at 15% or below (with a 24-hour cooldown that resets once the battery passes 25%).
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
          - title: "Dual-pass transcription on Voxtral"
            icon: "mic"
            meta: ["mistralai/voxtral-small-24b-2507", "2x parallel"]
            text: "Clips that clear the loudness gate go as base64 WAV inside `input_audio` chat completions to Voxtral Small 24B twice in parallel: once with a shopping-context prompt and an often-bought spelling hint, and once with a neutral prompt that knows nothing about shopping."
          - title: "Deterministic parsing and 10 UK aisles first"
            icon: "code"
            meta: ["~90% of groceries", "0 routing tokens"]
            text: "`parseShoppingSpeechDeterministic` strips prefixes like 'add', 'we need', or 'remove', splits on commas and 'and', runs near-miss matching against starred regulars (`app/src/rules/regulars.ts`), and passes each item to `categorizeDeterministic` across 10 UK supermarket aisles from Produce to Personal. Everyday items such as milk, sourdough, bananas, and bin bags cost zero LLM routing or categorisation tokens."
          - title: "DeepSeek Flash only as a fallback"
            icon: "bot"
            meta: ["deepseek/deepseek-v4.1-flash"]
            text: "The router only wakes up DeepSeek V4.1 Flash for rambling speech ('we are almost out of oat milk because we had porridge all week'), specialty items not in the aisle lists (such as gochujang), or any phrase of three or more words with nothing recognised in it, so the model can reject background chatter as non-shopping."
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
        heading: "Meet people where they are: the Google Keep trade-off"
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
          ### An imperfect bridge, kept tightly boxed in

          For my own kitchen, I reluctantly went with an unofficial Python bridge (`keep/server.py`, using the open-source [gkeepapi](https://github.com/kiwiz/gkeepapi) library) running inside a locked-down `python:3.12-slim` container strictly on Docker's internal `voice` network, with `read_only: true`, `cap_drop: [ALL]`, no host port, and no database login. To limit the blast radius, I kept my personal Google account completely out of it and shared only that single shopping list note with a separate account outside our Google Family Group.

          When an item comes in, the bridge normalises names (stripping phrases like 'a pint of' or 'fresh'), reports a duplicate if it is already unchecked, and **unticks** previously bought items instead of appending a second copy. Because `life`'s `/shopping` web page also reads and toggles through the same bridge whenever `KEEP_URL` is set, the StickS3, her Android widget, and the web page all share one source of truth.
      - type: "callout"
        tone: "warning"
        title: "Not a pattern I would recommend copying"
        body: "Because Google does not offer a public consumer Keep API, unofficial clients like `gkeepapi` sit outside Google's Terms of Service and can break or have accounts restricted without warning. I kept this part strictly for my own setup with PocketBase ready as a drop-in fallback. If your household is happy to use a list app with a supported API or a self-hosted alternative such as Home Assistant's to-do list, start there instead."
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "The speech model that heard groceries in static"
        lead: "Context in a transcription prompt is also what the model falls back on when there is nothing to hear."
      - type: "prose"
        markdown: |-
          The strangest bug did not show up on the desk; it showed up in the kitchen. Early on, a silent press plus the mechanical click of Button A sailed past a naive peak threshold of `120`, and Voxtral filled the silence with debt-repayment advice ('The first is the "snowball" method...'). Skipping the first 150 ms and adding a loudness gate of peak `900` and 100 ms windowed RMS `350` looked like the fix.

          It did not hold. When I pressed Button A without speaking while the TV was on in the background, the log printed this:

          `1.2s peak=4504 rms=588 heard="I need to get some milk, bread, eggs, and cheese." -> Added: Milk, Bread, Eggs, Cheese`

          Nobody had said any of that. My first guess was that a new spelling-hint list of often-bought items was making the model too eager. That was wrong. Testing with synthetic clips (generated hiss and a text-to-speech news sentence standing in for a TV) turned plain hiss into `'I need to get some milk, bread, eggs, and butter.'` **without** the hint list at all.

          The culprit was my own prompt (`TRANSCRIBE_PROMPT`): `'Transcribe this short UK English shopping-list voice note verbatim.'` It also told the model to return an empty string on silence, and the model ignored that instruction. Given noise and told it was listening to a shopping list, it invented a plausible shopping list. Every single prompt variation I tried broke in a different way:
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "Shopping prompt"
            icon: "mic"
            meta: ["TRANSCRIBE_PROMPT"]
            text: "Accurate on real speech, especially with the spelling hint (which fixed 'Pasta' to 'Passata' and 'Parmigiano' to 'Padano'), but invents full grocery lists out of static. On 2 of the first 5 test clips, the model also recited the hint list back instead of transcribing."
          - title: "Neutral prompt, no mention of shopping"
            icon: "review"
            meta: ["PLAIN_PROMPT"]
            text: "Told to return `NO_SPEECH` on background noise, it still hallucinated on some hiss, but into unrelated chatter ('The first thing you need to do is to get a good night's sleep', 'Well, I think it's a great idea.'). It also heard rare food words worse: 'passata' became 'Paracetamol'."
          - title: "Neutral prompt + item list as system message"
            icon: "test"
            meta: ["Failed"]
            text: "Returned `NO_SPEECH` for everything, including a clear recording of 'milk'."
      - type: "prose"
        markdown: |-
          ### Two prompts that disagree, plus plain code guards

          No single prompt worked, so the fix leans on the fact that the two prompts are wrong in different ways. Every clip now goes to both `TRANSCRIBE_PROMPT` and `PLAIN_PROMPT` in parallel. In `confirmTranscript`, if the neutral pass returns `NO_SPEECH`, nothing is added; if the hinted pass recites the word list (`looksLikeWordList`), it falls back to the plain transcript; and for longer transcripts, the two hearings have to roughly agree (edit distance at most half the length).

          Two plain-code guards sit alongside it. First, the noise clip's RMS was `588`, while my two real spoken clips in the log measured `11,541` and `16,862`, so the RMS cut-off went up from `350` to `1500`. Second, `tooLongFor` rejects any transcript faster than about 20 characters a second (plus 10); that invented 49-character grocery sentence in a 1.2-second clip now fails on arithmetic alone.

          Across 17 synthetic clips run twice, all 8 noise and fake-TV clips added nothing, and 8 of 9 spoken clips came through right (`Gochujang` still turned into `Goshu Yang`). Most spoken clips took 0.5 to 1.3 seconds on the server, and when I tried a silent button press on the fridge afterwards, it came back `No speech`. The limits are worth stating plainly: 17 synthetic clips is a small test set, a loud TV naming food right beside the stick could still get through, and every clip now costs two transcription calls. Either way, the lesson carries to any voice pipeline: always test transcription prompts with silence and static, not just clean speech.
      - type: "code"
        lang: "ts"
        filename: "app/src/voice/policy.ts"
        excerpt: true
        code: |-
          /** Nobody speaks faster than about 20 letters a second, so a longer transcript was made up. */
          const tooLongFor = (text: string, durationMs: number): boolean => text.length > 10 + (durationMs / 1000) * 20;

          export function confirmTranscript(hinted: string, plain: string, regulars: readonly string[], durationMs: number): string {
            if (!plain || /no[_ ]speech/i.test(plain)) return '';
            if (looksLikeWordList(hinted, regulars, durationMs)) return tooLongFor(plain, durationMs) ? '' : plain;
            const [a, b] = [hinted, plain].map((text) => text.toLowerCase().replace(/[^a-z0-9]/g, '')) as [string, string];
            // One or two rare words can sound like something else entirely, and made-up lists are always long.
            if (hinted.trim().split(/\s+/).length <= 3) return hinted;
            return distance(a, b) <= Math.max(a.length, b.length) / 2 ? hinted : '';
          }
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Five smaller snags on the bench"
        lead: "The project started as a general voice router for life and narrowed down to a fridge shopping button as each piece met real hardware."
      - type: "prose"
        markdown: |-
          Outside the speech-model hunt, five smaller hardware and parsing bugs cost real debugging time:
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
          - title: "Deep sleep wake-up and the green LED that never went out"
            text: "M5Stack's docs I read had no example of waking the StickS3 from Buttons A or B. Configuring `esp_sleep_enable_ext1_wakeup` on `G11` and `G12` with `ESP_EXT1_WAKEUP_ANY_LOW` worked once the firmware waited for both buttons to be released first, so a held button would not wake it again at once. Afterwards I noticed the green LED stayed lit in deep sleep because the `M5PM1` power chip holds it on; adding `M5.Power.M5pm1.setLedEnLevel(false)` finally switched it off."
          - title: "Phrase-first aisles and safe near-miss matching"
            text: "Single-word lookup sent 'fabric conditioner' to Personal care because it matched 'conditioner', and 'peanut butter' wanted to live in Dairy. Running multi-word `PHRASE_RULES` first, then scanning remaining tokens right-to-left from the head noun ('chicken soup' -> Cupboard, 'garlic bread' -> Bakery), fixed those cleanly. For near-miss spelling fixes against the household's regular items (`app/src/rules/regulars.ts`), 'Tomato pure' becomes 'Tomato puree', but only when the heard phrase contains a word the dictionary does not know, so 'peas' never turns into 'pears'."
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Two seconds from fridge door to supermarket aisle"
      - type: "prose"
        markdown: |-
          Now, when I finish the last of the semi-skimmed milk or spot that we are out of sourdough, I hold Button A on the fridge, wait for the red screen, say what we need, and let go. About two seconds later the stick flashes green, plays its two-note chirp, and the checkbox pops up on my wife's Android Keep widget; four seconds after that the stick drops back into deep sleep until the next button press.

          There are still trade-offs I am happy to live with. It depends on my desktop PC staying awake on the home LAN (which is much easier since [quieting down my GPU and case fans](/articles/quiet-local-ai-gpu/)), 2.4 GHz Wi-Fi reaching the kitchen, two Voxtral calls per clip, and an unofficial `gkeepapi` bridge that could break if Google changes Keep's internal endpoints. If it ever does, unsetting `KEEP_URL` drops `voice` and `/shopping` straight back onto PocketBase without changing a single line of firmware on the fridge.
  - type: "cards"
    heading: "Related reading"
    variant: "text"
    surface: "muted"
    columns: 2
    items:
      - title: "Local AI data is for your family, not Silicon Valley"
        text: "Keeping sensitive family data local on a home machine, with credentials isolated from agents and remote access over Tailscale."
        href: /articles/local-ai-for-family-data/
      - title: "There's no point buying silicon, if you can't stand the sound"
        text: "Capping GPU power and tuning fan curves so the same home PC stays quiet enough to run local services around the clock."
        href: /articles/quiet-local-ai-gpu/
---

---
title: "Quiet local AI: a power limit, a clock lock and a new cooler"
description: "My 16 GB graphics card sat unused because it was loud and crashed the PC. Two settings and a quieter CPU cooler made local AI usable at home."
date: "2026-12-06"
cover:
  src: "../../assets/media/quiet-local-ai-gpu/cover.avif"
  alt: "AIdvent 2026, Day 6. Quiet local AI. A power limit, a clock lock and a new cooler. A graphics card at night with both fans stopped, under a crescent moon."
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
advent:
  calendar: "aidvent-2026"
  day: 6
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Quiet local AI: a power limit, a clock lock and a new cooler"
    subheading: "My 16 GB graphics card sat unused because it was loud and crashed the PC. Two settings and a quieter CPU cooler made local AI usable at home."
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          The one time I ran AI in the living room, I got banned from doing it there.

          I'd brought my laptop in to run a long research task, and some [ComfyUI](https://github.com/Comfy-Org/ComfyUI) image generation while I was interested in that. My wife was shocked at how loud it was. The fans were screaming, and the laptop went back down to the office and has never been allowed out again when I'm doing GPU work. To be fair, it isn't just her. I don't like the noise either; it's antisocial, and it makes the desk shake.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "The card that sat unused"
      - type: "prose"
        markdown: |-
          My desktop has a 16 GB graphics card, an ASUS RTX 5060 Ti, which should have been the better machine for local models. In practice I barely used it. Under inference it was loud, and worse, it would take the whole PC down. I looked at a mini PC and an external GPU enclosure instead, and if they weren't so expensive I'd probably have bought them.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Fix one: limit the card"
      - type: "prose"
        markdown: |-
          The first was capping the card's power with `nvidia-smi`, the command-line tool that comes with NVIDIA's driver. I asked for less than the card allows, and the error told me the lowest limit its firmware would accept, so I set that: `nvidia-smi -pl 150`, 150 watts.
      - type: "code"
        lang: "text"
        filename: "nvidia-smi -q -d POWER"
        excerpt: true
        code: |-
          GPU Ceiling Power Limit
              Current Power Limit     : 150.00 W
              Requested Power Limit   : 150.00 W
              Default Power Limit     : 180.00 W
          Min Power Limit             : 150.00 W
          Max Power Limit             : 198.00 W
      - type: "prose"
        markdown: |-
          That helped, but the step that mattered was capping the clock speed at 2,100 MHz: `nvidia-smi -lgc 210,2100`. The two numbers are the lowest and highest clock the card may run at, so it still drops right down between prompts. Both settings reset when the PC restarts, so they run from a task at start-up.

          After both settings:
      - type: "figures"
        items:
          - title: "Under load"
            value: "67 to 78"
            suffix: " W"
          - title: "Between prompts"
            value: "8 to 16"
            suffix: " W"
            text: "At about 44 °C, with the fans stopped"
      - type: "prose"
        markdown: |-
          That's about half the 150 W limit. The firmware wouldn't let me set the power any lower, but capping the clock got there anyway, because the card draws far less at lower clocks.

          I haven't noticed it being any slower. Generating each token is mostly reading the weights out of video memory, so memory bandwidth sets the pace more than the clock speed does. Reading a long prompt in is compute work, so that part should take a hit; I haven't timed it.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Then a quieter CPU cooler"
      - type: "prose"
        markdown: |-
          The second was replacing the CPU cooler with a [Thermalright Phantom Spirit 120 SE](https://www.thermalright.com/product/phantom-spirit-120-se/), the one with seven heat pipes. Strictly, it didn't fix anything. It's just much, much quieter, and that is what made me happy to leave a model running for hours.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "What it saved"
      - type: "prose"
        markdown: |-
          Between them, the two changes made the PC I already had quiet and stable enough to run models without annoying my wife. The mini PC and the enclosure can wait until they're cheaper.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Give it a go"
        lead: "If your card is loud under AI work, try a power limit before you buy anything."
      - type: "steps"
        items:
          - text: "From an Administrator prompt, `nvidia-smi -q -d POWER` shows the lowest limit your card accepts."
            code:
              lang: "text"
              code: "nvidia-smi -q -d POWER"
          - text: "Set it with `nvidia-smi -pl`. Mine was 150."
            code:
              lang: "text"
              code: "nvidia-smi -pl 150"
          - text: "Then cap the clocks with `-lgc` and see whether you notice any difference."
            code:
              lang: "text"
              code: "nvidia-smi -lgc 210,2100"
          - text: "If you don't like the result, `nvidia-smi -rgc` or a reboot puts the clocks back."
            code:
              lang: "text"
              code: "nvidia-smi -rgc"
          - text: "Both settings reset on restart, so to keep them, put them in one start-up task running as SYSTEM, chained through `cmd /c`, because `nvidia-smi` takes one change per call."
            code:
              lang: "text"
              code: 'cmd /c "nvidia-smi -pl 150 && nvidia-smi -lgc 210,2100"'
  - type: "intro"
    surface: "default"
    lead: "Every door so far, and the ones still to open."
    cta:
      label: "Open the AIdvent calendar"
      href: "/aidvent/"
---

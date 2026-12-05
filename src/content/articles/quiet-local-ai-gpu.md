---
title: "There's no point buying silicon, if you can't stand the sound"
description: "Back when I thought investing in at least some GPU capacity for running local inference was good value for money, I bought a shiny new GPU and then proceeded to avoid using it for months."
date: "2026-12-06"
cover:
  src: "../../assets/media/quiet-local-ai-gpu/cover.avif"
  alt: "AIdvent 2026, Day 6. There’s no point buying silicon, if you can’t stand the sound. A graphics card drawn as a loudspeaker, its two fans as the speaker cones, with sound waves coming off both sides."
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
advent:
  calendar: "aidvent-2026"
  day: 6
blocks:
  - type: "hero"
    variant: "plain"
    heading: "There's no point buying silicon, if you can't stand the sound"
    subheading: "Back when I thought investing in at least some GPU capacity for running local inference was good value for money, I bought a shiny new GPU and then proceeded to avoid using it for months. Here's how I fixed it."
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          The one time I ran AI inference in the living room, it was made very apparent that using the lounge as a data center was unacceptable.

          I'd brought my laptop in to run a long research task, and some [ComfyUI](https://github.com/Comfy-Org/ComfyUI) image generation. My wife was shocked at how loud it was. The fans were screaming, and the laptop went back down to the office and has never been allowed out again when I'm doing GPU work. To be fair, it isn't just her, the sound was unbearable even with headphones on and it made the desk shake.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "The card that sat unused"
      - type: "prose"
        markdown: |-
          My desktop has a 16 GB graphics card, an ASUS RTX 5060 Ti, which should have been the better machine for local models. In practice I barely used it. Under inference it was loud, and worse, it would take the whole PC down. I looked at a mini PC and an external GPU enclosure instead, and if they weren't so expensive I'd probably have bought them and stuffed them somewhere else in the house, less conspicuous.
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
        width: "narrow"
        items:
          - title: "Under load"
            value: "67 to 78 W"
            text: "While a model is generating"
          - title: "Between prompts"
            value: "8 to 16 W"
            text: "Waiting for the next prompt"
          - title: "Card temperature"
            value: "44 °C"
            text: "About that between prompts, with the fans stopped"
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
          The second was replacing the CPU cooler, which was just the stock one that came with the CPU, with a [Thermalright Phantom Spirit 120 SE](https://www.thermalright.com/product/phantom-spirit-120-se/), the one with seven heat pipes. Strictly, it didn't fix anything. It's just much, much quieter, and that is what made me happy to leave a model running for hours.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Then let an agent tune the fans"
      - type: "prose"
        markdown: |-
          The third was the case fans. The BIOS fan curve has no smoothing. A Ryzen's temperature jumps for a moment every time something wakes up, and the fans revved to match. I installed [Fan Control](https://getfancontrol.com/), a free Windows app by Rem0o that takes over the motherboard's fan headers, and set it to start with Windows.
      - type: "indexList"
        variant: "numbered"
        width: "narrow"
        items:
          - title: "Calibrate every fan"
            text: "Its auto-setup pairs each control with the fan it drives, and measures where each one stalls and restarts. Calibrated doesn't mean controlled, though. Every fan's toggle was still off, so the BIOS was still in charge."
          - title: "Save the profile"
            text: "Fan Control keeps the whole setup, calibration included, in one JSON file."
          - title: "Give it to an agent"
            text: "I gave the file to Claude and asked for a new version with the settings it recommended, and why. It used the calibration: my case fans stall below about 26%, so it never lets them drop under 30%. It added hysteresis and a response time so short spikes are ignored, and it spotted that the default curve read a motherboard sensor and topped out at 30%, so the CPU fans would never have sped up under load."
          - title: "Import it, then check it"
            text: "Copy the new file into Fan Control's Configurations folder and switch to it. The agent couldn't see my sensor list and had to guess the CPU temperature sensor, so check each curve's temperature source before you trust it."
      - type: "prose"
        markdown: |-
          The noisiest fan turned out to be, I think, the small one on the chipset. The BIOS ran it at up to about 2,100 RPM; the new profile holds it at a flat 25%.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "What it saved"
      - type: "prose"
        markdown: |-
          Between them, the changes made the PC I already had quiet and stable enough to run models without annoying my wife. Running a model is now quieter than running `npm i`.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Give it a go"
        lead: "If your card is loud under AI work, try a power limit before you buy anything."
      - type: "steps"
        items:
          - text: "From an Administrator prompt, `nvidia-smi -q -d POWER` shows the lowest limit your card accepts."
            code:
              lang: "text"
              effect: "read-only"
              code: "nvidia-smi -q -d POWER"
          - text: "Set it with `nvidia-smi -pl`, in watts. On my RTX 5060 Ti that was 150."
            code:
              lang: "text"
              effect: "changes"
              code: "nvidia-smi -pl <watts>"
          - text: "Then cap the clocks with `-lgc`, as the lowest and highest clock in MHz, and see whether you notice any difference. I used 210 and 2,100."
            code:
              lang: "text"
              effect: "changes"
              code: "nvidia-smi -lgc <min>,<max>"
          - text: "If you don't like the result, `nvidia-smi -rgc` or a reboot puts the clocks back."
            code:
              lang: "text"
              effect: "changes"
              code: "nvidia-smi -rgc"
          - text: "Both settings reset on restart, so to keep them, put them in one start-up task running as SYSTEM, chained through `cmd /c`, because `nvidia-smi` takes one change per call."
            code:
              lang: "text"
              effect: "changes"
              code: 'cmd /c "nvidia-smi -pl <watts> && nvidia-smi -lgc <min>,<max>"'
  - type: "intro"
    surface: "muted"
    lead: "Every door so far, and the ones still to open."
    cta:
      label: "Open the AIdvent calendar"
      href: "/aidvent/"
---

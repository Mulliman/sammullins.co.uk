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
    logo:
      src: "../../assets/media/quiet-local-ai-gpu/header-emblem.avif"
      alt: ""
      decorative: true
    image:
      src: "../../assets/media/quiet-local-ai-gpu/header-backdrop.avif"
      alt: ""
      decorative: true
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
        number: 1
        heading: "Limit the card"
      - type: "prose"
        markdown: |-
          The first change was capping the card's power with `nvidia-smi`, the command-line tool that comes with NVIDIA's driver. I asked for less than the card allows, and the error told me the lowest limit its firmware would accept, so I set that: 150 watts.

          That helped, but the step that mattered was capping the clock speed at 2,100 MHz. You give it the lowest and highest clock the card may run at, so it still drops right down between prompts.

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

          If your card is loud under AI work, try this before you buy anything:
      - type: "steps"
        items:
          - text: "`nvidia-smi -q -d POWER` shows your card's default power limit and the lowest it accepts. Note both down. Most laptop graphics chips won't let you change the limit at all."
            code:
              lang: "text"
              effect: "read-only"
              code: "nvidia-smi -q -d POWER"
          - text: "From an Administrator prompt (this step and the next two need one), set the limit with `nvidia-smi -pl`, in watts. On my RTX 5060 Ti that was 150."
            code:
              lang: "text"
              effect: "changes"
              code: "nvidia-smi -pl <watts>"
          - text: "Then cap the clocks with `-lgc`, as the lowest and highest clock in MHz, and see whether you notice any difference. Pick a maximum below your card's normal boost clock, and keep a low minimum so it still idles down. I used 210 and 2,100. This needs an RTX 20-series card or newer."
            code:
              lang: "text"
              effect: "changes"
              code: "nvidia-smi -lgc <min>,<max>"
          - text: "If you don't like the result, `-rgc` puts the clocks back and `-pl` with the default from step 1 puts the power limit back. A reboot resets both."
            code:
              lang: "text"
              effect: "changes"
              code: |-
                nvidia-smi -rgc
                nvidia-smi -pl <default watts>
          - text: "Both settings reset on restart (and, as far as I know, after sleep or a driver update). To keep them, make one Task Scheduler task that runs as SYSTEM at start-up, with a 30-second delay so the driver is ready. Its program is `cmd.exe`, with these arguments, because `nvidia-smi` takes one change per call. Delete the task to undo it."
            code:
              lang: "text"
              effect: "permanent"
              code: '/c "nvidia-smi -pl <watts> && nvidia-smi -lgc <min>,<max>"'
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        number: 2
        heading: "Swap the stock CPU cooler"
      - type: "prose"
        markdown: |-
          The second was replacing the CPU cooler, which was just the stock one that came with the CPU, with a [Thermalright Phantom Spirit 120 SE](https://www.thermalright.com/product/phantom-spirit-120-se/), the one with seven heat pipes. Strictly, it didn't fix anything. It's just much, much quieter, and that is what made me happy to leave a model running for hours.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        number: 3
        heading: "Tune the fans"
      - type: "prose"
        markdown: |-
          The third was the case fans. Out of the box, a lot of motherboards ramp the fans straight off the CPU temperature with little smoothing, so every short jump makes them rev up and down, and that rise and fall is more noticeable than a steady hum. Don't judge noise by RPM, either. The fastest fan in my case is the little one on the chipset, but the bigger, slower fans were the ones I noticed.

          You can tune them in the BIOS's fan settings (Q-Fan on my ASUS board), or with an app in Windows.
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "BIOS fan curves"
            text: "Nothing to install, and they work from power-on, whatever Windows is doing. Most boards only read the CPU or a motherboard temperature, smoothing depends on the board, and every change means a reboot. To use an agent, you describe the settings and type its answer back in."
          - title: "An app, such as Fan Control"
            text: "It can read any sensor, including the graphics card's, smooths every curve, and changes apply straight away. Its settings are one file an agent can read and rewrite. It only works while it's running, though, so the BIOS curve still applies before Windows starts or if the app crashes, and it installs a driver to reach the hardware."
      - type: "prose"
        markdown: |-
          If your BIOS has decent curves and smoothing, start there; nothing extra runs, and it can't stop working. I went for [Fan Control](https://getfancontrol.com/), a free Windows app by Rem0o, because its whole setup is a file I could hand to an agent. If you use an app, leave a sensible curve in the BIOS too, since that is what runs whenever the app isn't.

          Either way, a good setup has each curve reading the right temperature (the CPU's for the CPU cooler), enough smoothing that short spikes are ignored, a minimum above each fan's stall point, every curve still reaching full speed well before the chip's limit, and the graphics card left on its own fan curve. A liquid cooler's pump, and any chipset or VRM fan, should never be allowed to stop.

          With Fan Control, I got there in four steps:
      - type: "steps"
        items:
          - text: "**Calibrate every fan.** Fan Control's auto-setup pairs each control with the fan it drives, and measures the speed where each one stalls and where it starts again. Calibrated doesn't mean controlled, though. Until you switch a fan's control on, the BIOS is still in charge."
          - text: "**Save the profile.** The whole setup, calibration included, is one JSON file."
          - text: "**Give it to an agent.** Any decent model will do. Tell it which physical fan is which and what you care about (quiet, in my case), and ask for a new file with the reason for every change. Check its answer against the list above."
          - text: "**Import it, then check it.** Import it as a new configuration, so you can switch back to the old one, and set the app to start with Windows. Check each curve reads the temperature it should, because an agent can't see your sensor list. Then put the machine under load for 10 to 15 minutes and watch the CPU, graphics card and motherboard temperatures, and that the fans really do speed up, before you trust it."
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "What it saved"
      - type: "prose"
        markdown: |-
          With these changes in place, I can run inference on my own machine without hesitation, at any time of day or night, and I still get the 35 tokens per second I was seeing before with models like Gemma 4 12B and Qwen3.6-35B-A3B. It's also made my PC quieter in general. I can no longer tell when one of my worktrees runs `npm i` or `astro build`, whereas before I could hear (and feel) it. My laptop, on the other hand... well, there's only so much you can do.
---

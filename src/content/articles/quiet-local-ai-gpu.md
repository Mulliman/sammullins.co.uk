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
        heading: "Then tune the fans"
      - type: "prose"
        markdown: |-
          The third was the case fans. Out of the box, a lot of motherboards ramp the fans straight off the CPU temperature with little smoothing, so every short jump makes them rev up and down, and that rise and fall is more noticeable than a steady hum. Don't judge noise by RPM, either. The fastest fan in my case is the little one on the chipset, but the bigger, slower fans were the ones I noticed.

          There are two places to fix it: the fan settings in the BIOS (Q-Fan on my ASUS board), or an app in Windows.

          | | BIOS fan curves | An app such as Fan Control |
          | --- | --- | --- |
          | Install | Nothing | A Windows app, with a driver to reach the hardware |
          | Runs | From power-on, whatever Windows is doing | Only while the app is running; before that, or if it crashes, the BIOS curve takes over |
          | Sensors | Usually the CPU or a motherboard sensor | Any sensor it can read, including the graphics card |
          | Smoothing | Depends on the board; some have a step-up and step-down time, some nothing | Hysteresis and response time on every curve |
          | Changes | Reboot into the BIOS, change it, reboot to try it | Live, and you hear the difference straight away |
          | Agents | Describe the settings, then type its answer back in | The settings are one file it can read and rewrite |

          If your board's BIOS has decent curves and smoothing, start there; nothing extra runs, and it can't stop working. I went for [Fan Control](https://getfancontrol.com/), a free Windows app by Rem0o, because its whole setup is a file I could hand to an agent. If you use an app, leave a sensible curve in the BIOS too, since that is what runs whenever the app isn't.

          Either way, a good setup has each curve reading the right temperature (the CPU's for the CPU cooler), enough smoothing that short spikes are ignored, a minimum above each fan's stall point, every curve still reaching full speed well before the chip's limit, and the graphics card left on its own fan curve. A liquid cooler's pump, and any chipset or VRM fan, should never be allowed to stop.

          With Fan Control, I got there in four steps.
      - type: "indexList"
        variant: "numbered"
        width: "narrow"
        items:
          - title: "Calibrate every fan"
            text: "Fan Control's auto-setup pairs each control with the fan it drives, and measures the speed where each one stalls and where it starts again. Calibrated doesn't mean controlled, though. Until you switch a fan's control on, the BIOS is still in charge."
          - title: "Save the profile"
            text: "The whole setup, calibration included, is one JSON file."
          - title: "Give it to an agent"
            text: "Any decent model will do. Tell it which physical fan is which and what you care about (quiet, in my case), and ask for a new file with the reason for every change. Check its answer against the list above."
          - title: "Import it, then check it"
            text: "Import it as a new configuration, so you can switch back to the old one, and set the app to start with Windows. Check each curve reads the temperature it should, because an agent can't see your sensor list. Then put the machine under load for 10 to 15 minutes and watch the CPU, graphics card and motherboard temperatures, and that the fans really do speed up, before you trust it."
      - type: "prose"
        markdown: |-
          With the new profile, my CPU runs at about 70 °C under load.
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
  - type: "intro"
    surface: "muted"
    lead: "Every door so far, and the ones still to open."
    cta:
      label: "Open the AIdvent calendar"
      href: "/aidvent/"
---

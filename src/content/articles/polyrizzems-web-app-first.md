---
title: "Polyrizzems: turning a web app into a YouTube channel"
description: "How I turned a React polyrhythm app for 3 people into YouTube videos for a TV audience of tens of thousands."
date: "2026-12-17"
cover:
  src: "../../assets/media/polyrizzems-web-app-first/cover.avif"
  alt: "AIdvent 2026 Day 17. POLYRIZZEMS. Turning a web app into a YouTube channel. The neon pink and white Polyrizzems logo above six coloured glowing polyrhythm dots bouncing along vertical lanes."
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
advent:
  calendar: "aidvent-2026"
  day: 17
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Polyrizzems: turning a web app into a YouTube channel"
    subheading: "How I turned a React polyrhythm app for 3 people into YouTube videos for a TV audience of tens of thousands."
    logo:
      src: "../../assets/media/polyrizzems-web-app-first/header-emblem.avif"
      alt: ""
      decorative: true
    image:
      src: "../../assets/media/polyrizzems-web-app-first/header-backdrop.avif"
      alt: ""
      decorative: true
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          Nearly half of the views on [Polyrizzems](https://www.youtube.com/@polyrizzems) come from a TV. Nothing I have ever built before has had a TV audience, and I certainly didn't set out to build it for TV. I built a small React web app for PC, then repackaged the same core engine into automated YouTube videos. However, I've found that automated does not mean that human creativity is no longer needed.
      - type: "slider"
        visible: 3
        items:
          - kind: "embed"
            provider: "youtube"
            id: "CQ0deMUQThU"
            title: "3 against 4 polyrhythm: Polyrizzems Short"
            aspect: "9:16"
            label: "3 vs 4"
            poster:
              src: "../../assets/media/polyrizzems-web-app-first/short-3-vs-4.avif"
              alt: "Polyrizzems 3 against 4 Short showing neon balls bouncing along vertical lanes."
          - kind: "embed"
            provider: "youtube"
            id: "pPfB5BWW7JA"
            title: "The pendulum wave polyrhythm: Polyrizzems Short"
            aspect: "9:16"
            label: "Pendulum"
            poster:
              src: "../../assets/media/polyrizzems-web-app-first/short-pendulum.avif"
              alt: "Polyrizzems Pendulum Wave Short showing glowing dots moving in a wave pattern."
          - kind: "embed"
            provider: "youtube"
            id: "q2MdDMuNkXM"
            title: "Autumn Leaves in 5/4: Polyrizzems Short"
            aspect: "9:16"
            label: "Autumn Leaves"
            poster:
              src: "../../assets/media/polyrizzems-web-app-first/short-autumn-leaves-5-4.avif"
              alt: "Polyrizzems Autumn Leaves in 5/4 Short showing bouncing autumn leaf shapes with chord and tempo badges."
          - kind: "embed"
            provider: "youtube"
            id: "l8eLGaYwsKg"
            title: "The Devil's Tritone: Polyrizzems Short"
            aspect: "9:16"
            label: "Tritone"
            poster:
              src: "../../assets/media/polyrizzems-web-app-first/short-devils-tritone.avif"
              alt: "Polyrizzems Halloween Devil's Tritone Short with themed shapes bouncing in lanes."
          - kind: "embed"
            provider: "youtube"
            id: "0nsP_oPKN0w"
            title: "Fast 3 against 7 polyrhythm: Polyrizzems Short"
            aspect: "9:16"
            label: "Fast 3 vs 7"
            poster:
              src: "../../assets/media/polyrizzems-web-app-first/short-fast-3-vs-7.avif"
              alt: "Polyrizzems Fast 3 against 7 Short showing bouncing balls and beat counters."
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "A browser app for laptops and tablets"
      - type: "prose"
        markdown: |-
          Polyrizzems is a polyrhythm you can watch. Each lane is a coloured ball bouncing a different number of times in the same bar, three against four, say, and the sound is synthesised in the browser as each one lands, so you can hear where the beats collide and see why.

          It started in June as a rough prototype I'd vibe coded in [Google AI Studio](https://aistudio.google.com/). We'd seen something similar on YouTube with balls bouncing up and down, and my twins really enjoyed watching it with the beeps. I like music; I used to have a drum kit at home, and polyrhythms are something I'm interested in despite not being very good at them. The app lives in my mini-apps monorepo, a [pnpm](https://pnpm.io/) workspace of small React and [Vite](https://vite.dev/) apps that I share with the boys.

          At that point, the audience was pretty much just the twins and me. Even getting it onto our Fire Kids tablet was a detour: wrapping it as an APK didn't work, because as far as I could find, Amazon Kids only lets you share apps from Amazon's own store into a child's profile, so a sideloaded one never appears. Adding the URL to the child's approved web content worked instead.
      - type: "slider"
        visible: 1
        items:
          - kind: "image"
            label: "Live board"
            caption: "The live Polyrizzems web app: four lanes (3:4:5:6), live chord and groove badges, and controls to add lanes or change themes."
            image:
              src: "../../assets/media/polyrizzems-web-app-first/app-screenshot.avif"
              alt: "The live Polyrizzems web app showing four neon bouncing balls with faces in vertical lanes (3 C4, 4 E4, 5 G4, 6 C5), live badges for C Major chord, 3:4:5:6 ratio, 60 BPM tempo, Ball theme, Straight groove, and bottom controls including Add a RIZZEM."
          - kind: "image"
            label: "Add a lane"
            caption: "The lane editor: set beats, chromatic note, volume, neon colour, shape theme, and face expression for each track."
            image:
              src: "../../assets/media/polyrizzems-web-app-first/app-add-lane.avif"
              alt: "The Polyrizzems Add a RIZZEM lane editor modal open over the board, showing beat count, chromatic note picker, volume slider, colour swatches, shape themes including Autumn Leaf, Pumpkin, Snowflake, and Planet, and face expression icons."
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Same engine, different medium"
      - type: "prose"
        markdown: |-
          In August I thought it would be fun for the boys to watch Polyrizzems on the TV, so I created a YouTube channel. The plan was to create seven Shorts a week, plus a longer compilation of all seven. I knew myself well enough to know that if every video meant a screen recording and an edit, I'd get bored and stop.

          So instead of recording the app, I gave it a render mode switched on by the URL. A video is just a JSON spec describing which lanes play, which notes, how many bars, and when each lane comes in and leaves. One command starts Vite, opens the app in headless Chrome through [Puppeteer](https://pptr.dev/), and steps a fake clock forward one frame at a time at 60 fps. The audio is synthesised offline with the [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API), and [ffmpeg](https://ffmpeg.org/) puts the frames and sound together in both portrait and landscape. Nothing runs in real time, so there are no dropped frames, and the same spec gives the same video on any machine.
      - type: "diagram"
        width: "content"
        alt: "One shared Board component drives both the live Polyrizzems web app and the headless video renderer. A JSON spec feeds Vite with Puppeteer at 60 fps and offline Web Audio, then ffmpeg combines them into portrait Shorts and landscape compilations for YouTube."
        caption: "One Board component powers both the live web app and the offline video pipeline."
        code: |-
          flowchart LR
            B["Shared Board component"] --> W["Live web app"]
            B --> R["Vite + Puppeteer (60 fps)"]
            S["JSON spec"] --> R
            S --> A["Offline Web Audio"]
            R --> F["ffmpeg"]
            A --> F
            F --> Y["YouTube Shorts & compilations"]
      - type: "prose"
        markdown: |-
          That put out 79 videos in the channel's first eleven weeks without me editing a single one by hand. More importantly, repackaging the app as video took it somewhere a React page was never going to go on its own: straight into people's living rooms, with TVs accounting for 49.9% of views.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "When the content upgrades the app"
      - type: "prose"
        markdown: |-
          The part I didn't expect was how much making videos for that audience would push the web app forward, and how much of it still needed a human in charge.

          AI handles the mechanics through agent skills (Markdown instructions any coding agent can follow), turning my ideas into plan files and JSON specs so I'm not plotting rhythms bar by bar. Once a spec is ready, plain scripts handle the rendering and YouTube uploads without a model in the loop.

          What AI couldn't do was direct the channel. I tried getting it to come up with video ideas, and I don't think I ever used a single suggestion. Even seemingly simple content needed a human touch to make it watchable. The weekly themes were mine: I was suggesting the days, previewing and testing each one in the browser, and changing them until they worked.

          Trying to keep the channel interesting pushed me to add novel ideas I would never have bothered building for a standalone browser app: visual shapes beyond the default ball (autumn leaves, pumpkins, snowflakes, planets, etc.), beat accents, shuffle and swing timing, chromatic scale support, and inverted chord naming for the live badges. Because the interactive app and the video renderer share one Board component and the same layout and animation code, a visual change can't land in one and miss the other. Working on the content made the app much better, without a separate roadmap.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Don't trap your app in a browser tab"
      - type: "prose"
        markdown: |-
          If you build something interactive, it doesn't have to stay stuck in a browser tab waiting for people to visit a URL. Give the core engine a mode a script can drive, repackage it into another medium, and you can reach an audience your web app never would, while letting the content push the product forward. Just don't expect the automation to have the ideas; that part is still yours.
  - type: "intro"
    surface: "muted"
    lead: "Play with Polyrizzems in your browser, watch what the same engine makes on YouTube, or read the code."
    cta:
      label: "Open Polyrizzems"
      href: "https://miniapps.sammullins.co.uk/apps/music/poly-rizzems/"
    secondaryCta:
      label: "Watch on YouTube"
      href: "https://www.youtube.com/@polyrizzems"
    moreCtas:
      - label: "Read the code on GitHub"
        href: "https://github.com/Mulliman/mini-apps/tree/master/apps/music/poly-rizzems"
---

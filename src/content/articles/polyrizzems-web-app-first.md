---
title: "Polyrizzems: turning a web app into a YouTube channel"
description: "How turning a small React polyrhythm app into automated YouTube videos found a 49.9% TV audience, and how feeding that channel upgraded the web app."
date: "2026-12-17"
cover:
  src: "../../assets/media/polyrizzems-web-app-first/cover.avif"
  alt: "AIdvent 2026 Day 17. Polyrizzems: turning a web app into a YouTube channel. A browser window with four neon polyrhythm lanes pointing to a TV screen playing the same lanes, labelled TV 49.9%."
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
    subheading: "How turning a small React polyrhythm app into automated YouTube videos found a 49.9% TV audience, and how feeding that channel upgraded the web app."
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
          Nearly half of the people watching [Polyrizzems](https://www.youtube.com/@polyrizzems) are doing it on a TV: 49.9% of views, according to YouTube Studio. Nothing I have ever built before has had a TV audience, and I certainly didn't set out to build a TV app. I built a small React web app for laptops and tablets, then repackaged the same core engine into automated YouTube videos.
      - type: "figures"
        width: "narrow"
        items:
          - title: "TV views"
            value: "49.9"
            suffix: "%"
            text: "Share of views watched on TV, according to YouTube Studio."
          - title: "Videos"
            value: "79"
            text: "Published in the first eleven weeks without a single hand edit."
          - title: "Extra shapes"
            value: "16"
            text: "Visual themes built for the channel that landed straight in the web app."
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "A browser toy for laptops and tablets"
      - type: "prose"
        markdown: |-
          Polyrizzems is a polyrhythm you can watch. Each lane is a coloured ball bouncing a different number of times in the same bar, three against four, say, and the sound is synthesised in the browser as each one lands, so you can hear where the beats collide and see why.

          It started in June as a rough prototype I'd made in Google AI Studio. We'd seen something similar on YouTube with balls bouncing up and down, and my twins really enjoyed watching it with the beeps. I'm also interested in music; I used to play drum kit at home, and polyrhythms are something I'm interested in despite not being very good at them. The app lives in my mini-apps monorepo, a pnpm workspace of small React and Vite apps that share a header and sit on one subdomain.

          At that point, the audience was anyone with a browser or a tablet. Even getting it onto our Kindle Fire Kids tablet was a detour: wrapping it as an APK didn't work, because as far as I could find, Amazon Kids only lets you share apps from Amazon's own store into a child's profile, so a sideloaded one never appears. Adding the URL to the child's approved web content worked instead. Because the app loads nothing from other sites (the sound is synthesised and there are no web fonts), it ended up as a clean, self-contained page.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Same engine, different medium"
      - type: "prose"
        markdown: |-
          In August I wanted a YouTube channel: seven Shorts a week, plus a longer compilation of all seven. I knew myself well enough to know that if every video meant a screen recording and an edit, I'd get bored and stop.

          So instead of recording the app, I gave it a render mode switched on by the URL. A video is just a JSON spec describing which lanes play, which notes, how many bars, and when each lane comes in and leaves. One command starts Vite, opens the app in headless Chrome through Puppeteer, and steps a fake clock forward one frame at a time at 60 fps. The audio is synthesised offline with the Web Audio API, and ffmpeg puts the frames and sound together in both portrait and landscape. Nothing runs in real time, so there are no dropped frames, and the same spec gives the same video on any machine.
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
      - type: "embed"
        provider: "youtube"
        id: "fZ_NaS3zgC0"
        title: "Polyrhythm basics (7 essential polyrhythms compilation) by Polyrizzems"
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "When the content upgrades the app"
      - type: "prose"
        markdown: |-
          The part I didn't expect was how much the YouTube audience would push the web app forward.

          Agents handle the weekly planning through two plain Markdown skills in the repo (`polyrizzems-plan` and `polyrizzems-video`), so they aren't tied to one agent or model. Each week is a folder of plan files with titles, descriptions, and draft JSON specs. I preview each spec in the browser, and if something looks or sounds off, I get the model to tweak the spec rather than opening a video editor. Neither the render script nor the upload script calls a model; once the plan is ready, the build and YouTube Data API upload are plain scripts.
      - type: "callout"
        tone: "warning"
        title: "The grey-balls guard"
        body: "That boundary still needed a guard. One batch of generated specs came back with every ball grey and the beat numbers invisible, because the colour field had been left out and the renderer assumed it was there. Prompting harder wouldn't have fixed that for good, so a normalising script now fills in missing colours, frequencies, and mix levels before anything renders."
      - type: "prose"
        markdown: |-
          Trying to keep a weekly channel interesting forced features I would never have bothered building for a standalone browser toy. Seasonal and musical themes led to 16 visual shapes beyond the default ball (autumn leaves, pumpkins, snowflakes, planets, a V Mask), chromatic scale support, swing timing with beat accents, and inverted chord detection for the live badges. Because the interactive app and the video renderer share one Board component and the same layout and animation code, a visual change can't land in one and miss the other. Every feature invented for a video upgraded the web app automatically.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Don't trap your app in a browser tab"
      - type: "prose"
        markdown: |-
          If you build something interactive, it doesn't have to stay stuck in a browser tab waiting for people to visit a URL. Give the core engine a mode a script can drive, repackage it into another medium, and you can reach an audience your web app never would, while letting the content push the product forward.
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

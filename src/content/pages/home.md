---
title: "Sam Mullins"
description: "Sam Mullins is a web developer and Sitecore team lead in Bournemouth: a C# specialist who kept adding skills, from front end and DevOps to leading a team and AI engineering."
authorship: "sam-ai"
blocks:
  # 509-symmetry (Sam, 27 November 2026): every band has a centred heading and at most a two-line
  # centred subtitle; longer text is left-aligned in a narrow column; components are balanced; no
  # hairline rules. Bands alternate muted and default.
  - type: "hero"
    variant: "plain"
    align: "center"
    heading: "~~Jack of all trades?~~ Sam with software skills"
    subheading: "I'm Sam, a web developer in Bournemouth."
    logo:
      src: "../../assets/media/home/header-emblem.avif"
      alt: ""
      decorative: true
    image:
      src: "../../assets/media/home/header-backdrop.avif"
      alt: ""
      decorative: true
    ctas:
      - label: "See what I've built"
        href: "/software/"
      - label: "Read the articles"
        href: "/articles/"
  - type: "section"
    surface: "default"
    blocks:
      - type: "quote"
        variant: "display"
        text: "What is wrong with being a jack of all trades?"
        attribution: "My website, in 2011"
      - type: "prose"
        markdown: |-
          Back then I liked design, front-end, and back-end development, and naively thought that made me a jack of all trades. In reality I was just starting out, right as web development was splitting into specialisms.

          Fifteen years on, with AI changing how software gets made, that question looks very different.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "First, a C# CMS specialist"
        lead: "My first decade was at Redweb, going deep on C# and web content management."
      - type: "split"
        ratio: "2:1"
        narrow: true
        columns:
          - - type: "prose"
              markdown: "I started there as a student developer, built web applications and ecommerce sites on Sitecore and Umbraco, and became certified in both."
          - - type: "logoWall"
              variant: "badges"
              logos:
                - name: "Sitecore"
                  logo: "../../assets/media/badges/sitecore.avif"
                  href: "https://www.sitecore.com/"
                  details: "Sitecore is an enterprise content management and digital experience platform, built on .NET. Large organisations use it to run big, personalised websites."
                - name: "Umbraco"
                  logo: "../../assets/media/badges/umbraco.avif"
                  href: "https://umbraco.com/"
                  details: "Umbraco is a free, open source content management system, built on .NET. It's popular with agencies, and has a friendly community behind it."
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Working with clients"
        lead: "Agency work put me in front of clients, both in the development team and on site as a consultant."
      # Sam to write one or two sentences per client on his involvement (27 November 2026).
      - type: "logoWall"
        variant: "icons"
        hint: "Select a client to see what I did there."
        note: "Organisations are named solely to describe past agency project work, and listing them does not imply endorsement."
        logos:
          - name: "Action on Hearing Loss"
            sub: "now RNID"
            icon: "hearing"
            details: "Part of the development team for two rebuilds of this site on Sitecore, including an ecommerce shop."
          - name: "Royal College of Surgeons"
            icon: "medical"
            details: "Built and maintained a new Sitecore site, and worked on site as a consultant building an API for custom access to internal business systems."
          - name: "RNLI"
            icon: "lifeboat"
            details: "Main developer on the team maintaining and improving the RNLI Sitecore site for years, working in sprints directly with RNLI staff."
          - name: "Walk Your Socks Off"
            sub: "for Guide Dogs"
            icon: "paw"
            details: "Main developer on a campaign website built on Sitecore to a tight deadline."
          - name: "Mace"
            icon: "construction"
            details: "Main developer on a Sitecore corporate website with a custom vacancy portal."
          - name: "Channel 4"
            icon: "broadcast"
            details: "Part of a team that created an internal Umbraco website for Channel 4."
          - name: "Clarion Housing"
            icon: "housing"
            details: "Part of a team that maintained and upgraded a Sitecore website."
          - name: "City & Guilds"
            icon: "education"
            details: "Part of a team that developed and maintained a large bespoke web application built in C# and JavaScript."
          - name: "haart"
            icon: "property"
            details: "Part of a team that maintained an Umbraco website."
          - name: "Farrow & Ball"
            icon: "decorating"
            details: "Part of a team that built a custom web application using C# and JavaScript."
          - name: "Healthspan"
            icon: "wellness"
            details: "Provided on-site consulting connecting an internal Redweb team with another third-party supplier."
          - name: "Insight Vacations"
            icon: "travel"
            details: "Part of a team that developed and maintained a Sitecore website."
      - type: "prose"
        markdown: "I trained their teams, advised on their platforms, and built sites that connected to CRMs, payment providers, vacancy portals, and their own internal systems."
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Into enterprise"
        lead: "In 2021 I moved in-house to LV=. Two TUPE transfers later, each employer has been bigger than the last."
      # Sam: just the marks (the LV= heart, the Allianz and Tata symbols), with the names as text.
      - type: "figures"
        variant: "ladder"
        align: "center"
        items:
          - title: "LV="
            logo: "../../assets/media/employers/lv-heart.avif"
            prefix: "About"
            value: "1,500"
            suffix: "colleagues"
            text: "I joined as a senior analyst developer in 2021, and was the main developer on the ElectriX website, with Sitecore behind it and React in front."
          - title: "Allianz"
            logo: "../../assets/media/employers/allianz-mark.avif"
            prefix: "Over"
            value: "150,000"
            suffix: "colleagues"
            text: "My role moved to Allianz Technology under TUPE in 2023, where I became the Sitecore team lead."
          - title: "TCS"
            logo: "../../assets/media/employers/tata-mark.avif"
            prefix: "Over"
            value: "500,000"
            suffix: "colleagues"
            text: "My role moved to Tata Consultancy Services under TUPE in 2025, and I carried on leading the team on the Allianz account."
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "My skills kept broadening"
        lead: "Running bigger platforms meant looking after more of the stack, so I kept learning."
      - type: "indexList"
        variant: "columns"
        items:
          - title: "Front end"
            icon: "code"
            text: "React, TypeScript, and JavaScript: at work on ElectriX and lv.com, and outside work on my own projects."
          - title: "DevOps"
            icon: "loop"
            text: "Azure DevOps pipelines for dependable builds and automated releases."
          - title: "Infrastructure"
            icon: "server"
            text: "Sitecore Managed Cloud on Azure Kubernetes Service, run with PowerShell, Ansible, and Terraform."
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Then a team lead"
        lead: "Leading a team turned out to be a trade of its own."
      - type: "indexList"
        variant: "columns"
        items:
          - title: "Mentoring"
            icon: "users"
            text: "Line managing and mentoring up to seven developers, helping each of them progress towards their own goals and play to their strengths."
          - title: "Several streams"
            icon: "layers"
            text: "Keeping several pieces of work moving at once, without dropping any."
          - title: "Requirements"
            icon: "translate"
            text: "Turning what the business asks for into clear requirements developers can ship."
          - title: "Coordinating"
            icon: "network"
            text: "Lining up changes that cross teams, environments, and workstreams."
          - title: "Agile delivery"
            icon: "iteration"
            text: "Running sprints and delivery, including almost a year as Scrum Master."
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "But it was never just a job"
        lead: "I love making software, so I keep doing it outside work: an award-winning Umbraco package, games, websites, and tools for editing photos."
      - type: "cards"
        variant: "full"
        columns: 1
        items:
          - title: "xStatic for Umbraco"
            text: "A free package that generates static HTML sites from Umbraco content, so simple sites can be hosted cheaply and served fast."
            href: "/software/xstatic-for-umbraco/"
            cta: "See the package"
            award:
              label: "Winner"
              title: "Umbraco Package Award"
              detail: "Best newcomer 2021"
            image:
              src: "../../assets/media/egdifrhl/banner.avif"
              alt: ""
              decorative: true
      - type: "cards"
        variant: "full"
        columns: 3
        items:
          - title: "Is Baby In A Book?"
            text: "A website that helps parents find books with their baby's name in them. We built it after struggling to find any for our twins."
            href: "/software/is-baby-in-a-book/"
            image:
              src: "../../assets/media/ycspud32/biab-sam-site.avif"
              alt: ""
              decorative: true
          - title: "PanoCapture"
            text: "A free and open source plugin for Capture One that makes panoramas from several photos."
            href: "/software/panocapture/"
            image:
              src: "../../assets/media/tolji2b5/panocapture.avif"
              alt: ""
              decorative: true
          - title: "PostCapture"
            text: "A Capture One plugin and standalone program that adds watermarks and borders to photos based on their EXIF data."
            href: "/software/postcapture/"
            image:
              src: "../../assets/media/irbdcjra/postcapture.avif"
              alt: ""
              decorative: true
      - type: "cards"
        variant: "row"
        columns: 2
        items:
          - title: "The Imposter"
            text: "Everyone knows the secret word except one. Find them."
            href: "/party-games/the-imposter/"
            image:
              src: "../../assets/media/party-games/imposter.avif"
              alt: ""
              decorative: true
          - title: "It All Ends In Tiers"
            text: "Rank five things. Guess how your friends rank them. In beta."
            href: "/party-games/tiers/"
            image:
              src: "../../assets/media/party-games/tiers.avif"
              alt: ""
              decorative: true
          - title: "Blowhard"
            text: "Invent a convincing fake answer. Spot the truth among the bluffs. In beta."
            href: "/party-games/blowhard/"
            image:
              src: "../../assets/media/party-games/blowhard.avif"
              alt: ""
              decorative: true
          - title: "Spoof"
            text: "Hide some coins. Call the total. Don't be the last one left. In beta."
            href: "/party-games/spoof/"
            image:
              src: "../../assets/media/party-games/spoof.avif"
              alt: ""
              decorative: true
      - type: "intro"
        cta:
          label: "See all my software"
          href: "/software/"
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Getting ready for the agentic era"
        lead: "It started with local models at home, and led to an AI-first team at work."
      - type: "split"
        ratio: "1:2"
        narrow: true
        columns:
          - - type: "logoWall"
              variant: "badges"
              logos:
                - name: "Claude Certified Architect, Professional badge on Credly"
                  logo: "../../assets/media/badges/cca-p.avif"
                  href: "https://www.credly.com/badges/a553e2de-25f7-4a53-800b-74d5512b61e0/public_url"
                - name: "Claude Certified Architect, Foundations badge on Credly"
                  logo: "../../assets/media/badges/cca-f.avif"
                  href: "https://www.credly.com/badges/fd2ce096-8dd2-40df-90cd-421011cfa5b2/public_url"
          - - type: "prose"
              markdown: |-
                At home I ran local models such as Qwen, generated images with ComfyUI, and tried local agents with Hermes. Then I moved on to writing real application code with Claude Code, GitHub Copilot, Antigravity, and OpenCode. This site is one of those experiments, and every page says whether I wrote it alone or with AI.

                At work, our tech lead and I took what I'd learned and moved the team to an AI-first workflow, with developers reviewing the output and a shared marketplace of Claude skills.

                Along the way I became a [Claude Certified Architect, Foundations](https://www.credly.com/badges/fd2ce096-8dd2-40df-90cd-421011cfa5b2/public_url) (CCAR-F), then a [Claude Certified Architect, Professional](https://www.credly.com/badges/a553e2de-25f7-4a53-800b-74d5512b61e0/public_url) (CCAR-P).
  - type: "section"
    surface: "default"
    blocks:
      # Sam: what still needs a person, as icons that map to his skills.
      - type: "intro"
        heading: "Fifteen years later"
        lead: "Coding agents now do more and more of the narrow, specialist work. The rest still needs a person."
      - type: "indexList"
        variant: "columns"
        items:
          - title: "Choosing the problem"
            icon: "target"
            text: "Pointing agents at what matters, shaped by years of working with clients and the business."
          - title: "Spotting the mistakes"
            icon: "review"
            text: "Knowing enough across disciplines to see when they've got it wrong."
          - title: "Seeing the whole"
            icon: "puzzle"
            text: "Making sure the front end, back end, pipelines, and infrastructure still fit together."
          - title: "Leading the people"
            icon: "users"
            text: "Helping a team of developers work with agents, and keep growing themselves."
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        lead: "With software changing this fast, being good at several trades is the job now."
      # Sam: a subtle separation, Jack struck through again as it scrolls in.
      - type: "statement"
        variant: "manifesto"
        align: "center"
        lines:
          - "But I don't want to be ~~Jack~~."
          - "I just want to be Sam."
      # Sam: the S, A and M lines are plainish; don't telegraph the pun.
      - type: "statement"
        variant: "acrostic"
        align: "center"
        lines:
          - "Skilled software specialist shaping, scaling, and securing sites."
          - "Anthropic-accredited AI ace automating actions with agents."
          - "Mentor, manager, and mediocre marketer of myself."
      - type: "intro"
        cta:
          label: "Find me on LinkedIn"
          href: "https://www.linkedin.com/in/sam-mullins-31471425/"
        secondaryCta:
          label: "Read my CV"
          href: "/cv/"
  # Sam (30 November 2026): the AIdvent calendar, until its promoteUntil day.
  - type: "adventHub"
    calendar: "aidvent-2026"
  # Sam (26 November 2026): end on what he has been up to recently, before the footer.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "What I've written lately"
      - type: "listing"
        variant: "grid"
        query:
          from: "articles"
          # Every article is archived until the launch articles land; newest first either way.
          archived: "include"
          limit: 3
      - type: "intro"
        cta:
          label: "Read all my articles"
          href: "/articles/"
---

---
title: "Building technical confidence to release xStatic"
description: "How one contributor's issue and pull request pushed me to rebuild xStatic's tests, CI, and release pipeline for agents across Umbraco 17, 18, and 19."
date: "2026-12-02"
cover:
  src: "../../assets/media/one-issue-is-all-it-takes/cover.avif"
  alt: "xstatic: one issue is all it takes, AIdvent 2026 Day 2, styled as a blue cassette single sleeve with a pull-request icon on the spine and 546 tests on the flap."
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
advent:
  calendar: "aidvent-2026"
  day: 2
# Dua Lipa themed headings (Sam, 1 December 2026): cassette cover "One issue is all it takes", Don't start now, New rules, Training season, Levitating.
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Building technical confidence to release xStatic"
    subheading: "How one contributor's issue and pull request pushed me to rebuild xStatic's tests, CI, and release pipeline for agents across Umbraco 17, 18, and 19."
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          On 16 November, Heather raised three issues and ported one of her earlier pull requests to [xStatic](/software/xstatic-for-umbraco/)'s version 17 branch, adding a setting to exclude chosen document types from generation. xStatic is my free, open-source static site generator for [Umbraco](https://umbraco.com/), and seeing that PR made me realise people were still using it and relying on it. All it takes is a small amount of interest to make a big change, so thank you, Heather.

          A week later, xStatic had releases for Umbraco 17 and 18, a beta for 19, and nearly 400 automated tests where there had been 13. That week was the move from maintaining it code-first, where I wrote every change and acted as my own safety net, to an agent-first workflow where the build is the safety net instead.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Don't start now: why I paused the Umbraco 18 release"
        lead: "Upgrading the code wasn't the bottleneck; trusting it enough to release was."
      - type: "prose"
        markdown: |-
          I had actually started an Umbraco 18 branch back on 2 October, and then left it sitting for over six weeks. Every time I looked at it, I found something more interesting to do than regression-test the package by hand so I could publish it. Until November, every release followed the same manual routine on my own machine: write the change, click through the backoffice to check it, and tag a release.

          With Umbraco now running a long-term support release (17) alongside newer majors (18 and 19), every fix lands three times. If I was going to keep maintaining multiple versions of xStatic, I needed it to be as easy as possible. Rather than forcing the v18 release out straight away, I stepped back to build the guardrails and automation that would let coding agents do the heavy lifting safely.
      - type: "figures"
        items:
          - title: "v17.2.0 (17 Nov)"
            value: "13"
            text: "Playwright tests only; zero C# or front-end unit tests."
          - title: "v18.0.0 (23 Nov)"
            value: "388"
            text: "278 C#, 74 Vitest, and 36 Playwright tests six days later."
          - title: "v18.2.0 (27 Nov)"
            value: "546"
            text: "362 C#, 141 Vitest, and 43 Playwright tests across the repo."
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "New rules: tests, checks, and release gates"
        lead: "If agents are going to maintain three majors, the safety net has to live in the repo, not in my head."
      - type: "indexList"
        variant: "columns"
        width: "narrow"
        size: "small"
        items:
          - title: "Tests on every layer"
            icon: "test"
            text: "[xUnit](https://xunit.net/) C# unit tests, [NUnit](https://nunit.org/) integration tests against SQLite, [Vitest](https://vitest.dev/) for the backoffice UI, and [Playwright](https://playwright.dev/) against a real Umbraco instance spun up in [GitHub Actions](https://github.com/features/actions)."
          - title: "Gated PRs and security"
            icon: "secure"
            text: "Branch protection on `master` and `lts/17` gates pull requests on linting, builds, and unit tests, with [CodeQL](https://codeql.github.com/) scanning every PR and [OpenSSF Scorecard](https://scorecard.dev/) rating the repo's security posture."
          - title: "One release pipeline"
            icon: "download"
            text: "Seven old per-package publish workflows became one `release.yml` that runs the test and Playwright suites, packs all nine packages under one version, and pushes to [NuGet](https://www.nuget.org/packages/xstatic/) via Trusted Publishing."
      - type: "prose"
        markdown: |-
          ### Clear boundaries for agents

          Writing unit tests is cheap now that an agent does it, and the same goes for GitHub workflows. The repo now carries an [`AGENTS.md`](https://github.com/Mulliman/xStatic-for-Umbraco/blob/master/AGENTS.md) that sets out the build commands, definition of done, and a strict one-way branch flow: changes land on `master` (Umbraco 18) first, fixes get cherry-picked down to `lts/17`, and `master` merges up into `feature/19`.

          Agents prepare branches, release notes, and checks, and every PR publishes preview packages to GitHub Packages so I can try them in a real site if needed. Tagging a release and pushing to NuGet stays my decision alone:
      - type: "code"
        lang: "markdown"
        filename: "RELEASING.md"
        excerpt: true
        source: "https://github.com/Mulliman/xStatic-for-Umbraco/blob/master/RELEASING.md?plain=1"
        code: |-
          Releases are the maintainer's decision. Agents prepare branches, notes and checks, but never create tags or
          releases, or push to NuGet.

          All 9 packages (`xStatic`, `xStatic.Core`, `xStatic.Client`, `xStatic.Netlify`, `xStatic.Git`, `xStatic.Ftp`,
          `xStatic.Cloudflare`, `xStatic.AI`, `xStatic.RemoteOperations`) are released together with one version, taken from the tag.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Training season: finding what didn't work and making it better"
        lead: "Every bug the tests caught, and every snag an agent hit, became a fix and a permanent rule."
      - type: "prose"
        markdown: |-
          ### Fixing bugs that had been hiding in plain sight

          As soon as the agents started writing real tests against the deployers and generators, bugs fell out that manual testing had missed for ages. Running the FTP deployer against a real FTP server caught that it was reporting success even when files had not been uploaded, and was failing to update files that already existed on the server. Fixing both and keeping real-server FTP tests in the suite means they stay fixed.

          Unit tests on the core package found two more quiet ones: `DoNotDeletePaths` was not actually being read from `appsettings`, and pages that failed to download were being stored as empty files instead of reported as errors.

          ### Turning agent snags into repo rules

          It was not just xStatic that got better; the instructions for the agents did too. Running `npm run generate` in the backoffice client deletes and rewrites the API client folder in a layout the existing code cannot import, breaking the build. Rather than hoping the next session remembers, that rule now sits in `AGENTS.md` under "Do not edit" alongside the exact test commands and branch rules.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Levitating: gliding through changes across three majors"
        lead: "With the automation in place, shipping feels lighter for me and for anyone contributing."
      - type: "prose"
        markdown: |-
          ### What a change looks like now

          There is no formal ticket process as such. I normally start with a grilling session with a model to scope the change, where it asks me questions until we agree on what is being built. Then I set it off, with other agents checking the work as it goes, and finish with a lighter-touch code review and a quick manual check before releasing. I use [Claude](https://www.anthropic.com/claude) Opus 5.5 and Gemini 4 Neon for this, and for this kind of work they are pretty much interchangeable.

          That flow is how xStatic 17.3.0, 18.0.0, and 19.0.0-beta all shipped on 23 November, and how 17.5.0, 18.1.0, 18.2.0, and later 19 betas followed without drama. Before, I was fearful that I was going to be breaking things and only finding out from somebody else. Now I can keep pushing out changes with confidence, and anyone opening a pull request gets the same CI feedback without needing to know where the bodies are buried.
  - type: "cards"
    heading: "More from the site"
    variant: "text"
    columns: 2
    surface: "muted"
    items:
      - title: "xStatic for Umbraco"
        text: "What xStatic does, supported deployers, and links to the full documentation."
        href: "/software/xstatic-for-umbraco/"
        cta: "Read about xStatic"
      - title: "Five constraints that stop my site becoming slop"
        text: "Day 1 of AIdvent: the build, voice, design, and verification rules behind this site."
        href: "/articles/constraints-stop-slop/"
        cta: "Read day 1"
  - type: "intro"
    surface: "default"
    lead: "xStatic 18 is on NuGet now, with 17 on long-term support and 19 in pre-release. The repo, workflows, and AGENTS.md are all public if you want to borrow the setup."
    cta:
      label: "Install xStatic on NuGet"
      href: "https://www.nuget.org/packages/xstatic/"
    secondaryCta:
      label: "See the code on GitHub"
      href: "https://github.com/Mulliman/xStatic-for-Umbraco"
---

---
title: "xStatic 19 is out: same-day support for Umbraco 19"
description: "xStatic 19.0.0 shipped the day Umbraco 19 did, with security updates for 17 and 18 alongside it. What changed, what breaks, and which version to use."
date: "2026-12-10"
cover:
  src: "../../assets/media/xstatic-19-same-day-umbraco-19/cover.avif"
  alt: "Release, 10 December 2026. xStatic 19 is out: same-day support for Umbraco 19, on a dark title card with the Sam Mullins logo."
authorship: "sam-ai"
archived: false
theme: "xstatic"
tags: ["umbraco", "xstatic"]
blocks:
  - type: "hero"
    variant: "plain"
    heading: "xStatic 19 is out: same-day support for Umbraco 19"
    subheading: "xStatic 19.0.0 shipped the day Umbraco 19 did, with security updates for 17 and 18 alongside it. What changed, what breaks, and which version to use."
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          Umbraco 19 came out on 10 December 2026, and [xStatic](/software/xstatic-for-umbraco/) 19.0.0 shipped the same day. All nine xStatic packages are released together, and they need Umbraco 19.0.0 or later on .NET 11.
      - type: "figures"
        width: "narrow"
        items:
          - title: "Days after Umbraco 19"
            value: "0"
            text: "Both released on 10 December 2026."
          - title: "Packages released together"
            value: "9"
            text: "Every xStatic package moves to 19.0.0."
          - title: "Build warnings"
            value: "0"
            text: "The 19.0.0 build is clean."
      - type: "code"
        lang: "powershell"
        code: "dotnet add package xStatic --version 19.0.0"
        effect: "changes"
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Release day was mostly a version bump"
        lead: "The betas tracked Umbraco's release candidate, so the hard part was done before 19.0.0 arrived."
      - type: "prose"
        markdown: |-
          I started the 19 line on 23 November, against Umbraco 19's first release candidate, and kept the betas in step with the 18 releases as they went out. By the time Umbraco 19.0.0 landed, building against it was a version bump, a test run and some cleanup.
      - type: "indexList"
        variant: "numbered"
        width: "narrow"
        items:
          - title: "19.0.0-beta"
            meta: ["23 Nov"]
            text: "The first beta, for Umbraco 19.0.0-rc1 on .NET 11."
          - title: "19.0.0-beta2"
            meta: ["25 Nov"]
            text: "Caught up with everything in 18.1.0."
          - title: "19.0.0-beta3"
            meta: ["27 Nov"]
            text: "Picked up the front-end form post fix from 18.2.0."
          - title: "19.0.0"
            meta: ["10 Dec"]
            text: "Built on the final Umbraco 19.0.0, with everything in 18.2.1, including the Cloudflare Workers deployer."
      - type: "prose"
        markdown: |-
          ### The one thing Umbraco 19 changed under me

          Umbraco 19 changed how the backoffice signs users in: it now uses a cookie rather than a bearer token. xStatic's backoffice API accepts both, so the backoffice works, and [remote operations](https://mulliman.github.io/xStatic-for-Umbraco/Remote-Operations.html) through Umbraco API users, which still get bearer tokens, keep working too.

          ### Nothing goes to NuGet untested

          The [release workflow](https://github.com/Mulliman/xStatic-for-Umbraco/blob/master/.github/workflows/release.yml) installs the packages on a fresh Umbraco site and runs Playwright against it before anything is published. That's what made a same-day release feel safe rather than brave. If you build packages yourself, it's the step I'd add first; I wrote up the full setup in [layered testing for an Umbraco package](/articles/layered-testing-for-an-umbraco-package/).
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "What comes with it"
        lead: "Everything from the 18.x line, plus some groundwork for Umbraco 20."
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "Cloudflare Workers deployer"
            icon: "cloud"
            meta: ["From 18.2.0"]
            text: "Publishes the site as Workers static assets, with a creator that sets the Worker up for you. I covered why it exists in [Cloudflare for xStatic](/articles/xstatic-cloudflare-deployers/)."
          - title: "Front-end form posts fixed"
            icon: "construction"
            meta: ["From 18.2.0"]
            text: "Forms on the live Umbraco site no longer fail with a duplicate endpoint name error."
          - title: "Ready for Umbraco 20"
            icon: "growth"
            meta: ["New in 19"]
            text: "The generators no longer use `UrlSegment`, which Umbraco 20 removes."
          - title: "No build warnings"
            icon: "test"
            meta: ["New in 19"]
            text: "A small thing, but it's a good sign of where the codebase is."
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Breaking changes, kept to a major version"
        lead: "Most sites need nothing; two of the three only matter if you've written plugins."
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "Netlify (Legacy) is gone"
            icon: "lifeboat"
            meta: ["Handled for you"]
            text: "Existing targets move onto the current Netlify deployer automatically when the site starts, with the same name, token and site ID."
          - title: "An unused editor model is removed"
            icon: "braces"
            meta: ["Plugin authors"]
            text: "xStatic didn't use `DeploymentTargetEditorModel`, so it's gone. Use `DeploymentTargetDataModel` instead."
          - title: "Custom generators should call GetUrlSegment"
            icon: "code"
            meta: ["Plugin authors"]
            text: "Call the new protected `GetUrlSegment(node, culture)` on `GeneratorBase` rather than reading `UrlSegment`, so your generator survives Umbraco 20."
      - type: "prose"
        markdown: |-
          I only make breaking changes in a major version, so if you're on 18 or 17 you won't find one in a minor or patch release. The [v18 to 19 upgrade guide](https://mulliman.github.io/xStatic-for-Umbraco/Upgrading.html#v18-to-19) has the full list and the steps.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Security updates for 17 and 18"
        lead: "Two .NET advisories came out on the same day, so 17 and 18 got patch releases too."
      - type: "prose"
        markdown: |-
          The advisories are CVE-2026-128145 and CVE-2026-136581. xStatic 18.2.1 and 17.5.1 move to the patched .NET packages without raising the minimum Umbraco version, so updating is a package bump and nothing else.
      - type: "callout"
        tone: "warning"
        title: "Update the runtime as well"
        body: "The package update only covers the libraries xStatic ships. Update the .NET runtime on your servers too, because the package fix doesn't patch the runtime itself."
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Which version should I use?"
        lead: "Match xStatic's major version to your Umbraco version."
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "Umbraco 19: xStatic 19.0.0"
            meta: ["Latest"]
            text: "New features land here first."
          - title: "Umbraco 18: xStatic 18.2.1"
            meta: ["Bug and security fixes"]
            text: "Still maintained, on its own branch, for fixes."
          - title: "Umbraco 17 LTS: xStatic 17.5.1"
            meta: ["Long-term support"]
            text: "Kept going for as long as sites stay on Umbraco's LTS release."
      - type: "prose"
        markdown: |-
          ### One gotcha: the Clean starter kit

          If your site uses [Paul Seal's Clean starter kit](https://www.nuget.org/packages/Clean), the release for Umbraco 19 is still a pre-release, and Clean 8's views don't compile on 19. Install it with `--prerelease` until a stable version is out.
      - type: "code"
        lang: "powershell"
        code: "dotnet add package Clean --prerelease"
        effect: "changes"
  - type: "intro"
    surface: "default"
    lead: "Read the upgrade guide before you move a site to 19, or see every release on GitHub."
    cta:
      label: "Read the v18 to 19 guide"
      href: "https://mulliman.github.io/xStatic-for-Umbraco/Upgrading.html#v18-to-19"
    secondaryCta:
      label: "See the GitHub releases"
      href: "https://github.com/Mulliman/xStatic-for-Umbraco/releases"
    moreCtas:
      - label: "View on NuGet"
        href: "https://www.nuget.org/packages/xStatic/"
      - label: "Read the docs"
        href: "https://mulliman.github.io/xStatic-for-Umbraco/index.html"
---

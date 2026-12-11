---
title: "Layered testing for an Umbraco package"
description: "A layered Umbraco package test setup that lets coding agents move fast: quick PR checks without running an Umbraco site, plus Playwright on a fresh site for releases."
date: "2026-12-10"
cover:
  src: "../../assets/media/layered-testing-for-an-umbraco-package/cover.avif"
  alt: "AIdvent 2026, Day 10. Layered testing for an Umbraco package, set below stacked isometric slabs rising from indigo to an emerald pass check against a dark blueprint grid."
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026", "umbraco", "xstatic", "fyi"]
advent:
  calendar: "aidvent-2026"
  day: 10
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Layered testing for an Umbraco package"
    subheading: "Give coding agents fast pull-request feedback without running an Umbraco site, then gate releases with a throwaway Umbraco site and Playwright."
    logo:
      src: "../../assets/media/layered-testing-for-an-umbraco-package/header-emblem.avif"
      alt: ""
      decorative: true
    image:
      src: "../../assets/media/layered-testing-for-an-umbraco-package/header-backdrop.avif"
      alt: ""
      decorative: true
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          A full-featured [Umbraco](https://umbraco.com/) package often spans several areas worth testing: C# services, a TypeScript client built with Lit (the Web Component library Umbraco's backoffice uses), database migrations, and how it behaves inside a real Umbraco site. Smaller packages may only need one or two of those, and larger ones might add performance, security, or external service integration tests on top. For [xStatic](/software/xstatic-for-umbraco/) (the backstory is in [Day 2](/articles/one-issue-is-all-it-takes/)), only the browser layer needs a running Umbraco site, so that is where I split the suite.

          That split is what makes fast AI-assisted development safe across multiple Umbraco majors (17 LTS, 18, and 19): coding agents get sub-three-minute feedback on every pull request, while a throwaway Umbraco site and Playwright catch live-host bugs before anything ships.
      - type: "diagram"
        width: "wide"
        alt: "Layered Umbraco package test pipeline in xStatic: every pull request runs C# unit tests (435 xUnit tests), backoffice client checks (136 Vitest tests), and database migration tests (13 NUnit tests) in under three minutes without running an Umbraco site, while release tags spin up a fresh Umbraco site for 43 Playwright end-to-end tests before publishing 9 NuGet packages."
        caption: "In xStatic, the fast layers never run an Umbraco site so agents and pull requests get quick feedback; the browser layer boots a real host before release."
        code: |-
          flowchart LR
            subgraph PR["Every PR (< 3 min)"]
              direction TB
              L1["C# unit tests<br/>xUnit · 435 tests"]
              L2["Backoffice client<br/>Vitest · 136 tests"]
              L3["DB migrations<br/>NUnit · 13 tests"]
            end
            subgraph Rel["Release gate (~11 min)"]
              direction LR
              E1["Boot fresh<br/>Umbraco site"] --> E2["Playwright E2E<br/>43 tests"] --> E3["Publish 9 packages<br/>to NuGet"]
            end
            PR -->|"v* tag"| Rel
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Fast layers for instant agent feedback"
        lead: "If pull requests wait ten minutes for an Umbraco install, nobody iterates fast, human or agent."
      - type: "prose"
        markdown: |-
          If you try to mock all of Umbraco inside unit tests, you end up testing your mocks instead of the CMS; if you boot Umbraco on every change, agent loops grind to a halt. In xStatic, `ci.yml` (calling [test.yml](https://github.com/Mulliman/xStatic-for-Umbraco/blob/master/.github/workflows/test.yml)) runs the fast layers on every pull request in under three minutes, giving coding agents a tight loop to write code, run tests, and fix their own mistakes locally before opening a PR.
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "C# unit tests for pure package logic"
            icon: "code"
            meta: ["xUnit + Moq", "435 tests · ~11s"]
            text: "Keep anything that does not need a live Umbraco host in plain unit tests with [xUnit](https://xunit.net/) and Moq. An agent can run the full suite in seconds after every edit to verify core logic, transformers, and deployers without touching a CMS."
          - title: "Backoffice client checks without a browser"
            icon: "layers"
            meta: ["tsc + ESLint + Vitest", "136 tests · 44s job"]
            text: "Run `tsc --noEmit`, ESLint (with `eslint-plugin-lit` and `eslint-plugin-wc`), and [Vitest](https://vitest.dev/) with `happy-dom` (a lightweight fake browser DOM for Node) on every PR so agents verify forms, contexts, and API helpers before the Vite build."
          - title: "Real database and migration tests"
            icon: "database"
            meta: ["NUnit + SQLite", "13 tests · 6s"]
            text: "Mocking repositories hides schema bugs. Umbraco HQ's `Umbraco.Cms.Tests.Integration` NuGet package boots Umbraco's services in-process with a fresh database per test and no web server, using [NUnit](https://nunit.org/) because Umbraco's own base classes are built on it. xStatic uses this to test v13-to-v17 schema upgrades (`V13UpgradeTests`). CI only covers SQLite, which alters tables differently from SQL Server, though SQL Server is supported locally."
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Only a live host catches host bugs"
        lead: "Unit tests prove your logic; only a browser against a live Umbraco site proves the package actually works."
      - type: "prose"
        markdown: |-
          Unit and SQLite tests still cannot render Umbraco's backoffice in a real browser, prove the client and server are wired together against real content and media, or show that installing your package leaves the host site intact. That is the job of [Playwright](https://playwright.dev/), Microsoft's browser automation library.

          Getting the first Playwright harness working used to be the slow part: for xStatic it took most of a weekend working section by section with older models to get a throwaway site booting, logging in, and cleaning up after itself for the first 11 tests. Once that harness existed, Claude Opus 5.5 added 16 more self-contained tests in a single evening, and two failed straight away on bugs unit tests could never see: unsigned image crop URLs (Umbraco refuses to resize an image URL without its security hash, and only says so in the log) and JSON exports starting with a UTF-8 byte order mark that `JSON.parse` rejects.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Booting a throwaway Umbraco site in CI"
        lead: "Five steps in e2e.yml that spin up a clean Umbraco host for every release across versions 17, 18, and 19."
      - type: "prose"
        markdown: |-
          In xStatic, [e2e.yml](https://github.com/Mulliman/xStatic-for-Umbraco/blob/master/.github/workflows/e2e.yml) runs on `windows-latest` whenever [release.yml](https://github.com/Mulliman/xStatic-for-Umbraco/blob/master/.github/workflows/release.yml) sees a `v*` tag or a manual dry run, reusing the same PowerShell setup scripts I run locally on Windows:
      - type: "indexList"
        variant: "numbered"
        width: "narrow"
        items:
          - title: "Build the backoffice client first"
            text: "Run `npm ci` and `npm run build` so compiled UI assets exist before .NET builds the host site."
          - title: "Read the Umbraco version from your .csproj"
            text: "Query `Umbraco.Cms.Core` with `Select-Xml`. With one branch per Umbraco major (`lts/17`, `master` for 18, and `feature/19`), every branch automatically tests against its own Umbraco version."
          - title: "Scaffold an unattended SQLite site with real content"
            text: "[setup-local-instance.ps1](https://github.com/Mulliman/xStatic-for-Umbraco/blob/master/Testing/Scripts/setup-local-instance.ps1) runs `dotnet new umbraco` with admin credentials and `--development-database-type SQLite` (skipping the setup wizard), installs Paul Seal's [Clean Starter Kit](https://github.com/prjseal/Clean) (a ready-made demo site), and adds local project references."
          - title: "Start Umbraco and Playwright in one step, and poll a front-end page"
            text: "On GitHub's Windows runner, `Start-Process` did not survive into the next step, so the site and Playwright share one `try`/`finally` block. Wait for both `/contact/` and `/umbraco` to return 200 ([PR #150](https://github.com/Mulliman/xStatic-for-Umbraco/pull/150)), because `/umbraco` responds before starter-kit migrations finish. If your package calls the site over HTTPS from C#, export `dotnet dev-certs https` into `Cert:\\LocalMachine\\Root` first (since `--trust` prompts interactively on Windows)."
          - title: "Smoke-test the host site, not just your own screens"
            text: "After [issue #146](https://github.com/Mulliman/xStatic-for-Umbraco/issues/146), xStatic added a host smoke spec checking front-end pages, the starter kit's contact form, the OpenAPI document, and standard Umbraco publishing."
      - type: "prose"
        markdown: |-
          [release.yml](https://github.com/Mulliman/xStatic-for-Umbraco/blob/master/.github/workflows/release.yml) only packs and publishes to NuGet via OIDC Trusted Publishing (no stored API key) once both `test` and `e2e` pass, keeping AI-written changes across all three majors behind the same release gate.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "What CI still does not cover"
        lead: "Two deliberate gaps in this setup where a local check or repo rule beats pretending CI covers everything."
      - type: "indexList"
        variant: "columns"
        width: "narrow"
        size: "small"
        items:
          - title: "Packed NuGet installs"
            icon: "download"
            text: "Project references are fast for CI, but they do not catch `.nupkg` packaging or static web asset bundling mistakes. Keep a second script (`setup-instance.ps1` in xStatic) to verify published packages in a clean site alongside a quick manual check."
          - title: "Generated API client drift"
            icon: "file-code"
            text: "CI compiles the checked-in backoffice TypeScript client without regenerating it from OpenAPI, so generator constraints (like the `@hey-api/openapi-ts` issue in [Day 2](/articles/one-issue-is-all-it-takes/)) live in repo rules rather than a test."
      - type: "prose"
        markdown: |-
          ### One more layer: an AI scan of the codebase

          One layer I have not covered here is running an AI scan over the codebase as part of your checks. If you are willing to spend money on inference, I have found it very effective, often catching logic gaps, edge cases, and subtle bugs that deterministic static analysers or pre-defined unit tests cannot see.
  - type: "intro"
    surface: "muted"
    heading: "Build the harness once, then let agents move fast"
    lead: "A solid test setup is what turns coding agents from a review burden into a real speed-up. Put your fast, host-free layers on every pull request, script the throwaway Umbraco site once, and adding a regression test for the next bug report or Umbraco upgrade takes minutes rather than an afternoon."
    cta:
      label: "Read Testing.md in xStatic"
      href: "https://github.com/Mulliman/xStatic-for-Umbraco/blob/master/Testing.md"
    secondaryCta:
      label: "See e2e.yml on GitHub"
      href: "https://github.com/Mulliman/xStatic-for-Umbraco/blob/master/.github/workflows/e2e.yml"
---

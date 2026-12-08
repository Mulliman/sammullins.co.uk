---
title: "Four layers of testing for an Umbraco package"
description: "A four-layer testing setup for Umbraco packages: fast xUnit, Vitest, and SQLite PR checks, plus spinning up a fresh Umbraco site in GitHub Actions for Playwright E2E on release."
date: "2026-12-10"
cover:
  src: "../../assets/media/four-layers-of-testing-an-umbraco-package/cover.avif"
  alt: "AIdvent 2026, Day 10. Four layers of testing for an Umbraco package, set below four stacked isometric slabs rising from indigo to an emerald pass check against a dark blueprint grid."
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026", "umbraco", "xstatic"]
advent:
  calendar: "aidvent-2026"
  day: 10
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Four layers of testing for an Umbraco package"
    subheading: "Fast xUnit, Vitest, and SQLite checks on every pull request, then a throwaway Umbraco site with Playwright gating releases."
    logo:
      src: "../../assets/media/four-layers-of-testing-an-umbraco-package/header-emblem.avif"
      alt: ""
      decorative: true
    image:
      src: "../../assets/media/four-layers-of-testing-an-umbraco-package/header-backdrop.avif"
      alt: ""
      decorative: true
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          A modern [Umbraco](https://umbraco.com/) package is not one codebase: it is C# services and controllers, a TypeScript and Lit backoffice client, database migrations, and a runtime that only shows its real bugs inside a live Umbraco host. Once you support multiple majors (such as Umbraco 17 LTS alongside 18 and 19), clicking through the backoffice by hand stops scaling quickly.

          Here is the four-layer testing pipeline I put together while rebuilding [xStatic](/software/xstatic-for-umbraco/) (the backstory is in [Day 2](/articles/one-issue-is-all-it-takes/)). The pattern works for any Umbraco package, and once the harness exists it lets coding agents add regression tests cheaply.
      - type: "diagram"
        width: "wide"
        alt: "Four-layer Umbraco package test pipeline: pull requests run C# unit tests (435 tests), backoffice client checks (136 Vitest tests), and SQLite integration tests (13 tests) in under three minutes, while release tags spin up a throwaway Umbraco site in GitHub Actions for 16 Playwright specs before packing and publishing to NuGet."
        caption: "xStatic's four-layer pipeline: three fast layers on every pull request in test.yml, then a fresh Umbraco site with Playwright gating releases in e2e.yml."
        code: |-
          flowchart TD
            subgraph PR["Every pull request (test.yml · under 3 min)"]
              direction LR
              L1["1. C# unit tests<br/>xUnit + Moq · 435 tests"]
              L2["2. Backoffice client<br/>tsc + ESLint + Vitest · 136 tests"]
              L3["3. DB & migrations<br/>NUnit + SQLite · 13 tests"]
            end
            subgraph Rel["Release gate (release.yml -> e2e.yml · ~11 min)"]
              direction LR
              E1["Read Umbraco major<br/>from .csproj"] --> E2["Scaffold SQLite site<br/>+ Clean Starter Kit"] --> E3["Trust dev HTTPS cert<br/>+ poll /contact/ & /umbraco"] --> E4["4. Playwright E2E<br/>16 specs + host smoke"]
            end
            PR -->|"v* tag or dry run"| Rel
            Rel -->|"All green + major matches"| Pub["Pack 9 packages -> NuGet"]
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Split the suite by what needs a running Umbraco site"
        lead: "Keep pull requests under three minutes and reserve the full Umbraco boot for releases."
      - type: "prose"
        markdown: |-
          If pull requests wait ten minutes for a full Umbraco install, nobody wants to iterate; if you try to mock all of Umbraco inside unit tests, you end up testing your mocks instead of the CMS.

          The split that worked for xStatic puts three fast layers on every pull request in [test.yml](https://github.com/Mulliman/xStatic-for-Umbraco/blob/master/.github/workflows/test.yml), finishing in under three minutes alongside CodeQL static analysis, while a full browser run against a fresh Umbraco site gates releases in [e2e.yml](https://github.com/Mulliman/xStatic-for-Umbraco/blob/master/.github/workflows/e2e.yml).
      - type: "figures"
        variant: "cards"
        width: "narrow"
        items:
          - title: "C# unit tests"
            value: "435"
            text: "404 core and 31 AI tests in ~11 seconds (xUnit + Moq)"
          - title: "Backoffice client"
            value: "136"
            text: "36 Vitest files with happy-dom in ~8 seconds (44s job)"
          - title: "DB & migrations"
            value: "13"
            text: "NUnit against real SQLite in 6 seconds"
      - type: "indexList"
        variant: "ruled"
        width: "narrow"
        items:
          - title: "1. C# unit tests for pure package logic"
            icon: "code"
            meta: ["xUnit + Moq", "~11s · no Umbraco host"]
            text: "Keep anything that does not need a live Umbraco host in plain unit tests (`XStatic.Core.Tests` and `XStatic.AI.Tests`). Where a package talks to an external protocol, an in-process server beats mocking: xStatic's FTP deployer tests spin up [FubarDev.FtpServer](https://github.com/FubarDevelopment/FtpServer) on a loopback port inside the test process, so real protocol behaviour runs on Windows CI without Docker."
          - title: "2. Backoffice client checks without a browser"
            icon: "layers"
            meta: ["tsc + ESLint + Vitest", "44s Ubuntu job"]
            text: "Modern Umbraco backoffice extensions are TypeScript and Web Components built on `@umbraco-cms/backoffice` and Lit. Run `tsc --noEmit`, ESLint (with `eslint-plugin-lit` and `eslint-plugin-wc`), and [Vitest](https://vitest.dev/) with `happy-dom` on every PR to verify forms, contexts, API helpers, and error handling before the Vite build. Companion packages, like xStatic's MCP server (13 Vitest tests), get their own path-filtered workflow so unrelated PRs stay quick."
          - title: "3. Real database and migration tests"
            icon: "database"
            meta: ["NUnit + Umbraco.Cms.Tests.Integration", "6s on SQLite"]
            text: "Mocking repositories hides schema bugs and upgrade regressions. Umbraco ships `Umbraco.Cms.Tests.Integration`, which runs [NUnit](https://nunit.org/) integration tests against a real SQLite database (with LocalDb and SQL Server supported locally). In xStatic, `V13UpgradeTests` builds a database the way xStatic 13.1.0 left it and runs the v17 migration plan against it; if your package owns custom tables or upgrades users across majors, this layer is cheap insurance."
      - type: "prose"
        markdown: |-
          ### When a flaky unit test is a real host bug

          Even the fast layer catches host-integration bugs if you read failures instead of re-running them. One intermittent CI failure in xStatic looked like a flake, until the stack trace showed xStatic calling `GetTypes()` across every loaded assembly and failing when Moq's runtime proxy assembly was mid-build. On a real Umbraco site, any uninstalled optional dependency would have stopped xStatic from starting at all; [the fix](https://github.com/Mulliman/xStatic-for-Umbraco/pull/134) keeps the types that did load.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Why you still need a real host site and Playwright"
        lead: "Build the harness once, and coding agents make adding browser tests cheap."
      - type: "prose"
        markdown: |-
          Fast tests still cannot prove that your package boots cleanly inside Umbraco, renders in the backoffice, works against real content and media, and leaves the host site intact. That is the job of [Playwright](https://playwright.dev/), Microsoft's browser automation library.

          Getting the first Playwright harness working is the slow part. For xStatic, it took from Friday 30 January to Sunday 1 February 2026 (working section by section with Gemini 3, as far as I remember), and a lot of that went on getting a throwaway site to run at all: fixing startup database contention with Umbraco, writing PowerShell setup scripts, getting login working, and fixing clean-up. Eleven tests shipped with 17.0.0, and the suite grew by two over the next nine months.
      - type: "figures"
        variant: "cards"
        width: "narrow"
        items:
          - title: "First harness (30 Jan to 1 Feb 2026)"
            value: "11 tests"
            text: "Most of a weekend getting a throwaway Umbraco site to boot, log in, and clean up."
          - title: "With harness in place (20 Nov 2026)"
            value: "+16 tests"
            text: "Added by Claude Opus 5.5 in one evening, finding two real live-host bugs straight away."
      - type: "prose"
        markdown: |-
          ### Make login fail loudly

          One hard-earned lesson for any Playwright auth setup: make sure login fails loudly. In June, only one of xStatic's 13 tests ran because the login step could not reach the local site, leaving the other 12 skipped rather than failed, which is easy to misread as a short run. `00-auth.setup.ts` now waits for the backoffice `Content` tab before saving `playwright/.auth/user.json`.

          Once that harness existed, coding agents made adding coverage cheap. On 20 November, Claude Opus 5.5 added 16 self-contained Playwright tests to xStatic in one evening, and two failed straight away on Umbraco 18.3.2 because they caught bugs that only happen in a live Umbraco host: image crop URLs were not HMAC-signed so Umbraco rejected them and wrote no crop files (with the error only logged), and JSON exports started with a UTF-8 byte order mark that `JSON.parse` rejects.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Spinning up a fresh Umbraco environment in CI"
        lead: "Seven steps in e2e.yml that boot a clean Umbraco host on every release across versions 17, 18, and 19."
      - type: "prose"
        markdown: |-
          To gate releases across Umbraco majors, you need a workflow that builds a clean Umbraco site from scratch on every run. In xStatic, [e2e.yml](https://github.com/Mulliman/xStatic-for-Umbraco/blob/master/.github/workflows/e2e.yml) runs on `windows-latest` whenever [release.yml](https://github.com/Mulliman/xStatic-for-Umbraco/blob/master/.github/workflows/release.yml) sees a `v*` tag or a manual dry run.
      - type: "indexList"
        variant: "numbered"
        width: "narrow"
        items:
          - title: "Build the backoffice client first"
            text: "Run `npm ci` and `npm run build` so compiled UI assets exist before .NET builds the host site."
          - title: "Read the Umbraco version from your package's .csproj"
            text: "Query `Umbraco.Cms.Core` with `Select-Xml`, so `lts/17`, `master` (Umbraco 18), and `feature/19` each spin up and test against their own Umbraco major automatically."
          - title: "Scaffold an unattended SQLite site with local project references"
            text: "xStatic's [setup-local-instance.ps1](https://github.com/Mulliman/xStatic-for-Umbraco/blob/master/Testing/Scripts/setup-local-instance.ps1) installs `Umbraco.Templates` for that version, runs `dotnet new umbraco -da` with known admin credentials, adds the Clean Starter Kit for real content and media, enables `AllowConcurrentLogins` in `appsettings.Development.json`, and references the package and all six extensions."
          - title: "Trust the ASP.NET Core dev HTTPS certificate in the OS store"
            text: "Playwright's `ignoreHTTPSErrors: true` only helps the browser; if your package makes server-side HTTPS requests back to the site (as xStatic's generator does), export `dotnet dev-certs https` and import it into `Cert:\\LocalMachine\\Root`."
          - title: "Start Umbraco and run Playwright in the same CI step"
            text: "GitHub Actions stops processes started by an earlier step when that step ends, so `Start-Process dotnet` and `npx playwright test` share one `try`/`finally` block."
          - title: "Poll both a front-end page and /umbraco before starting tests"
            text: "Polling `/umbraco` alone can return 200 mid-migration before a starter kit finishes installing content and dictionary items, so xStatic waits for both `GET /contact/` and `GET /umbraco` to return 200 ([PR #150](https://github.com/Mulliman/xStatic-for-Umbraco/pull/150))."
          - title: "Test the host site as well as your own screens"
            text: "Run Playwright against the runner's installed Chrome (`channel: 'chrome'`), keep new specs self-contained with a per-run `TEST_RUN_ID`, and include a smoke spec for Umbraco itself. After [issue #146](https://github.com/Mulliman/xStatic-for-Umbraco/issues/146), xStatic added [16-host-site-smoke.spec.ts](https://github.com/Mulliman/xStatic-for-Umbraco/blob/master/Testing/Playwright/tests/16-host-site-smoke.spec.ts) to check front-end rendering, Clean Starter Kit's `SurfaceController` contact form, the OpenAPI document, and standard Umbraco content publishing."
      - type: "code"
        lang: "powershell"
        filename: ".github/workflows/e2e.yml"
        excerpt: true
        source: "https://github.com/Mulliman/xStatic-for-Umbraco/blob/master/.github/workflows/e2e.yml?plain=1"
        code: |-
          $site = Start-Process dotnet -WorkingDirectory $siteDir -PassThru -NoNewWindow `
            -ArgumentList 'run', '--no-build', '--project', $env:INSTANCE_NAME, '--urls', $env:SITE_URL `
            -RedirectStandardOutput "$siteDir/site.log" -RedirectStandardError "$siteDir/site.err.log"
          try {
            $deadline = (Get-Date).AddMinutes(5)
            do {
              Start-Sleep -Seconds 5
              try { $contactStatus = (Invoke-WebRequest "$env:SITE_URL/contact/" -SkipCertificateCheck -UseBasicParsing -TimeoutSec 30).StatusCode } catch { $contactStatus = $null }
              if ($contactStatus -eq 200) {
                try { $umbracoStatus = (Invoke-WebRequest "$env:SITE_URL/umbraco" -SkipCertificateCheck -UseBasicParsing -TimeoutSec 30).StatusCode } catch { $umbracoStatus = $null }
              }
            } until (($contactStatus -eq 200 -and $umbracoStatus -eq 200) -or $site.HasExited -or (Get-Date) -gt $deadline)

            Push-Location Testing/Playwright
            npx playwright test --reporter=list,html
            exit $LASTEXITCODE
          }
          finally {
            if (-not $site.HasExited) { Stop-Process -Id $site.Id -Force -ErrorAction SilentlyContinue }
          }
      - type: "prose"
        markdown: |-
          On xStatic's v18.2.0 release run, the E2E job took 11 minutes 11 seconds (6.4 minutes for Playwright itself, with 41 passed and 2 skipped), uploading the HTML report, traces, and Umbraco logs as artifacts either way. Only once `test`, `e2e`, and a check that the tag major matches the branch's Umbraco major all pass does `release.yml` pack all nine packages and publish to NuGet via Trusted Publishing.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "What still belongs outside CI"
        lead: "Three deliberate gaps where a local check or repo rule beats pretending CI covers everything."
      - type: "indexList"
        variant: "columns"
        width: "narrow"
        size: "small"
        items:
          - title: "Linux containers on Windows runners"
            icon: "server"
            text: "xStatic's two Docker `vsftpd` Playwright tests skip themselves on `windows-latest` runners because they cannot run Linux containers. They run locally via Docker Compose while `FubarDev.FtpServer` covers the protocol in unit tests."
          - title: "Packed NuGet installs"
            icon: "download"
            text: "Project references do not catch `.nupkg` packaging or static web asset bundling mistakes. Keep a second script (`setup-instance.ps1` in xStatic) to verify published NuGet packages in a fresh site alongside a quick manual check."
          - title: "Generated API client drift"
            icon: "file-code"
            text: "CI compiles the checked-in backoffice TypeScript client without running `npm run generate`, so OpenAPI generator mismatches (like the `@hey-api/openapi-ts` constraint in [Day 2](/articles/one-issue-is-all-it-takes/)) live in repo rules rather than a test."
  - type: "intro"
    surface: "muted"
    heading: "Build the harness before asking agents for tests"
    lead: "Put fast xUnit, Vitest, and Umbraco.Cms.Tests.Integration checks on every pull request, then invest upfront in the script that boots a throwaway Umbraco site from your branch. Once that harness runs green in CI, asking an agent for a regression test takes minutes rather than an afternoon."
    cta:
      label: "Read Testing.md in xStatic"
      href: "https://github.com/Mulliman/xStatic-for-Umbraco/blob/master/Testing.md"
    secondaryCta:
      label: "See e2e.yml on GitHub"
      href: "https://github.com/Mulliman/xStatic-for-Umbraco/blob/master/.github/workflows/e2e.yml"
---

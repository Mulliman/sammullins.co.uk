---
title: "Making an open-source project ready for the EU Cyber Resilience Act"
description: "What the EU Cyber Resilience Act asks of open-source and Umbraco package maintainers, how to meet it with GitHub and NuGet tools, and the checks that catch what a green tick misses."
date: "2026-12-20"
cover:
  src: "../../assets/media/cyber-resilience-act-open-source/cover.avif"
  alt: "AIdvent 2026 Day 20. Packed for the CRA. Making an open-source project ready for the EU Cyber Resilience Act. A cardboard parcel sealed with a padlock, a ticked packing list on its side, and a green inspected stamp."
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026", "umbraco", "xstatic", "fyi"]
advent:
  calendar: "aidvent-2026"
  day: 20
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Making an open-source project ready for the EU Cyber Resilience Act"
    subheading: "What the EU Cyber Resilience Act asks of open-source and Umbraco package maintainers, how to meet it with GitHub and NuGet tools, and the checks that catch what a green tick misses."
    logo:
      src: "../../assets/media/cyber-resilience-act-open-source/header-emblem.avif"
      alt: ""
      decorative: true
    image:
      src: "../../assets/media/cyber-resilience-act-open-source/header-backdrop.avif"
      alt: ""
      decorative: true
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          The EU's [Cyber Resilience Act](https://eur-lex.europa.eu/eli/reg/2024/2847/oj/eng) (CRA) has started to apply. Most of it lands on 11 December 2027, but the duty to report actively exploited vulnerabilities has applied since 11 September 2026, including for software already on the market.
      - type: "prose"
        markdown: |-
          If you maintain a free package, it is tempting to file that under someone else's problem. It is worth a closer look: the law's checklist is mostly what a well-run GitHub repo should have anyway, and an agent such as Claude Code can switch most of it on for you. Below is each step, why it matters, and how I did it on [xStatic](https://github.com/Mulliman/xStatic-for-Umbraco), my nine-package static site generator for Umbraco. Checking the results caught an SBOM with no NuGet packages in it and two bugs hiding behind passing tests.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Free packages still face the CRA downstream"
        lead: "Free software is mostly out of scope, but the companies that build on it have to check it."
      - type: "prose"
        markdown: |-
          Open source is only in scope when it is supplied in the course of a commercial activity:

          - **Out of scope:** software you do not monetise (even with regular releases, or funding and code from companies), and contributions to projects you do not maintain.
          - **Can be in scope:** charging for support, or taking donations that go beyond actual costs.
          - **Stewards:** foundations that back open source meant for commercial use get a lighter regime from December 2027, with no fines.

          The catch is downstream due diligence. Under Article 13(5), a manufacturer that builds your package into a commercial product has to check its components, free ones included, so your repo gets inspected either way. This is not legal advice; the [Commission's open-source page](https://digital-strategy.ec.europa.eu/en/policies/cra-open-source) is the place to check where your own project sits.

          ### What the CRA asks for, and the GitHub equivalent

          | Vulnerability handling rules (Annex I Part II) | On GitHub |
          | --- | --- |
          | A software bill of materials (SBOM): every component and version you ship | A release job that attaches an SBOM to each GitHub Release |
          | Security fixes without delay | Dependabot, CodeQL, and auto-merge for minor and patch updates |
          | Public details of fixed vulnerabilities | Security advisories |
          | A coordinated disclosure policy | `SECURITY.md` |
          | A contact for reporting vulnerabilities | Private vulnerability reporting |
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Give reporters a private way in"
        lead: "Someone who finds a hole needs to know where to tell you, without telling everyone else first."
      - type: "prose"
        markdown: |-
          **Why it matters.** The CRA asks for a reporting contact and a disclosure policy, and a downstream company checking your package will look for both first. Without them, a reporter's only option is a public issue.

          **How I did it.** I switched on GitHub's private vulnerability reporting, which adds a **Report a vulnerability** button to the Security tab. Claude Code wrote a `SECURITY.md` with xStatic's supported versions and response targets.

          **From experience.** Check you have a root `LICENSE` file as well. xStatic's packages all declared MIT, but the repo had no licence file until Scorecard pointed it out. Keep `SECURITY.md` on your default branch; GitHub only reads it from there.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Turn on the scanners"
        lead: "Dependabot, CodeQL, and Scorecard are free for public repos, and they will almost certainly find something."
      - type: "prose"
        markdown: |-
          **Why it matters.** "Security fixes without delay" means knowing about problems before a reporter does. Three tools cover most of it:

          - **Dependabot**, GitHub's dependency updater, which opens pull requests when a dependency has a fix.
          - **[CodeQL](https://codeql.github.com/)**, GitHub's code scanner, which traces how data flows through your code to find patterns such as user input reaching a log template or a query.
          - **[OpenSSF Scorecard](https://github.com/ossf/scorecard)**, which scores a repo's security practices out of 10, from pinned dependencies to branch protection.

          **How I did it.** Claude Code added all three, with read-only permissions on the one workflow that had none set. Dependabot is told never to bump `Umbraco.*` packages, because those decide which Umbraco version everyone who installs xStatic needs.

          Fixing what the scans found meant pinning 30 workflow actions to commit SHAs and working through five CodeQL alerts. The one that mattered was a log call that used a deployer's message as the log template, which broke the log format whenever a message contained braces.

          With every step in this article done, xStatic scores 8.9 out of 10 on Scorecard. The one zero is code review, which a solo maintainer cannot fix.

          **From experience.** GitHub's Security tab only lists alerts for the default branch. xStatic's other supported branches had the same flagged lines, and people install from those, so the fixes went there too. CodeQL only runs on a branch that has its workflow file, so copy the workflow across as well.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Attach an SBOM to every release"
        lead: "A passing job only tells you it ran. Read the file it made."
      - type: "prose"
        markdown: |-
          **Why it matters.** A software bill of materials (SBOM) lists every component and version you ship. It is the first thing the CRA asks for, and it lets a downstream company check your package against new vulnerabilities without asking you.

          **How I did it.** xStatic's release job builds an SBOM with [CycloneDX's .NET tool](https://github.com/CycloneDX/cyclonedx-dotnet) and attaches it to each GitHub Release ([PR #180](https://github.com/Mulliman/xStatic-for-Umbraco/pull/180)). The tool restores the solution and writes the real dependency tree in the CycloneDX format: 156 NuGet packages on `master` with test projects left out, and 189 on the 17 LTS branch.

          **From experience.** Open the file. My first version used a generic scanner, `anchore/sbom-action`, and its dry run went green with 153 components: npm build tools, Playwright, and every GitHub Action in the workflows, but not one NuGet package. That scanner only finds .NET dependencies in lock files or build output, and the job had neither. If your ecosystem has its own SBOM tool, use it.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Make every release need a human"
        lead: "A tag is all a release needs. Make sure pushing one is not enough."
      - type: "prose"
        markdown: |-
          **Why it matters.** Anyone who installs your package trusts every release you publish. A leaked key, or an agent working in your repo with your credentials, should not be able to publish one on its own.

          **How I did it.** xStatic's release pipeline (covered in [an earlier AIdvent post](/articles/one-issue-is-all-it-takes/)) has three automated guardrails:

          - [NuGet Trusted Publishing](https://learn.microsoft.com/nuget/nuget-org/trusted-publishing) swaps a GitHub identity token for a short-lived nuget.org key, so there is no long-lived API key to leak. npm and PyPI have their own versions.
          - Only minor and patch Dependabot updates merge themselves, and only once the tests pass.
          - The release workflow refuses a tag whose major version does not match the branch's Umbraco version.

          On top of those, the `publish` job sits behind a protected `nuget-publish` environment that waits for my approval, and that environment is named in the nuget.org Trusted Publishing policy ([PR #177](https://github.com/Mulliman/xStatic-for-Umbraco/pull/177)). Secret scanning and push protection are on as well.

          **From experience.** Check what your guardrails actually stop. The xStatic rule is that agents prepare releases and never make them, but none of those three guardrails enforced it: an agent could still push a `v*` tag through my account. The approval step is what makes the rule real.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Add property-based tests"
        lead: "Example tests check the cases you thought of. Generated inputs find the ones you did not."
      - type: "prose"
        markdown: |-
          **Why it matters.** Fuzzing, in the form of property-based testing, throws thousands of generated inputs at your code and checks rules that must always hold: a parser never throws, a matcher agrees with a simpler reference version, an escape always round-trips. Aim it at anything that parses or matches untrusted input. Scorecard also has a fuzzing check that scores zero without it.

          **How I did it.** xStatic uses FsCheck for the C# and fast-check for the backoffice's TypeScript copy ([PR #181](https://github.com/Mulliman/xStatic-for-Umbraco/pull/181)); fast-check is one of the libraries Scorecard's fuzzing check recognises. They test the code that reads `${env:...}` secret references and checks names against an allow-list, because that decides which environment variables a value can read. They found two bugs on their first run.
          
          **From experience.** Neither was exploitable, and both had sat behind example tests that all passed. When a property test fails, it prints the smallest failing input; keep that as an example test next to the fix, and backport the fix to every supported branch.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Get the best practices badge"
        lead: "It is a self-assessment, so the value is in answering it honestly."
      - type: "prose"
        markdown: |-
          **Why it matters.** The [OpenSSF Best Practices badge](https://www.bestpractices.dev/) is a public record of how your project handles releases, testing, and vulnerabilities, and Scorecard has a check for it. It gives a downstream company a quick answer to most of what they would otherwise ask you.

          **How I did it.** It is a questionnaire you answer yourself, signed in with GitHub. I did this in conjunction with Claude, as I wanted to see the process, but if your agent has browser use abilities, I think you could get an agent to do this all for you. xStatic has the [passing badge](https://www.bestpractices.dev/projects/18418).
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "A checklist for your own repo"
        lead: "An agent can write the files while you watch. The settings and sign-ups are yours."
      - type: "prose"
        markdown: |-
          ### Files an agent can write

          1. A `SECURITY.md` with supported versions, a contact route, and disclosure terms, plus a `LICENSE` that matches your packages.
          2. Dependabot, with updates grouped and the dependencies that set your users' minimum versions ignored.
          3. CodeQL, including its `actions` language so your GitHub Actions workflows are scanned too.
          4. OpenSSF Scorecard, then its fixes: SHA-pinned actions and read-only workflow permissions.
          5. Auto-merge for minor and patch updates once the required checks pass.
          6. A rule in your agent instructions (such as `AGENTS.md`) that agents prepare releases and never make them.
          7. A release job that builds an SBOM from your real dependency tree.
          8. Property-based tests on anything that parses or matches untrusted input.
          9. The fixes backported to every branch you still support.

          ### Things only you can do

          1. Switch on private vulnerability reporting, Dependabot alerts, and Dependabot security updates.
          2. Switch on secret scanning and push protection.
          3. Require the tests in branch protection, and tick **Allow auto-merge**.
          4. Set up Trusted Publishing (or your registry's equivalent with short-lived tokens), remove old API keys, and put the publish job behind a protected environment.
          5. Work through the [OpenSSF Best Practices](https://www.bestpractices.dev/) questionnaire, with an agent checking each answer against the repo (or filling it in, if it can use a browser).
  - type: "intro"
    surface: "muted"
    lead: "xStatic's security policy is there to copy, or read how one contributor's issue rebuilt its release pipeline."
    cta:
      label: "Copy SECURITY.md"
      href: "https://github.com/Mulliman/xStatic-for-Umbraco/blob/master/SECURITY.md"
    secondaryCta:
      label: "One issue is all it takes"
      href: "/articles/one-issue-is-all-it-takes/"
---

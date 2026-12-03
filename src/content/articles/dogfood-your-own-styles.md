---
title: "Day to day dogfooding your design"
description: "Make your agents render their HTML reports with your real component library, and every gap in your design system shows up before you build a page."
date: "2026-12-04"
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
advent:
  calendar: "aidvent-2026"
  day: 4
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Day to day dogfooding your design"
    subheading: "Make your agents render their HTML reports with your real component library, and every gap in your design system shows up before you build a page."
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          I used to ask agents for Markdown. Plans, reports, summaries: all Markdown, because that's what they produce by default. Then I kept seeing people online recommend asking for HTML instead, so I gave it a go. It all seemed to make sense, and it was clearly so much easier to see.

          The bit I added was using my own components to build it. Rather than telling an agent my brand colours and fonts, I make it render those reports with the real design system, so any gap in the library shows up every day instead of staying hidden.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "A design system with nowhere to live"
        lead: "A big component library is easy to admire and hard to test before you have any pages."
      - type: "prose"
        markdown: |-
          This started on Surrounded by Stories, an idea I'm working on. I already had a big style guide for it, with a large set of components in a [React](https://react.dev/) (a JavaScript UI library) design system and all the colours and text styles defined. What I didn't have was pages, because I was still building the infrastructure and work processes behind it.

          Meanwhile my agents were making what I call PM reports: taking every ticket in the backlog, the state of the application and notes from earlier sessions, and putting it all in one easy-to-see place. I realised these could be styled too, and rather than just telling my agents what my brand colours and fonts were, I should be using the actual components from the library.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "One static file you can double-click"
        lead: "A report that needs a dev server running is a report you stop opening."
      - type: "prose"
        markdown: |-
          The first version of the skill went through the codebase, picked out the components I used most and built the report from them. The problem was that it needed a local server running to link to the generated component and CSS files. So I adapted it to take a compiled, minified build of the component library and inline it into the page's script head. Performance and tidy markup don't matter here: everything goes into one static HTML file, so you can just double-click it, view it in a browser, and it all works fine.

          The files are big, but the token cost isn't too bad, because the build side happens outside the model's context window. The agent writes the content, not the components.

          ### The same rule on this site

          When I rebuilt this site on [Astro](https://astro.build/) (covered in [Day 1](/articles/the-new-site-stack/)), I carried the same rule across. The [`pm-pass`](https://github.com/Mulliman/sammullins.co.uk/blob/main/.agents/skills/pm-pass/SKILL.md) skill writes a `.desk/desk.json` file made only of the site's own blocks, validated by the same [Zod](https://zod.dev/) schema (a TypeScript schema validator) as every public page. Then [`scripts/pm/desk.mjs`](https://github.com/Mulliman/sammullins.co.uk/blob/main/scripts/pm/desk.mjs) runs the real `astro build` and folds the compiled CSS, fonts and local images into one self-contained HTML file:
      - type: "code"
        lang: "javascript"
        filename: "scripts/pm/desk.mjs"
        excerpt: true
        source: "https://github.com/Mulliman/sammullins.co.uk/blob/main/scripts/pm/desk.mjs?plain=1"
        code: |-
          // 1. The real build, with the desk route switched on.
          const build = spawnSync(
            process.execPath,
            [join(REPO, 'node_modules', 'astro', 'bin', 'astro.mjs'), 'build', '--outDir', outDir],
            { cwd: REPO, env: { ...process.env, PM_DESK: deskFile }, stdio: ['ignore', 'ignore', 'inherit'] },
          );

          // 2. Stylesheets: inline each, with url(/...) assets embedded.
          html = html.replace(/<link\b[^>]*rel="stylesheet"[^>]*>/g, (tag) => {
            const href = tag.match(/href="([^"]+)"/)?.[1];
            if (!href?.startsWith('/')) return tag;
            const css = readFileSync(join(outDir, href), 'utf8').replace(/url\((['"]?)(\/[^'")]+)\1\)/g, (m, q, p) => {
              const uri = dataUri(p);
              return uri ? `url("${uri}")` : m;
            });
            return `<style>${css}</style>`;
          });
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Never paper over a missing block"
        lead: "Hand-written CSS hides the gap in your design system; real components force you to fix it."
      - type: "callout"
        tone: "warning"
        title: "The lookalike trap"
        body: "On the first PM pass for this site (6 November 2026), an agent copied the colour tokens into hand-written CSS instead of using the real blocks. It looked close enough to pass a glance, which is the worst outcome: a lookalike drifts the moment a token changes, and it hides every component your library is missing. The rule since then is strict: zero CSS, zero HTML and zero inline styles in the report."
      - type: "prose"
        markdown: |-
          Once I stopped letting agents work around missing pieces, the reports started doing real design-system testing. Across the projects I use this on, it quickly flagged text that wasn't legible, spacing problems, components that didn't quite work, and pieces I hadn't built yet: expander sections, table styles and diagrams with [Mermaid](https://mermaid.js.org/) (a text-to-diagram library) all came out of reports that needed them.

          ### Six real gaps the first desk build caught

          On this site, the first desk page built from real blocks surfaced six missing pieces, written up as [ticket 1005](https://github.com/Mulliman/sammullins.co.uk/blob/main/_tasks/1005-desk-page-gaps.md). None of them were desk-page specials; long how-to articles and software docs needed them too.
      - type: "indexList"
        variant: "columns"
        width: "narrow"
        size: "small"
        items:
          - title: "Disclosure"
            icon: "layers"
            text: "A native `<details>` block, closed by default, keyboard-accessible and needing no JavaScript."
          - title: "Badges"
            icon: "target"
            text: "Shared status badges (`neutral`, `note`, `tip`, `warning`) where the label carries the meaning, not just the colour."
          - title: "Done state"
            icon: "review"
            text: "A `status: done` flag on disclosures that strikes the summary and adds a worded Done badge."
          - title: "Copy button on code"
            icon: "copy"
            text: "One shared code figure and Copy button across `code` blocks, fenced Markdown and `steps`."
          - title: "Steps with commands"
            icon: "code"
            text: "A numbered `steps` block where each step can carry a copyable command."
          - title: "Tables on phones"
            icon: "network"
            text: "Responsive tables that carry column labels and stack into readable cards below 40rem."
      - type: "prose"
        markdown: |-
          Checking that rendered desk page at 375px and 1280px with every disclosure open caught three layout bugs before any of those blocks reached a public article: a long badge and a long command both forced sideways scrolling, and stacked table labels left values only 161px wide.

          By the time I came to build the main site, the component library had already been through real use. It's a much richer component library, and better tested, for it.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Is it worth setting up?"
        lead: "Only if you already have a front end to test."
      - type: "prose"
        markdown: |-
          If you aren't building a website or a front-end web application, this matters much less. Plain HTML reports from an agent are still easier to take in than Markdown, so that half is worth trying even without a design system behind it.

          If you are making a website, making your agents dogfood your own components is a quiet way to keep the library honest without much extra effort. You're going to read the plans and status reports anyway; they might as well test your spacing, contrast and edge cases while they're at it.
  - type: "cards"
    heading: "More from this site"
    variant: "text"
    columns: 2
    surface: "muted"
    items:
      - title: "Five constraints that stop my site becoming slop"
        text: "AIdvent Day 1: the block schema, checks and rules behind this site."
        href: "/articles/the-new-site-stack/"
      - title: "The PM pass skill on GitHub"
        text: "The instructions that build this site's single-file desk page with zero custom CSS."
        href: "https://github.com/Mulliman/sammullins.co.uk/blob/main/.agents/skills/pm-pass/SKILL.md"
  - type: "intro"
    surface: "default"
    lead: "Next time you ask an agent for a plan or status report, ask for a single HTML file built from your own components instead of Markdown."
    cta:
      label: "Read desk.mjs on GitHub"
      href: "https://github.com/Mulliman/sammullins.co.uk/blob/main/scripts/pm/desk.mjs"
    secondaryCta:
      label: "See ticket 1005"
      href: "https://github.com/Mulliman/sammullins.co.uk/blob/main/_tasks/1005-desk-page-gaps.md"
---

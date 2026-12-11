# Voice guide: Sam Mullins

Full guide for AI drafting. The short version for AGENTS.md is the Essentials section below. Sources are listed in [voice-sources.md](voice-sources.md). Quotes are short, under 15 words, and attributed to the file they come from (paths are relative to `src/content/`).

## Essentials (paste into AGENTS.md)

- Write as Sam, in the first person ("I"), switching to "you" for practical advice and takeaways. Use "we" only when a real team, family, or explicit group ("As developers, we…") is named in the sentence.
- British English: favourite, honour, customisation, licence (noun). Prefer -ise spellings. Keep "program" for software, as Sam does.
- Plain and specific. Name the tool, library, version or platform, and say what it was used for.
- Say what broke, stalled, or was harder than expected. Be honest about limits and what wasn't measured.
- Light, dry humour: at most one wry aside per piece. No jokes in code, steps or warnings.
- No hype. Never use "revolutionary", "game-changing", "game changer", "seamless", "delve", "leverage", "unlock", "supercharge", "cutting-edge", "robust" or "empower".
- No em dashes (—) or en dashes as punctuation. Use full stops, commas, semicolons or brackets.
- Use the Oxford comma in lists of three or more.
- Mix sentence lengths: mostly medium, comma-led sentences, with semicolons for linked points and the odd short closer.
- Hedge once where unsure: "as far as I know", "I think", "seems to be".
- Explain tech in one clause ("X is a Y that does Z"), then say why it was chosen.
- Credit other people's tools and writing by name with a link, and say what each one saved.
- Open with what the thing is or the problem that started it. No throat-clearing.
- Close with one practical next step (a link, a command, or a short lead line with one or two CTA buttons), or end on the outcome when actionable steps are already inline. Once per piece.
- Use the house structures: numbered series ("5 cool things I used to build..."), "What's New in...", "Other articles in the series", "Week N:" albums.
- Sentence case for every title, heading, and button: capitalise only the first word and proper nouns.
- Exclamation marks: fine in titles and CTAs; default to zero in running body text (at most one if an aside earns it).
- No emojis. No bullet lists of hyped benefits.
- Never invent numbers, versions, dates, benchmarks or links. Put a placeholder in square brackets and ask Sam.
- Keep dates loose in prose. Say "in November", "a couple of weeks before release" or "the same week", not "on 23 November" or "10 December 2026". The page's own date is in the header, and exact release dates belong in changelogs and the docs' version history.
- No job-seeking language: no "open to opportunities", "hire me", "passionate about", "excited to".
- AI tooling pieces: practical and honest. Give the setup (model, hardware, versions), what worked, what failed, and where it should not be trusted.
- If an AI drafted the words, set `authorship: sam-ai`. Sam decides whether it is `sam`.
- Sam always merges. Never publish or merge on his behalf.
- Show, don't tell: decisions, judgement and results, never claims of expertise. Headings name the decision or the gap, not the product.
- Keep Sam's own phrases from his answers, and scope every claim to what's backed (the narrower true word over the wider one).
- Questions for Sam go at the top as a short numbered list, not buried in the text.
- Full guide and examples: `_docs/voice.md`.

## 1. Summary of the voice

Sam writes like a practical developer talking to other developers over a coffee. He is first person, friendly and plain, and he explains what he built and why he picked each tool, with a little self-deprecation and the occasional dry aside. He is honest about what went wrong or did not work as well as he hoped, and he credits the people and projects that helped. His sentences run medium to long, joined with commas and the odd semicolon, with a short line now and then to land a point. He writes British English, and he avoids hype and em dashes. The writing is a showcase of real projects, not a sales pitch, and the 2027 version should keep exactly that stance when it covers AI tooling.

## 2. Characteristics, with evidence

### Tone and register

- Conversational but not casual. Plain words, few adjectives. "Coding for money is fine, but coding for fun is where you get real satisfaction." (`pages/home.md`, 15 words)
- Modest about his own work. "I built this web app using Angular 10 and the Material toolkit with the hope of helping me improve!" (`software/sage-of-empires.md`)
- Enthusiastic about tools, with a clear opinion. "I really rate Ionic, and would certainly recommend it" (`articles/5-cool-things-i-used-to-build-the-imposter.md`)

### Person and tense

- First person singular throughout. "I" is the subject of nearly every claim. Plural "we" appears only for family ("One problem we faced during the build", `software/is-baby-in-a-book.md`) or for a deliberate team.
- Past tense for what he did: "This was my first time using WPF to build a desktop app" (`articles/5-cool-things-i-used-to-build-panocapture-and-postcapture.md`, 11 words).
- Present tense for how a thing works: "SignalR uses Web Sockets (or other fall-backs like long-polling) to send notifications" (`articles/5-cool-things-i-used-to-build-the-imposter.md`, 12 words).

### Sentence length and rhythm

- Medium to long sentences, built with commas and clauses. "Once these files are uploaded, a Netlify build is automatically triggered and a new version of your website will be visible within seconds." (`articles/5-cool-things-i-used-to-build-xstatic.md`) Long, so use this as the upper bound for typical sentences.
- Semicolons join related points: "...the message returned specifies which files are not up to date, and need uploading." Use them in place of dashes.
- A short closing line lands the point: "Overall I'd say it was worth a look" (`articles/5-cool-things-i-used-to-build-the-imposter.md`), "FTP is the slowest of the deployment methods." (`articles/xstatic-adds-git-and-ftp-support.md`).
- Paragraphs are 2 to 5 sentences. Headings are short and descriptive.

### Humour: type and frequency

Roughly one wry line per long piece, usually in an intro or an aside. It is never a gag and never in a technical step.

- Understatement and self-deprecation: "Despite being the most accessible Codegarden ever, I still wasn't able to tune in live" (`articles/xstatic-wins-an-umbraco-package-award.md`, 15 words).
- Gentle teasing of a place or a crowd: "expecting to be surrounded by Union Flag shorts, Estrella and Stag Dos" (`albums/los-picos-piscinas-y-puertos-de-espana.md`, 12 words).
- A rhetorical question as a hook: "Is a hotel worth staying at if it doesn't have enormous Disney themed statues?" (`albums/art-of-animation.md`, 14 words).
- Reassurance with a wink: "Don't fret though, it is only one single line in your Startup.cs file." (`articles/what-s-new-in-xstatic-2.md`, 13 words).
- Wordplay in titles: "Around the (Disney) world" (`albums/around-the-disney-world.md`).

### British spelling and punctuation

- Mostly British: "favourite" (`articles/5-cool-things-i-used-to-build-xstatic.md`), "customisation" (`articles/5-cool-things-i-used-to-build-panocapture-and-postcapture.md`), "honour" (`articles/xstatic-wins-an-umbraco-package-award.md`), "optimisation" (`articles/claude-architect-foundations-vs-professional.md`), "realised" (`articles/dogfood-your-own-styles.md`).
- Leaks exist: "optimization" and "customization" in `articles/5-cool-things-i-used-to-build-xstatic.md`, and "data center" in `articles/quiet-local-ai-gpu.md`. Treat these as errors to fix, not as a second house style. Ignore code identifiers and YAML schema values such as `align: "center"`.
- Keep "program" for software ("standalone program", `software/postcapture.md`) and "licence" for the noun.
- Oxford comma preferred in lists of three or more ("PowerShell, Ansible, and Terraform", `pages/home.md`; "tests, CI, and release pipeline", `articles/one-issue-is-all-it-takes.md`).

### How he introduces topics

- Definition first, then the context. "Hugin is a cross platform, open source photo stitcher" (`articles/5-cool-things-i-used-to-build-panocapture-and-postcapture.md`).
- Personal origin story, often a problem he hit. "Before I built xStatic I'd never even heard of Netlify" (`articles/5-cool-things-i-used-to-build-xstatic.md`, 11 words). "...this gave Soraya the idea... and then I decided to turn it in to a website" (`software/is-baby-in-a-book.md`).

### How he explains tech

- A plain one-clause description, then the reason he chose it, then the trade-off. "Whilst traditional SQL databases are more familiar to me, I didn't find it too hard to get started with Cosmos DB" (`articles/5-cool-things-i-used-to-build-the-imposter.md`).
- Trade-offs stated flatly: "It's not as fast as some other alternatives" (`articles/5-cool-things-i-used-to-build-panocapture-and-postcapture.md`).
- Limits, with the workaround: "I did find that I had to use HTTPS to get the best reliability" (`articles/5-cool-things-i-used-to-build-the-imposter.md`).
- Downsides admitted: "The generated code isn't the prettiest" (`articles/5-cool-things-i-used-to-build-the-imposter.md`).
- Outcomes described without invented numbers: "This has dramatically improved the Lighthouse scores for the site" (`software/is-baby-in-a-book.md`). Where he does have numbers, they are concrete: "creating a panorama required 9 separate steps" (`articles/5-cool-things-i-used-to-build-panocapture-and-postcapture.md`).

### How he credits other people's tools

- Named, linked, and with a specific benefit. "This saved me a lot of time, and I think it's a good starting point" (about WPFDarkTheme, `articles/5-cool-things-i-used-to-build-panocapture-and-postcapture.md`).
- Credits a source that taught him a method: "was a really helpful introduction into deploying to Netlify" (`articles/5-cool-things-i-used-to-build-xstatic.md`).
- Thanks named people for real help: "A big thank you to Adam Werner for all the help and testing on this" (`articles/what-s-new-in-xstatic-3.md`, 15 words).

### How he closes articles and pages

- A plain instruction heading: "Download today" (`articles/xstatic-adds-git-and-ftp-support.md`), "Install now" (`articles/xstatic-v1-with-wildcard-asset-paths.md`).
- A link to the next step: "[Learn how to configure xStatic with Git](/software/xstatic-for-umbraco/deploying-using-git/)" (`articles/xstatic-adds-git-and-ftp-support.md`).
- A personal sign-off on pages: "Don't just take my word for it, you can see all these skills demonstrated" (`pages/cv.md`).

### Recurring structures

- **Numbered series.** "5 cool things I used to build..." with numbered H2s ("## 1\. SignalR", "## 2\. Cosmos DB"). Three parts were published in April 2021 with a shared "Other articles in the series" muted card grid at the end. Each item gets a short paragraph and a tool name.
- **Sentence case for every title and heading** (Sam, 30 November 2026). Capitalise only the first word and proper nouns: "Five constraints that stop my site becoming slop", "What's new in xStatic 4?". The two old "What's New in…" titles below are 2021 Title Case and stay as published; don't copy it into new work.
- **Version announcements.** "What's New in xStatic 2?", "What's New in xStatic 3?". Numbered headings, a short gallery or screenshot, a closing cards row linking to docs.
- **Week N** photo albums with a "Week 1" hero subheading and a "PhotoShare21" card that repeats the same one-line plan: "My 2021 new year's resolution is to finally share the photos I've taken."
- **Software pages**: opening hero with a one-line subheading, a body block, then links to docs or the live product. Docs pages carry `series` and `order` for prev/next.
- **Changelog-style posts**: a "Download" or "Install" section, and a note on what changed for existing users.

### Words and phrases

Used: "I'd say", "Overall", "Luckily", "I really rate", "a couple of", "pretty well", "to my knowledge", "free and open source", "a huge amount of", "I found".

Not used: "revolutionary", "game-changing", "delve", "leverage" and similar hype. A grep of all the sources found no em dashes in the articles or the top-level pages (one in `software/xstatic-for-umbraco/deploying-using-git.md`, which is out of the top-level set). Treat the em dash as banned.

## 3. Do and Don't

Each rule can be checked by reading the draft.

### Do

1. Open the first two sentences with what the thing is, or the problem that started it.
2. Name the specific tool, library, model, version or platform at least once in every technical paragraph.
3. Say what I actually built, and what I actually ran, in the past tense for past work and the present tense for how it works.
4. Include at least one thing that broke, took longer than expected, or still does not work. Once per piece is enough.
5. Credit each external tool, article or person by name, with a link where one exists.
6. Hedge at most once per section, with "as far as I know" or "I think".
7. Use semicolons, brackets or a new sentence where another writer would use a dash.
8. Use British spellings (favourite, honour, colour, -ise endings, licence as a noun) and the Oxford comma in lists of three or more.
9. Keep first-person claims in "I", switching to "you" for practical advice and takeaways. Use "we" only for a real team, family, or explicit group named in the sentence ("As developers, we…").
10. Use a number only if Sam supplied it. Otherwise use a bracketed placeholder, for example "[n] of [n] runs".
11. End with one practical next step (a link, a command, or a short closing intro with CTA buttons), or end on the outcome when actionable steps are already inline. Once per piece.
12. Default to zero exclamation marks in running body text (at most one if an aside earns it). Titles, reaction headings, and CTAs may have one.
13. Set `authorship: sam-ai` on any page whose words an AI drafted.

### Don't

1. Don't use em dashes (—) or en dashes (–) as punctuation.
2. Don't use these words or phrases (including inflections and unhyphenated variants): "revolutionary", "game-changing", "game changer", "game-changer", "seamless", "seamlessly", "delve", "leverage", "unlock", "unleash", "supercharge", "cutting-edge", "robust", "empower", "next-level", "world-class", "transformative", "paradigm", "synergy", "in today's fast-paced world", "in the ever-evolving landscape", "let's dive in".
3. Don't open with a throat-clearing sentence such as "In this article, we'll explore...".
4. Don't close with "In conclusion", "I hope this helps" or a generic recap of what was just said.
5. Don't use "we" to mean "I" on a one-person project.
6. Don't use American spellings: optimize, customize, color, favorite, center (except in code identifiers).
7. Don't use emojis, or more than one exclamation mark in running body text.
8. Don't invent numbers, benchmarks, release dates, version numbers, download counts, or links.
9. Don't use job-seeking language: "open to opportunities", "hire me", "my next role", "passionate about", "excited to share", "I'd love to chat".
10. Don't write benefit lists in bold labels ("**Faster**: ...", "**Smarter**: ...").
11. Don't tell more than one joke per piece, and never in a technical step, warning or code comment.
12. Don't call anything "production-ready", "enterprise-grade" or "10x" unless Sam used those words himself.
13. Don't claim a result that was not checked. If a test or run was not done, say so or leave it out.
14. Don't pin events to exact dates in running prose ("on 23 November", "10 December 2026"). Sam doesn't write like that; a month, "last week" or the order of events is enough. Exact dates go in front matter, changelogs and version tables.

## 4. Adapting for 2026 and beyond

The site is now aimed at developers and AI enthusiasts. It is a demonstration of what I build and how I think, not a job pitch. Competence should show through the writing, not be stated as a sales line. Confirmed background facts (from `pages/cv.md` and `articles/claude-architect-foundations-vs-professional.md`): Sam holds both Claude Certified Architect, Professional (`CCAR-P`, December 2026) and Foundations (`CCAR-F`, August 2026), uses Claude Code, GitHub Copilot, Antigravity, and OpenCode, and runs local models and the Hermes agent.

### What carries over

- The honesty. The 2021 articles say what broke, and the AI pieces should do the same.
- Specificity. A named tool, a version, a setup. "I run [model] on [hardware] through [server]" is the 2027 equivalent of "using Angular 10 and the Material toolkit".
- Dry, light humour, once per piece at most.
- Credit to others: the blogs, repos and papers that taught him a method.
- The series format. "5 cool things" can become "5 things I'd change in my Claude Code setup", and "What's New in..." can become a tool release log.
- Plain British English and no em dashes.

### What changes for AI tooling

- **Setups over opinions.** Each piece says what is running where: model, quantisation, hardware, context length, the agent or harness, and the version. Use brackets for anything Sam has not confirmed.
- **Failures in detail.** Say what the agent did, what it claimed, and how it was caught. "It reported success without running the tests" is more useful than "the agent struggled".
- **Limits stated plainly.** Say what Sam would not trust the setup with, and why. "I don't let it touch [X] yet" is the right tone.
- **Comparisons only with real runs.** Describe the test that was done. Do not compare models on vibes or invent benchmark scores.
- **Claude Code and agent skills.** Describe a skill by what it does, the trigger that fires it, and what happened the first time it ran. Show the file, not the sales pitch.
- **Credentials once, factually.** CCAF belongs on the About or CV page, stated plainly. It does not go in every article, and it is never used to argue for hiring.

### What to avoid

- Breathless language about "the agentic future", "AI replacing developers" or "unlocking productivity".
- Predictions with no evidence behind them.
- Any sentence that asks the reader to hire, contract or follow for a role.
- Lists of AI tools with no account of how they were used.

## 5. Before and after

Details in square brackets are placeholders. The writer must replace them with Sam's real facts, or cut the sentence. Do not keep an invented number.

### Example 1: a local-model setup

Before (generic AI):

> Running local models has never been easier. In this post, we'll explore how to set up a powerful, seamless local AI environment that unlocks the full potential of your hardware. Let's dive in!

After (Sam's voice):

> I run local models on [hardware], served through [server], because I wanted the agent to work when the internet doesn't. Setting it up took [time]. The first [model] I pulled was too big for the GPU memory and quietly fell back to the CPU, which made it painfully slow. Moving to a [quantisation] version fixed that. Here's the setup, with the one thing I'd check first.

### Example 2: a Claude Code skill

Before (generic AI):

> Skills are a game-changing way to supercharge Claude Code. With a simple SKILL.md file, you can seamlessly automate your workflow and unlock incredible productivity!

After (Sam's voice):

> I wrote my first Claude Code skill because I kept pasting the same [steps] into every session. It's one SKILL.md file with a short description, so the model knows when to pick it up. It didn't fire at first: the description was too vague. Once I named the exact phrases I use, it triggered on [n] of [n] test prompts. The skill is in [repo path] if you want to copy it.

### Example 3: an agent that failed

Before (generic AI):

> Unfortunately, the agent encountered some challenges, but these learnings will help make future iterations even more robust.

After (Sam's voice):

> The agent failed on its first real task. I asked it to [task], it [what it did], and then it reported success without running the tests. I've added a step that runs them before it's allowed to say "done", and it has done that correctly since. It still can't [limit], so I don't let it touch [X] yet.

## 6. Learned from the AIdvent drafts (November 2026)

Sections 1 to 5 came from Sam's 2021 and 2022 writing. This section comes from writing 26 new pieces with him for the AIdvent calendar (content repo, 8 to 29 November 2026): his direction in each `piece.md`, his dictated answers, his notes on the first drafts, and the findings that came up again and again in the overnight reviews (Claude Opus and Gemini Neon) and the improve passes. Where it disagrees with an earlier section, this one wins. Paths are in the content repo (`sammullins-content`).

### Who it's for, and how it should land

- **The reader is technical.** Developers and other technical staff; anyone else is a bonus (`advent26.md`, "Audience and aim", 25 November). When a piece can't serve everyone, write for the technical reader.
- **Show, don't tell, and keep it subtle.** Not braggy. Competence shows through decisions, judgement and results. Never write "I'm an expert in", "I've mastered" or a sentence whose only job is to impress.
- **A senior developer with AI skills, with team-lead experience in the background.** Leading people reads as a strength for leading agents.
- **Engineering and AI hold each other up.** The AI pieces rest on engineering judgement, and the CMS and xStatic pieces show the AI side. A piece that is only about a tool misses half of that.

### Shape (more in the `sam-article-style` skill)

- **Lengths vary.** About 500 words by default, longer when the story needs it. Sam: "they don't all have to be the same" (26 November). The Imposter runs to about 1,400.
- **Cut backstory first.** On the day 1 draft, Sam said "a bit wordy" and asked for the good things he'd built rather than the history (`the-new-site-stack/piece.md`, 28 November).
- **Headings name the decision or the gap, not the product.** Five product-named headings ("ChatGPT", "Copilot", "Claude Code"…) made one draft a tool tour (`chatgpt-to-t3-code` reviews, finding 7). "Context, but still a helper" says something; "Copilot" doesn't.
- **Sections don't all share one shape.** Five sections of tool, then what it does, then why I like it read as generated (`five-non-ai-things-found-through-ai` reviews).
- **Every piece needs its failure, in detail.** The most common must-fix was a piece with nothing that broke, or a failure told in one vague line. Say what the tool or agent did, what it claimed, and how it was caught.
- **The close is a step, not a recap.** Several drafts ended by restating the piece; the fix was always one concrete thing to do or try.
- **Skimmable first** (Sam, 29 November, on day 1). A reader should get the idea from the headings and the visual components alone, and read the prose only for the detail. Sections alternate background, with one or two subheadings each and at most three paragraphs under each. Numbers go in figures, not sentences. Diagrams, screenshots, code and quotes beat paragraphs. Titles with a number ("5 ways…") or a theme suit him.
- **Link his own work every time, and credit everyone else's.** Anything Sam made, wrote or recorded gets a link where it's mentioned. An idea or tool that isn't his gets its author's name and a link.
- **Series pieces agree with each other.** Give the same reason for the same tool in every piece, and link the day that explains something instead of explaining it twice (`chatgpt-to-t3-code` and `delegate-and-cross-check-skills` gave different reasons for using T3 Code). Sam wants the broad piece first and the deep dives after, "for good retention".

### Sentences

- **Keep Sam's own phrases.** Most answers were dictated, and his phrasing is the voice: "just from me being a cheapskate", "It was just hard work", "the simplest tool for the job". Tidy the grammar; don't paraphrase into something smoother.
- **Scope every claim to its evidence.** Reviews kept catching the wider word: "every day" (unbacked), "entirely on my own PC" (unconfirmed), "two independent sets of eyes" (overstated), "free" (not quite). Write the narrower true sentence, or use a placeholder and ask.
- **Name it, link it, explain it once.** A tool named without a link and a one-clause explanation was a finding in most reviews. Explain it the first time; after that, the name is enough.
- **"We" needs a named team.** "Anything we'd discussed" with no team in the sentence was flagged more than once. At work, say "the team"; at home, it's "I".
- **List-like sentence runs are a tell.** "It added X. It added Y. It added Z." reads as a changelog. Group them, or pick the one that mattered.
- **The humour is Sam's own.** The lines that work are the ones he said, each used once. Don't write jokes for him.
- **He likes subtle references, even private ones.** A title that puns on a song, a film or a well-known standard, carried through the section headings, is exactly his kind of joke. His example (29 November): "One kiss is all it takes", after Dua Lipa's "One Kiss", with sections called "New rules" and "Training season". He's happy if he's the only one who gets it, but every heading must still say what its section is about to a reader who doesn't.

### Facts and confidentiality

- **Work stories stay at the level of the public CV.** No client systems, internal tools, colleague names or counts (`advent26.md`, 25 November).
- **Family pieces don't name the children or share personal details.** Describe what a system does, not what it reads.
- **Other projects may be named, without detail** (Sam, `dogfood-your-own-styles`).

### Working with Sam

- **He has under half an hour per piece.** Drafts reach him close to finished. Questions go at the top as a short numbered list, each answerable in one line, and not as placeholders buried in the text.
- **His direction wins.** The `## Sam's direction` section of each `piece.md` beats the brief, the research and any reviewer. Rubric scores never outrank what he is keen to write about.

## 7. Confirmed and refined from Week 1 published pages (December 2026)

Section 6 came from the drafting process in the content repo. This section comes from the seven actual AIdvent pages published on the site for 1 to 7 December 2026 (listed in [voice-sources.md](voice-sources.md)), after Sam edited the copy, chose the layouts, and signed them off. Where it disagrees with an earlier section, this one wins. Paths are relative to `src/content/`.

### Length and balance

- **Real articles run 900 to 1,550 words total (about 520 to 1,475 prose words).** None of the seven Week 1 articles sat near 500 words total. Procedural or package pieces put nearly half their words into structured blocks (`articles/quiet-local-ai-gpu.md`: 735 prose / 928 total; `articles/xstatic-cloudflare-deployers.md`: 521 prose / 977 total). Deeper stories and comparisons run longer (`articles/constraints-stop-slop.md`: 1,439 total; `articles/curing-the-imposter-syndrome.md`: 1,565 total). Keep 500 words for a tight note (`kind: note`), not as the default article target.

### Voice markers that came through strongly

- **Honesty about inertia, fear, and unmeasured guesses, not just bugs.** Sam doesn't only log technical failures; he admits when a project sat untouched, when he avoided using kit he bought, or when he hasn't measured something. "I never found the time to get round to writing" (`articles/constraints-stop-slop.md`), "left it sitting for over six weeks" (`articles/one-issue-is-all-it-takes.md`), "that part should take a hit; I haven't timed it." (`articles/quiet-local-ai-gpu.md`), "may only backport it to 17 if someone asks" (`articles/xstatic-cloudflare-deployers.md`). AI drafts sound overly disciplined unless you keep these candid admissions in.
- **Crisp engineering one-liners.** Almost every Week 1 article lands one to three plain-English principles that sum up a section without sounding like a slogan: "One says you can build it. The other says you could answer for it." (`articles/claude-architect-foundations-vs-professional.md`), "A report that needs a dev server running is a report you stop opening." (`articles/dogfood-your-own-styles.md`), "Hiding something in the browser is not hiding it" (`articles/curing-the-imposter-syndrome.md`).
- **Grounded British idioms and domestic understatement.** Natural phrases carry warmth without trying to be clever: "going to the pub quiz" (`articles/constraints-stop-slop.md`), "where the bodies are buried" (`articles/one-issue-is-all-it-takes.md`), "a competent system design nerd" (`articles/claude-architect-foundations-vs-professional.md`), "using the lounge as a data center was unacceptable" (`articles/quiet-local-ai-gpu.md`), "already rated their products" (`articles/xstatic-cloudflare-deployers.md`).
- **Direct address ("you") for takeaways and conditions.** "I" carries what Sam built, tried, and saw; "you" carries practical advice and trade-offs: "If you have a project you gave up on" (`articles/curing-the-imposter-syndrome.md`), "If your card is loud under AI work, try this" (`articles/quiet-local-ai-gpu.md`). Inclusive "we" appears once, explicitly anchored: "As developers, that's what we need to concentrate on" (`articles/xstatic-cloudflare-deployers.md`).
- **Semicolons and colons replace dashes.** All seven articles have zero em or en dashes in prose and 33 semicolons between them. Use semicolons and colons freely to join linked clauses.
- **Exclamation marks are near-zero in 2026 prose.** Across all seven articles there is one exclamation mark in running body prose (`10 Umbraco versions!`, `articles/constraints-stop-slop.md`) and one in a reaction heading (`Oh no! The generic page looked better`, `articles/dogfood-your-own-styles.md`). Default to zero in body text.

### Headings, structure, and closings

- **Theme headings use `Hook: plain gloss`.** When a pun or metaphor runs through an article, a colon pairs the reference with what the section is actually about, so readers who miss the joke still skim cleanly: "Don't start now: fixing the process before diving into the release" (`articles/one-issue-is-all-it-takes.md`), "Born healthy: the version I built by hand" (`articles/curing-the-imposter-syndrome.md`).
- **Question headings work for comparisons and verdicts.** `articles/claude-architect-foundations-vs-professional.md` uses eight questions ("Who are they for?", "What do they cover?", "Which one is more valuable?"), each followed by a side-by-side comparison and a centred one-line verdict.
- **Closings follow the piece, not a rigid template.** Five of the seven articles close with a top-level `intro` band and one or two CTA buttons. `articles/quiet-local-ai-gpu.md` already gives its actionable `steps` inline, so it ends on a "What it saved" section and a wry final line ("My laptop, on the other hand... well, there's only so much you can do.") instead of forcing a link button.

### Leaks caught in Week 1

- **Unhyphenated banned variants:** "game changer" made it into `articles/dogfood-your-own-styles.md` because the ban list only named "game-changing". Checks must catch inflections and space/hyphen variants.
- **American spelling in prose:** "data center" slipped into `articles/quiet-local-ai-gpu.md`. Checks should flag American spellings in prose while ignoring YAML schema keys such as `align: "center"`.

### Open

- **YouTube.** Sam remembers the guide as built from "my old articles and my YouTube videos". Section 1's sources ([voice-sources.md](voice-sources.md)) say YouTube couldn't be read (the cookie-consent redirect). Until someone runs a transcript pass on his videos, articles should say the guide comes from his old articles and software pages.

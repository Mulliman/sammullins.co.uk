---
title: "Claude Certified Architect: Foundations vs Professional"
description: "Both Claude Architect exams can get you certified status, but one demonstrates you have specialist knowledge and the other general enterprise wisdom."
date: "2026-12-03"
cover:
  src: "../../assets/media/claude-architect-foundations-vs-professional/cover.avif"
  alt: "Claude Certified Architect: Foundations vs Professional. The Foundations and Professional badges balanced level on a pair of brass scales."
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
advent:
  calendar: "aidvent-2026"
  day: 3
# From sammullins-content/articles/claude-architect-foundations-vs-professional. Layout (Sam, 2 December 2026):
# each comparison is a section with the two badges side by side and each exam's text under its badge.
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Claude Certified Architect: Foundations vs Professional"
    subheading: "Both Claude Architect exams can get you certified status, but one demonstrates you have specialist knowledge and the other general enterprise wisdom."
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          Yesterday I passed Anthropic's Claude Certified Architect, Professional exam, [the CCAR-P](https://www.credly.com/badges/a553e2de-25f7-4a53-800b-74d5512b61e0/public_url). In August I passed the Foundations exam, the CCAR-F. They share a name, a two-hour slot, and a pass mark of 720 out of 1,000, so it's easy to read Professional as the harder version of Foundations. It isn't. They test different things, and depending on where you are in your career, you may be surprised to find out which one is easier.

          For now, only members of the [Claude Partner Network](https://claude.com/resources/articles/four-role-based-claude-certifications) can sit these exams. The comparison is still worth a read if you can't: it tells you what someone with each badge should know, and most of what the exams cover can be studied by anyone.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Who are they for?"
      - type: "split"
        ratio: "1:1"
        narrow: true
        compare: true
        columns:
          - - type: "logoWall"
              variant: "badges"
              logos:
                - name: "Claude Certified Architect, Foundations"
                  logo: "../../assets/media/badges/cca-f.avif"
                  label: "Foundations"
            - type: "prose"
              align: "center"
              markdown: |-
                Hands-on builders

                Senior developers, AI engineers, solution and technical architects, and leads
          - - type: "logoWall"
              variant: "badges"
              logos:
                - name: "Claude Certified Architect, Professional"
                  logo: "../../assets/media/badges/cca-p.avif"
                  label: "Professional"
            - type: "prose"
              align: "center"
              markdown: |-
                Accountable architects

                Technical and solution architects, tech leads, principal developers, and AI engineers
      - type: "prose"
        lead: true
        align: "center"
        markdown: |-
          These are not entry-level exams; both are for experienced technical people. If you have spent many years involved in large software projects or in vast organisations, you'll feel right at home. If you haven't, this is a good place to learn about the decisions that come when working at scale.
      - type: "prose"
        markdown: |-
          Anthropic's Foundations guide describes its ideal candidate as "a solution architect who designs and implements production applications with Claude". The Professional guide is written for "solution architects, AI/ML engineers, technical leads, and senior software engineers who operate at the intersection of business requirements and technical implementation", people who also advise clients and lead architectural decisions.

          In practice, I'd put Foundations in front of anyone who technically leads builds with Claude day to day, and Professional in front of the person who has to answer for the design once it's live.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "What do they cover?"
      - type: "split"
        ratio: "1:1"
        narrow: true
        compare: true
        columns:
          - - type: "logoWall"
              variant: "badges"
              logos:
                - name: "Claude Certified Architect, Foundations"
                  logo: "../../assets/media/badges/cca-f.avif"
                  label: "Foundations"
            - type: "prose"
              align: "center"
              markdown: |-
                5 domains

                - Agentic architecture and orchestration
                - Claude Code configuration and workflows
                - Prompt engineering and structured output
                - Tool design and MCP integration
                - Context management and reliability
          - - type: "logoWall"
              variant: "badges"
              logos:
                - name: "Claude Certified Architect, Professional"
                  logo: "../../assets/media/badges/cca-p.avif"
                  label: "Professional"
            - type: "prose"
              align: "center"
              markdown: |-
                7 domains

                - Integration
                - Solution design and architecture
                - Evaluation, testing and optimisation
                - Governance, safety and risk
                - Stakeholder communication and lifecycle
                - Models, prompting and context
                - Developer productivity and enablement
      - type: "prose"
        lead: true
        align: "center"
        markdown: |-
          Foundations covers how to build a Claude-integrated system using best practice. Professional makes sure you know how to design, document, secure, test, and manage it in an enterprise.
      - type: "prose"
        markdown: |-
          The Foundations questions are about building an agent properly: what each subagent gets to see, which rules are enforced in code rather than asked for in a prompt, and how a loop knows it has finished. Professional spends only 13% on models and prompting; the rest is about fitting a system into an organisation and keeping it running.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "What's the exam like?"
      - type: "split"
        ratio: "1:1"
        narrow: true
        compare: true
        columns:
          - - type: "logoWall"
              variant: "badges"
              logos:
                - name: "Claude Certified Architect, Foundations"
                  logo: "../../assets/media/badges/cca-f.avif"
                  label: "Foundations"
            - type: "prose"
              align: "center"
              markdown: |-
                Find the right answer(s)

                60 questions across four scenarios
          - - type: "logoWall"
              variant: "badges"
              logos:
                - name: "Claude Certified Architect, Professional"
                  logo: "../../assets/media/badges/cca-p.avif"
                  label: "Professional"
            - type: "prose"
              align: "center"
              markdown: |-
                Find the best answer(s)

                63 questions, each its own scenario
      - type: "prose"
        lead: true
        align: "center"
        markdown: |-
          Foundations gives you four scenarios, drawn from a bank of six, each with several questions. Professional has a new scenario for every question, so you have to keep switching context. It also often gives you several 'correct' answers, and you have to pick the best, which is a bit harder.
      - type: "prose"
        markdown: |-
          Both are proctored, online or at a test centre, with multiple-choice and multiple-response questions. Both are scored from 100 to 1,000, with a pass mark of 720, and the credential lasts 12 months.

          There was plenty of time to read each question twice, work through the options, read the question again, and come back to the ones I'd flagged. The Professional questions are often dense, which makes the exam seem harder at first look, but Foundations requires specific Claude knowledge, which you can only gain through training or practical experience.

          Cheekily, Professional occasionally fits five or six questions into one, and as far as I can tell you only get the mark if all of them are right.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Do they require specific Claude experience?"
      - type: "split"
        ratio: "1:1"
        narrow: true
        compare: true
        columns:
          - - type: "logoWall"
              variant: "badges"
              logos:
                - name: "Claude Certified Architect, Foundations"
                  logo: "../../assets/media/badges/cca-f.avif"
                  label: "Foundations"
            - type: "prose"
              align: "center"
              markdown: |-
                Yes

                Anthropic recommends 6+ months building with Claude, and I agree
          - - type: "logoWall"
              variant: "badges"
              logos:
                - name: "Claude Certified Architect, Professional"
                  logo: "../../assets/media/badges/cca-p.avif"
                  label: "Professional"
            - type: "prose"
              align: "center"
              markdown: |-
                No

                Anthropic recommends 6+ months with Claude, but I don't think you need it
      - type: "prose"
        lead: true
        align: "center"
        markdown: |-
          Foundations tests Claude itself. Professional tests judgement you can bring from anywhere.
      - type: "prose"
        markdown: |-
          Foundations expects you to know the Claude APIs, the Agent SDK, Claude Code and MCP, and nobody has years of experience with those, because the field is new to everyone. Professional recommends three years or more in systems architecture or platform engineering, plus six months with Claude. On the version I sat, that was "Claude or comparable LLM-based systems"; from 7 December it's Claude in production, and the new guide treats Foundations as assumed knowledge (recommended, not required). If you sit Professional after that, my "No" is less safe.

          Professional drew on what I've done for 15 years in the industry, five of them in enterprise: managing stakeholders, talking to architecture teams, diagnosing problems, and proposing solutions. I didn't learn that for the exam. I'd also been using AI agents for my own projects and at work before I sat either. Without that you'd be starting from the ground up, and Anthropic's Associate and Developer exams are the place to begin.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "How much prep does Anthropic suggest?"
      - type: "split"
        ratio: "1:1"
        narrow: true
        compare: true
        columns:
          - - type: "logoWall"
              variant: "badges"
              logos:
                - name: "Claude Certified Architect, Foundations"
                  logo: "../../assets/media/badges/cca-f.avif"
                  label: "Foundations"
            - type: "prose"
              align: "center"
              markdown: |-
                Not stated

                Seven free courses, untimed, plus hands-on builds
          - - type: "logoWall"
              variant: "badges"
              logos:
                - name: "Claude Certified Architect, Professional"
                  logo: "../../assets/media/badges/cca-p.avif"
                  label: "Professional"
            - type: "prose"
              align: "center"
              markdown: |-
                About 12 hours

                Five free courses, by Anthropic's timings
      - type: "prose"
        lead: true
        align: "center"
        markdown: |-
          Anthropic doesn't put a number on either, but its own courses for Professional add up to about 12 hours.
      - type: "prose"
        markdown: |-
          Anthropic's [certifications page](https://anthropic-partners.skilljar.com/page/partner-certifications) links free prep courses on its Partner Academy. For Foundations there are seven, including Building with the Claude API, Claude Code in Action, and Introduction to Model Context Protocol, with no timings listed. The guide also says to build things: an agent with the Agent SDK, a Claude Code setup for a real project, MCP tools, and an extraction pipeline.

          For Professional there are five: Claude Platform and Solution Design (238 minutes), Stakeholder Engagement, Lifecycle and GTM (178), Enterprise Integration and Production (158), Responsible AI, Safety and Risk for Architects (114), and Team Enablement and Operational Productivity (45). That's 733 minutes. The guide adds building and running at least one end-to-end Claude solution, and self-assessing against each objective.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "How much prep time did I do?"
      - type: "split"
        ratio: "1:1"
        narrow: true
        compare: true
        columns:
          - - type: "logoWall"
              variant: "badges"
              logos:
                - name: "Claude Certified Architect, Foundations"
                  logo: "../../assets/media/badges/cca-f.avif"
                  label: "Foundations"
            - type: "prose"
              align: "center"
              markdown: |-
                About 15 hours

                Drills, mock exams, podcasts, and videos
          - - type: "logoWall"
              variant: "badges"
              logos:
                - name: "Claude Certified Architect, Professional"
                  logo: "../../assets/media/badges/cca-p.avif"
                  label: "Professional"
            - type: "prose"
              align: "center"
              markdown: |-
                About 6.5 hours

                Three practice exams and a podcast
      - type: "prose"
        lead: true
        align: "center"
        markdown: |-
          I prepared for Foundations for more than twice as long, even though it's the foundation-level exam.
      - type: "prose"
        markdown: |-
          For Foundations, I did about 10 hours of proper drill mode training on [AI Cert Guides](https://aicertguides.com/drill), when it was free, and some mock exams. I also had NotebookLM turn the material into podcasts I listened to while playing golf, and watched a YouTube video or two: maybe another 5 hours.

          For Professional, I took the three practice exams in a [Udemy practice exam pack](https://www.udemy.com/course/claude-certified-architect-professional-practice-exam-pack/), 2 hours each. I scored over 90% in every one, so it was probably overkill; I genuinely think that a competent system design nerd with enterprise experience could reason their way to a pass. The only other thing was a 30-minute NotebookLM podcast while driving, to hear a few things a second way.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "What did I score?"
      - type: "split"
        ratio: "1:1"
        narrow: true
        compare: true
        columns:
          - - type: "logoWall"
              variant: "badges"
              logos:
                - name: "Claude Certified Architect, Foundations"
                  logo: "../../assets/media/badges/cca-f.avif"
                  label: "Foundations"
            - type: "prose"
              align: "center"
              markdown: |-
                886

                August 2026
          - - type: "logoWall"
              variant: "badges"
              logos:
                - name: "Claude Certified Architect, Professional"
                  logo: "../../assets/media/badges/cca-p.avif"
                  label: "Professional"
            - type: "prose"
              align: "center"
              markdown: |-
                900

                December 2026
      - type: "prose"
        lead: true
        align: "center"
        markdown: |-
          At least I'm consistent: that's roughly one question's difference.
      - type: "prose"
        markdown: |-
          Both scores are more than 160 points above the pass mark, which is more than enough to know you've passed when you press 'Submit exam'. I've obviously left marks on the table, and if you're a completist, very high marks are within reach with some proper preparation.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "What do they tell you about the person?"
      - type: "split"
        ratio: "1:1"
        narrow: true
        compare: true
        columns:
          - - type: "logoWall"
              variant: "badges"
              logos:
                - name: "Claude Certified Architect, Foundations"
                  logo: "../../assets/media/badges/cca-f.avif"
                  label: "Foundations"
            - type: "prose"
              align: "center"
              markdown: |-
                Can build with Claude

                Leads the technical design of Claude applications
          - - type: "logoWall"
              variant: "badges"
              logos:
                - name: "Claude Certified Architect, Professional"
                  logo: "../../assets/media/badges/cca-p.avif"
                  label: "Professional"
            - type: "prose"
              align: "center"
              markdown: |-
                Could own the design

                Accountable for AI architecture in an enterprise
      - type: "prose"
        lead: true
        align: "center"
        markdown: |-
          One says you can build it. The other says you could answer for it.
      - type: "prose"
        markdown: |-
          A Foundations pass signals someone who has learned the core patterns for building agents with Claude, well enough to spot the wrong design under time pressure. A Professional pass signals judgement across the wider system: fitting Claude into what an organisation already runs, proving it works, governing the risks, and explaining the trade-offs to people who aren't developers. Anthropic's guide is written for "mid- to senior-level technical professionals", and that matches how it felt.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Which one is more valuable?"
      - type: "split"
        ratio: "1:1"
        narrow: true
        compare: true
        columns:
          - - type: "logoWall"
              variant: "badges"
              logos:
                - name: "Claude Certified Architect, Foundations"
                  logo: "../../assets/media/badges/cca-f.avif"
                  label: "Foundations"
            - type: "prose"
              align: "center"
              markdown: |-
                For building

                If you want to implement Claude applications and understand the nuts and bolts
          - - type: "logoWall"
              variant: "badges"
              logos:
                - name: "Claude Certified Architect, Professional"
                  logo: "../../assets/media/badges/cca-p.avif"
                  label: "Professional"
            - type: "prose"
              align: "center"
              markdown: |-
                For recognition

                Stronger signal to non-specialists
      - type: "prose"
        lead: true
        align: "center"
        markdown: |-
          It depends on who's reading it.
      - type: "prose"
        markdown: |-
          If you'll be the one implementing Claude applications, Foundations is the one that teaches you something you'll use the next day. Professional sounds better to people who don't know the specifics, and it shows a well-rounded, experienced professional, but most of what it tests you'll have learned on the job rather than for the exam.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        lead: "You don't need to sit the exam to use the syllabus. Mark each domain you've done in a real job; the gaps are your study list."
        cta:
          label: "Read the exam guides"
          href: "https://anthropic-partners.skilljar.com/page/partner-certifications"
        secondaryCta:
          label: "Professional practice exams"
          href: "https://www.udemy.com/course/claude-certified-architect-professional-practice-exam-pack/"
---

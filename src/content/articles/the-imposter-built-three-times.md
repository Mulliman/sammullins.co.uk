---
title: "The Imposter, built three times"
description: "One game, built by hand in 2021, rebuilt by an agent in 2026, and rebuilt again when the components stopped being one game's problem."
date: "2026-12-05"
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
advent:
  calendar: "aidvent-2026"
  day: 5
# Words from sammullins-content/articles/the-imposter-built-three-times/draft.md, copied verbatim. Layout only.
blocks:
  - type: "hero"
    variant: "plain"
    heading: "The Imposter, built three times"
    subheading: "One game, built by hand in 2021, rebuilt by an agent in 2026, and rebuilt again when the components stopped being one game's problem."
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          The Imposter is a party game for phones. Everyone gets the same word from a grid, except one player, who gets nothing and has to bluff through a few rounds of clues and accusations without being caught. You join with a five digit code and play in the browser.

          I have built it three times: by hand, then with an agent on a new stack, then once more when that version moved in alongside my other games. Between the first and the second I also tried to upgrade the original. The difference between the three is the most useful thing I can tell you about working with an agent.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "The version I built by hand"
      - type: "prose"
        markdown: |-
          I started it in November 2019, in the evenings and at weekends, and it was live before I wrote it up in April 2021.

          That version had five moving parts. An ASP.NET Core API for the rules. SignalR to push game state to every phone in the room. Cosmos DB, using the Table API, to hold the game. Ionic and Angular for the app. And Swashbuckle with swagger-nodegen-cli to generate the client from the API definition.

          Each one earned its place at the time. SignalR is a library that keeps a connection open to every player and sends them messages, which is exactly what a game where everyone has to see the same accusations needs. Cosmos DB meant I didn't have to think about a schema while the rules were still moving. The generated client saved me from writing the same calls by hand.

          The price was that five things have to stay in step, and one of them is a server I have to keep running.
      - type: "image"
        width: "wide"
        frame: "none"
        image:
          src: "../../assets/media/the-imposter-built-three-times/stack-2021.avif"
          alt: "Diagram of the 2021 stack: an Ionic and Angular app calling an ASP.NET Core API, which stores the game in Cosmos DB and pushes the whole game to every phone through SignalR, with a generated API client as the fifth part."
        caption: "The 2021 stack: five moving parts."
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "The upgrade that didn't happen"
      - type: "prose"
        markdown: |-
          Before I rebuilt anything, I tried to upgrade it. Vulnerability warnings for its npm packages were coming through non-stop, and the free Firebase Hosting tier serving the front end was getting used every month, even though there wasn't a single game in Cosmos DB. I never found out exactly why, but with that many warnings I wasn't going to leave it running, so I took the game down. Bringing it up to date meant a lot of breaking changes.

          I tried that with an agent, I think on Gemini 3. It was much more limited than what I use now, and the upgrade never got finished. The .NET side upgraded fine. Angular and Ionic were the problem: after the first pass the design looked completely wrong, because parts it relied on, like Ionic's slides, had been deprecated.

          The models are far better now. Even so, rebuilding on a new stack may be a better choice than upgrading an old one through that many breaking changes.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "What replaced it"
      - type: "prose"
        markdown: |-
          In October I started again and rebuilt it on Cloudflare. One Worker serves a React app, built with Vite and Tailwind, as a PWA, and hosts a Durable Object per game. A Durable Object is a small piece of server code with its own storage, and Cloudflare runs exactly one of each by name; here the name is the game's five digit code. Its storage is SQLite, and its WebSockets can hibernate, so when nobody is talking Cloudflare takes the game out of memory and the phones stay connected.

          Cosmos DB went, because the game's state lives in the object that is already holding the game, and SignalR went with it, since the WebSockets are part of the same object. The types are shared between the Worker and the app, so there is no client to generate either. It is TypeScript from the rules through to the screens.
      - type: "image"
        width: "wide"
        frame: "none"
        image:
          src: "../../assets/media/the-imposter-built-three-times/stack-now.avif"
          alt: "Diagram of the stack now: phones running a React and Tailwind PWA connect over WebSockets to one Cloudflare Worker, which holds a Durable Object per game with its rules, SQLite storage and WebSockets, and sends each phone only its own view."
        caption: "The stack now: one Worker, with a Durable Object for each game."
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "What the agent did"
      - type: "prose"
        markdown: |-
          I used Claude Code, across several sessions. Most of the commits credit Claude Opus 5.5, with some Sonnet 5.5 and Haiku 5.5 mixed in.

          It was good at the parts I would have found tedious and easy to get wrong: the rules changes, the wire protocol, the tests around both, and the handling of a deploy that lands in the middle of a game. The old rules had a state that could never be reached, a finished round that vanished, and a host whose departure deleted the game for everyone. Those are all fixed now.

          The best thing about the new version is the change the old one needed most: each player is now sent only their own view of the game. In 2021 the API broadcast the whole game to every player and the client hid the imposter's word. Now that word is never in the imposter's payload at all, and a test asserts that every player's view is identical apart from their own role, word, clue and accusation. Hiding something in the browser is not hiding it; sending it only to the person who should see it is.

          The same is true of the smaller leaks. Somebody who joins as a spectator mid-round gets no word. Nobody is sent anyone else's accusation until everyone has made one, and the wagers stay off the wire until the round is finished. In the old version all of that was one object with everything in it, and the hiding happened on the client.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Where it stopped"
      - type: "prose"
        markdown: |-
          Then I stopped, and it wasn't because the agent couldn't write the code. Most of what was left was not the game, it was the screen. Ionic is a component library, and this game leans on its option grid and slides. A slide is a full-screen panel that holds one decision and moves you to the next, and most of the old game's screens were built from them. The new app was React and Tailwind with no Ionic in it, and slides had gone from Ionic itself by version 7, so each piece had to be rebuilt by hand to look and behave like the old game. The option grid and the slides took the longest.

          I still rate Ionic. That was rather the problem.

          The distance was between two frameworks. An agent makes the writing faster; it does not know what a slide should do.
      - type: "gallery"
        columns: 2
        images:
          - src: "../../assets/media/the-imposter-built-three-times/first-port-grid.avif"
            alt: "The first port on a phone, mid-round: a four-by-four grid of colour words with the secret word, Orange, highlighted."
            caption: "The option grid, rebuilt by hand for the first port."
          - src: "../../assets/media/the-imposter-built-three-times/first-port-clues.avif"
            alt: "The first port on a phone: three players' clues, citrus, sunset and pumpkin, with the fourth player still typing."
            caption: "Clues coming in, in the same port."
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "What unstuck it"
      - type: "prose"
        markdown: |-
          Not a better model, this time.

          The next day I moved the same code into one repository with my other games, so that I could build many more games on the same framework without starting from scratch each time. The stand-ins stopped being one game's private problem and became a shared package, and since then I've built three more games on it: Blowhard, Ends in Tiers and Spoof. The screens are the same screens, and the game's own components file is less than half the size it was.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "The parts that only matter once people are playing"
      - type: "prose"
        markdown: |-
          The part nobody demos is what happens when a deploy lands in the middle of a game.

          A deploy restarts every Durable Object and drops every socket. The client reconnects with a token it keeps in the browser and rejoins as the same player, with the same role and score. Stored games are migrated when they load, so a game that was dealt under the old rules still opens under the new ones, and a tab left open from before a deploy reloads itself between rounds, or offers a reload button mid-round, rather than carrying on with the old app.

          The game code is now five digits rather than five hex characters, which is a small change and a real one when you are reading it out across a room.

          That is the sort of work that is easy to claim and easy to get wrong, so it is checked by tests rather than by me saying so.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Where it is now"
      - type: "prose"
        markdown: |-
          Everything about it is better: one Worker where there were five moving parts, and screens that nothing else has to duplicate. It is a better design than the one I wrote by hand. A new game starts from the common packages, with the slides, cards, lobby and settings already built, so it comes together quickly.

          It runs at [imposter.sammullinsai.workers.dev](https://imposter.sammullinsai.workers.dev/), on a Workers address while I attach the domain I want it to live at.

          Would I do it differently? No. Finding out that the components were never the game's to own took a stall, and it worked out.
  - type: "cards"
    heading: "More on The Imposter"
    variant: "text"
    columns: 3
    surface: "muted"
    items:
      - title: "5 cool things I used to build The Imposter"
        text: "The 2021 build in full: Ionic, Angular, ASP.NET Core, SignalR and Cosmos DB."
        href: "/articles/5-cool-things-i-used-to-build-the-imposter/"
      - title: "How to play The Imposter"
        text: "The rules, and how a round runs, in a short video."
        href: "/articles/how-to-play-the-imposter/"
      - title: "The Imposter"
        text: "The game's own page."
        href: "/party-games/the-imposter/"
  - type: "intro"
    surface: "default"
    lead: |-
      If you want the long version of the first build, it is in [5 cool things I used to build The Imposter](/articles/5-cool-things-i-used-to-build-the-imposter/).
    cta:
      label: "Play The Imposter"
      href: "https://imposter.sammullinsai.workers.dev/"
    secondaryCta:
      label: "Read about the first build"
      href: "/articles/5-cool-things-i-used-to-build-the-imposter/"
---

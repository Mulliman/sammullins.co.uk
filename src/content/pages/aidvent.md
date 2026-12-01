---
title: "AIdvent calendar"
description: "Twenty-four short articles on building software with AI, one a day from 1 December to Christmas Eve 2026. Open a door to see what's behind it."
cover:
  src: "../../assets/media/aidvent-2026/cover.avif"
  alt: "AIdvent: 24 days of building software with AI, 1 to 24 December 2026. Sam Mullins logo above a pine forest under falling snow."
authorship: "sam-ai"
theme: "christmas"
blocks:
  - type: "adventCalendar"
    hero: true
    heading: "AIdvent"
    wordmark: "aidvent-2026/aidvent-title"
    subheading: "Twenty-four short articles on building software with AI, one a day until Christmas Eve."
    calendar: "aidvent-2026"
    start: 2026-12-01
    doors: 24
    # Sam (30 November 2026): every article ends with the AIdvent band until 7 January.
    promoteUntil: 2027-01-07
  - type: "listing"
    heading: "Opened so far"
    variant: "grid"
    surface: "default"
    query:
      from: "articles"
      tags: ["aidvent-2026"]
      sort: "date-asc"
---

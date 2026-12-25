---
title: "Articles"
description: "Articles and short notes by Sam Mullins on building software, AI-assisted development and the tools behind them."
authorship: "sam-ai"
blocks:
  # 509-symmetry (ticket 1407): centred hero, each listing in a centred band, bands alternate default and muted.
  - type: "hero"
    variant: "plain"
    align: "center"
    heading: "Articles"
    subheading: "Write-ups, notes and the occasional deep dive."
  # A listing with no entries renders nothing, heading included, so the Articles and Notes bands only
  # appear once there is something in them (every article is archived until the launch articles land).
  - type: "listing"
    heading: "Articles"
    variant: "grid"
    surface: "default"
    # 12 fills whole rows at two and three columns.
    pageSize: 12
    query:
      from: "articles"
      kind: "article"
  - type: "listing"
    heading: "Notes"
    variant: "notes"
    surface: "muted"
    query:
      from: "articles"
      kind: "note"
      limit: 20
  # Sam (30 November 2026): the AIdvent calendar, before the archive, until its promoteUntil day.
  - type: "adventHub"
    calendar: "aidvent-2026"
  # Sam (24 December 2026): closed by default now that there are enough new articles to lead with.
  - type: "section"
    surface: "default"
    blocks:
      - type: "disclosure"
        summary: "From the archive"
        width: "wide"
        blocks:
          - type: "listing"
            variant: "list"
            query:
              from: "articles"
              archived: "only"
---

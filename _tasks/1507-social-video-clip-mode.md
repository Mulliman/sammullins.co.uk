---
id: "1507"
title: "Add --clip mode to social-video.mjs for wrapping phone screen recordings"
epic: Campaigns
status: ready
priority: p2
size: S
owner: agent
depends_on: []
---

## Why

For AIdvent Day 21 (`scanning-books-from-a-photo`), wrapping trimmed segments of a Pixel 7 screen recording with step labels, a rounded phone bezel, rising transition chimes, and the Day 21 `social.png` outro required a one-off script. Having this inside `scripts/thumbnail/social-video.mjs` makes future build demos repeatable.

## Scope

- Add an optional `--clip <mp4>` (or JSON config) mode to `scripts/thumbnail/social-video.mjs` that composites trimmed video segments (with optional speed multiplier and step labels/dots) beside the text panel, framed inside a rounded phone bezel, between the branded title card and `social.png` outro.
- Keep crossfades in `gbrp` (avoiding `yuv420p` green edge fringes) and output `1080 × 1080` H.264 `yuv420p` `+faststart` MP4 with optional AAC chimes.
- Keep the existing slideshow mode unchanged when `--clip` is not passed.

## Acceptance criteria

- [ ] Existing `social-video.mjs` slideshow behaviour is unchanged.
- [ ] `--clip` mode renders a clean `1080 × 1080` MP4 under a target duration with rounded video framing and the `social.png` outro.
- [ ] Documented in the script header comment and `sam-thumbnail` skill notes.

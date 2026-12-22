---
title: "LinkedIn does not like links out"
description: "I shared twenty articles in twenty days on LinkedIn and watched the reach collapse. Here's what the research suggests about why, and what I'd do instead."
date: "2026-12-22"
cover:
  src: "../../assets/media/linkedin-does-not-like-links-out/cover.avif"
  alt: "AIdvent 2026 Day 22. LinkedIn does not like links out. What happened when I shared twenty articles in a row. A dark slate chart card with descending impression bars, a yellow downward trend arrow, and a red link badge."
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
advent:
  calendar: "aidvent-2026"
  day: 22
blocks:
  - type: "hero"
    variant: "plain"
    heading: "LinkedIn does not like links out"
    subheading: "I shared twenty articles in twenty days on LinkedIn and watched the reach collapse. Here's what the research suggests about why, and what I'd do instead."
    logo:
      src: "../../assets/media/linkedin-does-not-like-links-out/header-emblem.avif"
      alt: ""
      decorative: true
    image:
      src: "../../assets/media/linkedin-does-not-like-links-out/header-backdrop.avif"
      alt: ""
      decorative: true
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          My plan had been simple: write 24 articles in a row for [AIdvent](/aidvent/), share each one on LinkedIn, and let that launch my new site.
      - type: "prose"
        markdown: |-
          [Day 1](/articles/constraints-stop-slop/) got 361 impressions, which felt like a start. By the third week, the average post was getting 36. Leave out the newest three, which had only had a few days to collect views, and impressions were still down 68% on week one. On Day 18, a video reached just two people in its first few days.

          Twenty posts brought in 2,232 impressions, and [GoatCounter](https://www.goatcounter.com/) counted fewer than 30 visits from LinkedIn, including clicks from my profile and comments. Mobile apps often hide where a visitor came from, so the real number is probably higher. Google sent 31, and I hadn't posted anything there.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "statement"
        variant: "manifesto"
        align: "center"
        lines:
          - "I thought LinkedIn was the best service available to build a personal brand; I was wrong."
          - "LinkedIn wants you to provide content that keeps people retained, and will punish you if you don't."
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Why link posts lose reach"
        lead: "Links alone don't seem to be the whole issue. I think the bigger problem is a post that gives people no reason to stay."
      - type: "prose"
        markdown: |-
          LinkedIn denies having a blanket penalty for links. Its product director Rishi Jobanputra says, [as quoted by ZoomSphere](https://www.zoomsphere.com/reach-myths): "We don't intentionally limit the reach of posts with links in it." ZoomSphere's summary adds his caveat: when a post's sole purpose is to drive traffic to a link, it creates little value for the viewer, and that is what affects reach.

          Even so, the data shows link posts get seen less. [Buffer's link study](https://buffer.com/resources/data-linkedin-links/) compared posts with links against posts without, from the same accounts in the same month. Each figure below has its own no-link baseline, so read it as a change from having no link rather than a ranking against the others:
      - type: "figures"
        width: "narrow"
        items:
          - title: "Link preview card"
            value: "-28%"
            text: "Impressions, against no link."
          - title: "Plain URL in the text"
            value: "-16%"
            text: "Impressions, against no link."
          - title: "Link in first comment"
            value: "+15%"
            text: "Impressions, against no link (a small, very active group)."
      - type: "prose"
        markdown: |-
          [MagicPost's study](https://magicpost.in/studies/linkedin-link-penalty) of 865,980 posts found a similar drop when a preview card was the sole visual (-35%), but little difference for a plain URL in a text (-2%), image (-5%), or video (-1%) post, and no gain from moving the link into the first comment (-2%). Neither study proves causation, and I wasn't pasting bare links anyway: my posts had hooks, summaries, native images or video, and one plain URL at the end.

          So why did reach still collapse? LinkedIn's own engineering posts offer a clue. In 2020, its engineers explained that because likes and comments can be rare, they added [dwell time](https://www.linkedin.com/blog/engineering/feed/understanding-feed-dwell-time) to the feed ranking, marking down posts people are likely to skip. Their [2026 ranking model](https://www.linkedin.com/blog/engineering/feed/engineering-the-next-generation-of-linkedins-feed) looks at more than a thousand of your past interactions, and predicts clicks, skips, and "long-dwell" alongside likes, comments, and shares.

          My guess is that a post that exists to send readers elsewhere gives most people little reason to stop, which looks like a skip, while the few who are interested leave rather than reply. Across my run, 25 of the 32 engagements happened in Days 1 to 3; the last six posts managed one between them.

          Posting often may not be the culprit on its own: [Buffer's frequency research](https://buffer.com/resources/how-often-to-post-on-linkedin/) found more impressions per post for accounts that posted more, though van der Blom's report found 12% less reach per post at four to five a week. I think it was repeating twenty exit-ramp posts in a row, in a quiet December feed, that compounded the drop as the model stopped expecting anyone to stay or reply.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "What to do instead"
        lead: "Write the post to keep people reading and replying on LinkedIn, not to push them out the door."
      - type: "steps"
        items:
          - text: "**Put the whole piece on LinkedIn if it fits.** LinkedIn posts stop at 3,000 characters, so a longer article needs cutting down to a version that works on its own. Ask yourself whether anything actually needs to stay back on your website, or whether you even have a real reason to drive people there. I think putting the full value in the post gives it a better chance of being shown; Jobanputra's own test is whether a post has enough context to \"stand alone without the link\"."
          - text: "**Ask whether you need the link at all.** What is it actually providing? If people like what you write, they can click your profile and find your site anyway, especially if it's in your Featured section. Keep links for when readers genuinely need something the post can't hold, and use a plain URL at the end rather than a preview card."
          - text: "**Write for discussion, not just education.** This goes against how I usually write, which is to explain something cleanly and move on. Ask something you'd genuinely like to know, and post when you're around for an hour or two to answer early replies. Richard van der Blom's report, [as summarised by Ritchie Pettauer](https://pettauer.net/en/linkedins-2026-algorithm-update-what-the-november-report-means-for-personal-profiles/), found that posts with no substantial engagement in their first two hours rarely recover."
          - text: "**Treat your website as the master copy, not the only copy.** That's something I'm going to have to get used to: keeping the permanent version on your own domain doesn't mean the words can't also live natively elsewhere."
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Separate referral channels from content platforms"
        lead: "Some places exist to send readers to your site; others exist to keep them."
      - type: "prose"
        markdown: |-
          Search, RSS feeds, email notifications, and community newsletters like [umb.fyi](https://umb.fyi/) are referral channels. Their whole job is pointing people at something worth reading, so a link is welcome there.

          Content platforms like LinkedIn and YouTube are different. You wouldn't make a YouTube video just to tell viewers to go read a website; you'd make the video worth watching where they already are. Thinking the same way on LinkedIn isn't only about getting better reach from the feed; it's about fitting in with how people actually use the platform.

          Link to your master copy from referral channels, and adapt it into a native, personalised format for content platforms like LinkedIn and YouTube.

          I don't regret writing the articles. They all live on a domain I own, where search can find them long after a feed post disappears. I just expected LinkedIn to hand them out for me, and that was never its job.
  - type: "intro"
    surface: "muted"
    lead: "The articles are all on the AIdvent calendar, where links are the whole point."
    cta:
      label: "Open the AIdvent calendar"
      href: "/aidvent/"
    secondaryCta:
      label: "Read Day 1"
      href: "/articles/constraints-stop-slop/"
---

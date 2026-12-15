---
title: "My 12 GB GPU runs a 21 GB model faster than a 12B"
description: "The download size is not what your graphics card needs. At 128k, a 35B MoE model with its experts in RAM beat the dense 12B that fits, 69 to 45 tok/s."
date: "2026-12-16"
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
advent:
  calendar: "aidvent-2026"
  day: 16
blocks:
  - type: "hero"
    variant: "plain"
    heading: "My 12 GB GPU runs a 21 GB model faster than a 12B"
    subheading: "The download size is not what your graphics card needs. At 128k, a 35B MoE model with its experts in RAM beat the dense 12B that fits, 69 to 45 tok/s."
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          When I set up local models on my laptop, I chose Gemma 4 12B because the 12 matched the 12 GB on the graphics card, and LM Studio said it could be fully offloaded to the GPU. At the time it made intuitive sense: to be fast, everything had to fit on the GPU. Every assistant I asked agreed that 12 GB tops out at about a 14B model. So when I saw [Qwen3.6-35B-A3B](https://huggingface.co/Qwen/Qwen3.6-35B-A3B) was a 21 GB download, I assumed it was out of reach.

          It isn't. On the same laptop, with 128k of context, the 35B model ran half as fast again as the 12B. The download size is not what the card needs to hold.
      - type: "figures"
        width: "narrow"
        items:
          - title: "Gemma 4 12B"
            value: "44.7"
            suffix: " tok/s"
            text: "Dense, fits entirely on the 12 GB card."
          - title: "Qwen3.6 35B-A3B"
            value: "69.4"
            suffix: " tok/s"
            text: "A 21 GB download, with most of its experts in system RAM."
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "What the card actually needs"
      - type: "prose"
        markdown: |-
          A local model produces each token by reading weights out of memory. For a normal, dense model like Gemma that means every weight, every token, and since a graphics card's memory is far faster than system RAM, the usual advice is right: a dense model should fit on the card, or it crawls.

          A mixture-of-experts (MoE) model doesn't read every weight. Qwen3.6-35B-A3B has 35 billion parameters across 40 layers, and each layer pairs an attention block with 256 small expert networks. For each token a router picks 8 of them, plus one shared expert, so only about 3 billion parameters do any work. That's the "A3B" in the name. Most of the 21 GB file is experts sitting idle at any given moment.

          So the card needs the attention layers, the context cache and as many experts as fit. The rest can wait in system RAM, where the CPU works through the few it needs each token. In the fastest setting I found, about 8.8 GB of the model sat on the card and the other 12 or so in RAM. A model's total size has to fit in VRAM and RAM together; the active parameters decide how fast it runs.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Dense that fits against MoE that doesn't"
      - type: "prose"
        markdown: |-
          I had Claude benchmark both on the laptop: a Core i9-14900HX, 64 GB of DDR5-5600 and an RTX 4080 with 12 GB, running LM Studio 0.4.30. Every load was checked in the log, and the context was 128k for all of them, because that's what I actually use. Short prompt, 400 tokens out, the average of five runs:

          | Model | Settings | Short prompt | After a 32k prompt |
          |---|---|---|---|
          | Gemma 4 12B QAT | all on the GPU | 44.7 tok/s | 45.0 tok/s |
          | Qwen3.6 35B-A3B | all layers on the GPU, every layer's experts in RAM | 49.6 tok/s | 49.5 tok/s |
          | Qwen3.6 35B-A3B | all layers on the GPU, experts of 25 layers in RAM | **69.4 tok/s** | **62.0 tok/s** |
          | Qwen4 35B-A3B | all layers on the GPU, experts of 27 layers in RAM | 57.9 tok/s | 55.7 tok/s |

          Even with every expert in RAM, the bigger model was faster than the one that "fits". Qwen4 makes the point more clearly still. Its download is 36 GB, three times the card, because it carries a 13 GB lookup table that stays in RAM the whole time, and it still beat the 12B.

          On five short known-answer questions both Qwen3.6 settings scored 5, and Gemma and Qwen4 scored 4. That's far too few to call any of them cleverer, but the bigger models certainly weren't worse.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "Why I'd written it off"
      - type: "prose"
        markdown: |-
          I'd tried this in June and given up. My first benchmark had the MoE models at 4 to 5 tokens a second against Gemma's 45.6, and I couldn't say why. The rerun shows the likely reason. Left to put the whole model "on the GPU", LM Studio and the NVIDIA driver don't refuse; the driver quietly spills the overflow into shared system memory, and that ran at 7.5 tokens a second. Splitting whole layers between the card and RAM was better, at 33.5, but fell to 11 after a long prompt. Only keeping the experts in RAM and everything else on the card gave the speed.

          The same silent spill sits right next to the best setting:

          | Expert layers in RAM | Speed | Shared memory |
          |---|---|---|
          | 40 | 49.6 tok/s | none |
          | 25 | 69.5 tok/s | none |
          | 24 | 71.1 tok/s | about 320 MB |
          | 23 | 25.5 tok/s | about 700 MB |
      - type: "callout"
        tone: "warning"
        body: "One layer past the limit cost almost two thirds of the speed, and the only sign was the \"Shared GPU memory\" line in Task Manager."
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "What it costs"
      - type: "prose"
        markdown: |-
          It needs the RAM. Qwen3.6's experts took about 12 GB of the laptop's 64, and Qwen4 needed far more for its lookup table.

          It also reads prompts more slowly. Gemma got through a 32k-token prompt at about 2,000 tokens a second; the best Qwen setting managed about 490, so 16 seconds before the first word against about a minute. A single 93k prompt took more than three minutes.

          ### A conversation isn't one big prompt

          That sounded like a deal-breaker until I remembered I never paste 93k in one go. LM Studio's server keeps the conversation it has already read and only reads what's new, so I had Claude build a chat up over 14 turns, about 5,700 new tokens each, to 94k:

          | What happened | Wait for the first word |
          |---|---|
          | Turn 1, 20k tokens | 40 s |
          | Every later turn, up to 94k | 12.5 to 14.5 s |
          | One character changed in the system prompt at 60k | 129 s |
          | Back to the long chat after a different one | 1.7 s |

          So in a normal conversation the cost is the new message, not the whole history. Anything that changes the start of the conversation, such as editing the system prompt or an earlier message, means reading it all again. Switching to another chat doesn't, because the server parks the old one in RAM and brings it back in under two seconds.

          ### Two caveats

          The laptop was on Windows' "Best power efficiency" mode for the whole run, which I didn't notice until afterwards, and the experts lean on the CPU, so those numbers are probably low. And this is one laptop, one day and one quantisation of each model. I think the CPU and RAM matter as much as the card here, so your numbers will be your own.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        heading: "The settings to try"
        lead: "In LM Studio, open the advanced load settings for an MoE model. Names like 30B-A3B give it away: 30B in total, 3B active."
      - type: "steps"
        items:
          - text: "Set Context Length to what you actually use. The context cache sits on the card too."
          - text: "Set GPU Offload to the maximum, so every layer's attention sits on the card."
          - text: "Set \"Number of layers for which to force MoE weights onto CPU\" to the maximum, so every expert starts in RAM. (Older versions have a single \"Force Model Expert Weights onto CPU\" switch instead; turn it on.)"
          - text: "Measure tokens per second over a few runs of the same prompt, then lower the expert layers a few at a time, with Task Manager's \"Shared GPU memory\" in view. When shared memory starts to climb, go back one step, even if it was still fast. [link to the script, if I publish it]"
          - text: "Run the same prompt on the dense model you'd normally pick, and time a long prompt on both."
      - type: "prose"
        markdown: |-
          If you use llama.cpp directly, start from this, then swap `--cpu-moe` for `--n-cpu-moe 40` (the model's layer count) and lower it the same way.
      - type: "code"
        lang: "sh"
        effect: "read-only"
        code: "llama-server -m Qwen3.6-35B-A3B-Q4_K_M.gguf -ngl all --cpu-moe -c 131072"
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Count your RAM, not just your VRAM"
      - type: "prose"
        markdown: |-
          Before you pick the model whose number matches your graphics card, add up your VRAM and your system RAM, and look at the MoE models that fit in both.
---

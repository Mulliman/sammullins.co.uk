---
title: "Don't cram into VRAM: improve model speed and quality with RAM"
description: "I picked a 12B model because it matched my 12 GB card. A 21 GB MoE model with its experts in RAM ran at 69 tok/s to its 45, at 128k context."
date: "2026-12-16"
cover:
  src: "../../assets/media/21gb-model-on-a-12gb-gpu/cover.avif"
  alt: "AIdvent 2026 Day 16. Don't cram into VRAM: improve model speed and quality with RAM. A graphics card labelled VRAM holds one row of orange blocks and one of teal, with an arrow to a RAM stick labelled RAM holding two more rows of teal blocks."
authorship: "sam-ai"
archived: false
tags: ["aidvent-2026"]
advent:
  calendar: "aidvent-2026"
  day: 16
blocks:
  - type: "hero"
    variant: "plain"
    heading: "Don't cram into VRAM: improve model speed and quality with RAM"
    subheading: "I picked a 12B model because it matched my 12 GB card. A 21 GB MoE model with its experts in RAM ran at 69 tok/s to its 45, at 128k context."
    logo:
      src: "../../assets/media/21gb-model-on-a-12gb-gpu/header-emblem.avif"
      alt: ""
      decorative: true
    image:
      src: "../../assets/media/21gb-model-on-a-12gb-gpu/header-backdrop.avif"
      alt: ""
      decorative: true
  - type: "section"
    surface: "default"
    blocks:
      - type: "prose"
        lead: true
        markdown: |-
          When I set up local models on my laptop, I chose Gemma 4 12B because the 12 matched the 12 GB on the graphics card, and LM Studio said it could be fully offloaded. At the time it made intuitive sense: to be fast, everything had to fit on the GPU. So when I saw [Qwen3.6-35B-A3B](https://huggingface.co/Qwen/Qwen3.6-35B-A3B) was a 21 GB download, I assumed it was out of reach.

          It isn't. After benchmarking on the laptop I use (a Core i9-14900HX, 64 GB of DDR5-5600 and an RTX 4080 with 12 GB, running LM Studio 0.4.30), all at 128k of context the 35B model ran 1.5x faster. Here's what I'd tell anyone choosing a model for their own machine.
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
        number: 1
        heading: "Count your RAM as well as your VRAM"
      - type: "prose"
        markdown: |-
          A dense model like Gemma reads every weight for every token, so the usual advice is right for it: it has to fit on the card, or it crawls.

          A mixture-of-experts (MoE) model doesn't read every weight. Qwen3.6-35B-A3B has 256 small expert networks in each of its 40 layers and uses 8 of them, plus a shared one, for each token, so only about 3 billion parameters work at once. That's the "A3B" in the name. The total has to fit in your VRAM and RAM together; the active parameters decide how fast it runs.

          Qwen4 35B-A3B makes the point more clearly still. It's a 36 GB download, three times my card, because it carries a 13 GB lookup table that stays in RAM, and it still beat the 12B at 57.9 tokens a second and is far more capable.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        number: 2
        heading: "Offload the experts, not whole layers"
      - type: "prose"
        markdown: |-
          LM Studio has two ways to split a model, and only one is fast. GPU Offload moves whole layers off the card. "Number of layers for which to force MoE weights onto CPU" keeps every layer's attention and context cache on the card and moves just the experts to RAM, where the CPU works through the few it needs. Short prompt, 400 tokens out, the average of five runs:

          | Settings | Short prompt | After a 32k prompt |
          |---|---|---|
          | Gemma 4 12B, all on the GPU | 44.7 tok/s | 45.0 tok/s |
          | Qwen3.6, 20 of 40 layers on the GPU | 33.5 tok/s | 11.3 tok/s |
          | Qwen3.6, all layers on the GPU, all experts in RAM | 49.6 tok/s | 49.5 tok/s |
          | Qwen3.6, all layers on the GPU, experts of 25 layers in RAM | **69.4 tok/s** | **62.0 tok/s** |

          Splitting whole layers fell apart after a long prompt. Even with every expert in RAM, the bigger model beat the one that "fits", and every hidden passphrase in the long prompts was still found.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        number: 3
        heading: "Stop one layer short of the silent spill"
      - type: "prose"
        markdown: |-
          I'd tried this in June and given up: my first benchmark had the MoE models at 4 to 5 tokens a second. The likely reason is that neither LM Studio nor the NVIDIA driver refuses a model that doesn't fit. The driver quietly spills the overflow into shared system memory, and forcing the whole of Qwen3.6 onto the card ran at 7.5 tokens a second. The same cliff sits right next to the best setting:

          | Expert layers in RAM | Speed | Shared memory used |
          |---|---|---|
          | 25 | 69.5 tok/s | none |
          | 24 | 71.1 tok/s | about 320 MB |
          | 23 | 25.5 tok/s | about 700 MB |

          One layer past the limit cost almost two thirds of the speed, and the only sign was the "Shared GPU memory" line in Task Manager. Go back to the last setting with no spill and if you are using the laptop for things other than inference, I'd recommend leaving at least 10% of the VRAM clear, which may mean a couple of extra layers in system RAM.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        number: 4
        heading: "Use a Q8 KV cache to buy back memory"
      - type: "prose"
        markdown: |-
          Setting the K and V cache to Q8_0 nearly halved the context cache on Qwen3.6, from 2,560 to 1,360 MiB, and nearly halved the saved conversations the server keeps in RAM: 1,045 MiB for a 94k chat instead of 1,911. When the cost of RAM is as high as it is, every gigabyte counts. On my card it made room for two more layers of experts.

          It isn't free. Every passphrase was still found, but at 93k it wrote 12% slower, 44.9 tokens a second against 51.2. Qwen3.6 has only 10 attention layers, so its cache was small to start with; a model with attention in every layer has a bigger cache, and more to save.
  - type: "section"
    surface: "muted"
    blocks:
      - type: "intro"
        number: 5
        heading: "No free lunch: a bigger model reads prompts slower"
      - type: "prose"
        markdown: |-
          A bigger model has more to work through before it writes anything. Gemma read prompts about 4x faster, so a 32k prompt that Gemma started answering in 16 seconds kept me waiting about a minute on the 35B model.

          In a normal chat that matters less than it sounds, because LM Studio's server keeps what it has already read and only reads each new message. Change anything near the start, such as the system prompt or an earlier message, and it reads the whole conversation again. So settle the system prompt before a long chat, and leave earlier messages alone.

          Several long chats at once, such as a few agents sharing one model, can break it too. The server parks the conversations it isn't using in RAM, but only so many fit, and one it has dropped is read again from the start. A q8 KV cache helps here as well, since each parked conversation is about half the size.
  - type: "section"
    surface: "default"
    blocks:
      - type: "intro"
        heading: "Try it on your own machine"
        lead: "In LM Studio, open the advanced load settings for an MoE model. Names like 30B-A3B give it away: 30B in total, 3B active."
      - type: "steps"
        items:
          - text: "Set Context Length to what you actually use, and the K and V cache quantisation to q8_0."
          - text: "Set GPU Offload to the maximum, so every layer's attention sits on the card."
          - text: "Set \"Number of layers for which to force MoE weights onto CPU\" to the maximum, so every expert starts in RAM. (Older versions have a single \"Force Model Expert Weights onto CPU\" switch instead; turn it on.)"
          - text: "Measure tokens per second over a few runs of the same prompt, then lower the expert layers a few at a time with Task Manager's \"Shared GPU memory\" in view. When it starts to climb, go back one step. [link to the script, if I publish it]"
          - text: "Run the same prompt on the dense model you'd normally pick, and time a long prompt on both."
      - type: "prose"
        markdown: |-
          If you use llama.cpp directly, start from this, then swap `--cpu-moe` for `--n-cpu-moe 40` (the model's layer count) and lower it the same way.
      - type: "code"
        lang: "sh"
        effect: "read-only"
        code: "llama-server -m Qwen3.6-35B-A3B-Q4_K_M.gguf -ngl all --cpu-moe -c 131072 -ctk q8_0 -ctv q8_0"
      - type: "prose"
        markdown: |-
          These numbers are from one laptop, which was on Windows' power-saving mode the whole time, and the experts lean on the CPU and the speed of your RAM, so yours will differ. But before you pick the model whose number matches your graphics card, add up your VRAM and your RAM, and look at the MoE models that fit in both.
---

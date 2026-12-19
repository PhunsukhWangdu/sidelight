---
name: trace-concept
description: Explain a technical concept through a finished diagram, motion graphic, short teaching video, or interactive walkthrough. Use for requests such as “show why this changes”, “animate this algorithm”, 技术原理图解, 机制动画, or 把一个复杂概念做成讲解视频. Follow a concrete example through the mechanism and test what the viewer can predict. For editing an article, condensing a long answer or decorating a page, use a more specific workflow.
---

# Trace

Produce a usable visual explanation in the reader’s language. A single question is enough. Assume an interested adult without specialist training unless told otherwise. Ask for clarification only if the missing fact changes the explanation.

## Establish the mechanism

1. State the question the viewer should be able to answer. Identify the common wrong intuition and pick the smallest example that could expose it. Explain unfamiliar words at first use. A useful opening question has a checkable answer.
2. Separate observed events, calculated results, assumptions and analogies. Check material claims against primary documentation, a paper, a textbook or authorized code. Give the version, units, boundary conditions and the point where any analogy breaks down. For private inputs, use local tools and keep identifying details out of public examples.
3. For a process, run a small model or replay a real trace. Save the inputs, code, per-step state, trigger and result. Cross-check with a hand calculation or an independent implementation, including at least one boundary case. For a static relationship verify each link, direction and label. Leave uncertainty visible.
4. Pick the representation that makes the relationship easiest to inspect. Use one labeled diagram for structure. Use motion for change over time. Keep each object recognizable across steps. Show the normal path before the surprising event. When useful, pause before the result and invite a prediction. Change one condition, hold the others fixed, and show the first differing step. End with a fresh case the learner can check.

## Build the requested artifact

- Preserve one source of truth for positions, values, captions, narration and timing. Keep step IDs stable. When a reader requests an edit, rerun affected calculations and exports, preserve unrelated choices and check adjacent steps.
- For moving items between stations or plotting vectors, the bundled renderer accepts **precomputed** states. Read [Authoring](references/authoring.md) or [中文指南](references/authoring.zh-CN.md) as needed. Adapt the shape of the [cache](samples/cache.json) or [coordinate](samples/basis.zh.json) sample. Author fresh content and compute the example before calling `node <skill>/scripts/render.cjs <lesson.json> --out <new-folder>`. Resolve `<skill>` from this SKILL.md file. The renderer does no research, simulation or speech synthesis.
- For other subjects, draw an original SVG with a viewBox, editable text, labeled groups, a title and a description. Choose a suitable visual grammar, such as nested regions for ownership, a sequence diagram for concurrency or a cross-section for layers. For custom motion use a deterministic function of the measured state and timestamp in SVG, Canvas or a suitable animation engine. Render frames and encode a real movie when requested. Avoid implying physical movement when only order changes.
- Give only the requested formats. For a picture, deliver SVG and a clear PNG when possible, with an equivalent short text explanation. For a film, aim for 45–90 seconds unless a shorter run teaches it better. Deliver the MP4, timed captions, narration text, and reusable source. For an experiment, make a standalone HTML file with play, pause, back, replay and a manual or low-motion path. If unspecified, prefer a diagram for relationships and an interactive sequence with a key frame for processes.
- Use licensed assets and authorized speech. Time animation to the recorded voice. Without a usable voice source, clearly label a captioned silent export. Avoid unapproved paid services, uploads or global installs.

## Check before handing over

Inspect the actual files. Confirm that a first-time reader can identify each object and see what changed without relying on color. Check 320, 390, 768 and 1440 px where applicable. Replay, seek backward, switch conditions and revisit the prediction. Inspect movie timing, opening, decisive moment, final frame, sound and captions. Match every number and arrow to its source. Repair clipping, missing glyphs and unsupported claims.

Lead with the visual result, a one-sentence explanation, the most useful way to try it, and any important limits or sources. Report missing formats honestly. If a dependency is unavailable, deliver the formats that work and give a precise recovery step. Never claim user testing that did not happen.

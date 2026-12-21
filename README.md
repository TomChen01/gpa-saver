<div align="center">
  <img src="docs/banner.svg" width="100%" alt="GPA Saver">
  <p><strong>English</strong>　·　<a href="README.zh-CN.md">简体中文</a>　·　<a href="https://github.com/TomChen01/gpa-saver/archive/refs/heads/main.zip">Download ZIP</a></p>
</div>

**GPA Saver** is an exam prep skill for AI agents. It adapts lessons and practice to your course material, available time and reasoning. Organize a session by lecture, topic, question type or weak area.

## Quick start

Send this message to your agent.

```text
Install and verify https://github.com/TomChen01/gpa-saver and show me how to use it, or follow SKILL.md and its linked guides in this chat if installation is unavailable.
```

Attach your slides or a problem you missed. Try “Use GPA Saver to help me study for 45 minutes. Group the material by topic, walk me through 1 example per topic, then give me 3 problems to solve on my own.”

If your agent can't reach GitHub, [download the ZIP](https://github.com/TomChen01/gpa-saver/archive/refs/heads/main.zip), unzip it and ask the agent to start with [SKILL.md](SKILL.md). Installation paths and invocation syntax depend on the host.

## How it works

[SKILL.md](SKILL.md) is the entry point. The agent follows Markdown instructions to read sources, track progress and choose the next step in the current conversation. Chat requires no server or Node.js runtime. The agent enforces question and round limits through instructions.

| Module | Behavior |
| --- | --- |
| [Intake](references/intake.md) | Ask only for missing decisions. Allow at most 10 questions across 3 rounds, including confirmation. Count worked examples and independent exercises separately. |
| [Diagnosis and adaptation](references/adapt.md) | With consent, ask up to 3 diagnostic questions, one at a time. Use the learner's reasoning to adjust difficulty or revisit prerequisites. When time changes, reschedule only unfinished work. |
| [Delivery](references/delivery.md) | Follow the agreed scope and order. Stay in chat by default. Combine practice, illustrated notes, reference sheets, audio and video on request. |

**Video layout**　For video, the agent asks whether to show the original slides alongside the explanation or use only original diagrams and worked equations. Either layout can follow lecture order. A companion player and notes are optional.

![An English slide on compounding beside a worked calculation using the rule of 72, with a Chinese caption below.](docs/eco-compounding.png)

*Macroeconomics review · Chapter 7, slide 18 · 12:45. Original slide with step-by-step working.*

## Local builds and tests

For file output, the agent first prepares a [course JSON file](references/example.json). The builders read content from `lessons[].sections[]`. Keep personal course material and generated data outside the repository.

Run the bundled statistics example from the repository root with **Node.js 20+**.

```sh
npm ci
npm test
node scripts/study.cjs references/example.json build/sample handout practice sheet
```

[study.cjs](scripts/study.cjs) builds only the requested formats. Omit any modes you don't need and use a fresh output directory for each run.

| Mode | Section fields | Output |
| --- | --- | --- |
| `handout` | `notes`, `figures` | `handout.html` |
| `practice` | `questions` | `practice.html` |
| `sheet` | `sheet` | `sheet.html` |

**Audio and video** also require FFmpeg, ffprobe and narration. For video, the `film` command in [build.cjs](scripts/build.cjs) produces MP4 files and `timeline.json`. For an optional player with synchronized notes, run `page` on the timeline, then `check` to validate the media and page. See the [production guide](references/production.md) and [sample frame](docs/lesson.png).

## Customization

- Edit [intake.md](references/intake.md) or [adapt.md](references/adapt.md) to change question order or diagnostic behavior. Keep round limits in sync with [SKILL.md](SKILL.md).
- Adjust the sequence of concepts, formulas and examples in [teaching.md](references/teaching.md) and [formats.md](references/formats.md).
- Style the study pages in [study.css](assets/study.css). The player has a separate [template](assets/player.html) and [script](assets/player.js).

[Quality checklist](references/quality-check.md) · [Report an issue](https://github.com/TomChen01/gpa-saver/issues)

## License

Original code and documentation are available under the [MIT License](LICENSE), copyright TomChen01. Course screenshots, original slides and third-party materials are excluded and remain subject to their respective owners’ rights.

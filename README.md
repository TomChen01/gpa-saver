<div align="center">
  <img src="docs/banner.svg" width="100%" alt="GPA Saver">
  <p><strong>English</strong>　·　<a href="README.zh-CN.md">简体中文</a>　·　<a href="https://github.com/TomChen01/gpa-saver/archive/refs/heads/main.zip">Download ZIP</a></p>
</div>

**GPA Saver is an exam prep skill for AI agents.** Give your agent your slides, exam scope and available study time. Show your work on a question and it picks the next exercise based on the step you missed. You can also ask for illustrated notes, a reference sheet, audio or video.

## Quick start

**1　Send this message to your agent.** It can choose the installation method for your platform.

```text
Install and verify https://github.com/TomChen01/gpa-saver and show me how to use it, or follow SKILL.md and its linked guides in this chat if installation is unavailable.
```

**2　Attach your slides or paste a problem you missed.** Tell your agent how much time you have. Try this with or without slides.

```text
Use GPA Saver to help me study conditional probability. I have 45 minutes. Ask one question, wait for me to show my work, then pick the next question based on where I went wrong.
```

<details>
<summary>Will it work with my agent? What if it can't reach GitHub?</summary>

- **Your agent can install skills.** Ask it to use its own installation method, verify it can find `gpa-saver` and tell you whether to start a new chat. The exact invocation depends on the platform.
- **It can read files but can't install skills.** Have it follow [SKILL.md](SKILL.md) and the relevant linked files for this conversation. You may need to provide them again in a new chat.
- **It can't open GitHub.** [Download the ZIP](https://github.com/TomChen01/gpa-saver/archive/refs/heads/main.zip), unzip it and share the folder with an agent that can read local files. For text-only chat, paste [SKILL.md](SKILL.md) and the [intake guide](references/intake.md), then the [diagnostic guide](references/adapt.md) for practice.

Chat practice needs no scripts. Building files requires additional tools and permission to run them.

</details>

## Two students got 37.5%. What should each practice next?

> A class has 40 students. Of the 25 who attended, 15 handed in their homework. What percentage **of those who attended** handed it in?

| Your calculation | What happened | A possible follow-up |
| --- | --- | --- |
| 15 ÷ **40** = 37.5% | The division is right. You counted the whole class. | In a group of 6, 4 joined a discussion and 3 spoke. For the share of participants who spoke, which denominator would you use? |
| 15 ÷ 25 = **37.5%** | You chose the right group. Check the percentage calculation. | Reduce 15/25 to 3/5. To get a denominator of 100, what must you multiply the numerator by? |

The answer is **15 ÷ 25 = 60%**. A final answer alone hides the difference between these mistakes. Even one line of math gives your agent a reason to choose a different follow-up.

## Study your way

**Follow the slides**　“Go through lectures 2–5 in order. Skip repeated slides. Explain each concept, formula and symbol before walking me through 1 example per lecture.”

**Connect topics**　“Pull together the hypothesis tests across these 3 decks. Make a table of when to use each test and cite the original slide numbers.”

**Change the plan halfway through**　“I only have 12 minutes left. Skip completed questions. Spend 9 minutes on the kind I missed and save 3 for review.”

Setup takes **at most 3 rounds and 10 individual questions in total**, including confirmation. The agent skips decisions you've already made. Choose separate counts for worked examples and independent exercises, including zero. If your instructions are complete, say “start now”. An optional diagnostic uses up to 3 subject questions, one at a time, counted separately.

## Choose what to take away

| Format | Try asking for this |
| --- | --- |
| Practice | Give me 6 mixed questions, one at a time. Save all feedback until the end. |
| Illustrated notes | Plot the distribution and shade the rejection region. Typeset formulas in LaTeX and explain when each applies. |
| Quick reference | Fit the decision rule, formula and common mistake for each test on 1 page. |
| Audio | Make an 8-minute commute recap. Describe what changes in each graph so I can follow by ear. |
| Video | Make a 15-minute lesson with step-by-step derivations. Include a player with timestamped notes. |

Combine any formats. By default you study in chat. Web pages are optional and created only on request. Offline files don't monitor your progress. Tell the agent in chat when you want to change course.

<details>
<summary>Preview a video frame · Explaining the mean by sharing books equally</summary>

![On the left, groups of 1, 3 and 5 books become 3 equal groups. On the right, the board derives the mean from the fixed total.](docs/lesson.png)

This frame from the [fictional statistics lesson](references/example.json) shows the figure, derivation and narration caption together. The example is in Chinese.

</details>

<details>
<summary>Requirements for local file generation</summary>

Your agent reads the materials and writes the lesson. The bundled scripts render structured lesson data. To try the sample notes, practice set and reference sheet, run these commands from the repository root with Node.js 20 or newer.

```sh
npm ci
npm test
node scripts/study.cjs references/example.json build/sample handout practice sheet
```

Open `handout.html`, `practice.html` or `sheet.html` in `build/sample/`. Use a fresh output directory for each run. Audio and video also require FFmpeg, ffprobe and narration. Supply recordings or use a compatible speech model. The player template is in Chinese. See the [production guide](references/production.md).

</details>

Keep personal materials outside the repository and share only what you have permission to use. Verify important answers and exam rules against your sources. The diagnostic guides practice and cannot predict your grade.

[Conversation flow](references/intake.md) · [Adaptive practice](references/adapt.md) · [Teaching approach](references/teaching.md) · [Report an issue](https://github.com/TomChen01/gpa-saver/issues)

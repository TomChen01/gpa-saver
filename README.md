# GPA Saver

[简体中文](README.zh-CN.md) · [Download ZIP](https://github.com/TomChen01/gpa-saver/releases/latest/download/GPA-Saver.zip)

GPA Saver is a chat-first exam prep skill. Give it your slides and a time limit. It can check where you're stuck, teach from your material, and adjust the remaining work as you go.

## Quick start

**For one project**, run this from your course folder with npx and confirm the Codex installation.

```sh
npx skills add TomChen01/gpa-saver -a codex
```

**For all projects**, use this alternative on macOS, Linux or Git Bash. Choose one installation method.

```sh
git clone https://github.com/TomChen01/gpa-saver.git "$HOME/.agents/skills/gpa-saver"
```

Or extract the [release ZIP](https://github.com/TomChen01/gpa-saver/releases/latest/download/GPA-Saver.zip) into your home directory's `.agents/skills/` folder. Check that `.agents/skills/gpa-saver/SKILL.md` exists. For a single project, use that project's `.agents/skills/` instead.

Open Codex, attach your material if you have it, and send this in chat.

```text
$gpa-saver My stats exam is tomorrow. I have 45 minutes.
Check where I get stuck on conditional probability, then quiz me one question at a time.
```

Chat works without a separate website, Node.js, Python or a speech model. If you already gave a complete brief, add “start now” to skip the interview. See [Codex skill discovery](https://learn.chatgpt.com/docs/build-skills) if the skill is missing from the picker.

## What a session looks like

**You** · I keep mixing up conditional probabilities. Give me a quick check first.

**GPA Saver** · Of 40 students, 25 attended class. Of those 25, 15 submitted the assignment. What fraction of the attendees submitted it?

**You** · 15/40, so 37.5%.

**GPA Saver** · Your division works. The phrase “of the attendees” narrows the group to 25, so the answer is 15/25 = 60%. Let's isolate that step. Of 6 teammates, 4 joined a discussion and 3 of those spoke. Which number belongs in the denominator for the fraction of participants who spoke?

**You** · 4. I only have 12 minutes left. Make the rest harder.

**GPA Saver** · We'll keep the work you finished and spend 3 minutes on each of the 3 remaining questions, with 3 minutes for review.

This is an illustrative exchange. The follow-up changes with the reasoning you give.

## How the skill adapts

- **A short interview.** At most 10 individual setup questions in 3 rounds, including the first message and final confirmation. It skips choices you've already made. You can accept the proposed plan or change one part.
- **Optional diagnostic.** When you opt in, try up to 3 short subject questions, one at a time. A wrong setup leads to a prerequisite check. A correct setup with a calculation error leads to an arithmetic check. These are learning activities, separate from setup questions.
- **Change direction in chat.** Say “slower”, “I have 10 minutes left”, “switch to English”, or “skip the examples”. It keeps your completed work and revises the remaining plan. Downloaded files don't monitor you. Bring feedback back to the conversation.
- **Your structure.** Follow lectures, merge related topics across decks, group by question type or focus on weak areas. Choose worked examples and independent exercises separately, including zero.

## Choose your outputs

| Mode | What you can ask for |
| --- | --- |
| Practice | One question at a time with hints, a mock paper with delayed answers, or a self-check file |
| Illustrated notes | A continuous explanation with definitions, diagrams, LaTeX and source pages |
| Quick reference | A compact sheet of decision cues, formulas, conditions and common mistakes |
| Audio | A listening-first explanation with spoken units, pauses and verbal descriptions of figures |
| Video | Narrated slides and stepwise calculations, with an optional player and timestamped notes |

Combine only the formats you need. For example, “Group the slides by topic. Give me 1 worked example per topic and 6 practice questions total. Stay in chat.”

## Try the optional file builders

The assistant reads the material and writes the lesson. The builders render a structured lesson file. To try the fictional Chinese statistics sample with Node.js 20+, run these commands from the skill folder.

```sh
npm ci
npm test
node scripts/study.cjs references/example.json build/sample handout practice sheet
```

Open `build/sample/handout.html`, `practice.html` or `sheet.html` locally. Use a fresh output directory for a new run. Audio and video also need FFmpeg, ffprobe and narration. Supply your own clips or use the optional Python helper with a compatible local model. The sample player and its controls are in Chinese. See [production instructions](references/production.md) for media setup and localization.

## What to check before the exam

Keep private material outside the cloned folder. Share only material you have permission to use with your chosen assistant. Check generated answers, assumptions and exam rules against the original sources. A short diagnostic guides practice and cannot predict a grade.

[Conversation rules](references/intake.md) · [Adaptive teaching](references/adapt.md) · [Output formats](references/formats.md) · [Report a problem](https://github.com/TomChen01/gpa-saver/issues)

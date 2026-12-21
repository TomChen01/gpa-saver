# Production recipes

Read only the selected paths. Use the confirmed language, grouping, quantity and level. Start only after the in-chat interview is complete. Use chat for explanations and exercises unless the learner requests a file. The HTML templates are optional, for explicitly requested final deliverables only. For a standalone video use film and end after verification. For non-web documents produce the agreed format directly.

## Setup

Run commands from a working copy of the skill root. Replace course.json, voiced.json and ready with the manifest and output paths in the private project folder. Keep project data in a separate private working directory. Use Node.js 20+ and npm ci for the bundled builders. Use FFmpeg and ffprobe with H.264, AAC and MP3 support for media. For Chinese slides, supply a readable CJK font via COURSE_FONT if the system lacks one. No hosting or service keys are required. For text-only work you may also produce Markdown directly.

Copy references/example.json and references/mean.png into the private project together, rename example.json to course.json and replace the fictional lesson with learner-approved content. Keep a stable, course-specific id for progress, set code, title, lang and optional maxSeconds for the chosen media. Set ui to translated interface strings. The handout and practice builder uses these labels. The bundled video player is Chinese. For a different language, translate the visible labels, option text, tooltips and accessibility labels in a working copy of assets/player.html and assets/player.js before building. For standalone media use the language and voice requested. Do not modify a shared installation to personalize it.

Each lesson has label, name, file (unique MP4 basename for video) and ordered sections. Set p to the original page, chapter to a source label and source to a full reference where needed. Each section may have a title, en (short subtitle in the requested language), notes, sheet, questions and steps. Include only fields needed for selected formats. Write plain paragraphs separated by newlines, **bold**, $inline math$ and display math on a line between double dollar signs. Escape TeX backslashes in JSON. Paths for source assets are relative to the input JSON. Use trusted local assets only. Keep outputs in fresh directories.

## Handout, sheet and practice

Run only selected names, in any combination.

    node scripts/study.cjs course.json ready handout practice sheet

The outputs are handout.html, practice.html and sheet.html. Handout reads notes plus optional figures, e.g. {"src":"graph.png","alt":"Output after the shock","step":1}. Provide original diagrams when helpful. Supply a concise sheet separately. Questions have title, prompt, solution and optional figures. Use practiceTitle for the group. The built-in practice view supports reveal-on-demand and a session-local retry queue. For a timed paper with delayed solutions, deliver questions and answers separately. For chat practice, ask one question, wait, then respond. Respect the agreed quantity and avoid extra exercises.

## Voice and audio

Provide a local audio clip per step as audio, or synthesize it. The optional Python helper targets the sherpa-onnx MeloTTS zh_en model. Use a suitable voice for other languages. Obtain models only from trusted authorized sources, observe their terms, and keep them outside the skill. Use a Python 3.12 virtual environment with sherpa-onnx 2.0.4 for the helper. Its model directory contains model.onnx, tokens.txt, lexicon.txt and dict/. It caches generated WAVs next to the manifest. Start from an unvoiced manifest when changing text.

    python3 scripts/voice.py course.json /path/to/vits-melo-tts-zh_en voiced.json
    node scripts/study.cjs voiced.json ready audio

Audio produces one MP3 per lesson. Use a separate audio-only manifest when the narration needs to change. Optional pre-recorded lesson.audioSteps override the section clips for audio. Use simple language that makes sense with no screen.

## Video, then page

A step contains a concise label and a single-line caption, optional say for spoken pronunciation, audio, eq (raw TeX without delimiters), note, and pause in seconds. Use short synchronized steps. Split long text or equations rather than shrinking text excessively. With slides, supply slide (PNG or JPEG) at section level for a whole section or at step level for specific steps. A step without its own image inherits the section slide. For mixed layouts, omit the section slide and specify images only on the selected steps. For board-only lessons, omit slide at both levels and remove stale focus and mask settings, including those inherited from a copied example. Keep source references. A player is a separate opt-in. For slides, step.focus and step.mask accept lists of normalized [x,y,width,height] rectangles relative to the original image. Masking paints white, so prepare custom slides for complex backgrounds.

    node scripts/build.cjs film voiced.json ready

Inspect the MP4 before creating a requested companion. The builder derives timeline.json from audio samples. Complete the notes there, retaining the measured times. Set showSteps to false if the notes already cover the walkthrough. Use figures with step (zero-based) or t (seconds).

    node scripts/build.cjs page ready/timeline.json ready
    node scripts/build.cjs check ready/timeline.json ready

For a fully prepared course, all combines film and page. For existing movies, place them in ready, set existing to true, give sections real t values including 0, and use page directly with the source JSON. Optional lesson.slides accepts [{ "k":"Lecture 1","p":1,"t":0 }] for finer navigation. Verify timecodes by viewing the actual transitions. The checker compares the generated page with the manifest and decodes audio and video. Check first, middle and last playback manually too. Distribute index.html beside the matching MP4 files. Exclude timeline.json, recordings and input files unless requested.

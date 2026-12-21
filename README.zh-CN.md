# GPA Saver

[English](README.md) · [下载 ZIP](https://github.com/TomChen01/gpa-saver/releases/latest/download/GPA-Saver.zip)

GPA Saver 是一个直接在聊天里使用的考前复习 Skill。给它课件和可用时间，它会根据你的答题过程找出卡点，再调整接下来的讲解和练习。

## 快速配置

**只在当前项目使用**　如果电脑上有 npx，在课程目录里运行以下命令。按提示确认安装到 Codex。

```sh
npx skills add TomChen01/gpa-saver -a codex
```

**在所有项目使用**　如果想跨课程使用，在 macOS、Linux 或 Git Bash 里运行下面这一行。两种方式选一种即可。

```sh
git clone https://github.com/TomChen01/gpa-saver.git "$HOME/.agents/skills/gpa-saver"
```

也可以把 [发布版 ZIP](https://github.com/TomChen01/gpa-saver/releases/latest/download/GPA-Saver.zip) 解压到用户主目录的 `.agents/skills/` 里，确认目录结构为 `.agents/skills/gpa-saver/SKILL.md`。如果只想在一个项目里使用，就放进该项目的 `.agents/skills/`。

打开 Codex，有课件就一起附上，直接在聊天里输入下面这段话。

```text
$gpa-saver 明天考统计，只剩 45 分钟。我总分不清条件概率的分母。
先出 2 道题看看我错在哪，再带我练，一次出 1 道。
```

只在聊天里用，无需打开网页，也不用装 Node.js、Python 或语音模型。需求已说清时，补一句「直接开始」即可跳过访谈。列表里找不到时可以对照 [Codex 的技能目录说明](https://learn.chatgpt.com/docs/build-skills)。

## 一次对话示例

**你**　我总把条件概率算反，先测测我。

**GPA Saver**　全班 40 人，25 人到课，其中 15 人交了作业。到课者中交作业的比例是多少？

**你**　15 ÷ 40，37.5%。

**GPA Saver**　除法算对了。题目里的「到课者中」把范围缩到了 25 人，所以答案是 15 ÷ 25 = 60%。下一题先不算数。小组有 6 人，4 人参加讨论，其中 3 人发言。要算参与讨论的人中有多少比例发了言，分母该用几人？

**你**　4。时间不够了，只剩 12 分钟，剩下的题难一点。

**GPA Saver**　保留已经做完的题。剩下 3 道改成综合题，每道连讲评用 3 分钟，最后留 3 分钟复盘。

这是一个示例。实际追问取决于你给出的答案和推理过程。

## 它怎样安排复习

- **先问清需求。** 从开场到最终确认最多 3 轮，共 10 个独立问题。能从资料中找到的事实和你已经说过的偏好会跳过。你可以接受建议，也可以只改其中一项。
- **按需诊断。** 你同意后，最多做 3 道短题，每次 1 道。选错公式就回到适用条件，公式列对但算错就检查计算。诊断题属于学习内容，和收集偏好的问题分开计数。
- **随时调整。** 可以直接说「讲慢点」「只剩 10 分钟」「换英文」「后面不要例题」。已经完成的部分保留，接下来按新要求继续。下载后的文件不会跟踪你的学习行为，调整需求在聊天里告诉助手。
- **自己选顺序和数量。** 按 Lecture 跟课件走、按 Topic 合并多份课件、按题型练，或者从薄弱点切入。讲解例题和独立练习分开计数，都可以选 0 道。

## 选择你需要的成果

| 形式 | 可以怎么学 |
| --- | --- |
| 刷题 | 对话中逐题讲评、整套做完再看答案，或生成自测文件 |
| 图文讲义 | 连贯讲清概念、图表和 LaTeX 推导，标注课件页码 |
| 速查表 | 只留判断依据、公式、适用条件、易错点 |
| 音频 | 把图形变化、数字和单位讲到闭眼也能跟上 |
| 视频 | 原课件配分步板书和讲解，可另外选择带时间戳笔记的播放器 |

形式可以组合。例如「按 Topic 整合这几份课件，每个主题讲 1 道例题，另外出 6 道独立练习。全程在聊天里完成。」

## 可选的文件生成工具

助手负责读课件、设计讲解和编写内容。脚本根据整理好的课程数据生成文件。想先看看效果，安装 Node.js 20 或以上版本，然后在技能目录运行以下命令，使用随包提供的虚构统计课示例。

```sh
npm ci
npm test
node scripts/study.cjs references/example.json build/sample handout practice sheet
```

在本地打开 `build/sample/` 下的 `handout.html`、`practice.html` 或 `sheet.html`。再次运行请换一个新的输出目录。音视频还需要 FFmpeg、ffprobe 以及配音，可以使用本地录音，也可以配合 Python 脚本与兼容的语音模型。播放器模板为中文。详见[制作说明](references/production.md)。

## 使用提醒

把个人课件保存在仓库外，只向所用助手提供有权使用的内容。重要答案、模型假设和考试要求请对照原始资料核实。诊断用来决定下一步练什么，不能预测考试分数。

[对话规则](references/intake.md) · [自适应诊断与调整](references/adapt.md) · [学习形式](references/formats.md) · [反馈问题](https://github.com/TomChen01/gpa-saver/issues)

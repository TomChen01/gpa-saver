<div align="center">
  <img src="docs/banner.svg" width="100%" alt="GPA Saver">
  <p><a href="README.md">English</a>　·　<strong>简体中文</strong>　·　<a href="https://github.com/TomChen01/gpa-saver/archive/refs/heads/main.zip">下载 ZIP</a></p>
</div>

**GPA Saver** 是一个考前复习 Skill。它让 AI Agent 根据课件、可用时间和答题过程调整讲解与练习，支持按课次、主题、题型或薄弱点组织内容。

## 快速开始

把这句话发给你的 Agent。

```text
请安装并验证 https://github.com/TomChen01/gpa-saver，告诉我怎么用，若无法安装就按 SKILL.md 和相关指引在本次对话中带我复习。
```

附上课件或错题，直接说「用 GPA Saver 带我复习。我有 45 分钟，按主题讲，每个主题讲 1 道例题，再给我 3 道独立练习。」

如果 Agent 无法访问 GitHub，可以[下载 ZIP](https://github.com/TomChen01/gpa-saver/archive/refs/heads/main.zip) 并解压，让它从 [SKILL.md](SKILL.md) 开始读取。具体安装位置和唤起方式由所在平台决定。

## 工作原理

[SKILL.md](SKILL.md) 是入口。Agent 在当前对话中执行 Markdown 指令，负责读取材料、跟踪进度和选择下一步。聊天模式无需启动服务或安装 Node.js。轮次和题量限制由 Agent 按指令执行。

| 模块 | 行为 |
| --- | --- |
| [需求确认](references/intake.md) | 只询问缺失的信息。含最终确认，最多 3 轮、共 10 个问题。讲解例题与独立练习分别计数。 |
| [诊断与调整](references/adapt.md) | 经同意后逐题诊断，最多 3 题。根据解题步骤调整难度或补充前置知识。时间变化时保留已完成进度，重排剩余内容。 |
| [教学与交付](references/delivery.md) | 按确认的范围和顺序组织内容。默认在聊天中交付，按需组合刷题、图文讲义、速查表、音频和视频。 |

**视频画面**　选择视频后，Agent 会先确认要展示原 PPT 并同步讲解，还是只用板书、图示和公式推导。两种方式都可以按课件顺序讲。配套播放器和笔记可单独选择。

![复利课视频截图，左边保留英文课件，右边用复利公式和 72 法则比较翻倍时间，下方同步显示中文字幕。](docs/eco-compounding.png)

*宏观经济学复习课 · 第 7 章第 18 页 · 12:45。原 PPT 与分步板书同屏。*

## 本地构建与测试

生成文件时，Agent 先把课程整理成 [JSON](references/example.json)。构建脚本读取 `lessons[].sections[]` 中的内容。个人课件和生成数据请放在仓库外。

在仓库根目录用 **Node.js 20+** 运行以下命令，验证随附的统计课示例。

```sh
npm ci
npm test
node scripts/study.cjs references/example.json build/sample handout practice sheet
```

[study.cjs](scripts/study.cjs) 按参数选择输出。可以删去不需要的参数，每次构建请使用新的输出目录。

| 参数 | 小节字段 | 输出文件 |
| --- | --- | --- |
| `handout` | `notes`、`figures` | `handout.html` |
| `practice` | `questions` | `practice.html` |
| `sheet` | `sheet` | `sheet.html` |

**音视频** 另需 FFmpeg、ffprobe 和配音。视频由 [build.cjs](scripts/build.cjs) 的 `film` 命令生成 MP4 和 `timeline.json`。需要播放器时，用 `page` 从时间轴生成带同步笔记的页面，再用 `check` 校验媒体和页面。参见[制作说明](references/production.md)和[视频示例帧](docs/lesson.png)。

## 自定义

- 更改提问顺序或诊断策略，编辑 [intake.md](references/intake.md) 或 [adapt.md](references/adapt.md)。修改轮次上限时，同步更新 [SKILL.md](SKILL.md)。
- 更改概念、公式和例题的讲解顺序，参考 [teaching.md](references/teaching.md) 与 [formats.md](references/formats.md)。
- 修改图文样式用 [study.css](assets/study.css)。播放器的[页面模板](assets/player.html)和[交互逻辑](assets/player.js)独立维护。

[交付检查清单](references/quality-check.md) · [提交问题](https://github.com/TomChen01/gpa-saver/issues)

## 许可协议

原创代码和文档采用 [MIT 协议](LICENSE)，版权归 TomChen01 所有。课程截图、原始课件及第三方材料不在该授权范围内，相关权利归各自权利人所有。

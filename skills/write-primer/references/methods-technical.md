# 技术写作

译自 Lauren Tan（土豆姐）的 [technical-writing](https://github.com/cursor/plugins/blob/6e5454d3122958dd6a90e7299668a37cf2440ec3/pstack/skills/technical-writing/SKILL.md)。以下保留原版的适用范围和分层方法。英语专属规则仅用于英文。最后一节说明在 Primer 中如何使用。

目标是让已经很累的工程师读一遍就能看懂。

- 删掉没有作用的字词。优先用简短的日常用语。
- 照搬规则会让句子变差时，换种改法，或者保留原句。
- 写出真实的符号、文件名、选项和命令，方便读者直接查找。不要用近义词或描述代替它们。
- 用开发者平时会说的话。第一次提到有名字的技术模式时，解释它的含义，不自造术语。

## 调整节奏

长短句交替。一句话里有两个意思就拆开，一个意思需要长句才能说清就留着。解释文章要有判断，参考资料保持客观。把“修改表结构可能引发问题”写具体，比如“把这一列改名后，构建就失败了”。

## 先确定文体（Diátaxis）

每篇文档选一种主要用途。不同用途分开写，彼此用链接连接。

- **教程**让新手边做边学。说清最终要做出什么，每一步都产生看得见的结果，告诉读者应该看到什么。原理用一句短话带过，另附链接。
- **操作指南**帮有经验的读者完成具体任务。标题写任务，正文写动作，条件不同可以分支。
- **参考资料**供人查阅。按照系统本身的结构编排，准确、完整、克制地列出事实。
- **原理解释**让人理解一件事为什么这样设计。限定问题范围，交代背景、历史、约束、备选方案和取舍。原版只在这一类里允许作者发表意见。

## 对着读者写（Google 开发者文档风格）

- 直接称呼读者为“你”，用现在时。写清谁做了什么。执行者未知或无关紧要时才用被动句。
- 操作用祈使句，条件放在动作之前，常见情况放在前面。步骤里省掉客套、行话、比喻，以及“只需”“很简单”“轻松”“快速”这类替读者判断难度的词。
- 直接展开内容，避免预告下文或连续用相同句式起头。链接文字说明目标内容。
- 小标题写出要点。全文一个一级标题，层级不跳级。英文标题采用句首大写。
- 有先后顺序才编号，并列项用项目符号，保持语法一致。列表前用完整句子引入。代码用行内代码格式，界面控件名用粗体。英文并列项用牛津逗号，不用“等等”草草结束。

## 一次说清一个动作（简化技术英语）

一句表达一个意思，一条操作指令只要求一个动作。在需要防范的操作之前给出警告或前提。一个词只表达一个含义，同一动作始终用同一个词。直接写操作指令，避免用叙事或被动句描述操作。

英文操作句超过约 20 词、其他句子超过约 25 词时考虑拆句。保留必要的冠词，尽量减少以 `-ing` 结尾的词。不要把这些词数换算成中文字数。

## 消除歧义（全球英语写作原则）

“只”“不”靠近它们限定的对象。拆开过长的名词串。让读者能确定每个“它”“这个”“这些”指什么，避免用一个含糊的代词指代前文一整段。写明“和”“或”连接的范围，必要时重复名词。

同一事物沿用同一名称。写完整句子，保留表达关系的小词和必要的动词。优先用句号和逗号，少用分号、破折号和斜线。括号中只放完整句子。英文注意冠词，不用括号表示可选的复数词尾。避免习语、俚语、拉丁文缩写和隐喻。

## 语气和仓库约定

原版要求每篇文档交给独立的 `unslop` 技能，清理空话、含糊修饰和机械排版。

拉取请求和提交说明同样适用上述语言规则，免去文体分类。让审阅者一分钟内读懂改动，省去协作日志、成串的提交编号和指标表，必要时链接过去。产品界面文字遵循产品自己的文案规范。

原仓库代码示例用制表符缩进，写出真实路径。涉及数量和目录结构的说法必须与提交时的版本一致，附上能重现结果的命令。

## 在 Primer 中使用

先沿用入口确定的读者和体裁。给初学者写技术科普时，用通用方法组织解释，再用上面的原理解释标准核实关键步骤。把设计者给出的理由、可验证的行为和作者推断分开。比较方案前先说明它们各自解决哪个问题，能否同时使用。讲实验结果要交代比较的条件和指标，只留下会改变读者判断的数据。

教程、操作指南和参考资料按各自用途组织。英语语法和原仓库的格式约定只在相应场景下适用。中文允许自然的口吻和能减轻理解负担的类比。需要单独润色时可另选 Plain，未安装也能独立成文。

<!--
MIT License

Copyright (c) 2026 Lauren Tan

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

-->

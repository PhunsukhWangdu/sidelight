---
name: plain-edit
description: 润色已有中文稿件，去掉 AI 味、套话、翻译腔和机械排版，保留原意、证据和作者口吻。适用于文章、邮件、说明、社交媒体和技术文档。用户只要求评审时只指出问题，不改写。
---

# Plain · 中文去 AI 味

先读完原文，弄清谁写给谁、读者接下来要理解或做什么。守住用户指定的范围和原话。读起来自然、意思准确的句子原样留下。单个词、标点或句式不能证明文字出自谁。

## 先找被套话盖住的意思

- 删掉聊天应答、礼貌性夸赞、重复题目的开场和预告式导语。信函里有实际作用的称呼、致谢和请求保留。
- 看到“赋能”“重塑”“全面提升”一类判断，回原文找谁做了什么、结果发生了什么变化。能写具体就写具体。原文只有愿望，就保留愿望的语气，不能写成业绩。
- 遇到“业内普遍认为”或“研究表明”，有来源就就近说明。缺依据时别杜撰出处，也别把传闻改成定论。重要疑点在文后单列。
- 一句结尾放到别的文章里也成立，先看删掉它损不损失信息。写到具体判断、下一步或作者原有的余味就停。

## 顺着中文的意思改

找出动作和执行者，把“对……进行……的实现”还原为日常动词。长定语遮住主语时，先把对象说清楚。代词有歧义就重复名称，术语不要为了避重随意换词。保留会影响结论的“可能”“仅在”“尚未”，删掉功能重复的修饰。

连续出现“不是……而是……”“真正的……在于……”、连问、整齐的三段排比时，找出实际区别。确有误解或对比就保留，否则直接写判断和根据。几段话靠“首先、其次、最后”勉强连着，就把原文中已有的原因、条件或结果放回相邻句。缺少的事实不要靠过渡词补造。

同一个意思被切成几行时，合成一段。需要停顿、对话或强调时允许短句独立。步骤、清单和参数表保留便于查找的结构。删掉重复正文的粗体标签、装饰性图标和处处加重的关键词，尊重作者已有的排版习惯。

## 留下作者自己的声音

保留作者有根据的取舍、犹豫、幽默、地域表达和具体细节。不要统一改成公文，也不要为了显得像真人，硬添“说实话”“咱们”、错别字、亲历或情绪。原文里一句有用的比喻比换来的空泛术语更值得留下。

## 交付前对照原文

核对人名、数字、时间、范围、因果、否定、承诺程度和引语归属。代码、命令、链接目标、专有名词、直接引语和指定保留内容不擅改。朗读改动处，删到意思变薄或作者态度变了就退回。默认只交付改好的正文。用户要求对照时，选出影响最大的改动和理由。只做语言编辑，不声称已核实外部事实或能通过检测器。

改编自 Lauren Tan 的 [unslop](https://github.com/cursor/plugins/blob/6e5454d3122958dd6a90e7299668a37cf2440ec3/pstack/skills/unslop/SKILL.md)，针对中文语序、段落节奏和作者口吻重新编写。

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

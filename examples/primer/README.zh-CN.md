# Primer

[技能源码和完整说明](../../skills/write-primer/README.zh-CN.md) · [看 30 秒演示](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html#film) · [English](README.md)

## 安装

[下载 Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip) 并解压。准备好 Node.js 18 或更高版本，在仓库根目录任选一种方式安装。

- 所有 Codex 项目共用，运行 `node bin/skill.cjs install write-primer`。用 `node bin/skill.cjs status write-primer` 查看状态，用 `node bin/skill.cjs uninstall write-primer` 卸载。
- 只给一个项目安装，运行 `node examples/primer/tools/install.cjs "/absolute/path/to/project"`，将路径换成已有项目的绝对路径。卸载时把该项目的 `.agents/skills/write-primer/` 移出技能目录。

新开对话，选用 `$write-primer`，贴上材料并说明读者是谁。其他客户端请查看[技能目录](../../skills/write-primer)。

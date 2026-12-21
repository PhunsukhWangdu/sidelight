# Primer

[Skill and full guide](../../skills/write-primer) · [30s demo](https://phunsukhwangdu.github.io/sidelight/primer/#film) · [中文](README.zh-CN.md)

## Install

[Download Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip) and unzip it. With Node.js 18+ in the repository root, choose one install.

- Across Codex projects, run `node bin/skill.cjs install write-primer`. Check with `node bin/skill.cjs status write-primer` or remove with `node bin/skill.cjs uninstall write-primer`.
- For one project, run `node examples/primer/tools/install.cjs "/absolute/path/to/project"` with the path to an existing project. To remove it, move that project's `.agents/skills/write-primer/` folder out of the skills directory.

Start a new chat, select `$write-primer` and provide the material and intended audience. For other clients, see the [skill folder](../../skills/write-primer).

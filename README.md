# puggo-skills

Personal agent skills. Each skill lives in its own directory with a `SKILL.md`.

## Skills

- [`discussable-code-review`](./discussable-code-review) — subagent review-and-repair loop for uncommitted workspace changes

## Use in Cursor

Symlink a skill into your personal skills directory:

```bash
mkdir -p ~/.cursor/skills
ln -s "$(pwd)/discussable-code-review" ~/.cursor/skills/discussable-code-review
```

Or clone this repo and symlink individual skill folders the same way.

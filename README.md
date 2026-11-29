# puggo-skills

Personal agent skills. Each skill lives in its own directory with a `SKILL.md`.

## Skills

- [`discussable-code-review`](./discussable-code-review) — subagent review-and-repair loop for uncommitted workspace changes
- [`let-react-solid`](./let-react-solid) — SOLID principles for structuring React components
- [`explain-virtually`](./explain-virtually) - Turn system, architecture, and code mechanism questions into interactive step-by-step visual HTML walkthroughs.

## Install

Install with [`skills`](https://github.com/vercel-labs/skills) (Vercel):

```bash
# Pick a skill interactively
npx skills add Puggo1145/puggo-skills

# Or install one directly
npx skills add Puggo1145/puggo-skills -s let-react-solid

# Everything, for every detected agent
npx skills add Puggo1145/puggo-skills --all
```

Add `-g` to install at the user level instead of the current project, and `-a <agent>` to target a specific agent (`claude`, `cursor`, ...).

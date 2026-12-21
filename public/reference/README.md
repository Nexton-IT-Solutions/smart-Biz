# react-app-conventions

A [Claude Code](https://claude.com/claude-code) skill that teaches Claude how to build and change React apps the way they were built in **Best Teach**, a mobile-first campus tutoring app used on low-cost Android phones on slow data in Ghana.

With it installed, Claude follows these conventions whenever it adds a page, feature, API call, form, hook or component, without you explaining them each time.

## What's inside

| File | What it holds |
|---|---|
| [`SKILL.md`](SKILL.md) | The rules: folder layout, services layer, hooks, forms, screen states, modals, styling, mobile-first layout, API data safety, auth and payments, routing, readability and the checks to run before calling work done. |
| [`references/examples.md`](references/examples.md) | Worked code from the real app: an API error helper, a fetch that refreshes the token, a resource file, query and mutation hooks, a form with server field errors, shared style constants, an empty state, a list screen with all four states. |
| [`references/lessons.md`](references/lessons.md) | 18 real bugs from the project's mistakes log, each with its cause and the rule that came out of it. |

## The stack it assumes

React 19, TypeScript, Vite, Tailwind CSS v4, react-router-dom, TanStack Query, react-hook-form, react-hot-toast and Heroicons. Pure logic is tested with `node:test` through `tsx --test`.

The rules still help on a similar stack, but the examples use these libraries.

## Install

A skill is a folder with a `SKILL.md` in it, so you install it by cloning this repo to where Claude Code looks for skills.

**For every project on your computer** (personal skill):

```bash
# macOS / Linux / Git Bash
git clone https://github.com/enochmakafui/react-app-conventions.git ~/.claude/skills/react-app-conventions
```

```powershell
# Windows PowerShell
git clone https://github.com/enochmakafui/react-app-conventions.git "$env:USERPROFILE\.claude\skills\react-app-conventions"
```

**For one project only** (shared with everyone who clones that project):

```bash
git clone https://github.com/enochmakafui/react-app-conventions.git .claude/skills/react-app-conventions
rm -rf .claude/skills/react-app-conventions/.git   # keep the files, not the nested repo
```

Then commit `.claude/skills/react-app-conventions/` in that project.

To update a personal install later: `git -C ~/.claude/skills/react-app-conventions pull`.

## Use

- **Automatically:** Claude reads the skill's description and loads it when you work on React code with this stack.
- **By name:** type `/react-app-conventions` in Claude Code to load it straight away.

If a project has its own `CLAUDE.md` or design document, those win over this skill.

## Highlights

- All network calls live in `src/services/apiX.ts`, one file per resource, with explicit return types and one error helper that shows the server's useful message.
- One TanStack Query hook per API call; long jobs keep their result inside the hook so leaving the page doesn't lose it.
- react-hook-form with `useWatch` (never `watch()`), and server validation errors shown under the right field.
- Every data screen has loading, data, empty and error states. No `window.alert` or `window.confirm`.
- Design tokens only, no raw hex; dark mode works because cards use `bg-surface`.
- Checked at 320px and 360px: `grid-cols-1` on every responsive grid, `min-w-0` on long items, `flex-wrap` on button rows.
- Only a 401-type answer signs a user out; payments count as paid only when the server says so.

## Contributing

Found a new bug pattern? Add a row to `references/lessons.md` (bug, cause, rule) and, if it changes how code should be written, a line in `SKILL.md`. Keep `SKILL.md` short: details and code go in `references/`.~~
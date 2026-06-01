# Family Task Manager

A mobile-first React app for managing daily tasks and weekly schedules
for a family of three: Dad, Lucas (13), and Olivia (5).

## How to run

```
npm start          # starts on port 3001 (see ~/.claude/launch.json)
```

## Tech stack

- Create React App (single-page, no backend)
- All styles are inline — no CSS files, no Tailwind, no component library
- Data persists in localStorage (keys: ftm-tasks-v1, ftm-schedule-v1)
- No routing library — screen state is managed with useState

## Architecture

Everything lives in `src/App.js`. The structure is:

- Seed data (`INIT_TASKS`, `INIT_SCHEDULE`) at the top
- `useLocalStorage()` custom hook
- Style constants (`inp`, `btnPrimary`, etc.) defined outside the component
- `App()` component holds all state and renders sub-screens as closures

## View modes

The app has three modes, switched via the top tab bar:

- **Dad** — full CRUD across all 3 tabs (Today, Schedule, Tasks)
- **Lucas** — kid-friendly view, his tasks + schedule only, tap to toggle
- **Olivia** — larger text, simpler layout, her tasks + schedule only

## Data model

```
Task:   { id, text, assignee ("dad"|"lucas"|"olivia"), done, dueTime }
Event:  { id, title, kid ("lucas"|"olivia"), day ("Mon"…"Fri"), time }
```

## Colour coding

- Lucas  → blue  (#3b82f6)
- Olivia → pink  (#ec4899)
- Dad    → green (#22c55e)

## Key decisions to preserve

- Keep it a single file (`App.js`). Don't split into components unless the
  file becomes unmanageable.
- No backend, no auth. localStorage is intentional.
- Modals are rendered inline in the main return (not as sub-components)
  to avoid React remount/state-reset issues on keystrokes.
- Schedule time strings are like `"4:30pm"` — `parseHour()` handles AM/PM
  correctly (the original prototype had a bug here that was fixed).

---
name: react-app-conventions
description: How to build and change React + TypeScript + Vite apps in the Best Teach style - a typed services layer, one TanStack Query hook per API call, react-hook-form forms, toasts, small readable components, design tokens, mobile-first layout and the bugs this project already paid for. Use when adding a page, feature, API call, form, hook or component to a React app with this stack (React 19, Vite, Tailwind v4, react-router, TanStack Query, react-hook-form, react-hot-toast), or when starting a new app that should follow the same conventions.
---

# React app conventions (from Best Teach)

These rules come from a real production app: a mobile-first campus tutoring app used on cheap Android phones on slow data. Follow them in any React app with the same stack. When the project has its own `CLAUDE.md` or design doc, those win over this skill.

Worked code for every pattern is in [references/examples.md](references/examples.md). The bugs behind the rules are in [references/lessons.md](references/lessons.md).

## Stack

React 19 + TypeScript + Vite, Tailwind v4 (`@tailwindcss/vite`), react-router-dom, TanStack Query, react-hook-form, react-hot-toast, Heroicons. Tests: `node:test` run with `tsx --test scripts/*.test.ts` for pure logic.

## Before you write code

1. Read the project's mistakes log (e.g. `docs/MISTAKES-LOG.md`) if it has one. Add an entry when you cause or find a bug: what happened, root cause, fix, prevention rule.
2. Check that a file name is free before creating it (Glob or `ls`). Never have two files in one folder whose names differ only in capitals (`Foo.tsx` and `foo.ts`): Windows treats them as one file.
3. Look for an existing shared component, style constant or helper before writing a new one.
4. Ask the owner before big or hard-to-undo choices. Commit per step, and **ask before `git push`** when pushing deploys.

## Folder layout

```
src/
  pages/              one file per route: export default function XPage()
  features/<feature>/ that feature's hooks and components (lowercase folder)
  ui/                 shared UI used by several pages (Modal, EmptyState, Spinner, formStyles.ts)
  services/           the API layer: one apiX.ts per resource, live calls only
  types/              shared types
  utils/              small pure helpers (formatMoney, validators)
  styles/theme.css    design tokens
```

Split UI into small single-purpose component files. Put static content (lists, labels, steps) in an `xData.ts` file and `.map()` over it.

## Services layer (`src/services/apiX.ts`)

- All network calls live here, never in components. One file per resource, async functions with an **explicit return type**.
- Use a shared `API_BASE_URL` and `authHeaders()` from `apiConfig.ts`. Signed-in calls go through an `authFetch` wrapper that refreshes the token once on a 401 and retries.
- On `!res.ok`, throw `await readApiError(res, '<Action> failed')`. That helper reads the backend's error body, picks the most useful message (a field issue's message beats a generic "The request is invalid.") and returns an `ApiFieldError` carrying per-field issues so forms can show them under each field.
- Unwrap the reply: `const data: { terms: CurrentTerms } = await res.json(); return data.terms;`
- No mocks in the app. A feature whose API doesn't exist yet is hidden behind a flag in `src/featureFlags.ts`, never run on fake data.
- Keep the access token in memory only, never localStorage. The refresh token is an HttpOnly cookie (`credentials: 'include'`) through a same-site `/api` proxy.

## Hooks (`src/features/<feature>/useX.ts`)

One hook per API call, named export.

- **Query:** `useQuery({ queryKey, queryFn })` and return renamed data: `return { user, isLoading, isError };`
- **Mutation:** `useMutation` and return `{ <action>: mutate, isLoading: isPending }`. Toast in `onSuccess` / `onError`. After an edit, invalidate related queries, or `setQueryData` when the reply is the new object.
- **Long jobs** (more than a few seconds, like AI generation): keep the result inside the hook's `useMutation` options. Callbacks passed to `mutate(args, { onSuccess })` are **dropped when the component unmounts**, so a user who leaves the page loses the result. Store what is needed to carry on, and time progress from the clock, not from when a component mounted.
- Send saves one at a time when order matters: two requests in flight can land out of order.

## Forms

- `useForm<XFormInputs>()`, `register('field', { required: '...', pattern: X_PATTERN })`, `<form noValidate>`.
- Patterns live in a validators file (`utils/validators.ts`). Cross-field rules use `validate` plus `getValues`.
- Read a value while typing with `useWatch({ control, name })`, **never `watch()`** (it breaks with the React compiler).
- Show each error with a `FieldError` component; error text is never smaller than `text-sm`.
- Server field errors: catch `ApiFieldError` in `onError` and `setError(field, { type: 'server', message })`. Don't swallow it unless every issue has a field on the form.
- Wrap inputs in `<fieldset disabled={isLoading}>` while saving. Send only changed fields on edit forms.

## Every screen that loads data has four states

Loading, data, empty (`ui/EmptyState` with icon, title, text and an optional action) and error. Never leave a blank area.

## Modals, never browser pop-ups

Never `window.alert` / `window.confirm`. Use `ui/Modal` (`isOpen`, `onClose`, `title`) for information and `ui/ConfirmModal` (`variant='danger' | 'primary'`, `isLoading`) to confirm. Close after success: `mutate(args, { onSuccess: () => setIsOpen(false) })` (fine here: the modal is a short action that lives with the component).

## Styling

- Use design tokens from `styles/theme.css` (`bg-canvas`, `bg-surface`, `text-ink`, `text-ink-70`, `bg-navy-700`, `rounded-panel`, `shadow-card`). **Never raw hex** or Tailwind greys/greens/ambers. Red only for errors, destructive buttons and problem statuses.
- Shared button and input classes live in `ui/formStyles.ts` (`INPUT_CLASS`, `LABEL_CLASS`, `PRIMARY_BUTTON_CLASS`, `SECONDARY_BUTTON_CLASS`, `DANGER_BUTTON_CLASS`, small variants for cards). Cancel / decline / report are outlined buttons, never plain text.
- Dark mode: cards and inputs are `bg-surface`, never `bg-white`, so tokens switch by themselves under `data-theme='dark'`.
- Cards never sit inside other cards: use a titled section on the page background for lists of cards.
- Motion is CSS only, inside `@media (prefers-reduced-motion: no-preference)`.

## Mobile first (check at 320px and 360px)

- Every `grid` with `sm:grid-cols-*` also gets `grid-cols-1`; list items with long text get `min-w-0`.
- A row of buttons that can outgrow a phone gets `flex-wrap`. Text written by users or admins gets `wrap-anywhere`.
- A card that can sit in a narrow side column sizes itself with container queries (`@container`, `@md:`), not screen breakpoints.
- After changing a page, check `document.documentElement.scrollWidth === window.innerWidth`.
- Keep pages light: load heavy libraries (PDF readers, payment scripts, CSV parsers) only when the feature is used. Don't embed heavy third-party iframes over and over on phones.

## Data from the API

- Never index a lookup table with an API value without a fallback: the backend can add an enum value any time. Unknown statuses get a plain label.
- Links typed by people go through a `safeWebLink` (https only) / `safeAppPath` (starts with `/`) helper before they are shown.
- Never `dangerouslySetInnerHTML`. Never put a secret in a `VITE_` variable: it ships to the browser.
- A new outside host needs an entry in the CSP headers (keep every copy in sync).
- Money is integer minor units (pesewas, cents), formatted only for display.

## Auth and payments

- Only 400/401/403 from the refresh endpoint signs a user out. Network errors, 429 and 5xx mean "try again": show an offline notice and keep the session.
- On logout, clear local auth **first**, then call the server, and fence in-flight refreshes so they can't sign the user back in.
- Never trust a payment popup's callback. Poll the server for the payment status and treat only its `success` as paid.

## Routing

- Every signed-in page is listed once in one routes array (e.g. `PROTECTED_PAGES` in `App.tsx`) behind a `ProtectedRoute`.
- Screens shared by a public and a dashboard route are content components; they get links from a hook (`useBrowsePaths`), never hard-coded paths.
- Keep UI state worth sharing or restoring in the URL (`?tab=`, `?paper=<id>`) so the phone's Back button works.

## Readability

Write code a novice can follow: plain functions, early returns, no dense one-liners or clever patterns. Comments say *why* in plain words. Single quotes (also in JSX), semicolons, 2-space indent.

## Before you say it's done

Run `npx tsc -b`, `npm run lint` and the tests. Look at changed screens in a browser at phone width when you can. Say plainly what was and wasn't checked.
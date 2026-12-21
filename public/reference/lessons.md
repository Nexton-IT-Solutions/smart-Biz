# Lessons behind the rules

Real bugs from Best Teach (`docs/MISTAKES-LOG.md`). Each is one line of cause and one rule.

| Bug | Cause | Rule |
|---|---|---|
| Forms broke with the React compiler | `watch()` from react-hook-form | Use `useWatch({ control, name })`. |
| Toasts said "The request is invalid." | Read the generic top error message | Go through `readApiError` / `pickErrorMessage`; field issues win. |
| Page crashed on a new API value | `TABLE[value].x` with no entry for the new value | Every lookup by an API value has a fallback. |
| A bad connection signed users out | Any refresh failure cleared the session | Only 400/401/403 means signed out; network, 429, 5xx mean "try again". |
| Logout bounced users back in | A refresh in flight saved the user after logout | Clear local auth first, fence in-flight refreshes. |
| A payment was treated as paid when it wasn't | Trusted the payment popup's callback | Poll the server; only its `success` counts. |
| A finished AI quiz was lost when the user left the page | Result handled in a callback on `mutate()`, dropped on unmount | Long jobs keep their result in the hook's `useMutation` options; save what's needed to resume. |
| Saves landed out of order | Two saves in flight at once | One save at a time when order matters. |
| Cards stayed invisible | Reveal hook's ref on an element rendered only after loading | Put observer refs on elements that exist on the first render. |
| Page three times wider than a phone | `sm:grid-cols-2` with no `grid-cols-1`; long titles | `grid-cols-1` on every responsive grid, `min-w-0` on items, check at 320/360px. |
| Money ran out of its box | Screen breakpoints on a card that sits in a narrow column | Use container queries for cards that move between layouts. |
| Phones froze | The same heavy Drive iframe embedded again and again | Open heavy third-party viewers in a new tab on phones. |
| "No default export" import error on Windows | `RequestPlanForm.tsx` and `requestPlanForm.ts` in one folder | No two files whose names differ only in capitals; restart Vite after renames. |
| A shared component was overwritten | Created a file without checking the name was free | Check the path first; "updated" instead of "created" is a stop sign. |
| Serverless functions crashed on deploy | Relative imports ended in `.ts` or no extension | Code a Node/Vercel function loads uses `.js` on relative imports. |
| Shared screens linked to the wrong place | Hard-coded `/tutors` inside a component used by two routes | Shared screens get paths from a hook. |
| A key was printed in the logs | Dumped `.env` while checking it | Never print secrets; check that a variable is set, not its value. |
| An import rewrote rows it should have left alone | Upsert overwrote existing records with the new label | An importer inserts only new records unless updating is the point. |
# Your two handwritten tests

They only count as "manual" if you write them yourself, so close the AI chat and the
`tests/ai-generated` folder first. Plan about half an hour for a first try.

1. Note the start time.
2. Start TREK and open the test runner: `npm run app:up`, then `npm run test:ui`.
   Pick the `chrome` project and open `tests/manual/todo.spec.ts`.
3. In the runner, use **Pick locator** and click elements in the page to see suggested locators.
4. Fill in the TODOs in `todo.spec.ts`. Remove `.fixme` from the test you are working on.
5. Use `tests/ui/packing.spec.ts` as your example. It does nearly the same thing on another list.
6. Run it: `npm run test:manual`. Then check that it is stable: `npm run test:manual -- --repeat-each=10`.
7. Write the finish time and your notes into `docs/ai-comparison.md`.

**Check that your test can fail.** Change the expected text to something wrong, run it, see it fail, and
change it back. A test that cannot fail proves nothing.

Stuck? Try `getByRole('button', { name: '...' })` first, then `getByPlaceholder('...')`, then `getByText('...')`.

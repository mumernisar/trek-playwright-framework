# Codegen: record, then refactor

- `raw-recording.ts` is the unedited output of the Playwright recorder: the "before" picture.
- `refactored.spec.ts` is the "after" picture: the same steps through a page object, with an assertion and cleanup.

The clicks of this recording were sent by a script, so that it can be repeated exactly. To record your own:

1. `npm run app:up` and `npm run test:smoke` once, so that you are signed in.
2. `npm run codegen`. Chrome opens with the Playwright recorder next to it. This overwrites `raw-recording.ts`.
3. Create a trip called "Skardu Weekend", then close the window.

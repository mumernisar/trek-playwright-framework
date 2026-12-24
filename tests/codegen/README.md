# Codegen: record, then refactor

1. `npm run app:up` and `npm run test:smoke` once, so that you are signed in.
2. `npm run codegen`. Chrome opens with the Playwright recorder next to it.
3. Create a trip called "Skardu Weekend", then close the window.
4. The recording is saved as `raw-recording.ts`. Leave it as it is: it is the "before" picture.
5. The "after" picture is `refactored.spec.ts`: the same steps through a page object, with assertions and cleanup.

# Contributing

Thank you for helping. Bug reports, fixes and accessibility improvements are welcome.

## Set up

You need Node 22 or later.

```sh
git clone https://github.com/tashfeenahmed/dialogues.git
cd dialogues
npm install
npm run dev
```

The example gallery shows every element. Changes in `src/` appear at once.

## Before you open a pull request

- Open an issue first for a large change, so we can agree on the direction.
- Keep one topic in each pull request.
- Run `npm run check`. It checks the format and the types, runs the tests and builds the example.
- Test with a keyboard, in both themes and with reduced motion on.
- Add a screenshot or a short video for a visual change.

## Code style

- Use the theme values from `useTokens`. Do not add fixed colors or spacing.
- Add new variants at the end of the list in `src/kit/catalog.ts`. The number of a variant is part of the public API.
- Keep the web and native versions of a file together: `slider-input.tsx` and `slider-input.web.tsx`.
- Do not add a runtime package without an issue.

## How releases work

These elements are also part of the full [Dialogues UI](https://dialogues.dev) kit. We add an accepted change to the full kit first, then publish it here with you as co-author.

By contributing, you agree that your work is available under the [MIT license](./LICENSE).

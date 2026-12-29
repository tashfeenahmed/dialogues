<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/elements-dark.png">
  <img alt="Dialogues UI elements: agent avatars, a like button, a wake slider, a progress ring, buttons, a text field and a switch" src="./.github/assets/elements-light.png">
</picture>

# Dialogues UI

32 free interface elements for AI apps.<br>
The same TypeScript source runs in React and React Native.

[Live previews](https://dialogues.dev/elements/) · [Docs](https://dialogues.dev/docs) · [Changelog](./CHANGELOG.md) · [Pro](https://dialogues.dev/pricing)

[![CI](https://github.com/tashfeenahmed/dialogues/actions/workflows/ci.yml/badge.svg)](https://github.com/tashfeenahmed/dialogues/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-18181b)](./LICENSE)
[![React and React Native](https://img.shields.io/badge/React_%2B_React_Native-TypeScript-345ce8)](#install)

</div>

## Why Dialogues UI

- **You own the code.** Copy the source into your project and change anything. There is no package to wait for.
- **One source for web and mobile.** The components use React Native primitives. React Native Web draws them in the browser.
- **Made for AI products.** Agent avatars, thinking dots, text shimmer and a wake slider come with the buttons and fields.
- **Ready for real use.** Light and dark themes, keyboard control, screen reader labels and reduced motion are built in.

## Install

Run this in your project. It copies the source to `src/dialogues-ui`.

```sh
npx degit tashfeenahmed/dialogues/src src/dialogues-ui
```

### React for the web

```sh
npm install react-native-web react-native-svg lucide-react
npm install --save-dev react-native lucide-react-native expo @types/react
```

The second line adds types only. Your web app does not ship these packages.

Then tell your bundler to use the web versions. This is the setup for Vite:

```ts
import { defineConfig } from 'vite'

export default defineConfig({
  define: { global: 'globalThis' },
  resolve: {
    alias: [
      { find: /^react-native$/, replacement: 'react-native-web' },
      { find: /^lucide-react-native$/, replacement: 'lucide-react' },
    ],
    extensions: ['.web.tsx', '.web.ts', '.tsx', '.ts', '.web.js', '.js', '.jsx', '.json', '.mjs'],
  },
})
```

### React Native with Expo

```sh
npx expo install react-native-svg expo-audio
npm install lucide-react-native
```

`expo-audio` plays the sounds of the like button and the wake slider.

## Use a component

```tsx
import { Button, TextShimmer } from './dialogues-ui/dialogues-ui'

export function Reply({ busy, send }: { busy: boolean; send: () => void }) {
  if (busy) return <TextShimmer settings={{ label: 'Reading your files', size: 18 }} />
  return <Button settings={{ label: 'Send', variant: 0 }} onAction={send} />
}
```

Every component takes the same main props:

| Prop       | What it does                                                                |
| ---------- | --------------------------------------------------------------------------- |
| `settings` | The label, variant, size and theme values. Every key is optional.           |
| `dark`     | Set it to `true` on a dark surface.                                         |
| `onAction` | Runs when someone uses the component. It gets the new value.                |
| `paused`   | Stops motion. Without it, the reduced motion setting of the device is used. |

To find the settings you like, open a component on [dialogues.dev](https://dialogues.dev/elements/), change it and copy the code.

## Change the theme

Pass theme values in `settings` for one component:

```tsx
<Button settings={{ accent: '#345CE8', shape: 'rounded', sizePreset: 'large' }} />
```

To change every component, edit `base` in [`kit/catalog.ts`](./src/kit/catalog.ts). It holds the accent color, shape, font, icon weight, text size and spacing. Text colors keep their contrast when you change the accent.

## Elements

The variant is a number that starts at 0, in the order below.

| Actions                                                             | Variants                                                    |
| ------------------------------------------------------------------- | ----------------------------------------------------------- |
| [`Button`](https://dialogues.dev/components/button/)                | Solid, Tinted, Outline, Ghost                               |
| [`IconButton`](https://dialogues.dev/components/icon-button/)       | Solid, Tinted, Outline, Ghost                               |
| [`ToggleButton`](https://dialogues.dev/components/toggle-button/)   | Soft, Solid, Outline, Icon                                  |
| [`LikeButton`](https://dialogues.dev/components/like-button/)       | Petals, Ripple, Confetti, Heartbeat                         |
| [`CopyButton`](https://dialogues.dev/components/copy-button/)       | Soft, Outline, Solid, Icon                                  |
| [`TextLink`](https://dialogues.dev/components/text-link/)           | Plain, Arrow, External, Soft                                |
| [`AnimatedIcons`](https://dialogues.dev/components/animated-icons/) | Copy, Add, Download, Upload, Send, Bookmark, Save, Continue |

| Input                                                         | Variants                           |
| ------------------------------------------------------------- | ---------------------------------- |
| [`TextField`](https://dialogues.dev/components/text-field/)   | Outline, Filled, Soft, Line        |
| [`TextArea`](https://dialogues.dev/components/text-area/)     | Outline, Filled, Soft, Line        |
| [`Checkbox`](https://dialogues.dev/components/checkbox/)      | Classic, Tinted, Outline, Soft     |
| [`Switch`](https://dialogues.dev/components/switch/)          | Classic, Compact, Outline, Labels  |
| [`Slider`](https://dialogues.dev/components/slider/)          | Volume, Level, Soft, Value         |
| [`WakeSlider`](https://dialogues.dev/components/wake-slider/) | Tide, Beads, Ruler                 |
| [`FieldLabel`](https://dialogues.dev/components/field-label/) | Required, Optional, Hint, Numbered |
| [`HelperText`](https://dialogues.dev/components/helper-text/) | Hint, Success, Warning, Error      |

| Progress and motion                                               | Variants                      |
| ----------------------------------------------------------------- | ----------------------------- |
| [`ThinkingDots`](https://dialogues.dev/components/thinking-dots/) | Bounce, Pulse, Relay, Grid    |
| [`TextShimmer`](https://dialogues.dev/components/text-shimmer/)   | Sweep, Wave, Pulse, Glint     |
| [`Spinner`](https://dialogues.dev/components/spinner/)            | Arc, Double, Dots, Trail      |
| [`ProgressRing`](https://dialogues.dev/components/progress-ring/) | Classic, Gauge, Steps, Orbit  |
| [`ProgressBar`](https://dialogues.dev/components/progress-bar/)   | Line, Segments, Thin, Striped |
| [`PulseRings`](https://dialogues.dev/components/pulse-rings/)     | Radar, Soft, Outline, Solid   |
| [`PageDots`](https://dialogues.dev/components/page-dots/)         | Stretch, Dots, Lines, Numbers |

| Display                                                                   | Variants                                              |
| ------------------------------------------------------------------------- | ----------------------------------------------------- |
| [`AgentAvatar`](https://dialogues.dev/components/agent-avatar/)           | Clover, Drop, Bloom, Pebble, Cloud, Star, Oval, Mochi |
| [`Avatar`](https://dialogues.dev/components/avatar/)                      | Portrait, Tinted, Outline, Minimal                    |
| [`Badge`](https://dialogues.dev/components/badge/)                        | Soft, Solid, Outline, Dot                             |
| [`StatusIndicator`](https://dialogues.dev/components/status-indicator/)   | Light, Solid, Outline, Dot                            |
| [`Sparkline`](https://dialogues.dev/components/sparkline/)                | Line, Area, Bars, Steps                               |
| [`ColorSwatch`](https://dialogues.dev/components/color-swatch/)           | Label, Tones, Stack, Checked                          |
| [`InlineCode`](https://dialogues.dev/components/inline-code/)             | Soft, Outline, Tint, Plain                            |
| [`TextHighlight`](https://dialogues.dev/components/text-highlight/)       | Wash, Underline, Inverse, Marker                      |
| [`KeyboardShortcut`](https://dialogues.dev/components/keyboard-shortcut/) | Outline, Bar, Soft, Contrast                          |
| [`Divider`](https://dialogues.dev/components/divider/)                    | Center, Start, Solid, Dotted                          |

## Run the example

The example gallery shows every element with its variants, in both themes.

```sh
git clone https://github.com/tashfeenahmed/dialogues.git
cd dialogues
npm install
npm run dev
```

## Project layout

```text
src/
  dialogues-ui.ts      The exports. Import from this file.
  expo-sounds.ts       Sounds on iOS and Android
  expo-sounds.web.ts   Sounds in a browser
  kit/                 The components, theme, images and sounds
example/               The gallery
test/                  Render tests for every variant
```

A file that ends in `.web.tsx` is the browser version of the file next to it.

## Free and Pro

This repository is complete on its own. [Dialogues UI Pro](https://dialogues.dev/pricing) is the full kit, for a one-time price.

|                                                                    | Free | Pro                  |
| ------------------------------------------------------------------ | ---- | -------------------- |
| Core elements                                                      | 32   | 32                   |
| Prompt composer, voice notes, command palette, data table and more |      | 78 more components   |
| Full screens, such as an agent inbox and a voice session           |      | 20                   |
| React and React Native                                             | Yes  | Yes                  |
| License                                                            | MIT  | Commercial, one-time |

Pro uses the same file names and the same props. When you upgrade, replace the folder and keep your imports.

## Contributing

Bug reports and pull requests are welcome. Read [CONTRIBUTING.md](./CONTRIBUTING.md) first.

## License

[MIT](./LICENSE). You can use these elements in personal, commercial and client projects.

The portraits in `src/kit/assets` show people who do not exist. Icons come from [Lucide](https://lucide.dev), under the ISC license.

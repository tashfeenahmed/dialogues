import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import * as dialogues from '../src/dialogues-ui'
import { catalog, type Entry, type Settings } from '../src/kit'

type Component = React.ComponentType<dialogues.ComponentProps>
const components = dialogues as unknown as Record<string, Component>
const accents = ['#18181B', '#345CE8', '#916BFF', '#FF8154', '#34C995']

// The first look at a few components reads better in a card with another size or variant.
const looks: Partial<Record<Entry['id'], Partial<Settings>>> = {
  'agent-avatar': { size: 88 },
  pulse: { size: 96 },
  ring: { size: 92 },
  shimmer: { label: 'Reading the project brief', size: 20 },
}

function Example({ entry, dark, accent }: { entry: Entry; dark: boolean; accent: string }) {
  const [variant, setVariant] = useState(0)
  const Component = components[entry.componentName]
  return (
    <article>
      <div className="stage">
        <Component dark={dark} fullWidth settings={{ ...looks[entry.id], variant, accent }} />
      </div>
      <footer>
        <h2>{entry.name}</h2>
        <label>
          <span className="hidden">{entry.name} variant</span>
          <select value={variant} onChange={(event) => setVariant(Number(event.target.value))}>
            {entry.variants.map((name, index) => (
              <option key={name} value={index}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </footer>
    </article>
  )
}

function App() {
  const [dark, setDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches)
  const [accent, setAccent] = useState(accents[0])
  return (
    <div className={dark ? 'page dark' : 'page'}>
      <header>
        <div>
          <h1>Dialogues UI</h1>
          <p>{catalog.length} free elements for React and React Native</p>
        </div>
        <div className="tools">
          <div role="group" aria-label="Accent color">
            {accents.map((color) => (
              <button
                key={color}
                type="button"
                className="swatch"
                aria-label={color}
                aria-pressed={color === accent}
                style={{ backgroundColor: color }}
                onClick={() => setAccent(color)}
              />
            ))}
          </div>
          <button type="button" className="theme" onClick={() => setDark(!dark)}>
            {dark ? 'Light' : 'Dark'}
          </button>
        </div>
      </header>
      <main>
        {catalog.map((entry) => (
          <Example key={entry.id} entry={entry} dark={dark} accent={accent} />
        ))}
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<App />)

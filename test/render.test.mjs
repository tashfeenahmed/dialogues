import assert from 'node:assert/strict'
import test from 'node:test'
import { pathToFileURL } from 'node:url'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { build } from 'vite'

// Build the kit for Node once, the same way a web app bundles it.
await build({
  root: '.',
  logLevel: 'error',
  build: {
    ssr: 'src/kit/index.ts',
    outDir: '.render',
    rolldownOptions: { output: { entryFileNames: 'kit.mjs' } },
  },
  ssr: { noExternal: true, external: ['react', 'react-dom', 'react/jsx-runtime'] },
})
const { DialoguesComponent, catalog } = await import(pathToFileURL('.render/kit.mjs'))
const render = (props) => renderToStaticMarkup(createElement(DialoguesComponent, { paused: true, ...props }))

for (const { id, name, variants } of catalog)
  test(`${name} renders each variant in both themes`, () => {
    const looks = new Set()
    for (const [variant] of variants.entries()) {
      const light = render({ id, settings: { variant } })
      const dark = render({ id, dark: true, settings: { variant } })
      assert.ok(light.length > 50)
      // An agent keeps its own paint in both themes.
      if (id !== 'agent-avatar') assert.notEqual(light, dark)
      looks.add(light)
    }
    assert.equal(looks.size, variants.length, 'each variant looks different')
  })

test('the label is the visible or accessible name', () => {
  for (const id of ['button', 'icon-button', 'badge', 'text', 'check', 'switch', 'slider', 'link', 'copy'])
    assert.match(render({ id, settings: { label: 'Send report' } }), /Send report/, id)
})

test('settings change the theme of one component', () => {
  const plain = render({ id: 'button' })
  assert.notEqual(render({ id: 'button', settings: { accent: '#345CE8' } }), plain)
  assert.notEqual(render({ id: 'button', settings: { shape: 'square' } }), plain)
  assert.notEqual(render({ id: 'button', settings: { sizePreset: 'large' } }), plain)
})

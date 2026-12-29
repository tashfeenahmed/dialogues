// Identical ink on the web, native Text runs and pre-rendered examples.
export const syntaxInk = {
  light: {
    keyword: '#89308A',
    type: '#6240AC',
    call: '#124EB0',
    property: '#095578',
    string: '#086245',
    literal: '#934209',
    comment: '#565E6D',
    punctuation: '#50596B',
  },
  dark: {
    keyword: '#F3A5D1',
    type: '#C8B2FF',
    call: '#93C6FF',
    property: '#89D4DF',
    string: '#A2DEAA',
    literal: '#FFBF88',
    comment: '#A6B1C1',
    punctuation: '#AAB1C0',
  },
}
export type Language = 'ts' | 'tsx' | 'shell' | 'tree'
type Ink = keyof typeof syntaxInk.light
type Run = { text: string; tone?: Ink }
const keywords = new Set(
  'as async await break case catch class const continue default else export extends finally for from function if import in interface let new of return switch throw try type typeof var while yield satisfies'.split(
    ' ',
  ),
)
const types = new Set(['any', 'boolean', 'never', 'number', 'object', 'string', 'unknown', 'void'])
const literals = new Set(['false', 'true', 'null', 'undefined', 'NaN'])

// Match the kit's TypeScript, JSX and command examples without interpreting
// markup. Unrecognized text and whitespace always pass through unchanged.
const lexeme =
  /\/\/.*|\/\*.*?(?:\*\/|$)|"(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?|`(?:\\.|[^`\\])*`?|\/\^[^/]*\/[a-z]*|[a-zA-Z_$][\w$]*|0x[\da-fA-F]+|\d+(?:\.\d+)?|=>|[<>/{}()[\].,:;=?+!*|-]+/g

export function highlight(line: string, language: Language = 'tsx'): Run[] {
  if (language === 'tree') return [{ text: line, tone: line.endsWith('/') ? 'call' : undefined }]
  const runs: Run[] = []
  let offset = 0
  for (const match of line.matchAll(lexeme)) {
    const start = match.index
    if (start > offset) runs.push({ text: line.slice(offset, start) })
    const word = match[0]
    offset = start + word.length
    let tone: Ink | undefined
    if (word.startsWith('//') || word.startsWith('/*')) tone = 'comment'
    else if (/^['"`]|^\/\^/.test(word)) tone = 'string'
    else if (language === 'shell') {
      if (!runs.length) tone = 'call'
      else if (line[start - 1] === '-') tone = 'property'
    } else if (keywords.has(word)) tone = 'keyword'
    else if (types.has(word)) tone = 'type'
    else if (literals.has(word) || /^\d/.test(word)) tone = 'literal'
    else if (/^[^a-zA-Z_$]/.test(word)) tone = 'punctuation'
    else if (line[offset] === '(') tone = 'call'
    else if (/^[A-Z]/.test(word) || (language === 'tsx' && line[start - 1] === '<')) tone = 'type'
    else if (line[offset] === ':' || (line[offset] === '=' && line[offset + 1] !== '=')) tone = 'property'
    runs.push({ text: word, tone })
  }
  if (offset < line.length) runs.push({ text: line.slice(offset) })
  return runs
}

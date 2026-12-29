import { memo } from 'react'
import { Text } from 'react-native'
import { highlight, syntaxInk, type Language } from './syntax'

export const SyntaxText = memo(function SyntaxText({
  code,
  dark,
  language,
}: {
  code: string
  dark: boolean
  language?: Language
}) {
  const ink = syntaxInk[dark ? 'dark' : 'light']
  return (
    <>
      {highlight(code, language).map(({ text, tone }, index) =>
        tone ? (
          <Text key={index} style={{ color: ink[tone] }}>
            {text}
          </Text>
        ) : (
          text
        ),
      )}
    </>
  )
})

import type { ComponentRef } from 'react'
import type { TextInput, View } from 'react-native'

// The mounted views. Newer React Native types no longer let a component name stand for its view.
export type ViewRef = ComponentRef<typeof View>
export type InputRef = ComponentRef<typeof TextInput>

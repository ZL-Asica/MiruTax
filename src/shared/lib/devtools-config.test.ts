import { describe, expect, it } from 'vitest'

import {
  appDevtoolsConfig,
  isUnsafeTypingHotkey,
  normalizeStoredDevtoolsSettings,
  shouldRenderDevtools,
} from './devtools-config'

function createStorageMock(seed?: Record<string, string>) {
  const storage = new Map(Object.entries(seed ?? {}))

  return {
    getItem(key: string) {
      return storage.get(key) ?? null
    },
    setItem(key: string, value: string) {
      storage.set(key, value)
    },
  }
}

describe('devtools config', () => {
  it('uses a non-typing hotkey for the app devtools trigger', () => {
    expect(appDevtoolsConfig.openHotkey).toEqual(['Control', '~'])
  })

  it('detects persisted hotkeys that would block uppercase typing', () => {
    expect(isUnsafeTypingHotkey(['Shift', 'A'])).toBe(true)
    expect(isUnsafeTypingHotkey(['A', 'Shift'])).toBe(true)
    expect(isUnsafeTypingHotkey(['Control', 'A'])).toBe(false)
    expect(isUnsafeTypingHotkey(['Shift', 'Alt', 'A'])).toBe(false)
    expect(isUnsafeTypingHotkey(['Shift', 'Enter'])).toBe(false)
  })

  it('repairs persisted devtools settings that use a typing hotkey', () => {
    const storage = createStorageMock({
      tanstack_devtools_settings: JSON.stringify({
        openHotkey: ['Shift', 'A'],
        position: 'top-right',
      }),
    })

    expect(normalizeStoredDevtoolsSettings(storage)).toBe(true)
    expect(JSON.parse(storage.getItem('tanstack_devtools_settings') ?? '{}')).toEqual({
      openHotkey: ['Control', '~'],
      position: 'top-right',
    })
  })

  it('leaves unrelated persisted settings unchanged', () => {
    const storage = createStorageMock({
      tanstack_devtools_settings: JSON.stringify({
        openHotkey: ['Control', '~'],
      }),
    })

    expect(normalizeStoredDevtoolsSettings(storage)).toBe(false)
    expect(storage.getItem('tanstack_devtools_settings')).toBe(
      JSON.stringify({
        openHotkey: ['Control', '~'],
      }),
    )
  })

  it('renders devtools only in development', () => {
    expect(shouldRenderDevtools(true)).toBe(true)
    expect(shouldRenderDevtools(false)).toBe(false)
  })
})

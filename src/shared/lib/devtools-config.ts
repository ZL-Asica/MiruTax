import type { TanStackDevtoolsReactInit } from '@tanstack/react-devtools'

type AppDevtoolsConfig = NonNullable<TanStackDevtoolsReactInit['config']>
type StorageLike = Pick<Storage, 'getItem' | 'setItem'>
type PersistedDevtoolsSettings = {
  openHotkey?: unknown
} & Record<string, unknown>

const DEVTOOLS_SETTINGS_STORAGE_KEY = 'tanstack_devtools_settings'
const APP_DEVTOOLS_HOTKEY: NonNullable<AppDevtoolsConfig['openHotkey']> = [
  'Control',
  '~',
]
const SAFE_MODIFIER_KEYS = new Set(['Alt', 'Control', 'Meta', 'CtrlOrMeta'])
const TYPABLE_LETTER_PATTERN = /^[a-z]$/i

export const appDevtoolsConfig: AppDevtoolsConfig = {
  position: 'bottom-right',
  openHotkey: APP_DEVTOOLS_HOTKEY,
}

export function isUnsafeTypingHotkey(openHotkey: unknown) {
  if (!Array.isArray(openHotkey)) {
    return false
  }

  const keys = openHotkey.filter(
    (key): key is string => typeof key === 'string' && key.length > 0,
  )

  if (keys.length !== openHotkey.length || !keys.includes('Shift')) {
    return false
  }

  if (keys.some(key => SAFE_MODIFIER_KEYS.has(key))) {
    return false
  }

  const nonShiftKeys = keys.filter(key => key !== 'Shift')
  return nonShiftKeys.length === 1 && TYPABLE_LETTER_PATTERN.test(nonShiftKeys[0])
}

export function normalizeStoredDevtoolsSettings(storage: StorageLike) {
  const settingsJson = storage.getItem(DEVTOOLS_SETTINGS_STORAGE_KEY)

  if (settingsJson == null || settingsJson.length === 0) {
    return false
  }

  try {
    const settings = JSON.parse(settingsJson) as PersistedDevtoolsSettings

    if (!isUnsafeTypingHotkey(settings.openHotkey)) {
      return false
    }

    storage.setItem(
      DEVTOOLS_SETTINGS_STORAGE_KEY,
      JSON.stringify({
        ...settings,
        openHotkey: APP_DEVTOOLS_HOTKEY,
      }),
    )

    return true
  }
  catch {
    return false
  }
}

export function shouldRenderDevtools(isDev: boolean) {
  return isDev
}

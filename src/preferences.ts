import { numericValue, validateMoney } from './ui/money'

const settingsSelector = 'input[type="number"][name], input[data-money][name], select[name]'
type PreferenceValues = Record<string, unknown>

const storageKey = (scope: string) => 'probability-lab.preferences.v1.' + scope

export function readPreferences(scope: string): PreferenceValues {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey(scope)) ?? '{}')
    if (stored && typeof stored === 'object' && !Array.isArray(stored)) return stored as PreferenceValues
  } catch { /* Missing browser storage or an unreadable previous value. */ }
  return {}
}

export function savePreferences(scope: string, changes: Record<string, string | undefined>) {
  try {
    localStorage.setItem(storageKey(scope), JSON.stringify({ ...readPreferences(scope), ...changes }))
  } catch { /* Controls still work when the browser blocks storage. */ }
}

export function bindGameSettings(container: HTMLElement, gameId: string) {
  const scope = 'game.' + gameId
  const saved = readPreferences(scope)
  const events = new AbortController()
  const fields = container.querySelectorAll<HTMLInputElement | HTMLSelectElement>(settingsSelector)
  for (const field of fields) {
    const valid = () => field instanceof HTMLSelectElement
      ? field.selectedIndex >= 0
      : field.hasAttribute('data-money') ? validateMoney(field) : Number.isFinite(field.valueAsNumber) && field.validity.valid
    const value = saved[field.name]
    if (typeof value === 'string') {
      const initial = field.value
      field.value = value
      if (!valid()) field.value = initial
    }
    const event = field instanceof HTMLSelectElement ? 'change' : 'input'
    field.addEventListener(event, () => {
      if (valid()) {
        const value = field.hasAttribute('data-money') ? String(numericValue(field)) : field.value
        savePreferences(scope, { [field.name]: value })
      }
    }, { signal: events.signal })
  }
  return () => events.abort()
}


// Restore the defaults rendered by the game, and let later config edits take effect on reload.
export function restoreGameDefaults(container: HTMLElement, gameId: string, names?: readonly string[]) {
  const scope = 'game.' + gameId
  const saved = readPreferences(scope)
  const fields = container.querySelectorAll<HTMLInputElement | HTMLSelectElement>(settingsSelector)
  for (const field of fields) {
    if (names && !names.includes(field.name)) continue
    if (field instanceof HTMLSelectElement) {
      const index = Array.from(field.options).findIndex(option => option.defaultSelected)
      field.selectedIndex = index < 0 ? 0 : index
    } else {
      field.value = field.defaultValue
    }
    delete saved[field.name]
  }
  try {
    if (names && Object.keys(saved).length) localStorage.setItem(storageKey(scope), JSON.stringify(saved))
    else localStorage.removeItem(storageKey(scope))
  } catch { /* The form still resets when storage is unavailable. */ }
}

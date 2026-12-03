import type { Currency } from './types'

export interface SessionDefaults {
  currency: Currency
  players: number
  playerBalance: number
  systemBalance: number
  seed: number
  batch: number
}

export const sessionDefaults: SessionDefaults = {
  currency: 'flower',
  players: 1,
  playerBalance: 10_000_000,
  systemBalance: 100_000_000,
  seed: 2026,
  batch: 1000,
}

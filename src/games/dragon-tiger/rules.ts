// winIndex matches getWinIndex() in chatbar_game/tools/dragon_tiger_game.js.
export const outcomes = [1, 2, 3] as const
export type Outcome = (typeof outcomes)[number]
export const names: Record<Outcome, string> = { 1: '龙', 2: '和', 3: '虎' }
export const multiplier: Record<Outcome, number> = { 1: 2, 2: 45, 3: 2 }

const rankCount = 13
export const redrawChance = 0.9
const initialTie = 1 / rankCount
export function probabilities(redraw: number): Record<Outcome, number> {
  const tie = initialTie * (1 - redraw + redraw * initialTie)
  const side = (1 - tie) / 2
  return { 1: side, 2: tie, 3: side }
}
export const probability = probabilities(redrawChance)

export interface Bet {
  outcome: Outcome
  stake: number
}

export function playRound(bet: Bet, random: () => number, redraw = redrawChance) {
  const initialDragon = 1 + Math.floor(random() * rankCount)
  const initialTiger = 1 + Math.floor(random() * rankCount)
  const redrawn = initialDragon === initialTiger && random() < redraw
  const dragon = redrawn ? 1 + Math.floor(random() * rankCount) : initialDragon
  const tiger = redrawn ? 1 + Math.floor(random() * rankCount) : initialTiger
  const dragonSuit = 1 + Math.floor(random() * 2)
  const tigerSuit = 1 + Math.floor(random() * 2)
  const winner: Outcome = dragon > tiger ? 1 : dragon < tiger ? 3 : 2
  const payout = winner === bet.outcome ? Math.round(bet.stake * multiplier[winner]) : 0
  return { initialDragon, initialTiger, redrawn, dragon, tiger, dragonSuit, tigerSuit, winner, payout }
}

// Mulberry32, also used by the fishing simulator. Each run starts from the supplied uint32.
export function seededRandom(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = Math.imul(state ^ (state >>> 15), state | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

export interface BatchRequest extends Bet {
  redrawChance?: number
  rounds: number
  seed: number
}

export interface BatchStats {
  completed: number
  counts: Record<Outcome, number>
  redrawn: number
  totalPayout: number
}

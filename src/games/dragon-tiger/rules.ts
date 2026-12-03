import { multiplier, rankCount, redrawChance, type Outcome } from './config'
export { multiplier, names, outcomes, redrawChance, type Outcome } from './config'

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

export { seededRandom } from '../random'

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

import { maxStake } from './config'
import { multiplier, outcomes, probabilities, redrawChance, type Outcome } from './rules'

export type Stakes = Record<Outcome, number>
export { maxStake } from './config'

// With fixed stakes per round, this is the payout across all three betting areas.
export function fieldPayout(stakes: Stakes, hits: Record<Outcome, number>) {
  return outcomes.reduce((sum, id) => sum + hits[id] * stakes[id] * multiplier[id], 0)
}

export function calibrate(stakes: Stakes, target: number | null) {
  const total = stakes[1] + stakes[2] + stakes[3]
  if (outcomes.some(id => !Number.isSafeInteger(stakes[id]) || stakes[id] < 0 || stakes[id] > maxStake) || total === 0) {
    return { ok: false as const, reason: 'stakes' as const }
  }
  if (target !== null && (!Number.isFinite(target) || target < 0)) {
    return { ok: false as const, reason: 'target' as const }
  }

  // Field RTP is linear in the redraw probability. Its endpoints give the reachable interval.
  const atZero = fieldPayout(stakes, probabilities(0)) / total
  const atOne = fieldPayout(stakes, probabilities(1)) / total
  const min = Math.min(atZero, atOne)
  const max = Math.max(atZero, atOne)
  const tolerance = 1e-12
  if (target !== null && (target < min - tolerance || target > max + tolerance)) {
    return { ok: false as const, reason: 'range' as const, min, max }
  }
  let redraw = redrawChance
  if (target !== null && max - min > tolerance) {
    redraw = Math.max(0, Math.min(1, (target - atZero) / (atOne - atZero)))
  }
  const distribution = probabilities(redraw)
  const expected = fieldPayout(stakes, distribution) / total
  return { ok: true as const, stakes, total, redraw, distribution, expected, min, max }
}

export type Scenario = Extract<ReturnType<typeof calibrate>, { ok: true }>

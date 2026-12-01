import { multiplier, type BatchRequest, type Outcome } from './rules'
import type { Scenario } from './calibration'

// Both accounts use the same room draw. The observed player is a separate sample
// of the selected single bet and does not increase the configured field exposure.
export class BalanceHistory {
  readonly player: Float64Array
  readonly system: Float64Array
  completed = 0
  played = 0
  maxDrawdown = 0
  longestWin = 0
  longestLoss = 0
  private peak: number
  private streak = 0

  constructor(readonly bet: BatchRequest, readonly field: Scenario, playerStart: number, systemStart: number) {
    this.player = new Float64Array(bet.rounds + 1)
    this.system = new Float64Array(bet.rounds + 1)
    this.player[0] = this.peak = playerStart
    this.system[0] = systemStart
  }

  append(winners: Uint8Array) {
    for (const result of winners) {
      const winner = result as Outcome
      const i = ++this.completed
      this.system[i] = this.system[i - 1] + this.field.total - this.field.stakes[winner] * multiplier[winner]
      let balance = this.player[i - 1]
      if (balance >= this.bet.stake) {
        this.played++
        const win = this.bet.outcome === winner
        const payout = win ? Math.round(this.bet.stake * multiplier[winner]) : 0
        balance += payout - this.bet.stake
        this.peak = Math.max(this.peak, balance)
        this.maxDrawdown = Math.max(this.maxDrawdown, this.peak - balance)
        this.streak = win ? Math.max(0, this.streak) + 1 : Math.min(0, this.streak) - 1
        this.longestWin = Math.max(this.longestWin, this.streak)
        this.longestLoss = Math.max(this.longestLoss, -this.streak)
      }
      this.player[i] = balance
    }
  }

  fieldRtp(round: number) {
    if (round === 0) return NaN
    const staked = round * this.field.total
    return (staked + this.system[0] - this.system[round]) / staked
  }
}

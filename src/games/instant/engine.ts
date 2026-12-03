import { seededRandom } from '../random'
import type { Controls, Currency, InstantRules, Player, Random, Settlement, Wallet } from './types'

export interface Start {
  currency: Currency
  seed: number
  players: number
  balance: number
  system: number
  poolStart: number
  poolBase: number
  jackpotStart: number
}

export const maxSettlements = 100000
export class Session {
  wallet: Wallet
  players: Player[]
  systemHistory: number[]
  bet = 0
  paid = 0
  fees = 0
  free = 0
  withPayout = 0
  recent: (Settlement & { round: number; player: number; balance: number; system: number })[] = []
  private next = 0
  private random: Random

  constructor(readonly rules: InstantRules, readonly start: Start) {
    this.wallet = { ...start, pools: new Map() }
    this.systemHistory = [start.system]
    this.random = seededRandom(start.seed)
    this.players = Array.from({ length: start.players }, () => ({
      balance: start.balance, history: [start.balance], bet: 0, paid: 0, gears: new Map()
    }))
  }

  get rounds() { return this.systemHistory.length - 1 }

  step(c: Controls): string | undefined {
    if (this.rounds >= maxSettlements) return '本次已记录 100,000 次结算，可重新开始'
    const error = this.rules.validate?.(this.wallet, c)
    if (error) return error
    const costToPlay = this.rules.wager?.(c) ?? c.stake
    for (let i = 0; i < this.players.length; i++) {
      const index = (this.next + i) % this.players.length
      const player = this.players[index]
      if (!player.free && player.balance < costToPlay) continue
      const result = this.rules.settle(this.wallet, player, c, this.random)
      if (typeof result === 'string') return result
      this.next = (index + 1) % this.players.length
      const { cost, payout, fee } = result
      player.bet += cost
      player.paid += payout
      player.balance += payout - cost
      player.history.push(player.balance)
      this.bet += cost
      this.paid += payout
      this.fees += fee
      if (payout > 0) this.withPayout++
      if (result.free) this.free++
      this.wallet.system += cost - payout - fee
      this.systemHistory.push(this.wallet.system)
      this.recent.unshift({ ...result, round: this.rounds, player: index + 1, balance: player.balance, system: this.wallet.system })
      if (this.recent.length > 12) this.recent.pop()
      return
    }
    return '所有玩家余额均不足以支付当前投注'
  }
}

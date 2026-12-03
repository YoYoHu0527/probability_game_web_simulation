import { nextBalanceMean } from '../../ui/balanceStats'
import { seededRandom } from '../random'
import type { Controls, Currency, InstantRules, Player, Random, RecordedBet, Settlement, Wallet } from './types'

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

export function wagerShortfall(player: Player, stake: number) {
  return player.free ? 0 : Math.max(0, stake - player.balance)
}

export const maxPlayers = 1000
export const maxBatchPerPlayer = 1_000_000
export class Session<S extends Settlement = Settlement> {
  wallet: Wallet
  players: Player<S>[]
  systemHistory: number[]
  bet = 0
  paid = 0
  targetPayout = 0
  fees = 0
  free = 0
  withPayout = 0
  readonly settlements: RecordedBet<S>[] = []
  private next = 0
  private random: Random

  constructor(readonly rules: InstantRules<S>, readonly start: Start) {
    this.wallet = { ...start, pools: new Map() }
    this.systemHistory = [start.system]
    this.random = seededRandom(start.seed)
    this.players = Array.from({ length: start.players }, () => ({
      balance: start.balance, history: [start.balance], settlements: [], average: [start.balance], peak: start.balance,
      minimum: start.balance, maxDrawdown: 0, betsPlaced: 0, payoutsReceived: 0, bet: 0, paid: 0, gears: new Map()
    }))
  }

  get rounds() { return this.systemHistory.length - 1 }

  wager(controls: Controls) { return this.rules.wager?.(controls) ?? controls.stake }

  step(c: Controls, playerTargets?: readonly number[], turns?: { remaining: number }): string | undefined {
    const roomLimit = maxBatchPerPlayer * this.players.length
    if (this.rounds >= roomLimit) return '本场已记录 ' + roomLimit.toLocaleString('zh-CN') + ' 次结算，可重新开始'
    const error = this.rules.validate?.(this.wallet, c)
    if (error) return error
    const costToPlay = this.wager(c)
    for (let i = 0; i < this.players.length; i++) {
      const index = (this.next + i) % this.players.length
      // Each seat consumes its own scheduled turn, including a player who must skip.
      if (turns) {
        if (turns.remaining === 0) {
          this.next = index
          return
        }
        turns.remaining--
      }
      const player = this.players[index]
      if (playerTargets && player.settlements.length >= playerTargets[index]) continue
      if (wagerShortfall(player, costToPlay) > 0) continue
      const result = this.rules.settle(this.wallet, player, c, this.random)
      if (typeof result === 'string') return result
      this.next = (index + 1) % this.players.length
      const { cost, payout, fee } = result
      player.bet += cost
      player.paid += payout
      player.balance += payout - cost
      player.history.push(player.balance)
      const round = player.history.length - 1
      player.average.push(nextBalanceMean(player.history, round, player.average[round - 1]))
      player.peak = Math.max(player.peak, player.balance)
      player.minimum = Math.min(player.minimum, player.balance)
      player.maxDrawdown = Math.max(player.maxDrawdown, player.peak - player.balance)
      if (cost > 0) player.betsPlaced++
      if (payout > 0) player.payoutsReceived++
      if (result.targetPayout !== undefined) {
        this.targetPayout += result.targetPayout
        const target = player.targetBalance ??= [this.start.balance]
        target.push(target[round - 1] + result.targetPayout - cost)
      }
      this.bet += cost
      this.paid += payout
      this.fees += fee
      if (payout > 0) this.withPayout++
      if (result.free) this.free++
      this.wallet.system += cost - payout - fee
      this.systemHistory.push(this.wallet.system)
      const record = { ...result, round: this.rounds, player: index + 1, balance: player.balance, system: this.wallet.system }
      player.settlements.push(record)
      this.settlements.push(record)
      return
    }
    return playerTargets ? '未达本批目标的玩家余额不足以支付当前投注' : '所有玩家余额均不足以支付当前投注'
  }
}

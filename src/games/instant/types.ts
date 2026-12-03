import { money } from '../../ui/money'

export type Currency = 'flower' | 'gold'
export type Random = () => number

export interface Controls {
  stake: number
  target: number
  rate: number
  lines: number
  tuning: Record<string, number>
}

export interface FreeSpins {
  left: number
  pending: number
  wins: number
  stake: number
  lines: number
}

export interface FishGear {
  rounds: number
  profit: number
  misses: number[]
}

export interface Player<S extends Settlement = Settlement> {
  balance: number
  history: number[]
  settlements: RecordedBet<S>[]
  average: number[]
  targetBalance?: number[]
  peak: number
  minimum: number
  maxDrawdown: number
  betsPlaced: number
  payoutsReceived: number
  bet: number
  paid: number
  free?: FreeSpins
  gears: Map<number, FishGear>
}

export interface Pool {
  balance: number
  baseline: number
  rounds: number
  bet: number
  paid: number
  history: number[]
}

export interface Wallet {
  currency: Currency
  system: number
  pools: Map<number, Pool>
  poolStart: number
  poolBase: number
  jackpotStart: number
}

export interface Settlement {
  cost: number
  targetPayout?: number
  payout: number
  fee: number
  event: string
  free?: boolean
}

export function getPool(wallet: Wallet, stake: number, fishing: boolean) {
  let pool = wallet.pools.get(stake)
  if (!pool) {
    const balance = fishing ? stake * wallet.poolStart : wallet.jackpotStart
    pool = { balance, baseline: stake * wallet.poolBase, rounds: 0, bet: 0, paid: 0, history: [balance] }
    wallet.pools.set(stake, pool)
  }
  return pool
}

export type RecordedBet<S extends Settlement> = S & {
  round: number
  player: number
  balance: number
  system: number
}

export interface InstantRules<S extends Settlement = Settlement> {
  wager?: (controls: Controls) => number
  validate?: (wallet: Wallet, controls: Controls) => string | undefined
  settle: (wallet: Wallet, player: Player, controls: Controls, random: Random) => S | string
}

export const minimumBalanceMessage = (amount: number) => '系统余额达到停玩门槛 ' + money(amount)

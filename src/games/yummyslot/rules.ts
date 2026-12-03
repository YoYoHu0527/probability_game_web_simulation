import { money } from '../../ui/money'
import { getPool, type InstantRules } from '../instant/types'
import { drawBoard, linePayout } from '../instant/reels'
import { defaults, yummy } from './config'

export function score(board: string[][], lines: number) {
  let rate = 0, wins = 0, free = 0, bonus = false, jackpot = false
  for (const line of yummy.lines.slice(0, lines)) {
    const symbols = line.map((row, col) => board[col][row])
    const scatters = symbols.filter(s => s === 'S').length
    if (scatters >= 3) free += yummy.pay.S[scatters]
    if (symbols.filter(s => s === 'B').length >= 3) bonus = true
    if (symbols.every(s => s === 'J')) jackpot = true
    if (['J', 'B', 'S'].includes(symbols[0])) continue
    const pay = linePayout(yummy, symbols)
    if (pay) { rate += pay; wins++ }
  }
  return { rate, wins, free, bonus, jackpot }
}

export const rules: InstantRules = {
  wager: c => c.stake * c.lines,
  settle(wallet, player, controls, random) {
    const previous = player.free
    const stake = previous?.stake ?? controls.stake
    const lines = previous?.lines ?? controls.lines
    const cost = previous ? 0 : stake * lines
    const threshold = lines === 9 ? controls.tuning.redraw9 : lines === 8 ? controls.tuning.redraw8 : defaults.redrawOther
    let result = score(drawBoard(yummy, 3, random), lines)
    if (result.rate > threshold) result = score(drawBoard(yummy, 3, random), lines)

    const pool = getPool(wallet, stake, false)
    const depositCents = Math.round(cost / defaults.depositDivisor[wallet.currency] * 100)
    pool.balance = Math.round(pool.balance * 100 + depositCents) / 100
    const jackpotReward = result.jackpot ? Math.max(0, pool.balance * defaults.jackpotShare | 0) : 0
    pool.balance = Math.round((pool.balance - jackpotReward) * 100) / 100
    pool.history.push(pool.balance)
    const reward = result.rate * stake * (result.bonus ? defaults.bonusMultiplier : 1) + jackpotReward
    const pending = previous ? previous.pending + reward : 0
    const left = (previous ? previous.left - 1 : 0) + result.free
    const payout = previous ? (left ? 0 : pending) : reward
    player.free = left ? { left, wins: 0, pending, stake, lines } : undefined

    const details = [previous ? '免费转' : '普通转', result.wins + ' 条中奖线']
    if (result.bonus) details.push('Bonus ×' + defaults.bonusMultiplier)
    if (jackpotReward) details.push('奖池奖励 ' + money(jackpotReward))
    if (result.free) details.push('获赠 ' + result.free + ' 转')
    if (previous) details.push(left ? '待发 ' + money(pending) : '免费奖入账 ' + money(payout))
    if (wallet.system <= stake * lines * defaults.lowBalanceBets) details.push('低资金提示（服务端继续结算）')
    return { cost, payout, fee: 0, event: details.join(' · '), free: !!previous }
  }
}

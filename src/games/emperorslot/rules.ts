import { money } from '../../ui/money'
import type { InstantRules } from '../instant/types'
import { drawBoard, linePayout } from '../instant/reels'
import { emperor } from './config'

export function score(board: string[][]) {
  let rateHundredths = 0, wins = 0
  for (const line of emperor.lines) {
    const symbols = line.map((row, col) => board[col][row])
    const first = symbols.find(s => s !== 'W')
    if (!first || first === 'F') continue
    const pay = linePayout(emperor, symbols, first)
    if (pay) { rateHundredths += pay * 100; wins++ }
  }
  return { rate: rateHundredths / 100, wins, triggerFree: board.every(column => column.includes('F')) }
}

export const rules: InstantRules = {
  settle(wallet, player, controls, random) {
    const previous = player.free
    const stake = previous?.stake ?? controls.stake
    const board = drawBoard(emperor, 4, random, previous ? 'F' : undefined)
    if (previous) board[2].fill('W')
    const result = score(board)
    const freeAward = !previous && result.triggerFree ? controls.tuning.freeCount : 0
    let reward = Math.round(result.rate * stake)
    let wins = previous?.wins ?? 0
    if (previous && result.rate > 0) { wins++; reward *= wins + 1 }
    const pending = previous ? previous.pending + reward : 0
    if (wallet.system < Math.max(reward, pending)) return '系统余额低于本转奖励或累计免费奖，本转撤销'
    const left = previous ? previous.left - 1 : freeAward
    const payout = previous ? (left ? 0 : pending) : reward
    player.free = left ? { left, wins, pending, stake, lines: emperor.lines.length } : undefined

    const details = [previous ? '免费转' : '普通转', result.wins + ' 条中奖线']
    if (freeAward) details.push('获赠 ' + freeAward + ' 转')
    if (previous) details.push(left ? '待发 ' + money(pending) : '免费奖入账 ' + money(payout))
    return { cost: previous ? 0 : stake, payout, fee: 0, event: details.join(' · '), free: !!previous }
  }
}

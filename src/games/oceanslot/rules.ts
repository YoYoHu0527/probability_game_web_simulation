import { minimumBalanceMessage, type InstantRules, type Random } from '../instant/types'
import { drawBoard, linePayout } from '../instant/reels'
import { defaults, ocean } from './config'

function spin(random: Random) {
  while (true) {
    const board = drawBoard(ocean, 3, random)
    let rate = 0, wins = 0
    for (const line of ocean.lines) {
      const pay = linePayout(ocean, line.map((row, col) => board[col][row]))
      if (pay) { rate += pay; wins++ }
    }
    if (rate / ocean.lines.length <= defaults.maxMultiplier) return { rate, wins }
  }
}

export const rules: InstantRules = {
  settle(wallet, _player, { stake, tuning }, random) {
    if (wallet.system <= stake * defaults.minimumBalanceBets) return minimumBalanceMessage(stake * defaults.minimumBalanceBets)
    let result = spin(random)
    if (result.rate / ocean.lines.length > tuning.redraw) result = spin(random)
    return { cost: stake, payout: Math.floor(stake * result.rate / ocean.lines.length), fee: 0, event: result.wins + ' 条中奖线' }
  }
}

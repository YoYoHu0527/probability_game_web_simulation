import { minimumBalanceMessage, type InstantRules } from '../instant/types'
import { defaults, fruitTable } from './config'

export const rules: InstantRules = {
  settle(wallet, _player, { stake, tuning }, random) {
    if (wallet.system <= defaults.minimumBalance) return minimumBalanceMessage(defaults.minimumBalance)
    const blankEnd = fruitTable[0].rangeEnd
    const winningCells = fruitTable[fruitTable.length - 1].rangeEnd - blankEnd
    const blanks = Math.round(blankEnd * tuning.blankWeight / 100)
    const position = Math.floor(random() * (winningCells + blanks)) + 1
    const row = position <= blanks ? fruitTable[0] : fruitTable.find(r => r.rangeEnd >= position - blanks + blankEnd)!
    const fruit = row.fruits.slice()
    for (let i = 0; i < fruit.length; i++) {
      if (fruit[i]) continue
      const available = [1, 2, 3, 4, 5].filter(value => !fruit.includes(value))
      fruit[i] = available[Math.floor(random() * available.length)]
    }
    return { cost: stake, payout: Math.round(stake * row.multiplier), fee: 0, event: fruit.join(' / ') + ' · ×' + row.multiplier }
  }
}

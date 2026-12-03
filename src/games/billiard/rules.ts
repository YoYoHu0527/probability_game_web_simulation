import { minimumBalanceMessage, type InstantRules } from '../instant/types'
import { defaults, billiardHigh, billiardLow } from './config'

export const rules: InstantRules = {
  wager: c => c.stake * c.rate,
  validate(wallet, c) {
    if (wallet.currency === 'gold' && (!defaults.rates.gold.includes(c.rate) || c.stake * c.rate > defaults.maxDiamondStake)) {
      return '钻石场最高加注 ' + Math.max(...defaults.rates.gold) + ' 倍，每杆上限 ' + defaults.maxDiamondStake.toLocaleString('zh-CN')
    }
  },
  settle(wallet, _player, { stake, rate, tuning, target }, random) {
    if (wallet.system <= defaults.minimumBalance) return minimumBalanceMessage(defaults.minimumBalance)
    const cost = stake * rate
    const high = wallet.system >= tuning.threshold
    const hole = (high ? billiardHigh : billiardLow)[target - 1]
    const hit = 1 + Math.floor(random() * 99) <= hole.probability
    return { cost, payout: hit ? Math.round(cost * (1 + hole.multiplier)) : 0, fee: cost * defaults.feePercent / 100,
      event: (high ? '高' : '低') + '余额表 · ' + target + ' 号洞 · ' + (hit ? '进球' : '未进') }
  }
}

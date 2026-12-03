import { minimumBalanceMessage, type InstantRules } from '../instant/types'
import { defaults, plinkoTables } from './config'

export const rules: InstantRules = {
  settle(wallet, _player, { stake, target, tuning }, random) {
    if (wallet.system <= defaults.minimumBalance) return minimumBalanceMessage(defaults.minimumBalance)
    const tier = defaults.tierBalances.filter(limit => wallet.system > limit * tuning.thresholdScale / 100).length
    const { tiers, values } = plinkoTables[target - 1]
    let cumulative = 0
    const roll = random()
    const index = tiers[tier].findIndex(p => (cumulative += p) > roll)
    const odds = values[index] ?? 0
    return { cost: stake, payout: Math.round(stake * odds), fee: stake * defaults.feePercent / 100,
      event: ['低', '中', '高', '最高'][tier] + '余额表 · ×' + odds }
  }
}

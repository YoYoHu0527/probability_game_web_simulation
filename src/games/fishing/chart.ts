import type { Metric } from '../../ui/balanceStats'
import { money, signedMoney } from '../../ui/money'
import type { Controls, Player, Wallet } from '../instant/types'
import { defaults, diamondFish } from './config'
import { poolOdds, type FishShot } from './rules'

const percent = (chance: number) => (chance * 100).toFixed(4) + '%'

export function shotDetails(shot: FishShot) {
  const fish = diamondFish[shot.fishId - 1]
  const pool = shot.poolDecision
  const outcome = pool?.blockedMultiplier ? '预算拦截' : shot.payout ? '捕获 ×' + money(shot.payout / shot.cost) : '未中'
  const lines = [
    '档位 ' + money(shot.cost) + ' · ' + fish.id + ' 号 / ' + fish.name,
    outcome + ' · 派彩 ' + money(shot.payout) + ' · 本注净收益 ' + signedMoney(shot.payout - shot.cost),
    (pool ? pool.pity ? '保底判定' : '分档水池' : '钻石场') + ' · 判定概率 ' + percent(shot.probability),
  ]
  if (pool) {
    lines.push('本档池余额 ' + money(pool.balanceAfter),
      '判定前本段 ' + pool.roundsBefore + ' 炮 · 净收益 ' + signedMoney(pool.profitBefore))
    if (pool.segmentCompleted) lines.push('本注完成分段，次数和净收益归零')
    if (pool.blockedMultiplier) lines.push('资金不足，拦截 ' + money(pool.blockedMultiplier) + '×')
  }
  return lines
}

export function nextShotMetric(wallet: Wallet, player: Player, controls: Controls): Metric {
  const label = '下一注判定命中率'
  if (wallet.system <= defaults.minimumBalance || player.balance < controls.stake)
    return [label, '—', 'neutral', '当前余额未满足开炮条件']
  const targets = controls.target ? [diamondFish[controls.target - 1]] : diamondFish
  const odds = targets.map(fish => wallet.currency === 'flower' ? poolOdds(wallet, player, controls, fish.id)
    : { probability: fish.probability / 100, poolFactor: 1, personal: 1 })
  const chances = odds.map(o => o.probability)
  const low = Math.min(...chances), high = Math.max(...chances)
  const note = wallet.currency === 'flower' ? '资金校验前 · 水池系数 ' + odds[0].poolFactor.toFixed(2)
    + ' / 个人系数 ' + odds[0].personal.toFixed(2) : '钻石场 · 资金校验前'
  return [label, low === high ? percent(low) : percent(low) + ' ～ ' + percent(high), 'rtp', note]
}

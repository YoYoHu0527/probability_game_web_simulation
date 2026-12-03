import { metricList, percentRatio, profitTone, type Metric } from '../../ui/balanceStats'
import { money, moneyTitle, signedMoney } from '../../ui/money'
import type { Session } from './engine'
import { format } from './settings'
import type { Controls } from './types'

export const balancePanel = `<h4>全场盈亏分布</h4><dl class="dt-summary" data-summary></dl>
  <div class="dt-scroll balance-players"><table class="dt-table" aria-label="各玩家累计投注与盈亏">
    <thead><tr><th>玩家</th><th>投注次数</th><th>累计投注</th><th>已入账派彩</th><th>个人 RTP</th><th>净收益</th><th>余额</th></tr></thead>
    <tbody data-player-rows></tbody></table></div>
  <h4 data-player-title></h4><dl class="dt-summary balance-cards" data-individual></dl>`

export function showBalances(host: HTMLElement, session: Session, watch: number, controls: Controls,
  options: { showFees?: boolean; showFreeSpins?: boolean }, fishingPool: boolean) {
  const { players, start, wallet } = session
  const player = players[watch - 1]
  const winning = players.filter(p => p.balance > start.balance).length
  const losing = players.filter(p => p.balance < start.balance).length
  const stake = session.rules.wager?.(controls) ?? controls.stake
  const summary: Metric[] = [
    ['全场结算次数', format(session.rounds)],
    ['盈利 / 亏损 / 持平人数', [winning, losing, players.length - winning - losing].join(' / ')],
    ['盈利人数占比', percentRatio(winning, players.length)],
    ['全场实测 RTP', percentRatio(session.paid, session.bet), session.bet ? 'rtp' : 'neutral'],
    ['全场总投注', moneyTitle(session.bet)], ['已入账派彩', moneyTitle(session.paid)],
    ['玩家合计净收益', signedMoney(session.paid - session.bet), profitTone(session.paid - session.bet)],
    ['余额不足人数', String(players.filter(p => !p.free && p.balance < stake).length)],
    ['系统余额', moneyTitle(wallet.system), 'system'], ['系统净变动', signedMoney(wallet.system - start.system), profitTone(wallet.system - start.system)],
    ['本场种子', String(start.seed)],
  ]
  if (fishingPool) summary.push(['目标返奖差额', moneyTitle(session.targetPayout - session.paid), 'neutral', '逐注目标派彩合计 − 实际派彩'])
  if (options.showFees) summary.push(['累计划入利润账户', moneyTitle(session.fees)])
  if (options.showFreeSpins) summary.push(['全场免费转数', format(session.free)])
  host.querySelector('[data-summary]')!.innerHTML = metricList(summary)
  host.querySelector('[data-player-rows]')!.innerHTML = players.map((p, i) => {
    const net = p.balance - start.balance
    return `<tr${i + 1 === watch ? ' class="is-observed"' : ''}><th scope="row">玩家 ${i + 1}</th>
      <td>${format(p.betsPlaced)}</td><td>${moneyTitle(p.bet)}</td><td>${moneyTitle(p.paid)}</td>
      <td class="stat-value stat-${p.bet ? 'rtp' : 'neutral'}">${percentRatio(p.paid, p.bet)}</td>
      <td class="stat-value stat-${profitTone(net)}">${signedMoney(net)}</td>
      <td class="stat-value stat-player">${moneyTitle(p.balance)}</td></tr>`
  }).join('')
  host.querySelector('[data-player-title]')!.textContent = '玩家 ' + watch + ' · 余额与投注'
  const net = player.balance - start.balance
  const individual: Metric[] = [
    ['当前余额', moneyTitle(player.balance), 'player', '起始 ' + money(start.balance)],
    ['已投注次数', format(player.betsPlaced), 'neutral', '有派彩的结算 ' + format(player.payoutsReceived) + ' 次'],
    ['累计净收益', signedMoney(net), profitTone(net), '余额变化 ' + percentRatio(net, start.balance)],
    ['累计实际 RTP', percentRatio(player.paid, player.bet), player.bet ? 'rtp' : 'neutral', '派彩 ' + money(player.paid) + ' / 投注 ' + money(player.bet)],
    ['最大回撤', moneyTitle(player.maxDrawdown), player.maxDrawdown ? 'caution' : 'neutral', '历史最低 ' + money(player.minimum) + ' / 最高 ' + money(player.peak)],
  ]
  if (options.showFreeSpins) individual.push(['剩余免费转', format(player.free?.left ?? 0), 'neutral', '待发奖励 ' + money(player.free?.pending ?? 0)])
  if (fishingPool) {
    const gear = player.gears.get(controls.stake)
    const rounds = gear?.rounds ?? 0, net = gear?.profit ?? 0
    individual.push(['本档反馈进度', rounds + ' / ' + controls.tuning.segment + ' 炮', 'neutral',
      '本段净收益 ' + signedMoney(net) + ' · 返奖率 ' + percentRatio(rounds * controls.stake + net, rounds * controls.stake)])
  }
  host.querySelector('[data-individual]')!.innerHTML = metricList(individual)
}

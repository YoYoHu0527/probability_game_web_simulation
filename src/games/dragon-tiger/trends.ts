import { createTrendChart, type TrendSeries } from '../../ui/trendChart'
import { money, moneyTick, signedMoney, moneyTitle } from '../../ui/money'
import { metricList, percentRatio, profitTone, showWagerWarning, wagerWarning, type Metric } from '../../ui/balanceStats'
import { multiplier, names, type Outcome } from './rules'
import type { BalanceHistory } from './history'

const count = (value: number) => value.toLocaleString('zh-CN')
const pct = (value: number) => (value * 100).toFixed(2) + '%'
const panels = [
  { key: 'player', name: '玩家余额', unit: '金币', reference: '目标余额参考线（单项 RTP）' },
  { key: 'system', name: '系统余额', unit: '金币', reference: '全场理论余额' },
  { key: 'rtp', name: '全场累计 RTP', unit: '%', reference: '全场理论 RTP' },
] as const

export function mountTrends(host: HTMLElement) {
  host.innerHTML = `<div class="dt-trend-head"><h3>资金走势</h3>
      <label class="dt-label">观察范围<select name="trend-window">
        <option value="first">前 200 局</option><option value="recent">最近 1,000 局</option><option value="all">全程</option>
      </select></label></div>
    <p class="dt-note" data-session role="status">运行批量模拟后，可按局查看余额与返还率。</p>
    <div class="dt-trend-grid" hidden>${panels.map(p => `<figure class="dt-chart stat-${p.key}">
      <figcaption><strong>${p.name}</strong><small>${p.unit}</small></figcaption>
      ${p.key === 'player' ? wagerWarning : ''}
      <div class="dt-legend"><span>${p.name}</span>${p.key === 'player' ? '<span class="dt-mean">近 100 注均值</span>' : ''}<span>${p.reference}</span></div>
      <div class="dt-plot"><canvas tabindex="0" role="img" aria-label="${p.name}曲线，左右方向键查看逐局数值"></canvas><span class="dt-cursor" aria-hidden="true" hidden></span></div>
      <p class="dt-readout"></p></figure>`).join('')}</div>
    <dl class="dt-summary balance-cards" data-player-stats hidden></dl>
    <p class="dt-message" data-sequences></p><p class="dt-note" data-player-reference hidden>玩家图的参考线按实际累计投注额和该项理论返还率推算，可能低于零。实测余额不足一注时，玩家停投。</p>`
  const grid = host.querySelector<HTMLElement>('.dt-trend-grid')!
  const warning = grid.querySelector<HTMLElement>('[data-wager-warning]')!
  const range = host.querySelector<HTMLSelectElement>('select')!
  const summary = host.querySelector<HTMLElement>('[data-session]')!
  const stats = host.querySelector<HTMLElement>('[data-player-stats]')!
  const sequences = host.querySelector<HTMLElement>('[data-sequences]')!
  const playerReference = host.querySelector<HTMLElement>('[data-player-reference]')!
  const charts = Array.from(grid.querySelectorAll('figure'), figure =>
    createTrendChart(figure.querySelector('canvas')!, figure.querySelector('.dt-readout')!))
  let history: BalanceHistory | null = null
  let frame: number | undefined

  function render() {
    frame = undefined
    playerReference.hidden = !history
    stats.hidden = !history
    if (!history) {
      grid.hidden = true
      summary.textContent = '运行批量模拟后，可按局查看余额与返还率。'
      sequences.textContent = ''
      charts.forEach(chart => chart.show(null))
      return
    }
    const h = history
    grid.hidden = false
    const from = range.value === 'recent' ? Math.max(0, h.completed - 1000) : 0
    const to = range.value === 'first' ? Math.min(200, h.completed) : h.completed
    const playerReturn = h.field.distribution[h.bet.outcome] * multiplier[h.bet.outcome]
    const series: TrendSeries[] = [
      { valueLabel: '玩家余额', xLabel: '全场累计开奖局数', yLabel: '余额 / 金币',
        betDetails: i => {
          const winner = h.winners[i] as Outcome
          if (i > h.played) return ['开奖 ' + names[winner], '余额不足，本局停投']
          const net = h.player[i] - h.player[i - 1]
          return ['押' + names[h.bet.outcome] + ' ' + money(h.bet.stake) + ' · 开奖 ' + names[winner],
            '派彩 ' + money(h.bet.stake + net) + ' · 本注净收益 ' + signedMoney(net),
            '押中概率 ' + pct(h.field.distribution[h.bet.outcome]) + ' · 含本金 ' + multiplier[h.bet.outcome] + ' 倍']
        },
        value: i => h.player[i], average: i => h.average[i], referenceLabel: panels[0].reference,
        detail: i => i === 0 ? '起始余额' : i > h.played ? '余额不足，已停投' : '当局净收益 ' + signedMoney(h.player[i] - h.player[i - 1]), reference: i => h.player[0] + Math.min(i, h.played) * h.bet.stake * (playerReturn - 1), format: money, formatTick: moneyTick },
      { valueLabel: '系统余额', xLabel: '全场累计开奖局数', yLabel: '余额 / 金币', value: i => h.system[i], referenceLabel: panels[1].reference, reference: i => h.system[0] + i * h.field.total * (1 - h.field.expected), format: money, formatTick: moneyTick },
      { valueLabel: '实测 RTP', xLabel: '全场累计开奖局数', yLabel: '累计 RTP / %', value: i => h.fieldRtp(i), referenceLabel: panels[2].reference, reference: () => h.field.expected, format: pct },
    ]
    charts.forEach((chart, i) => chart.show({ history: h, from, to, series: series[i] }))
    const shortfall = Math.max(0, h.bet.stake - h.player[h.completed])
    showWagerWarning(warning, h.bet.stake, shortfall, '金币')
    const stopped = shortfall > 0 ? '，余额不足以下一注，已停投' : ''
    summary.textContent = `当前显示第 ${count(from)}～${count(to)} 局。全场已开奖 ${count(h.completed)} 局，种子 ${h.bet.seed}。样本玩家每局押${names[h.bet.outcome]} ${money(h.bet.stake)}，已投 ${count(h.played)} 局${stopped}。`
    const net = h.player[h.completed] - h.player[0]
    const stakeTotal = h.played * h.bet.stake
    const rows: Metric[] = [
      ['样本玩家余额', moneyTitle(h.player[h.completed]), shortfall ? 'caution' : 'player', '起始 ' + money(h.player[0])],
      ['已投注次数', count(h.played), 'neutral', '命中 ' + count(h.wins) + ' 次'],
      ['玩家净收益', signedMoney(net), profitTone(net), '余额变化 ' + percentRatio(net, h.player[0])],
      ['玩家实际 RTP', percentRatio(stakeTotal + net, stakeTotal), stakeTotal ? 'rtp' : 'neutral', '派彩 ' + money(stakeTotal + net) + ' / 投注 ' + money(stakeTotal)],
      ['玩家最大回撤', moneyTitle(h.maxDrawdown), h.maxDrawdown ? 'caution' : 'neutral', '最低 ' + money(h.minimum) + ' / 最高 ' + money(h.peak)],
      ['系统余额', moneyTitle(h.system[h.completed]), 'system', '净变动 ' + signedMoney(h.system[h.completed] - h.system[0])],
    ]
    stats.innerHTML = metricList(rows)
    sequences.textContent = `样本玩家最长连赢 ${h.longestWin} 局 · 最长连输 ${h.longestLoss} 局。`
  }
  function refresh() {
    if (frame === undefined) frame = requestAnimationFrame(render)
  }
  range.onchange = refresh
  return {
    set(value: BalanceHistory | null) { history = value; refresh() },
    refresh,
    dispose() {
      if (frame !== undefined) cancelAnimationFrame(frame)
      history = null
      charts.forEach(chart => chart.dispose())
    },
  }
}

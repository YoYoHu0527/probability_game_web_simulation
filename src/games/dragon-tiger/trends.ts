import { createTrendChart, type TrendSeries } from '../../ui/trendChart'
import { multiplier, names } from './rules'
import type { BalanceHistory } from './history'

const money = (value: number) => Math.round(value).toLocaleString('zh-CN')
const pct = (value: number) => (value * 100).toFixed(2) + '%'
const panels = [
  { key: 'player', name: '玩家余额', unit: '金币', color: '#087a69', reference: '按单项 RTP 推算' },
  { key: 'system', name: '系统余额', unit: '金币', color: '#a55d28', reference: '全场理论余额' },
  { key: 'rtp', name: '全场累计 RTP', unit: '%', color: '#5464b2', reference: '全场理论 RTP' },
] as const

export function mountTrends(host: HTMLElement) {
  host.innerHTML = `<div class="dt-trend-head"><h3>资金走势</h3>
      <label class="dt-label">观察范围<select name="trend-window">
        <option value="first">前 200 局</option><option value="recent">最近 1,000 局</option><option value="all">全程</option>
      </select></label></div>
    <p class="dt-note" data-session role="status">运行批量模拟后，可按局查看余额与返还率。</p>
    <div class="dt-trend-grid" hidden>${panels.map(p => `<figure class="dt-chart">
      <figcaption><strong>${p.name}</strong><small>${p.unit}</small></figcaption>
      <div class="dt-legend"><span style="--series:${p.color}">实测</span><span>${p.reference}</span></div>
      <canvas tabindex="0" role="img" aria-label="${p.name}曲线，左右方向键查看逐局数值"></canvas>
      <p class="dt-readout"></p></figure>`).join('')}</div>
    <p class="dt-message" data-sequences></p><p class="dt-note" data-player-reference hidden>玩家图的参考线按实际累计投注额和该项理论返还率推算，可能低于零。实测余额不足一注时，玩家停投。</p>`
  const grid = host.querySelector<HTMLElement>('.dt-trend-grid')!
  const range = host.querySelector<HTMLSelectElement>('select')!
  const summary = host.querySelector<HTMLElement>('[data-session]')!
  const sequences = host.querySelector<HTMLElement>('[data-sequences]')!
  const playerReference = host.querySelector<HTMLElement>('[data-player-reference]')!
  const charts = Array.from(grid.querySelectorAll('figure'), figure =>
    createTrendChart(figure.querySelector('canvas')!, figure.querySelector('.dt-readout')!))
  let history: BalanceHistory | null = null
  let frame: number | undefined

  function render() {
    frame = undefined
    playerReference.hidden = !history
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
      { value: i => h.player[i], reference: i => h.player[0] + Math.min(i, h.played) * h.bet.stake * (playerReturn - 1), format: money, color: panels[0].color },
      { value: i => h.system[i], reference: i => h.system[0] + i * h.field.total * (1 - h.field.expected), format: money, color: panels[1].color },
      { value: i => h.fieldRtp(i), reference: () => h.field.expected, format: pct, color: panels[2].color },
    ]
    charts.forEach((chart, i) => chart.show({ from, to, series: series[i] }))
    const stopped = h.player[h.completed] < h.bet.stake ? '，余额不足以下一注，已停投' : ''
    summary.textContent = `当前显示第 ${money(from)}～${money(to)} 局。全场已开奖 ${money(h.completed)} 局，种子 ${h.bet.seed}。样本玩家每局押${names[h.bet.outcome]} ${money(h.bet.stake)}，已投 ${money(h.played)} 局${stopped}。`
    sequences.textContent = `全批期末玩家余额 ${money(h.player[h.completed])} · 系统余额 ${money(h.system[h.completed])} · 玩家最大回撤 ${money(h.maxDrawdown)} 金币 · 最长连赢 ${h.longestWin} 局 · 最长连输 ${h.longestLoss} 局。`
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

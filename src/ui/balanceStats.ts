import { money } from './money'

export const wagerWarning = '<p class="wager-warning stat-caution" data-wager-warning hidden></p>'

export function showWagerWarning(note: HTMLElement, stake: number, shortfall: number, unit: string) {
  note.hidden = shortfall <= 0
  note.textContent = note.hidden ? '' : '本档余额不足 · 下一注需 ' + money(stake) + ' ' + unit + '，还差 ' + money(shortfall) + ' ' + unit
}

// Index zero is the opening balance. Average only settled observations.
export function nextBalanceMean(history: ArrayLike<number>, i: number, lastMean: number) {
  if (i <= 100) return lastMean + (history[i] - lastMean) / i
  return lastMean + (history[i] - history[i - 100]) / 100
}
export const percentRatio = (part: number, total: number) => total ? (100 * part / total).toFixed(2) + '%' : '—'

export type MetricTone = 'player' | 'system' | 'rtp' | 'gain' | 'loss' | 'caution' | 'neutral'
export type Metric = [label: string, value: string, tone?: MetricTone, note?: string]

export function profitTone(net: number): MetricTone {
  return net > 0 ? 'gain' : net < 0 ? 'loss' : 'neutral'
}

export function metricList(items: Metric[]) {
  return items.map(([label, value, tone, note]) =>
    `<div${tone ? ' class="stat-' + tone + '"' : ''}><dt>${label}</dt><dd class="stat-value">${value}</dd>`
    + (note ? '<dd class="balance-note">' + note + '</dd>' : '') + '</div>').join('')
}

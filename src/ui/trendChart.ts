/** Amounts, ratios and reference lines are supplied by the game module. */
export interface TrendSeries {
  value: (round: number) => number
  average?: (round: number) => number
  detail?: (round: number) => string
  valueLabel: string
  xLabel: string
  yLabel: string
  pointUnit?: string
  betDetails?: (round: number) => string[]
  unit?: string
  referenceLabel?: string
  reference: (round: number) => number
  format: (value: number) => string
  formatTick?: (value: number, step: number) => string
}

interface TrendView { history: object; from: number; to: number; series: TrendSeries }
const roundFormat = new Intl.NumberFormat('zh-CN')
let nextTooltipId = 0
const top = 29, bottomGap = 48, right = 16

export function createTrendChart(canvas: HTMLCanvasElement, readout: HTMLElement) {
  let view: TrendView | null = null
  let left = 76
  let cursor = 0
  const plot = canvas.parentElement!
  const marker = plot.querySelector<HTMLElement>('.dt-cursor')!
  const dot = document.createElement('i')
  marker.append(dot)
  const tip = document.createElement('div')
  tip.className = 'dt-tooltip'
  tip.hidden = true
  tip.id = 'trend-detail-' + ++nextTooltipId
  tip.setAttribute('role', 'tooltip')
  plot.append(tip)
  let plotX = (_round: number) => 0
  let plotY = (_value: number) => 0

  function positionTip() {
    if (!view || tip.hidden) return
    const x = plotX(cursor), value = view.series.value(cursor)
    marker.style.left = x + 'px'
    marker.style.height = Math.max(0, canvas.clientHeight - top - bottomGap) + 'px'
    dot.hidden = !Number.isFinite(value)
    dot.style.top = (plotY(value) - top) + 'px'
    const width = canvas.clientWidth, box = tip.offsetWidth
    const beside = x + box + 16 <= width ? x + 14 : x - box - 14
    tip.style.left = Math.max(0, Math.min(beside, width - box)) + 'px'
  }

  function point(round: number) {
    if (!view) return
    describe(round)
    const { series } = view
    const title = document.createElement('strong')
    title.textContent = round ? '第 ' + roundFormat.format(round) + ' ' + (series.pointUnit ?? series.unit ?? '局') : '起始状态'
    const actual = series.value(round)
    const lines = [series.valueLabel + '　' + (Number.isFinite(actual) ? series.format(actual) : '—'),
      (series.referenceLabel ?? '参考') + '　' + series.format(series.reference(round))]
    if (round && series.betDetails) lines.push(...series.betDetails(round))
    else if (round && series.detail) lines.push(series.detail(round))
    tip.replaceChildren(title, ...lines.map(text => {
      const row = document.createElement('div')
      row.textContent = text
      return row
    }))
    marker.hidden = tip.hidden = false
    canvas.setAttribute('aria-describedby', tip.id)
    positionTip()
  }

  function describe(round: number) {
    if (!view) return
    cursor = round
    const { series } = view
    const value = series.value(round)
    const actual = Number.isFinite(value) ? series.format(value) : '—'
    const highlight = document.createElement('strong')
    highlight.className = 'stat-value'
    highlight.textContent = actual
    readout.replaceChildren('第 ' + roundFormat.format(round) + ' ' + (series.unit ?? '局') + '　实测 ', highlight,
      (series.average ? '　近 100 次均值 ' + series.format(series.average(round)) : '')
      + '　' + (series.referenceLabel ?? '参考') + ' ' + series.format(series.reference(round))
      + (series.detail ? '　' + series.detail(round) : ''))
  }

  function draw() {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    const ctx = canvas.getContext('2d')
    if (!ctx || width <= 76 + right || !height) return
    const dpr = Math.min(window.devicePixelRatio || 1, 3)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.scale(canvas.width / width, canvas.height / height)
    if (!view) return
    const { from, to, series } = view
    const bottom = height - bottomGap
    const span = Math.max(1, to - from)
    const bucket = Math.max(1, Math.ceil((to - from + 1) / Math.max(1, width - left - right)))
    const indices: number[] = []
    let low = Infinity, high = -Infinity
    // Plot the first, last and both extremes in each pixel column so a brief
    // jackpot or drawdown survives even in a million-round overview.
    for (let first = from; first <= to; first += bucket) {
      const last = Math.min(to, first + bucket - 1)
      let min = Infinity, max = -Infinity, lo = first, hi = first
      for (let i = first; i <= last; i++) {
        const value = series.value(i)
        if (series.average) {
          const average = series.average(i)
          low = Math.min(low, average)
          high = Math.max(high, average)
        }
        if (value < min) { min = value; lo = i }
        if (value > max) { max = value; hi = i }
      }
      low = Math.min(low, min, series.reference(first), series.reference(last))
      high = Math.max(high, max, series.reference(first), series.reference(last))
      indices.push(first)
      if (first !== last) indices.push(Math.min(lo, hi), Math.max(lo, hi), last)
    }
    const padding = high === low ? Math.max(Math.abs(high) * .001, 0.01)
      : Math.max((high - low) * .08, Number.EPSILON * Math.abs(high) * 4, 0.0001)
    low -= padding
    high += padding
    const y = (v: number) => bottom - (v - low) / (high - low) * (bottom - top)
    ctx.font = '12px system-ui, sans-serif'
    const divisions = height >= 300 ? 5 : 3
    const step = (high - low) / divisions
    const labels = Array.from({ length: divisions + 1 }, (_, tick) => {
      const value = low + step * tick
      return series.formatTick ? series.formatTick(value, step) : series.format(value)
    })
    left = Math.min(Math.floor(width * .42), Math.max(60, ...labels.map(label => Math.ceil(ctx.measureText(label).width) + 10)))
    const x = (i: number) => left + (i - from) / span * (width - left - right)
    plotX = x
    plotY = y
    positionTip()
    ctx.fillStyle = '#536767'
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'left'
    ctx.fillText(series.yLabel, left, 11)
    ctx.textAlign = 'right'
    ctx.fillText(series.xLabel, width - right, height - 8)

    for (let tick = 0; tick <= divisions; tick++) {
      const value = low + step * tick
      const py = y(value)
      ctx.fillText(labels[tick], left - 6, py, left - 8)
      ctx.strokeStyle = '#deE7e4'
      ctx.beginPath(); ctx.moveTo(left, py); ctx.lineTo(width - right, py); ctx.stroke()
    }
    const columns = Math.max(1, Math.min(to - from, Math.floor((width - left - right) / 82), 5))
    for (const i of new Set(Array.from({ length: columns + 1 }, (_, col) => from + Math.round((to - from) * col / columns)))) {
      ctx.textAlign = i === from ? 'left' : i === to ? 'right' : 'center'
      ctx.fillText(roundFormat.format(i), x(i), bottom + 17)
    }
    function line(at: (i: number) => number, color: string, dashed: boolean, strokeWidth: number) {
      if (!ctx) return
      ctx.beginPath()
      ctx.strokeStyle = color
      ctx.lineWidth = strokeWidth
      ctx.lineJoin = 'round'
      ctx.setLineDash(dashed ? [7, 5] : [])
      let penDown = false
      for (const i of indices) {
        const value = at(i)
        if (!Number.isFinite(value)) { penDown = false; continue }
        if (penDown) ctx.lineTo(x(i), y(value))
        else ctx.moveTo(x(i), y(value))
        penDown = true
      }
      ctx.stroke()
    }
    const style = getComputedStyle(canvas)
    const ink = style.getPropertyValue('--stat-ink').trim()
    line(series.reference, style.getPropertyValue('--curve-reference').trim(), true, 1.9)
    if (series.average) line(series.average, style.getPropertyValue('--curve-mean').trim(), false, 1.8)
    line(series.value, ink, false, series.average ? 2.6 : 2)
    const last = series.value(to)
    if (Number.isFinite(last)) {
      ctx.fillStyle = ink
      ctx.beginPath(); ctx.arc(x(to), y(last), 2.5, 0, 2 * Math.PI); ctx.fill()
    }
  }

  function inspect(event: PointerEvent) {
    if (!view) return
    const px = event.clientX - canvas.getBoundingClientRect().left
    if (px < left || px > canvas.clientWidth - right) { resetCursor(); return }
    const fraction = (px - left) / Math.max(1, canvas.clientWidth - left - right)
    point(Math.round(view.from + fraction * (view.to - view.from)))
  }
  function resetCursor() {
    marker.hidden = tip.hidden = true
    canvas.removeAttribute('aria-describedby')
    if (view) describe(view.to)
  }
  canvas.onpointerdown = inspect
  canvas.onpointermove = inspect
  canvas.onpointerleave = event => { if (event.pointerType !== 'touch') resetCursor() }
  canvas.onpointercancel = canvas.onblur = resetCursor
  canvas.onkeydown = event => {
    if (!view) return
    if (event.key === 'Escape') { resetCursor(); return }
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const next = event.key === 'Home' ? view.from : event.key === 'End' ? view.to
      : cursor + (event.key === 'ArrowRight' ? 1 : -1)
    point(Math.max(view.from, Math.min(view.to, next)))
  }
  const observer = new ResizeObserver(draw)
  observer.observe(canvas)
  return {
    show(next: TrendView | null) {
      const keepPoint = next && !tip.hidden && view?.history === next.history && cursor >= next.from && cursor <= next.to
      view = next
      if (!keepPoint) resetCursor()
      if (!view) readout.textContent = ''
      draw()
      if (keepPoint) point(cursor)
    },
    dispose() { observer.disconnect() },
  }
}

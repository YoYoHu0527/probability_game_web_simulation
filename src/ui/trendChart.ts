/** Amounts, ratios and reference lines are supplied by the game module. */
export interface TrendSeries {
  value: (round: number) => number
  reference: (round: number) => number
  format: (value: number) => string
  color: string
}

interface TrendView { from: number; to: number; series: TrendSeries }
const roundFormat = new Intl.NumberFormat('zh-CN')
const left = 76
const right = 14

export function createTrendChart(canvas: HTMLCanvasElement, readout: HTMLElement) {
  let view: TrendView | null = null
  let cursor = 0

  function describe(round: number) {
    if (!view) return
    cursor = round
    const { series } = view
    const value = series.value(round)
    const actual = Number.isFinite(value) ? series.format(value) : '—'
    readout.textContent = '第 ' + roundFormat.format(round) + ' 局　实测 ' + actual + '　参考 ' + series.format(series.reference(round))
  }

  function draw() {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    const ctx = canvas.getContext('2d')
    if (!ctx || width <= left + right || !height) return
    const dpr = Math.min(window.devicePixelRatio || 1, 3)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.scale(canvas.width / width, canvas.height / height)
    if (!view) return
    const { from, to, series } = view
    const top = 15, bottom = height - 28, plotWidth = width - left - right
    const span = Math.max(1, to - from)
    const x = (i: number) => left + (i - from) / span * plotWidth
    const bucket = Math.max(1, Math.ceil((to - from + 1) / plotWidth))
    const indices: number[] = []
    let low = Infinity, high = -Infinity
    // Plot the first, last and both extremes in each pixel column so a brief
    // jackpot or drawdown survives even in a million-round overview.
    for (let first = from; first <= to; first += bucket) {
      const last = Math.min(to, first + bucket - 1)
      let min = Infinity, max = -Infinity, lo = first, hi = first
      for (let i = first; i <= last; i++) {
        const value = series.value(i)
        if (value < min) { min = value; lo = i }
        if (value > max) { max = value; hi = i }
      }
      low = Math.min(low, min, series.reference(first), series.reference(last))
      high = Math.max(high, max, series.reference(first), series.reference(last))
      indices.push(first)
      if (first !== last) indices.push(Math.min(lo, hi), Math.max(lo, hi), last)
    }
    const padding = Math.max((high - low) * .08, Math.abs(high) * 1e-6, 0.0001)
    low -= padding
    high += padding
    const y = (v: number) => bottom - (v - low) / (high - low) * (bottom - top)
    ctx.font = '12px system-ui, sans-serif'
    ctx.fillStyle = '#536767'
    ctx.textAlign = 'right'
    ctx.textBaseline = 'middle'
    for (let tick = 0; tick <= 3; tick++) {
      const value = low + (high - low) * tick / 3
      const py = y(value)
      ctx.fillText(series.format(value), left - 6, py, left - 8)
      ctx.strokeStyle = '#deE7e4'
      ctx.beginPath(); ctx.moveTo(left, py); ctx.lineTo(width - right, py); ctx.stroke()
    }
    for (const i of new Set([from, Math.floor((from + to) / 2), to])) {
      ctx.textAlign = i === from ? 'left' : i === to ? 'right' : 'center'
      ctx.fillText(roundFormat.format(i) + ' 局', x(i), height - 10)
    }
    function line(at: (i: number) => number, color: string, dashed: boolean) {
      if (!ctx) return
      ctx.beginPath()
      ctx.strokeStyle = color
      ctx.lineWidth = dashed ? 1.3 : 1.8
      ctx.setLineDash(dashed ? [5, 4] : [])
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
    line(series.reference, '#788682', true)
    line(series.value, series.color, false)
    const last = series.value(to)
    if (Number.isFinite(last)) {
      ctx.fillStyle = series.color
      ctx.beginPath(); ctx.arc(x(to), y(last), 2.5, 0, 2 * Math.PI); ctx.fill()
    }
  }

  canvas.onpointermove = event => {
    if (!view) return
    const px = event.clientX - canvas.getBoundingClientRect().left
    const fraction = Math.max(0, Math.min(1, (px - left) / Math.max(1, canvas.clientWidth - left - right)))
    describe(Math.round(view.from + fraction * (view.to - view.from)))
  }
  canvas.onpointerleave = () => { if (view) describe(view.to) }
  canvas.onkeydown = event => {
    if (!view || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
    event.preventDefault()
    describe(Math.max(view.from, Math.min(view.to, cursor + (event.key === 'ArrowRight' ? 1 : -1))))
  }
  const observer = new ResizeObserver(draw)
  observer.observe(canvas)
  return {
    show(next: TrendView | null) {
      view = next
      if (next) describe(next.to)
      else readout.textContent = ''
      draw()
    },
    dispose() { observer.disconnect() },
  }
}

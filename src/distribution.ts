// Illustrative bivariate normal surface, drawn in normalized chart coordinates.
export function drawDistribution(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d')
  if (!context) return () => {}
  function draw() {
    const ctx = context!
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    if (!width || !height) return
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ctx.setTransform(canvas.width / 520, 0, 0, canvas.height / 236, 0, 0)
    const project = (x: number, y: number, z: number) =>
      [266 + x * 62 + y * 45, 154 + y * 12.5 - x * 8.8 - z * 108] as const
    const density = (x: number, y: number) => Math.exp(-0.5 * (x * x + y * y))
    const cells = 36
    const step = 4.8 / cells
    // Draw distant cells first so the foreground hides the far side of the peak.
    for (let iy = 0; iy < cells; iy++) {
      for (let ix = cells - 1; ix >= 0; ix--) {
        const x = -2.4 + ix * step
        const y = -2.4 + iy * step
        const corners = [[x,y], [x+step,y], [x+step,y+step], [x,y+step]]
        const z = density(x + step / 2, y + step / 2)
        ctx.beginPath()
        corners.forEach(([u, v], i) => {
          const [px, py] = project(u, v, density(u, v))
          if (i === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        })
        ctx.closePath()
        ctx.fillStyle = 'hsl(' + (192 - 34*z) + ' 58% ' + (14 + 37*z) + '%)'
        ctx.fill()
        ctx.lineWidth = 0.63
        ctx.strokeStyle = 'rgba(130,255,217,' + (0.28 + z * 0.43) + ')'
        ctx.stroke()
      }
    }
  }
  const observer = new ResizeObserver(draw)
  observer.observe(canvas)
  draw()
  return () => observer.disconnect()
}

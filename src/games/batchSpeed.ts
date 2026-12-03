export function batchSpeedField(mode: 'player' | 'round') {
  const label = mode === 'player' ? '模拟速度（每位玩家）' : '开奖速度'
  const unit = mode === 'player' ? '次' : '局'
  return `<label class="dt-label">${label}<select name="speed">
    <option value="0" selected>快速完成</option>
    <option value="10">每秒 10 ${unit}</option>
    <option value="100">每秒 100 ${unit}</option>
    <option value="1000">每秒 1,000 ${unit}</option>
  </select></label>`
}

export class BatchPace {
  private lastTick = 0
  private fraction = 0
  rate = 0

  setRate(rate: number) {
    this.rate = rate
    this.lastTick = performance.now()
    this.fraction = 0
  }

  allowance() {
    if (!this.rate) return Infinity
    const now = performance.now()
    // A suspended tab should resume at the selected speed without replaying the whole gap.
    const elapsed = Math.min(250, now - this.lastTick)
    this.lastTick = now
    const due = this.fraction + elapsed * this.rate / 1000
    const count = Math.floor(due)
    this.fraction = due - count
    return count
  }
}

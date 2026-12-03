// Decimal GB matches the unit on the form. The fallback includes room/player state
// and a conservative allowance over the observed ~500 bytes per retained fishing shot.
export const bytesPerGB = 1_000_000_000
const bytesPerRecord = 768
interface HeapInfo { usedJSHeapSize: number; jsHeapSizeLimit: number }

export class SimulationMemory {
  private lastHeap = 0
  private sampleRound = 0

  read(rounds: number, players: number, limitGB: number) {
    const heap = (performance as Performance & { memory?: HeapInfo }).memory
    const hasHeap = !!heap && Number.isFinite(heap.usedJSHeapSize) && heap.usedJSHeapSize > 0
    const configured = limitGB * bytesPerGB
    let used = players * 2048 + rounds * bytesPerRecord
    let limit = configured
    if (hasHeap) {
      // Browser heap samples can be cached. Account for newly retained records in between.
      if (heap.usedJSHeapSize !== this.lastHeap || rounds <= this.sampleRound) {
        this.lastHeap = heap.usedJSHeapSize
        this.sampleRound = rounds
      }
      used = this.lastHeap + (rounds - this.sampleRound) * bytesPerRecord
      if (Number.isFinite(heap.jsHeapSizeLimit) && heap.jsHeapSizeLimit > 0) {
        const reserve = Math.min(64_000_000, heap.jsHeapSizeLimit * 0.05)
        limit = Math.min(configured, heap.jsHeapSizeLimit - reserve)
      }
    }
    return { used, limit, hasHeap, heapLimited: limit < configured, reached: used >= limit }
  }
}

export function memorySize(bytes: number) {
  return bytes < bytesPerGB ? (bytes / 1_000_000).toFixed(1) + ' MB' : (bytes / bytesPerGB).toFixed(2) + ' GB'
}

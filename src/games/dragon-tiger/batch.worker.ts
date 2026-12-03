import { BatchPace } from '../batchSpeed'
import { playRound, seededRandom, type BatchRequest, type BatchStats } from './rules'

export type BatchCommand = { request: BatchRequest; speed: number } | { speed: number }
const pace = new BatchPace()

self.onmessage = ({ data }: MessageEvent<BatchCommand>) => {
  pace.setRate(data.speed)
  if (!('request' in data)) return
  const { request } = data
  const random = seededRandom(request.seed)
  const stats: BatchStats = { completed: 0, counts: { 1: 0, 2: 0, 3: 0 }, redrawn: 0, totalPayout: 0 }

  function chunk() {
    const count = Math.min(request.rounds - stats.completed, 25_000, pace.allowance())
    if (count > 0) {
      const winners = new Uint8Array(count)
      for (let i = 0; i < count; i++) {
        const round = playRound(request, random, request.redrawChance)
        winners[i] = round.winner
        stats.counts[round.winner]++
        if (round.redrawn) stats.redrawn++
        stats.totalPayout += round.payout
      }
      stats.completed += count
      self.postMessage({ ...stats, winners }, { transfer: [winners.buffer] })
    }
    if (stats.completed < request.rounds) setTimeout(chunk, pace.rate ? 50 : 0)
  }
  chunk()
}

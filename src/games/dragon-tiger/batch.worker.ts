import { playRound, seededRandom, type BatchRequest, type BatchStats } from './rules'

self.onmessage = ({ data }: MessageEvent<BatchRequest>) => {
  const random = seededRandom(data.seed)
  const stats: BatchStats = { completed: 0, counts: { 1: 0, 2: 0, 3: 0 }, redrawn: 0, totalPayout: 0 }
  while (stats.completed < data.rounds) {
    const end = Math.min(stats.completed + 25000, data.rounds)
    const start = stats.completed
    const winners = new Uint8Array(end - start)
    for (; stats.completed < end; stats.completed++) {
      const round = playRound(data, random, data.redrawChance)
      winners[stats.completed - start] = round.winner
      stats.counts[round.winner]++
      if (round.redrawn) stats.redrawn++
      stats.totalPayout += round.payout
    }
    self.postMessage({ ...stats, winners }, { transfer: [winners.buffer] })
  }
}

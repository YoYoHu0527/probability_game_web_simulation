import { money } from '../../ui/money'
import { defaults as game, diamondFish, fishBuckets, fishDefaults as defaults } from './config'
import { getPool, minimumBalanceMessage, type InstantRules, type Controls, type Player, type Random, type Wallet, type Settlement } from '../instant/types'

function drawBoss(id: number, random: Random) {
  const totalWeight = fishBuckets[id].reduce((sum, b) => sum + b.weight, 0)
  let roll = random() * totalWeight
  for (const bucket of fishBuckets[id]) {
    roll -= bucket.weight
    if (roll < 0) return bucket.min + Math.floor(random() * (bucket.max - bucket.min + 1))
  }
  throw new Error('鱼种倍数权重不完整')
}

export interface FishShot extends Settlement {
  fishId: number
  probability: number
  poolDecision?: {
    balanceAfter: number
    roundsBefore: number
    profitBefore: number
    segmentCompleted: boolean
    pity: boolean
    blockedMultiplier: number
  }
}

// Read-only calculation shared by the draw and the selected player's next-shot display.
export function poolOdds(wallet: Wallet, player: Player, controls: Controls, id: number) {
  const { stake, tuning } = controls
  const fish = diamondFish[id - 1]
  const pool = wallet.pools.get(stake)
  const gear = player.gears.get(stake)
  const mean = fish.multiplier ?? (fishBuckets[id].reduce((sum, b) => sum + b.weight * (b.min + b.max) / 2, 0) /
    fishBuckets[id].reduce((sum, b) => sum + b.weight, 0))
  const rtp = tuning.rtp / 100
  const base = rtp / mean
  const funded = (pool?.balance ?? stake * wallet.poolStart) + stake * tuning.rtp / 100
  const level = Math.max(defaults.poolMinLevel, Math.min(defaults.poolMaxLevel, funded / (pool?.baseline ?? stake * wallet.poolBase)))
  let adjustment = defaults.poolBufferEnabled ? 0 : level - 1
  if (defaults.poolBufferEnabled && level < defaults.poolBufferLow) adjustment = (level - defaults.poolBufferLow) * (1 - defaults.poolMinLevel) / (defaults.poolBufferLow - defaults.poolMinLevel)
  if (defaults.poolBufferEnabled && level > defaults.poolBufferHigh) adjustment = (level - defaults.poolBufferHigh) * (defaults.poolMaxLevel - 1) / (defaults.poolMaxLevel - defaults.poolBufferHigh)
  const poolFactor = 1 + adjustment * tuning.influence / 100
  const inSegment = gear && gear.rounds < tuning.segment
  const roundsBefore = inSegment ? gear.rounds : 0
  const profitBefore = inSegment ? gear.profit : 0
  const segmentBet = roundsBefore * stake
  const segmentReward = segmentBet + profitBefore
  const beginner = player.history.length - 1 < tuning.beginner
  const losing = roundsBefore >= tuning.beginner && segmentReward < segmentBet * defaults.lossThreshold
  const recovery = Math.max(0, segmentBet * tuning.recovery / 100 - segmentReward)
  const excess = Math.max(0, profitBefore - stake * tuning.buffer)
  const correction = (recovery - excess) / (stake * tuning.correction)
  const personal = Math.max(defaults.personalMinFactor, Math.min(defaults.personalMaxFactor,
    1 + (beginner || losing ? (tuning.boost / 100) : 0) + correction))
  const pity = id <= 4 && base > 0 && (gear?.misses[id] ?? 0) >= Math.ceil(tuning.pity / base) - 1
  const probability = pity ? 1 : Math.min(1, Math.max(0, base * poolFactor * personal))
  return { probability, pity, funded, poolFactor, personal, roundsBefore, profitBefore }
}

function fishShot(wallet: Wallet, player: Player, controls: Controls, random: Random): FishShot | string {
  if (wallet.system <= game.minimumBalance) return minimumBalanceMessage(game.minimumBalance)
  const { stake, target, tuning } = controls
  const id = target || 1 + Math.floor(random() * diamondFish.length)
  const fish = diamondFish[id - 1]
  const prefix = id + ' 号鱼'
  if (wallet.currency === 'gold') {
    let multiplier = 0
    if (random() * 100 <= fish.probability) {
      multiplier = fish.multiplier ?? (id === 12 ? 100 + Math.floor(random() * 201) : 300 + Math.floor(random() * 901))
    }
    const payout = stake * multiplier
    if (payout > wallet.system + stake) return '资金账户不足，钻石场本炮撤销'
    return { cost: stake, fee: 0, payout, fishId: id, probability: fish.probability / 100, event: prefix + (payout ? ' · 捕获 ×' + multiplier : ' · 未中') }
  }

  const pool = getPool(wallet, stake, true)
  const gear = player.gears.get(stake) ?? { rounds: 0, profit: 0, misses: Array(diamondFish.length + 1).fill(0) }
  const { probability, pity, funded, roundsBefore, profitBefore } = poolOdds(wallet, player, controls, id)
  const multiplier = random() < probability ? (fish.multiplier ?? drawBoss(id, random)) : 0
  const budget = Math.max(0, Math.min(funded + stake * tuning.credit, wallet.system + stake))
  const blocked = stake * multiplier > budget
  const payout = blocked ? 0 : stake * multiplier
  gear.misses[id] = payout ? 0 : gear.misses[id] + 1
  gear.profit = profitBefore + payout - stake
  gear.rounds = roundsBefore + 1
  const segmentCompleted = gear.rounds >= tuning.segment
  if (segmentCompleted) { gear.rounds = 0; gear.profit = 0 }
  player.gears.set(stake, gear)
  pool.balance = Math.round(funded - payout)
  pool.bet += stake
  pool.paid += payout
  pool.rounds++
  let reinjected = 0
  if (defaults.poolReinjectEnabled && pool.rounds % tuning.interval === 0 && pool.bet - pool.paid > stake * defaults.poolReinjectMinProfitBets) {
    reinjected = Math.floor(stake * tuning.interval * (100 - tuning.rtp) * tuning.reinject / 10000 + 1e-8)
    pool.balance += reinjected
  }
  pool.history.push(pool.balance)
  const capture = blocked ? '预算拦截' : payout ? '捕获 ×' + multiplier : '未中'
  const event = prefix + ' · ' + (pity ? '保底 · ' : '') + capture + ' · 判定概率 ' + (probability * 100).toFixed(2) + '%'
  return {
    cost: stake, fee: 0, payout, targetPayout: stake * (tuning.rtp / 100), fishId: id, probability,
    event: event + (reinjected ? ' · 回注 ' + money(reinjected) : ''),
    poolDecision: { balanceAfter: pool.balance, roundsBefore, profitBefore, segmentCompleted, pity, blockedMultiplier: blocked ? multiplier : 0 },
  }
}

export const rules: InstantRules<FishShot> = { settle: fishShot }

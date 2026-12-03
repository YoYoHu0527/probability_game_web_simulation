import { sessionDefaults } from '../instant/defaults'
import { description } from './description'

// 本游戏的网页试算默认值。投注档位初始沿用服务端，可在此覆盖。
export const defaults = {
  ...sessionDefaults,
  stakes: { flower: description.flower, gold: description.gold },
  target: 1, // 0 表示随机鱼种。
  minimumBalance: 100_000,
}

export const fishDefaults = Object.freeze({
	rtp: 0.965, // 控制基础捕获率、公共注水比例与抽水额。
	poolStartBets: 900, // 缺失档位首次创建时的初始预算 = B × 900，由 8 号账户资金支撑。
	poolBaseBets: 1000, // 新档位水位基准 = B × 1000。
	poolCreditBets: 100, // 每档独立最多借用 B × 100，水池负余额下限为 -B × 100，由 8 号账户实际支付。
	poolReinjectEnabled: true, // 启用按本档结算炮数分批回注抽水。
	poolReinjectInterval: 1000, // 每档每完成此炮数检查一次，使用结算后的累计次数判断整除。
	poolReinjectMinProfitBets: 0, // 累计净盈利须严格大于 B × 此值；0 表示累计净盈利为正即可。
	poolReinjectRatio: 0.2, // 每个符合条件的批次，将本批按当前 RTP 计算的抽水乘此比例回注。
	poolMinLevel: 0.2, // 原始水位比例下限，水位比例 = 本档注水后余额 / baseline。
	poolMaxLevel: 2, // 原始水位比例上限。
	poolInfluence: 1, // 水位影响强度，1 表示 100%。原始边界对应 K池 0.2～2。
	poolBufferEnabled: true, // 启用水位缓冲区，区间内 K池 = 1，区间外连续调整。
	poolBufferLow: 0.9, // 水位缓冲下限，须满足 poolMinLevel ≤ 此值 ≤ 1。
	poolBufferHigh: 1.1, // 水位缓冲上限，须满足 1 ≤ 此值 ≤ poolMaxLevel。
	segmentLength: 100, // 本用户本档每段结算炮数，满段后本段次数与净收益归零。
	personalRecoveryRtp: 0.8, // 本段亏损恢复目标，1 表示以返奖达到投注额为计算目标。
	personalProfitBufferBets: 40, // 本段净盈利缓冲 = B × 此注数，超过部分用于收紧系数。
	personalBoost: 0.15, // 新手或严重亏损时，个人基础系数由 1 变成 1.15；两项不重复叠加。
	personalRecoveryBets: 20, // 纠偏注数。需纠正金额 /（B × 此注数）得到系数修正量。
	personalMinFactor: 0.5, // 个人系数下限，限制超出盈利缓冲时的收紧幅度。
	personalMaxFactor: 3, // 严重偏离目标时允许更强的个人恢复反馈
	lossThreshold: 0.6, // 本段满 beginnerRounds 注后，返奖 / 投注低于此比例时视为严重亏损。
	beginnerRounds: 20, // 新手期按用户所有档位累计次数判断，切换炮台不会重新获得新手期。
	pityIntervalFactor: 2.5 // 仅 1～4 号鱼：保底间隔 = ceil(此系数 / P0)，2 倍鱼为第 6 炮。
})

export const diamondFish = [
	{ id: 1, name: '2倍鱼', multiplier: 2, probability: 44.10 },
	{ id: 2, name: '2倍鱼', multiplier: 2, probability: 44.10 },
	{ id: 3, name: '3倍鱼', multiplier: 3, probability: 29.40 },
	{ id: 4, name: '6倍鱼', multiplier: 6, probability: 14.70 },
	{ id: 5, name: '10倍鱼', multiplier: 10, probability: 8.82 },
	{ id: 6, name: '12倍鱼', multiplier: 12, probability: 7.35 },
	{ id: 7, name: '15倍鱼', multiplier: 15, probability: 5.88 },
	{ id: 8, name: '20倍鱼', multiplier: 20, probability: 4.41 },
	{ id: 9, name: '40倍鱼', multiplier: 40, probability: 2.21 },
	{ id: 10, name: '50倍鱼', multiplier: 50, probability: 1.76 },
	{ id: 11, name: '60倍鱼', multiplier: 60, probability: 1.47 },
	{ id: 12, name: '100-300倍鱼', probability: 0.44 },
	{ id: 13, name: '300-1200倍鱼', probability: 0.12 },
]

export const fishBuckets: Record<number, {weight: number; min: number; max: number}[]> = {
	12: [
		{ weight: 50, min: 100, max: 100 },
		{ weight: 49, min: 101, max: 150 },
		{ weight: 1, min: 151, max: 300 }
	],
	13: [
		{ weight: 50, min: 300, max: 300 },
		{ weight: 49, min: 301, max: 600 },
		{ weight: 1, min: 601, max: 1200 }
	]
}

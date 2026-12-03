import { sessionDefaults } from '../instant/defaults'
import { description } from './description'

// 本游戏的网页试算默认值。投注档位初始沿用服务端，可在此覆盖。
export const defaults = {
  ...sessionDefaults,
  stakes: { flower: description.flower, gold: description.gold },
  target: 1,
  highTableBalance: 10_000_000_000,
  minimumBalance: 1_000_000,
  feePercent: 2,
  maxDiamondStake: 100_000,
  rates: {
    flower: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 50, 100, 200, 300, 400, 500, 600],
    gold: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  },
}

export const billiardLow = [
	{ id: 1, multiplier: 0.2, probability: 75.00 },
	{ id: 2, multiplier: 0.5, probability: 60.00 },
	{ id: 3, multiplier: 0.8, probability: 50.00 },
	{ id: 4, multiplier: 1, probability: 45.00 },
	{ id: 5, multiplier: 1.5, probability: 36.00 },
	{ id: 6, multiplier: 2, probability: 30.00 },
]

export const billiardHigh = [
	{ id: 1, multiplier: 0.2, probability: 91.67 },
	{ id: 2, multiplier: 0.5, probability: 73.33 },
	{ id: 3, multiplier: 0.8, probability: 61.11 },
	{ id: 4, multiplier: 1, probability: 55.00 },
	{ id: 5, multiplier: 1.5, probability: 44.00 },
	{ id: 6, multiplier: 2, probability: 36.67 },
]

import { sessionDefaults } from '../instant/defaults'
import { description } from './description'

// 本游戏的网页试算默认值。投注档位初始沿用服务端，可在此覆盖。
export const defaults = {
  ...sessionDefaults,
  stakes: { flower: description.flower, gold: description.gold },
  blankWeightPercent: 100, // 无奖格数相对原表的比例。
  minimumBalance: 100_000,
}

export const fruitTable = [
	{ fruits: [0, 0, 0], multiplier: 0, rangeStart: 1, rangeEnd: 6039 },
	{ fruits: [2, 2, 0], multiplier: 0.5, rangeStart: 6040, rangeEnd: 7439 },
	{ fruits: [4, 4, 0], multiplier: 1, rangeStart: 7440, rangeEnd: 8039 },
	{ fruits: [1, 1, 0], multiplier: 1.5, rangeStart: 8040, rangeEnd: 8539 },
	{ fruits: [3, 3, 0], multiplier: 2, rangeStart: 8540, rangeEnd: 8939 },
	{ fruits: [6, 6, 0], multiplier: 2.5, rangeStart: 8940, rangeEnd: 9239 },
	{ fruits: [5, 5, 0], multiplier: 3, rangeStart: 9240, rangeEnd: 9339 },
	{ fruits: [7, 7, 0], multiplier: 3.5, rangeStart: 9340, rangeEnd: 9439 },
	{ fruits: [8, 8, 0], multiplier: 4, rangeStart: 9440, rangeEnd: 9539 },
	{ fruits: [5, 6, 7], multiplier: 4.5, rangeStart: 9540, rangeEnd: 9629 },
	{ fruits: [2, 2, 2], multiplier: 5, rangeStart: 9630, rangeEnd: 9709 },
	{ fruits: [4, 4, 4], multiplier: 6, rangeStart: 9710, rangeEnd: 9779 },
	{ fruits: [1, 1, 1], multiplier: 7, rangeStart: 9780, rangeEnd: 9839 },
	{ fruits: [3, 3, 3], multiplier: 10, rangeStart: 9840, rangeEnd: 9889 },
	{ fruits: [6, 6, 6], multiplier: 12, rangeStart: 9890, rangeEnd: 9929 },
	{ fruits: [5, 5, 5], multiplier: 15, rangeStart: 9930, rangeEnd: 9959 },
	{ fruits: [7, 7, 7], multiplier: 20, rangeStart: 9960, rangeEnd: 9979 },
	{ fruits: [8, 8, 8], multiplier: 70, rangeStart: 9980, rangeEnd: 9999 }
]

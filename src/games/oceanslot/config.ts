import { sessionDefaults } from '../instant/defaults'
import { description } from './description'
import type { ReelRules } from '../instant/reels'

// 本游戏的网页试算默认值。投注档位初始沿用服务端，可在此覆盖。
export const defaults = {
  ...sessionDefaults,
  stakes: { flower: description.flower, gold: description.gold },
  redrawMultiplier: 50, // 首盘超过此整盘倍数时重抽。
  maxMultiplier: 1000, // 超过此倍数的盘面重新生成。
  minimumBalanceBets: 5,
}

export const ocean: ReelRules = {
  lines: [
    [1, 1, 1, 1, 1],
    [0, 0, 0, 0, 0],
    [2, 2, 2, 2, 2],
    [0, 1, 2, 1, 0],
    [2, 1, 0, 1, 2],
    [1, 0, 0, 0, 1],
    [1, 2, 2, 2, 1],
    [0, 0, 1, 2, 2],
    [2, 2, 1, 0, 0],
    [1, 2, 1, 0, 1],
    [2, 1, 1, 1, 2],
    [0, 1, 1, 1, 0]
  ],
  pay: {
	H1: { 3: 100, 4: 500, 5: 1500 },
	H2: { 3: 50, 4: 300, 5: 1000 },
	H3: { 3: 40, 4: 150, 5: 800 },

	M1: { 3: 35, 4: 100, 5: 600 },
	M2: { 3: 30, 4: 80, 5: 500 },
	M3: { 3: 15, 4: 50, 5: 150 },

	L1: { 3: 10, 4: 30, 5: 100 },
	L2: { 3: 10, 4: 20, 5: 80 },
	L3: { 3: 5, 4: 15, 5: 60 },
	L4: { 3: 5, 4: 10, 5: 50 },
},
  columns: [
	[
		{ sym: 'H1', start: 0, end: 499 },
		{ sym: 'H2', start: 500, end: 999 },
		{ sym: 'H3', start: 1000, end: 1499 },
		{ sym: 'M1', start: 1500, end: 2199 },
		{ sym: 'M2', start: 2200, end: 2899 },
		{ sym: 'M3', start: 2900, end: 3599 },
		{ sym: 'L1', start: 3600, end: 5199 },
		{ sym: 'L2', start: 5200, end: 6799 },
		{ sym: 'L3', start: 6800, end: 8399 },
		{ sym: 'L4', start: 8400, end: 9999 },
		{ sym: 'W', start: 10000, end: 9999 }
	],
	[
		{ sym: 'H1', start: 0, end: 799 },
		{ sym: 'H2', start: 800, end: 1699 },
		{ sym: 'H3', start: 1700, end: 2599 },
		{ sym: 'M1', start: 2600, end: 4499 },
		{ sym: 'M2', start: 4500, end: 6399 },
		{ sym: 'M3', start: 6400, end: 8299 },
		{ sym: 'L1', start: 8300, end: 8499 },
		{ sym: 'L2', start: 8500, end: 8699 },
		{ sym: 'L3', start: 8700, end: 8899 },
		{ sym: 'L4', start: 8900, end: 9099 },
		{ sym: 'W', start: 9100, end: 9999 }
	],
	[
		{ sym: 'H1', start: 0, end: 1699 },
		{ sym: 'H2', start: 1700, end: 3499 },
		{ sym: 'H3', start: 3500, end: 5299 },
		{ sym: 'M1', start: 5300, end: 5499 },
		{ sym: 'M2', start: 5500, end: 5699 },
		{ sym: 'M3', start: 5700, end: 5899 },
		{ sym: 'L1', start: 5900, end: 6699 },
		{ sym: 'L2', start: 6700, end: 7499 },
		{ sym: 'L3', start: 7500, end: 8299 },
		{ sym: 'L4', start: 8300, end: 9099 },
		{ sym: 'W', start: 9100, end: 9999 }
	],
	[
		{ sym: 'H1', start: 0, end: 199 },
		{ sym: 'H2', start: 200, end: 399 },
		{ sym: 'H3', start: 400, end: 599 },
		{ sym: 'M1', start: 600, end: 1399 },
		{ sym: 'M2', start: 1400, end: 2299 },
		{ sym: 'M3', start: 2300, end: 3199 },
		{ sym: 'L1', start: 3200, end: 4599 },
		{ sym: 'L2', start: 4600, end: 6099 },
		{ sym: 'L3', start: 6100, end: 7599 },
		{ sym: 'L4', start: 7600, end: 9099 },
		{ sym: 'W', start: 9100, end: 9999 }
	],
	[
		{ sym: 'H1', start: 0, end: 1299 },
		{ sym: 'H2', start: 1300, end: 2699 },
		{ sym: 'H3', start: 2700, end: 4099 },
		{ sym: 'M1', start: 4100, end: 5099 },
		{ sym: 'M2', start: 5100, end: 6099 },
		{ sym: 'M3', start: 6100, end: 7099 },
		{ sym: 'L1', start: 7100, end: 7599 },
		{ sym: 'L2', start: 7600, end: 8099 },
		{ sym: 'L3', start: 8100, end: 8599 },
		{ sym: 'L4', start: 8600, end: 9099 },
		{ sym: 'W', start: 9100, end: 9999 }
	],
],
}

import { sessionDefaults } from '../instant/defaults'
import { description } from './description'
import type { ReelRules } from '../instant/reels'

// 本游戏的网页试算默认值。投注档位初始沿用服务端，可在此覆盖。
export const defaults = {
  ...sessionDefaults,
  stakes: { flower: description.flower, gold: description.gold },
  lines: 9,
  jackpotStart: 0,
  redraw8: 500,
  redraw9: 290,
  redrawOther: 9999,
  jackpotShare: 0.2, // 命中奖池时发放的比例。
  depositDivisor: { flower: 1000, gold: 100 }, // 当次实扣金额除以此数注入奖池。
  bonusMultiplier: 3,
  lowBalanceBets: 10,
}

export const yummy: ReelRules = {
  lines: [
    [1, 1, 1, 1, 1],
    [0, 0, 0, 0, 0],
    [2, 2, 2, 2, 2],
    [0, 1, 2, 1, 0],
    [2, 1, 0, 1, 2],
    [1, 0, 0, 0, 1],
    [1, 2, 2, 2, 1],
    [0, 0, 1, 2, 2],
    [2, 2, 1, 0, 0]
  ],
  pay: {
	L1: { 2: 1, 3: 5, 4: 8, 5: 10 },
	L2: { 2: 1, 3: 10, 4: 12, 5: 15 },
	L3: { 2: 2, 3: 15, 4: 20, 5: 30 },
	L4: { 2: 2, 3: 18, 4: 25, 5: 40 },

	M1: { 3: 25, 4: 40, 5: 60 },
	M2: { 3: 30, 4: 60, 5: 150 },

	H1: { 3: 40, 4: 80, 5: 200 },
	H2: { 3: 50, 4: 100, 5: 300 },

	W: { 3: 100, 4: 500, 5: 1000 },
	S: { 3: 5, 4: 10, 5: 20 },
},
  columns: [
	[
		{ sym: 'L1', start: 0, end: 799 },
		{ sym: 'L2', start: 800, end: 1599 },
		{ sym: 'L3', start: 1600, end: 2399 },
		{ sym: 'L4', start: 2400, end: 3199 },
		{ sym: 'M1', start: 3200, end: 3999 },
		{ sym: 'M2', start: 4000, end: 4799 },
		{ sym: 'H1', start: 4800, end: 5599 },
		{ sym: 'H2', start: 5600, end: 6399 },
		{ sym: 'S', start: 6400, end: 7299 },
		{ sym: 'W', start: 7300, end: 8199 },
		{ sym: 'B', start: 8200, end: 9099 },
		{ sym: 'J', start: 9100, end: 9999 }
	],
	[
		{ sym: 'L1', start: 0, end: 799 },
		{ sym: 'L2', start: 800, end: 1599 },
		{ sym: 'L3', start: 1600, end: 2399 },
		{ sym: 'L4', start: 2400, end: 3199 },
		{ sym: 'M1', start: 3200, end: 3999 },
		{ sym: 'M2', start: 4000, end: 4799 },
		{ sym: 'H1', start: 4800, end: 5599 },
		{ sym: 'H2', start: 5600, end: 6399 },
		{ sym: 'S', start: 6400, end: 7299 },
		{ sym: 'W', start: 7300, end: 8199 },
		{ sym: 'B', start: 8200, end: 9099 },
		{ sym: 'J', start: 9100, end: 9999 }
	],
	[
		{ sym: 'L1', start: 0, end: 799 },
		{ sym: 'L2', start: 800, end: 1599 },
		{ sym: 'L3', start: 1600, end: 2399 },
		{ sym: 'L4', start: 2400, end: 3199 },
		{ sym: 'M1', start: 3200, end: 3999 },
		{ sym: 'M2', start: 4000, end: 4799 },
		{ sym: 'H1', start: 4800, end: 5599 },
		{ sym: 'H2', start: 5600, end: 6399 },
		{ sym: 'S', start: 6400, end: 7299 },
		{ sym: 'W', start: 7300, end: 8199 },
		{ sym: 'B', start: 8200, end: 9099 },
		{ sym: 'J', start: 9100, end: 9999 }
	],
	[
		{ sym: 'L1', start: 0, end: 799 },
		{ sym: 'L2', start: 800, end: 1599 },
		{ sym: 'L3', start: 1600, end: 2399 },
		{ sym: 'L4', start: 2400, end: 3199 },
		{ sym: 'M1', start: 3200, end: 3999 },
		{ sym: 'M2', start: 4000, end: 4799 },
		{ sym: 'H1', start: 4800, end: 5599 },
		{ sym: 'H2', start: 5600, end: 6399 },
		{ sym: 'S', start: 6400, end: 7299 },
		{ sym: 'W', start: 7300, end: 8199 },
		{ sym: 'B', start: 8200, end: 9099 },
		{ sym: 'J', start: 9100, end: 9999 }
	],
	[
		{ sym: 'L1', start: 0, end: 799 },
		{ sym: 'L2', start: 800, end: 1599 },
		{ sym: 'L3', start: 1600, end: 2399 },
		{ sym: 'L4', start: 2400, end: 3199 },
		{ sym: 'M1', start: 3200, end: 3999 },
		{ sym: 'M2', start: 4000, end: 4799 },
		{ sym: 'H1', start: 4800, end: 5599 },
		{ sym: 'H2', start: 5600, end: 6399 },
		{ sym: 'S', start: 6400, end: 7299 },
		{ sym: 'W', start: 7300, end: 8199 },
		{ sym: 'B', start: 8200, end: 9099 },
		{ sym: 'J', start: 9100, end: 9999 }
	],
],
}

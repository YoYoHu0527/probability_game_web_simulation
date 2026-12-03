import { sessionDefaults } from '../instant/defaults'
import { description } from './description'
import type { ReelRules } from '../instant/reels'

// 本游戏的网页试算默认值。投注档位初始沿用服务端，可在此覆盖。
export const defaults = {
  ...sessionDefaults,
  stakes: { flower: description.flower, gold: description.gold },
  freeCount: 8, // 基础盘触发时的赠送次数。
}

export const emperor: ReelRules = {
  lines: [
    [0, 0, 0, 0, 0],
    [1, 1, 1, 1, 1],
    [2, 2, 2, 2, 2],
    [3, 3, 3, 3, 3],
    [0, 1, 2, 1, 0],
    [2, 1, 0, 1, 2],
    [1, 2, 3, 2, 1],
    [3, 2, 1, 2, 3],
    [0, 0, 1, 2, 3],
    [1, 1, 2, 1, 1],
    [2, 2, 1, 2, 2],
    [3, 3, 2, 1, 0],
    [0, 1, 2, 3, 3],
    [3, 2, 1, 0, 0],
    [0, 1, 0, 1, 0],
    [1, 0, 1, 0, 1],
    [1, 2, 1, 2, 1],
    [2, 1, 2, 1, 2],
    [2, 3, 2, 3, 2],
    [3, 2, 3, 2, 3]
  ],
  pay: {
	H1: { 3: 5, 4: 30, 5: 70 },
	H2: { 3: 3, 4: 12.5, 5: 40 },
	H3: { 3: 2.5, 4: 5, 5: 10 },

	M1: { 3: 1.2, 4: 3, 5: 8 },
	M2: { 3: 1, 4: 1.5, 5: 3 },
	M3: { 3: 0.8, 4: 1.2, 5: 2 },

	L1: { 3: 0.6, 4: 0.9, 5: 2 },
	L2: { 3: 0.5, 4: 0.8, 5: 1.2 },
	L3: { 3: 0.3, 4: 0.6, 5: 0.8 },
	L4: { 3: 0.3, 4: 0.6, 5: 0.8 },
	L5: { 3: 0.3, 4: 0.6, 5: 0.8 },

},
  columns: [
	[
		{ sym: 'H1', start: 0, end: 554 },
		{ sym: 'H2', start: 555, end: 911 },
		{ sym: 'H3', start: 912, end: 1238 },
		{ sym: 'M1', start: 1239, end: 1793 },
		{ sym: 'M2', start: 1794, end: 2466 },
		{ sym: 'M3', start: 2467, end: 3258 },
		{ sym: 'L1', start: 3259, end: 4268 },
		{ sym: 'L2', start: 4269, end: 5278 },
		{ sym: 'L3', start: 5279, end: 6407 },
		{ sym: 'L4', start: 6408, end: 7536 },
		{ sym: 'L5', start: 7537, end: 8645 },
		{ sym: 'W', start: 8646, end: 9209 },
		{ sym: 'F', start: 9210, end: 9999 }
	],
	[
		{ sym: 'H1', start: 0, end: 554 },
		{ sym: 'H2', start: 555, end: 911 },
		{ sym: 'H3', start: 912, end: 1238 },
		{ sym: 'M1', start: 1239, end: 1793 },
		{ sym: 'M2', start: 1794, end: 2466 },
		{ sym: 'M3', start: 2467, end: 3258 },
		{ sym: 'L1', start: 3259, end: 4268 },
		{ sym: 'L2', start: 4269, end: 5278 },
		{ sym: 'L3', start: 5279, end: 6407 },
		{ sym: 'L4', start: 6408, end: 7536 },
		{ sym: 'L5', start: 7537, end: 8645 },
		{ sym: 'W', start: 8646, end: 9209 },
		{ sym: 'F', start: 9210, end: 9999 }
	],
	[
		{ sym: 'H1', start: 0, end: 554 },
		{ sym: 'H2', start: 555, end: 911 },
		{ sym: 'H3', start: 912, end: 1238 },
		{ sym: 'M1', start: 1239, end: 1793 },
		{ sym: 'M2', start: 1794, end: 2466 },
		{ sym: 'M3', start: 2467, end: 3258 },
		{ sym: 'L1', start: 3259, end: 4268 },
		{ sym: 'L2', start: 4269, end: 5278 },
		{ sym: 'L3', start: 5279, end: 6407 },
		{ sym: 'L4', start: 6408, end: 7536 },
		{ sym: 'L5', start: 7537, end: 8645 },
		{ sym: 'W', start: 8646, end: 9209 },
		{ sym: 'F', start: 9210, end: 9999 }
	],
	[
		{ sym: 'H1', start: 0, end: 554 },
		{ sym: 'H2', start: 555, end: 911 },
		{ sym: 'H3', start: 912, end: 1238 },
		{ sym: 'M1', start: 1239, end: 1793 },
		{ sym: 'M2', start: 1794, end: 2466 },
		{ sym: 'M3', start: 2467, end: 3258 },
		{ sym: 'L1', start: 3259, end: 4268 },
		{ sym: 'L2', start: 4269, end: 5278 },
		{ sym: 'L3', start: 5279, end: 6407 },
		{ sym: 'L4', start: 6408, end: 7536 },
		{ sym: 'L5', start: 7537, end: 8645 },
		{ sym: 'W', start: 8646, end: 9209 },
		{ sym: 'F', start: 9210, end: 9999 }
	],
	[
		{ sym: 'H1', start: 0, end: 554 },
		{ sym: 'H2', start: 555, end: 911 },
		{ sym: 'H3', start: 912, end: 1238 },
		{ sym: 'M1', start: 1239, end: 1793 },
		{ sym: 'M2', start: 1794, end: 2466 },
		{ sym: 'M3', start: 2467, end: 3258 },
		{ sym: 'L1', start: 3259, end: 4268 },
		{ sym: 'L2', start: 4269, end: 5278 },
		{ sym: 'L3', start: 5279, end: 6407 },
		{ sym: 'L4', start: 6408, end: 7536 },
		{ sym: 'L5', start: 7537, end: 8645 },
		{ sym: 'W', start: 8646, end: 9209 },
		{ sym: 'F', start: 9210, end: 9999 }
	],
],
}

import { sessionDefaults } from '../instant/defaults'

// 本游戏的网页试算默认值。投注档位初始沿用服务端，可在此覆盖。
export const defaults = {
  ...sessionDefaults,
  stakes: {
    flower: [1000, 5000, 10000, 50000, 100000, 500000, 1000000, 5000000, 10000000, 15000000, 20000000, 25000000],
    gold: [100, 500, 1000, 5000, 10000, 50000],
  },
  target: 1, // 0 表示随机恐龙。
  targetRtpPercent: 95, // 网页试算的默认目标返奖率。
  minimumBalance: 100_000,
}

export const dinosaurs = [
	{ id: 1, name: '2倍恐龙', multiplier: 2, probability: 46.00 },
	{ id: 2, name: '3倍恐龙', multiplier: 3, probability: 30.67 },
	{ id: 3, name: '4倍恐龙', multiplier: 4, probability: 23.00 },
	{ id: 4, name: '5倍恐龙', multiplier: 5, probability: 18.40 },
	{ id: 5, name: '6倍恐龙', multiplier: 6, probability: 15.33 },
	{ id: 6, name: '8倍恐龙', multiplier: 8, probability: 11.50 },
	{ id: 7, name: '9倍恐龙', multiplier: 9, probability: 10.22 },
	{ id: 8, name: '10倍恐龙', multiplier: 10, probability: 9.20 },
	{ id: 9, name: '11倍恐龙', multiplier: 11, probability: 8.36 },
	{ id: 10, name: '13倍恐龙', multiplier: 13, probability: 7.08 },
	{ id: 11, name: '15倍恐龙', multiplier: 15, probability: 6.13 },
	{ id: 12, name: '20倍恐龙', multiplier: 20, probability: 4.60 },
	{ id: 13, name: '30倍恐龙', multiplier: 30, probability: 3.07 },
	{ id: 14, name: '40倍恐龙', multiplier: 40, probability: 2.30 },
	{ id: 15, name: '80倍恐龙', multiplier: 80, probability: 1.15 },
]

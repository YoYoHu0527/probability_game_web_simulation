export const categories = {
	card: '棋牌',
	reels: '转轮',
	arcade: '街机',
	sport: '体育',
} as const

export type Category = keyof typeof categories
export type SimulatorModule = {
	mount: (container: HTMLElement) => void | (() => void)
}

export interface Game {
	id: string
	name: string
	category: Category
	description: string
	source: string
	art: 'cards' | 'slots' | 'fish' | 'wheel' | 'patti' | 'football'
	load?: () => Promise<SimulatorModule>
}

export const games: readonly Game[] = [
	{
		id: 'dragon-tiger', name: '龙虎斗', category: 'card', art: 'cards',
		description: '比较龙、虎两方的牌面点数，观察胜负与和局的分布。',
		source: 'chatbar_game/tools/dragon_tiger_game.js',
		load: () => import('./dragon-tiger/simulator')
	},
	{
		id: 'fruit-seven', name: '77 水果机', category: 'reels', art: 'slots',
		description: '查看水果机的开奖结果，分析中奖频率与返还率。',
		source: 'chatbar_game/tools/fruitSeven_game.js',
	},
	{
		id: 'fishing', name: '捕鱼', category: 'arcade', art: 'fish',
		description: '按鱼种比较击杀概率，统计开炮消耗与捕获收益。',
		source: 'fishProbabilitySimulate/src/engine/simulator.ts'
	},
	{
		id: 'roulette', name: '轮盘', category: 'reels', art: 'wheel',
		description: '按转盘结果统计命中次数，比较不同投注的回报。',
		source: 'chatbar_game/tools/roulette_game.js'
	},
	{
		id: 'patti', name: '三张牌', category: 'card', art: 'patti',
		description: '观察三张牌的牌型分布，比较各位置的胜出次数。',
		source: 'chatbar_game/tools/patti_game.js'
	},
	{
		id: 'penalty-kick', name: '点球大战', category: 'sport', art: 'football',
		description: '汇总点球开奖结果，查看不同投注选项的派彩表现。',
		source: 'chatbar_game/tools/penalty_kick_game.js'
	},
]

import type { RoomRuleId, ServerRule } from './serverRules'

export const categories = {
	card: '棋牌',
	reels: '转轮',
	arcade: '街机',
	sport: '体育',
	draw: '竞猜开奖',
} as const

export const screenModes = {
	full: '全屏',
	room: '房间内半屏',
} as const

export const roomPlayTypes = {
	instant: '即时开奖',
	round: '回合制推进',
	special: '特殊玩法',
} as const

export type RoomPlayType = keyof typeof roomPlayTypes
export type ScreenMode = keyof typeof screenModes
export type Category = keyof typeof categories
export interface SimulatorSession {
  dispose(): void
  pause?(): void
}

type MountSimulator = (container: HTMLElement, preferencesId: string) => SimulatorSession
export interface RuleVersion {
  id: string
  label: string
  description: ServerRule
  source: string
  revision?: string
  preferencesId?: string
  mount: MountSimulator
}

export type SimulatorModule = { mount: MountSimulator } | { versions: readonly [RuleVersion, ...RuleVersion[]] }

export type Game = {
	id: string
	name: string
	category: Category
	description: string
	source: string
	aliases?: string[]
	art: 'cards' | 'slots' | 'fish' | 'wheel' | 'patti' | 'football' | { symbol: string }
	load?: () => Promise<SimulatorModule>
} & (
	| { id: RoomRuleId; screenMode: 'room'; roomPlay: RoomPlayType }
	| { screenMode: 'full'; roomPlay?: never }
)

export const games: readonly Game[] = [
	{
		id: 'dragon-tiger', name: '龙虎斗', category: 'card', screenMode: 'room', roomPlay: 'round', art: 'cards',
		description: '比较龙、虎两方的牌面点数，观察胜负与和局的分布。',
		source: 'chatbar_game/games/dragontiger/index.js',
		load: () => import('./dragon-tiger/simulator')
	},
	{
		id: 'fruit-seven', name: '77 水果机', category: 'reels', screenMode: 'room', roomPlay: 'round', art: 'slots',
		description: '查看水果机的开奖结果，分析中奖频率与返还率。',
		aliases: ['七七水果机', 'fruit77'],
		source: 'chatbar_game/games/fruitseven/index.js',
	},
	{
		id: 'fishing', name: '捕鱼', category: 'arcade', screenMode: 'room', roomPlay: 'instant', art: 'fish',
		description: '按鱼种统计捕获与消耗，分档观察水池余额和水池 RTP。',
		source: 'chatbar_game/games/fishing/index.js',
		load: () => import('./fishing/simulator'),
	},
	{
		id: 'roulette', name: '轮盘', category: 'reels', screenMode: 'room', roomPlay: 'round', art: 'wheel',
		description: '按转盘结果统计命中次数，比较不同投注的回报。',
		source: 'chatbar_game/games/roulette/index.js'
	},
	{
		id: 'patti', name: '三张牌', category: 'card', screenMode: 'room', roomPlay: 'round', art: 'patti',
		description: '观察三张牌的牌型分布，比较各位置的胜出次数。',
		source: 'chatbar_game/games/patti/index.js'
	},
	{
		id: 'penalty-kick', name: '点球大战', category: 'sport', screenMode: 'room', roomPlay: 'round', art: 'football',
		description: '汇总点球开奖结果，查看不同投注选项的派彩表现。',
		source: 'chatbar_game/games/penaltykick/index.js'
	},
	{
		id: 'fruit', name: '水果机', category: 'reels', screenMode: 'room', roomPlay: 'round', art: { symbol: '🍒' },
		description: '每期开出一种水果，命中后按对应倍数派彩。',
		source: 'chatbar_game/games/fruit/index.js'
	},
	{
		id: 'fruitcrazy', name: '疯狂水果机', category: 'reels', screenMode: 'room', roomPlay: 'round', art: { symbol: '🍉' },
		aliases: ['crazyFruit'],
		description: '除单个水果外，两种组合结果还可让多个投注位同时中奖。',
		source: 'chatbar_game/games/fruitcrazy/index.js'
	},
	{
		id: 'fruitparty', name: '水果派对', category: 'reels', screenMode: 'room', roomPlay: 'round', art: { symbol: '🍇' },
		description: '转盘配合老虎机开奖，可追加水果、翻倍或触发奖池大奖。',
		source: 'chatbar_game/games/fruitparty/index.js'
	},
	{
		id: 'greedylion', name: '贪心的狮子', category: 'draw', screenMode: 'room', roomPlay: 'round', art: { symbol: '🦁' },
		description: '押食物后等待开奖，沙拉和披萨分别对应一组中奖位置。',
		source: 'chatbar_game/games/greedylion/index.js'
	},
	{
		id: 'bounty', name: '赏金', category: 'reels', screenMode: 'room', roomPlay: 'round', art: { symbol: '🏎️' },
		aliases: ['赛车水果机'],
		description: '赛车主题水果机按中奖编号和对应倍数结算。',
		source: 'chatbar_game/games/bounty/index.js'
	},
	{
		id: 'pirateloot', name: '海盗寻宝', category: 'draw', screenMode: 'room', roomPlay: 'round', art: { symbol: '🏴‍☠️' },
		description: '选寻宝编号，押中本期开奖号码时按该编号的倍数派彩。',
		source: 'chatbar_game/games/pirateloot/index.js'
	},
	{
		id: 'zoopark', name: '动物园', category: 'draw', screenMode: 'room', roomPlay: 'round', art: { symbol: '🦒' },
		description: '可以开出单个中奖位置，也可以由多个位置同时获奖。',
		source: 'chatbar_game/games/zoopark/index.js'
	},
	{
		id: 'dice', name: '骰子', category: 'draw', screenMode: 'room', roomPlay: 'round', art: { symbol: '🎲' },
		description: '三颗骰子共同决定大小、单双和豹子的投注结果。',
		source: 'chatbar_game/games/dice/index.js'
	},
	{
		id: 'magiccard', name: '魔法卡', category: 'card', screenMode: 'room', roomPlay: 'round', art: { symbol: '🃏' },
		description: '选择卡牌，每期翻开一张，押中时按这张牌的倍数派彩。',
		source: 'chatbar_game/games/magiccard/index.js'
	},
	{
		id: 'racing', name: '跑马', category: 'sport', screenMode: 'room', roomPlay: 'round', art: { symbol: '🏇' },
		description: '同一场比赛有两种玩法，分别押所选马夺冠或未夺冠。',
		source: 'chatbar_game/games/racing/index.js'
	},
	{
		id: 'lottery', name: '彩票', category: 'draw', screenMode: 'room', roomPlay: 'round', art: { symbol: '🎟️' },
		description: '在黄、绿、红三行选号，三行都命中即可中奖。',
		source: 'chatbar_game/games/lottery/index.js'
	},
	{
		id: 'battle', name: '大逃杀', category: 'arcade', screenMode: 'full', art: { symbol: '🏰' },
		aliases: ['battleRoyale'],
		description: '在八个房间中选一个躲藏，杀手进入的房间决定本期输赢。',
		source: 'chatbar_game/games/battle/index.js'
	},
	{
		id: 'monkey', name: '斗猿场', category: 'arcade', screenMode: 'full', art: { symbol: '🐒' },
		aliases: ['逃亡猴子', 'escapeMonkey'],
		description: '猴子每期冲进十四个房间中的一个，其余房间里的玩家获奖。',
		source: 'chatbar_game/games/monkey/index.js'
	},
	{
		id: 'rocket', name: '火箭', category: 'arcade', screenMode: 'room', roomPlay: 'special', art: { symbol: '🚀' },
		aliases: ['crash'],
		description: '起飞后倍数逐渐上升，在爆炸前收取奖励。',
		source: 'chatbar_game/games/rocket/index.js'
	},
	{
		id: 'warcraft', name: '魔兽争霸', category: 'arcade', screenMode: 'full', art: { symbol: '🐉' },
		aliases: ['魔兽'],
		description: '多人攻击同一只怪物，击败后按个人积分占比分配奖励。',
		source: 'chatbar_game/games/warcraft/index.js'
	},
	{
		id: 'jurassic', name: '侏罗纪', category: 'arcade', screenMode: 'room', roomPlay: 'instant', art: { symbol: '🦖' },
		description: '不同恐龙有各自的命中概率和奖励倍数，每次攻击单独结算。',
		source: 'chatbar_game/games/jurassic/index.js',
		load: () => import('./jurassic/simulator'),
	},
	{
		id: 'plinko', name: '弹珠', category: 'arcade', screenMode: 'room', roomPlay: 'instant', art: { symbol: '🔴' },
		description: '每颗弹珠按资金账户对应的概率表抽取奖励倍数。',
		source: 'chatbar_game/games/plinko/index.js',
		load: () => import('./plinko/simulator'),
	},
	{
		id: 'billiard', name: '台球', category: 'sport', screenMode: 'room', roomPlay: 'instant', art: { symbol: '🎱' },
		aliases: ['台球黑八'],
		description: '选择球洞和投注档位，每一杆单独判定是否进球。',
		source: 'chatbar_game/games/billiard/index.js',
		load: () => import('./billiard/simulator'),
	},
	{
		id: 'chickenrun', name: '小鸡快跑', category: 'arcade', screenMode: 'room', roomPlay: 'special', art: { symbol: '🐥' },
		description: '逐条穿过车道，可提前收取奖励，发生碰撞则本局结束。',
		source: 'chatbar_game/games/chickenrun/index.js'
	},
	{
		id: 'fruitslots', name: '777 老虎机', category: 'reels', screenMode: 'room', roomPlay: 'instant', art: 'slots',
		aliases: ['slot777'],
		description: '每次转动独立结算，水果组合对应不同的奖励倍数。',
		source: 'chatbar_game/games/fruitslots/index.js',
		load: () => import('./fruitslots/simulator'),
	},
	{
		id: 'oceanslot', name: '海洋老虎机', category: 'reels', screenMode: 'room', roomPlay: 'instant', art: { symbol: '🐚' },
		description: '按五列海洋符号检查中奖线，并累加各条线的奖金。',
		source: 'chatbar_game/games/oceanslot/index.js',
		load: () => import('./oceanslot/simulator'),
	},
	{
		id: 'yummyslot', name: '美味老虎机', category: 'reels', screenMode: 'room', roomPlay: 'instant', art: { symbol: '🍰' },
		description: '基础旋转可触发免费旋转或奖池奖励。',
		source: 'chatbar_game/games/yummyslot/index.js',
		load: () => import('./yummyslot/simulator'),
	},
	{
		id: 'emperorslot', name: '帝王老虎机', category: 'reels', screenMode: 'room', roomPlay: 'instant', art: { symbol: '👑' },
		description: '五列均出现免费符号时进入八次免费旋转，中奖可提升奖励倍数。',
		source: 'chatbar_game/games/emperorslot/index.js',
		load: () => import('./emperorslot/simulator'),
	},
]

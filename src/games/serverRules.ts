import { description as dragonTiger } from './dragon-tiger/description'
import { description as fruitSeven } from './fruit-seven/description'
import { description as fishing } from './fishing/description'
import { description as roulette } from './roulette/description'
import { description as patti } from './patti/description'
import { description as penaltyKick } from './penalty-kick/description'
import { description as fruit } from './fruit/description'
import { description as fruitcrazy } from './fruitcrazy/description'
import { description as fruitparty } from './fruitparty/description'
import { description as greedylion } from './greedylion/description'
import { description as bounty } from './bounty/description'
import { description as pirateloot } from './pirateloot/description'
import { description as zoopark } from './zoopark/description'
import { description as dice } from './dice/description'
import { description as magiccard } from './magiccard/description'
import { description as racing } from './racing/description'
import { description as lottery } from './lottery/description'
import { description as rocket } from './rocket/description'
import { description as jurassic } from './jurassic/description'
import { description as plinko } from './plinko/description'
import { description as billiard } from './billiard/description'
import { description as chickenrun } from './chickenrun/description'
import { description as fruitslots } from './fruitslots/description'
import { description as oceanslot } from './oceanslot/description'
import { description as yummyslot } from './yummyslot/description'
import { description as emperorslot } from './emperorslot/description'

// 根据 chatbar_game 服务端的下注入口、开奖函数和结算配置整理。
export const serverRevision = '42f170a4dba8'

export interface RuleTable {
  title: string
  columns: string[]
  rows: (string | number)[][]
}

export interface ServerRule {
  bet: string
  draw: string
  payout: string
  guard?: string
  simulation?: string
  timing?: string
  limit?: string
  flower: number[]
  gold?: number[]
  multiple?: boolean
  relatedFiles?: string[]
  tables?: RuleTable[]
}

export const serverRules = {
  'dragon-tiger': dragonTiger,
  'fruit-seven': fruitSeven,
  'fishing': fishing,
  'roulette': roulette,
  'patti': patti,
  'penalty-kick': penaltyKick,
  'fruit': fruit,
  'fruitcrazy': fruitcrazy,
  'fruitparty': fruitparty,
  'greedylion': greedylion,
  'bounty': bounty,
  'pirateloot': pirateloot,
  'zoopark': zoopark,
  'dice': dice,
  'magiccard': magiccard,
  'racing': racing,
  'lottery': lottery,
  'rocket': rocket,
  'jurassic': jurassic,
  'plinko': plinko,
  'billiard': billiard,
  'chickenrun': chickenrun,
  'fruitslots': fruitslots,
  'oceanslot': oceanslot,
  'yummyslot': yummyslot,
  'emperorslot': emperorslot,
} satisfies Record<string, ServerRule>

export type RoomRuleId = keyof typeof serverRules

import type { ServerRule } from '../serverRules'

export const description = {
  bet: "每笔押小、大、单、豹子或双。",
  timing: "第 24 秒封盘，第 25 秒开奖。",
  draw: "独立掷三颗六面骰。先判三颗是否相同，否则再用点数和判断大小与单双。",
  payout: "非豹子时，点数和 4～10 为小、11～17 为大，大小和单双命中均返 2 倍。开豹子时只支付豹子注，返 30 倍。",
  guard: "资金账户余额须高于 1,000 才开奖。",
  flower: [10000, 100000, 1000000, 10000000],
  gold: [100, 1000, 10000, 50000],
  limit: "每人每期累计上限为 6,000 万金币或 10 万钻石。",
} satisfies ServerRule

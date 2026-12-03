import type { ServerRule } from '../serverRules'

export const description = {
  bet: "可押 0、三个号码区（1～12、13～24、25～36）、单、双、红或黑。",
  timing: "第 24 秒封盘，第 25 秒开奖。",
  draw: "在 0～36 中按权重抽一个号码。0 的权重为 2.44，1～36 各为 2.71，总权重为 100。",
  payout: "押中 0 返 36 倍，押中号码区返 3 倍，押中单双或红黑返 2 倍。开 0 时只支付押 0 的投注。",
  guard: "资金账户余额须高于 1,000 才开奖。",
  flower: [10000, 100000, 1000000, 10000000],
  gold: [100, 1000, 10000, 50000],
  limit: "每人每期累计上限为 5,000 万金币或 10 万钻石。",
} satisfies ServerRule

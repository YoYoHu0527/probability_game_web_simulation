import type { ServerRule } from '../serverRules'

export const description = {
  bet: "仅金币场。黄、绿、红三行各选 1～10 个号码，号码范围 0～9。每人每期提交一次，投注额＝三行所选个数相乘 × 10,000。",
  timing: "第 34 秒封盘，第 35 秒开奖。",
  draw: "每一行独立等概率开出 0～9 的一个整数，按颜色逐行核对。",
  payout: "三行都选中各自的开奖号码，整单固定派 900 万金币。例：各行分别选 2、3、1 个号码，花费 6 万，命中时仍派 900 万。",
  guard: "投注时资金账户余额须高于 100,000，开奖时须高于 10,000。",
  flower: [10000],
} satisfies ServerRule

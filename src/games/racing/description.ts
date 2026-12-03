import type { ServerRule } from '../serverRules'

export const description = {
  bet: "从六匹马中选一匹，同时选择基础或娱乐玩法。两个房间共用同一期冠军。",
  timing: "第 37 秒封盘开奖，第 48 秒结束本期。",
  draw: "等概率抽取 1～6 的一个编号作为冠军，每匹马胜率 1/6。",
  payout: "基础玩法押中冠军，派彩＝投注额 × 98% × 6。娱乐玩法押的马未夺冠时返 1.17 倍。例如投注 1,000，两种玩法中奖分别得 5,880 或 1,170。",
  guard: "服务端同时检查两个房间的预计派彩及基础场抽成，资金账户余额检查未通过时暂停开奖。",
  flower: [1000, 10000, 100000, 1000000],
  gold: [100, 1000, 10000],
  limit: "已投满 500 万金币或 10 万钻石后停止接受该玩家本期的追加投注。服务端按追加前的累计额校验。",
  relatedFiles: ["games/racing/bet.js", "games/racing/config.js"],
} satisfies ServerRule

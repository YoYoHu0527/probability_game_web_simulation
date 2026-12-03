import type { ServerRule } from '../serverRules'
import { defaults, dinosaurs } from './config'

export const description = {
  bet: '每注从当前币种的档位中选一个金额，指定 1～15 号中的一只恐龙。贝壳场没有开放投注档位。',
  draw: '按所选恐龙的固定命中率独立开奖。服务端将 32 位随机整数换算为 0～100 的数，数值小于或等于配置概率时命中。',
  payout: '每次扣一注，命中返投注额 × 恐龙倍数，未中返 0。27 号资金账户的净变化为投注额减去派彩。',
  guard: '玩家余额至少能支付本注，27 号资金账户对应币种的余额须高于 100,000。',
  simulation: '网页以种子随机数复现开奖，用模拟余额逐笔记账。线上还处理用户请求、同一玩家同一目标的并发锁（200 毫秒）、数据库事务、账单和结算通知。',
  flower: defaults.stakes.flower,
  gold: defaults.stakes.gold,
  tables: [{
    title: '各类恐龙的固定概率',
    columns: ['目标编号', '命中率（%）', '派彩倍数'],
    rows: dinosaurs.map(d => [d.id, d.probability.toFixed(2), d.multiplier]),
  }],
} satisfies ServerRule

export const trialDescription: ServerRule = {
  ...description,
  bet: '从当前币种的档位中选择金额，可以指定恐龙，也可以每注等概率随机选择一只。',
  draw: '本注命中率 = 目标恐龙的基础命中率 × 命中率系数 ÷ 100。系数默认 100，可从 0 调至 200。',
  simulation: '系数调整从下一注开始生效。使用固定种子和相同操作可复现试算结果。',
  tables: description.tables.map(table => ({ ...table, title: '各类恐龙的基础概率（调整系数前）' })),
}

import { createSimulator } from '../instant/simulator'
import { shotDetails, nextShotMetric } from './chart'
import { rules } from './rules'
import { defaults, diamondFish, fishDefaults as f } from './config'
import { selectField } from '../instant/settings'

export const mount = createSimulator({
  rules,
  betDetails: shotDetails,
  nextBetMetric: nextShotMetric,
  defaults,
  tuning: [
    ['rtp', '水池基础 RTP（%）', f.rtp * 100, 0, 100, 0.1],
    ['credit', '周转额度（注）', f.poolCreditBets, 0, 10000],
    ['influence', '水位影响（%）', f.poolInfluence * 100, 0, 100],
    ['segment', '个人分段（炮）', f.segmentLength, 1, 10000],
    ['recovery', '分段亏损恢复 RTP（%）', f.personalRecoveryRtp * 100, 0, 100],
    ['beginner', '新手期（炮）', f.beginnerRounds, 0, 10000],
    ['boost', '新手或严重亏损增益（%）', f.personalBoost * 100, 0, 300],
    ['buffer', '个人盈利缓冲（注）', f.personalProfitBufferBets, 0, 10000],
    ['correction', '个人纠偏（注）', f.personalRecoveryBets, 1, 10000],
    ['pity', '保底间隔系数', f.pityIntervalFactor, 0.1, 100, 0.1],
    ['interval', '回注间隔（炮）', f.poolReinjectInterval, 1, 100000],
    ['reinject', '抽水回注比例（%）', f.poolReinjectRatio * 100, 0, 100]
  ],
  pool: { kind: 'stake', startBets: f.poolStartBets, baseBets: f.poolBaseBets },
  extraFields: selectField('target', '目标鱼', [[0, '随机鱼种'], ...diamondFish.map(({ id }): [number, string] => [id, id + ' 号鱼'])], defaults.target),
})

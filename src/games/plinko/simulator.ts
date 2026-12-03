import { createSimulator } from '../instant/simulator'
import { defaults, plinkoTables } from './config'
import { rules } from './rules'
import { numbered, selectField, sequence } from '../instant/settings'

export const mount = createSimulator({
  rules,
  defaults,
  tuning: [['thresholdScale', '三档切换门槛系数（%）', defaults.thresholdScalePercent, 0, 1000, 0.1]],
  showFees: true,
  extraFields: selectField('target', '弹珠玩法', numbered(sequence(plinkoTables.length)), defaults.target),
})

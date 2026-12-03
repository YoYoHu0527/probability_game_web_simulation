import { createSimulator } from '../instant/simulator'
import { defaults } from './config'
import { rules } from './rules'

export const mount = createSimulator({
  rules,
  defaults,
  tuning: [['blankWeight', '无奖格数系数（%）', defaults.blankWeightPercent, 0, 1000, 0.1]],
})

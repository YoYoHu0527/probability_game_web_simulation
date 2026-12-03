import { createSimulator } from '../instant/simulator'
import { rules } from './rules'
import { defaults, dinosaurs } from './config'
import { selectField } from '../instant/settings'

export const mount = createSimulator({
  rules,
  defaults,
  tuning: [['chance', '基础命中率系数（%）', defaults.chancePercent, 0, 200, 0.1]],
  extraFields: selectField('target', '目标恐龙', [[0, '随机恐龙'], ...dinosaurs.map(d => [d.id, d.name] as [number, string])], defaults.target),
})

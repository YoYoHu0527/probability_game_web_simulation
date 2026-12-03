import { createSimulator } from '../instant/simulator'
import { defaults } from './config'
import { rules } from './rules'

export const mount = createSimulator({
  rules,
  defaults,
  tuning: [['redraw', '首盘重抽门槛（整盘倍数）', defaults.redrawMultiplier, 0, 1000]],
})

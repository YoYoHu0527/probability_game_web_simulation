import { createSimulator } from '../instant/simulator'
import { defaults } from './config'
import { rules } from './rules'

export const mount = createSimulator({
  rules,
  defaults,
  tuning: [['freeCount', '触发时赠送旋转数', defaults.freeCount, 1, 30]],
  showFreeSpins: true,
})

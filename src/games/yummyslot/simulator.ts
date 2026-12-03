import { createSimulator } from '../instant/simulator'
import { defaults, yummy } from './config'
import { rules } from './rules'
import { numbered, selectField, sequence } from '../instant/settings'

export const mount = createSimulator({
  rules,
  defaults,
  tuning: [['redraw8', '8 线重抽门槛', defaults.redraw8, 0, 10000], ['redraw9', '9 线重抽门槛', defaults.redraw9, 0, 10000]],
  showFreeSpins: true,
  pool: { kind: 'jackpot', initialBalance: defaults.jackpotStart },
  stakeLabel: '每线金额',
  extraFields: selectField('lines', '投注线数', numbered(sequence(yummy.lines.length)), defaults.lines),
})

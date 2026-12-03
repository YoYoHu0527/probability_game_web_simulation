import { createSimulator } from '../instant/simulator'
import { defaults, billiardLow } from './config'
import { rules } from './rules'
import { numbered, selectField } from '../instant/settings'

export const mount = createSimulator({
  rules,
  defaults,
  tuning: [['threshold', '高余额表切换金额', defaults.highTableBalance, 0, 1e12, 1, true]],
  showFees: true,
  extraFields: selectField('target', '球洞', numbered(billiardLow.map(hole => hole.id)), defaults.target) +
    (['flower', 'gold'] as const).map(cur => '<span data-currency="' + cur + '">' + selectField('rate-' + cur, '加注倍率',
      numbered(defaults.rates[cur])) + '</span>').join(''),
})

import type { RuleVersion } from '../registry'
import { serverRevision } from '../serverRules'
import { createSimulator } from '../instant/simulator'
import { selectField } from '../instant/settings'
import { defaults, dinosaurs } from './config'
import { description, trialDescription } from './description'
import { fixedRules, rules } from './rules'

const targets: [number, string][] = dinosaurs.map(d => [d.id, d.name])

export const versions = [
  {
    id: 'fixed', label: '服务端原版 · 固定概率', description, revision: serverRevision,
    source: 'chatbar_game/games/jurassic/index.js',
    mount: createSimulator({
      rules: fixedRules, defaults, tuning: [],
      extraFields: selectField('target', '目标恐龙', targets, defaults.target),
    }),
  },
  {
    id: 'chance', label: '网页试算 · 命中率系数', description: trialDescription,
    source: 'probability_game_web_simulation/src/games/jurassic/rules.ts',
    preferencesId: 'jurassic', // Preserve settings from the original tunable simulator.
    mount: createSimulator({
      rules, defaults,
      tuning: [['chance', '基础命中率系数（%）', defaults.chancePercent, 0, 200, 0.1]],
      extraFields: selectField('target', '目标恐龙', [[0, '随机恐龙'], ...targets], defaults.target),
    }),
  },
] satisfies [RuleVersion, ...RuleVersion[]]

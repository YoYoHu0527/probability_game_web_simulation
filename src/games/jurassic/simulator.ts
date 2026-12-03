import { readPreferences, savePreferences } from '../../preferences'
import type { RuleVersion } from '../registry'
import { serverRevision } from '../serverRules'
import { createSimulator } from '../instant/simulator'
import { selectField } from '../instant/settings'
import { defaults, dinosaurs } from './config'
import { description, trialDescription } from './description'
import { fixedRules, hitPercent, rules as rtpRules } from './rules'

const targets: [number, string][] = dinosaurs.map(d => [d.id, d.name])
const percent = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 4 })
const maxRtp = 100 * Math.min(...dinosaurs.map(d => d.multiplier))
const trial = createSimulator({
  rules: rtpRules, defaults,
  tuning: [['rtp', '目标 RTP（%）', defaults.targetRtpPercent, 0, maxRtp, 0.01]],
  extraFields: selectField('target', '目标恐龙', [[0, '随机恐龙'], ...targets], defaults.target),
})

function migrateChanceSetting(id: string) {
  const scope = 'game.' + id
  const saved = readPreferences(scope)
  if (saved.chance === undefined) return
  // Dropping the old key also prevents a later reset from importing it again.
  const changes: Record<string, string | undefined> = { chance: undefined }
  const chance = Number(saved.chance)
  if (saved.rtp === undefined && typeof saved.chance === 'string' && saved.chance.trim() && Number.isFinite(chance) && chance >= 0 && chance <= 200) {
    const target = Number(saved.target ?? defaults.target)
    const dino = dinosaurs[target - 1] ?? dinosaurs[defaults.target - 1]
    const baseRtp = target === 0
      ? dinosaurs.reduce((total, d) => total + d.probability * d.multiplier, 0) / dinosaurs.length
      : dino.probability * dino.multiplier
    changes.rtp = (baseRtp * chance / 100).toFixed(2)
  }
  savePreferences(scope, changes)
}

function mountTrial(host: HTMLElement, id: string) {
  migrateChanceSetting(id)
  const session = trial(host, id)
  const rtp = host.querySelector<HTMLInputElement>('[name="rtp"]')!
  const target = host.querySelector<HTMLSelectElement>('[name="target"]')!
  function showChances() {
    if (!rtp.validity.valid) return
    let total = 0
    for (const dino of dinosaurs) {
      const chance = hitPercent(rtp.valueAsNumber, dino.multiplier)
      target.options[dino.id].textContent = dino.name + ' · ' + percent.format(chance) + '%'
      total += chance
    }
    target.options[0].textContent = '随机恐龙 · 平均 ' + percent.format(total / dinosaurs.length) + '%'
  }
  rtp.addEventListener('change', showChances)
  for (const reset of host.querySelectorAll('[data-defaults], [data-reset-settings]')) reset.addEventListener('click', showChances)
  showChances()
  return session
}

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
    id: 'chance', label: '网页试算 · 目标 RTP', description: trialDescription,
    source: 'probability_game_web_simulation/src/games/jurassic/rules.ts',
    preferencesId: 'jurassic',
    mount: mountTrial,
  },
] satisfies [RuleVersion, ...RuleVersion[]]

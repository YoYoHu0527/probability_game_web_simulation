import { minimumBalanceMessage, type InstantRules, type Random, type Wallet } from '../instant/types'
import { defaults, dinosaurs } from './config'

function resolveShot(stake: number, dinosaur: typeof dinosaurs[number], probability: number, random: Random) {
  const roll = Math.floor(random() * 0x100000000) / 0xffffffff * 100
  const hit = roll <= probability
  return { cost: stake, payout: hit ? stake * dinosaur.multiplier : 0, fee: 0,
    event: dinosaur.name + (hit ? ' · 命中' : ' · 未中') }
}

function checkAccount(wallet: Wallet) {
  if (wallet.system <= defaults.minimumBalance) return minimumBalanceMessage(defaults.minimumBalance)
}

export const fixedRules: InstantRules = {
  validate(wallet, { stake, target }) {
    if (!defaults.stakes[wallet.currency]?.includes(stake) || !dinosaurs[target - 1]) return '请选择有效的投注档位和目标恐龙'
  },
  settle(wallet, _player, { stake, target }, random) {
    const error = checkAccount(wallet)
    if (error) return error
    const dinosaur = dinosaurs[target - 1]
    return resolveShot(stake, dinosaur, dinosaur.probability, random)
  },
}

export const rules: InstantRules = {
  settle(wallet, _player, { stake, target, tuning }, random) {
    const error = checkAccount(wallet)
    if (error) return error
    const dinosaur = dinosaurs[(target || 1 + Math.floor(random() * dinosaurs.length)) - 1]
    return resolveShot(stake, dinosaur, dinosaur.probability * tuning.chance / 100, random)
  },
}

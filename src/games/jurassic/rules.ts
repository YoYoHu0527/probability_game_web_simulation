import { minimumBalanceMessage, type InstantRules } from '../instant/types'
import { defaults, dinosaurs } from './config'

export const rules: InstantRules = {
  settle(wallet, _player, { stake, target, tuning }, random) {
    if (wallet.system <= defaults.minimumBalance) return minimumBalanceMessage(defaults.minimumBalance)
    const dino = dinosaurs[(target || 1 + Math.floor(random() * dinosaurs.length)) - 1]
    const roll = Math.floor(random() * 4294967296) / 4294967295 * 100
    const hit = roll <= dino.probability * tuning.chance / 100
    return { cost: stake, payout: hit ? Math.round(stake * dino.multiplier) : 0, fee: 0,
      event: dino.name + (hit ? ' · 命中' : ' · 未中') }
  }
}

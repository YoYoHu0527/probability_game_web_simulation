// winIndex matches getWinIndex() in chatbar_game/tools/dragon_tiger_game.js.
export const outcomes = [1, 2, 3] as const
export type Outcome = (typeof outcomes)[number]
export const names: Record<Outcome, string> = { 1: '龙', 2: '和', 3: '虎' }
export const multiplier: Record<Outcome, number> = { 1: 2, 2: 45, 3: 2 }

export const rankCount = 13
export const redrawChance = 0.9
export const maxStake = 100_000_000

export const defaults = {
  mode: 'target',
  targetRtpPercent: 95, // 按全场投注金额加权。
  fieldStakes: { 1: 4500, 2: 1000, 3: 4500 } as Record<Outcome, number>,
  outcome: 1 as Outcome,
  stakeOptions: [100, 500, 1000, 5000], // 初始选中第一档。
  roundOptions: [10000, 100000, 1000000],
  rounds: 100000,
  seed: 2026,
  playerBalance: 100000,
  systemBalance: 1000000,
}

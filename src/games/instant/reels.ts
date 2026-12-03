import type { Random } from './types'

export interface ReelRules {
  lines: number[][]
  pay: Record<string, Record<number, number>>
  columns: { sym: string; start: number; end: number }[][]
}

export function drawBoard(rules: ReelRules, rows: number, random: Random, excluded?: string) {
  return rules.columns.map(column => Array.from({ length: rows }, () => {
    let symbol: string
    do {
      const index = Math.floor(random() * 10000)
      symbol = column.find(range => index >= range.start && index <= range.end)!.sym
    } while (excluded && symbol === excluded)
    return symbol
  }))
}

export function linePayout(rules: ReelRules, symbols: string[], first = symbols[0]) {
  let count = 1
  while (count < symbols.length && (symbols[count] === first || symbols[count] === 'W')) count++
  return rules.pay[first]?.[count] ?? 0
}

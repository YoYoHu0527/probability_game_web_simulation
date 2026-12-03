import { money } from '../../ui/money'

const numberFormat = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 2 })
export const format = (n: number) => numberFormat.format(n)
export function numberField(name: string, label: string, value: number, min: number, max: number, step = 1, monetary = false) {
  const attributes = monetary ? 'type="text" inputmode="numeric" data-money'
    : 'type="number"' + (max >= 10000 ? ' data-no-stepper' : '')
  return `<label class="dt-label">${label}<input ${attributes} required name="${name}" value="${value}" min="${min}" max="${max}" step="${step}"></label>`
}
export function selectField(name: string, label: string, options: [string | number, string][], value?: string | number) {
  return `<label class="dt-label">${label}<select name="${name}">${options.map(([id, title]) =>
    `<option value="${id}"${value === id ? ' selected' : ''}>${title}</option>`).join('')}</select></label>`
}
export const sequence = (count: number) => Array.from({ length: count }, (_, i) => i + 1)
export const numbered = (values: number[]): [number, string][] => values.map(n => [n, money(n)])
export const playerOptions = (count: number): [number, string][] => sequence(count).map(n => [n, '玩家 ' + n])
export type Parameter = [name: string, label: string, value: number, min: number, max: number, step?: number, monetary?: boolean]

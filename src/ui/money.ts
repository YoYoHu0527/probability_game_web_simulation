const grouped = new Intl.NumberFormat('zh-CN', { useGrouping: true, maximumFractionDigits: 2 })
const exact = new Intl.NumberFormat('zh-CN', { useGrouping: true, maximumFractionDigits: 12 })
const whole = new Intl.NumberFormat('zh-CN', { useGrouping: true, maximumFractionDigits: 0 })

export function money(value: number) {
  return Number.isFinite(value) ? grouped.format(value) : '—'
}

// Use whole currency units on a wide axis and retain precision when neighbouring ticks are close.
export function moneyTick(value: number, step: number) {
  if (step >= 1) return whole.format(value)
  return step >= .01 ? money(value) : exact.format(value)
}

export const signedMoney = (value: number) => (value > 0 ? '+' : '') + money(value)
export const moneyTitle = (value: number) => '<span title="' + exact.format(value) + '">' + money(value) + '</span>'

export function numericValue(field: HTMLInputElement | HTMLSelectElement) {
  if (!field.hasAttribute('data-money')) return Number(field.value)
  const raw = field.value.trim().replaceAll('，', ',')
  // Accept both pasted grouped amounts and the exponential values saved by earlier releases.
  if (!/^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(raw)) return NaN
  return Number(raw.replaceAll(',', ''))
}

export function validateMoney(input: HTMLInputElement) {
  const amount = numericValue(input)
  const min = Number(input.min), max = Number(input.max)
  const valid = Number.isSafeInteger(amount) && amount >= min && amount <= max
  input.setCustomValidity(valid ? '' : '请输入 ' + whole.format(min) + ' 至 ' + whole.format(max) + ' 之间的整数。')
  return valid
}

export function bindMoneyInputs(container: HTMLElement) {
  const inputs = container.querySelectorAll<HTMLInputElement>('input[data-money]')
  function display(input: HTMLInputElement) {
    if (validateMoney(input)) input.value = whole.format(numericValue(input))
  }
  for (const input of inputs) {
    function groupWhileTyping() {
      const raw = input.value
      const digits = raw.replace(/[,，]/g, '')
      if (!/^\d+$/.test(digits) || !Number.isSafeInteger(Number(digits))) return
      const formatted = whole.format(Number(digits))
      if (formatted === raw) return
      // Anchor the caret to the digits on its right, even when a separator is added or removed.
      let remaining = raw.slice(input.selectionStart ?? raw.length).replace(/[,，]/g, '').length
      let caret = formatted.length
      while (remaining > 0 && caret > 0) {
        if (formatted[--caret] !== ',') remaining--
      }
      input.value = formatted
      input.setSelectionRange(caret, caret)
    }
    input.addEventListener('beforeinput', event => {
      const caret = input.selectionStart
      if (caret === null || caret !== input.selectionEnd) return
      // Deleting at a separator should remove a digit instead of reinserting the same comma.
      if (event.inputType === 'deleteContentBackward' && input.value[caret - 1] === ',') input.setSelectionRange(caret - 2, caret)
      if (event.inputType === 'deleteContentForward' && input.value[caret] === ',') input.setSelectionRange(caret, caret + 2)
    })
    input.addEventListener('input', event => {
      if (!(event instanceof InputEvent && event.isComposing)) groupWhileTyping()
    }, { capture: true })
    input.addEventListener('compositionend', groupWhileTyping)
    input.addEventListener('blur', () => display(input))
  }
  const refresh = () => inputs.forEach(display)
  refresh()
  return refresh
}

export const seedModeField = '<label class="dt-label">种子模式<select name="seed-mode"><option value="fixed">固定种子</option><option value="random">随机种子</option></select></label>'

export function bindSeed(container: HTMLElement) {
  const mode = container.querySelector<HTMLSelectElement>('[name="seed-mode"]')!
  const input = container.querySelector<HTMLInputElement>('[name="seed"]')!
  let manual = input.value
  function next() {
    if (mode.value === 'random') input.value = String(crypto.getRandomValues(new Uint32Array(1))[0])
    return input.valueAsNumber
  }
  function sync() {
    const random = mode.value === 'random'
    if (random && !input.readOnly) { manual = input.value; next() }
    if (!random && input.readOnly) input.value = manual
    input.readOnly = random
    input.title = random ? '自动生成，可复制此数值用于固定种子复现' : '相同种子和操作可复现结果'
  }
  mode.addEventListener('change', sync)
  sync()
  return {
    next,
    reset() { input.readOnly = false; manual = input.value; sync() },
  }
}

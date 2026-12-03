import './simulatorLayout.css'

export function mountSimulatorLayout(host: HTMLElement, settings: string, results: string, variant = '') {
  host.innerHTML = `<div class="dt-sim sim-layout ${variant}">
    <aside class="sim-settings" aria-label="模拟设置">
      <h3 class="sim-settings-heading">模拟设置</h3>
      <button type="button" class="sim-settings-toggle" aria-expanded="false" aria-controls="sim-settings-body">模拟设置</button>
      <div id="sim-settings-body" class="sim-settings-body">${settings}</div>
    </aside>
    <div class="sim-results">${results}</div>
  </div>`
  const toggle = host.querySelector<HTMLButtonElement>('.sim-settings-toggle')!
  toggle.onclick = () => toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') === 'false'))
}

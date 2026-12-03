import type { RuleVersion, SimulatorSession } from '../games/registry'
import { readPreferences, savePreferences } from '../preferences'
import { ruleContents } from './serverRulePanel'

export function mountRuleVersions(section: HTMLElement, simulator: HTMLElement, gameId: string, versions: readonly RuleVersion[]) {
  const scope = 'rule-version.' + gameId
  const sessions = new Map<string, { host: HTMLElement; session: SimulatorSession }>()
  const simTitle = simulator.previousElementSibling!
  section.innerHTML = '<h2 id="server-rule-title">下注与开奖规则</h2><div class="rule-versions" role="tablist" aria-label="规则版本"></div>' +
    '<div id="rule-content" role="tabpanel" tabindex="0"></div>'
  const list = section.querySelector<HTMLElement>('[role=tablist]')!
  const content = section.querySelector<HTMLElement>('[role=tabpanel]')!
  let active: RuleVersion | undefined
  const tabs = versions.map((version, index) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.id = 'rule-tab-' + version.id
    button.setAttribute('role', 'tab')
    button.setAttribute('aria-controls', content.id)
    button.textContent = version.label
    button.onclick = () => select(index)
    button.onkeydown = event => {
      const indices: Record<string, number> = { ArrowLeft: (index + versions.length - 1) % versions.length, ArrowRight: (index + 1) % versions.length,
        Home: 0, End: versions.length - 1 }
      const next = indices[event.key]
      if (next === undefined) return
      event.preventDefault()
      tabs[next].focus()
      select(next)
    }
    list.append(button)
    return button
  })

  function select(index: number) {
    const version = versions[index]
    if (version === active) return
    if (active) sessions.get(active.id)?.session.pause?.()
    let cached = sessions.get(version.id)
    if (!cached) {
      const host = document.createElement('div')
      simulator.replaceChildren(host)
      const session = version.mount(host, version.preferencesId ?? gameId + '.' + version.id)
      cached = { host, session }
      sessions.set(version.id, cached)
    } else simulator.replaceChildren(cached.host)

    active = version
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index))
      tab.tabIndex = i === index ? 0 : -1
    })
    content.setAttribute('aria-labelledby', tabs[index].id)
    content.innerHTML = ruleContents(version.description, version.source, version.revision)
    simTitle.textContent = '游戏模拟 · ' + version.label
    savePreferences(scope, { selected: version.id })
  }

  const saved = readPreferences(scope).selected
  select(Math.max(0, versions.findIndex(version => version.id === saved)))
  return () => { for (const entry of sessions.values()) entry.session.dispose() }
}

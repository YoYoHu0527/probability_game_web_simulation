import { bindGameSettings, restoreGameDefaults } from '../../preferences'
import { createTrendChart } from '../../ui/trendChart'
import type { SessionDefaults } from './defaults'
import { Session, type Start } from './engine'
import { format, numbered, numberField, playerOptions, selectField, type Parameter } from './settings'
import type { Controls, Currency, InstantRules } from './types'
import '../dragon-tiger/simulator.css'
import './style.css'

const chartTitles = ['玩家余额', '系统资金账户余额', '本档资金']
const colors = ['#167361', '#496eaf', '#ac6820']

interface SimulatorOptions {
  rules: InstantRules
  defaults: SessionDefaults & { stakes: Record<Currency, number[]> }
  tuning: Parameter[]
  stakeLabel?: string
  extraFields?: string
  pool?: { kind: 'stake'; startBets: number; baseBets: number } | { kind: 'jackpot'; initialBalance: number }
  showFees?: boolean
  showFreeSpins?: boolean
}

export function createSimulator(options: SimulatorOptions) {
  return (container: HTMLElement, gameId: string) => mount(container, gameId, options)
}

function mount(container: HTMLElement, id: string, options: SimulatorOptions) {
  const { defaults, pool: poolConfig } = options
  const stakePool = poolConfig?.kind === 'stake', jackpot = poolConfig?.kind === 'jackpot'
  const stakeFields = (['flower', 'gold'] as const).map(cur =>
    '<span data-currency="' + cur + '">' + selectField('stake-' + cur, options.stakeLabel ?? '投注档位', numbered(defaults.stakes[cur])) + '</span>').join('')
  const tuningNames = options.tuning.map(([name]) => name)
  const hasPool = stakePool || jackpot
  const poolTitle = stakePool ? '本档水池余额' : '本档奖池余额'
  function chartPanel(index: number) {
    const title = index === 2 ? poolTitle : chartTitles[index]
    return `<figure class="dt-chart" data-chart="${index}" style="--series:${colors[index]}">
      <figcaption><strong>${title}走势</strong></figcaption><div class="dt-legend"><span>逐次余额</span><span>起始余额</span></div>
      <canvas tabindex="0" role="img" aria-label="${title}走势，可用左右方向键查看数值"></canvas><p class="dt-readout"></p></figure>`
  }
  container.innerHTML = `<div class="dt-sim instant-sim">
    <section class="dt-panel"><h3>模拟设置</h3><fieldset class="instant-controls"><legend>起始条件</legend><div class="dt-inputs">
      ${selectField('currency', '币种', [['flower','金币'],['gold','钻石']], defaults.currency)}
      ${numberField('players', '玩家人数', defaults.players, 1, 50)}${numberField('balance', '每位玩家起始余额', defaults.playerBalance, 0, 1e12)}
      ${numberField('system', '系统起始余额', defaults.systemBalance, 0, 1e12)}${numberField('seed', '随机种子', defaults.seed, 0, 4294967295)}
      ${stakePool ? '<span data-currency="flower">' + numberField('poolStart','各档初始水池（注）',poolConfig.startBets,0,100000) + '</span><span data-currency="flower">' + numberField('poolBase','各档基准水位（注）',poolConfig.baseBets,1,100000) + '</span>' : ''}
      ${jackpot ? numberField('jackpotStart','各档初始奖池',poolConfig.initialBalance,0,1e10) : ''}
    </div></fieldset>
    <fieldset class="instant-controls"><legend>下注与开奖</legend><div class="dt-inputs">${stakeFields + (options.extraFields ?? '')}
      ${numberField('batch','批量结算次数',defaults.batch,1,100000)}</div>
      <details class="instant-tuning"${stakePool ? ' data-currency="flower"' : ''}><summary>概率试算参数</summary>
        <p class="dt-note">初始值来自本游戏的试算配置。调整后点单次或批量结算，从下一次开奖起使用新值。</p>
        <div class="dt-inputs">${options.tuning.map(p => numberField(...p)).join('')}</div><button class="action dt-secondary" type="button" data-defaults>恢复概率默认值</button></details>
    </fieldset>
    <p class="dt-note">玩家轮流下注，共用系统资金账户。修改起始条件后，点击「重新开始」应用。</p>
    <div class="dt-actions"><button class="action" data-step>单次结算</button><button class="action" data-batch>批量结算</button>
      <button class="action dt-secondary" data-pause hidden>暂停</button><button class="action dt-secondary" data-reset-run>重新开始</button><button class="action dt-secondary" data-reset-settings>恢复全部默认参数</button></div>
    <p class="dt-message" role="status"></p></section>
    <section class="dt-panel"><div class="dt-trend-head"><h3>余额走势</h3><div class="dt-inputs">
      ${selectField('watch','观察玩家',playerOptions(50))}
      ${selectField('window','观察范围',[['all','全程'],['first','前 200 次'],['recent','最近 1,000 次']])}
    </div></div><dl class="dt-summary" data-summary></dl>
    <p class="dt-note">玩家图按所选玩家的结算次数绘制，系统图按全场结算次数绘制。${hasPool ? '资金池按投注档位单独统计。' : ''}</p>
    <div class="dt-trend-grid">${chartPanel(0)}${chartPanel(1)}${hasPool ? chartPanel(2) : ''}</div></section>
    <section class="dt-panel"><h3>最近结算</h3><div class="dt-scroll"><table class="dt-table"><thead><tr>
      <th>全场序号</th><th>玩家</th><th>开奖结果</th><th>扣注</th><th>实际入账</th><th>玩家余额</th><th>系统余额</th>
    </tr></thead><tbody></tbody></table></div></section></div>`

  const el = <T extends HTMLElement>(selector: string) => container.querySelector<T>(selector)!
  const field = (name: string) => el<HTMLInputElement | HTMLSelectElement>('[name="' + name + '"]')
  const value = (name: string) => Number(field(name).value)
  const restore = bindGameSettings(container, id)
  const headings = Array.from(container.querySelectorAll<HTMLElement>('[data-chart]'))
  const charts = headings.map(fig => createTrendChart(fig.querySelector('canvas')!, fig.querySelector('p')!))
  const events = new AbortController()
  const listen = (element: HTMLElement, type: string, action: () => void) => element.addEventListener(type, action, { signal: events.signal })
  const message = el('[role="status"]')
  const scope = el<HTMLSelectElement>('[name="watch"]')
  const batch = el<HTMLButtonElement>('[data-batch]')
  const single = el<HTMLButtonElement>('[data-step]')
  const pause = el<HTMLButtonElement>('[data-pause]')
  const resetSettings = el<HTMLButtonElement>('[data-reset-settings]')
  const reset = el<HTMLButtonElement>('[data-reset-run]')
  let frame = 0, running = false
  const currency = () => field('currency').value as Currency
  const start = (): Start => ({
    currency: currency(), seed: value('seed'), players: value('players'), balance: value('balance'), system: value('system'),
    poolStart: stakePool ? value('poolStart') : 0, poolBase: stakePool ? value('poolBase') : 1, jackpotStart: jackpot ? value('jackpotStart') : 0
  })
  function controls(): Controls {
    const get = (name: string, fallback: number) => container.querySelector('[name="' + name + '"]') ? value(name) : fallback
    return { stake: value('stake-' + currency()), target: get('target', 1), rate: get('rate-' + currency(), 1), lines: get('lines', 1),
      tuning: Object.fromEntries(tuningNames.map(name => [name, value(name)])) }
  }
  let session = new Session(options.rules, start())

  function syncCurrency() {
    container.querySelectorAll<HTMLElement>('[data-currency]').forEach(node => { node.hidden = node.dataset.currency !== currency() })
  }
  function render() {
    const { players, wallet } = session
    for (const option of Array.from(scope.options)) option.hidden = option.disabled = Number(option.value) > players.length
    if (value('watch') > players.length || !value('watch')) scope.value = '1'
    const player = players[value('watch') - 1]
    const stake = value('stake-' + wallet.currency)
    const pool = wallet.pools.get(stake)
    const stats: [string, string | number][] = [
      ['全场结算次数', session.rounds], ['全场总投注', session.bet], ['已入账派彩', session.paid],
      ['全场实测 RTP', session.bet ? (session.paid * 100 / session.bet).toFixed(2) + '%' : '—'],
      ['所选玩家余额', player.balance], ['所选玩家净盈亏', player.balance - session.start.balance],
      ['系统余额', wallet.system]
    ]
    if (options.showFees) stats.push(['累计划入利润账户', session.fees])
    if (options.showFreeSpins) stats.push(['全场免费转数', session.free], ['所选玩家剩余免费转', player.free?.left ?? 0], ['所选玩家待发奖励', player.free?.pending ?? 0])
    el('[data-summary]').innerHTML = stats.map(([label,n]) => '<div><dt>' + label + '</dt><dd>' + (typeof n === 'number' ? format(n) : n) + '</dd></div>').join('')
    const histories = [player.history, session.systemHistory]
    if (hasPool) {
      headings[2].hidden = stakePool && wallet.currency !== 'flower'
      headings[2].querySelector('strong')!.textContent = poolTitle + '走势 · ' + format(stake) + ' 档'
      histories.push(pool?.history ?? [stakePool ? session.start.poolStart * stake : session.start.jackpotStart])
    }
    const range = field('window').value
    histories.forEach((history, i) => {
      if (headings[i].hidden) return
      const end = history.length - 1
      charts[i].show({ from: range === 'recent' ? Math.max(0, end - 999) : 0, to: range === 'first' ? Math.min(200, end) : end,
        series: { color: colors[i], format, value: round => history[round], reference: () => history[0] } })
    })
    el('tbody').innerHTML = session.recent.map(r => '<tr>' +
      [r.round, r.player, r.event, r.cost, r.payout, r.balance, r.system].map(v => '<td>' + (typeof v === 'number' ? format(v) : v) + '</td>').join('') +
      '</tr>').join('') || '<tr><td colspan="7">等待首次结算</td></tr>'
  }
  function valid() {
    for (const input of container.querySelectorAll<HTMLInputElement>('input')) {
      if (!input.closest('[hidden]') && !input.checkValidity()) { input.closest('details')?.setAttribute('open',''); input.reportValidity(); return false }
    }
    return true
  }
  function lock(active: boolean) {
    running = active
    single.disabled = batch.disabled = reset.disabled = resetSettings.disabled = active
    pause.hidden = !active
    container.querySelectorAll('fieldset').forEach(group => { group.disabled = active })
  }
  function run(count: number) {
    if (running || !valid()) return
    if (JSON.stringify(start()) !== JSON.stringify(session.start)) {
      if (session.rounds) { message.textContent = '起始条件已修改，点击「重新开始」应用。'; return }
      session = new Session(options.rules, start())
    }
    const bet = controls()
    let completed = 0, lastPaint = 0
    function chunk() {
      const until = performance.now() + 12
      let reason: string | undefined
      do {
        reason = session.step(bet)
        if (reason) break
        completed++
      } while (completed < count && performance.now() < until)
      const done = !!reason || completed >= count
      if (done || performance.now() - lastPaint > 150) {
        render()
        message.textContent = (reason ? reason + '。' : '') + '本次已结算 ' + format(completed) + ' / ' + format(count) + ' 次。'
        lastPaint = performance.now()
      }
      if (done) lock(false)
      else frame = requestAnimationFrame(chunk)
    }
    lock(true)
    chunk()
  }
  listen(single, 'click', () => run(1))
  listen(batch, 'click', () => run(value('batch')))
  listen(pause, 'click', () => { cancelAnimationFrame(frame); lock(false); render(); message.textContent = '已暂停，可从当前余额继续。' })
  listen(reset, 'click', () => {
    if (!valid()) return
    session = new Session(options.rules, start())
    render()
    message.textContent = '已按当前参数回到起始余额。'
  })
  listen(el('[data-defaults]'), 'click', () => {
    restoreGameDefaults(container, id, tuningNames)
    message.textContent = '已恢复配置中的概率参数，从下次结算起生效。'
  })
  listen(resetSettings, 'click', () => {
    restoreGameDefaults(container, id)
    syncCurrency()
    if (!session.rounds) session = new Session(options.rules, start())
    render()
    message.textContent = session.rounds
      ? '已恢复全部默认参数。点击「重新开始」按默认起始条件运行。'
      : '已恢复全部默认参数。'
  })
  listen(field('currency'), 'change', syncCurrency)
  listen(container, 'change', () => {
    if (!session.rounds && valid()) session = new Session(options.rules, start())
    render()
  })
  syncCurrency()
  render()
  return () => { cancelAnimationFrame(frame); events.abort(); restore(); charts.forEach(chart => chart.dispose()) }
}

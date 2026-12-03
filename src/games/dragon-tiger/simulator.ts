import './simulator.css'
import { defaults, rankCount } from './config'
import { bindGameSettings, restoreGameDefaults } from '../../preferences'
import { bindMoneyInputs, money, numericValue } from '../../ui/money'
import { bindSeed, seedModeField } from '../../ui/seed'
import { mountSimulatorLayout } from '../../ui/simulatorLayout'
import { batchSpeedField } from '../batchSpeed'
import type { BatchCommand } from './batch.worker'
import { BalanceHistory } from './history'
import { mountTrends } from './trends'
import { multiplier, names, outcomes, playRound, probability, seededRandom,
  type BatchRequest, type BatchStats, type Bet, type Outcome } from './rules'

import { calibrate, fieldPayout, maxStake, type Scenario, type Stakes } from './calibration'

const integer = new Intl.NumberFormat('zh-CN')
const percent = new Intl.NumberFormat('zh-CN', {
  style: 'percent', minimumFractionDigits: 4, maximumFractionDigits: 4,
})
const faces: Partial<Record<number, string>> = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' }
const rank = (point: number) => faces[point] ?? String(point)

function theoryRows(scenario: Scenario | null) {
  return outcomes.map(outcome => `<tr>
    <th scope="row">${names[outcome]}</th>
    <td>${multiplier[outcome]}×</td><td>${scenario ? percent.format(scenario.distribution[outcome]) : '—'}</td>
    <td>${scenario ? percent.format(scenario.distribution[outcome] * multiplier[outcome]) : '—'}</td>
    <td data-count="${outcome}">—</td><td data-rate="${outcome}">—</td>
  </tr>`).join('')
}

export function mount(container: HTMLElement, gameId: string) {
  mountSimulatorLayout(container, `
    <section>
      <h4>批量模拟</h4>
      <form data-batch><div class="dt-inputs">
          <label class="dt-label">模拟局数<select name="rounds">
            ${defaults.roundOptions.map(n => `<option value="${n}"${n === defaults.rounds ? ' selected' : ''}>${n % 10000 === 0 ? n / 10000 + ' 万' : integer.format(n)}局</option>`).join('')}
          </select></label>
          ${batchSpeedField('round')}
          ${seedModeField}<label class="dt-label">本次种子<input data-no-stepper name="seed" type="number" min="0" max="4294967295" step="1" value="${defaults.seed}" required></label>
          <label class="dt-label">玩家起始余额<input data-money inputmode="numeric" type="text" name="player-start" min="0" max="1000000000000" step="1" value="${defaults.playerBalance}" required></label>
          <label class="dt-label">系统起始余额<input data-money inputmode="numeric" type="text" name="system-start" min="0" max="1000000000000" step="1" value="${defaults.systemBalance}" required></label>
        </div><div class="dt-actions"><button class="action" data-run>运行批量模拟</button>
          <button class="action dt-secondary" type="button" data-stop disabled>停止</button>
        </div></form>
        <p class="dt-message" data-status role="status">相同种子和设置可复现同一批结果。</p>
      <p class="dt-note">速度可随时调整。开奖与投注参数在开始下一批时生效。</p></section>
    <section>
      <h4>单项投注</h4>
      <p class="dt-note">龙、虎各自从 1 至 ${rankCount} 等概率抽取一个点数。首抽同点时按当前重抽率重抽双方各一张，最多一次。</p>
      <div class="dt-inputs"><label class="dt-label">单项模拟投注<select name="outcome">
        ${outcomes.map(id => `<option value="${id}"${id === defaults.outcome ? ' selected' : ''}>${names[id]} · ${multiplier[id]} 倍</option>`).join('')}
      </select></label>
      <label class="dt-label">单项每局金币<select name="stake">
        ${defaults.stakeOptions.map(n => `<option value="${n}">${money(n)}</option>`).join('')}
      </select></label></div></section>
    <section class="dt-tuning"><h4>全场 RTP 调控</h4>
      <div class="dt-inputs">
        <label class="dt-label">开奖规则<select name="mode"><option value="target"${defaults.mode === 'target' ? ' selected' : ''}>按目标 RTP 调概率</option><option value="server"${defaults.mode === 'server' ? ' selected' : ''}>固定重抽率</option></select></label>
        <label class="dt-label">目标全场 RTP（%）<input name="target" type="number" value="${defaults.targetRtpPercent}" min="0" step="any" required></label>
        ${outcomes.map(id => `<label class="dt-label">${names[id]} · 全场每局投注额<input data-money name="field-${id}" inputmode="numeric" type="text" min="0" max="${maxStake}" step="1" required value="${defaults.fieldStakes[id]}"></label>`).join('')}
      </div>
      <div class="dt-actions"><button type="button" class="action dt-secondary" data-reset-settings>恢复全部默认参数</button></div>
      <p class="dt-message" data-allocation></p>
      <p class="dt-message" data-calibration role="status"></p>
    </section>
    <section>
      <h4>单局发牌</h4>
        <div class="dt-hand"><span>龙<b data-dragon>—</b></span><span>虎<b data-tiger>—</b></span></div>
        <button type="button" class="action" data-deal>模拟一局</button>
        <p class="dt-message" data-round role="status">发牌后查看首抽、重抽和本局派彩。</p>
      </section>`, `
    <section class="dt-panel" data-trends></section>
    <p class="dt-note">样本玩家单独试算，使用同一批开奖结果，余额不足时停投。系统按设定的全场投注与派彩逐局记账。系统负余额表示资金缺口。</p>
    <section class="dt-panel"><h3>批量统计</h3>
      <h4>全场统计</h4><dl class="dt-summary">
          <div><dt>总投注</dt><dd data-field-staked>—</dd></div><div><dt>总派彩</dt><dd data-field-paid>—</dd></div>
          <div><dt>实测全场 RTP</dt><dd class="stat-rtp stat-value" data-field-rtp>—</dd></div>
        </dl>
        <h4>单项对照（全程下注）</h4><dl class="dt-summary">
          <div><dt>总投注</dt><dd data-staked>—</dd></div><div><dt>总派彩</dt><dd data-paid>—</dd></div>
          <div><dt>实测返还率</dt><dd class="stat-rtp stat-value" data-rtp>—</dd></div><div><dt>重抽局数</dt><dd data-redraws>—</dd></div>
        </dl></section>
    <section class="dt-panel"><h3>开奖结果分布</h3>
      <div class="dt-scroll"><table class="dt-table" aria-label="理论概率与本批实测结果">
        <thead><tr><th scope="col">结果</th><th scope="col">含本金倍数</th><th scope="col">理论概率</th>
        <th scope="col">押该项理论返还率</th><th scope="col">本批次数</th><th scope="col">实测占比</th></tr></thead>
        <tbody>${theoryRows(null)}</tbody>
      </table></div>
      <p class="dt-note">押中才派彩。返还率 = 总派彩 ÷ 总投注。每局按设定的三项金额同时计算全场派彩，所选单项另行统计。</p>
    </section>`)

  const get = <T extends HTMLElement = HTMLElement>(selector: string) => container.querySelector<T>(selector)!
  const outcome = get<HTMLSelectElement>('[name=outcome]')
  const stake = get<HTMLSelectElement>('[name=stake]')
  const rounds = get<HTMLSelectElement>('[name=rounds]')
  const speed = get<HTMLSelectElement>('[name=speed]')
  const seed = get<HTMLInputElement>('[name=seed]')
  const run = get<HTMLButtonElement>('[data-run]')
  const stop = get<HTMLButtonElement>('[data-stop]')
  const report = get('[data-status]')
  const readBet = (): Bet => ({ outcome: Number(outcome.value) as Outcome, stake: Number(stake.value) })
  const mode = get<HTMLSelectElement>('[name=mode]')
  const target = get<HTMLInputElement>('[name=target]')
  const fieldInputs = outcomes.map(id => get<HTMLInputElement>(`[name=field-${id}]`))
  const deal = get<HTMLButtonElement>('[data-deal]')
  let scenario: Scenario | null = null
  let hasBatchResults = false
  let worker: Worker | undefined
  speed.onchange = () => worker?.postMessage({ speed: Number(speed.value) } satisfies BatchCommand)
  const trends = mountTrends(get('[data-trends]'))
  const playerStart = get<HTMLInputElement>('[name=player-start]')
  const systemStart = get<HTMLInputElement>('[name=system-start]')

  let lastDealSeed: number | undefined
  let dealRandom: () => number
  deal.onclick = () => {
    if (!scenario) return
    const bet = readBet()
    if (!seed.reportValidity()) return
    const used = seeds.next()
    if (used !== lastDealSeed) {
      dealRandom = seededRandom(used)
      lastDealSeed = used
    }
    const result = playRound(bet, dealRandom, scenario.redraw)
    get('[data-dragon]').textContent = rank(result.dragon)
    get('[data-tiger]').textContent = rank(result.tiger)
    const initial = `首抽龙 ${rank(result.initialDragon)}、虎 ${rank(result.initialTiger)}`
    let action = '直接结算'
    if (result.redrawn) action = `重抽为龙 ${rank(result.dragon)}、虎 ${rank(result.tiger)}`
    else if (result.initialDragon === result.initialTiger) action = '保留首抽同点'
    get('[data-round]').textContent = `种子 ${used} · ${initial}，${action}。结果为${names[result.winner]}。模拟押${names[bet.outcome]} ${money(bet.stake)}，派彩 ${money(result.payout)}，净收益 ${money(result.payout - bet.stake)}。`
  }

  function endRun() {
    worker?.terminate()
    worker = undefined
    run.disabled = !scenario
    stop.disabled = true
  }

  function showStats(stats: BatchStats, bet: Bet, field: Scenario) {
    const staked = stats.completed * field.total
    const paid = fieldPayout(field.stakes, stats.counts)
    get('[data-field-staked]').textContent = money(staked)
    get('[data-field-paid]').textContent = money(paid)
    get('[data-field-rtp]').textContent = staked ? percent.format(paid / staked) : '—'
    const totalStaked = stats.completed * bet.stake
    get('[data-staked]').textContent = money(totalStaked)
    get('[data-paid]').textContent = money(stats.totalPayout)
    get('[data-rtp]').textContent = totalStaked ? percent.format(stats.totalPayout / totalStaked) : '—'
    get('[data-redraws]').textContent = integer.format(stats.redrawn)
    for (const id of outcomes) {
      get(`[data-count="${id}"]`).textContent = integer.format(stats.counts[id])
      get(`[data-rate="${id}"]`).textContent = stats.completed ? percent.format(stats.counts[id] / stats.completed) : '—'
    }
  }

  function updateRules() {
    target.disabled = mode.value === 'server'
    const amounts = fieldInputs.map(numericValue)
    const stakes: Stakes = { 1: amounts[0], 2: amounts[1], 3: amounts[2] }
    const result = calibrate(stakes, target.disabled ? null : target.valueAsNumber / 100)
    scenario = result.ok ? result : null
    run.disabled = !!worker || !scenario
    deal.disabled = !scenario
    const allocation = get('[data-allocation]')
    allocation.textContent = ''
    if (result.ok || result.reason !== 'stakes') {
      const total = stakes[1] + stakes[2] + stakes[3]
      allocation.textContent = outcomes.map(id => `${names[id]}占 ${percent.format(stakes[id] / total)}`).join(' · ')
        + `。按此分布，固定重抽率的全场理论 RTP 为 ${percent.format(fieldPayout(stakes, probability) / total)}。`
    }
    const info = get('[data-calibration]')
    info.classList.toggle('dt-invalid', !result.ok)
    if (result.ok) {
      info.textContent = `首抽同点重抽率 ${percent.format(result.redraw)} · 全场理论 RTP ${percent.format(result.expected)}。此投注分布可调范围为 ${percent.format(result.min)} 至 ${percent.format(result.max)}。`
    } else if (result.reason === 'range') {
      info.textContent = `目标超出当前投注分布的可调范围（${percent.format(result.min)} 至 ${percent.format(result.max)}）。请调整目标或投注额。`
    } else {
      info.textContent = result.reason === 'stakes'
        ? `每个投注额须为 0 至 ${money(maxStake)} 的整数，且至少一项大于 0。`
        : '请输入大于或等于 0 的有效目标百分比。'
    }
    if (!hasBatchResults) {
      get('tbody').innerHTML = theoryRows(scenario)
      for (const cell of container.querySelectorAll('dd')) cell.textContent = '—'
      report.textContent = '相同种子和设置可复现同一批结果。'
    }
    for (const card of container.querySelectorAll('[data-dragon], [data-tiger]')) card.textContent = '—'
    get('[data-round]').textContent = '发牌后查看首抽、重抽和本局派彩。'
  }
  const unbindSettings = bindGameSettings(container, gameId)
  const seeds = bindSeed(container)
  const refreshAmounts = bindMoneyInputs(container)
  get('[data-reset-settings]').onclick = () => {
    endRun()
    hasBatchResults = false
    trends.set(null)
    restoreGameDefaults(container, gameId)
    seeds.reset()
    lastDealSeed = undefined
    refreshAmounts()
    updateRules()
  }
  mode.onchange = updateRules
  for (const input of [target, ...fieldInputs]) input.oninput = updateRules
  updateRules()

  const batchForm = get<HTMLFormElement>('[data-batch]')
  batchForm.onsubmit = event => {
    event.preventDefault()
    if (worker || !scenario || !batchForm.reportValidity()) return
    const field = scenario
    const request: BatchRequest = { ...readBet(), redrawChance: field.redraw, rounds: Number(rounds.value), seed: seeds.next() }
    const history = new BalanceHistory(request, field, numericValue(playerStart), numericValue(systemStart))
    hasBatchResults = true
    get('tbody').innerHTML = theoryRows(field)
    trends.set(history)
    const label = `押${names[request.outcome]} ${money(request.stake)} · 种子 ${request.seed}`
    let completed = 0
    const statusText = (state: string) => `${state} · ${integer.format(completed)} / ${integer.format(request.rounds)} 局 · ${label}`
    const fail = () => {
      endRun()
      report.textContent = statusText('运行失败，请重试')
    }

    showStats({ completed: 0, counts: { 1: 0, 2: 0, 3: 0 }, redrawn: 0, totalPayout: 0 }, request, field)
    try {
      const active = new Worker(new URL('./batch.worker.ts', import.meta.url), { type: 'module' })
      worker = active
      run.disabled = true
      stop.disabled = false
      report.textContent = statusText('运行中')
      active.onmessage = ({ data }: MessageEvent<BatchStats & { winners: Uint8Array }>) => {
        if (worker !== active) return
        history.append(data.winners)
        trends.refresh()
        completed = data.completed
        showStats(data, request, field)
        const done = completed === request.rounds
        report.textContent = statusText(done ? '已完成' : '运行中')
        if (done) endRun()
      }
      active.onerror = active.onmessageerror = () => { if (worker === active) fail() }
      stop.onclick = () => { endRun(); report.textContent = statusText('已停止') }
      active.postMessage({ request, speed: Number(speed.value) } satisfies BatchCommand)
    } catch { fail() }
  }
  return { dispose() {
    unbindSettings()
    endRun()
    trends.dispose()
  } }
}

import { bindGameSettings, savePreferences } from '../../preferences'
import { moneyTitle } from '../../ui/money'
import { format, playerOptions, selectField } from './settings'
import type { Session } from './engine'
import type { RecordedBet, Settlement } from './types'

const pageSize = 50

export function mountSettlementTable(host: HTMLElement, getSession: () => Session, gameId: string) {
  const players = playerOptions(getSession().players.length)
  host.innerHTML = `<div class="dt-trend-head"><h3>结算记录</h3>
    ${selectField('settlement-player', '筛选玩家', [[0, '全部玩家'], ...players], 0)}</div>
    <p class="dt-note" data-count></p>
    <form class="settlement-pages" aria-label="结算记录翻页">
      <button type="button" class="action dt-secondary" data-latest>最新</button>
      <button type="button" class="action dt-secondary" data-prev>上一页</button>
      <label class="dt-label">页码<input type="number" min="1" step="1" required value="1" inputmode="numeric" data-no-stepper></label>
      <span data-pages></span><button class="action dt-secondary" type="submit">跳转</button>
      <button type="button" class="action dt-secondary" data-next>下一页</button>
      <button type="button" class="action dt-secondary" data-oldest>最早</button>
    </form>
    <div class="dt-scroll settlement-scroll"><table class="dt-table" aria-label="结算记录，最新在前"><thead><tr>
      <th>全场序号</th><th>玩家</th><th>开奖结果</th><th>扣注</th><th>实际入账</th><th>玩家余额</th><th>系统余额</th>
    </tr></thead><tbody data-recent></tbody></table></div>`
  const get = <T extends HTMLElement>(selector: string) => host.querySelector<T>(selector)!
  const filter = get<HTMLSelectElement>('[name="settlement-player"]')
  const unbind = bindGameSettings(host, gameId)
  const form = get<HTMLFormElement>('form')
  const input = get<HTMLInputElement>('input')
  const scroll = get('.settlement-scroll')
  const count = get('[data-count]'), pages = get('[data-pages]'), body = get('tbody')
  const latest = get<HTMLButtonElement>('[data-latest]'), oldest = get<HTMLButtonElement>('[data-oldest]')
  const prev = get<HTMLButtonElement>('[data-prev]'), next = get<HTMLButtonElement>('[data-next]')
  let records: readonly RecordedBet<Settlement>[] = []
  let page = 1
  let renderedEnd = -1
  // Keep the same records in view while a running batch appends new settlements.
  let snapshot: number | undefined
  const pageCount = () => Math.max(1, Math.ceil((snapshot ?? records.length) / pageSize))

  function render() {
    const total = records.length, end = (snapshot ?? total) - (page - 1) * pageSize
    const start = Math.max(0, end - pageSize)
    const newCount = total - (snapshot ?? total)
    const scope = filter.value === '0' ? '全场' : '玩家 ' + filter.value
    count.textContent = scope + ' · 共 ' + format(total) + ' 笔' + (end ? ' · 显示第 ' + format(start + 1) + '–' + format(end) + ' 笔' : '')
      + (newCount ? ' · 新增 ' + format(newCount) + ' 笔' : '')
    pages.textContent = '/ ' + format(pageCount()) + ' 页'
    input.max = String(pageCount())
    form.hidden = total <= pageSize
    latest.disabled = page === 1 && !newCount
    prev.disabled = page === 1
    next.disabled = oldest.disabled = page === pageCount()
    if (end === renderedEnd) return
    renderedEnd = end
    body.innerHTML = records.slice(start, end).reverse().map(r => `<tr>
      <td>${format(r.round)}</td><td>${r.player}</td><td>${r.event}</td>
      <td>${moneyTitle(r.cost)}</td><td>${moneyTitle(r.payout)}</td>
      <td class="stat-value stat-player">${moneyTitle(r.balance)}</td>
      <td class="stat-value stat-system">${moneyTitle(r.system)}</td></tr>`).join('')
      || '<tr><td colspan="7">' + (filter.value === '0' ? '等待首次结算' : scope + ' 尚无结算记录') + '</td></tr>'
  }

  function go(to: number, followLatest = false) {
    if (followLatest || (to === 1 && (snapshot ?? records.length) === records.length)) snapshot = undefined
    else snapshot ??= records.length
    page = to
    scroll.scrollTop = 0
    input.value = String(to)
    render()
  }
  latest.onclick = () => go(1, true)
  oldest.onclick = () => go(pageCount())
  prev.onclick = () => go(page - 1)
  next.onclick = () => go(page + 1)
  form.onsubmit = event => { event.preventDefault(); go(input.valueAsNumber) }
  form.onchange = event => event.stopPropagation()

  function refresh() {
    const session = getSession()
    const playerCount = session.players.length
    const selected = Number(filter.value)
    if (filter.length !== playerCount + 1) {
      // The first option always represents the whole room.
      while (filter.length > playerCount + 1) filter.remove(filter.length - 1)
      while (filter.length <= playerCount) {
        const id = filter.length
        filter.add(new Option('玩家 ' + id, String(id)))
      }
      if (selected > playerCount) {
        filter.value = '0'
        savePreferences('game.' + gameId, { [filter.name]: filter.value })
      }
    }
    const player = session.players[Number(filter.value) - 1]
    const current = player ? player.settlements : session.settlements
    if (current !== records) {
      snapshot = undefined
      renderedEnd = -1
      scroll.scrollTop = 0
      page = 1
      input.value = '1'
    }
    records = current
    render()
  }

  filter.onchange = event => {
    event.stopPropagation()
    refresh()
  }
  return { refresh, dispose: unbind }
}

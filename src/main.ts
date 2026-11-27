import './style.css'
import './art.css'
import { categories, games, type Category, type Game } from './games/registry'
import { art } from './art'
import { icon } from './icons'
import { drawDistribution } from './distribution'

const main = document.querySelector<HTMLElement>('#content')!
const storageKey = 'probability-lab.favorites.v1'
function readFavorites(): Set<string> {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    return new Set(Array.isArray(stored) ? stored.filter(id => games.some(game => game.id === id)) : [])
  } catch { return new Set() }
}
let favorites = readFavorites()
let category: Category | 'all' = 'all'
let query = ''
let cleanup: (() => void) | undefined
let generation = 0

const status = (game: Game) => game.load ? '已接入' : '待接入'
const count = (value: number) => String(value).padStart(2, '0')
const mark = (game: Game) => '<span class="status' + (game.load ? ' available' : '') + '"><i></i>' + status(game) + '</span>'
function bookmark(game: Game) {
  const saved = favorites.has(game.id)
  return '<button type="button" class="bookmark" data-save="' + game.id + '" aria-label="收藏' + game.name + '" aria-pressed="' + saved + '" title="' + (saved ? '取消收藏' : '收藏游戏') + '">' + icon('bookmark') + '</button>'
}
function hero() {
  const stats = [
    ['layers', games.length, '已收录游戏'],
    ['cards', new Set(games.map(game => game.category)).size, '游戏分类'],
    ['ready', games.filter(game => game.load).length, '已接入模拟'],
  ] as const
  return '<section class="hero"><div class="hero-copy"><h1>概率模拟工作台</h1><p>浏览游戏规则，跟踪各款游戏的模拟接入进度。</p><div class="metrics">' +
    stats.map(([symbol, value, label]) => '<div class="metric"><strong>' + count(value) + '</strong><span>' + icon(symbol) + label + '</span></div>').join('') +
    '</div></div><figure class="hero-art"><canvas aria-hidden="true"></canvas><figcaption><i></i>概率分布示意</figcaption></figure></section>'
}
function card(game: Game) {
  return '<article class="game-card"><a class="card-link" href="#/games/' + game.id + '">' + art(game.art) +
    '<div class="card-body"><div class="card-meta"><span>' + categories[game.category] + '</span>' + mark(game) + '</div><h3>' + game.name + '</h3><p>' + game.description + '</p></div></a>' + bookmark(game) + '</article>'
}
function renderCatalog(saved: boolean) {
  document.title = (saved ? '我的收藏' : '游戏目录') + ' · 概率实验室'
  const options = Object.entries(categories)
  main.innerHTML = (saved ? '' : hero()) +
    '<section class="catalog"><div class="catalog-heading"><div class="heading"><span class="accent"></span>' +
    (saved ? '<h1>我的收藏</h1>' : '<h2>游戏目录</h2>') +
    '<span id="total-count" class="count"></span></div><label class="search">' + icon('search') +
    '<input type="search" placeholder="搜索游戏名称或编号" aria-label="搜索游戏名称或编号"></label></div>' +
    '<div class="filters" role="group" aria-label="游戏分类">' +
    [['all', '全部游戏'], ...options].map(([key, label]) => '<button data-category="' + key + '" aria-pressed="' + (key === category) + '">' + label + '</button>').join('') +
    '</div><span id="announcement" class="sr-only" role="status"></span><div class="game-grid"></div></section>'
  if (!saved) cleanup = drawDistribution(main.querySelector('canvas')!)
  const search = main.querySelector('input')!
  search.value = query
  search.addEventListener('input', () => { query = search.value; updateResults(saved) })
  updateResults(saved)
}
function updateResults(saved: boolean) {
  const term = query.trim().toLowerCase()
  const matches = games.filter(game => (!saved || favorites.has(game.id)) &&
    (category === 'all' || category === game.category) &&
    (game.name.replace(/\s/g, '') + ' ' + game.id).toLowerCase().includes(term.replace(/\s/g, '')))
  main.querySelector('#total-count')!.textContent = count(matches.length)
  main.querySelector('#announcement')!.textContent = '找到 ' + matches.length + ' 款游戏'
  const noFavorites = saved && favorites.size === 0
  main.querySelector('.game-grid')!.innerHTML = matches.length ? matches.map(card).join('') :
    '<div class="empty">' + icon(noFavorites ? 'bookmark' : 'search') +
    '<h3>' + (noFavorites ? '还没有收藏游戏' : '没有找到匹配的游戏') + '</h3><p>' +
    (noFavorites ? '点击游戏卡片上的书签，即可在这里快速找到它。' : '试试其他名称，或清除当前筛选。') +
    '</p>' + (noFavorites ? '<a class="action" href="#/">浏览游戏目录</a>' : '<button class="action" data-reset>清除筛选</button>') + '</div>'
}
function showDetails(game: Game) {
  document.title = game.name + ' · 概率实验室'
  main.innerHTML = '<div class="back"><a href="#/">游戏目录</a><span>/</span>' + game.name + '</div>' +
    '<article class="detail">' + art(game.art) + '<div class="detail-copy"><div class="card-meta"><span>' +
    categories[game.category] + '</span>' + mark(game) + '</div><h1>' + game.name + '</h1><p>' + game.description +
    '</p><div class="detail-source">规则来源 <code>' + game.source + '</code></div>' + bookmark(game) +
    '</div></article><section class="module"><h2>游戏模拟</h2><div id="module-body"></div></section>'
  const container = main.querySelector<HTMLElement>('#module-body')!
  if (!game.load) {
    container.innerHTML = '<div class="empty">' + icon('clock') + '<h3>模拟模块待接入</h3><p>该游戏已收录，规则接入后可在这里运行模拟。</p></div>'
    return
  }
  const token = generation
  container.textContent = '正在载入模拟模块…'
  game.load().then(module => {
    if (generation !== token) return
    container.replaceChildren()
    cleanup = module.mount(container) || undefined
  }).catch(() => {
    if (generation === token) container.innerHTML = '<p>模拟模块载入失败。</p><button class="action" data-retry>重新载入</button>'
  })
}
function render() {
  cleanup?.()
  cleanup = undefined
  generation++
  const path = location.hash.slice(1) || '/'
  const saved = path === '/saved'
  document.querySelectorAll<HTMLAnchorElement>('[data-nav]').forEach(link => {
    if (link.dataset.nav === (saved ? 'saved' : 'all')) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  })
  if (saved || path === '/') renderCatalog(saved)
  else {
    const game = games.find(item => path === '/games/' + item.id)
    if (game) showDetails(game)
    else {
      document.title = '页面未找到 · 概率实验室'
      main.innerHTML = '<section class="empty"><h1>页面未找到</h1><a class="action" href="#/">返回游戏目录</a></section>'
    }
  }
}
main.addEventListener('click', event => {
  const button = (event.target as Element).closest<HTMLButtonElement>('button')
  if (!button) return
  const saved = location.hash === '#/saved'
  if (button.dataset.category) {
    category = button.dataset.category as typeof category
    main.querySelectorAll<HTMLElement>('[data-category]').forEach(item => item.setAttribute('aria-pressed', String(item === button)))
    updateResults(saved)
  } else if (button.hasAttribute('data-reset')) {
    query = ''
    category = 'all'
    render()
    main.querySelector('input')?.focus()
  } else if (button.dataset.save) {
    const id = button.dataset.save
    if (favorites.has(id)) favorites.delete(id)
    else favorites.add(id)
    try { localStorage.setItem(storageKey, JSON.stringify([...favorites])) } catch { /* Still usable in this tab. */ }
    button.setAttribute('aria-pressed', String(favorites.has(id)))
    button.title = favorites.has(id) ? '取消收藏' : '收藏游戏'
    if (saved) {
      updateResults(true)
      ;(main.querySelector<HTMLElement>('.bookmark, .empty a') ?? main).focus()
    }
  } else if (button.hasAttribute('data-retry')) render()
})
document.querySelector('.skip')!.addEventListener('click', event => { event.preventDefault(); main.focus() })
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); main.focus({ preventScroll: true }) })
window.addEventListener('storage', event => {
  if (event.key !== storageKey && event.key !== null) return
  favorites = readFavorites()
  if (location.hash === '#/saved') updateResults(true)
  else main.querySelectorAll<HTMLButtonElement>('[data-save]').forEach(button => {
    const active = favorites.has(button.dataset.save!)
    button.setAttribute('aria-pressed', String(active))
    button.title = active ? '取消收藏' : '收藏游戏'
  })
})
render()

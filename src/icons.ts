const paths = {
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  bookmark: '<path d="M6 4h12v16l-6-4-6 4z"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  ready: '<circle cx="12" cy="12" r="8.5"/><path d="m8 12 3 3 5-6"/>',
  cards: '<rect x="8" y="5" width="12" height="15" rx="2"/><path d="m5 16-2-12 10-1M14 9l2 3-2 3-2-3z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
} as const

export function icon(name: keyof typeof paths) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + paths[name] + '</svg>'
}

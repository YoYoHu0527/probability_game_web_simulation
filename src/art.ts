import type { Game } from './games/registry'

// Decorative miniature game pieces. The accessible name is supplied by the card heading.
export function art(kind: Game['art']) {
  if (typeof kind === 'object') {
    return '<div class="illustration art-symbol" aria-hidden="true"><div class="art-grid"></div><div class="art-piece"><span>' + kind.symbol + '</span></div></div>'
  }
  const card = (rank: string, suit: string, red = false) =>
    '<span class="playing-card' + (red ? ' red' : '') + '"><b>' + rank + '</b><i>' + suit + '</i></span>'
  const pictures = {
    cards: '<div class="hand">' + card('K', '♠') + card('A', '♥', true) + '</div>',
    patti: '<div class="hand trio">' + card('J', '♣') + card('Q', '♥', true) + card('K', '♠') + '</div>',
    slots: '<div class="slot-machine"><div class="slot-top"></div><div class="reels"><b>7</b><b>7</b><b>7</b></div><div class="slot-base"></div></div>',
    fish: '<div class="fish-shape"><i class="tail"></i><i class="fin"></i><i class="body"></i><i class="gill"></i><i class="eye"></i></div><i class="bubble b1"></i><i class="bubble b2"></i>',
    wheel: '<div class="wheel"><i></i></div><i class="pointer"></i>',
    football: '<div class="ball"><i></i><i></i><i></i><i></i></div><div class="pitch-line"></div>',
  }
  return '<div class="illustration art-' + kind + '" aria-hidden="true"><div class="art-grid"></div><div class="art-piece">' + pictures[kind] + '</div></div>'
}

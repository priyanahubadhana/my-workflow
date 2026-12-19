#!/usr/bin/env node
// Prints the SVG path of one hand-drawn box or arrow for a question card's picture, in the
// style of the approved sample card (a rounded box whose lines wobble a little).
//
//   node wobbly-box.mjs box <x> <y> <width> <height> [fill class: p1 to p4] [seed]
//   node wobbly-box.mjs arrow <x1> <y1> <x2> <y2> [seed]
//
// It only prints text: it writes no file. The same numbers give the same path every time, so
// a page that is made again does not change. Paste the printed line into the card's <svg>.

import { isMain } from '../../scripts/lib.mjs'

// A small fixed random source: the same seed gives the same numbers.
const source = (seed) => {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const seedOf = (numbers, seed) =>
  numbers.reduce((s, n) => (Math.imul(s, 31) + Math.round(n * 10)) >>> 0, seed)
const f = (n) => String(Math.round(n * 10) / 10)

export function box(x, y, w, h, fill = '', seed = 1) {
  const rnd = source(seedOf([x, y, w, h], seed))
  const j = (n, by = 0.9) => n + (rnd() * 2 - 1) * by
  const r = Math.min(12, w / 4, h / 4)
  const p = (px, py) => `${f(j(px))},${f(j(py))}`
  // One side: a curve through two points near the line, then the round corner.
  const side = (ax, ay, bx, by, cx, cy, dx, dy) =>
    `C${p(ax + (bx - ax) * 0.33, ay + (by - ay) * 0.33)} ` +
    `${p(ax + (bx - ax) * 0.72, ay + (by - ay) * 0.72)} ${p(bx, by)} ` +
    `Q${p(cx, cy)} ${p(dx, dy)}`
  const d = [
    `M${f(x + r + 2)},${f(j(y))}`,
    side(x + r, y, x + w - r, y, x + w, y, x + w, y + r),
    side(x + w, y + r, x + w, y + h - r, x + w, y + h, x + w - r, y + h),
    side(x + w - r, y + h, x + r, y + h, x, y + h, x, y + h - r),
    side(x, y + h - r, x, y + r, x, y, x + r + 2, y),
    'Z',
  ].join(' ')
  return `<path class="bx${fill ? ` ${fill}` : ''}" d="${d}"/>`
}

export function arrow(x1, y1, x2, y2, seed = 1) {
  const rnd = source(seedOf([x1, y1, x2, y2], seed))
  const j = (n, by = 2.2) => n + (rnd() * 2 - 1) * by
  const len = Math.hypot(x2 - x1, y2 - y1) || 1
  const ux = (x2 - x1) / len
  const uy = (y2 - y1) / len
  // The line stops before the head; the head is a small triangle that ends at (x2, y2).
  const hx = x2 - ux * 9
  const hy = y2 - uy * 9
  const line =
    `M${f(x1)},${f(y1)} C${f(j(x1 + (hx - x1) * 0.4))},${f(j(y1 + (hy - y1) * 0.4))} ` +
    `${f(j(x1 + (hx - x1) * 0.75))},${f(j(y1 + (hy - y1) * 0.75))} ${f(hx)},${f(hy)}`
  const head =
    `M${f(hx - uy * 5.5)},${f(hy + ux * 5.5)} L${f(hx + uy * 5.5)},${f(hy - ux * 5.5)} ` +
    `L${f(x2)},${f(y2)} Z`
  return `<path class="ar" d="${line}"/><path class="ah" d="${head}"/>`
}

const USAGE =
  'Use: node wobbly-box.mjs box <x> <y> <width> <height> [p1|p2|p3|p4] [seed]\n' +
  '     node wobbly-box.mjs arrow <x1> <y1> <x2> <y2> [seed]'

if (isMain(import.meta.url)) {
  const [kind, ...rest] = process.argv.slice(2)
  const n = rest.slice(0, 4).map(Number)
  if (
    !['box', 'arrow'].includes(kind) ||
    n.length < 4 ||
    n.some(Number.isNaN)
  ) {
    console.error(USAGE)
    process.exit(2)
  }
  if (kind === 'box') {
    const fill = /^p[1-4]$/.test(rest[4] || '') ? rest[4] : ''
    const seed = Number(rest[fill ? 5 : 4]) || 1
    console.log(box(...n, fill, seed))
  } else console.log(arrow(...n, Number(rest[4]) || 1))
}

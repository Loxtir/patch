// Aida cloth and everything sewn on it. A page passes in a plan; the cloth is drawn once, whole.
export const $ = s => typeof s === "string" ? document.querySelector(s) : s
const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) }
const T = { r: "#c3142b", k: "#2a2622", n: "#cbbd9f", w: "#f6eedb", R: "#f04050", y: "#dfa52c", g0: "#d6cbb3", g1: "#b4d09f", g2: "#74b063", g3: "#3b8a43", g4: "#1f5d30" }

// Letters, 7 high (caps), x-height 5, drawn for thread
const F = {
  "A": ".###.|#...#|#...#|#####|#...#|#...#|#...#", "B": "####.|#...#|#...#|####.|#...#|#...#|####.", "D": "####.|#...#|#...#|#...#|#...#|#...#|####.", "F": "#####|#....|#....|####.|#....|#....|#....", "G": ".###.|#...#|#....|#.###|#...#|#...#|.###.", "H": "#...#|#...#|#...#|#####|#...#|#...#|#...#", "I": "###|.#.|.#.|.#.|.#.|.#.|###", "L": "#...|#...|#...|#...|#...|#...|####", "M": "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#", "N": "#...#|##..#|#.#.#|#.#.#|#..##|#...#|#...#", "O": ".###.|#...#|#...#|#...#|#...#|#...#|.###.", "P": "####.|#...#|#...#|####.|#....|#....|#....", "S": ".####|#....|#....|.###.|....#|....#|####.", "T": "#####|..#..|..#..|..#..|..#..|..#..|..#..", "W": "#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#",
  "a": "....|....|.##.|...#|.###|#..#|.###", "b": "#...|#...|###.|#..#|#..#|#..#|###.", "c": "...|...|.##|#..|#..|#..|.##", "d": "...#|...#|.###|#..#|#..#|#..#|.###", "e": "....|....|.##.|#..#|####|#...|.###", "f": ".##|#..|###|#..|#..|#..|#..", "g": "....|....|.###|#..#|#..#|.###|...#|.##.", "h": "#...|#...|###.|#..#|#..#|#..#|#..#", "i": "#|.|#|#|#|#|#", "j": "..#|...|..#|..#|..#|..#|..#|##.", "k": "#...|#...|#..#|#.#.|##..|#.#.|#..#", "l": "#|#|#|#|#|#|#", "m": ".....|.....|####.|#.#.#|#.#.#|#.#.#|#.#.#", "n": "....|....|###.|#..#|#..#|#..#|#..#", "o": "....|....|.##.|#..#|#..#|#..#|.##.", "p": "....|....|###.|#..#|#..#|###.|#...|#...", "r": "...|...|#.#|##.|#..|#..|#..", "s": "....|....|.###|#...|.##.|...#|###.", "t": ".#.|.#.|###|.#.|.#.|.#.|.##", "u": "....|....|#..#|#..#|#..#|#..#|.###", "v": ".....|.....|#...#|#...#|.#.#.|.#.#.|..#..", "w": ".....|.....|#...#|#.#.#|#.#.#|#.#.#|.#.#.", "x": ".....|.....|#...#|.#.#.|..#..|.#.#.|#...#", "y": "....|....|#..#|#..#|#..#|.###|...#|.##.", "0": ".##.|#..#|#..#|#..#|#..#|#..#|.##.", "1": ".#.|##.|.#.|.#.|.#.|.#.|###", "2": "###.|...#|...#|.##.|#...|#...|####", "3": "###.|...#|...#|.##.|...#|...#|###.", "4": "#..#|#..#|#..#|####|...#|...#|...#", "5": "####|#...|###.|...#|...#|...#|###.", "6": ".##.|#...|#...|###.|#..#|#..#|.##.", ".": ".|.|.|.|.|.|#", ",": "..|..|..|..|..|.#|.#|#.", "’": ".#|.#|#.|..|..|..|..", " ": "..", "\u00a0": "..",
}
// Pictures: r red, k ink, w cream, y yellow
const PIC = {
  mac: ".......kk....|......kk.....|......k......|..kkkk.kkkk..|.kkkkkkkkkkk.|kkkkkkkkkkk..|kkkkkkkkkk...|kkkkkkkkkk...|kkkkkkkkkkk..|kkkkkkkkkkkkk|.kkkkkkkkkkk.|.kkkkkkkkkkk.|..kkkkkkkkk..|...kkk.kkk...",
  linux: "....kkkkk....|...kkkkkkk...|...kwkkkwk...|...kkyyykk...|...kwyyywk...|..kkwwwwwkk..|.kkwwwwwwwkk.|.kkwwwwwwwkk.|kkwwwwwwwwwkk|kkwwwwwwwwwkk|k.wwwwwwwww.k|..kwwwwwwwk..|.yyyykkkyyyy.|.yyyyy.yyyyy.",
  windows: "kkkkkk.kkkkkk|kkkkkk.kkkkkk|kkkkkk.kkkkkk|kkkkkk.kkkkkk|kkkkkk.kkkkkk|kkkkkk.kkkkkk|.............|kkkkkk.kkkkkk|kkkkkk.kkkkkk|kkkkkk.kkkkkk|kkkkkk.kkkkkk|kkkkkk.kkkkkk|kkkkkk.kkkkkk",
  arrow: "...rrr...|...rrr...|...rrr...|...rrr...|...rrr...|rrrrrrrrr|.rrrrrrr.|..rrrrr..|...rrr...|....r....",
}
// Where two squares of a letter only touch at a corner, step the thread across the gap on both sides
function joins(g, k, put) {
  const at = (x, y) => g[y]?.[x] === "#", n = k >> 1
  g.forEach((l, y) => { for (let x = -1; x < l.length; x++) for (const s of [0, 1]) if (at(x + s, y) && at(x + 1 - s, y + 1) && !at(x + 1 - s, y) && !at(x + s, y + 1)) for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { put(s ? (x + 1) * k - 1 - i : (x + 1) * k + i, (y + 1) * k - 1 - j); put(s ? (x + 1) * k + i : (x + 1) * k - 1 - i, (y + 1) * k + j) } })
}
export const wide = (s, k = 1) => [...s].reduce((w, c) => w + (F[c].split("|")[0].length + 1) * k, -k)

// How much of a cell its thread covers, from 0 to 100. 50 is the design. Above it the thread fills its cell and loses its
// shading, until at 100 a stitch is a plain square of its colour; below it the thread gets thinner and more cloth shows.
export const weave = d => { const u = Math.max(0, (d - 50) / 50), v = Math.max(0, (50 - d) / 50); return { fill: u, shade: 1 - u, width: .36 + .36 * u - .22 * v, inset: .13 + .12 * u + .09 * v } }

let C, off, D, ctx, jobs = [], squares = [], mine = new Map, stamps = {}, fresh = new Set, look = weave(50), due

// Everything sewn, again, on the cloth as it is laid out. The squares go first, all together: that is much faster to draw
function stitch() {
  fresh.clear(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.setTransform(D, 0, 0, D, 0, 0)
  const own = [...mine.values()]; if (look.fill) for (const q of [...squares, ...own]) square(...q)
  jobs.forEach(j => j()); for (const q of own) cross(...q)
}
// Can be called on every move of a slider: it sews once per frame
export function density(d) { look = weave(d); if (ctx) due ??= requestAnimationFrame(() => { due = undefined; stitch() }) }

// One length of thread, two strands, lit from the upper left
function thread(x, x0, y0, x1, y1, w, color, top = 1) {
  const f = look.shade, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l
  const go = (c, lw, ox = 0, oy = 0) => { x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.moveTo(x0 + ox, y0 + oy); x.lineTo(x1 + ox, y1 + oy); x.stroke() }
  x.lineCap = f ? "round" : "butt"
  go(`rgba(50,30,10,${.34 * f})`, w, w * .08, w * .3); go(color, w)
  go(`rgba(0,0,0,${.24 * f})`, Math.max(.6, w * .2)); const q = (ny < 0 ? 1 : -1) * w * .26; go(`rgba(255,255,255,${(top ? .4 : .22) * f})`, Math.max(.6, w * .2), nx * q, ny * q)
  go(`rgba(0,0,0,${.16 * f})`, Math.max(.6, w * .2), -nx * w * .42, -ny * w * .42)
}
// The five ways a stitch can lie, side by side on one canvas, n pixels each. It is kept and drawn over when the look changes.
// Much faster than a canvas for each, but the edges come out a hair different, so the design itself, at 50, has one for each
function stamp(t, v, s, n, p) {
  const { fill, shade, width, inset } = look, alone = width === .36, id = t + s + (alone ? "," + v : ""), ways = alone ? [v] : [0, 1, 2, 3, 4]
  const cv = stamps[id] ??= Object.assign(document.createElement("canvas"), { width: n * ways.length, height: n }), at = alone ? 0 : v * n
  if (!fresh.has(id)) {
    const x = cv.getContext("2d"); fresh.add(id); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, n)
    ways.forEach((v, i) => {
      x.save(); x.setTransform(D, 0, 0, D, i * n + p * D, p * D)
      // The thicker the thread, the closer it is cut to its cell, so that letters keep their size and get square edges
      if (fill) { const m = s * .21 * shade * shade; x.beginPath(); x.rect(-m, -m, s + 2 * m, s + 2 * m); x.clip() }
      let q = 0; const a = s * inset, j = () => (rnd(v * 17 + q++) - .5) * s * .1 * shade
      thread(x, a + j(), s - a + j(), s - a + j(), a + j(), s * width, T[t], 0); thread(x, a + j(), a + j(), s - a + j(), s - a + j(), s * width, T[t]); x.restore()
    })
  }
  return [cv, at, 0, n, n]
}
function cross(c, r, t, s = 1) {
  if (look.fill === 1) return
  const z = C * s, p = Math.ceil(z * .4), n = Math.ceil((z + 2 * p) * D); ctx.drawImage(...stamp(t, Math.floor(rnd(c * 7.3 + r * 311) * 5), z, n, p), off + c * C - p, r * C - p, z + 2 * p, z + 2 * p)
}
// The colour under a stitch, on whole pixels, so that neighbours meet without a seam
function square(c, r, t, s = 1) {
  const px = v => Math.round(v * D - 1e-6) / D, x = off + c * C, y = r * C, l = px(x), o = px(y)
  ctx.globalAlpha = look.fill; ctx.fillStyle = T[t]; ctx.fillRect(l, o, px(x + C * s) - l, px(y + C * s) - o); ctx.globalAlpha = 1
}

function aida(base = "#e9e0cd") {
  const hi = base === "#e9e0cd" ? 1 : .22
  const s = document.createElement("canvas"), z = 4; s.width = s.height = C * z; const x = s.getContext("2d"); x.scale(z, z)
  x.fillStyle = base; x.fillRect(0, 0, C, C)
  for (let i = 0; i < 4; i++) { const q = C * (.14 + i * .24); x.fillStyle = `rgba(255,255,255,${.34 * hi})`; x.fillRect(q - C * .08, C * .1, C * .1, C * .8); x.fillStyle = "rgba(90,65,30,.1)"; x.fillRect(q + C * .05, C * .1, C * .05, C * .8); x.fillStyle = `rgba(255,255,255,${.2 * hi})`; x.fillRect(C * .1, q - C * .07, C * .8, C * .06); x.fillStyle = "rgba(90,65,30,.09)"; x.fillRect(C * .1, q + C * .05, C * .8, C * .05) }
  x.fillStyle = hi === 1 ? "rgba(74,50,20,.42)" : "rgba(0,0,0,.4)"; for (const [a, b] of [[0, 0], [C, 0], [0, C], [C, C]]) { x.beginPath(); x.arc(a, b, Math.min(C * .105, 1.7), 0, 7); x.fill() }
  return `url(${s.toDataURL()})`
}

// plan(s) works in cells and returns how many rows it used. s.cell(W) decides how big a cell is.
export function sew({ cell, margin, plan }) {
  const cv = $("#cloth"), root = document.documentElement
  const draw = () => {
    const W = root.clientWidth, small = W < 760; C = cell(W, small); stamps = {}; mine = new Map; root.style.setProperty("--u", small ? 1 : Math.max(1, Math.min(1.35, W / 1440)))
    const cols = Math.floor(W / C), m = margin(small); jobs = []; squares = []; off = (W - cols * C) / 2 | 0
    const s = {
      W, C, small, cols, m, inner: cols - 2 * m, off,
      put(c, r, t, z) { squares.push([c, r, t, z]); jobs.push(() => cross(c, r, t, z)) },
      word(text, c, r, k, t, z = 1, join = false) { for (const ch of text) { const g = F[ch].split("|"); g.forEach((l, y) => [...l].forEach((p, x) => { if (p === "#") for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) s.put(c + (x * k + a) * z, r + (y * k + b) * z, t, z) })); if (k > 1 && join) joins(g, k, (a, b) => s.put(c + a * z, r + b * z, t, z)); c += (g[0].length + 1) * k * z } return c },
      pic(name, c, r, z = 1) { const g = PIC[name].split("|"); g.forEach((l, y) => [...l].forEach((p, x) => p !== "." && s.put(c + x * z, r + y * z, p, z))); return [g[0].length * z, g.length * z] },
      // Another colour of cloth: edge to edge, or from one column to another
      panel(r0, r1, color, c0, c1) { const e = document.createElement("div"); e.className = "panel made"; e.style.cssText = `top:${r0 * C}px;height:${(r1 - r0) * C}px;background-image:${aida(color)}` + (c0 === undefined ? "" : `;left:${off + c0 * C}px;right:auto;width:${(c1 - c0) * C}px;background-position:0 0`); cv.before(e); return e },
      // A row of long stitches. With hold, they are only returned, for a page to sew on a canvas of its own.
      run(c, r, n, step, t, w = .62, hold) { const list = Array.from({ length: n }, (_, i) => (x = ctx) => { const { fill, shade, width } = look, j = (rnd(i * 3 + r) - .5) * .12 * shade; thread(x, off + (c + i * step + step * .1 * shade) * C, (r + j) * C, off + (c + i * step + step * (.74 + .26 * fill)) * C, (r - j) * C, (fill ? w + (1 - w) * fill : w * width / .36) * C, T[t]) }); if (!hold) jobs.push(...list); return list },
      place(id, c, r, w) { const e = $(id).style; e.left = off + c * C + "px"; e.top = r * C + "px"; e.width = w ? w * C + "px" : "" },
      right(id, r) { const e = $(id).style; e.left = "auto"; e.right = W - off - (cols - m) * C + "px"; e.top = r * C + "px" },
      high: id => Math.ceil($(id).offsetHeight / C),
    }
    const H = Math.max(plan(s) * C, innerHeight); D = Math.min(devicePixelRatio || 1, 2); const most = /iP|Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1 ? 1.6e7 : 4e7; if (H * W * D * D > most) D = Math.sqrt(most / (H * W))
    cv.width = W * D; cv.height = H * D; cv.style.width = W + "px"; cv.style.height = H + "px"; ctx = cv.getContext("2d"); ctx.scale(D, D); stitch()
    const de = root.style; de.setProperty("--aida", aida()); de.setProperty("--c", C + "px"); de.setProperty("--off", off + "px"); de.setProperty("--tall", H + "px")
  }
  draw(); document.fonts.ready.then(draw)
  let last = root.clientWidth; addEventListener("resize", () => { if (root.clientWidth !== last) { last = root.clientWidth; draw() } })
  // Drag on bare cloth to add your own
  let on = false, from; const add = e => { const b = cv.getBoundingClientRect(), c = Math.floor((e.clientX - b.left - off) / C), r = Math.floor((e.clientY - b.top) / C), k = c + r * 1000; if (!mine.has(k)) { mine.set(k, [c, r, "r"]); if (look.fill) square(c, r, "r"); cross(c, r, "r") } }
  cv.addEventListener("pointerdown", e => { if (e.button || e.pointerType === "touch") return; on = true; from = [e.clientX, e.clientY]; e.preventDefault() }); addEventListener("pointermove", e => { if (on && (!from || Math.hypot(e.clientX - from[0], e.clientY - from[1]) > C)) { from = null; add(e) } }); addEventListener("pointerup", () => on = false)
  return draw
}

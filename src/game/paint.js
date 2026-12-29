// Outils de dessin au pixel près : ovales, formes et membres, sans aucun flou.
// Quand le pinceau connaît sa toile (`r.ctx`), les formes sont tracées en courbes lisses.
function smooth(r, g) {
  const shade = (c) => { g.fillStyle = c; g.beginPath() }
  const ell = (c, cx, cy, rx, ry) => { if (rx > 0 && ry > 0) { shade(c); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill() } }
  const poly = (c, points) => { shade(c); points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill() }
  const limb = (c, points, radius) => {
    g.strokeStyle = c; g.lineWidth = radius * 2; g.lineCap = 'round'; g.lineJoin = 'round'
    g.beginPath(); points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke()
  }
  return { r, ell, poly, limb }
}

export function tools(r) {
  if (r.ctx) return smooth(r, r.ctx)
  const ell = (c, cx, cy, rx, ry) => {
    for (let y = Math.floor(cy - ry); y < cy + ry; y++) {
      const t = (y + 0.5 - cy) / ry
      if (Math.abs(t) > 1) continue
      const half = rx * Math.sqrt(1 - t * t)
      const a = Math.round(cx - half), b = Math.round(cx + half)
      if (b > a) r(c, a, y, b - a, 1)
    }
  }
  const poly = (c, points) => {
    const ys = points.map((p) => p[1])
    for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) {
      const mid = y + 0.5
      const xs = []
      points.forEach(([x1, y1], i) => {
        const [x2, y2] = points[(i + 1) % points.length]
        if ((y1 <= mid && y2 > mid) || (y2 <= mid && y1 > mid)) xs.push(x1 + ((mid - y1) * (x2 - x1)) / (y2 - y1))
      })
      xs.sort((a, b) => a - b)
      for (let i = 0; i + 1 < xs.length; i += 2) r(c, Math.round(xs[i]), y, Math.max(1, Math.round(xs[i + 1]) - Math.round(xs[i])), 1)
    }
  }
  // trait épais à bouts ronds : bras et jambes
  const limb = (c, points, radius) => {
    for (let i = 0; i + 1 < points.length; i++) {
      const [x1, y1] = points[i], [x2, y2] = points[i + 1]
      const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1)) || 1
      for (let k = 0; k <= n; k++) ell(c, x1 + ((x2 - x1) * k) / n, y1 + ((y2 - y1) * k) / n, radius, radius)
    }
  }
  return { r, ell, poly, limb }
}

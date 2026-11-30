// ===== 문제 그림 (들이와 무게) =====
const Meas = (() => {
  const INK = '#22304d', WATER = '#74c0fc', WATER_D = '#339af0', NEEDLE = '#e5484d';
  const FONT = 'HakgyoSan, HakgyoDung, sans-serif';
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 14}" fill="${o.fill || INK}" text-anchor="${o.anchor || 'middle'}" font-family="${FONT}"${o.bold ? ' font-weight="bold"' : ''}>${s}</text>`;
  const svg = (vb, inner, maxW, maxH) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" style="width:100%;max-width:${maxW}px;max-height:${maxH}px">${inner}</svg>`;

  // 눈금 이름: 들이(mL) 또는 무게(g)
  const tickLabel = (v, _s, big) => (v && big && v % 1000 === 0 ? (v / 1000) + ' ' + big : String(v));

  // 눈금 실린더(계량컵)
  // o: {cap, level, minor, major, labelEvery, big:'L'|null, name, scale:false 이면 눈금 없음, maxW, maxH}
  function cup(o) {
    const cap = o.cap, top = 30, bot = 210, H = bot - top;
    const x0 = 62, x1 = 132;
    const y = v => bot - v / cap * H;
    let s = '';
    // 물
    if (o.level > 0) {
      const wy = y(o.level);
      s += `<rect x="${x0}" y="${wy}" width="${x1 - x0}" height="${bot - wy}" fill="${WATER}" opacity="0.85"/>`;
      s += `<line x1="${x0}" y1="${wy}" x2="${x1}" y2="${wy}" stroke="${WATER_D}" stroke-width="2.5"/>`;
    }
    // 그릇
    s += `<path d="M${x0} ${top - 14} L${x0} ${bot} Q${x0} ${bot + 10} ${x0 + 10} ${bot + 10} L${x1 - 10} ${bot + 10} Q${x1} ${bot + 10} ${x1} ${bot} L${x1} ${top - 14}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
    s += `<path d="M${x1} ${top - 14} l10 -6" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
    if (o.scale !== false) {
      for (let v = o.minor; v <= cap; v += o.minor) {
        const major = v % o.major === 0;
        s += `<line x1="${x0}" y1="${y(v)}" x2="${x0 + (major ? 22 : 11)}" y2="${y(v)}" stroke="${INK}" stroke-width="${major ? 2 : 1.3}"/>`;
        if (v % (o.labelEvery || o.major) === 0) s += T(x0 - 6, y(v) + 5, tickLabel(v, true, o.big), { anchor: 'end', size: 15 });
      }
      s += T(x1 - 4, top - 2, o.big ? '' : 'mL', { anchor: 'end', size: 13, fill: '#5a6b85' });
    }
    if (o.name) s += T((x0 + x1) / 2, bot + 32, o.name, { size: 18, bold: true });
    return svg(`0 0 170 ${o.name ? 250 : 232}`, s, o.maxW || 210, o.maxH || 290);
  }

  // 모양과 크기가 같은 그릇 여러 개 (높이 비교, 눈금 없음)
  function cups(levels, names) {
    return `<div style="display:flex;gap:8px;justify-content:center">` +
      levels.map((lv, i) => cup({ cap: 100, level: lv, scale: false, name: names[i], maxW: 110, maxH: 190 })).join('') + `</div>`;
  }

  // 같은 컵으로 몇 번 부었는지 (가: 🥛🥛🥛 …)
  function cupCount(rows, icon) {
    // 5개씩 묶어 세기 쉽게
    const group = (ic, k) => Array.from({ length: Math.ceil(k / 5) }, (_, g) => `<span style="white-space:nowrap">${ic.repeat(Math.min(5, k - g * 5))}</span>`).join('');
    return `<div style="display:grid;grid-template-columns:auto auto;gap:8px 10px;align-items:center;justify-content:center;font-family:${FONT};font-size:19px;text-align:left">` +
      rows.map(r => `<b style="white-space:nowrap;color:#2f5fd0">${r.name}</b><span style="font-size:22px;display:flex;flex-wrap:wrap;gap:2px 10px">${group(r.icon || icon, r.n)}</span>`).join('') + `</div>`;
  }

  // 양팔 저울. tilt: 1 = 왼쪽이 무거워 내려감, -1 = 오른쪽, 0 = 수평
  function balance(left, right, tilt) {
    const cx = 160, cy = 64, arm = 112, a = 11 * Math.PI / 180;
    const lx = cx - arm * Math.cos(a), rx = cx + arm * Math.cos(a);
    const ly = cy + tilt * arm * Math.sin(a), ry = cy - tilt * arm * Math.sin(a);
    const pan = (x, y, it) => {
      const py = y + 58;
      return `<line x1="${x}" y1="${y}" x2="${x - 30}" y2="${py}" stroke="#7a8cab" stroke-width="1.8"/><line x1="${x}" y1="${y}" x2="${x + 30}" y2="${py}" stroke="#7a8cab" stroke-width="1.8"/>`
        + `<path d="M${x - 40} ${py} Q${x} ${py + 22} ${x + 40} ${py} Z" fill="#ffd8a8" stroke="${INK}" stroke-width="2.5"/>`
        + `<text x="${x}" y="${py - 4}" font-size="34" text-anchor="middle">${it.icon}</text>`
        + (it.name ? T(x, py + 40, it.name, { size: 16, bold: true }) : '');
    };
    let s = `<path d="M${cx} ${cy} L${cx - 26} 200 L${cx + 26} 200 Z" fill="#cfd8e6" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
    s += `<rect x="${cx - 60}" y="198" width="120" height="10" rx="4" fill="#9aa9c2"/>`;
    s += `<line x1="${lx}" y1="${ly}" x2="${rx}" y2="${ry}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="6" fill="${NEEDLE}"/>`;
    s += pan(lx, ly, left) + pan(rx, ry, right);
    return svg('0 0 320 215', s, 320, 210);
  }

  // 바늘 저울. o: {max, minor, major, labelEvery, value, big:'kg'|null}
  function dial(o) {
    const cx = 110, cy = 108, r = 88, sweep = 300, start = -150;
    const ang = v => (start + v / o.max * sweep) * Math.PI / 180;
    const P = (v, rr) => [cx + rr * Math.sin(ang(v)), cy - rr * Math.cos(ang(v))];
    let s = `<rect x="38" y="190" width="144" height="34" rx="10" fill="#cfd8e6" stroke="${INK}" stroke-width="2.5"/>`;
    s += `<rect x="62" y="6" width="96" height="10" rx="4" fill="#9aa9c2"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${r + 12}" fill="#fff" stroke="${INK}" stroke-width="3"/>`;
    for (let v = 0; v <= o.max; v += o.minor) {
      const major = v % o.major === 0;
      const [x1, y1] = P(v, r), [x2, y2] = P(v, r - (major ? 14 : 7));
      s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="${major ? 2.2 : 1.2}"/>`;
      if (v % (o.labelEvery || o.major) === 0) { const [tx, ty] = P(v, r - 28); s += T(tx, ty + 5, tickLabel(v, false, o.big), { size: 15 }); }
    }
    s += T(cx, cy + 46, o.big ? '' : 'g', { size: 15, fill: '#5a6b85' });
    const [nx, ny] = P(o.value, r - 6);
    s += `<line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="${NEEDLE}" stroke-width="3.5" stroke-linecap="round"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="7" fill="${NEEDLE}"/>`;
    if (o.icon) s += `<text x="${cx}" y="4" font-size="30" text-anchor="middle">${o.icon}</text>`;
    return svg('0 -24 220 252', s, 270, 280);
  }

  return { cup, cups, cupCount, balance, dial };
})();

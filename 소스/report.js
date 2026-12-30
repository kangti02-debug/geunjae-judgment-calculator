/* 산출 결과를 A4 1장 그림으로 그려 PDF로 싼다. 외부 라이브러리와 글꼴 내장이 필요 없다. 단위: A4 폭 1240 */
(function (root) {
  const W = 1240, H = 1754, M = 84, F = '"IBM Plex Sans KR","Malgun Gothic","Apple SD Gothic Neo","Noto Sans CJK KR","Noto Sans KR",sans-serif';
  const INK = '#1f1814', SOFT = '#5c514b', LINE = '#ddd2cb', OR = '#c93c00', PANEL = '#f6f1ee';
  // s: 글자와 간격 배율, cap: 기간표와 확인사항의 최대 개수. dry면 높이만 잰다
  function paint(g, m, s, cap, dry) {
    const X = M, R = W - M, CW = R - X; let y = 76;
    const font = (z, b) => { g.font = `${b || 400} ${z}px ${F}`; };
    const put = (t, x, yy, z, b, c, al) => { font(z, b); if (dry) return; g.fillStyle = c || INK; g.textAlign = al || 'left'; g.fillText(t, x, yy); };
    const wrap = (t, w, z, b) => {
      font(z, b); const out = []; let L = '';
      for (const k of String(t).split(/(?<= )/)) {
        if (g.measureText((L + k).trimEnd()).width <= w) { L += k; continue; }
        if (L) out.push(L.trimEnd()); L = '';
        for (const ch of k) { if (g.measureText(L + ch).width > w) { out.push(L); L = ''; } L += ch; }
      }
      if (L.trim()) out.push(L.trimEnd()); return out;
    };
    const para = (t, x, w, z, c, b) => { for (const l of wrap(t, w, z, b)) { y += z * 1.42; put(l, x, y - z * .3, z, b, c); } };
    const rule = (yy, c, h) => { if (!dry) { g.fillStyle = c || LINE; g.fillRect(X, yy, CW, h || 1.5); } };
    const head = t => { y += 24 * s; put(t, X, y + 22 * s, 23 * s, 700); y += 34 * s; };
    // cols: [폭 비율, 정렬]. 숫자는 오른쪽
    const table = (cols, hd, rows) => {
      const z = 18 * s, tot = cols.reduce((a, c) => a + c[0], 0); let at = X; const P = cols.map(([w, al]) => { const o = { x: at, w: w / tot * CW, al }; at += o.w; return o; });
      const line = (r, b, c) => {
        const cells = r.map((t, i) => wrap(t, P[i].w - 20, z, b)), n = Math.max(1, ...cells.map(e => e.length)), h = n * z * 1.36 + 11 * s;
        cells.forEach((ls, i) => ls.forEach((l, j) => P[i].al === 'r' ? put(l, P[i].x + P[i].w - 10, y + 5 * s + z * (1.02 + j * 1.36), z, b, c, 'right') : put(l, P[i].x + 10, y + 5 * s + z * (1.02 + j * 1.36), z, b, c)));
        y += h; return h;
      };
      if (!dry) { g.fillStyle = PANEL; g.fillRect(X, y, CW, z * 1.36 + 11 * s); }
      line(hd, 600, SOFT); for (const r of rows) { line(r.t || r, r.b ? 700 : 400); rule(y, r.b ? INK : LINE); }
    };
    if (!dry) { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = OR; g.fillRect(0, 0, W, 16); }
    put('근재보험 예판금 산출 보고서', X, y + 30, 38, 700); put('작성일 ' + m.date, R, y + 6, 18, 400, SOFT, 'right'); put('내부 검토용', R, y + 32, 18, 600, OR, 'right'); y += 48;
    if (m.name) para('사건명: ' + m.name, X, CW, 20, INK, 600);
    if (m.sample) para('가상의 예시 값으로 계산한 보고서입니다. 실제 사건의 결과가 아닙니다.', X, CW, 20, OR, 700);
    y += 12; rule(y, INK, 2.5); y += 18 * s;
    put('예판금', X, y + 26 * s, 22 * s, 600, SOFT); put(m.pay, X, y + 82 * s, 56 * s, 700, OR); y += 96 * s; para(m.range, X, CW, 18 * s, SOFT);
    head('1. 사건과 산출 조건');
    { const z = 18 * s, cw = CW / 2, k = 168 * s;
      for (let i = 0; i < m.facts.length; i += 2) { const y0 = y; let mx = y;
        m.facts.slice(i, i + 2).forEach(([a, b], j) => { const x = X + j * cw; put(a, x + 10, y0 + 5 * s + z * 1.02, z, 400, SOFT); y = y0 + 5 * s - z * .1; para(b, x + 10 + k, cw - k - 24, z, INK, 600); mx = Math.max(mx, y); });
        y = mx + 6 * s; rule(y); } }
    head('2. 산출내역 (원)'); table([[34], [22, 'r'], [22, 'r'], [22, 'r']], ['항목', '손해액', '산재급여 공제', '책임비율 적용 뒤'], m.items);
    y += 6 * s; para(m.formula, X, CW, 16.5 * s, SOFT);
    if (m.rows.length) { head('3. 일실수입 기간별 계산'); const c = m.rows.slice(0, cap); table([[34], [28], [12, 'r'], [13, 'r'], [19, 'r']], ['기간(사고 뒤 개월)', '월소득', '상실률', '호프만계수', '현가(원)'], c); if (c.length < m.rows.length) { y += 4 * s; para(`외 ${m.rows.length - c.length}개 구간은 대시보드에서 확인하십시오. 위 합계에는 모두 들어 있습니다.`, X, CW, 16.5 * s, SOFT); } }
    let no = m.rows.length ? 4 : 3;
    if (m.heirs) { head(`${no++}. 상속인별 일실수입 (원)`); const c = m.heirs.slice(0, cap); table([[34], [22, 'r'], [22, 'r'], [22, 'r']], ['상속인', '상속액', '유족급여 공제', '책임비율 적용 뒤'], c); if (c.length < m.heirs.length) { y += 4 * s; para(`외 상속인 ${m.heirs.length - c.length}명은 대시보드에서 확인하십시오.`, X, CW, 16.5 * s, SOFT); } }
    head(`${no++}. 책임비율에 따른 예판금 (만 원)`); table(m.sens[0].map(() => [1, 'r']), m.sens[0], [m.sens[1]]);
    head(`${no}. 확인할 점`); const ws = m.warn.slice(0, cap);
    for (const t of ws) { const z = 17 * s; put('·', X + 6, y + z * 1.12, z, 700); para(t, X + 24, CW - 24, z, INK); y += 3 * s; }
    if (ws.length < m.warn.length) para(`외 ${m.warn.length - ws.length}가지는 대시보드에서 확인하십시오.`, X + 24, CW - 24, 17 * s, OR, 600);
    const end = y; y = H - 120; rule(y); y += 8; for (const t of m.foot) para(t, X, CW, 15.5, SOFT);
    return end;
  }
  function draw(m) {
    const k = 1.6, c = document.createElement('canvas'); c.width = W * k; c.height = H * k; const g = c.getContext('2d'); g.scale(k, k); g.textBaseline = 'alphabetic';
    const max = H - 134; let s = 1, cap = 99;
    const fits = () => paint(g, m, s, cap, true) <= max;
    // 글자를 먼저 줄이고(본문 약 9pt→6.5pt), 그래도 넘치면 긴 표와 목록을 줄인다
    while (!fits()) { if (s > .74) s -= .02; else if (cap > 12) cap = 12; else if (cap > 2) cap--; else break; }
    paint(g, m, s, cap, false); return { canvas: c, scale: s, cap };
  }
  function pdf(c, title) {
    const bin = atob(c.toDataURL('image/jpeg', .92).split(',')[1]), img = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) img[i] = bin.charCodeAt(i);
    const hex = '<FEFF' + [...title].map(ch => ch.charCodeAt(0).toString(16).padStart(4, '0').toUpperCase()).join('') + '>';
    const parts = [], off = []; let n = 0; const enc = new TextEncoder(), add = v => { const b = typeof v === 'string' ? enc.encode(v) : v; parts.push(b); n += b.length; }, obj = v => { off.push(n); add(`${off.length} 0 obj\n${v}`); };
    const w = 595.28, h = 841.89, body = `q ${w} 0 0 ${h} 0 0 cm /I Do Q`;
    add('%PDF-1.4\n'); add(new Uint8Array([37, 226, 227, 207, 211, 10]));
    obj('<</Type/Catalog/Pages 2 0 R/Lang(ko-KR)>>\nendobj\n'); obj('<</Type/Pages/Kids[3 0 R]/Count 1>>\nendobj\n');
    obj(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</I 5 0 R>>>>/Contents 4 0 R>>\nendobj\n`);
    obj(`<</Length ${body.length}>>\nstream\n${body}\nendstream\nendobj\n`);
    obj(`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${img.length}>>\nstream\n`); add(img); add('\nendstream\nendobj\n');
    obj(`<</Title${hex}>>\nendobj\n`);
    const x = n; add(`xref\n0 ${off.length + 1}\n0000000000 65535 f \n${off.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${off.length + 1}/Root 1 0 R/Info 6 0 R>>\nstartxref\n${x}\n%%EOF\n`);
    return new Blob(parts, { type: 'application/pdf' });
  }
  root.GJPDF = { draw, pdf, FONT: F };
})(typeof globalThis !== 'undefined' ? globalThis : this);

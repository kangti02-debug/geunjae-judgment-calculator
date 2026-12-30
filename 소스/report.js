/* 산출 결과를 A4(1장 또는 필요 시 2장 이상) 그림으로 그려 PDF로 싼다.
   외부 라이브러리와 글꼴 내장이 필요 없다. 확인사항(warn), 사건 조건, 표 행은 길어도 줄 단위로 분할해 절대 생략·잘림이 없다. 단위: A4 폭 1240 */
(function (root) {
  const W = 1240, H = 1754, M = 84, FOOT_Y = H - 122, MAX_Y = FOOT_Y - 18;
  const F = '"IBM Plex Sans KR","Malgun Gothic","Apple SD Gothic Neo","Noto Sans CJK KR","Noto Sans KR",sans-serif';
  const INK = '#1f1814', SOFT = '#5c514b', LINE = '#ddd2cb', OR = '#c93c00', PANEL = '#f6f1ee';

  function makeCanvas(k) {
    const c = document.createElement('canvas');
    c.width = Math.round(W * k);
    c.height = Math.round(H * k);
    const g = c.getContext('2d');
    g.scale(k, k);
    g.textBaseline = 'alphabetic';
    return { c, g };
  }

  // s: 글자와 간격 배율, multi: 넘칠 때 다음 쪽으로 분할할지 여부, dry: 높이·쪽수만 계산
  function renderPass(m, s, multi, dry, totalPages) {
    const k = 1.6, X = M, R = W - M, CW = R - X;
    const pages = [];
    let cur = makeCanvas(k), g = cur.g, y = 76, pageNo = 1, overflow = false;

    const font = (z, b) => { g.font = `${b || 400} ${z}px ${F}`; };
    const put = (t, x, yy, z, b, c, al) => {
      font(z, b);
      if (dry) return;
      g.fillStyle = c || INK;
      g.textAlign = al || 'left';
      g.fillText(t, x, yy);
    };
    const wrap = (t, w, z, b) => {
      font(z, b);
      const out = []; let L = '';
      for (const tok of String(t ?? '').split(/(?<= )/)) {
        if (g.measureText((L + tok).trimEnd()).width <= w) { L += tok; continue; }
        if (L) out.push(L.trimEnd());
        L = '';
        for (const ch of tok) {
          if (g.measureText(L + ch).width > w) { out.push(L); L = ''; }
          L += ch;
        }
      }
      if (L.trim()) out.push(L.trimEnd());
      return out.length ? out : [''];
    };
    const rule = (yy, c, h) => {
      if (!dry) { g.fillStyle = c || LINE; g.fillRect(X, yy, CW, h || 1.5); }
    };

    function drawFooter(pNo, pTot) {
      if (dry) return;
      rule(FOOT_Y, LINE, 1.5);
      let fy = FOOT_Y + 8;
      const lines = m.foot || [];
      lines.forEach((t, idx) => {
        const isMaker = idx === lines.length - 1;
        const z = isMaker ? 13 : 14.5;
        for (const l of wrap(t, CW - 90, z, 400)) {
          fy += z * 1.38;
          put(l, X, fy - z * .28, z, 400, SOFT);
        }
      });
      if (pTot > 0) {
        put(`${pNo} / ${pTot}`, R, FOOT_Y + 26, 15, 600, SOFT, 'right');
      }
    }

    function initPage(isFirst) {
      if (!dry) {
        g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
        g.fillStyle = OR; g.fillRect(0, 0, W, isFirst ? 16 : 10);
      }
      if (isFirst) {
        y = 76;
        put('근재보험 예판금 산출 보고서', X, y + 30, 38, 700);
        put('작성일 ' + m.date, R, y + 6, 18, 400, SOFT, 'right');
        put(m.statusTag || '내부 검토용', R, y + 32, 18, 600, OR, 'right');
        y += 48;
      } else {
        y = 58;
        const contTitle = '근재보험 예판금 산출 보고서 (계속)' + (m.name ? ' · ' + m.name.slice(0, 36) : '');
        put(contTitle, X, y + 18, 20, 700, SOFT);
        put('작성일 ' + m.date, R, y + 18, 16, 400, SOFT, 'right');
        y += 30;
        rule(y, INK, 1.8);
        y += 16 * s;
      }
    }

    function nextPage() {
      drawFooter(pageNo, totalPages);
      if (!dry) pages.push(cur.c);
      pageNo++;
      cur = makeCanvas(k); g = cur.g;
      initPage(false);
    }

    function ensure(needH) {
      if (y + needH <= MAX_Y) return;
      if (multi) {
        nextPage();
      } else {
        overflow = true;
      }
    }

    const para = (t, x, w, z, c, b) => {
      const ls = wrap(t, w, z, b);
      const lh = z * 1.42;
      for (const l of ls) {
        ensure(lh);
        y += lh;
        put(l, x, y - z * .3, z, b, c);
      }
    };

    const head = (t, minBodyH) => {
      const hh = 56 * s;
      ensure(hh + (minBodyH || 36 * s));
      y += 22 * s;
      put(t, X, y + 22 * s, 23 * s, 700);
      y += 34 * s;
    };

    // 표: 한 행이 한 쪽을 넘는 초장문 셀이어도 줄 단위로 분할해 헤더를 반복하고 절대 MAX_Y를 넘기지 않는다.
    const table = (cols, hd, rows) => {
      const z = 17.5 * s, lineH = z * 1.36, pad = 11 * s;
      const tot = cols.reduce((a, c) => a + c[0], 0);
      let at = X;
      const P = cols.map(([w, al]) => { const o = { x: at, w: w / tot * CW, al }; at += o.w; return o; });
      const wrapRow = (r, b) => r.map((t, i) => wrap(t, P[i].w - 20, z, b));
      const drawSlice = (cells, startLine, count, b, c, bg) => {
        const h = count * lineH + pad;
        if (!dry && bg) { g.fillStyle = bg; g.fillRect(X, y, CW, h); }
        cells.forEach((ls, i) => {
          for (let j = 0; j < count; j++) {
            const l = ls[startLine + j];
            if (l === undefined) continue;
            const ty = y + 5 * s + z * 1.02 + j * lineH;
            if (P[i].al === 'r') put(l, P[i].x + P[i].w - 10, ty, z, b, c, 'right');
            else put(l, P[i].x + 10, ty, z, b, c);
          }
        });
        y += h;
      };

      const hdCells = wrapRow(hd, 600);
      const hdLines = Math.max(1, ...hdCells.map(e => e.length));
      const hdH = hdLines * lineH + pad;
      // 헤더와 최소 1줄이 함께 들어갈 공간 확보
      ensure(hdH + lineH + pad);
      drawSlice(hdCells, 0, hdLines, 600, SOFT, PANEL);

      for (const r of rows) {
        const b = r.b ? 700 : 400;
        const cells = wrapRow(r.t || r, b);
        const totalLines = Math.max(1, ...cells.map(e => e.length));
        const fullH = totalLines * lineH + pad;
        if (y + fullH <= MAX_Y) {
          drawSlice(cells, 0, totalLines, b, INK, null);
          rule(y, r.b ? INK : LINE);
          continue;
        }
        if (!multi) {
          overflow = true;
          drawSlice(cells, 0, totalLines, b, INK, null);
          rule(y, r.b ? INK : LINE);
          continue;
        }
        // 남은 공간에 최소 1줄이 안 들어가면 먼저 다음 쪽으로 이동(헤더 반복)
        if (y + lineH + pad > MAX_Y) {
          nextPage();
          drawSlice(hdCells, 0, hdLines, 600, SOFT, PANEL);
        }
        let cursor = 0;
        while (cursor < totalLines) {
          const avail = Math.max(lineH + pad, MAX_Y - y);
          const fit = Math.max(1, Math.floor((avail - pad) / lineH));
          const take = Math.min(totalLines - cursor, fit);
          drawSlice(cells, cursor, take, b, INK, null);
          cursor += take;
          if (cursor < totalLines) {
            nextPage();
            drawSlice(hdCells, 0, hdLines, 600, SOFT, PANEL);
          } else {
            rule(y, r.b ? INK : LINE);
          }
        }
      }
    };

    initPage(true);
    if (m.name) para('사건명: ' + m.name, X, CW, 20, INK, 600);
    if (m.sample) para('가상의 예시 값으로 계산한 보고서입니다. 실제 사건의 결과가 아닙니다.', X, CW, 19, OR, 700);
    if (m.statusNote) para(m.statusNote, X, CW, 16.5, OR, 600);
    y += 10; rule(y, INK, 2.5); y += 16 * s;

    ensure(94 * s);
    put('예판금', X, y + 26 * s, 22 * s, 600, SOFT);
    put(m.pay, X, y + 80 * s, 54 * s, 700, OR);
    y += 94 * s;
    para(m.range, X, CW, 17.5 * s, SOFT);

    // 1. 사건과 산출 조건 (긴 값도 줄 단위로 쪽 분할해 잘림 방지)
    head('1. 사건과 산출 조건', 60 * s);
    {
      const z = 17.5 * s, lh = z * 1.42, cw = CW / 2, kW = 172 * s;
      for (let i = 0; i < m.facts.length; i += 2) {
        const pair = m.facts.slice(i, i + 2);
        const wrapped = pair.map(([a, b]) => [a, wrap(b, cw - kW - 24, z, 600)]);
        const maxLines = Math.max(1, ...wrapped.map(([, ls]) => ls.length));
        const pairH = maxLines * lh + 12 * s;
        if (y + pairH > MAX_Y && pairH <= MAX_Y - 120 && multi) nextPage();
        let started = false;
        for (let li = 0; li < maxLines; li++) {
          ensure(lh + (li === maxLines - 1 ? 6 * s : 0));
          const rowY = y;
          wrapped.forEach(([a, ls], j) => {
            const x = X + j * cw;
            if (li === 0 && !started) put(a, x + 10, rowY + 5 * s + z * 1.02, z, 400, SOFT);
            if (ls[li] !== undefined) put(ls[li], x + 10 + kW, rowY + 5 * s + z * 1.02, z, 600, INK);
          });
          started = true;
          y += lh;
        }
        y += 6 * s;
        rule(y);
      }
    }

    head('2. 산출내역 (원)', 80 * s);
    table([[34], [22, 'r'], [22, 'r'], [22, 'r']], ['항목', '손해액', '산재급여 공제', '책임비율 적용 뒤'], m.items);
    y += 6 * s;
    para(m.formula, X, CW, 16 * s, SOFT);

    let no = 3;
    if (m.rows.length) {
      head(`${no++}. 일실수입 기간별 계산`, 75 * s);
      table([[34], [28], [12, 'r'], [13, 'r'], [19, 'r']], ['기간(사고 뒤 개월)', '월소득', '상실률', '호프만계수', '현가(원)'], m.rows);
    }
    if (m.heirs && m.heirs.length) {
      head(`${no++}. 상속인별 일실수입 (원)`, 75 * s);
      table([[34], [22, 'r'], [22, 'r'], [22, 'r']], ['상속인', '상속액', '유족급여 공제', '책임비율 적용 뒤'], m.heirs);
    }

    head(`${no++}. 책임비율에 따른 예판금 (만 원)`, 70 * s);
    table(m.sens[0].map(() => [1, 'r']), m.sens[0], [m.sens[1]]);

    // 확인할 점: 한 항목이 길어도 줄 단위로 쪽 분할해 절대 생략·잘림 방지
    head(`${no}. 확인할 점`, 50 * s);
    for (const t of m.warn) {
      const z = 16.5 * s, lh = z * 1.42;
      const ls = wrap(t, CW - 24, z, 400);
      ls.forEach((l, li) => {
        ensure(lh);
        if (li === 0) put('·', X + 6, y + z * 1.12, z, 700);
        y += lh;
        put(l, X + 24, y - z * .3, z, 400, INK);
      });
      y += 3 * s;
    }

    if (y > MAX_Y) overflow = true;
    drawFooter(pageNo, totalPages);
    if (!dry) pages.push(cur.c);
    return { canvases: pages, pageCount: pageNo, overflow };
  }

  function draw(m) {
    // 1장 안에 가독성 하한(0.84) 이상으로 모두 들어가면 1장, 넘치면 경고·표 생략 없이 2장 이상으로 분할한다.
    let singleScale = null;
    for (let s = 1.0; s >= 0.839; s = +(s - 0.02).toFixed(2)) {
      const chk = renderPass(m, s, false, true, 1);
      if (!chk.overflow) { singleScale = s; break; }
    }
    if (singleScale !== null) {
      const res = renderPass(m, singleScale, false, false, 1);
      return { canvas: res.canvases[0], canvases: res.canvases, scale: singleScale, pageCount: 1, overflow: res.overflow };
    }
    const multiScale = 0.92;
    const countRun = renderPass(m, multiScale, true, true, 0);
    const res = renderPass(m, multiScale, true, false, countRun.pageCount);
    return { canvas: res.canvases[0], canvases: res.canvases, scale: multiScale, pageCount: res.pageCount, overflow: res.overflow };
  }

  function pdf(canvasesOrOne, title) {
    const list = Array.isArray(canvasesOrOne) ? canvasesOrOne : [canvasesOrOne];
    const hex = '<FEFF' + [...title].map(ch => ch.charCodeAt(0).toString(16).padStart(4, '0').toUpperCase()).join('') + '>';
    const parts = [], off = [];
    let n = 0;
    const enc = new TextEncoder();
    const add = v => { const b = typeof v === 'string' ? enc.encode(v) : v; parts.push(b); n += b.length; };
    const obj = v => { off.push(n); add(`${off.length} 0 obj\n${v}`); };

    const w = 595.28, h = 841.89, body = `q ${w} 0 0 ${h} 0 0 cm /I Do Q`;
    const pageObjIds = list.map((_, i) => 3 + i * 3);

    add('%PDF-1.4\n');
    add(new Uint8Array([37, 226, 227, 207, 211, 10]));
    obj('<</Type/Catalog/Pages 2 0 R/Lang(ko-KR)>>\nendobj\n');
    obj(`<</Type/Pages/Kids[${pageObjIds.map(id => id + ' 0 R').join(' ')}]/Count ${list.length}>>\nendobj\n`);

    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      const bin = atob(c.toDataURL('image/jpeg', .92).split(',')[1]);
      const img = new Uint8Array(bin.length);
      for (let j = 0; j < bin.length; j++) img[j] = bin.charCodeAt(j);
      const contId = 4 + i * 3, imgId = 5 + i * 3;
      obj(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</I ${imgId} 0 R>>>>/Contents ${contId} 0 R>>\nendobj\n`);
      obj(`<</Length ${body.length}>>\nstream\n${body}\nendstream\nendobj\n`);
      obj(`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${img.length}>>\nstream\n`);
      add(img);
      add('\nendstream\nendobj\n');
    }

    const infoId = 3 + list.length * 3;
    obj(`<</Title${hex}>>\nendobj\n`);
    const x = n;
    add(`xref\n0 ${off.length + 1}\n0000000000 65535 f \n${off.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${off.length + 1}/Root 1 0 R/Info ${infoId} 0 R>>\nstartxref\n${x}\n%%EOF\n`);
    return new Blob(parts, { type: 'application/pdf' });
  }

  root.GJPDF = { draw, pdf, FONT: F, MAX_Y };
})(typeof globalThis !== 'undefined' ? globalThis : this);

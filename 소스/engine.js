/* 근재보험 예판금 산출 엔진. 화면과 무관한 순수 계산만 둔다. 금액 단위: 원 */
(function (root) {
  const D = s => { const [y, m, d] = String(s).split('-').map(Number); return { y, m, d }; };
  const iso = o => `${o.y}-${String(o.m).padStart(2, '0')}-${String(o.d).padStart(2, '0')}`;
  const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  // 두 날짜 사이의 개월수. 월 미만은 버림(floor)이 원칙, 노임이 바뀌는 경계만 올림
  function months(a, b, up) {
    if (!a || !b || cmp(a, b) >= 0) return 0;
    const A = D(a), B = D(b);
    let n = (B.y - A.y) * 12 + B.m - A.m;
    if (B.d < A.d) n--;
    if (up && B.d !== A.d) n++;
    return Math.max(0, n);
  }
  const addYears = (s, n) => { const o = D(s); const y = o.y + n; const d = o.m === 2 && o.d === 29 && (y % 4 || (y % 100 === 0 && y % 400)) ? 28 : o.d; return iso({ y, m: o.m, d }); };
  const days = (a, b) => Math.max(0, Math.round((Date.parse(b) - Date.parse(a)) / 864e5));

  // 단리 연금현가율(월 5/12%), 누계 240 상한 (최대 12,000개월 = 1,000년 방어 상한)
  const HT = [0];
  function H(n) {
    n = Math.min(12000, Math.max(0, Math.floor(Number.isFinite(n) ? n : 0)));
    for (let k = HT.length; k <= n; k++) HT[k] = HT[k - 1] + 1 / (1 + k * 5 / 1200);
    return Math.min(240, HT[n]);
  }
  const pv = m => 1 / (1 + m * 5 / 1200);

  const DIS = { 1: 1474, 2: 1309, 3: 1155, 4: 1012, 5: 869, 6: 737, 7: 616, 8: 495, 9: 385, 10: 297, 11: 220, 12: 154, 13: 99, 14: 55 };

  // 장해보상연금 연간 일수(산재보험법 별표 2). 1~3급은 연금만, 8~14급은 일시금만
  const PEN = { 1: 329, 2: 291, 3: 257, 4: 224, 5: 193, 6: 164, 7: 138 };

  // 기간을 노임 변경 시점마다 잘라 [시작월, 끝월, 일노임]으로 돌려준다
  function wageRows(accident, m0, m1, table) {
    const cuts = table.map(([from, w]) => [months(accident, from, true), w]);
    const out = [];
    for (let i = 0; i < cuts.length; i++) {
      const s = i === 0 ? 0 : cuts[i][0], e = i + 1 < cuts.length ? cuts[i + 1][0] : Infinity;
      const a = Math.max(s, m0), b = Math.min(e, m1);
      if (b > a) out.push([a, b, cuts[i][1]]);
    }
    return out;
  }

  /* 법정상속분(민법 1000·1003·1009조)과 유족급여 수급권자의 몫.
     spouse: legal 법률상 | fact 사실혼(상속권 없음) | none
     kidsY: 연금을 받을 수 있는 자녀(25세 미만, 생계 같이), parY: 연금을 받을 수 있는 부모(60세 이상, 생계 같이)
     연금은 산재보험법 63조 순위(배우자만, 없으면 자격 있는 자녀, 부모), 일시금은 65조 순위(배우자, 자녀 전원, 부모 전원)
     recv: auto 또는 spouse | child | parent 로 직접 지정 */
  function heirs(o) {
    const int = v => { const n = Math.floor(Number(v) || 0); return Number.isFinite(n) ? Math.max(0, n) : 0; };
    const kids = Math.min(50, int(o.kids)), parInput = Math.min(2, int(o.parents)), par = kids ? 0 : parInput;
    const sp = o.spouse === 'legal', anySp = o.spouse !== 'none' && !!o.spouse, den = (sp ? 3 : 0) + 2 * (kids + par);
    const ky = Math.min(kids, int(o.kidsY));
    // 자녀가 없을 때는 실제 부모 수(par) 이내로만 연금 자격 부모 수를 제한(존재하지 않는 부모 배제)
    const py = kids ? (parInput > 0 ? Math.min(parInput, int(o.parY)) : Math.min(2, int(o.parY))) : Math.min(par, int(o.parY));
    const able = anySp || ky > 0 || py > 0;
    const pension = o.mode !== 'lump' && able;
    const list = [];
    if (sp) list.push({ who: 'spouse', name: '배우자', num: 3 });
    for (let i = 0; i < kids; i++) list.push({ who: 'child', name: kids > 1 ? `자녀${i + 1}` : '자녀', num: 2 });
    for (let i = 0; i < par; i++) list.push({ who: 'parent', name: par > 1 ? `부모${i + 1}` : '부모', num: 2 });
    const rawRecvN = o.recvN, hasRecvN = rawRecvN !== null && rawRecvN !== undefined && String(rawRecvN).trim() !== '';
    let recv, want, recvCapped = false, recvZero = false;
    if (o.recv && o.recv !== 'auto') {
      recv = o.recv;
      if (recv === 'spouse') {
        want = 1;
      } else {
        want = hasRecvN ? int(rawRecvN) : 99;
        if (hasRecvN && want === 0) recvZero = true;
      }
    }
    else if (anySp) { recv = 'spouse'; want = 1; }
    else if (pension) { recv = ky ? 'child' : 'parent'; want = ky || py; }
    else { recv = kids ? 'child' : 'parent'; want = 99; }
    const same = list.filter(h => h.who === recv);
    const maxElig = pension ? (recv === 'spouse' ? (anySp ? 1 : 0) : recv === 'child' ? ky : recv === 'parent' ? py : 0) : same.length;
    const capN = Math.min(same.length, maxElig);
    if (o.recv && o.recv !== 'auto' && hasRecvN && want > capN && same.length > capN) recvCapped = true;
    const n = Math.min(capN, want);
    same.slice(0, n).forEach(h => h.recv = true);
    list.forEach(h => { h.share = den ? h.num / den : 0; });
    // 연금 가산: 수급권자와 생계를 같이한 수급자격자 1명마다 5%, 20%까지(별표 3)
    const heads = (anySp ? 1 : 0) + ky + py, penRate = 0.47 + Math.min(0.2, 0.05 * heads);
    return { list, den, recv, n, able, pension, penRate, recvCapped, recvZero, share: den ? same.slice(0, n).reduce((a, h) => a + h.share, 0) : 0 };
  }

  /* 부위별 장해를 합친 상실률(%): 1 − Π(1 − 상실률 × (1 − 기왕증)). m = 치료 종결 뒤 개월. m을 비우면 영구장해만 */
  function combine(parts, m, noPre) {
    let k = 1;
    for (const p of parts) if (!p.temp || (m !== undefined && m < p.months)) k *= 1 - Math.min(100, p.rate) / 100 * (noPre ? 1 : 1 - (p.pre || 0) / 100);
    return (1 - k) * 100;
  }

  /* 공제 후 과실상계. 같은 성질끼리만 빼고, 남는 급여를 다른 항목으로 넘기지 않는다 */
  const net = (loss, benefit, r) => Math.max(0, loss - benefit) * r;

  function calc(x) {
    const r = x.ratio / 100, death = x.kind === 'death', warn = [];
    const work = addYears(x.birth, x.workAge);
    const mWork = months(x.accident, work);
    const mCare = death ? 0 : Math.min(months(x.accident, x.careEnd), mWork);
    const perm = Math.min(100, Math.max(0, x.loss)), temp = Math.min(100, Math.max(0, x.tempLoss || 0));
    const mTemp = temp ? Math.min(mWork, mCare + (x.tempMonths || 0)) : mCare;
    const keep = 1 - (x.preexist || 0) / 100;
    const living = death ? 2 / 3 : 1;
    if (!mWork) warn.push('가동연한이 이미 지나 일실수입이 0원입니다. 가동연한을 더 길게 볼 사정이 있으면 직접 넣으십시오.');

    // 월소득 구간: 노임 방식은 노임표, 급여 방식은 정년까지 급여 뒤 보통인부
    // 외국인 근로자(대법원 98다25825): 국내 취업가능기간까지는 국내 소득, 그 뒤는 본국 소득
    const fg = x.foreign && x.foreign.stayEnd && x.foreign.home !== null && x.foreign.home !== undefined ? x.foreign : null;
    const mStay = fg ? Math.min(mWork, months(x.accident, fg.stayEnd)) : mWork;
    function domestic(m0, m1) {
      const lab = (a, b, t) => wageRows(x.accident, a, b, t).map(([s, e, w]) => ({ s, e, monthly: w * x.workDays, note: `${w.toLocaleString('ko-KR')}원 × ${x.workDays}일` }));
      if (x.incomeType !== 'salary') return lab(m0, m1, x.wages);
      const mRet = Math.min(mWork, months(x.accident, addYears(x.birth, x.retireAge)));
      const out = [];
      if (Math.min(m1, mRet) > m0) out.push({ s: m0, e: Math.min(m1, mRet), monthly: x.salary, note: '월급여' });
      if (m1 > Math.max(m0, mRet)) out.push(...lab(Math.max(m0, mRet), m1, x.commonWages));
      return out;
    }
    function income(m0, m1) {
      const out = Math.min(m1, mStay) > m0 ? domestic(m0, Math.min(m1, mStay)) : [];
      if (fg && m1 > Math.max(m0, mStay)) out.push({ s: Math.max(m0, mStay), e: m1, monthly: fg.home, note: '귀국 뒤 본국 소득' });
      return out;
    }
    const rows = [];
    function lossOver(m0, m1, rate, part) {
      if (m1 <= m0 || !rate) return 0;
      let t = 0;
      for (const g of income(m0, m1)) {
        const h = H(g.e) - H(g.s), amt = Math.floor(g.monthly * living * rate * h);
        rows.push({ part, s: g.s, e: g.e, monthly: g.monthly, note: g.note, rate, h, amt });
        t += amt;
      }
      return t;
    }
    const A1 = death ? 0 : lossOver(0, mCare, 1, '휴업기간');
    let A2;
    if (death) A2 = lossOver(0, mWork, 1, '사망');
    else if (x.parts && x.parts.length) {
      // 한시장해가 끝나는 시점마다 구간을 나눈다. 기왕증은 부위마다 반영했으므로 다시 곱하지 않는다
      const ends = [...new Set(x.parts.filter(p => p.temp && p.months > 0).map(p => Math.min(mWork, mCare + p.months)))].sort((a, b) => a - b);
      let at = mCare; A2 = 0;
      for (const e of [...ends, mWork]) if (e > at) { A2 += lossOver(at, e, Math.min(1, Math.max(0, (combine(x.parts, at - mCare) + (x.shift || 0)) / 100)), e < mWork || ends.includes(e) ? '치료 종결 뒤(한시장해 포함)' : '치료 종결 뒤'); at = e; }
    }
    else {
      const both = 1 - (1 - perm / 100) * (1 - temp / 100);
      A2 = lossOver(mCare, mTemp, both * keep, temp ? '치료 종결 뒤(한시장해 포함)' : '치료 종결 뒤');
      A2 += lossOver(mTemp, mWork, perm / 100 * keep, '치료 종결 뒤');
    }
    const sev = x.severance || 0;            // 일실퇴직금(사고시 현가 입력)
    const lifeM = Math.round((x.lifeYears || 0) * 12);

    // 향후치료비·보조구: {amount, every(년, 0이면 한 번), first(사고 뒤 개월)}
    const FUT_CAP = 1200;
    const fut = (x.future || []).filter(f => f.amount > 0).map(f => {
      let t = 0, n = 0, truncated = false;
      const startM = Math.max(0, Math.round(f.first || 0));
      if (!f.every) { t = f.amount * pv(startM); n = 1; }
      else {
        const step = Math.max(1, Math.round(f.every * 12));
        for (let m = startM; m <= lifeM; m += step) {
          if (n >= FUT_CAP) { truncated = true; break; }
          t += f.amount * pv(m); n++;
        }
      }
      return { ...f, count: n, truncated, pv: Math.floor(t * keep) };
    });
    if (!death && fut.some(f => f.truncated)) warn.push(`반복 향후치료비·보조구 횟수가 상한(${FUT_CAP}회)을 넘어 일부 기간이 제외되었습니다. 반복 주기와 여명을 확인하십시오.`);
    const futSum = death ? 0 : fut.reduce((a, f) => a + f.pv, 0);

    // 개호비: 보통인부 노임 × 인원 × 365/12
    let care = 0; const careRows = [];
    if (!death && x.careN > 0) {
      const s = x.careFrom || 0, e = Math.max(s, x.careToLife ? lifeM : (x.careTo || 0));
      for (const [a, b, w] of wageRows(x.accident, s, e, x.commonWages)) {
        const h = H(b) - H(a), amt = Math.floor(w * x.careN * 365 / 12 * h * keep);
        careRows.push({ s: a, e: b, w, h, amt }); care += amt;
      }
    }
    const past = death ? (x.past || 0) : Math.floor((x.past || 0) * keep), funeral = death ? (x.funeral || 0) : 0;

    // 산재급여: 빈칸이면 평균임금으로 추정
    const aw = x.avgWage || 0;
    const restDays = death ? 0 : (x.restDays ?? days(x.accident, x.careEnd));
    const est = {
      rest: restDays >= 4 ? Math.floor(aw * 0.7 * restDays) : 0,
      dis: x.grade ? Math.floor(aw * DIS[x.grade]) : 0,
      surv: Math.floor(aw * 1300), fun: Math.floor(aw * 120)
    };
    const pick = (v, e) => v === null || v === undefined || v === '' ? e : v;
    const b = {
      rest: death ? 0 : pick(x.bRest, est.rest), dis: death ? 0 : pick(x.bDis, est.dis),
      surv: death ? pick(x.bSurv, est.surv) : 0, fun: death ? pick(x.bFun, est.fun) : 0,
      nurse: death ? 0 : (x.bNurse || 0), fMed: death ? 0 : (x.bFutMed || 0), fNurse: death ? 0 : (x.bFutNurse || 0)
    };
    if (x.noIns) warn.push('산재 급부가 이루어지지 않은 상태입니다. 사용자배상책임 특별약관 제1조 제2항은 급부가 이루어진 경우에 한하여 보상한다고 정합니다.');
    const hr = death && x.family ? heirs({ ...x.family, mode: x.survMode }) : null, sh = x.share ?? (hr ? hr.share : 0);
    const noHeir = !!(death && !x.ownShare && hr && hr.list.length === 0);
    if (noHeir) warn.push('입력된 법정상속인(법률상 배우자·자녀·부모)이 없습니다. 실제 손해배상 청구권자와 상속분을 별도로 확인하십시오.');
    if (death && !x.ownShare && hr && hr.recvCapped) warn.push('직접 지정한 수급 인원이 연금 수급자격자 수를 넘어 자격자 수만큼만 유족급여를 공제했습니다.');
    if (death && !x.ownShare && hr && hr.recvZero) warn.push('수급 인원이 0명으로 지정되어 유족급여를 공제하지 않았습니다.');
    const items = [];
    const add = (key, name, loss, ben, ben2) => {
      if (loss <= 0) return;
      const u = Math.min(loss, ben), u2 = Math.min(loss, ben + (ben2 || 0));
      items.push({ key, name, loss, used: u, usedIns: u2, given: ben + (ben2 || 0), law: net(loss, ben, r), ins: net(loss, ben + (ben2 || 0), r), oldLaw: Math.max(0, loss * r - ben), oldIns: Math.max(0, loss * r - ben - (ben2 || 0)) });
    };
    if (death) {
      // 유족급여는 수급권자가 물려받은 몫에서만 공제. 연금도 일시금 1,300일분을 받은 것으로 본다(산재보험법 80조 2항)
      const T = A2 + sev, cap = Math.floor(T * sh), used = Math.min(b.surv, cap), wait = x.survMode === 'wait';
      if (b.surv > cap && sh > 0) warn.push('유족급여가 수급권자의 상속분을 넘습니다. 넘는 부분은 다른 상속인의 몫에서 빼지 않았습니다.');
      add('lost', '일실수입·일실퇴직금', T, wait ? 0 : used, wait ? used : 0);
      if (items[0]) { const old = v => Math.max(0, T * sh * r - v) + T * (1 - sh) * r; items[0].given = b.surv; items[0].oldLaw = old(wait ? 0 : b.surv); items[0].oldIns = old(b.surv); }
      add('past', '사망 전 치료비(본인 부담)', past, 0);
      add('fun', '장례비', funeral, b.fun);
    } else {
      add('rest', '휴업기간 일실수입', A1, b.rest);
      add('lost', '이후 일실수입·일실퇴직금', A2 + sev, x.disMode === 'wait' ? 0 : b.dis, x.disMode === 'wait' ? b.dis : 0);
      add('past', '기왕치료비(본인 부담)', past, 0);
      add('fut', '향후치료비·보조구', futSum, 0, b.fMed);
      add('care', '개호비', care, b.nurse, b.fNurse);
    }
    const sum = k => items.reduce((a, i) => a + i[k], 0);
    const gross = sum('loss');

    // 위자료
    const lossRate = death ? 1 : perm / 100;
    const soloAuto = Math.round(x.solBase * lossRate * r / 1e4) * 1e4;
    const sol = x.solMode === 'auto' ? soloAuto : (x.solFixed || 0);

    const prepaid = x.prepaid || 0;
    const lawPrin = Math.max(0, sum('law') + sol - prepaid);
    let insPrin = Math.max(0, sum('ins') + sol - prepaid);
    // 피재자과실담보 특별약관(사망 한정): 본인 과실로 못 받는 재산상 손해를 더함(약관상 사업주 책임 0% 제외)
    let faultCover = 0;
    if (death && x.faultCover && r > 0) faultCover = items.reduce((a, i) => a + Math.max(0, i.loss - i.usedIns) * (1 - r), 0);
    if (death && x.faultCover && r === 0) warn.push('사업주 책임비율이 0%인 경우 약관상 피재자과실담보 특별약관은 적용되지 않습니다.');
    // 지연손해금(선고일까지 연 5%)과 소송비용: in 한도 안, out 한도와 별도, 그 밖은 더하지 않음
    const delayDays = x.judge ? days(x.accident, x.judge) : 0, cost = x.cost || 0;
    const limit = x.limit > 0 ? x.limit : Infinity, ded = x.deduct || 0;
    function pays(prin, fc) {
      const delay = x.delayMode === 'in' || x.delayMode === 'out' ? Math.floor(prin * 0.05 * delayDays / 365) : 0;
      const loss = prin + fc + (x.delayMode === 'in' ? delay : 0) + (x.costMode === 'in' ? cost : 0);
      const outside = (x.delayMode === 'out' ? delay : 0) + (x.costMode === 'out' ? cost : 0);
      let pay = x.dedOrder === 'after' ? Math.max(0, Math.min(loss, limit) - ded) : Math.min(limit, Math.max(0, loss - ded));
      const solo = pay;
      // 보통약관 제9조: 각자 산출한 보험금 합계가 손해액을 넘을 때 비례분담
      if (x.other > 0 && pay + x.other > loss) pay = loss * pay / (pay + x.other);
      return { delay, loss, outside, solo, inner: Math.floor(pay), pay: Math.floor(pay + outside) };
    }
    const { delay, loss, outside, solo, inner, pay } = pays(insPrin, faultCover);
    // 종전 순서(과실상계 후 공제). 종결 사건과 비교할 때만 쓴다
    const oldLaw = Math.max(0, sum('oldLaw') + sol - prepaid), oldPay = pays(Math.max(0, sum('oldIns') + sol - prepaid), faultCover).pay;
    // 예판금에 넣지 않는 참고 금액: 선고 다음 날부터 연 12%, 원·하청 구상
    const afterDays = x.judge && x.payDay ? days(x.judge, x.payDay) : 0, after = Math.floor(insPrin * 0.12 * afterDays / 365);
    const own = x.inner === null || x.inner === undefined ? null : Math.floor(lawPrin * Math.min(100, x.inner) / 100);
    const recourse = own === null ? 0 : Math.max(0, Math.min(inner, lawPrin) - own);
    const pension = Math.floor(death ? (hr ? aw * 365 * hr.penRate * (x.survMode === 'half' ? 0.5 : 1) : 0) : aw * (PEN[x.grade] || 0));
    if (outside > 0 && x.other > 0) warn.push('한도와 별도로 더한 지연손해금·소송비용은 다른 보험과 나누지 않았습니다.');
    if (loss > limit) warn.push('손해액이 1인당 보상한도액을 넘어 한도까지만 반영했습니다.');
    return { pay, heirs: hr, noHeir, share: sh, mStay: fg ? mStay : null, pension, inner, outside, cost, oldLaw: Math.floor(oldLaw), oldPay, after, afterDays, own, recourse, solo: Math.floor(solo), loss: Math.floor(loss), lawPrin: Math.floor(lawPrin), insPrin: Math.floor(insPrin), items, rows, careRows, fut, gross, sol, soloAuto, faultCover: Math.floor(faultCover), delay, delayDays, prepaid, est, b, restDays, mWork, mCare, mTemp, lifeM, work, warn, A1, A2, care, futSum, sev,
      dedLaw: items.reduce((a, i) => a + i.used, 0), dedIns: items.reduce((a, i) => a + i.usedIns, 0), propIns: Math.floor(sum('ins')), propLaw: Math.floor(sum('law')) };
  }
  root.GJ = { calc, heirs, combine, H, pv, months, addYears, days, wageRows, net, DIS, PEN };
})(typeof globalThis !== 'undefined' ? globalThis : this);

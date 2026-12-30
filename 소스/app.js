{
const $ = i => document.getElementById('gj-' + i), won = n => Math.round(n).toLocaleString('ko-KR');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const strictNum = (v, opt = {}) => {
  const s = String(v ?? '').trim();
  if (s === '') return { empty: true, ok: true, val: null };
  const re = opt.int ? /^(?:\d+|\d{1,3}(?:,\d{3})+)$/ : /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/;
  if (!re.test(s)) return { empty: false, ok: false, val: null };
  const n = Number(s.replace(/,/g, ''));
  if (!Number.isFinite(n)) return { empty: false, ok: false, val: null };
  if (opt.min !== undefined && n < opt.min) return { empty: false, ok: false, val: null };
  if (opt.max !== undefined && n > opt.max) return { empty: false, ok: false, val: null };
  return { empty: false, ok: true, val: n };
};
const num = v => { const p = strictNum(v); return p.ok && p.val !== null ? p.val : 0; };
const blank = v => { const p = strictNum(v); return p.empty ? null : (p.ok ? p.val : null); };
const today = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
const fmtYm = iso => { const [y, m] = String(iso || '').split('-'); return y && m ? `${y}년 ${Number(m)}월` : iso; };

const IDS = ['accident', 'birth', 'careEnd', 'workAge', 'job', 'ownWage', 'salary', 'retireAge', 'workDays', 'severance', 'loss', 'preexist', 'tempLoss', 'tempTerm', 'tempMonths', 'ratio', 'ctype', 'solBase', 'solFixed', 'past', 'funeral', 'lifeYears', 'careN', 'careFrom', 'careTo', 'avgWage', 'grade', 'bRest', 'bDis', 'bNurse', 'bSurv', 'bFun', 'spouse', 'kids', 'parents', 'recv', 'recvN', 'shareOwn', 'kidsY', 'parY', 'survMode', 'disMode', 'bFutMed', 'bFutNurse', 'limit', 'deduct', 'dedOrder', 'prepaid', 'other', 'judge', 'payDay', 'delayMode', 'cost', 'costMode', 'solInt', 'inner', 'endType', 'actual', 'stayEnd', 'homeInc'];
const EXCL = [['noIns', '산재보험 급부가 이루어지지 않음', '특별약관 제1조 제2항. 의무보험 미가입이면 받았을 금액을 뺀 초과분만 봅니다(보통약관 제8조 제3항).'], ['x3y', '재해일부터 3년이 지난 뒤 배상청구를 받음', '특별약관 제3조 제4호'], ['xdust', '티끌, 먼지, 석면, 분진, 소음으로 생긴 손해', '특별약관 제3조 제5호'], ['xsub', '원수급인·하도급인의 근로자(미리 정한 보험료 없음)', '보통약관 제4조 제1항 제4호'], ['xdrive', '근로자의 무면허·음주운전 또는 고의·범죄', '보통약관 제4조 제1항 제2·3호'], ['xintent', '회사의 고의, 또는 고의·중과실 법령위반이 사고 원인', '보통약관 제4조 제1항 제1호']];
const FREE = { tempTerm: '36', workAge: '65', workDays: '20', retireAge: '60', ratio: '70', job: '보통인부', ctype: 'machine', solBase: '100,000,000', funeral: '5,000,000', grade: '', spouse: '', recv: 'auto', survMode: 'pen', disMode: 'lump', delayMode: '', costMode: '', endType: 'suit', dedOrder: 'before' };
const EX = { v: { ...FREE, spouse: 'legal', kids: '2', kidsY: '2', accident: '2024-05-20', birth: '1980-03-10', careEnd: '2025-03-20', loss: '25', avgWage: '120,000', grade: '10', lifeYears: '37', limit: '200,000,000', salary: '3,500,000' }, c: {}, kind: 'injury', inc: 'labor', sol: 'auto', fut: [{ name: '핀 제거', amount: '3,000,000', every: '', first: '24' }], ex: true, touched: ['ratio', 'solBase', 'limit'] };
const BLANK = { v: { ...FREE }, c: {}, kind: 'injury', inc: 'labor', sol: 'auto', fut: [], parts: [], pays: [], touched: [] };

const NUM_RULES = [
  ['workAge', '가동연한(15~120세 정수)', { int: true, min: 15, max: 120 }],
  ['ownWage', '1일 노임(0 이상 숫자)', { int: true, min: 0, max: 1e8 }],
  ['salary', '월급여(0 이상 숫자)', { int: true, min: 0, max: 1e9 }],
  ['retireAge', '정년(15~120세 정수)', { int: true, min: 15, max: 120 }],
  ['workDays', '월 가동일수(1~31일)', { min: 1, max: 31 }],
  ['severance', '일실퇴직금(0 이상 숫자)', { int: true, min: 0, max: 1e11 }],
  ['loss', '영구장해(0~100%)', { min: 0, max: 100 }],
  ['preexist', '기왕증 기여도(0~100%)', { min: 0, max: 100 }],
  ['tempLoss', '한시장해(0~100%)', { min: 0, max: 100 }],
  ['tempMonths', '한시장해 기간(0~1200개월)', { int: true, min: 0, max: 1200 }],
  ['solBase', '위자료 기준금액(0 이상 숫자)', { int: true, min: 0, max: 1e11 }],
  ['solFixed', '위자료 합계(0 이상 숫자)', { int: true, min: 0, max: 1e11 }],
  ['kids', '자녀 수(0~50명)', { int: true, min: 0, max: 50 }],
  ['parents', '부모 수(0~2명)', { int: true, min: 0, max: 2 }],
  ['kidsY', '25세 미만 자녀 수(0~50명)', { int: true, min: 0, max: 50 }],
  ['parY', '60세 이상 부모 수(0~2명)', { int: true, min: 0, max: 2 }],
  ['recvN', '받는 인원(0~50명)', { int: true, min: 0, max: 50 }],
  ['shareOwn', '받는 사람의 상속분(0~100%)', { min: 0, max: 100 }],
  ['avgWage', '평균임금(0 이상 숫자)', { int: true, min: 0, max: 1e8 }],
  ['bRest', '휴업급여(0 이상 숫자)', { int: true, min: 0, max: 1e11 }],
  ['bDis', '장해급여(0 이상 숫자)', { int: true, min: 0, max: 1e11 }],
  ['bNurse', '간병료·간병급여(0 이상 숫자)', { int: true, min: 0, max: 1e11 }],
  ['bSurv', '유족급여(0 이상 숫자)', { int: true, min: 0, max: 1e11 }],
  ['bFun', '산재 장례비(0 이상 숫자)', { int: true, min: 0, max: 1e11 }],
  ['bFutMed', '앞으로 받을 재요양급여(0 이상 숫자)', { int: true, min: 0, max: 1e11 }],
  ['bFutNurse', '앞으로 받을 간병급여(0 이상 숫자)', { int: true, min: 0, max: 1e11 }],
  ['limit', '1인당 보상한도액(1원 이상, 한도 없으면 아래 체크)', { int: true, min: 1, max: 1e12 }],
  ['deduct', '자기부담금(0 이상 숫자)', { int: true, min: 0, max: 1e11 }],
  ['prepaid', '이미 준 배상금(0 이상 숫자)', { int: true, min: 0, max: 1e12 }],
  ['other', '다른 근재보험 산출보험금(0 이상 숫자)', { int: true, min: 0, max: 1e12 }],
  ['past', '기왕치료비(0 이상 숫자)', { int: true, min: 0, max: 1e11 }],
  ['funeral', '장례비(0 이상 숫자)', { int: true, min: 0, max: 1e10 }],
  ['lifeYears', '남은 여명(0~120년)', { min: 0, max: 120 }],
  ['careN', '개호 인원(0~10명)', { min: 0, max: 10 }],
  ['careFrom', '개호 시작(0~1440개월)', { int: true, min: 0, max: 1440 }],
  ['careTo', '개호 끝(0~1440개월)', { int: true, min: 0, max: 1440 }],
  ['cost', '소송비용(0 이상 숫자)', { int: true, min: 0, max: 1e11 }],
  ['solInt', '위자료 내부 기준금액(0 이상 숫자)', { int: true, min: 0, max: 1e11 }],
  ['inner', '내부 부담비율(0~100%)', { min: 0, max: 100 }],
  ['actual', '실제 금액(0 이상 숫자)', { int: true, min: 0, max: 1e12 }],
  ['homeInc', '본국 월소득(0 이상 숫자)', { int: true, min: 0, max: 1e9 }]
];

const MAX_PARTS = 30, MAX_PAYS = 100, MAX_FUTS = 50;
let parts = [], pays = [], futs = [], customWage = null, touched = new Set();
let isEx = false, open = false, R = null, view = 'input', MISS = [];
let last = null, editedAfterClear = false, opSeq = 0;

const commonW = [...COMMON_PAST, ...WAGE_FROM.map((d, i) => [d, WAGE['보통인부'][i]])];
const activeCommon = () => (customWage && Object.prototype.hasOwnProperty.call(customWage.tables, '보통인부') ? customWage.tables['보통인부'] : commonW);
const activeJobs = () => customWage ? Object.keys(customWage.tables) : Object.keys(WAGE);
const activeJobTable = job => {
  if (customWage && Object.prototype.hasOwnProperty.call(customWage.tables, job)) return customWage.tables[job];
  if (job === '보통인부') return commonW;
  if (Object.prototype.hasOwnProperty.call(WAGE, job)) return WAGE_FROM.map((d, i) => [d, WAGE[job][i]]);
  return commonW;
};
const activeWageLabel = () => customWage
  ? `${customWage.sourceName}(${customWage.appliedLabel}, ${customWage.fileName})`
  : `${WAGE_META.sourceName}(${WAGE_META.appliedLabel})`;

function refreshWageUI() {
  const prevJob = $('job').value || '보통인부';
  const jobs = activeJobs();
  $('job').innerHTML = jobs.map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join('');
  $('job').value = jobs.includes(prevJob) ? prevJob : '보통인부';
  $('wagesum').textContent = customWage
    ? `업로드 단가 적용 중 (${customWage.fileName}, 최신 ${customWage.latestDate})`
    : `기본 단가표 적용 중 (${WAGE_META.appliedLabel})`;
  $('wagerst').hidden = !customWage;
  const nonCommon = jobs.filter(j => j !== '보통인부');
  const earliestOther = nonCommon.length
    ? nonCommon.map(j => activeJobTable(j)[0]?.[0] || WAGE_META.otherStart).sort()[0]
    : WAGE_META.otherStart;
  if ($('otherstart')) $('otherstart').textContent = fmtYm(earliestOther);
  if ($('wagefoot')) {
    const srcText = customWage
      ? `${esc(customWage.sourceName)}(${esc(customWage.appliedLabel)}, 파일: ${esc(customWage.fileName)})`
      : `${esc(WAGE_META.sourceName)}(${esc(WAGE_META.appliedLabel)})`;
    $('wagefoot').innerHTML = `노임단가: ${srcText}. 내부 검토용 시뮬레이션이며 실제 판결·합의 결과와 다를 수 있습니다. 최종 판단은 담당자와 법무가 합니다.`;
  }
  if ($('bn')) $('bn').textContent = `판례 법리 ${BASIS.length}개, 적용 약관, 확인이 필요한 부분`;
}

refreshWageUI();
$('grade').innerHTML = '<option value="">없음·미정</option>' + Object.keys(GJ.DIS).map(k => `<option value="${k}">${k}급 (${won(GJ.DIS[k])}일분)</option>`).join('');
$('ctype').innerHTML = Object.entries(TYPES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
$('cf').innerHTML = '<option value="">전체</option>' + $('ctype').innerHTML;
$('excl').innerHTML = EXCL.map(([i, t, s]) => `<label class="ck"><input type="checkbox" id="gj-${i}"><span>${t}<span class="hint">${s}</span></span></label>`).join('');
const CK = ['noLimit', 'faultCover', 'foreign', ...EXCL.map(e => e[0])], radio = n => document.querySelector(`input[name=gj-${n}]:checked`)?.value;

function drawFut() {
  $('futs').innerHTML = futs.map((f, i) => `<div class="fr"><label class="full" for="gj-fn${i}">항목<input id="gj-fn${i}" data-i="${i}" data-k="name" value="${esc(f.name || '')}"></label><label for="gj-fa${i}">1회 금액(원)<input id="gj-fa${i}" class="m" inputmode="numeric" data-i="${i}" data-k="amount" value="${esc(f.amount || '')}"></label><label for="gj-fs${i}">첫 지출(사고 뒤 개월)<input id="gj-fs${i}" inputmode="numeric" data-i="${i}" data-k="first" value="${esc(f.first || '')}"></label><label for="gj-fe${i}">반복 주기(년)<input id="gj-fe${i}" inputmode="decimal" placeholder="비우면 1회" data-i="${i}" data-k="every" value="${esc(f.every || '')}"></label><button type="button" data-del="${i}" style="align-self:end">삭제</button></div>`).join('');
}
const rowBox = (p, i, name, body) => `<div class="fr">${body}<button type="button" data-rm="${i}" aria-label="${name} 삭제">삭제</button></div>`;
const cell = (id, i, k, v, label, attr = '', cls = '') => `<label for="gj-${id}${k}${i}"${cls ? ` class="${cls}"` : ''}>${label}<input id="gj-${id}${k}${i}" data-r="${i}" data-f="${k}" value="${esc(v || '')}" ${attr}></label>`;
const TERM = [['', '영구장해'], ['36', '한시 3년'], ['60', '한시 5년'], ['t', '한시, 직접 입력']];
function drawParts() {
  $('parts').innerHTML = parts.map((p, i) => rowBox('p', i, '장해 부위', cell('p', i, 'name', p.name, '부위·진단명', 'placeholder="예: 우측 손목"', 'full') + cell('p', i, 'rate', p.rate, '상실률(%)', 'inputmode="decimal"') + cell('p', i, 'pre', p.pre, '기왕증 기여도(%)', 'inputmode="decimal" placeholder="0"')
    + `<label for="gj-ptype${i}">종류<select id="gj-ptype${i}" data-r="${i}" data-f="type">${TERM.map(([v, n]) => `<option value="${v}"${(p.type || '') === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label>` + (p.type === 't' ? cell('p', i, 'months', p.months, '기간(개월)', 'inputmode="numeric" placeholder="치료 종결 뒤부터"') : '') + (p.ref ? `<p class="bdg" id="gj-pb${i}">${badge(p)}</p>` : ''))).join('');
}
// 참고값에서 온 부위인지. 비율을 고치면 참고값으로 보지 않는다
const isRef = p => !!p.ref && num(p.rate) === num(p.ref.v);
const badge = p => !p.ref ? '' : isRef(p) ? `참고값, 감정 전 추정 (${esc(p.ref.g)}, ${esc(p.ref.n)}, ${esc(p.ref.c)}). ${esc(p.ref.s)}` : `직접 수정함 (참고값 ${esc(p.ref.v)}%에서)`;
function drawPays() {
  $('pays').innerHTML = pays.map((p, i) => rowBox('b', i, '지급 내역', `<label for="gj-btype${i}" class="full">급여 종류<select id="gj-btype${i}" data-r="${i}" data-f="type">${Object.entries(PAYS).map(([k, v]) => `<option value="${k}"${p.type === k ? ' selected' : ''}>${v[0]}</option>`).join('')}</select></label>` + cell('b', i, 'amt', p.amt, '지급액(원)', 'class="m" inputmode="numeric"', 'full') + cell('b', i, 'from', p.from, '기간 시작', 'type="date"') + cell('b', i, 'to', p.to, '기간 끝', 'type="date"'))).join('');
}

const SCHEMA_VERSION = 2;
const state = () => ({
  schemaVersion: SCHEMA_VERSION,
  v: Object.fromEntries(IDS.map(i => [i, $(i).value])),
  c: Object.fromEntries(CK.map(i => [i, $(i).checked])),
  kind: radio('kind'), inc: radio('inc'), sol: radio('sol'),
  fut: futs, parts, pays, ex: isEx, view,
  touched: [...touched],
  customWage: customWage ? { ...customWage } : null
});

function sanitizeState(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const s = { ...raw };
  const vIn = s.v && typeof s.v === 'object' ? { ...s.v } : {};
  const old = vIn.share;
  if (old && !vIn.spouse) Object.assign(vIn, { '1/1': { spouse: 'legal', kids: '' }, '3/5': { kids: '1' }, '3/7': { kids: '2' }, '3/9': { kids: '3' }, '1/2': { spouse: 'none', kids: '2', recv: 'child', recvN: '1' } }[old] || {});
  if (num(vIn.tempMonths) && !('tempTerm' in vIn)) vIn.tempTerm = '';
  if (s.c?.delayOn && !('delayMode' in vIn)) vIn.delayMode = 'in';
  const v = {};
  for (const i of IDS) v[i] = vIn[i] === undefined || vIn[i] === null ? (FREE[i] ?? '') : String(vIn[i]);
  const cIn = s.c && typeof s.c === 'object' ? s.c : {};
  const c = Object.fromEntries(CK.map(i => [i, typeof cIn[i] === 'boolean' ? cIn[i] : false]));
  const sStr = x => x === undefined || x === null ? '' : String(x);
  const fut = Array.isArray(s.fut) ? s.fut.filter(f => f && typeof f === 'object').slice(0, MAX_FUTS).map(f => ({ name: sStr(f.name), amount: sStr(f.amount), every: sStr(f.every), first: sStr(f.first) })) : [];
  const pts = Array.isArray(s.parts) ? s.parts.filter(p => p && typeof p === 'object').slice(0, MAX_PARTS).map(p => ({ name: sStr(p.name), rate: sStr(p.rate), pre: sStr(p.pre), type: ['', '36', '60', 't'].includes(sStr(p.type)) ? sStr(p.type) : '', months: sStr(p.months), ref: p.ref && typeof p.ref === 'object' ? { v: sStr(p.ref.v), lo: num(p.ref.lo), hi: num(p.ref.hi), g: sStr(p.ref.g), n: sStr(p.ref.n), c: sStr(p.ref.c), s: sStr(p.ref.s) } : undefined })) : [];
  const pys = Array.isArray(s.pays) ? s.pays.filter(p => p && typeof p === 'object').slice(0, MAX_PAYS).map(p => ({ type: Object.prototype.hasOwnProperty.call(PAYS, sStr(p.type)) ? sStr(p.type) : 'rest', amt: sStr(p.amt), from: sStr(p.from), to: sStr(p.to) })) : [];
  let cw = null;
  if (s.customWage && typeof s.customWage === 'object' && s.customWage.tables && typeof s.customWage.tables === 'object') {
    const ISO = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
    const FORB = new Set(['__proto__', 'constructor', 'prototype']);
    const tKeys = Object.keys(s.customWage.tables);
    const cleanTables = Object.create(null);
    let ok = tKeys.length > 0 && tKeys.length <= 200 && Object.prototype.hasOwnProperty.call(s.customWage.tables, '보통인부');
    for (const k of tKeys) {
      if (!ok) break;
      if (FORB.has(k) || !k.trim() || k.length > 40) { ok = false; break; }
      const arr = s.customWage.tables[k];
      if (!Array.isArray(arr) || !arr.length || arr.length > 200) { ok = false; break; }
      let prevD = '';
      for (const row of arr) {
        if (!Array.isArray(row) || row.length !== 2 || typeof row[0] !== 'string' || !ISO.test(row[0]) || row[0] <= prevD || !Number.isSafeInteger(row[1]) || row[1] <= 0 || row[1] > 1e8) { ok = false; break; }
        prevD = row[0];
      }
      if (ok) cleanTables[k] = arr.map(([d, w]) => [d, w]);
    }
    if (ok) {
      cw = {
        fileName: sStr(s.customWage.fileName).slice(0, 80) || '업로드 단가표',
        appliedLabel: sStr(s.customWage.appliedLabel).slice(0, 80),
        sourceName: sStr(s.customWage.sourceName).slice(0, 80) || '사용자 업로드 노임단가',
        uploadedJobs: Array.isArray(s.customWage.uploadedJobs) ? s.customWage.uploadedJobs.map(sStr) : [],
        uploadedDates: Array.isArray(s.customWage.uploadedDates) ? s.customWage.uploadedDates.map(sStr) : [],
        latestDate: sStr(s.customWage.latestDate).slice(0, 20),
        changedCount: Number.isSafeInteger(s.customWage.changedCount) ? s.customWage.changedCount : 0,
        tables: cleanTables
      };
    }
  }
  const tch = Array.isArray(s.touched) ? s.touched.map(sStr).filter(Boolean) : [];
  return {
    v, c,
    kind: s.kind === 'death' ? 'death' : 'injury',
    inc: s.inc === 'salary' ? 'salary' : 'labor',
    sol: s.sol === 'fixed' ? 'fixed' : 'auto',
    fut, parts: pts, pays: pys, ex: !!s.ex, view: s.view === 'result' ? 'result' : 'input',
    touched: tch, customWage: cw
  };
}

function load(raw, opts = {}) {
  const s = sanitizeState(raw) || sanitizeState(BLANK);
  if (opts.preserveWage && customWage && !s.customWage) s.customWage = customWage;
  customWage = s.customWage || null;
  refreshWageUI();
  for (const i of IDS) $(i).value = s.v[i] ?? FREE[i] ?? '';
  if (!activeJobs().includes($('job').value)) $('job').value = '보통인부';
  for (const i of CK) $(i).checked = !!s.c[i];
  for (const [n, k] of [['kind', s.kind], ['inc', s.inc], ['sol', s.sol]]) {
    const e = document.querySelector(`input[name=gj-${n}][value=${/^\w+$/.test(k) ? k : 'x'}]`) || document.querySelector(`input[name=gj-${n}]`);
    e.checked = true;
  }
  futs = s.fut.map(f => ({ ...f }));
  parts = s.parts.map(p => ({ ...p }));
  pays = s.pays.map(p => ({ ...p }));
  touched = new Set(s.touched || []);
  isEx = !!s.ex;
  $('mdone').textContent = '';
  resetFind(); drawFut(); drawParts(); drawPays(); draw();
}

function input(over, list = parts) {
  const g = i => $(i).value, own = num(g('ownWage')), job = g('job');
  const ownShare = g('recv') === 'own';
  const recvSel = g('recv');
  const recvNParsed = ['child', 'parent'].includes(recvSel) ? blank(g('recvN')) : null;
  const fam = { spouse: g('spouse'), kids: num(g('kids')), parents: num(g('parents')), kidsY: num(g('kidsY')), parY: num(g('parY')), recv: ownShare ? 'auto' : recvSel, recvN: recvNParsed };
  // 1~3급은 연금만, 8~14급은 일시금만 지급된다
  const gr = +g('grade'), dm = g('disMode'), fg = $('foreign').checked, disMode = dm === 'wait' ? dm : gr && gr <= 3 && !fg ? 'pen' : gr > 7 ? 'lump' : dm || 'lump';
  const P = {}; for (const p of pays) if (num(p.amt)) { const k = PAYS[p.type]?.[1]; P[k] = (P[k] || 0) + num(p.amt); }
  const has = k => P[k] > 0;
  const pt = list.filter(p => num(p.rate)).map(p => ({ ref: isRef(p), name: String(p.name ?? '').trim(), rate: Math.min(100, num(p.rate)), pre: Math.min(100, num(p.pre)), temp: !!p.type, months: p.type === 't' ? Math.round(num(p.months)) : num(p.type) }));
  // 연금 지급액은 공제액이 아니다. 일시금 상당액(직접 입력 또는 등급·평균임금 추정)으로 공제한다
  const dMode = has('disP') ? 'pen' : has('disL') ? 'lump' : disMode, sm = g('survMode') || 'pen', sMode = has('survP') ? (has('survL') || sm === 'half' ? 'half' : 'pen') : has('survL') ? (sm === 'half' ? 'half' : 'lump') : sm;
  const paid = { bRest: has('rest') ? P.rest : blank(g('bRest')), bDis: has('disL') && !has('disP') ? P.disL : blank(g('bDis')), bNurse: has('nurse') ? P.nurse : num(g('bNurse')), bSurv: has('survL') && sMode === 'lump' ? P.survL : blank(g('bSurv')), bFun: has('fun') ? P.fun : blank(g('bFun')) };
  const wa = blank(g('workAge')), wd = blank(g('workDays')), ra = blank(g('retireAge'));
  const noLimit = $('noLimit').checked;
  const limVal = noLimit ? 0 : num(g('limit'));
  return {
    P, parts: pt, foreign: fg ? { stayEnd: g('stayEnd'), home: blank(g('homeInc')) } : null, kind: radio('kind'), accident: g('accident'), birth: g('birth'), careEnd: g('careEnd') || g('accident'),
    workAge: wa === null ? 65 : Math.round(wa),
    incomeType: radio('inc'), workDays: wd === null ? 20 : wd, salary: num(g('salary')), retireAge: ra === null ? 60 : Math.round(ra), severance: num(g('severance')),
    wages: own ? [['1900-01-01', own]] : activeJobTable(job), commonWages: activeCommon(),
    loss: pt.length ? +GJ.combine(pt, undefined, true).toFixed(2) : num(g('loss')), preexist: Math.min(100, num(g('preexist'))), tempLoss: num(g('tempLoss')), tempMonths: Math.round(num(g('tempTerm') || g('tempMonths'))), ratio: num(g('ratio')),
    solMode: radio('sol'), solBase: num(g('solBase')), solFixed: num(g('solFixed')), past: num(g('past')), funeral: num(g('funeral')), lifeYears: num(g('lifeYears')),
    future: futs.map(f => ({ name: String(f.name ?? ''), amount: num(f.amount), every: num(f.every), first: Math.round(num(f.first)) })),
    careN: num(g('careN')), careFrom: Math.round(num(g('careFrom'))), careTo: Math.round(num(g('careTo'))), careToLife: blank(g('careTo')) === null,
    avgWage: num(g('avgWage')), grade: g('grade'), ...paid, family: fam, ownShare, share: ownShare ? Math.min(100, num(g('shareOwn'))) / 100 : undefined, survMode: sMode, disMode: dMode, bFutMed: num(g('bFutMed')), bFutNurse: num(g('bFutNurse')),
    limit: limVal, noLimit, deduct: num(g('deduct')), dedOrder: g('dedOrder'), prepaid: num(g('prepaid')), other: num(g('other')), faultCover: $('faultCover').checked, delayMode: g('delayMode'), judge: g('judge'), payDay: g('payDay'), cost: num(g('cost')), costMode: g('costMode'), inner: blank(g('inner')), noIns: $('noIns').checked, ...over
  };
}

function draftItems(x) {
  const flags = [];
  if (!touched.has('ratio') && x.ratio === 70) flags.push('책임비율 70%(기본값)');
  if (x.solMode === 'auto' && !touched.has('solBase') && x.solBase === 100000000) flags.push('위자료 기준 1억 원(기본값)');
  if (!x.noLimit && blank($('limit').value) === null) flags.push('보상한도 미확인(한도 미적용 가정)');
  if (blank($('deduct').value) === null) flags.push('자기부담금 미입력(0원 가정)');
  return flags;
}

const lower = c => !c.c.startsWith('대법원'), CHECKED = ['2023나20869', '2015나46116', '2011나17107'], unsure = c => lower(c) && !CHECKED.some(n => c.c.includes(n));
const usable = t => CASES.filter(c => c.r != null && !c.x && (!t || c.t === t));
const range = t => { const r = usable(t).map(c => c.r); return r.length ? { n: r.length, lo: Math.min(...r), hi: Math.max(...r) } : { n: 0, lo: null, hi: null }; };
// 과거 참고 판례의 책임비율. 기왕증이 섞인 비율은 뺀다. 자동 범위(range)와는 따로 보여 주기만 한다
const refStat = t => { const r = REFS.filter(c => c.src === 'ref' && !c.na && (!t || c.t === t)).map(c => c.r).sort((a, b) => a - b), n = r.length; return n ? { n, lo: r[0], hi: r[n - 1], md: n % 2 ? r[(n - 1) / 2] : (r[n / 2 - 1] + r[n / 2]) / 2 } : null; };
const show = (cls, on) => document.querySelectorAll('#gj .' + cls).forEach(e => e.hidden = !on);

const MODES = { lump: '일시금', pen: '연금', half: '절반씩', wait: '아직 받지 않음' };
function compare(x, r) {
  const death = x.kind === 'death', k = death ? 'survMode' : 'disMode', g = +x.grade;
  if (!death && !g && x.bDis === null) return '';
  const ms = death ? ['pen', 'lump', 'wait'] : g && g <= 3 && !x.foreign ? ['pen', 'wait'] : g > 7 ? ['lump', 'wait'] : ['pen', 'lump', 'wait'], cur = x[k] === 'half' ? 'pen' : x[k];
  const row = m => { const c = GJ.calc({ ...x, [k]: m }), it = c.items.find(i => i.key === 'lost') || { used: 0, usedIns: 0 }; return `<tr${m === cur ? ' class="tot"' : ''}><td>${MODES[m]}${m === cur ? ' (선택)' : ''}</td><td data-l="배상액에서 공제">${won(it.used)}</td><td data-l="회사 배상액">${won(c.lawPrin)}</td><td data-l="예판금">${won(c.pay)}</td></tr>`; };
  const lumpV = death ? r.b.surv : r.b.dis, yrs = r.pension ? (lumpV / (r.pension * (death && x.survMode === 'half' ? 2 : 1))).toFixed(1) : 0;
  const pen = r.pension && (death ? r.heirs.able : g && g <= 7) ? `연금은 한 해 약 ${won(r.pension)}원${death && x.survMode === 'half' ? '(절반 감액)' : ''}으로 추정하며, 전액 연금이면 약 ${yrs}년 만에 일시금 상당액을 넘습니다. 실제 받은 연금이 더 많거나 적어도 공제액은 일시금 상당액 그대로입니다. ` : '';
  const tail = death ? '연금과 일시금은 받는 사람의 순위가 달라 공제할 상속분이 달라질 수 있습니다. ' : '';
  return `<h2>${death ? '유족급여' : '장해급여'}를 받는 방식에 따른 차이</h2><table class="stack"><thead><tr><th>받는 방식</th><th>배상액에서 공제</th><th>회사 배상액</th><th>예판금</th></tr></thead><tbody>${ms.map(row).join('')}</tbody></table><p class="mut" style="margin:10px 0 0">${pen}${tail}아직 받지 않은 급여는 회사 배상액에서 빼지 못하지만 근재보험의 담보범위 밖이라 예판금에서는 뺍니다.</p>`;
}
function side(x, r) {
  const S = [], base = num($('solInt').value), act = num($('actual').value), rate = v => (v >= act ? '+' : '−') + (Math.abs(v - act) / act * 100).toFixed(1) + '%';
  if (r.mStay !== null) { const d = GJ.calc({ ...x, foreign: null }); S.push(['국내 소득으로만 계산한 예판금', won(d.pay) + '원', `가동연한까지 국내 소득을 얻는다고 본 비교값입니다. 지금 예판금은 사고 뒤 ${r.mStay}개월까지 국내 소득, 그 뒤 ${r.mWork}개월까지 본국 월소득 ${won(x.foreign.home)}원으로 계산했습니다.`]); }
  if (base) { const d = GJ.calc({ ...x, solMode: 'auto', solBase: base, delayMode: '', costMode: '' }); S.push(['합의 예상액(내부 기준)', won(d.pay) + '원', `위자료 ${won(d.sol)}원. 직접 넣은 기준금액 ${won(base)}원으로 계산했습니다.`]); }
  if (r.after) S.push(['선고 뒤 지연손해금(연 12%)', won(r.after) + '원', `선고 다음 날부터 ${won(r.afterDays)}일. 원금 ${won(r.insPrin)}원 기준입니다.`]);
  if (r.own !== null) S.push(['구상 예상액', won(r.recourse) + '원', `전체 배상액 가운데 내부 부담분 ${won(r.own)}원을 넘겨 지급하는 금액입니다. 구상 뒤 최종 부담은 ${won(r.inner - r.recourse)}원이며, 실제 회수 여부는 반영하지 않았습니다.`]);
  if (act) { const suit = $('endType').value === 'suit', n = suit ? r.lawPrin : r.pay, o = suit ? r.oldLaw : r.oldPay; S.push([suit ? '판결 인용 원금과 비교' : '합의 지급보험금과 비교', won(act) + '원', `현행 순서 ${won(n)}원(${rate(n)}), 종전 순서 ${won(o)}원(${rate(o)}). 2025년 6월 26일 전에 끝난 사건은 종전 순서였을 수 있습니다.`]); }
  return S;
}
// 지급확인원 합계와 복합장해율. 입력이 덜 찼어도 바로 보여 준다
function drawPaid(x, death) {
  const P = x.P, on = x.parts.length > 0, hide = (i, v) => { const l = $(i).closest('label'); if (v) l.hidden = true; };
  document.querySelectorAll('#gj .one').forEach(e => e.hidden = on);
  $('tmw').hidden = on || !!$('tempTerm').value;
  $('preh').textContent = on ? '치료비와 개호비에만 적용' : '';
  if (on) {
    const names = x.parts.map(p => p.name).filter(Boolean), dup = names.find((n, i) => names.indexOf(n) !== i);
    const cuts = [...new Set(x.parts.filter(p => p.temp && p.months).map(p => p.months))].sort((a, b) => a - b), term = m => m % 12 ? m + '개월' : m / 12 + '년';
    const seg = [0, ...cuts].map((m, i) => `${!cuts.length ? '전체 기간' : i === cuts.length ? term(m) + ' 뒤' : i ? `${term(m)}~${term(cuts[i])}` : '처음 ' + term(cuts[0])} ${GJ.combine(x.parts, m).toFixed(2)}%`).join(', ');
    $('comb').textContent = `복합장해율: ${seg}${x.parts.some(p => p.pre) ? '(기왕증 반영)' : ''}. 기간은 치료 종결일부터 셉니다. 상실률을 단순히 더하지 않습니다.` + (x.parts.some(p => p.temp && !p.months) ? ' 한시장해 기간을 넣어야 반영됩니다.' : '') + (dup ? ` '${dup}'이 두 번 들어 있습니다. 같은 장해를 두 번 감정한 것이면 하나만 넣으십시오.` : '');
  }
  $('comb').hidden = !on;
  hide('bRest', P.rest); hide('bNurse', P.nurse); hide('bFun', P.fun); hide('bDis', P.disL && !P.disP); hide('bSurv', P.survL && x.survMode === 'lump'); if ($('survMode').value !== x.survMode) $('survMode').value = x.survMode;
  const lump = v => v === null ? '평균임금으로 추정한 일시금 상당액' : '아래에 넣은 일시금 상당액', not = '이 사고 종류에서는 반영하지 않음';
  const T = {
    rest: death ? '공제하지 않음. 사망 전 휴업기간은 따로 계산하지 않으니 직접 검토하십시오' : '휴업기간 일실수입에서 공제', disL: death ? not : P.disP ? '연금과 함께 있어 일시금 상당액으로 공제' : '치료 종결 뒤 일실수입에서 공제',
    disP: death ? not : `받은 연금액이 아니라 ${lump(x.bDis)}을 공제`, nurse: death ? not : '개호비에서만 공제', med: '공제하지 않음. 같은 치료비와 서로 상쇄되므로 본인부담 치료비만 따로 넣습니다',
    survL: !death ? not : x.survMode === 'lump' ? '받는 사람의 상속분에서 공제' : '절반만 일시금으로 받은 것으로 보아 일시금 전액 상당액을 공제', survP: !death ? not : `받은 연금액이 아니라 ${lump(x.bSurv)}을 공제`, fun: death ? '장례비에서만 공제' : not,
    job: '공제하지 않음. 일실수입과 같은 성질인지 확인 필요', spec: '계산하지 않음. 이 급여를 받으면 같은 사유로 회사에 손해배상을 청구할 수 없습니다(산재보험법 제78조·제79조)'
  };
  const N = { rest: '휴업급여·상병보상연금', nurse: '간병료·간병급여' }, name = k => N[k] || Object.values(PAYS).find(v => v[1] === k)[0];
  $('paysum').innerHTML = Object.keys(P).length ? `<table class="stack"><thead><tr><th>지급확인원 합계</th><th>금액</th><th class="l">예판금 반영</th></tr></thead><tbody>${Object.keys(P).map(k => `<tr><td>${name(k)}</td><td data-l="금액">${won(P[k])}</td><td class="l" data-l="반영">${T[k]}</td></tr>`).join('')}</tbody></table>` : '';
}
/* 산재 장해등급으로 참고값 찾기 */
const COEF = [['56', '5와 6 모두 보기'], ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => [String(n), String(n)])];
const opts = (a, first) => (first ? `<option value="">${first}</option>` : '') + a.map(([v, n]) => `<option value="${v}">${n}</option>`).join('');
$('mg').innerHTML = opts(Object.keys(NAT).map(k => [k, k + '급']), '고르십시오'); $('mc').innerHTML = opts(COEF); $('mj').innerHTML = opts(Object.entries(JOBG).map(([k, v]) => [k, v[0]]), '고르지 않음');
let pick = -1, found = null;
const fmt = (a, b) => a === b ? a + '%' : `${a}~${b}%`, coefs = () => $('mc').value === '56' ? [5, 6] : [+$('mc').value];
function stat(it, c) {
  const j = it.j; if (!j) return ['공개 표 값, 원서 대조 전'];
  if (j[1] === c) return ['판결문과 일치', j[2], j[3]];
  if (!j[1] && j[0] === it.v[c - 1]) return ['판결문에 같은 비율 있음(직업계수는 안 적힘)', j[2], j[3]];
  return ['공개 표 값, 원서 대조 전'];
}
function drawMp() {
  const g = +$('mg').value; pick = -1;
  const A = MAP.map((m, i) => [i, m]).filter(([, m]) => m[0] === g).map(([i, m]) => ['m' + i, m[3]]), B = NOMAP.map((m, i) => [i, m]).filter(([, m]) => m[1].includes(g)).map(([i, m]) => ['n' + i, m[0]]);
  $('mp').innerHTML = !g ? '<option value="">등급을 먼저 고르십시오</option>' : '<option value="">고르십시오</option>' + (A.length ? `<optgroup label="참고값 있음">${opts(A)}</optgroup>` : '') + (B.length ? `<optgroup label="참고값 없음">${opts(B)}</optgroup>` : '');
  $('mp').disabled = !g; drawMl();
}
function drawMl() {
  const m = MAP[+$('mp').value.slice(1)], on = $('mp').value[0] === 'm', C = coefs(); found = on ? { m, set: MCB[m[4]] } : null;
  if (found && found.set.it.length === 1) pick = 0;
  $('mlist').innerHTML = !on ? '' : found.set.it.map((it, i) => { const S = C.map(c => stat(it, c)), s = S.find(e => e[1]) || S[0]; return `<label for="gj-mi${i}"${i === pick ? ' class="picked"' : ''}><input type="radio" name="gj-mi" id="gj-mi${i}" value="${i}"${i === pick ? ' checked' : ''}><span>${it.s}</span><b>${fmt(it.v[C[0] - 1], it.v[C[C.length - 1] - 1])}</b><span class="hint">${it.c ? it.c + '. ' : ''}${s[1] && C.length > 1 ? `계수 ${C[S.indexOf(s)]}은 ` : ''}${s[0]}${s[1] ? `: <a href="${LAW(s[2])}">${s[1]}</a>` : ''}</span></label>`; }).join('');
}
// 지금 입력에 부위 목록을 더한 결과. 한 칸에 넣은 상실률이 있으면 부위로 옮겨 함께 계산한다
function withParts(addList) {
  const L = parts.filter(q => num(q.rate) || String(q.name ?? '').trim()), old = [];
  if (!L.some(q => num(q.rate))) {
    const pre = $('preexist').value, tt = $('tempTerm').value;
    if (num($('loss').value)) old.push({ name: '앞서 넣은 영구장해', rate: $('loss').value, pre, type: '' });
    if (num($('tempLoss').value)) old.push({ name: '앞서 넣은 한시장해', rate: $('tempLoss').value, pre, type: tt || 't', months: tt ? '' : $('tempMonths').value });
  }
  return { list: [...old, ...L, ...addList], moved: old.length };
}
const withPart = p => withParts([p]);
function range2() {
  const C = coefs(), I = pick < 0 ? found.set.it : [found.set.it[pick]], V = I.flatMap(it => C.map(c => it.v[c - 1])), all = found.set.it.flatMap(it => C.map(c => it.v[c - 1]));
  return { lo: Math.min(...V), hi: Math.max(...V), alo: Math.min(...all), ahi: Math.max(...all) };
}
function drawFind() {
  if (!$('find-detail') || !$('find-detail').open) return;
  const v = $('mp').value, g = +$('mg').value, nat = g ? `<p>국가배상법 시행령 별표 2의 ${g}급: <b>${NAT[g]}%</b> <span class="hint">비교용입니다. 맥브라이드보다 높게 정해져 있다고 본 판결이 있습니다.</span></p>` : '';
  $('mjh').textContent = $('mj').value ? JOBG[$('mj').value][1] + ' 직업계수는 부위마다 달라 자동으로 정하지 않습니다.' : '';
  $('mput').hidden = !found;
  if (!found) { $('mout').innerHTML = v ? `<p class="v">확인된 참고값 없음</p><p>${NOMAP[+v.slice(1)][2]}</p><p>감정서나 장해진단서의 상실률을 직접 넣으십시오.</p>${nat}` : ''; return; }
  const R2 = range2(), one = pick >= 0 && coefs().length === 1, t = $('mt').value, rest = MISS.filter(e => e[0] !== 'loss');
  let pay = '';
  if (rest.length || radio('kind') === 'death') pay = `<p class="hint">${rest.map(e => e[1]).join(', ')}을 넣으면 예판금 구간도 보여 줍니다.</p>`;
  else {
    const at = r => { const q = withPart({ name: found.m[2], rate: String(r), type: t === 'p' ? '' : t, months: '' }), x = input({}, q.list); if (q.moved) x.preexist = 0; return GJ.calc(x).pay; }, a = at(R2.lo), b = at(R2.hi);
    pay = t === 't' ? '<p class="hint">한시 기간은 넣은 뒤 부위 칸에 적습니다. 그 전에는 예판금을 미리 계산하지 않습니다.</p>' : `<p>지금 입력에 더하면 예판금 <b>${a === b ? won(a / 1e4) + '만' : `${won(Math.min(a, b) / 1e4)}만~${won(Math.max(a, b) / 1e4)}만`} 원</b><span class="hint">${t ? '' : '영구장해로 본 금액입니다. '}다른 입력값은 그대로 두었습니다. ${$('grade').value || blank($('bDis').value) !== null ? '' : '장해급여를 넣지 않아 공제하지 않은 금액입니다.'}</span></p>`;
  }
  $('mout').innerHTML = `<p>${found.set.n}, 산재 ${g}급 ${found.m[1]}호</p><p class="v">맥브라이드 참고값 ${fmt(R2.lo, R2.hi)}</p>${pay}${nat}${found.m[5] ? `<p class="hint">${found.m[5]}</p>` : ''}<p class="hint">장해율 출처: <a href="${MCB_SRC}">공개 장해율표</a></p>`;
  const why = [pick < 0 && '세부 상태', coefs().length > 1 && '직업계수', !t && '영구·한시'].filter(Boolean);
  $('madd').disabled = !!why.length; $('madd').textContent = one ? `${R2.lo}% 넣기` : '이 값 넣기'; $('mwhy').textContent = why.length ? `${why.join(', ')}를 골라야 넣을 수 있습니다. 중간값이나 평균은 쓰지 않습니다.` : '넣은 값은 일실수입과 산식 위자료에 함께 반영됩니다.';
}
function addRef() {
  const c = coefs()[0], it = found.set.it[pick], v = it.v[c - 1], R2 = range2(), s = stat(it, c), t = $('mt').value;
  const q = withPart({ name: found.m[2], rate: String(v), pre: '', type: t === 'p' ? '' : t, months: '', ref: { v, lo: R2.alo, hi: R2.ahi, g: `${found.m[0]}급`, n: found.set.n + (it.c ? ' ' + it.c : ''), c: `직업계수 ${c}`, s: s[0] + (s[1] ? ': ' + s[1] : '') } });
  if (q.list.length > MAX_PARTS) { $('mdone').textContent = `장해 부위는 최대 ${MAX_PARTS}개까지 추가할 수 있습니다.`; return; }
  parts = q.list; if (q.moved) { $('loss').value = ''; $('tempLoss').value = ''; $('preexist').value = ''; }
  isEx = false; if (last) editedAfterClear = true; drawParts(); $('mdone').textContent = `${found.m[2]} ${v}%를 장해 부위에 넣었습니다. ${q.moved ? '앞서 넣은 상실률도 부위로 옮겨 합쳤습니다. 같은 장해이면 하나를 삭제하십시오.' : '비율과 기간은 언제든 고칠 수 있습니다.'}`;
  resetFind(); $('find').open = false; draw(); save();
  const row = $('pname' + (parts.length - 1)); row.focus({ preventScroll: true }); row.scrollIntoView({ block: 'center' });
}
function resetFind() { $('mg').value = ''; $('mc').value = '56'; $('mj').value = ''; $('mt').value = ''; drawMp(); }

/* 산재 장해등급–맥브라이드 연계 추정 참고표(42건) */
const refState = { region: '전체', occ: 'outdoor', keyword: '', selectedIds: new Set() };
function drawRefTable() {
  if (!$('reftb')) return;
  $('refth').textContent = refState.occ === 'outdoor' ? '상실률(옥외)' : '상실률(옥내)';
  const q = refState.keyword.trim().toLowerCase();
  const filtered = DISABILITY_TABLE.filter(item => {
    const matchRegion = refState.region === '전체' || item.region === refState.region;
    const matchQuery = !q ||
      item.name.toLowerCase().includes(q) ||
      item.criteria.toLowerCase().includes(q) ||
      item.gradeLabel.toLowerCase().includes(q) ||
      item.code.toLowerCase().includes(q);
    return matchRegion && matchQuery;
  });
  $('reftb').innerHTML = filtered.length ? filtered.map(item => {
    const checked = refState.selectedIds.has(item.id);
    const val = refState.occ === 'outdoor' ? item.outdoor : item.indoor;
    const alt = refState.occ === 'outdoor' ? item.indoor : item.outdoor;
    const altLabel = refState.occ === 'outdoor' ? '옥내' : '옥외';
    const rateHtml = val === null
      ? '<span class="rb rb-s">수동 입력</span>'
      : `<span class="rn">${val}%</span>${val !== alt ? `<span class="rs">${altLabel} ${alt}%</span>` : '<span class="rs">옥내·외 동일</span>'}`;
    const bCls = item.termType === 'perm' ? 'rb-p' : item.termType === 'temp' ? 'rb-t' : item.termType === 'deny' ? 'rb-d' : 'rb-s';
    return `<tr class="${checked ? 'sel' : ''}" data-id="${esc(item.id)}"><td><input type="checkbox" data-refcb="${esc(item.id)}"${checked ? ' checked' : ''} aria-label="${esc(item.name)} 선택"></td><td><span class="rb rb-g">${esc(item.gradeLabel)}</span></td><td><div style="font-weight:700">${esc(item.name)}</div><div class="rm">${esc(item.criteria)}</div></td><td><span class="rc">${esc(item.code)}</span></td><td>${rateHtml}</td><td><span class="rb ${bCls}">${esc(item.termLabel)}</span></td><td><div class="rm">${esc(item.note)}</div></td></tr>`;
  }).join('') : '<tr><td colspan="7" class="rm" style="padding:14px">맞는 항목이 없습니다. 다른 검색어나 부위 탭을 선택하십시오.</td></tr>';

  const sel = DISABILITY_TABLE.filter(item => refState.selectedIds.has(item.id));
  const combined = calcCombinedMcBride(sel.map(i => refState.occ === 'outdoor' ? i.outdoor : i.indoor));
  const adjGrade = estimateAdjustedSanjaeGrade(sel.map(i => i.gradeNum));
  const gInfo = adjGrade ? SANJAE_GRADE_MASTER[adjGrade] : null;
  $('refmet').innerHTML = `<span>선택 항목: <strong>${sel.length}건</strong></span><span>맥브라이드 합산 상실률: <strong>${combined}%</strong></span><span>참고 산재등급(일시금): <strong>${adjGrade ? `제${adjGrade}급 (${won(gInfo.lumpSumDays)}일분)` : '-'}</strong></span>`;
  $('refapply').disabled = sel.length === 0;
}
function applyRefTable() {
  const sel = DISABILITY_TABLE.filter(item => refState.selectedIds.has(item.id));
  if (!sel.length) return;
  const occLabel = refState.occ === 'outdoor' ? '일반 옥외' : '일반 옥내';
  const addItems = sel.map(item => {
    const val = refState.occ === 'outdoor' ? item.outdoor : item.indoor;
    let type = '', months = '';
    if (item.termType === 'temp') {
      if (item.defaultYears === 3) type = '36';
      else if (item.defaultYears === 5) type = '60';
      else if (item.defaultYears > 0) { type = 't'; months = String(item.defaultYears * 12); }
    }
    if (val === null) {
      return { name: `${item.name} (수동 입력 필요)`, rate: '', pre: '', type: '', months: '' };
    }
    return {
      name: `${item.name} (${item.code})`,
      rate: String(val),
      pre: '',
      type,
      months,
      ref: {
        v: String(val),
        lo: Math.min(item.outdoor, item.indoor),
        hi: Math.max(item.outdoor, item.indoor),
        g: item.gradeLabel,
        n: item.code,
        c: occLabel,
        s: `연계 참고표(${item.termLabel})`
      }
    };
  });
  const q = withParts(addItems);
  if (q.list.length > MAX_PARTS) {
    $('mdone').textContent = `장해 부위는 최대 ${MAX_PARTS}개까지 추가할 수 있습니다. 기존 항목을 줄이거나 선택 개수를 조정하십시오.`;
    return;
  }
  const firstNewIdx = q.list.length - addItems.length;
  parts = q.list;
  if (q.moved) { $('loss').value = ''; $('tempLoss').value = ''; $('preexist').value = ''; }

  const combined = calcCombinedMcBride(sel.map(i => refState.occ === 'outdoor' ? i.outdoor : i.indoor));
  const adjGrade = estimateAdjustedSanjaeGrade(sel.map(i => i.gradeNum));
  let gradeNote = '';
  if (adjGrade) {
    if (!$('grade').value) { $('grade').value = String(adjGrade); gradeNote = `, 참고 산재 제${adjGrade}급 자동 입력`; }
    else gradeNote = ` (참고 조정등급: 제${adjGrade}급)`;
  }
  const notes = [];
  if (sel.some(i => i.termType === 'temp')) notes.push('한시장해·기왕증 검토 항목 포함');
  if (sel.some(i => i.termType === 'deny')) notes.push('불인정주의 항목 포함(실무 0% 검토)');
  if (sel.some(i => i.termType === 'sub')) notes.push('수동 준용 항목은 상실률을 직접 입력하십시오');

  const payload = {
    occupation: refState.occ,
    combinedMcBrideRate: combined,
    estimatedSanjaeGrade: adjGrade,
    sanjaeMaster: adjGrade ? SANJAE_GRADE_MASTER[adjGrade] : null,
    hasTempWarning: sel.some(i => i.termType === 'temp'),
    requiresManualInput: sel.some(i => i.termType === 'sub'),
    items: sel
  };
  try { window.dispatchEvent(new CustomEvent('applyDisabilityToCalc', { detail: payload })); } catch { }

  refState.selectedIds.clear();
  drawRefTable();
  isEx = false;
  if (last) editedAfterClear = true;
  drawParts();
  $('mdone').textContent = `연계 참고표 ${sel.length}건을 장해 부위에 반영했습니다 (합산 상실률 ${combined}%${gradeNote}).${notes.length ? ' ※ ' + notes.join(' · ') + '.' : ''}${q.moved ? ' 앞서 넣은 상실률도 부위로 옮겨 합쳤습니다.' : ''}`;
  $('find').open = false;
  draw();
  save();
  const row = $('pname' + firstNewIdx);
  if (row) { row.focus({ preventScroll: true }); row.scrollIntoView({ block: 'center' }); }
}
drawRefTable();
function draw() { paint(); bar(); drawFind(); }

function paint() {
  const x = input(), death = x.kind === 'death';
  show('inj', !death); show('dth', death); show('lab-only', x.incomeType === 'labor'); show('sal-only', x.incomeType === 'salary');
  show('sauto', x.solMode === 'auto'); show('sfix', x.solMode !== 'auto');
  $('limit').disabled = $('noLimit').checked;
  $('rv').textContent = x.ratio + '%';
  const q = range($('ctype').value), tn = TYPES[$('ctype').value];
  $('rhint').textContent = q.n ? `${tn} 판결 ${q.n}건: ${q.lo}%~${q.hi}% (참고용, 하급심은 확정 여부 미확인)` : `${tn} 비교 대상 판결이 없습니다.`;
  const ps = refStat($('ctype').value); $('rref').hidden = !ps;
  if (ps) $('rref').textContent = `과거 참고 판례(1999~2004년${$('ctype').value === 'etc' ? ', 감전만' : ''}) ${ps.n}건: ${ps.lo}%~${ps.hi}%, 중앙값 ${ps.md}%. 원문을 대조하지 못해 위 범위와 예판금 구간에는 넣지 않았습니다.`;
  $('est').hidden = true; $('status').hidden = true;
  const need = [];
  if (!x.accident) need.push(['accident', '사고일']);
  if (!x.birth) need.push(['birth', '생년월일']); else if (x.accident && x.birth >= x.accident) need.push(['birth', '사고일보다 앞선 생년월일']);
  if (!death && !$('careEnd').value) need.push(['careEnd', '치료 종결일']); else if (!death && x.accident && x.careEnd < x.accident) need.push(['careEnd', '사고일 뒤의 치료 종결일']);
  if (x.incomeType === 'salary' && !x.salary) need.push(['salary', '월급여']);
  if (!death && !x.parts.length && blank($('loss').value) === null) need.push(['loss', '영구장해(%)']);
  if (death && !$('spouse').value) need.push(['spouse', '배우자 유무']);

  // 엄격한 숫자 형식·범위 검증 (보이는 정적 입력칸 + 동적 행 입력칸)
  const badIds = new Set();
  for (const [id, label, rule] of NUM_RULES) {
    const el = $(id);
    if (!el || el.disabled) continue;
    const hidden = el.closest('[hidden]');
    if (hidden && !hidden.closest('details:not([open])')) continue;
    const res = strictNum(el.value, rule);
    if (!res.ok) { need.push([id, label]); badIds.add(id); }
  }
  if (!death) {
    parts.forEach((p, i) => {
      const r1 = strictNum(p.rate, { min: 0, max: 100 });
      if (!r1.ok) { need.push(['prate' + i, `장해 부위 ${i + 1} 상실률(0~100%)`]); badIds.add('prate' + i); }
      const r2 = strictNum(p.pre, { min: 0, max: 100 });
      if (!r2.ok) { need.push(['ppre' + i, `장해 부위 ${i + 1} 기왕증(0~100%)`]); badIds.add('ppre' + i); }
      if (p.type === 't') {
        const r3 = strictNum(p.months, { int: true, min: 1, max: 1200 });
        if (!r3.ok) { need.push(['pmonths' + i, `장해 부위 ${i + 1} 한시 기간(1~1200개월)`]); badIds.add('pmonths' + i); }
      }
    });
    futs.forEach((f, i) => {
      const r1 = strictNum(f.amount, { int: true, min: 0, max: 1e11 });
      if (!r1.ok) { need.push(['fa' + i, `향후치료비 ${i + 1} 금액(0 이상 숫자)`]); badIds.add('fa' + i); }
      const r2 = strictNum(f.first, { int: true, min: 0, max: 1440 });
      if (!r2.ok) { need.push(['fs' + i, `향후치료비 ${i + 1} 첫 지출(0~1440개월)`]); badIds.add('fs' + i); }
      const r3 = strictNum(f.every, { min: 0.01, max: 100 });
      if (!r3.ok) { need.push(['fe' + i, `향후치료비 ${i + 1} 반복 주기(0.01~100년)`]); badIds.add('fe' + i); }
    });
  }
  pays.forEach((p, i) => {
    const r1 = strictNum(p.amt, { int: true, min: 0, max: 1e11 });
    if (!r1.ok) { need.push(['bamt' + i, `지급 내역 ${i + 1} 금액(0 이상 숫자)`]); badIds.add('bamt' + i); }
  });

  drawPaid(x, death); MISS = need; const miss = need.map(e => e[1]);
  $('fgbox').hidden = !x.foreign;
  document.querySelectorAll('#gj-f [aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
  for (const id of badIds) { if ($(id)) $(id).setAttribute('aria-invalid', 'true'); }
  if (!miss.length) $('need').hidden = true;
  $('exnote').textContent = (isEx ? '지금 채워진 값은 가상의 예시입니다. ' : '') + '필수 칸만 채워도 산출됩니다. 이름·주민등록번호·증권번호는 넣지 마십시오. 생년월일은 계산에 쓰며 창을 닫으면 지워집니다.';
  if (miss.length) {
    R = null; $('pay').innerHTML = '<span>입력을 기다립니다</span>'; $('range').textContent = miss.join(', ') + ' 확인이 필요합니다.';
    for (const i of ['kv', 'fall', 'items', 'rows', 'sens', 'senh', 'cmp']) $(i).innerHTML = ''; $('side').hidden = true; $('alert').hidden = true; return;
  }
  const r = R = GJ.calc(x);
  $('pay').innerHTML = `${won(r.pay)}<span>원</span>`;
  if (q.n) {
    const lo = GJ.calc({ ...x, ratio: q.lo }).pay, hi = GJ.calc({ ...x, ratio: q.hi }).pay;
    $('range').textContent = `${tn} 판결의 책임비율 ${q.lo}~${q.hi}%를 ` + (lo === hi ? '대입해도 같은 금액입니다.' : `대입하면 ${won(lo / 1e4)}만~${won(hi / 1e4)}만 원입니다.`);
  } else {
    $('range').textContent = `${tn} 비교 대상 판결이 없어 범위는 표시하지 않습니다.`;
  }
  const limText = x.noLimit ? '한도 없음(확인됨)' : (x.limit ? won(x.limit) + '원' : '미확인(한도 미적용)');
  $('kv').innerHTML = [['회사의 법률상 손해배상액', won(r.lawPrin) + '원'], ['책임비율', x.ratio + '%' + (!touched.has('ratio') && x.ratio === 70 ? ' (기본값)' : '')], ['위자료', won(r.sol) + '원'], ['1인당 보상한도액', limText]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');

  const dFlags = draftItems(x);
  $('status').hidden = !dFlags.length;
  if (dFlags.length) $('status').textContent = `초안 · 기본값/미확인: ${dFlags.join(', ')}`;

  // 상속인·수급권자 안내
  const H = r.heirs, who = H && { spouse: '배우자', child: '자녀', parent: '부모' }[H.recv], pc = v => +(v * 100).toFixed(2) + '%';
  $('parw').hidden = num($('kids').value) > 0; $('ownw').hidden = !x.ownShare; $('recvNw').hidden = !['child', 'parent'].includes($('recv').value);
  if ($('disMode').value !== x.disMode) $('disMode').value = x.disMode;
  for (const o of $('disMode').options) o.disabled = (o.value === 'pen' && +x.grade > 7) || (o.value === 'lump' && !!x.grade && +x.grade <= 3 && !x.foreign);
  $('heirMsg').textContent = !death ? '' : (H.list.length ? '상속분: ' + H.list.map(h => `${h.name}(${h.num}/${H.den})`).join(', ') + '. ' : '상속인이 없습니다. 배우자, 자녀, 부모 가운데 있는 사람을 넣으십시오. ') + (x.ownShare ? `유족급여는 넣은 상속분 ${pc(r.share)} 안에서만 공제합니다.` : H.n ? `유족급여는 받는 ${who}${H.n > 1 ? ' ' + H.n + '명' : ''}의 몫 ${pc(r.share)} 안에서만 공제합니다.` : `유족급여를 받는 ${who}에게 상속분이 없어 공제하지 않습니다.`) + (H.able && x.survMode === 'lump' ? ' 연금을 받을 자격이 있는 유족이 있으면 일시금은 지급되지 않는 것이 원칙입니다.' : '') + (!H.able && ['pen', 'half'].includes(x.survMode) ? ' 연금을 받을 자격이 있는 유족이 없어 일시금 순위로 계산했습니다.' : '') + (x.foreign ? ' 외국인의 상속은 본국법을 따르므로(국제사법 제77조) 상속분이 다르면 직접 넣으십시오. 외국에 살던 외국인 유족은 유족연금을 받을 수 없으니(산재보험법 제63조) 일시금을 고르십시오.' : '');

  // 예판금과 섞지 않는 금액
  const S = side(x, r);
  $('side').hidden = !S.length; $('side').innerHTML = '<h2>예판금에 넣지 않은 금액</h2><dl>' + S.map(([n, v, t]) => `<div><dt>${n}</dt><dd>${v}</dd><span class="hint">${t}</span></div>`).join('') + '</dl>';

  // 추정치 경고: 자동 추정이 실제로 공제에 쓰일 때만
  const used = (death ? [['bSurv', r.est.surv, '유족급여', r.share > 0], ['bFun', r.est.fun, '산재 장례비', x.funeral > 0]] : [['bRest', r.est.rest, '휴업급여', true], ['bDis', r.est.dis, '장해급여', true]]).filter(e => x[e[0]] === null && e[1] > 0 && e[3]).map(e => e[2]);
  $('est').hidden = !used.length; $('est').textContent = used.length ? `추정치 적용 중: ${used.join(', ')}. 최고·최저 보상기준을 반영하지 않았으니 확정액을 넣으십시오.` : '';
  const names = { bRest: r.est.rest, bDis: r.est.dis, bSurv: r.est.surv, bFun: r.est.fun };
  for (const k in names) $(k).placeholder = '추정 ' + won(names[k]);

  // 흐름 막대
  const cut = r.gross - r.dedIns - r.propIns, top = Math.max(r.gross, r.gross - r.dedIns + r.sol, r.pay, 1);
  const st = [['재산상 손해', 0, r.gross, 'loss', '']];
  let at = r.gross;
  const step = (n, d, c) => { if (Math.abs(d) < 1) return; const e = Math.max(0, at + d); st.push([n, Math.min(at, e), Math.abs(d), c, d < 0 ? '−' : '+']); at = e; };
  step('산재급여 공제', -r.dedIns, 'cut'); step(`근로자 과실 ${100 - x.ratio}%`, -cut, 'cut'); step('위자료', r.sol, 'loss'); step('이미 준 배상금', -Math.min(r.prepaid, at), 'cut'); step('피재자과실담보', r.faultCover, 'loss'); if (x.delayMode === 'in') step('지연손해금', r.delay, 'loss'); if (x.costMode === 'in') step('소송비용', r.cost, 'loss');
  if (at - r.inner > 1) step('한도·자기부담금·분담', r.inner - at, 'cut'); if (x.delayMode === 'out') step('지연손해금(한도 별도)', r.delay, 'loss'); if (x.costMode === 'out') step('소송비용(한도 별도)', r.cost, 'loss');
  st.push(['예판금', 0, r.pay, 'pay', '']);
  $('fall').innerHTML = st.map(([n, a, v, c, s]) => `<div class="r"><span>${n}</span><b>${s}${won(v)}원</b><div class="track"><i style="left:${Math.min(100, a / top * 100)}%;width:${Math.min(100, v / top * 100)}%;background:var(--${c})"></i></div></div>`).join('');

  const w = [...r.warn], hit = EXCL.filter(e => e[0] !== 'noIns' && $(e[0]).checked);
  if (hit.length) w.unshift('보상하지 않는 손해에 해당할 수 있습니다: ' + hit.map(e => e[1]).join(', ') + '. 위 금액은 면책을 반영하지 않은 값입니다.');
  const jobFirst = activeJobTable($('job').value)[0]?.[0] || WAGE_META.otherStart;
  if (x.incomeType === 'labor' && !num($('ownWage').value) && x.accident < jobFirst) w.push(`사고 당시의 ${$('job').value} 노임(${fmtYm(jobFirst)} 이전)이 자료에 없어 가장 이른 단가를 썼습니다. 1일 노임을 직접 넣거나 노임단가를 업로드하십시오.`);
  if (x.foreign && r.mStay === null) w.push('국내 취업가능기간 종료일과 본국 월소득을 모두 넣어야 외국인 산식이 적용됩니다. 지금은 국내 소득으로만 계산했습니다.');
  if (x.P.spec) w.unshift('장해·유족특별급여를 받았으면 같은 사유로 회사에 손해배상을 청구할 수 없습니다(산재보험법 제78조·제79조). 위 금액은 이를 반영하지 않은 값입니다.');
  if (!death && pays.some(p => PAYS[p.type]?.[1] === 'rest' && num(p.amt) && p.to && p.to > x.careEnd)) w.push('휴업급여 기간이 치료 종결일보다 깁니다. 같은 기간의 일실수입에서만 공제할 수 있으니 치료 종결일을 확인하십시오.');
  if (!death && x.P.disP && !r.b.dis) w.push('장해연금을 받는 중이면 산재 장해등급과 평균임금, 또는 일시금 상당액을 넣어야 공제됩니다.');
  if (death && (x.P.survP || x.survMode === 'half') && !r.b.surv) w.push('유족연금은 평균임금이나 일시금 상당액을 넣어야 공제됩니다.');
  if (!death && x.parts.some(p => p.ref)) w.push(`상실률에 산재 등급으로 찾은 참고값(감정 전 추정)이 들어 있습니다: ${x.parts.filter(p => p.ref).map(p => `${p.name} ${p.rate}%`).join(', ')}. 일실수입${x.solMode === 'auto' ? '과 산식 위자료' : ''}가 이 값에 따라 달라지니 감정서로 확인하십시오.`);
  if (!death && !x.loss && x.solMode === 'auto') w.push('영구장해가 0%라서 산식으로 계산한 위자료가 0원입니다. 한시장해나 치료 기간을 고려한 위자료는 직접 넣으십시오.');
  if (x.delayMode && !x.judge) w.push('예상 판결 선고일을 넣어야 지연손해금이 더해집니다.');
  if (x.cost && !x.costMode) w.push('소송비용은 처리 방식을 고르지 않아 더하지 않았습니다.');
  if (x.payDay && x.judge && x.payDay < x.judge) w.push('지급 예정일이 선고일보다 빠릅니다.');
  if (!death && !x.lifeYears && (futs.some(f => num(f.every)) || (x.careN && x.careToLife))) w.push('남은 여명을 넣어야 반복 치료비와 개호비가 계산됩니다.');
  if (death && !x.avgWage && x.bSurv === null) w.push('평균임금이나 유족급여를 넣지 않아 공제가 0원입니다.');
  if (!death && !x.avgWage && x.bDis === null) w.push('평균임금이나 산재급여를 넣지 않아 공제가 0원입니다.');
  if (!death && x.loss && !x.grade && x.bDis === null) w.push('장해등급이 없어 장해급여를 공제하지 않았습니다.');
  if (!x.noLimit && blank($('limit').value) === null) w.push('1인당 보상한도액이 비어 있어 한도 미적용으로 계산했습니다. 증권에서 한도액 또는 한도 없음을 확인하십시오.');
  $('alert').hidden = !w.length; $('alert').innerHTML = '<ul>' + w.map(t => `<li>${esc(t)}</li>`).join('') + '</ul>';

  const diff = r.propLaw !== r.propIns;
  $('items').innerHTML = `<table class="stack"><thead><tr><th>항목</th><th>손해액</th><th>산재급여 공제</th><th>책임비율 적용 뒤</th></tr></thead><tbody>${r.items.map(i => `<tr><td>${i.name}</td><td data-l="손해액">${won(i.loss)}</td><td data-l="산재급여 공제">${i.usedIns ? '−' + won(i.usedIns) : '0'}${i.given > i.usedIns ? `<span class="hint">받은 ${won(i.given)} 중</span>` : ''}</td><td data-l="책임비율 적용 뒤">${won(i.ins)}</td></tr>`).join('')}<tr><td>위자료</td><td class="e"></td><td data-l="산재급여 공제">해당 없음</td><td data-l="더한 금액">${won(r.sol)}</td></tr>${r.prepaid ? `<tr><td>이미 준 배상금</td><td class="e"></td><td class="e"></td><td data-l="뺀 금액">−${won(r.prepaid)}</td></tr>` : ''}${r.faultCover ? `<tr><td>피재자과실담보</td><td class="e"></td><td class="e"></td><td data-l="더한 금액">${won(r.faultCover)}</td></tr>` : ''}${x.delayMode === 'in' && r.delay ? `<tr><td>지연손해금 ${won(r.delayDays)}일</td><td class="e"></td><td class="e"></td><td data-l="더한 금액">${won(r.delay)}</td></tr>` : ''}${x.costMode === 'in' && r.cost ? `<tr><td>소송비용</td><td class="e"></td><td class="e"></td><td data-l="더한 금액">${won(r.cost)}</td></tr>` : ''}<tr class="tot"><td>보험 손해액</td><td data-l="재산상 손해">${won(r.gross)}</td><td data-l="산재급여 공제">−${won(r.dedIns)}</td><td data-l="합계">${won(r.loss)}</td></tr></tbody></table>${r.loss !== r.pay ? `<p style="margin-top:8px">한도, 자기부담금, 분담${r.outside ? '과 한도와 별도로 더한 금액' : ''}을 적용한 예판금은 <b>${won(r.pay)}원</b>입니다.</p>` : ''}${diff ? `<p class="mut">앞으로 받을 산재급여 때문에 회사 배상액(${won(r.lawPrin)}원)이 보험 손해액보다 큽니다. 그 차이는 근재보험의 담보범위 밖입니다.</p>` : ''}`;
  if (death && !x.ownShare && H.list.length) {
    const T = r.items[0]?.key === 'lost' ? r.items[0] : null;
    if (T) $('items').insertAdjacentHTML('beforeend', `<h3 style="margin:20px 0 6px">상속인별 일실수입(예판금 기준)</h3><table class="stack"><thead><tr><th>상속인</th><th>상속액</th><th>유족급여 공제</th><th>책임비율 적용 뒤</th></tr></thead><tbody>${H.list.map(h => { const l = T.loss * h.share, u = h.recv ? Math.min(l, T.usedIns / H.n) : 0; return `<tr><td>${h.name}(${h.num}/${H.den})${h.recv ? ' (수급)' : ''}</td><td data-l="상속액">${won(l)}</td><td data-l="유족급여 공제">${u ? '−' + won(u) : '0'}</td><td data-l="책임비율 적용 뒤">${won(Math.max(0, l - u) * x.ratio / 100)}</td></tr>`; }).join('')}</tbody></table><p class="mut" style="margin:8px 0 0">위자료와 장례비를 넣기 전 금액입니다.</p>`);
  }
  $('cmp').innerHTML = compare(x, r);
  $('rows').innerHTML = `<table><thead><tr><th class="name">기간(사고 뒤 개월)</th><th class="l">월소득</th><th>상실률</th><th>호프만계수</th><th>현가(원)</th></tr></thead><tbody>${r.rows.map(g => `<tr><td class="name">${g.s}~${g.e}<span class="hint">${g.part}</span></td><td class="l">${won(g.monthly)}<span class="hint">${g.note}${death ? ', 생계비 1/3 공제' : ''}</span></td><td>${+(g.rate * 100).toFixed(2)}%</td><td>${g.h.toFixed(4)}</td><td>${won(g.amt)}</td></tr>`).join('')}</tbody></table>`;

  const rs = [...new Set([-20, -10, 0, 10, 20].map(d => Math.min(100, Math.max(0, x.ratio + d))))];
  const alt = k => { const L = parts.map(p => isRef(p) ? { ...p, rate: String(p.ref[k]) } : p), y = input({}, L); return { parts: y.parts, loss: y.loss }; }, refs = !death && x.parts.some(p => p.ref);
  const cols = refs ? [['하한', alt('lo'), 0], ['지금', {}, 1], ['상한', alt('hi'), 0]].map(([n, o, now]) => [`${n} ${+GJ.combine((o.parts || x.parts), 0).toFixed(2)}%`, o, !!now]).filter(c => { const k = c[0].split(' ')[1]; return c[2] || k !== `${+GJ.combine(x.parts, 0).toFixed(2)}%`; }) : death ? [8e7, 1e8, 1.2e8].map(b => [`${won(b / 1e4)}만`, x.solMode === 'auto' ? { solBase: b } : { solMode: 'auto', solBase: b }, x.solMode === 'auto' && b === x.solBase]) : [-10, -5, 0, 5, 10].map(d => x.loss + d).filter(v => v >= 0 && v <= 100).map(v => [+v.toFixed(2) + '%', { loss: v, shift: v - x.loss }, v === x.loss]);
  $('senh').textContent = death ? '책임비율과 위자료 기준에 따른 예판금(만 원)' : '책임비율과 상실률에 따른 예판금(만 원)';
  $('sens').innerHTML = `<table><thead><tr><th class="name">책임비율</th>${cols.map(c => `<th>${c[0]}</th>`).join('')}</tr></thead><tbody>${rs.map(v => `<tr><td class="name">${v}%</td>${cols.map(c => `<td${v === x.ratio && c[2] ? ' class="now"' : ''}>${won(GJ.calc({ ...x, ...c[1], ratio: v }).pay / 1e4)}</td>`).join('')}</tr>`).join('')}</tbody></table>${death ? '' : '<p class="mut" style="margin-top:6px">장해급여는 지금 넣은 등급 그대로 둔 값입니다.' + (refs ? ' 하한과 상한은 고른 직업계수에서 같은 부위 후보의 가장 낮은 값과 높은 값이고, 치료 종결 직후의 복합장해율로 적었습니다.' : '') + '</p>'}`;
}
function drawCases() {
  const t = $('cf').value, s = $('cs').value, q = $('cq').value.trim().toLowerCase();
  const L = CASES.filter(c => (!t || c.t === t) && (!s || (s === 'ref') === (c.src in SRC)) && (!q || q.split(/\s+/).every(k => (c.c + c.g + (TYPES[c.t] || '') + (c.x || '')).toLowerCase().includes(k)))).sort((a, b) => b.d.localeCompare(a.d)), a = range(t);
  $('cn').textContent = `기존 판결 ${CASES.length - REFS.length}건, 추가 참고 판례 ${REFS.length}건`;
  $('csum').textContent = `${CASES.length}건 가운데 AI 법률검토 PRO가 ${CASES.filter(c => c.src === 'pro').length}건, 법제처 원문으로 보탠 것이 ${CASES.filter(c => c.src === 'law').length}건, 과실율 보고서에서 더한 참고 판례가 ${REFS.length}건입니다. ${t ? TYPES[t] : '전체'}에서 비교에 쓴 ${a.n}건의 범위는 ${a.n ? `${a.lo}%~${a.hi}%` : '없음'}입니다. 하급심 ${CASES.filter(unsure).length}건은 확정 여부를 확인하지 못했습니다. 참고 판례는 모두 범위에서 뺐습니다.`;
  const cut = open || q ? L : L.slice(0, 8);
  $('clist').innerHTML = cut.map(c => `<div class="case"><b>${c.id ? `<a href="${LAW(c.id)}">${esc(c.c)}</a>` : esc(c.c)}</b><span class="ct ${c.x ? 'off' : ''}">${c.r == null ? '비율 없음' : c.r + '%'}</span><p>${esc(c.g)}</p><p class="mut">${c.d ? c.d.replace(/-/g, '. ') : '선고일 미확인'}. ${TYPES[c.t] || '유형 미확인'}${c.star ? ', 근재보험사 상대' : ''}${c.l ? ', 상실률 ' + c.l + '%' : ''}${c.s ? ', 위자료 ' + won(c.s / 1e4) + '만 원' : ''}${c.x ? '. 범위에서 뺌: ' + esc(c.x) : ''}${c.src in SRC ? `. <span class="nc">${SRC[c.src]}</span>` : ''}${c.na ? '. ' + esc(c.na) : ''}${unsure(c) ? '. <span class="nc">확정 여부 미확인</span>' : lower(c) ? '. 상고심에서 일부 파기' : ''}</p>${c.r != null && !c.na ? `<button type="button" data-r="${c.r}">이 비율 적용</button>` : ''}</div>`).join('') || '<p>맞는 판결이 없습니다. 다른 낱말로 찾아보십시오.</p>';
  $('more').hidden = !!q || L.length <= 8; $('more').textContent = open ? '접기' : `${L.length}건 모두 보기`;
}
const REDOV = REDO.map(o => ({ n: o.n, a: Math.max(0, (o.loss + o.rest) * o.r - o.ben) + o.s, b: (Math.max(0, o.loss - o.ben) + o.rest) * o.r + o.s })), mx = Math.max(...REDOV.map(o => o.b));
$('redo').innerHTML = REDOV.map(o => `<div class="r"><b>${o.n}</b>${[['a', 'cut'], ['b', 'pay']].map(([k, c]) => `<div class="b"><i style="width:${o[k] / mx * 100}%;background:var(--${c})"></i><span>${won(o[k] / 1e4)}만</span></div>`).join('')}</div>`).join('');
$('law').innerHTML = BASIS.map(([t, d, l]) => `<div><h3>${t}</h3><p>${d}</p><p>${l.map(([n, i]) => `<a href="${LAW(i)}">${n}</a>`).join(', ')}</p></div>`).join('');

function text() {
  const x = input(), r = R; if (!r) return '';
  const dFlags = draftItems(x);
  const limStr = x.noLimit ? '한도 없음(확인됨)' : (x.limit ? won(x.limit) + '원' : '미확인(한도 미적용)');
  const L = [`[근재보험 예판금 산출내역] ${today}`, `사고일 ${x.accident} / ${x.kind === 'death' ? '사망' : `부상, 치료 종결 ${x.careEnd}, 상실률 ${x.loss}%`} / 책임비율 ${x.ratio}%`, `노임단가 기준: ${activeWageLabel()}`];
  if (dFlags.length) L.push(`※ 초안 상태(기본값/미확인): ${dFlags.join(', ')}`);
  L.push('', '1. 손해액 (손해액 − 산재급여) × 책임비율');
  r.items.forEach(i => L.push(`- ${i.name}: (${won(i.loss)} − ${won(i.usedIns)}) × ${x.ratio}% = ${won(i.ins)}원`));
  L.push(x.kind === 'death' ? `- 유족급여 수령 방식: ${MODES[x.survMode]} (일시금 상당액 ${won(r.b.surv)}원)` : `- 장해급여 수령 방식: ${MODES[x.disMode]} (일시금 상당액 ${won(r.b.dis)}원)`);
  if (x.kind !== 'death' && x.parts.length) L.push(`- 장해진단: ${x.parts.map(p => `${p.name || '부위 미기재'} ${p.rate}%${p.temp ? `(한시 ${p.months % 12 ? p.months + '개월' : p.months / 12 + '년'})` : ''}${p.pre ? `(기왕증 ${p.pre}%)` : ''}${p.ref ? '(산재 등급으로 찾은 참고값, 감정 전 추정)' : ''}`).join(', ')}`);
  if (Object.keys(x.P).length) L.push('- 지급확인원 입력: ' + pays.filter(p => num(p.amt)).map(p => `${PAYS[p.type][0]} ${won(num(p.amt))}원${p.from || p.to ? `(${p.from || ''}~${p.to || ''})` : ''}`).join(', '));
  L.push(`- 위자료: ${won(r.sol)}원`); if (r.prepaid) L.push(`- 이미 준 배상금: −${won(r.prepaid)}원`); if (r.faultCover) L.push(`- 피재자과실담보: ${won(r.faultCover)}원`); if (r.delay) L.push(`- 지연손해금 ${r.delayDays}일(${x.delayMode === 'in' ? '한도 안' : '한도 별도'}): ${won(r.delay)}원`); if (r.cost && x.costMode) L.push(`- 소송비용(${x.costMode === 'in' ? '한도 안' : '한도 별도'}): ${won(r.cost)}원`);
  L.push(`- 보험 손해액: ${won(r.loss)}원`, '', '2. 일실수입 기간별 계산'); r.rows.forEach(g => L.push(`- ${g.s}~${g.e}개월(${g.part}): 월 ${won(g.monthly)}원${x.kind === 'death' ? ' × 2/3' : ''} × ${+(g.rate * 100).toFixed(2)}% × ${g.h.toFixed(4)} = ${won(g.amt)}원`));
  if (x.kind === 'death') { L.push('', $('heirMsg').textContent); const T = r.items.find(i => i.key === 'lost'); if (T && !x.ownShare) r.heirs.list.forEach(h => { const l = T.loss * h.share, u = h.recv ? Math.min(l, T.usedIns / r.heirs.n) : 0; L.push(`- ${h.name}: (${won(l)} − ${won(u)}) × ${x.ratio}% = ${won(Math.max(0, l - u) * x.ratio / 100)}원`); }); }
  L.push('', `3. 예판금: ${won(r.pay)}원 (1인당 한도 ${limStr}, 자기부담금 ${blank($('deduct').value) === null ? '미입력(0원 가정)' : won(x.deduct) + '원'})`, `   회사의 법률상 손해배상액: ${won(r.lawPrin)}원`);
  if (!$('est').hidden) L.push('   ※ ' + $('est').textContent);
  L.push('   ※ 보상한도액, 자기부담금과 빼는 순서는 증권에서 확인');
  if (!$('alert').hidden) L.push('', '확인할 점', ...[...$('alert').querySelectorAll('li')].map(e => '- ' + e.textContent));
  const S = side(x, r); if (S.length) L.push('', '예판금에 넣지 않은 금액', ...S.map(s => `- ${s[0]}: ${s[1]} (${s[2]})`));
  L.push('', '근거: 대법원 2023다297141, 2021다241618(공제 후 과실상계), 2020다216240, 2009다8581', '책임비율 범위는 확정 여부를 확인하지 못한 하급심을 포함한 참고용입니다.', '내부 검토용 시뮬레이션이며 실제 판결·합의 결과와 다를 수 있음'); return L.join('\n');
}

// 보고서 데이터. 화면과 같은 산출값(R)을 쓰며 모든 확인사항을 생략하지 않는다
function report() {
  const x = input(), r = R; if (!r) return null; const death = x.kind === 'death', w1 = v => won(v) + '원', neg = v => v ? '−' + won(v) : '0';
  const yr = (s, e) => { const [a, b, c] = s.split('-').map(Number), [d, f, g] = e.split('-').map(Number); return d - a - (f < b || (f === b && g < c) ? 1 : 0); };
  const items = r.items.map(i => [i.name, won(i.loss), neg(i.usedIns), won(i.ins)]), one = (n, v) => items.push([n, '', '', v]);
  one('위자료', won(r.sol)); if (r.prepaid) one('이미 준 배상금', '−' + won(r.prepaid)); if (r.faultCover) one('피재자과실담보', won(r.faultCover));
  if (x.delayMode === 'in' && r.delay) one(`지연손해금 ${won(r.delayDays)}일`, won(r.delay)); if (x.costMode === 'in' && r.cost) one('소송비용', won(r.cost));
  items.push({ b: 1, t: ['보험 손해액', won(r.gross), neg(r.dedIns), won(r.loss)] });
  if (r.inner !== r.loss) one('한도·자기부담금·분담 적용 뒤', won(r.inner)); if (x.delayMode === 'out' && r.delay) one('지연손해금(한도 별도)', won(r.delay)); if (x.costMode === 'out' && r.cost) one('소송비용(한도 별도)', won(r.cost));
  items.push({ b: 1, t: ['예판금', '', '', won(r.pay)] });
  const T = r.items.find(i => i.key === 'lost'), H = r.heirs, tm = p => p.temp ? ` 한시 ${p.months % 12 ? p.months + '개월' : p.months / 12 + '년'}` : '';
  const limFact = x.noLimit ? '한도 없음(확인됨)' : (x.limit ? w1(x.limit) : '미확인(한도 미적용)');
  const dedFact = blank($('deduct').value) === null ? '미입력(0원 가정)' : (x.deduct ? w1(x.deduct) : '없음(0원)');
  const facts = [
    ['사고일', x.accident],
    ['구분', (death ? '사망' : '부상·장해') + ', ' + TYPES[$('ctype').value]],
    ['사고 당시 나이', `만 ${yr(x.birth, x.accident)}세`],
    ['책임비율', `사업주 ${x.ratio}%, 근로자 과실 ${100 - x.ratio}%` + (!touched.has('ratio') && x.ratio === 70 ? ' (기본값)' : '')],
    ['소득 기준', x.incomeType === 'salary' ? `월급여 ${w1(x.salary)}` : `${num($('ownWage').value) ? '직접 넣은 노임' : $('job').value + ' 노임'}, 월 ${x.workDays}일`],
    ['노임단가 기준', activeWageLabel()],
    ['1인당 보상한도', limFact],
    ['자기부담금', dedFact],
    ['회사의 법률상 배상액', w1(r.lawPrin)]
  ];
  if (death) facts.push(['유족급여 수령 방식', MODES[x.survMode]], ['유족급여(일시금 상당)', w1(r.b.surv)]);
  else facts.push(['치료 종결일', x.careEnd], ['산재 장해등급', x.grade ? x.grade + '급' : '입력 없음'], ['상실률', x.parts.length ? x.parts.map(p => `${p.name || '부위 미기재'} ${p.rate}%${tm(p)}${p.pre ? `(기왕증 ${p.pre}%)` : ''}`).join(', ') : `영구 ${x.loss}%${x.tempLoss ? `, 한시 ${x.tempLoss}%(${x.tempMonths}개월)` : ''}${x.preexist ? `, 기왕증 ${x.preexist}%` : ''}`], ['장해급여(일시금 상당)', w1(r.b.dis)]);
  const rs = [...new Set([-20, -10, 0, 10, 20].map(d => Math.min(100, Math.max(0, x.ratio + d))))];
  const dFlags = draftItems(x);
  const warn = [
    ...($('est').hidden ? [] : [$('est').textContent]),
    ...($('alert').hidden ? [] : [...$('alert').querySelectorAll('li')].map(e => e.textContent)),
    ...side(x, r).map(s => `예판금에 넣지 않은 금액: ${s[0]} ${s[1]} (${s[2]})`),
    '보상한도액, 자기부담금과 빼는 순서, 지연손해금·소송비용의 보상 여부는 증권과 약관 원문에서 확인하십시오.',
    `위자료는 ${x.solMode === 'auto' ? '기준금액 × 상실률 × 책임비율로 추정한 값' : '직접 넣은 값'}입니다.`
  ];
  return {
    date: today, name: $('rname').value.trim(), sample: isEx,
    statusTag: dFlags.length || !$('est').hidden ? '내부 검토용 · 초안' : '내부 검토용',
    statusNote: dFlags.length ? `기본값·미확인 항목: ${dFlags.join(', ')}` : '',
    pay: w1(r.pay), range: $('range').textContent, facts, items,
    formula: `(손해액 − 같은 성질의 산재급여) × 책임비율 ${x.ratio}%. 위자료에서는 산재급여를 빼지 않습니다.`,
    rows: r.rows.map(g => [`${g.s}~${g.e} (${g.part})`, `${w1(g.monthly)}${death ? ', 생계비 1/3 공제' : ''}`, +(g.rate * 100).toFixed(2) + '%', g.h.toFixed(4), won(g.amt)]),
    heirs: death && !x.ownShare && H && H.list.length && T ? H.list.map(h => { const l = T.loss * h.share, u = h.recv ? Math.min(l, T.usedIns / H.n) : 0; return [`${h.name}(${h.num}/${H.den})${h.recv ? ' 수급' : ''}`, won(l), neg(u), won(Math.max(0, l - u) * x.ratio / 100)]; }) : null,
    sens: [rs.map(v => v === x.ratio ? `${v}%(적용)` : v + '%'), rs.map(v => won(GJ.calc({ ...x, ratio: v }).pay / 1e4))],
    warn,
    foot: ['근거: 대법원 2023다297141, 2021다241618(공제 후 과실상계), 2020다216240, 2009다8581', '내부 검토용 시뮬레이션이며 실제 판결·합의 결과와 다를 수 있습니다. 최종 판단은 담당자와 법무가 합니다.', $('maker').textContent]
  };
}

// 기본 저장소: sessionStorage (브라우저 창/탭을 닫으면 자동 삭제)
const KEY = 'gj-plus-session-v2', LEGACY_KEY = 'gj-plus-state-1', hot = window.claude?.hot;
const save = () => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(state()));
    if ($('saveerr')) $('saveerr').hidden = true;
  } catch {
    if ($('saveerr')) $('saveerr').hidden = false;
  }
  hot?.snapshot?.(state);
};

document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'gj-cf' || t.id === 'gj-cq') { drawCases(); return; }
  if (t.id === 'gj-wagefile') return;
  if (t.closest('#gj-refw')) {
    if (t.id === 'gj-refq') { refState.keyword = t.value; drawRefTable(); }
    return;
  }
  if (!t.closest('#gj-f')) return;
  if (t.classList.contains('m')) {
    const raw = t.value;
    // 순수 숫자+쉼표일 때만 천 단위 서식 적용 (소수점·음수·지수 오입력은 검증에 넘김)
    if (/^[0-9,]+$/.test(raw)) {
      const end = raw.length - t.selectionEnd, d = raw.replace(/,/g, '');
      t.value = d ? Number(d).toLocaleString('en-US') : '';
      try { const p = Math.max(0, t.value.length - end); t.setSelectionRange(p, p); } catch { }
    }
  }
  if (t.id && t.id.startsWith('gj-')) touched.add(t.id.slice(3));
  if (t.id === 'gj-mg') drawMp(); if (t.id === 'gj-mp') { pick = -1; drawMl(); } if (t.id === 'gj-mc') drawMl(); if (t.name === 'gj-mi') { pick = +t.value; drawMl(); }
  if (/^gj-m[gpcjit]/.test(t.id)) { drawFind(); return; }
  if (t.dataset.k) futs[t.dataset.i][t.dataset.k] = t.value;
  if (t.dataset.f) { const bx = t.closest('#gj-parts') ? parts : pays; bx[t.dataset.r][t.dataset.f] = t.value; if (bx === parts && t.dataset.f === 'type') { drawParts(); $('ptype' + t.dataset.r).focus(); } }
  if (t.dataset.f === 'rate' && $('pb' + t.dataset.r)) $('pb' + t.dataset.r).textContent = badge(parts[t.dataset.r]).replace(/&[^;]+;/g, '');
  if (last) editedAfterClear = true;
  $('restored').hidden = true;
  isEx = false; draw(); save();
});

$('wagefile').addEventListener('change', e => {
  const file = e.target.files?.[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) { $('wagemsg').textContent = '파일 크기가 2MB를 넘어 불러올 수 없습니다.'; e.target.value = ''; return; }
  const mySeq = opSeq;
  const reader = new FileReader();
  reader.onload = () => {
    if (mySeq !== opSeq) return;
    try {
      const parsed = parseWageUpload(reader.result, file.name);
      customWage = parsed;
      refreshWageUI();
      const note = parsed.changedCount === 0 ? ' (참고: 기본 단가표와 달라진 값이 없습니다)' : ` (변경·추가 ${parsed.changedCount}건, 기본 단가표 기준 병합)`;
      $('wagemsg').textContent = `${parsed.fileName} 반영 완료: ${parsed.uploadedJobs.length}개 직종, 기준일 ${parsed.uploadedDates.join(', ')}${note}`;
      if (last) editedAfterClear = true;
      isEx = false; draw(); save();
    } catch (err) {
      $('wagemsg').textContent = '업로드 실패: ' + (err?.message || '파일 형식을 확인하십시오.');
    }
    e.target.value = '';
  };
  reader.onerror = () => { if (mySeq === opSeq) $('wagemsg').textContent = '파일을 읽지 못했습니다.'; e.target.value = ''; };
  reader.readAsText(file, 'UTF-8');
});

$('wagetpl').addEventListener('click', () => {
  const csv = makeWageCsvTemplate();
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const u = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = u; a.download = '노임단가_업로드_양식.csv'; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 30000);
  $('wagemsg').textContent = 'CSV 양식을 내려받았습니다. 엑셀에서 새 기준일 열을 채워 UTF-8 CSV로 저장한 뒤 업로드하십시오.';
});

$('wagerst').addEventListener('click', () => {
  customWage = null;
  $('wagefile').value = '';
  refreshWageUI();
  $('wagemsg').textContent = '기본 단가표로 복원했습니다.';
  if (last) editedAfterClear = true;
  draw(); save();
});

$('find').addEventListener('toggle', () => { if ($('find').open) drawRefTable(); });
$('find-detail').addEventListener('toggle', drawFind);
$('madd').addEventListener('click', addRef);
$('refocc').addEventListener('click', e => {
  const b = e.target.closest('button[data-occ]');
  if (!b) return;
  refState.occ = b.dataset.occ;
  $('refocc').querySelectorAll('button').forEach(el => el.classList.toggle('active', el === b));
  drawRefTable();
});
$('reftabs').addEventListener('click', e => {
  const b = e.target.closest('button[data-region]');
  if (!b) return;
  refState.region = b.dataset.region;
  $('reftabs').querySelectorAll('button').forEach(el => el.classList.toggle('active', el === b));
  drawRefTable();
});
$('reftb').addEventListener('click', e => {
  const tr = e.target.closest('tr[data-id]');
  if (!tr) return;
  const id = tr.dataset.id, wasCb = e.target.tagName === 'INPUT';
  if (refState.selectedIds.has(id)) refState.selectedIds.delete(id);
  else refState.selectedIds.add(id);
  drawRefTable();
  if (wasCb) {
    const cb = $('reftb').querySelector(`input[data-refcb="${id}"]`);
    if (cb) cb.focus({ preventScroll: true });
  }
});
$('refrst').addEventListener('click', () => { refState.selectedIds.clear(); drawRefTable(); });
$('refapply').addEventListener('click', applyRefTable);
$('cfold').addEventListener('toggle', () => { $('cfl').textContent = $('cfold').open ? '접기' : '열어보기'; });
$('bfold').addEventListener('toggle', () => { $('bfl').textContent = $('bfold').open ? '접기' : '열어보기'; });
$('ctype').addEventListener('change', () => { $('cf').value = $('ctype').value; open = false; drawCases(); });
$('addp').addEventListener('click', () => { if (parts.length >= MAX_PARTS) { $('mdone').textContent = `장해 부위는 최대 ${MAX_PARTS}개까지 추가할 수 있습니다.`; return; } parts.push({ rate: '' }); drawParts(); $('pname' + (parts.length - 1)).focus(); if (last) editedAfterClear = true; draw(); save(); });
$('addb').addEventListener('click', () => { if (pays.length >= MAX_PAYS) { $('paysum').insertAdjacentHTML('beforeend', `<p class="mut">지급 내역은 최대 ${MAX_PAYS}건까지 추가할 수 있습니다.</p>`); return; } pays.push({ type: radio('kind') === 'death' ? 'survL' : 'rest' }); drawPays(); $('btype' + (pays.length - 1)).focus(); if (last) editedAfterClear = true; draw(); save(); });
for (const [id, get, dr] of [['parts', () => parts, drawParts], ['pays', () => pays, drawPays]]) $(id).addEventListener('click', e => { const i = e.target.dataset?.rm; if (i !== undefined) { get().splice(i, 1); dr(); isEx = false; if (last) editedAfterClear = true; draw(); save(); } });
$('addf').addEventListener('click', () => { if (futs.length >= MAX_FUTS) return; futs.push({ name: '', amount: '', every: '', first: '' }); drawFut(); $('fn' + (futs.length - 1)).focus(); if (last) editedAfterClear = true; draw(); save(); });
$('futs').addEventListener('click', e => { const i = e.target.dataset?.del; if (i !== undefined) { futs.splice(i, 1); drawFut(); if (last) editedAfterClear = true; draw(); save(); } });

const wide = matchMedia('(min-width:861px)'), seen = { go: true, qbox: true };
function bar() {
  const inp = view === 'input'; if (!$('barb')) return;
  $('barl').innerHTML = inp ? (MISS.length ? `필수·오류<b>${MISS.length}개 남음</b>` : '필수 입력<b>완료</b>') : `예판금<b>${R ? won(R.pay) + '원' : '-'}</b>`;
  $('barb').textContent = inp ? '산출하기' : wide.matches ? '결과 보기' : '입력값 고치기';
  $('bar').classList.toggle('on', inp ? !seen.go : !seen.qbox);
}
function go(v, to) { view = v; document.getElementById('gj').dataset.view = v; seen.go = seen.qbox = true; bar(); if (to) { const e = $(to); scrollTo({ top: Math.max(0, e.getBoundingClientRect().top + scrollY - 16) }); } }
function submit() {
  draw();
  if (MISS.length) {
    $('need').hidden = false; $('need').textContent = `${MISS.map(e => e[1]).join(', ')} 확인이 필요합니다.`;
    MISS.forEach(e => $(e[0]).setAttribute('aria-invalid', 'true'));
    const f = $(MISS[0][0]); f.focus({ preventScroll: true }); f.scrollIntoView({ block: 'center' }); return;
  }
  go('result', 'out'); save();
}
$('f').addEventListener('submit', e => { e.preventDefault(); submit(); });
$('barb').addEventListener('click', () => view === 'input' ? submit() : wide.matches ? go('result', 'out') : go('input', 'fbox'));
$('back').addEventListener('click', () => { go('input', 'fbox'); save(); });
wide.addEventListener('change', bar);

function clearReportOutputs() {
  opSeq++;
  $('rname').value = '';
  $('pdfmsg').textContent = '';
  $('pdfimgs').innerHTML = '';
  $('pdfimgs').hidden = true;
  $('copied').textContent = '';
  $('copytext').value = '';
  $('copytext').hidden = true;
}

$('new').addEventListener('click', () => {
  last = state();
  editedAfterClear = false;
  clearReportOutputs();
  load(BLANK, { preserveWage: true });
  go('input');
  $('undo').hidden = false;
  $('restored').hidden = true;
  try { sessionStorage.removeItem(KEY); } catch { }
});

$('undo').addEventListener('click', () => {
  if (!last) return;
  if (editedAfterClear && typeof confirm === 'function' && !confirm('지금 새로 입력한 내용을 지우고 이전 입력으로 되돌릴까요?')) return;
  const s = last;
  last = null; editedAfterClear = false;
  $('undo').hidden = true;
  load(s);
  save();
});

$('ex').addEventListener('click', () => {
  last = state();
  editedAfterClear = false;
  clearReportOutputs();
  load(EX, { preserveWage: true });
  $('undo').hidden = false;
  $('restored').hidden = true;
  save();
});

$('discard').addEventListener('click', () => {
  last = null; editedAfterClear = false;
  $('undo').hidden = true;
  $('restored').hidden = true;
  clearReportOutputs();
  load(BLANK, { preserveWage: true });
  go('input');
  try { sessionStorage.removeItem(KEY); } catch { }
});

$('clear-legacy').addEventListener('click', () => {
  try { localStorage.removeItem(LEGACY_KEY); } catch { }
  $('legacy').hidden = true;
});

$('clist').addEventListener('click', e => {
  const r = e.target.dataset?.r;
  if (r) { $('ratio').value = r; touched.add('ratio'); isEx = false; if (last) editedAfterClear = true; draw(); save(); e.target.textContent = `${r}% 적용함`; }
});
$('cs').addEventListener('change', () => { open = false; drawCases(); });
$('more').addEventListener('click', () => { open = !open; drawCases(); });

// PDF 저장 (1장 또는 내용 초과 시 자동 2장 이상 분할, 경고 무생략)
const saver = window.claude?.use ? Promise.resolve(window.claude.use('downloads')).catch(() => null) : null;
const NOSAVE = '이 화면에서는 파일을 저장할 수 없습니다. 크롬이나 엣지에서 대시보드를 열어 저장하십시오. 아래는 같은 보고서 그림입니다.';
$('pdf').addEventListener('click', async () => {
  const m = report(), say = t => { $('pdfmsg').textContent = t; }; if (!m) { say('필요한 입력을 먼저 채우십시오.'); return; }
  const mySeq = opSeq;
  $('pdf').disabled = true; $('pdfimgs').hidden = true; $('pdfimgs').innerHTML = ''; say('보고서를 만드는 중입니다.'); let canvases = null;
  const fall = t => {
    if (mySeq !== opSeq) return;
    say(t);
    if (canvases && canvases.length) {
      $('pdfimgs').innerHTML = canvases.map((c, idx) => `<img src="${c.toDataURL('image/png')}" alt="예판금 산출 보고서 ${idx + 1}쪽" style="width:100%;border:1px solid var(--line)">`).join('');
      $('pdfimgs').hidden = false;
    }
  };
  try {
    const all = JSON.stringify(m) + '근재보험 예판금 산출 보고서 작성일 내부 검토용 사건과 조건 내역 항목 손해액 공제 책임비율 적용 뒤 기간별 계산 상속인별 확인할 점 계속';
    try { await Promise.race([Promise.all([400, 600, 700].map(w => document.fonts.load(w + ' 20px "IBM Plex Sans KR"', all))), new Promise(f => setTimeout(f, 4000))]); } catch { }
    if (mySeq !== opSeq) return;
    const drawn = GJPDF.draw(m);
    if (drawn.overflow) { say('보고서 배치 중 페이지 넘침이 감지되어 저장을 중단했습니다. 입력 내용을 확인하십시오.'); return; }
    canvases = drawn.canvases;
    const data = GJPDF.pdf(canvases, '근재보험 예판금 산출 보고서'), filename = `예판금_산출보고서_${today.replace(/-/g, '')}.pdf`;
    if (saver) {
      const d = await Promise.race([saver, new Promise(f => setTimeout(() => f(null), 8000))]);
      if (mySeq !== opSeq) return;
      if (!d) fall(NOSAVE); else { await d.save({ filename, data }); if (mySeq === opSeq) say(`PDF(${drawn.pageCount}쪽)를 저장했습니다. 내려받기 폴더를 확인하십시오.`); }
    } else {
      const u = URL.createObjectURL(data), l = document.createElement('a'); l.href = u; l.download = filename; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
      say(`PDF(${drawn.pageCount}쪽) 내려받기를 시작했습니다. 파일이 없으면 브라우저의 내려받기 차단 여부를 확인하십시오.`);
    }
  } catch (e) {
    if (mySeq !== opSeq) return;
    if (e?.code === 'declined') say('저장을 취소했습니다.'); else if (e?.code === 'rate_limited') say('저장 확인 창이 이미 열려 있거나 요청이 많습니다. 잠시 뒤 다시 누르십시오.');
    else fall(canvases ? NOSAVE : 'PDF를 만들지 못했습니다. 산출내역 복사를 쓰십시오.');
  } finally { $('pdf').disabled = false; }
});

$('copy').addEventListener('click', async () => { const t = text(); if (!t) { $('copied').textContent = '필요한 입력을 먼저 채우십시오.'; return; } try { await navigator.clipboard.writeText(t); $('copied').textContent = '복사했습니다.'; } catch { const a = $('copytext'); a.hidden = false; a.value = t; a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { } if (ok) a.hidden = true; $('copied').textContent = ok ? '복사했습니다.' : '아래 글을 선택해 복사하십시오.'; } });
const io = new IntersectionObserver(es => { for (const e of es) seen[e.target.id.slice(3)] = e.isIntersecting; bar(); }); io.observe($('qbox')); io.observe($('go'));

// 처음에는 빈 입력 화면. 같은 창(sessionStorage)에 직접 입력하던 값이 있으면 복원 안내와 함께 연다
const start = d => {
  let s = d && d.v ? d : null;
  const back = !!s;
  let fromSession = false;
  if (!s) {
    try {
      const raw = sessionStorage.getItem(KEY);
      if (raw) { s = JSON.parse(raw); fromSession = !!(s && s.v && !s.ex); }
    } catch { s = null; }
  }
  try {
    if (localStorage.getItem(LEGACY_KEY)) $('legacy').hidden = false;
  } catch { }
  const useSaved = !!(s && s.v && (back || !s.ex));
  load(useSaved ? s : BLANK);
  if (fromSession && useSaved) $('restored').hidden = false;
  go(back && s.view === 'result' && R ? 'result' : 'input');
  $('cf').value = '';
  drawCases();
  hot?.snapshot?.(state);
};
hot?.ready ? hot.ready(start) : start(hot?.data);
}

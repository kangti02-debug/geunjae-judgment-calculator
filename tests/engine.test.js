const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
require(path.join(root, '소스', 'engine.js'));
require(path.join(root, '소스', 'data.js'));
require(path.join(root, '소스', 'mcb.js'));
require(path.join(root, '소스', 'report.js'));

const { GJ, GJ_DATA, GJ_MCB, GJPDF } = globalThis;

function baseDeath(over = {}) {
  return {
    kind: 'death', accident: '2024-01-01', birth: '1960-01-01', careEnd: '2024-01-01',
    workAge: 65, incomeType: 'labor', workDays: 20,
    wages: [['1900-01-01', 100000]], commonWages: [['1900-01-01', 100000]],
    loss: 50, ratio: 70, solMode: 'fixed', solFixed: 0,
    avgWage: 100000, bSurv: 100000000, bFun: 0, funeral: 0,
    survMode: 'pen', family: { spouse: 'legal', kids: 2, kidsY: 2 },
    ...over
  };
}

test('대표 가상 예시(EX) 산출 금액이 96,804,176원으로 고정 일치한다', () => {
  const commonW = [...GJ_DATA.COMMON_PAST, ...GJ_DATA.WAGE_FROM.map((d, i) => [d, GJ_DATA.WAGE['보통인부'][i]])];
  const r = GJ.calc({
    kind: 'injury', accident: '2024-05-20', birth: '1980-03-10', careEnd: '2025-03-20',
    workAge: 65, incomeType: 'labor', workDays: 20, salary: 3500000, retireAge: 60, severance: 0,
    wages: commonW, commonWages: commonW,
    loss: 25, preexist: 0, tempLoss: 0, tempMonths: 36, ratio: 70,
    solMode: 'auto', solBase: 100000000, solFixed: 0, past: 0, funeral: 5000000, lifeYears: 37,
    future: [{ name: '핀 제거', amount: 3000000, every: 0, first: 24 }],
    careN: 0, careFrom: 0, careTo: 0, careToLife: true,
    avgWage: 120000, grade: '10', bRest: null, bDis: null, bNurse: 0, bSurv: null, bFun: null,
    survMode: 'pen', disMode: 'lump', bFutMed: 0, bFutNurse: 0,
    limit: 200000000, deduct: 0, dedOrder: 'before', prepaid: 0, other: 0,
    faultCover: false, delayMode: '', judge: '', payDay: '', cost: 0, costMode: '', inner: null, noIns: false
  });
  assert.equal(r.pay, 96804176);
  assert.equal(r.lawPrin, 96804176);
  assert.equal(r.gross, 174467680);
  assert.equal(r.dedIns, 61176000);
});

test('날짜·윤년·호프만 계수 경계 및 과대 입력 방어', () => {
  assert.equal(GJ.addYears('2000-02-29', 100), '2100-02-28');
  assert.equal(GJ.addYears('2020-02-29', 4), '2024-02-29');
  assert.equal(GJ.days('2024-02-28', '2024-03-01'), 2);
  assert.equal(GJ.months('2024-01-31', '2024-02-29', false), 0);
  assert.equal(GJ.months('2024-01-31', '2024-02-29', true), 1);
  assert.ok(Math.abs(GJ.H(12) - 11.6858621582) < 1e-6);
  assert.equal(GJ.H(600), 240);
  assert.equal(GJ.H(999999), 240); // 상한 방어
  assert.equal(GJ.H(-10), 0);
});

test('F1: 직접 지정 수급 인원이 연금 자격자 수를 초과하면 자격자 수로 제한되고, 0명은 0명으로 처리된다', () => {
  const auto = GJ.calc(baseDeath({ family: { spouse: 'none', kids: 2, kidsY: 1, recv: 'auto' } }));
  const over = GJ.calc(baseDeath({ family: { spouse: 'none', kids: 2, kidsY: 1, recv: 'child', recvN: 2 } }));
  assert.equal(auto.pay, 5453402);
  assert.equal(over.pay, 5453402);
  assert.equal(over.share, 0.5);
  assert.equal(over.heirs.recvCapped, true);
  assert.ok(over.warn.some(w => w.includes('연금 수급자격자 수를 넘어')));

  const zero = GJ.calc(baseDeath({ family: { spouse: 'none', kids: 2, kidsY: 1, recv: 'child', recvN: 0 } }));
  assert.equal(zero.heirs.n, 0);
  assert.equal(zero.share, 0);
  assert.equal(zero.heirs.recvZero, true);
  assert.ok(zero.warn.some(w => w.includes('0명')));
});

test('F2: 부모 0명일 때 연금자격 부모가 인정되지 않으며, 무상속인 사망에 경고가 표시된다', () => {
  const ghost = GJ.heirs({ spouse: 'none', kids: 0, parents: 0, parY: 2, mode: 'pen' });
  assert.equal(ghost.able, false);
  assert.equal(ghost.pension, false);
  assert.equal(ghost.list.length, 0);

  const r = GJ.calc(baseDeath({ family: { spouse: 'none', kids: 0, parents: 0, parY: 2 } }));
  assert.equal(r.noHeir, true);
  assert.ok(r.warn.some(w => w.includes('법정상속인')));

  // 자녀가 있을 때 생계 같이하는 60세 이상 부모 가산(별표 3)은 유지
  const withParent = GJ.heirs({ spouse: 'legal', kids: 2, parents: 0, kidsY: 2, parY: 1, mode: 'pen' });
  assert.ok(Math.abs(withParent.penRate - 0.67) < 1e-9);
});

test('F3: 매월 반복 향후치료비 60년(721회)이 600회에서 잘리지 않으며, 1200회 초과 시 경고를 반환한다', () => {
  const common = [['1900-01-01', 100000]];
  const r60 = GJ.calc({
    kind: 'injury', accident: '2024-01-01', birth: '1990-01-01', careEnd: '2024-01-01',
    workAge: 65, incomeType: 'labor', workDays: 20, wages: common, commonWages: common,
    loss: 0, ratio: 100, solMode: 'fixed', solFixed: 0, lifeYears: 60,
    future: [{ name: '월 소모품', amount: 100000, every: 1 / 12, first: 0 }],
    avgWage: 0, grade: '', limit: 0, deduct: 0
  });
  assert.equal(r60.fut[0].count, 721);
  assert.equal(r60.fut[0].truncated, false);

  const r110 = GJ.calc({
    kind: 'injury', accident: '2024-01-01', birth: '1990-01-01', careEnd: '2024-01-01',
    workAge: 65, incomeType: 'labor', workDays: 20, wages: common, commonWages: common,
    loss: 0, ratio: 100, solMode: 'fixed', solFixed: 0, lifeYears: 110,
    future: [{ name: '월 소모품', amount: 100000, every: 1 / 12, first: 0 }],
    avgWage: 0, grade: '', limit: 0, deduct: 0
  });
  assert.equal(r110.fut[0].count, 1200);
  assert.equal(r110.fut[0].truncated, true);
  assert.ok(r110.warn.some(w => w.includes('1200회') || w.includes('1,200회')));
});

test('F4: 피재자과실담보 특약은 사업주 책임 0%에서 약관상 제외되며 안내 경고를 포함한다', () => {
  const r0 = GJ.calc(baseDeath({ bSurv: 0, family: { spouse: 'legal' }, ratio: 0, faultCover: true }));
  assert.equal(r0.faultCover, 0);
  assert.equal(r0.pay, 0);
  assert.ok(r0.warn.some(w => w.includes('피재자과실담보')));

  const r5 = GJ.calc(baseDeath({ bSurv: 0, family: { spouse: 'legal' }, ratio: 5, faultCover: true }));
  assert.ok(r5.faultCover > 0);
  assert.equal(r5.pay, 15581148);
});

test('자기부담금 순서(before vs after) 및 타보험 초과 비례분담 검증', () => {
  const base = baseDeath({ bSurv: 0, family: { spouse: 'legal' }, ratio: 100, limit: 10000000, deduct: 2000000 });
  const rBefore = GJ.calc({ ...base, dedOrder: 'before' });
  const rAfter = GJ.calc({ ...base, dedOrder: 'after' });
  assert.equal(rBefore.pay, 10000000); // min(10M, 15.58M - 2M)
  assert.equal(rAfter.pay, 8000000);   // min(15.58M, 10M) - 2M

  // 타보험 합계가 손해액을 초과하면 loss * pay / (pay + other)로 비례분담
  const rSplit = GJ.calc({ ...base, limit: 0, deduct: 0, other: 15581149 });
  assert.equal(rSplit.pay, Math.floor(15581149 * 15581149 / (15581149 + 15581149)));
});

test('복합장해율 및 한시장해 결합 계산 검증', () => {
  const parts = [
    { rate: 50, pre: 20, temp: false, months: 0 }, // 실효 40%
    { rate: 40, pre: 0, temp: true, months: 12 }   // 한시 40%
  ];
  assert.ok(Math.abs(GJ.combine(parts, 0) - 64) < 1e-9);
  assert.ok(Math.abs(GJ.combine(parts, 12) - 40) < 1e-9);
});

test('노임단가 업로드 파서(CSV 2종 + JSON + 오류 거부) 검증', () => {
  const csv1 = '\uFEFF직종,2026-09-01,2027-01-01\r\n보통인부,"175,000",178000\r\n신규직종,200000,205000';
  const p1 = GJ_DATA.parseWageUpload(csv1, '2026하반기.csv');
  assert.equal(p1.latestDate, '2027-01-01');
  assert.ok(p1.tables['보통인부'].some(([d, w]) => d === '2027-01-01' && w === 178000));
  assert.ok(p1.tables['보통인부'].some(([d, w]) => d === '2019-05-01' && w === 130264)); // 과거 병합 보존
  assert.ok(p1.tables['신규직종'].some(([d, w]) => d === '2026-09-01' && w === 200000));

  const csv2 = '기준일,보통인부,작업반장\n2026-09-01,176000,221000\n';
  const p2 = GJ_DATA.parseWageUpload(csv2, 'date-rows.csv');
  assert.ok(p2.tables['작업반장'].some(([d, w]) => d === '2026-09-01' && w === 221000));

  const json = JSON.stringify({ appliedLabel: '2027년 1월 적용', wageFrom: ['2026-09-01'], wages: { 보통인부: [179000] } });
  const p3 = GJ_DATA.parseWageUpload(json, 'wage.json');
  assert.equal(p3.appliedLabel, '2027년 1월 적용');
  assert.ok(p3.tables['보통인부'].some(([d, w]) => d === '2026-09-01' && w === 179000));

  assert.throws(() => GJ_DATA.parseWageUpload('직종,2026-02-30\n보통인부,170000', 'bad-date.csv'));
  assert.throws(() => GJ_DATA.parseWageUpload('직종,2026-09-01\n보통인부,-500', 'neg.csv'));
  assert.throws(() => GJ_DATA.parseWageUpload('', 'empty.csv'));
});

test('H2: 배우자 직접 지정은 숨은 recvN=0의 영향을 받지 않고 정상 공제된다', () => {
  const h = GJ.heirs({ spouse: 'legal', kids: 2, kidsY: 1, mode: 'pen', recv: 'spouse', recvN: 0 });
  assert.equal(h.n, 1);
  assert.ok(Math.abs(h.share - 3 / 7) < 1e-9);
});

test('H1·M3: 노임단가 업로드 파서 엄격 검증(비인용 쉼표·미닫힌 따옴표·중복·배열·프로토타입 키 차단)', () => {
  // 비인용 175,000 -> 열 개수 불일치로 거부 (양방향 모두)
  assert.throws(() => GJ_DATA.parseWageUpload('직종,2026-09-01\n보통인부,175,000', 'bad1.csv'));
  assert.throws(() => GJ_DATA.parseWageUpload('기준일,보통인부\n2026-09-01,175,000', 'bad2.csv'));
  // 닫히지 않은 따옴표 거부
  assert.throws(() => GJ_DATA.parseWageUpload('직종,2026-09-01\n보통인부,"175000', 'unclosed.csv'));
  // 중복 날짜·중복 직종 거부
  assert.throws(() => GJ_DATA.parseWageUpload('직종,2026-09-01,2026-09-01\n보통인부,175000,1', 'dup-date.csv'));
  assert.throws(() => GJ_DATA.parseWageUpload('직종,2026-09-01\n보통인부,175000\n보통인부,1', 'dup-job.csv'));
  // 잘못된 천 단위 쉼표 및 JSON 배열 거부
  assert.throws(() => GJ_DATA.parseWageUpload('직종,2026-09-01\n보통인부,"1,2"', 'bad-comma.csv'));
  assert.throws(() => GJ_DATA.parseWageUpload(JSON.stringify({ wageFrom: ['2026-09-01'], wages: { 보통인부: [[175, 123]] } }), 'arr.json'));
  // 프로토타입 오염 키 거부
  assert.throws(() => GJ_DATA.parseWageUpload('직종,2026-09-01\nconstructor,175000', 'proto1.csv'));
  assert.throws(() => GJ_DATA.parseWageUpload('직종,2026-09-01\n__proto__,175000', 'proto2.csv'));
});

test('H4: 6,000자 초장문 경고·사건조건·표 행도 줄 분할돼 MAX_Y 밖으로 그려지지 않는다', () => {
  const prevDoc = globalThis.document;
  const maxYPerCall = [];
  const origCanvas = () => {
    const ctx = {
      font: '', fillStyle: '', textAlign: 'left', textBaseline: 'alphabetic',
      scale() {},
      fillRect() {},
      measureText(str) { return { width: String(str).length * 16 }; },
      fillText(_txt, _x, y) { maxYPerCall.push(y); }
    };
    return { width: 0, height: 0, getContext: () => ctx, toDataURL: () => '' };
  };
  globalThis.document = { createElement: () => origCanvas() };
  try {
    const longStr = '가'.repeat(6000);
    const model = {
      date: '2026-12-31', name: '초장문 검증', sample: false, statusTag: '내부 검토용', statusNote: '',
      pay: '96,804,176원', range: '참고 범위',
      facts: [['사고일', '2024-05-20'], ['장문조건', longStr]],
      items: [[longStr.slice(0, 2000), '10,000', '0', '7,000'], { b: 1, t: ['예판금', '', '', '7,000'] }],
      formula: '산식 설명',
      rows: [['0~10', '3,000,000원', '25%', '9.5000', '7,000,000']],
      heirs: null,
      sens: [['70%'], ['9,680']],
      warn: [longStr],
      foot: ['근거', '안내', '2027년 일반업무지원파트 강태일 제작/배포']
    };
    const res = GJPDF.draw(model);
    assert.ok(res.pageCount >= 4, `초장문은 여러 쪽으로 분할되어야 함: pageCount=${res.pageCount}`);
    assert.equal(res.overflow, false, '최종 overflow가 false여야 함');
    // 푸터(FOOT_Y 이후) 제외 본문 영역 텍스트는 모두 MAX_Y+30 이내여야 하며, 전체 텍스트도 페이지 높이(1754) 이내여야 함
    const outOfPage = maxYPerCall.filter(y => y > 1754);
    assert.equal(outOfPage.length, 0, `페이지 밖(y>1754)에 그려진 줄 발견: max=${Math.max(...maxYPerCall)}`);
    // 본문(FOOT_Y=1632 미만) 중 MAX_Y(1614)를 넘은 줄이 없어야 함
    const bodyOverflow = maxYPerCall.filter(y => y > GJPDF.MAX_Y + 5 && y < 1632);
    assert.equal(bodyOverflow.length, 0, `본문 영역 초과(MAX_Y~FOOT_Y) 줄 발견: ${bodyOverflow.slice(0, 5)}`);
  } finally {
    globalThis.document = prevDoc;
  }
});

test('산재 장해등급–맥브라이드 연계 참고표(42건) 및 복합상실률·조정등급 계산 검증', () => {
  assert.equal(GJ_MCB.DISABILITY_TABLE.length, 42);
  const ids = new Set(GJ_MCB.DISABILITY_TABLE.map(i => i.id));
  assert.equal(ids.size, 42);
  assert.equal(Object.keys(GJ_MCB.SANJAE_GRADE_MASTER).length, 14);

  // 복합장해 병합: 32% + 24% => 32 + 68 * 0.24 = 48.32%
  assert.equal(GJ_MCB.calcCombinedMcBride([32, 24]), 48.32);
  assert.equal(GJ_MCB.calcCombinedMcBride([null, 0]), 0);

  // 산재 조정등급: 10급+11급 => 13급↑ 2개 (+1) => 9급, 8급+8급 => 8급↑ 2개 (+2) => 6급, 4급+5급 => 5급↑ 2개 (+3) => 1급
  assert.equal(GJ_MCB.estimateAdjustedSanjaeGrade([10, 11]), 9);
  assert.equal(GJ_MCB.estimateAdjustedSanjaeGrade([8, 8]), 6);
  assert.equal(GJ_MCB.estimateAdjustedSanjaeGrade([4, 5]), 1);
  assert.equal(GJ_MCB.estimateAdjustedSanjaeGrade([null]), null);
});

test('GJPDF 다중 페이지 PDF 1.4 바이너리 생성 구조 검증', async () => {
  const fakeCanvas = {
    width: 1984,
    height: 2806,
    toDataURL: () => 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q=='
  };
  const blob1 = GJPDF.pdf([fakeCanvas], '테스트 보고서');
  const txt1 = Buffer.from(await blob1.arrayBuffer()).toString('latin1');
  assert.ok(txt1.startsWith('%PDF-1.4'));
  assert.ok(txt1.includes('/Count 1>>'));
  assert.ok(txt1.includes('%%EOF'));

  const blob2 = GJPDF.pdf([fakeCanvas, fakeCanvas], '2쪽 보고서');
  const txt2 = Buffer.from(await blob2.arrayBuffer()).toString('latin1');
  assert.ok(txt2.includes('/Kids[3 0 R 6 0 R]/Count 2>>'));
  assert.ok(txt2.includes('9 0 obj')); // Info obj
  assert.ok(txt2.includes('%%EOF'));
});

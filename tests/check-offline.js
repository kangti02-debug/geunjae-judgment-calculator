// 망분리 배포 HTML의 정적·실행 무결성 검증 스크립트
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.resolve(__dirname, '..');
const htmlPath = path.join(root, '근재_예판금_산출_보완판_망분리용.html');
const h = fs.readFileSync(htmlPath, 'utf8');

// 1. 외부 리소스/URL 0건 확인
const urls = h.match(/https?:\/\/[^"'\s<]{0,60}/gi) || [];
assert.strictEqual(urls.length, 0, `외부 URL 발견: ${urls.join(', ')}`);
assert.strictEqual((h.match(/<script\s+src=/gi) || []).length, 0, '외부 script src 발견');
assert.strictEqual((h.match(/<link\s+rel="stylesheet"/gi) || []).length, 0, '외부 stylesheet link 발견');

// 2. HTML 구조·핵심 ID 존재 확인
const openDetails = (h.match(/<details\b/g) || []).length;
const closeDetails = (h.match(/<\/details>/g) || []).length;
assert.strictEqual(openDetails, closeDetails, `details 태그 불일치: open=${openDetails}, close=${closeDetails}`);

const requiredIds = [
  'gj', 'gj-f', 'gj-out', 'gj-pay', 'gj-alert', 'gj-items', 'gj-rows',
  'gj-sens', 'gj-cfold', 'gj-bfold', 'gj-bfl', 'gj-pdf', 'gj-copy', 'gj-maker',
  'gj-refw', 'gj-reftb', 'gj-refapply'
];
for (const id of requiredIds) {
  assert.ok(h.includes(`id="${id}"`), `필수 DOM ID 누락: ${id}`);
}

// 3. CSS 호환성 확인
const styleMatch = h.match(/<style>([\s\S]*?)<\/style>/);
assert.ok(styleMatch, '<style> 블록 누락');
assert.ok(!/light-dark\(/.test(styleMatch[1]), 'CSS에 light-dark() 잔존');
assert.ok(!/[{;]inset:/.test(styleMatch[1]), 'CSS에 inset: 잔존');

// 4. 인라인 JS 구문 검증 및 소스 engine.js와 동일 계산 결과 검증
const scripts = h.match(/<script>([\s\S]*?)<\/script>/g) || [];
assert.ok(scripts.length >= 2, '인라인 스크립트 누락');
const mainScript = scripts[scripts.length - 1].replace(/^<script>|<\/script>$/g, '');
new Function(mainScript); // 구문 오류 시 throw

// VM에서 GJ 엔진 추출(DOM 진입 직전 안전 중단)하여 소스 engine.js와 대표 예시 결과 대조
require(path.join(root, '소스', 'engine.js'));
const srcGJ = globalThis.GJ;
const sandbox = {
  globalThis: null,
  document: { getElementById: () => { throw new Error('__STOP_AT_DOM__'); } },
  window: {}
};
sandbox.globalThis = sandbox;
try {
  vm.runInNewContext(mainScript, sandbox);
} catch (e) {
  if (!String(e.message).includes('__STOP_AT_DOM__')) throw e;
}
assert.ok(sandbox.GJ && typeof sandbox.GJ.calc === 'function', '오프라인 번들에서 GJ.calc를 찾지 못했습니다.');

const sampleInput = {
  kind: 'injury', accident: '2024-05-20', birth: '1980-03-10', careEnd: '2025-03-20',
  workAge: 65, incomeType: 'labor', workDays: 20, salary: 3500000, retireAge: 60, severance: 0,
  wages: [['2024-05-01', 167081], ['2024-09-01', 169804], ['2025-05-01', 171037], ['2025-09-01', 172068], ['2026-05-01', 172698]],
  commonWages: [['2024-05-01', 167081], ['2024-09-01', 169804], ['2025-05-01', 171037], ['2025-09-01', 172068], ['2026-05-01', 172698]],
  loss: 25, preexist: 0, tempLoss: 0, tempMonths: 36, ratio: 70,
  solMode: 'auto', solBase: 100000000, solFixed: 0, past: 0, funeral: 5000000, lifeYears: 37,
  future: [{ name: '핀 제거', amount: 3000000, every: 0, first: 24 }],
  careN: 0, careFrom: 0, careTo: 0, careToLife: true,
  avgWage: 120000, grade: '10', bRest: null, bDis: null, bNurse: 0, bSurv: null, bFun: null,
  survMode: 'pen', disMode: 'lump', bFutMed: 0, bFutNurse: 0,
  limit: 200000000, deduct: 0, dedOrder: 'before', prepaid: 0, other: 0,
  faultCover: false, delayMode: '', judge: '', payDay: '', cost: 0, costMode: '', inner: null, noIns: false
};
const rSrc = srcGJ.calc(sampleInput);
const rOff = sandbox.GJ.calc(sampleInput);
assert.strictEqual(rOff.pay, 96804176, `예시 기준 예판금 불일치: ${rOff.pay}`);
assert.strictEqual(JSON.stringify(rOff), JSON.stringify(rSrc), '소스 엔진과 오프라인 번들 엔진의 계산 결과가 다릅니다.');

// 5. 소스로부터 임시 재빌드한 결과와 루트 배포 HTML의 바이트 완전 일치 검증(드리프트 방지)
const os = require('os');
const { execFileSync } = require('child_process');
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gj-check-'));
const tmpOut = path.join(tmpDir, 'rebuilt.html');
try {
  execFileSync(process.execPath, [path.join(root, '소스', 'build-offline.js'), path.join(root, '소스'), tmpOut], { stdio: 'pipe' });
  const rebuilt = fs.readFileSync(tmpOut, 'utf8');
  assert.strictEqual(rebuilt, h, '루트 망분리 HTML이 현재 소스 빌드 결과와 다릅니다. npm run build:offline을 실행하십시오.');
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

console.log(`check-offline PASS: urls=0, details=${openDetails}, samplePay=${rOff.pay.toLocaleString('ko-KR')}원, parity=byte-exact`);

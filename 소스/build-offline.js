// 소스 파일(index.html + JS 5종)을 인터넷 없이 여는 단일 HTML로 묶는다. 크롬·엣지 80+ 호환.
const fs = require('fs');
const path = require('path');
const es = require('esbuild');
const lc = require('lightningcss');

const srcDir = path.resolve(process.argv[2] || __dirname);
const outFile = path.resolve(process.argv[3] || path.join(srcDir, '..', '근재_예판금_산출_보완판_망분리용.html'));

let h = fs.readFileSync(path.join(srcDir, 'index.html'), 'utf8');
const jsFiles = ['engine.js', 'data.js', 'mcb.js', 'report.js', 'app.js'];

// 오프라인 배포본에서는 외부 링크 태그를 제거하되, 법제처 일련번호는 텍스트로 보존한다.
const js = jsFiles
  .map(f => fs.readFileSync(path.join(srcDir, f), 'utf8'))
  .join('\n;\n')
  .replace(/<a href="\$\{LAW\(([^)]*)\)\}">((?:\$\{[^}]*\}|[^<$])*)<\/a>/g, '$2 (법제처 ${$1})')
  .replace(/<a href="\$\{MCB_SRC\}">((?:\$\{[^}]*\}|[^<$])*)<\/a>/g, '$1')
  .replace(/const MCB_SRC = '[^']*';/, '')
  .replace(/const LAW = [^\n]*\n/, '\n')
  .replace('hot = window.claude?.hot', 'hot = null');

const jsNoComments = js.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/[^\n]*/g, '');
if (/https?:\/\//.test(jsNoComments)) {
  const m = jsNoComments.match(/.{0,40}https?:\/\/.{0,40}/);
  console.error('오류: 번들 JS에 외부 URL이 남아 있습니다:', m && m[0]);
  process.exit(1);
}

const code = es.transformSync('(function(){\n' + js + '\n})();', {
  target: ['chrome80'],
  minifySyntax: false,
  charset: 'utf8',
  legalComments: 'none'
}).code.replace(/<\/script/gi, '<\\/script');

const styleMatch = h.match(/<style>([\s\S]*?)<\/style>/);
if (!styleMatch) {
  console.error('오류: index.html에서 <style> 블록을 찾지 못했습니다.');
  process.exit(1);
}

let css = lc.transform({
  filename: 'a.css',
  code: Buffer.from(styleMatch[1]),
  targets: { chrome: 80 << 16, edge: 80 << 16 },
  minify: true
}).code.toString().replace(/([{;])inset:([^;}]+)/g, (m, a, v) => {
  const p = v.match(/(?:[^\s(]+\((?:[^()]|\([^()]*\))*\)|[^\s]+)/g);
  const [t, r = t, b = t, l = r] = p;
  return `${a}top:${t};right:${r};bottom:${b};left:${l}`;
});

h = h
  .replace(/<style>[\s\S]*?<\/style>/, () => '<style>' + css + '</style>')
  .replace(/<link rel="stylesheet"[^>]*>\n?/, '')
  .replace(/<meta name="claude:search"[^>]*>\n?/, '')
  .replace(/(?:<script src="[^"]*"><\/script>)+/, () => '<script>' + code + '</script>')
  .replace(/<a href="https?:[^"]*">([\s\S]*?)<\/a>/g, '$1');

h = h.replace(
  /<body([^>]*)>/,
  m => m + '<noscript><p style="padding:20px">이 파일은 스크립트를 허용해야 계산됩니다. 브라우저의 보안 설정을 확인하십시오.</p></noscript><script>if(document.documentMode)document.write("<p style=\\"padding:20px\\">Internet Explorer 모드에서는 열리지 않습니다. 엣지나 크롬의 일반 모드로 여십시오.</p>")</script>'
);

// 자동 무결성 게이트: 위반 시 실패 종료
const leftUrls = h.match(/https?:\/\/[^"'\s<]{0,60}/gi);
const leftScripts = h.match(/<script\s+src=/gi);
const hasLightDark = /light-dark\(/.test(css);
const hasInset = /[{;]inset:/.test(css);

if (leftUrls && leftUrls.length) {
  console.error('빌드 실패: 배포 HTML에 외부 URL이 남아 있습니다:', leftUrls);
  process.exit(1);
}
if (leftScripts && leftScripts.length) {
  console.error('빌드 실패: 외부 script src가 남아 있습니다:', leftScripts);
  process.exit(1);
}
if (hasLightDark) {
  console.error('빌드 실패: CSS에 변환되지 않은 light-dark()가 남아 있습니다.');
  process.exit(1);
}
if (hasInset) {
  console.error('빌드 실패: CSS에 변환되지 않은 inset: 속성이 남아 있습니다.');
  process.exit(1);
}

fs.writeFileSync(outFile, h, 'utf8');
console.log(
  'OK',
  path.basename(outFile),
  'KB=' + ((Buffer.byteLength(h) / 1024) | 0),
  'urls=0',
  'lightDark=false',
  'inset=false',
  'has=' + /:has/.test(css)
);

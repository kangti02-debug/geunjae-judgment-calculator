// 웹 파일 넷을 인터넷 없이 여는 HTML 하나로 묶는다. 크롬·엣지 88에 맞춰 낮춘다
const fs=require('fs'),es=require('esbuild'),lc=require('lightningcss');const D=(process.argv[2]||__dirname)+'/';
let h=fs.readFileSync(D+'index.html','utf8');
const js=['engine.js','data.js','mcb.js','report.js','app.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n;\n').replace(/<a href="\$\{(?:LAW\([^)]*\)|MCB_SRC)\}">((?:\$\{[^}]*\}|[^<$])*)<\/a>/g,'$1').replace(/const MCB_SRC = '[^']*';/,'').replace(/const LAW = [^\n]*\n/,'\n').replace('hot = window.claude?.hot','hot = null');
if(/https?:\/\//.test(js.replace(/\/\*[\s\S]*?\*\//g,'')))throw Error('js url '+js.match(/.{60}https?:\/\/.{60}/));
const t={chrome:88<<16,edge:88<<16};
const code=es.transformSync('(function(){\n'+js+'\n})();',{target:['chrome80'],minifySyntax:false,charset:'utf8',legalComments:'none'}).code.replace(/<\/script/gi,'<\\/script');
let css=h.match(/<style>([\s\S]*?)<\/style>/)[1];
css=lc.transform({filename:'a.css',code:Buffer.from(css),targets:{chrome:80<<16,edge:80<<16},minify:true}).code.toString().replace(/([{;])inset:([^;}]+)/g,(m,a,v)=>{const p=v.match(/(?:[^\s(]+\((?:[^()]|\([^()]*\))*\)|[^\s]+)/g),[t,r=t,b=t,l=r]=p;return `${a}top:${t};right:${r};bottom:${b};left:${l}`});
h=h.replace(/<style>[\s\S]*?<\/style>/,()=>'<style>'+css+'</style>').replace(/<link rel="stylesheet"[^>]*>\n?/,'').replace(/<meta name="claude:search"[^>]*>\n?/,'').replace(/(?:<script src="[^"]*"><\/script>)+/,()=>'<script>'+code+'</script>').replace(/<a href="https?:[^"]*">([\s\S]*?)<\/a>/g,'$1');
h=h.replace(/<body([^>]*)>/,(m)=>m+'<noscript><p style="padding:20px">이 파일은 스크립트를 허용해야 계산됩니다. 브라우저의 보안 설정을 확인하십시오.</p></noscript><script>if(document.documentMode)document.write("<p style=\\"padding:20px\\">Internet Explorer 모드에서는 열리지 않습니다. 엣지나 크롬의 일반 모드로 여십시오.</p>")</script>');
fs.writeFileSync(D+'offline.html',h);
const left=h.match(/(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}[^"'\s<]{0,40}/gi);console.log('KB',(Buffer.byteLength(h)/1024)|0,'url',left,'light-dark',/light-dark\(/.test(css),'nest',/&/.test(css),'inset',/[{;]inset:/.test(css),'optional',/\?\.[a-zA-Z(\[]/.test(code),'has',/:has/.test(css));

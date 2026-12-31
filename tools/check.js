// Independent brute-force check: every baked puzzle has exactly one answer and it is the stored one.
const E=require('../site/engine.js'),fs=require('fs');
const [L,D,P]=new Function(fs.readFileSync(__dirname+'/../site/levels.js','utf8')+';return [LEVELS,DAILY,NAPS]')();
let bad=0;const seen=new Set();
[...L,...D,...P].forEach((a,i)=>{const p=E.open(a),n=p.n,g=E.geo(n);let sols=[];
 const go=(r,cs)=>{if(r===n){const cats=cs.map((c,r)=>r*n+c);if(p.giv.every(c=>cats.includes(c))&&Object.entries(p.cr).every(([k,v])=>g.nb[k].filter(d=>cats.includes(d)).length===v))sols.push(cs.join(''));return}
  for(let c=0;c<n;c++){const x=r*n+c;if(cs.includes(c)||(r&&Math.abs(cs[r-1]-c)<2)||p.hot.includes(x)||x in p.cr||cs.some((k,j)=>p.reg[j*n+k]===p.reg[x]))continue;go(r+1,[...cs,c])}};
 go(0,[]);const human=E.run(p);const key=a[1]+a[2]+JSON.stringify(a[5]);
 if(sols.length!==1||sols[0]!==p.sol.join('')||!human.ok||seen.has(key)){bad++;console.log('BAD',i,sols.length,human)}seen.add(key)});
console.log(L.length,'levels,',D.length,'dailies,',P.length,'nap boards, bad:',bad);process.exit(bad?1:0);

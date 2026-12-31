// Follow hints alone, with her marks in random states: every board must finish, and no hint may ever be wrong.
const E=require('../site/engine.js'),fs=require('fs');const [L,D,P]=new Function(fs.readFileSync(__dirname+'/../site/levels.js','utf8')+';return [LEVELS,DAILY,NAPS]')();
const R=E.rng(9);let bad=0,used={},runs=0;for(const a of [...L,...D,...P]){const p=E.open(a),n=p.n,sol=p.sol.map((c,r)=>r*n+c);for(const chance of [0,.15,.4]){const cats=[...p.giv],marks=new Set();for(let c=0;c<n*n;c++)if(!sol.includes(c)&&R()<chance)marks.add(c);runs++;let i=0;
while(cats.length<n){const h=E.hint(p,cats,marks);if(!h||++i>300){bad++;console.log('stuck',a[0],h);break}if(h.place!=null){if(!sol.includes(h.place)){bad++;console.log('wrong cat');break}cats.push(h.place)}else{if(h.kill.some(c=>sol.includes(c)||marks.has(c))){bad++;console.log('wrong X',h.t);break}h.kill.forEach(c=>marks.add(c))}used[h.t]=(used[h.t]||0)+1}}}
console.log(runs,'hint-only solves, bad:',bad,used);process.exit(bad?1:0);

// The lesson pictures must be true: every glowing tile really is ruled out by the trick, and none is missed.
const E=require('../site/engine.js'),fs=require('fs'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/../site/game.js','utf8'),i=src.indexOf('const T = ['),j=src.indexOf('\n];',i),T=new Function(src.slice(i,j+3)+';return T')();
for(const [q,t] of T.entries()){const m=t.m,n=m.n,reg=[...m.reg].map(Number),g=E.geo(n),N=n*n;assert.equal(reg.length,N);
 for(let r=0;r<n;r++){const cs=reg.flatMap((x,c)=>x===r?[c]:[]);assert(cs.length,'region '+r);const seen=new Set([cs[0]]),st=[cs[0]];while(st.length){const c=st.pop();for(const d of g.nb[c])if((Math.abs(d-c)===1||Math.abs(d-c)===n)&&reg[d]===r&&!seen.has(d)){seen.add(d);st.push(d)}}assert.equal(seen.size,cs.length,'split region '+r)}
 let want;const of=k=>reg.flatMap((x,c)=>x<k?[c]:[]);
 if(q===1){const s=E.start({n,reg,sol:[]},[]);want=reg.flatMap((x,c)=>x!==0&&of(1).every(d=>E.clash(s,c,d))?[c]:[])}
 else{const k=[1,0,2,3][q],own=of(k),rows=new Set(own.map(c=>c/n|0));assert.equal(rows.size,k);want=reg.flatMap((x,c)=>x>=k&&rows.has(c/n|0)?[c]:[])}
 assert.deepEqual(m.hi,want,t.name);console.log('ok',t.name)}

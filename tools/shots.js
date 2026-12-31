const {chromium,devices}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
(async()=>{const root=path.join(__dirname,'../site'),out=process.argv[2];fs.mkdirSync(out,{recursive:true});
const ty={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const srv=http.createServer((q,r)=>{const f=path.join(root,q.url==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':ty[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(0);
const url='http://localhost:'+srv.address().port;
const b=await chromium.launch(),ctx=await b.newContext({...devices['iPhone 13'],defaultBrowserType:undefined}),pg=await ctx.newPage();const errs=[];
pg.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
const shot=n=>pg.screenshot({path:out+'/'+n+'.png'}),w=t=>pg.waitForTimeout(t);
const at=async c=>{const x=await pg.locator(`.board .c[data-i="${c}"]`).boundingBox();return[x.x+x.width/2,x.y+x.height/2]};
const dbl=async c=>{const[x,y]=await at(c);await pg.mouse.click(x,y);await pg.mouse.click(x,y)};
const swipe=async(a,c)=>{const[x,y]=await at(a),[u,v]=await at(c);await pg.mouse.move(x,y);await pg.mouse.down();await pg.mouse.move(u,v,{steps:3});await pg.mouse.up()};
const st=o=>pg.evaluate(o=>{Object.assign(S,o);save()},o);
const solve=async(l,snap)=>{const sol=await pg.evaluate(l=>{const p=Engine.open(LEVELS[l]);return p.sol.map((c,r)=>r*p.n+c).filter(c=>!p.giv.includes(c))},l);for(const c of sol){await dbl(c);await w(420)}if(snap){await w(1100);await shot(snap)}await w(snap?2600:3400)};
await pg.goto(url);await w(500);if(await pg.locator('#nm').count()){await shot('00-name');await pg.fill('#nm','Tester');await pg.click('[data-a=ok]');await w(700);await shot('00b-make');await pg.click('#nav [data-go=home]');await w(600)}await w(700);await shot('01-home');
if(process.argv[3]!=='b'){await pg.click('#play');await w(500);await shot('02-story');for(let i=0;i<4;i++){await pg.click('.story');await w(150)}
await w(500);await shot('03-level1');
await solve(0,'04-wave');await w(1500);await shot('05-win');console.log('level1 stars',await pg.evaluate(()=>S.stars[0]));
await pg.click('[data-a=n]');await w(850);await shot('05b-roll');await w(1200);await pg.click('[data-a=x]');await solve(1,'06-wave');await w(1500);await shot('07-win2');await pg.click('[data-a=n]');await w(400);await shot('08-gift');for(let i=0;i<3;i++){await pg.click('.gift');await w(300)}await w(700);await shot('09-bean');await pg.click('[data-a=x]');await w(2100);
// mistakes: three wrong cats
const p2=await pg.evaluate(()=>{const p=Engine.open(LEVELS[50]);return{n:p.n,sol:p.sol.map((c,r)=>r*p.n+c)}});await dbl(p2.sol[0]);await w(900);
let wr=[...Array(p2.n**2).keys()].filter(c=>!p2.sol.includes(c)).slice(-3);for(const [i,c] of wr.entries()){await dbl(c);await w(500);if(!i)await shot('10-wrong');await w(1100)}await w(1000);await shot('11-nap');
}
if(process.argv[3]!=='a'){const all=n=>Object.fromEntries([...Array(n).keys()].map(i=>[i,3]));
const met=await pg.evaluate(()=>CATS.map(c=>c.id));
await st({stars:all(36),met:met.slice(5,17),treats:400,seen:{eco3: 1, invite: 1, a0:1,a1:1,a2:1,a3:1,a4:1},cur:{},v:2});
await pg.evaluate(()=>go('levels'));await w(500);await shot('12-levels');
for(const [i,l] of [1,3,6,14].entries()){await pg.evaluate(l=>play('l'+l),l);await w(500);await shot('13-lesson'+i)}
for(const l of [16,29,36,49]){await pg.evaluate(l=>play('l'+l),l);await w(400);await pg.click('#hi');await w(300);if(l===29)await pg.click('.bs button');await w(300);await shot('14-level'+(l+1))}
await pg.evaluate(()=>go('daily'));await w(400);await shot('15-daily');
await pg.click('#go');await w(500);const ds=await pg.evaluate(()=>{const p=Engine.open(dailyOf(today()));return p.sol.map((c,r)=>r*p.n+c).filter(c=>!p.giv.includes(c))});for(const c of ds.slice(0,3)){await dbl(c);await w(800)}await shot('16-dailyplay');
await pg.evaluate(()=>go('daily'));await pg.click('[data-n="10"]');await pg.click('#nap');await w(900);console.log('nap board',await pg.locator('.board .c').count());
await pg.evaluate(()=>go('cats'));await w(400);await shot('17-cats');await pg.click('[data-c=butterball]');await w(500);await shot('18-cat');
await pg.evaluate(()=>go('room'));await w(300);await pg.click('[data-b=cushion]'); await pg.click('[data-a=y]');await w(400);await pg.click('[data-b=box]'); await pg.click('[data-a=y]');await w(800);await shot('19-room');
await st({items:['rug','box','plant','lights','cushion','lamp','shelf','art','tree','bag','music','tank','fort','scope']});await pg.evaluate(()=>go('room'));await w(400);
{const x=await pg.locator('.pet').nth(1).boundingBox();await pg.mouse.move(x.x+44,x.y+44);await pg.mouse.down();await pg.mouse.move(200,250,{steps:6});await w(400);await shot('20-roomfull');await pg.mouse.up();await w(900)}
await pg.evaluate(()=>go('tricks'));await w(300);await shot('21-tricks');
await st({stars:{...all(100),49:0},seen:{eco3: 1, invite: 1, a0:1,a1:1,a2:1,a3:1,a4:1,b0:1,b1:1,b2:1,b3:1}});await pg.evaluate(()=>enter(49));await w(300);await solve(49);await w(500);await pg.click('[data-a=n]');await w(300);for(let i=0;i<3;i++){await pg.click('.gift');await w(300)}await w(600);await shot('22-luna');await pg.click('[data-a=x]');await w(300);for(let i=0;i<7;i++){if(i===2)await shot('23-end');await pg.click('.story');await w(200)}await w(400);await shot('24-homeend');
await pg.reload();await w(400);console.log('kept after reload',await pg.evaluate(()=>[Object.keys(S.stars).length,S.met.includes('luna')]));
// small phone, wide window
for(const [n,wd,h] of [['se',320,568],['se2',375,667],['wide',1000,760]]){await pg.setViewportSize({width:wd,height:h});await pg.evaluate(()=>go('home'));await w(300);await shot('30-'+n+'-home');await pg.evaluate(()=>play('l47'));await w(300);await shot('31-'+n+'-play');const o=await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth);if(o)console.log('OVERFLOW',n)}
}console.log(process.argv[3]||'all','errors',errs);await b.close();srv.close()})();

// Real touch events (not a mouse): slow drag, fast drag, wipe, double-tap, resting finger, page scroll. Plus old-save upgrade.
const {chromium,devices}=require('playwright'),assert=require('assert'),out=process.argv[2];(async()=>{const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],defaultBrowserType:undefined}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(!localStorage.chonkdoku1)localStorage.chonkdoku1=JSON.stringify({stars:{0:3,1:2},treats:35,items:['rug'],met:['bean'],seen:{a0:1,t3:1},cur:{l2:{cats:[1],marks:[2,3],hearts:2}},set:{snd:true,auto:true,buzz:true}})});
await p.goto('file://'+require('path').join(__dirname,'../site/index.html'));
const up=await p.evaluate(()=>({st:S.stars,tr:S.treats,met:S.met,items:S.items,cur:S.cur,auto:S.set.auto}));assert.deepEqual(up,{st:{0:3,1:2},tr:35,met:['bean'],items:['rug'],cur:{},auto:false});console.log('old save upgraded');
await p.evaluate(()=>{S.seen.T9=1;play('l9')});await p.waitForTimeout(400);const d=await c.newCDPSession(p),n=9,w=t=>p.waitForTimeout(t);
const at=async i=>{const x=await p.locator(`.board .c[data-i="${i}"]`).boundingBox();return{x:x.x+x.width/2,y:x.y+x.height/2}};
const T=(type,pt)=>d.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[pt]:[]});
const drag=async(a,z,steps,gap,rest=0)=>{const A=await at(a),Z=await at(z);await T('touchStart',A);await w(rest);for(let i=1;i<=steps;i++){await T('touchMove',{x:A.x+(Z.x-A.x)*i/steps,y:A.y+(Z.y-A.y)*i/steps});if(gap)await w(gap)}await T('touchEnd')};
const tap=async i=>{await T('touchStart',await at(i));await T('touchEnd')},marks=()=>p.evaluate(()=>[...document.querySelectorAll('.board .c')].filter(e=>e.querySelector('.mk')).map(e=>+e.dataset.i)),hearts=()=>p.locator('.hearts svg:not(.off)').count();
const row=r=>[...Array(n).keys()].map(k=>r*n+k);
await drag(0,8,40,25,700);assert.deepEqual(await marks(),row(0));console.log('slow drag after a long rest: whole row, hearts',await hearts());
await drag(27,35,3,0);assert.deepEqual(await marks(),[...row(0),...row(3)]);console.log('fast flick: no tile skipped');
await drag(4,76,20,5);const m=await marks();assert(row(0).every(i=>m.includes(i)));assert([13,22,40,49,58,67,76].every(i=>m.includes(i)));console.log('dragging out from an X keeps drawing');if(out)await p.screenshot({path:out+'/t-drag.png'});
await drag(0,8,12,5);assert(!(await marks()).some(i=>i<9));console.log('dragging along X tiles wipes them');
await p.click('#un');assert(row(0).filter(i=>i!==4).every((i,_,a)=>true)&&(await marks()).filter(i=>i<9).length===9);console.log('undo brings them back');
await T('touchStart',await at(80));await w(1200);await T('touchEnd');assert.equal(await hearts(),3);assert.equal(await p.locator('.board .k').count(),0);console.log('resting finger never seats a cat');
const s=await p.evaluate(()=>{const q=Engine.open(LEVELS[9]);return q.sol.map((c,r)=>r*q.n+c)});await w(400);await tap(s[5]);await tap(s[5]);await w(1100);assert.equal(await p.locator('.board .k').count(),1);console.log('double-tap seats a cat');
assert.equal(await p.evaluate(()=>scrollY),0);console.log('errors',errs);assert(!errs.length);await b.close()})().catch(e=>{console.error(e);process.exit(1)});

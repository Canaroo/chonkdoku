const {chromium,devices}=require('playwright'),out=process.argv[2];(async()=>{const b=await chromium.launch(),errs=[];
const job=async(n,o)=>{const c=await b.newContext(o),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+require('path').join(__dirname,'../site/index.html'));await p.evaluate(()=>{for(let i=0;i<41;i++)S.stars[i]=3;S.room=['dumpling','biscuit','mochi'];S.met=CATS.slice(5,18).map(c=>c.id)});
const s=async(k,f)=>{await p.evaluate(f);await p.waitForTimeout(450);await p.screenshot({path:`${out}/q-${n}-${k}.png`})};
await s('1home','go("home")');await s('2lesson','play("l1")');await s('3lesson','play("l6")');await s('4lesson','play("l14")');
await p.evaluate('S.seen.T14=1;S.set.auto=true;play("l46")');let worst=0;
for(let i=0;i<80;i++){const btn=p.locator('.coach .say button');await p.click('#hi');await btn.click();const t=await p.evaluate(()=>{const e=document.querySelector('.say');return e.scrollHeight-e.clientHeight});worst=Math.max(worst,t);if(i===4)await p.screenshot({path:`${out}/q-${n}-5hint.png`});await btn.click();if(await p.evaluate(()=>document.querySelectorAll('.board .k').length>=10))break}
console.log(n,'hint text overflow px',worst,'cats seated by hints',await p.locator('.board .k').count());await c.close()};
await Promise.all([job('i13',{...devices['iPhone 13'],defaultBrowserType:undefined}),job('se',{viewport:{width:320,height:568},hasTouch:true}),job('wide',{viewport:{width:900,height:760}})]);console.log('errors',errs);await b.close()})();

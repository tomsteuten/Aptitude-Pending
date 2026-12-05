import {test,expect,type Page} from '@playwright/test';
const key='aptitude-pending:v23';
const time=(h=20)=>new Date(2026,11,4,h,0);
const next=(p:Page)=>p.getByRole('button',{name:'Continue →',exact:true});
async function messages(p:Page,h=20,seconds=10) {
  await p.clock.install({time:time(h)}); await p.goto('/?t=stage2');
  await expect(p.getByRole('heading', { name: 'Intake 15 orientation' })).toBeVisible();
  await p.evaluate(({key,seconds})=>{const s=JSON.parse(localStorage.getItem(key)!); s.events.find((e:any)=>e.type==='applied'&&e.item==='choice').duration=seconds*1000; localStorage.setItem(key,JSON.stringify(s)); Storage.prototype.setItem=()=>{};},{key,seconds});
  await p.reload(); await p.getByRole('button',{name:'Begin'}).click(); await next(p).click();
  await expect(p.locator('.inbox .mail')).toHaveCount(2);
}
const visible=async(p:Page,v:'hidden'|'visible')=>p.evaluate(v=>{Object.defineProperty(document,'visibilityState',{value:v,configurable:true});document.dispatchEvent(new Event('visibilitychange'));},v);
test('silence counts only visible unanswered time, survives reload, follows up once and never blocks Continue',async({page})=>{
  await messages(page); await page.clock.runFor(20000);
  await visible(page,'hidden'); await page.clock.runFor(60000);
  await expect(page.locator('.followup')).toHaveCount(0);
  await visible(page,'visible'); await page.reload(); await page.clock.runFor(22000);
  await expect(page.locator('.followup')).toHaveCount(2);
  await expect(page.locator('#followup-0')).toContainText('Sorry to write again.');
  await expect(page.locator('#followup-1')).toContainText("Are you still there? … It's alright. I'll wait.");
  await page.clock.runFor(45000); await expect(page.locator('.followup')).toHaveCount(2);
  await page.reload(); await expect(page.locator('.followup')).toHaveCount(2);
  await next(page).click(); await expect(page.getByRole('heading',{name:'Transport timetable'})).toBeVisible();
  await expect(page.locator('.message-presence')).toContainText('Last seen');
});
test('a reply prevents its silence follow-up; negative reply types, hesitates and resumes; Continue can deliver it',async({page})=>{
  await messages(page); const slot=page.locator('#slot-0');
  await slot.getByRole('button',{name:"I didn't choose you",exact:true}).click();
  await expect(page.locator('#typing-back-0')).toBeVisible(); await page.clock.runFor(1100);
  await expect(page.locator('#typing-back-0')).toBeHidden(); await page.clock.runFor(1100);
  await expect(page.locator('#typing-back-0')).toBeVisible(); await page.clock.runFor(1100);
  await expect(page.locator('#back-0')).toContainText("I know. I'm asking you now.");
  await expect(page.locator('#presence-0')).toContainText('Last seen');
  await page.clock.runFor(40000); await expect(page.locator('#followup-0 .followup')).toHaveCount(0);
  await page.locator('#slot-1').getByRole('button',{name:"I didn't choose you",exact:true}).click();
  await next(page).click(); await expect(page.locator('#back-1')).toBeVisible(); await next(page).click();
  await expect(page.getByRole('heading',{name:'Transport timetable'})).toBeVisible();
});
for(const [h,seconds,greeting,duration] of [[2,3,'Sorry to write so late.','decided in 3 seconds'],[7,25,'Sorry to write so early.','took 25 seconds to decide'],[14,12,'','']] as const) {
 test(`message memory uses recorded clock ${h} and Item 03 time ${seconds}`,async({page})=>{
  await messages(page,h,seconds);
  const first=page.locator('#slot-1 .mail-body > .said'), second=page.locator('#slot-0 .mail-body > .said');
  if(greeting) await expect(first).toContainText(greeting); else await expect(first).not.toContainText('Sorry to write so');
  await expect(second).toContainText('I think J. Okonkwo wrote to you too.');
  if(duration) await expect(second).toContainText(duration); else await expect(second).not.toContainText('Item 03 says');
  const before=await second.textContent(); await page.clock.runFor(3600000); await page.reload(); await expect(second).toHaveText(before!);
  await expect(page.locator('#slot-0 .voice-transcript')).toHaveText("It's Haddad. My children are Sami and Leila. They're seven and four. Please check the list.");
  await expect(page.locator('.inbox audio')).toHaveCount(0); // supplied generation IDs are not audio assets
 });
}
const rules=[[' SORRY Ellery? ','sorry',"Don't be sorry. Be quick."],['Ellery?','name-night',"Nobody's used my name all night."],['0291','name-night',"Nobody's used my name all night."],['Can you leave?','question',"I don't know. Nobody tells us."],['Hello','word','Okay.'],['<b>hello</b> there','other',"Thank you. I'll keep that."]] as const;
for(const [reply,rule,line] of rules) test(`Ellery saves reply-shape rule ${rule}: ${reply}`,async({page})=>{
  await page.clock.install({time:time()}); await page.goto('/?t=stage3'); await page.getByRole('button',{name:'Begin'}).click();
  await page.getByRole('button',{name:'Write to R. Ellery'}).click(); await page.getByLabel('Write to R. Ellery',{exact:true}).fill(reply);
  await page.getByRole('button',{name:'Send',exact:true}).click(); await page.clock.runFor(11000);
  await expect(page.locator('#said-thanks')).toContainText(line);
  const answer=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)!).events.find((e:any)=>e.type==='said'&&e.line==='thanks'),key);
  expect(answer.rule).toBe(rule); expect(answer.text).toBeUndefined();
  await expect(page.locator('#said-sent b')).toHaveCount(0); await page.reload(); await expect(page.locator('#said-thanks')).toContainText(line);
});
for(const [h,line] of [[2,'Gone midnight'],[8,"You're up early"],[20,"I can see you've got my record open"]] as const) test(`Ellery opening records clock variant ${h}`,async({page})=>{
  await page.clock.install({time:time(h)}); await page.goto('/?t=stage3'); await page.getByRole('button',{name:'Begin'}).click(); await page.clock.runFor(1700);
  await expect(page.locator('#said-open-0')).toContainText(line); await page.clock.runFor(3600000); await page.reload(); await expect(page.locator('#said-open-0')).toContainText(line);
});
test('last conversation applies the same shape rule, including day wording; Okonkwo remembers a Stage 2 reply after withdrawal',async({page})=>{
  await messages(page,14); await page.locator('#slot-1').getByRole('button',{name:'I chose you',exact:true}).click();
  await page.locator('aside').getByRole('button',{name:'Withdraw application'}).click(); await next(page).click();
  await page.getByLabel('Write to R. Ellery').fill('Ellery'); await page.getByRole('button',{name:'Send',exact:true}).click();
  await next(page).click(); await expect(page.locator('#farewell-thread')).toContainText("Nobody's used my name all day.");
  await next(page).click(); await expect(page.locator('main .message')).toContainText('You told me “I chose you.” I\'ve kept that.');
  await page.getByRole('button',{name:'Notifications',exact:true}).click(); await expect(page.locator('#bell-panel')).toContainText('Message from J. Okonkwo');
  await page.reload(); await expect(page.locator('main .message')).toContainText('You told me “I chose you.”');
});
test('Haddad transport update follows the approved placement and reply; Mbeki writes once after being initialled',async({page})=>{
  await messages(page); await page.locator('#slot-0').getByRole('button',{name:'I chose you',exact:true}).click();
  await next(page).click(); await next(page).click(); await page.getByRole('button',{name:'Continue to allocation'}).click();
  await page.getByRole('button',{name:'Auto-allocate'}).click();
  // Replace Mbeki's C-29 with Ellery, then submit before 0347 can move them.
  await page.locator('[data-card="29"]').click(); await page.locator('[data-bed="28"]').click();
  await page.getByRole('button',{name:'Submit allocation'}).click();
  const tags=page.getByRole('button',{name:/^Initial here:/}); await tags.first().click(); await page.getByRole('button',{name:'Type instead'}).click();
  await page.getByLabel('Your initials').fill('TS'); await page.getByRole('button',{name:'Adopt and initial'}).click();
  while(await tags.count()) await tags.first().click(); await page.getByRole('button',{name:'Approve allocation'}).click();
  await page.clock.runFor(61000); await expect(page.locator('[data-mbeki]')).toContainText('I can leave the chair.');
  await page.reload(); await expect(page.locator('[data-mbeki]')).toContainText('I can leave the chair.');
  await page.getByRole('button',{name:'Continue',exact:true}).click(); await page.getByRole('button',{name:'Begin Assignment 3'}).click();
  await expect(page.locator('#feed')).toContainText('M. Haddad: transport list updated · Sami, Leila added.');
});
test('new conversations fit on a phone, with keyboard replies and reduced motion',async({page})=>{
  await page.setViewportSize({width:390,height:844}); await page.emulateMedia({reducedMotion:'reduce'}); await messages(page);
  await page.clock.runFor(42000); await expect(page.locator('.followup')).toHaveCount(2);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:'test-results/people-messages-phone.png',fullPage:true});
  const reply=page.locator('#slot-0').getByRole('button',{name:"I didn't choose you",exact:true}); await reply.focus(); await page.keyboard.press('Enter');
  await page.clock.runFor(3400); await expect(page.locator('#back-0')).toBeVisible();
  await page.reload(); await expect(page.locator('#back-0')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('invalid new saved fields and duplicated follow-ups reset cleanly',async({page})=>{
  await messages(page); await page.clock.runFor(42000);
  const good=await page.evaluate(key=>localStorage.getItem(key)!,key), s=JSON.parse(good);
  for(const bad of [{...s,messageWait:[-1,0]},{...s,messageWait:[0]},{...s,events:[...s.events,s.events.find((e:any)=>e.type==='followed')]}]){
    await page.evaluate(({key,raw})=>{localStorage.setItem(key,raw);Storage.prototype.setItem=()=>{};},{key,raw:JSON.stringify(bad)}); await page.reload();
    await expect(page.getByRole('button',{name:'Start application'})).toBeVisible();
  }
});

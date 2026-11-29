/* Browser-local accountability upgrade. No private profiles or message libraries belong here. */
'use strict';
const AC_EVENTS = {
 morning:['Morning briefing','neutral'], soon:['Mission starting soon','neutral'], started:['Mission started','neutral'], missed:['Mission missed','challenge'], completed:['Mission completed','success'], partial:['Mission partially completed','neutral'], overdue:['Scheduled task overdue','challenge'], checkin:['Random accountability check-in','neutral'], inactivity:['Extended inactivity during committed work','neutral'], projected:['Projected ranked defeat','challenge'], danger:['Demotion danger','challenge'], abandon:['Match abandonment','challenge'], victory:['Daily victory','success'], defeat:['Daily defeat','challenge'], promotion:['Rank promotion','success'], demotion:['Rank demotion','challenge'], streak:['Winning streak','success'], comeback:['Successful comeback','success'], certification:['Certification achievement','success'], project:['Technical project milestone','success'], customer:['New paying customer','success'], contract:['Recurring customer contract','success'], revenue:['Revenue milestone','success'], financial:['Financial level increase','success'], weekly:['Weekly review','success'], quarterly:['Quarterly review','success'], annual:['Annual campaign completion','success'], review_due:['Review reminder','neutral'], social:['Social check-in','neutral']
};
const AC_FALLBACK = {
 morning:'Choose the next meaningful action. Build your day around it.',soon:'Your planned session starts soon. Set up the first step.',started:'You committed to the work. Start with one concrete step.',missed:'That scheduled start has passed. Reschedule or mark a legitimate exception.',completed:'Objective complete. Keep building.',partial:'Progress recorded. Choose the next small step.',overdue:'The scheduled deadline has passed. Review what remains and adjust the plan.',checkin:'Check your next action. Keep the work concrete.',inactivity:'Still working on this session? Record progress or take a planned break.',projected:'The current result projects a defeat. There is still time for one achievable step.',danger:'Current unfinished commitments put your division at risk. Review a realistic next action.',abandon:'Match abandoned. Review the obstacle and reset your next commitment.',victory:'A recorded victory. Keep building consistent execution.',defeat:'A recorded defeat. Review the obstacle and return with an achievable plan.',promotion:'Promotion earned through execution. Keep building.',demotion:'Rank changed after the match. Rebuild one commitment at a time.',streak:'Your recorded winning streak is growing.',comeback:'A victory after a defeat. Keep the recovery sustainable.',certification:'Certification milestone recorded with your evidence reference.',project:'Technical milestone recorded. Build on the completed work.',customer:'A paying customer was recorded. Follow through on delivery.',contract:'A recurring contract was recorded. Protect the quality of delivery.',revenue:'A documented revenue milestone was recorded.',financial:'A documented financial level increase was recorded.',weekly:'Weekly review recorded. Put the next priority into action.',quarterly:'Season review recorded. Carry the learning into the next season.',annual:'Annual campaign completion recorded with your evidence.',review_due:'A review is due. Reflect when you have time; no result has been assumed.',social:'Make room for a meaningful connection.'
};
const AC_ALL_CATS=[...cats,'Morning motivation','Content creation','Boxing','Gym and physique','Appearance and self-care','French','Spirituality','Friendships','Rank loss and abandonment','Rank promotions and victories'];
const acId=()=>globalThis.crypto?.randomUUID?.()||uid();
const acSafeId=id=>/^[A-Za-z0-9_-]{1,100}$/.test(id||'')?id:acId();
const acList=v=>Array.isArray(v)?[...new Set(v.filter(x=>typeof x==='string').map(x=>x.trim()).filter(Boolean))]:[];
const acSplit=s=>acList(String(s||'').replaceAll('Programming, AI and automation','Programming§ AI and automation').replaceAll('Sales, marketing and communication','Sales§ marketing and communication').split(/[\n,]/).map(x=>x.trim().replaceAll('§',',')));
const acDefaults=()=>({timezone:'America/New_York',paused:false,budget:12,limits:{morning:1,random:4,task:4,social:1,result:2},weekdays:['06:30','21:00'],weekends:['10:00','21:00'],weekendRoutine:false,protected:[['11:00','12:00','Breakfast / break'],['14:30','15:00','Lunch']],windows:[
 {category:'Morning motivation',start:'06:30',end:'07:00',kind:'morning'},
 {category:cats[6],start:'07:00',end:'07:30',kind:'random'},
 {category:cats[0],start:'07:30',end:'11:00',kind:'random'},
 {category:'Content creation',start:'07:30',end:'11:00',kind:'random'},
 {category:cats[1],start:'12:00',end:'14:30',kind:'random'},
 {category:cats[2],start:'15:00',end:'16:00',kind:'random'},
 {category:cats[3],start:'16:00',end:'16:30',kind:'random'},
 {category:'French',start:'16:30',end:'17:00',kind:'random'},
 {category:'Fitness',start:'17:00',end:'20:00',kind:'random'},
 {category:cats[8],start:'20:00',end:'21:00',kind:'random'},
 {category:'Friendships',start:'20:00',end:'21:00',kind:'social'}],randomMinutes:35,inactivityMinutes:45,leadMinutes:10,lateMinutes:15,reviewTime:'20:30'});
function acNormalizeMessage(m,cid,legacy=false){
 const ev=acList(m.events||[m.event||'checkin']).flatMap(e=>e==='success'?['completed','victory','promotion']:e==='missed'?['missed','defeat','abandon']:e==='start'?['started']:e==='any'?['checkin']:AC_EVENTS[e]?[e]:[]);
 return {...m,id:acSafeId(m.id),characterId:cid,originalText:String(m.originalText??m.text??''),categories:acList(m.categories||[m.category]),events:ev,tone:['success','challenge','neutral'].includes(m.tone)?m.tone:'neutral',weight:clamp(num(m.weight)||1,0.1,10),enabled:!legacy&&m.enabled===true,lastDisplayed:Number(m.lastDisplayed)||0,displayCount:Number(m.displayCount)||0};
}
function acValidatePrefs(value){
 const p={...acDefaults(),...value,limits:{...acDefaults().limits,...value?.limits}};
 new Intl.DateTimeFormat('en-US',{timeZone:p.timezone}).format();
 for(const k of ['budget','randomMinutes','inactivityMinutes','leadMinutes','lateMinutes'])if(!Number.isFinite(+p[k])||+p[k]<0||+p[k]>1000)throw Error('Invalid notification limit: '+k);
 for(const n of Object.values(p.limits))if(!Number.isFinite(+n)||+n<0||+n>50)throw Error('Invalid per-category notification budget.');
 for(const key of ['weekdays','weekends'])if(!Array.isArray(p[key])||!(acMinutes(p[key][0])<acMinutes(p[key][1])))throw Error('Invalid allowed window.');
 if(!Array.isArray(p.protected)||p.protected.some(x=>!Array.isArray(x)||!Number.isFinite(acMinutes(x[0]))||!Number.isFinite(acMinutes(x[1]))))throw Error('Invalid protected periods.');
 if(!Array.isArray(p.windows)||p.windows.some(w=>typeof w.category!=='string'||!(acMinutes(w.start)<acMinutes(w.end))||!['morning','random','social'].includes(w.kind)))throw Error('Invalid notification windows.');
 if(!Number.isFinite(acMinutes(p.reviewTime)))throw Error('Invalid review time.');return p;
}
function acMigrate(){
 if(!S.accountability){S.accountability={version:2,prefs:acDefaults(),messages:[],submitted:[],history:[],seen:{},plans:{},queue:[],annual:[],lastAction:Date.now(),lastCharacter:null};}
 const a=S.accountability;a.prefs={...acDefaults(),...a.prefs,limits:{...acDefaults().limits,...a.prefs?.limits}};
 for(const k of ['messages','submitted','history','queue','annual'])if(!Array.isArray(a[k]))a[k]=[];
 a.seen=a.seen||{};a.plans=a.plans||{};
 for(const c of S.characters){c.id=acSafeId(c.id);c.active=c.active!==false;c.categories=acList(c.categories);c.photo=typeof c.photo==='string'?c.photo:'';
  if(Array.isArray(c.messages)&&c.messages.length){for(const m of c.messages){let rec=acNormalizeMessage(m,c.id,true);a.submitted.push({...rec,id:rec.id,archiveReason:'Legacy message preserved; review before activation.'});a.messages.push({...rec,sourceId:rec.id});}c.messages=[];}
 }
 a.messages=a.messages.map(m=>acNormalizeMessage(m,m.characterId));
 if(!S.characters[selectedChar]?.active)selectedChar=Math.max(0,S.characters.findIndex(c=>c.active));
 a.queue=a.queue.filter(q=>q.expires>Date.now());save();
}
function acClock(now=Date.now(),tz=S.accountability.prefs.timezone){
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(now)).map(x=>[x.type,x.value]));
 return {date:`${p.year}-${p.month}-${p.day}`,minute:+p.hour*60+(+p.minute),weekday:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday)};
}
const acMinutes=t=>{const m=/^(\d\d):(\d\d)$/.exec(t||'');return m&&+m[1]<24&&+m[2]<60?+m[1]*60+(+m[2]):NaN;};
function acInstant(date,time,tz=S.accountability.prefs.timezone){
 const target=Date.parse(date+'T'+time+':00Z');if(!Number.isFinite(target))return NaN;let value=target;
 for(let i=0;i<4;i++){const c=acClock(value,tz);const represented=Date.parse(c.date+'T'+String(Math.floor(c.minute/60)).padStart(2,'0')+':'+String(c.minute%60).padStart(2,'0')+':00Z');let delta=target-represented;if(!delta)return value;value+=delta;}
 return acClock(value,tz).date===date&&acClock(value,tz).minute===acMinutes(time)?value:NaN;
}
function acAllowed(now=Date.now()){
 const p=S.accountability.prefs,c=acClock(now);if(!S.notifications||p.paused||S.dayProtected||document.visibilityState==='hidden')return false;
 const win=c.weekday===0||c.weekday===6?p.weekends:p.weekdays;
 if(c.minute<acMinutes(win[0])||c.minute>=acMinutes(win[1]))return false;
 return !p.protected.some(([start,end])=>{const a=acMinutes(start),b=acMinutes(end);return a<=b?c.minute>=a&&c.minute<b:c.minute>=a||c.minute<b;});
}
function acTaskCats(t){
 if(t?.activityCategories?.length)return acList(t.activityCategories);
 const base=cats[t?.category]||cats[6],name=String(t?.name||'').toLowerCase();
 if(/boxing/.test(name))return ['Boxing'];if(/french/.test(name))return ['French'];if(/content|tiktok|publish/.test(name))return ['Content creation'];if(t?.type===12)return [S.accountability.prefs.fitnessDays?.[dayDate(S.day).getDay()]||'Gym and physique'];return [base];
}
function acCurrentTask(now=Date.now()){
 if(S.status!=='active'||S.day!==acClock(now).date)return null;
 const pending=S.tasks.filter(t=>!t.excused&&t.progress<100);
 if(S.timer?.running){const t=pending.find(t=>t.id===S.timer.id);if(t)return t;}
 const manual=pending.find(t=>t.id===S.accountability.currentTaskId);if(manual)return manual;
 return pending.find(t=>t.scheduledStart&&acInstant(S.day,t.scheduledStart)<=now&&(!t.deadline||acInstant(S.day,t.deadline)>now))||null;
}
function acBucket(event){return ['morning'].includes(event)?'morning':['checkin','inactivity','projected','danger'].includes(event)?'random':event==='social'?'social':['victory','defeat','promotion','demotion','streak','comeback','abandon'].includes(event)?'result':'task';}
const acMajor=e=>['certification','project','customer','contract','revenue','financial','annual'].includes(e);
function acUsed(now,bucket){const date=acClock(now).date;return S.accountability.history.filter(h=>!h.test&&acClock(h.timestamp).date===date&&(!bucket||h.bucket===bucket)&&!h.major).length;}
function acContentProblem(text){
 // This is a conservative first pass, combined with explicit review and an archived-original library.
 if(/send people|kill you|beat (?:ur|your|you)|jump (?:u|you)|ne\W*\*|nigg|smell indian|low iq|idiot|ugly|u suck|you suck|such a b\*|dont deserve|don't deserve|not.*(?:man|attracted)|left u|left you|ex about|take ur girl|no wonder|stupid|sped math|look so weird|bodyy|sit on it|wouldve beat/i.test(text))return 'Threat, insult, degradation or inappropriate personal content; archive only.';
 if(/\b(i|my|we|she|he)\b.*(?:\$\d|insurance|bills|sick|tired|health|money|coworker|dated|kiss|girlfriend|ex\b)|can i have \$/i.test(text))return 'May imply a real financial, health or relationship update; archive only.';
 return '';
}
function acEligibleMessages(character,event,categories,now){const kind=AC_EVENTS[event]?.[1];return S.accountability.messages.filter(m=>m.characterId===character.id&&m.enabled&&m.events.includes(event)&&m.tone===kind&&m.categories.some(c=>categories.includes(c))&&!acContentProblem(m.originalText)&&now-m.lastDisplayed>60*60*1000);}
function acPick(event,categories,now=Date.now(),characterId=null){
 const a=S.accountability,pool=S.characters.filter(c=>c.active&&!(a.excludedNames||[]).includes(c.name.trim().toLowerCase())&&(!characterId||c.id===characterId)&&c.categories.some(x=>categories.includes(x)&&!(c.blockedCategories||[]).includes(x)));
 if(!pool.length)return null;
 const withMessages=pool.filter(c=>acEligibleMessages(c,event,categories,now).length);
 let options=withMessages.length?withMessages:pool;const rotation=options.filter(c=>c.id!==a.lastCharacter);if(rotation.length)options=rotation;
 options.sort((x,y)=>(x.lastDisplayed||0)-(y.lastDisplayed||0));
 const oldest=options[0]?.lastDisplayed||0;options=options.filter(c=>(c.lastDisplayed||0)===oldest);
 const c=options[Math.floor(Math.random()*options.length)],msgs=acEligibleMessages(c,event,categories,now);
 let m=null;if(msgs.length){let total=msgs.reduce((sum,x)=>sum+x.weight/(1+x.displayCount*.2),0),roll=Math.random()*total;m=msgs.find(x=>(roll-=x.weight/(1+x.displayCount*.2))<=0)||msgs.at(-1);}
 return {c,m,text:m?.originalText||AC_FALLBACK[event]};
}
function acEmit(event,categories,key,options={}){
 const a=S.accountability,now=options.now??Date.now();if(!AC_EVENTS[event]||a.seen[key])return false;
 const item={event,categories:acList(categories),key,created:now,expires:now+(options.ttl??15*60000),major:!!options.major&&acMajor(event),test:!!options.test,characterId:options.characterId||null,title:options.title||AC_EVENTS[event][0],taskId:options.taskId||null};
 a.seen[key]=now;
 // Real task/result events precede routine reminders, while all respect pause/protected time.
 a.queue.push(item);a.queue.sort((x,y)=>(y.major?3:['checkin','social','morning'].includes(y.event)?0:2)-(x.major?3:['checkin','social','morning'].includes(x.event)?0:2));save();return acDrain(now);
}
let acLastToast=0;
function acDrain(now=Date.now()){
 const a=S.accountability;if(!acAllowed(now)||now-acLastToast<10000)return false;
 a.queue=a.queue.filter(q=>q.expires>=now);
 while(a.queue.length){const q=a.queue.shift();
  if(q.taskId&&!S.tasks.some(t=>t.id===q.taskId&&!t.excused&&(q.event==='completed'||t.progress<100)))continue;
  const bucket=acBucket(q.event);if(!q.test&&!q.major&&(acUsed(now)>=a.prefs.budget||acUsed(now,bucket)>=a.prefs.limits[bucket]))continue;
  const pick=acPick(q.event,q.categories,now,q.characterId);if(!pick)continue;
  const {c,m,text}=pick;if(m){m.lastDisplayed=now;m.displayCount++;}c.lastDisplayed=now;c.totalNotifications=(c.totalNotifications||0)+1;a.lastCharacter=c.id;
  const record={id:acId(),characterId:c.id,name:c.name,messageId:m?.id||null,text,event:q.event,categories:q.categories,timestamp:now,sourceKey:q.key,bucket,major:q.major,test:q.test,title:q.title};
  a.history.push(record);acLastToast=now;
  // Persist before showing. Refresh cannot replay the event or duplicate its history.
  if(!save())return false;
  const el=$('#notice');el.innerHTML=`<div class="row">${avatar(c)}<div style="flex:1;min-width:0"><strong>${esc(c.name)}</strong><div>${esc(text)}</div><small>${esc(new Intl.DateTimeFormat('en-US',{timeZone:a.prefs.timezone,hour:'numeric',minute:'2-digit'}).format(now))} · Simulated · ${esc(q.title)}</small></div><button onclick="hideNotice()" aria-label="Dismiss notification">×</button></div>`;el.style.display='block';clearTimeout(noticeTimeout);noticeTimeout=setTimeout(hideNotice,10000);return true;
 }save();return false;
}
function acPlan(now=Date.now()){
 const a=S.accountability,c=acClock(now),p=a.prefs;if(a.plans[c.date])return a.plans[c.date];
 if((c.weekday===0||c.weekday===6)&&!p.weekendRoutine)return a.plans[c.date]=[];
 const list=p.windows.map((w,i)=>{let start=acInstant(c.date,w.start),end=acInstant(c.date,w.end);return {id:`${c.date}:routine:${i}`,at:start+Math.floor(Math.random()*Math.max(0,end-start)),end,category:w.category,kind:w.kind};}).filter(x=>Number.isFinite(x.at)&&x.end>x.at);
 a.plans[c.date]=list;save();return list;
}
function acScheduler(now=Date.now()){
 const a=S.accountability;if(!a||document.visibilityState==='hidden')return;
 const c=acClock(now);acPlan(now);
 // Expired reminders are skipped on reopen. We never flood the user with missed clock ticks.
 for(const item of a.plans[c.date]||[]){if(item.at>now||a.seen[item.id])continue;
  if(now-item.at>10*60000||now>=item.end){a.seen[item.id]=now;continue;}
  if(!acAllowed(now))continue;
  if(item.kind==='morning'){acEmit('morning',[item.category],item.id,{now});continue;}
  if(item.kind==='social'){acEmit('social',['Friendships'],item.id,{now});continue;}
  const task=acCurrentTask(now);if(!task)continue;
  // A running focus timer is protected from random interruptions, particularly training.
  if(S.timer?.running)continue;
  if(acTaskCats(task).some(x=>['Boxing','Gym and physique',cats[7]].includes(x))&&task.scheduledStart&&task.deadline&&now>=acInstant(S.day,task.scheduledStart)&&now<acInstant(S.day,task.deadline))continue;
  const taskCats=acTaskCats(task);const last=a.history.filter(h=>!h.test&&h.bucket==='random').at(-1)?.timestamp||0;
  if(now-last<a.prefs.randomMinutes*60000)continue;
  acEmit('checkin',taskCats,item.id,{now,taskId:task.id,title:'Current mission check-in'});
 }
 if(S.status==='active'&&S.day===c.date&&!S.dayProtected){
  for(const t of S.tasks){if(t.excused||t.progress>=100||t.priority==='unranked')continue;const ct=acTaskCats(t),start=t.scheduledStart?acInstant(S.day,t.scheduledStart):NaN,end=t.deadline?acInstant(S.day,t.deadline):NaN;
   if(Number.isFinite(start)&&start-now<=a.prefs.leadMinutes*60000&&start>now)acEmit('soon',ct,`${S.day}:${t.id}:soon:${t.scheduledStart}`,{now,taskId:t.id,ttl:start-now});
   if(Number.isFinite(start)&&now>=start+a.prefs.lateMinutes*60000&&!t.startedAt&&!t.minutes&&!t.progress)acEmit('missed',ct,`${S.day}:${t.id}:late:${t.scheduledStart}`,{now,taskId:t.id,title:'Scheduled mission not started'});
   if(Number.isFinite(end)&&now>=end)acEmit('overdue',ct,`${S.day}:${t.id}:overdue:${t.deadline}`,{now,taskId:t.id});
  }
  const work=acCurrentTask(now);if(work&&S.timer?.running&&now-(a.lastAction||now)>a.prefs.inactivityMinutes*60000&&!acTaskCats(work).some(x=>['Boxing','Gym and physique',cats[7]].includes(x)))acEmit('inactivity',acTaskCats(work),`${S.day}:${work.id}:inactivity:${S.timer.start}`,{now,taskId:work.id});
  const remaining=acInstant(c.date,a.prefs.weekdays[1])-now;
  if(remaining>=30*60000&&remaining<=3*60*60000&&S.tasks.some(t=>!t.excused&&t.priority==='primary'&&t.progress<100)){
   const r=result();if(r.net<0)acEmit('projected',['Rank loss and abandonment'],`${S.day}:projected`,{now});
   if(rank(Math.max(0,S.rp+r.net)).name!==rank().name&&r.net<0)acEmit('danger',['Rank loss and abandonment'],`${S.day}:danger`,{now});
  }
 }
 const reviewAt=acInstant(c.date,a.prefs.reviewTime);
 if(c.weekday===0&&now>=reviewAt&&now<reviewAt+30*60000&&!S.weeklyReviews.some(r=>r.date===c.date))acEmit('review_due',['Mental discipline'],`${c.date}:weekly-due`,{now,title:'Sunday review reminder'});
 const seasonDays=Math.floor((dayDate(c.date)-dayDate(S.seasonStart))/86400000);
 if(seasonDays>=89&&now>=reviewAt&&now<reviewAt+30*60000)acEmit('review_due',['Mental discipline'],`${S.season}:quarterly-due`,{now,title:'Season review due'});
 acDrain(now);save();
}
function acEvent(event,ct,key,extra={}){return acEmit(event,ct,key,{...extra,now:Date.now()});}
function acCompletion(t){acEvent('completed',acTaskCats(t),`${S.day}:${t.id}:completed`,{taskId:t.id});if(t.major&&t.evidence){const event=t.type===9?'certification':t.type===10?'customer':t.type===11?'contract':'project';acEvent(event,acTaskCats(t),`achievement:${event}:${t.evidence}`,{major:true});}else if([2,8].includes(t.type)&&t.evidence)acEvent('project',acTaskCats(t),`project:${t.evidence}`,{major:true});}
function acInstallHooks(){
 // Replace legacy broad/random selection; event hooks below supply exact context.
 notify=()=>{};
 const oldComplete=complete;complete=id=>{let t=findTask(id),before=t?.progress;oldComplete(id);t=findTask(id);if(t&&t.progress!==before){S.accountability.lastAction=Date.now();if(t.progress===100)acCompletion(t);save();}};
 const oldPartial=partial;partial=id=>{const before=findTask(id)?.progress;oldPartial(id);const t=findTask(id);if(t&&t.progress!==before){S.accountability.lastAction=Date.now();if(t.progress===100)acCompletion(t);else acEvent('partial',acTaskCats(t),`${S.day}:${id}:progress:${t.progress}`,{taskId:id});save();}};
 const oldStart=startMatch;startMatch=()=>{let was=S.status;oldStart();if(was!=='active'&&S.status==='active'){S.accountability.lastAction=Date.now();const t=S.tasks.find(t=>!t.excused&&t.priority==='primary');if(t){S.accountability.currentTaskId=t.id;t.startedAt=Date.now();acEvent('started',acTaskCats(t),`${S.day}:match-start`,{taskId:t.id});}save();}};
 const oldFocus=focus;focus=id=>{const before=S.timer?.id;oldFocus(id);if(S.timer?.id===id){const t=findTask(id);t.startedAt=t.startedAt||Date.now();S.accountability.currentTaskId=id;S.accountability.lastAction=Date.now();if(before!==id)acEvent('started',acTaskCats(t),`${S.day}:${id}:started`,{taskId:id});save();}};
 const oldFinish=finish;finish=mode=>{const count=S.history.length,oldRank=rank(),previous=S.history.filter(h=>h.outcome!=='Excused').at(-1);oldFinish(mode);if(S.history.length===count)return;const h=S.history.at(-1),key=`match:${S.season}:${h.date}`;S.accountability.currentTaskId=null;S.accountability.queue=S.accountability.queue.filter(q=>!q.taskId);if(h.outcome==='Excused'){save();return;}
  const e=mode==='abandon'?'abandon':h.outcome==='Victory'?'victory':h.outcome==='Defeat'?'defeat':null;
  if(e)acEvent(e,[e==='victory'?'Rank promotions and victories':'Rank loss and abandonment'],key+':result');
  if(rank().name!==oldRank.name){const up=h.net>0;acEvent(up?'promotion':'demotion',[up?'Rank promotions and victories':'Rank loss and abandonment'],key+':rank');}
  if(h.outcome==='Victory'&&previous?.outcome==='Defeat')acEvent('comeback',['Rank promotions and victories'],key+':comeback');
  if(h.outcome==='Victory'&&streak()>=3)acEvent('streak',['Rank promotions and victories'],key+':streak');save();};
 const oldFinance=saveFinance;saveFinance=e=>{const before=wealth(),n=S.financialHistory.length;oldFinance(e);if(S.financialHistory.length===n)return;const w=wealth(),f=S.finance,h=S.financialHistory.at(-1),verified=f.basis!=='Estimate';if(verified&&before&&level(w.net)>level(before.net))acEvent('financial',[cats[5],cats[0]],`financial:${level(w.net)}:${h.date}`,{major:true});if(verified&&before){const prior=S.financialHistory.at(-2);for(const amount of [100,1000,5000,10000,25000,50000,100000,1000000])if(num(prior?.revenue)<amount&&num(f.revenue)>=amount)acEvent('revenue',[cats[0]],`revenue:${amount}`,{major:true,title:`Recorded revenue milestone: ${money(amount)}`});}};
 const oldCustomer=addCustomer;addCustomer=e=>{const n=S.customers.length;oldCustomer(e);if(S.customers.length>n){const c=S.customers.at(-1),event=c.stage==='Paying customer'?'customer':c.stage==='Recurring contract'?'contract':null;if(event)acEvent(event,[cats[0]],`customer-record:${c.id}:${event}`,{major:true});}};
 const oldWeekly=weeklyReview;weeklyReview=e=>{const n=S.weeklyReviews.length;oldWeekly(e);if(S.weeklyReviews.length>n)acEvent('weekly',['Mental discipline','Rank promotions and victories'],`weekly:${S.weeklyReviews.at(-1).date}`);};
 const oldSeason=closeSeason;closeSeason=()=>{const n=S.seasonHistory.length;oldSeason();if(S.seasonHistory.length>n)acEvent('quarterly',['Mental discipline','Rank promotions and victories'],`quarterly:${S.seasonHistory.at(-1).season}`);};
 const oldAdd=addTask;addTask=e=>{const n=S.tasks.length,f=new FormData(e.target);oldAdd(e);if(S.tasks.length>n){const t=S.tasks.at(-1);t.activityCategories=acSplit(f.get('activityCategories'));t.scheduledStart=String(f.get('scheduledStart')||'');save();render();}};
 const oldRender=render;render=()=>{oldRender();if(page==='settings')$('#main').insertAdjacentHTML('afterbegin',acSettings());if(page==='missions'){
  const form=$('form[onsubmit="addTask(event)"]');if(form)form.insertAdjacentHTML('beforeend',`<label>Notification categories (optional, comma separated)<input name="activityCategories" placeholder="e.g. Boxing or French"></label><label>Scheduled start (optional, ${esc(S.accountability.prefs.timezone)})<input name="scheduledStart" type="time"></label>`);
  $('#main').insertAdjacentHTML('afterbegin',`<div class="panel"><div class="row"><div><strong>Current activity</strong><p class="muted">Choose what you are actually doing. Check-ins follow this mission, rather than the clock.</p></div><button onclick="acToggleProtected()">${S.dayProtected?'Resume accountability':'Protect rest / family / recovery'}</button></div><label>Committed mission<select onchange="acSetCurrent(this.value)"><option value="">No committed activity</option>${S.tasks.filter(t=>!t.excused&&t.progress<100).map(t=>`<option value="${esc(t.id)}" ${S.accountability.currentTaskId===t.id?'selected':''}>${esc(t.name)}</option>`).join('')}</select></label><button style="margin-top:10px" onclick="acScheduleTask()">Edit selected mission schedule / category</button><p class="muted">${S.dayProtected?'Protected time is on. All notifications are paused until you resume.':'Unscheduled tasks never generate clock-based missed-start or overdue alerts. Fitness focus sessions receive no random interruptions.'}</p></div>`);
 }};
 const oldImport=importData;importData=e=>{const file=e.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const v=JSON.parse(reader.result);if(v.format==='project100m-characters'){acImportDatabase(v);return;}if(v.version!==1||!['tasks','characters','history','weights','targets'].every(k=>Array.isArray(v[k])))throw Error('Invalid backup');if(!confirm('Replace this browser’s entire progress with the selected private backup? Export your current backup first.'))return;localStorage.setItem('project100m.before-import',JSON.stringify(S));S={...fresh(),...v};S.tasks.forEach(t=>{t.id=acSafeId(t.id);});selectedChar=0;acMigrate();save();render();}catch(err){alert('Import failed: '+err.message);}};reader.readAsText(file);};
 resetData=()=>{if(!confirm('Reset this browser’s missions, finances, messages and history? Export a backup first.'))return;localStorage.setItem('project100m.before-reset',JSON.stringify(S));S=fresh();selectedChar=0;acMigrate();save();render();};
}
function acSetCurrent(id){S.accountability.currentTaskId=id;S.accountability.lastAction=Date.now();const t=findTask(id);if(t&&S.status==='active'){t.startedAt=t.startedAt||Date.now();acEvent('started',acTaskCats(t),`${S.day}:${t.id}:started`,{taskId:t.id});}save();}
function acToggleProtected(){S.dayProtected=!S.dayProtected;if(S.dayProtected){S.accountability.queue=[];hideNotice();}save();render();}
function acScheduleTask(){const t=findTask(S.accountability.currentTaskId);if(!t)return alert('Select a mission first.');const start=prompt('Scheduled start in '+S.accountability.prefs.timezone+' (HH:MM), or blank for flexible',t.scheduledStart||'');if(start===null)return;const end=prompt('Deadline (HH:MM), or blank for no deadline',t.deadline||'');if(end===null)return;if((start&&!Number.isFinite(acMinutes(start)))||(end&&!Number.isFinite(acMinutes(end)))||(start&&end&&acMinutes(end)<=acMinutes(start)))return alert('Use valid HH:MM times, with deadline after start.');const categories=prompt('Notification categories, comma separated',acTaskCats(t).join(', '));if(categories===null)return;t.scheduledStart=start;t.deadline=end;t.activityCategories=acSplit(categories);save();render();}
function acMarkAnnual(e){e.preventDefault();const f=new FormData(e.target),year=+f.get('year'),evidence=String(f.get('evidence')||'').trim();if(!evidence||!Number.isInteger(year))return;S.accountability.annual.push({year,evidence,date:acClock().date});save();acEvent('annual',['Rank promotions and victories'],`annual:${year}:${evidence}`,{major:true});render();}
function acPause(){const p=S.accountability.prefs;p.paused=!p.paused;if(p.paused)hideNotice();save();render();}
function acHistory(cid){return S.accountability.history.filter(h=>!cid||h.characterId===cid).slice().reverse().map(h=>`<article class="ac-history"><div class="row"><strong>${esc(h.name)}</strong><time>${esc(new Date(h.timestamp).toLocaleString('en-US',{timeZone:S.accountability.prefs.timezone}))}</time></div><p>${esc(h.text)}</p><small>Simulated · ${esc(AC_EVENTS[h.event]?.[0]||h.event)}${h.test?' · Test':''}</small></article>`).join('')||'<p class="muted">No notifications recorded.</p>';}
function acDownload(value,name){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function acExportCharacters(){const a=S.accountability;acDownload({format:'project100m-characters',schemaVersion:2,characters:S.characters,submittedMessages:a.submitted,messages:a.messages,preferences:a.prefs,notificationHistory:a.history},'project100m-private-characters.json');}
function acImportDatabase(db){
 if(db.format!=='project100m-characters'||!Array.isArray(db.characters)||!Array.isArray(db.submittedMessages)||!Array.isArray(db.messages))throw Error('Expected a private character database.');
 const names=new Set();for(const c of db.characters){if(!c.id||!String(c.name||'').trim()||names.has(c.id))throw Error('Missing or duplicate character ID');names.add(c.id);}
 for(const row of [...db.submittedMessages,...db.messages])if(!names.has(row.characterId))throw Error('Message refers to an unknown character. Nothing was imported.');
 if(db.preferences)acValidatePrefs({...S.accountability.prefs,...db.preferences});
 const incoming=structuredClone(db),a=S.accountability,idMap=new Map(),normalize=s=>String(s).trim().toLowerCase();
 // Retain a reversible local snapshot. Nothing is uploaded or fetched from private/.
 localStorage.setItem('project100m.before-character-import',JSON.stringify(S));
 for(const row of incoming.characters){const aliases=acList([row.name,...(row.aliases||[])]).map(normalize);let matches=S.characters.filter(c=>aliases.includes(normalize(c.name))||c.id===row.id);let c=matches[0];if(!c){c={id:acSafeId(row.id),name:String(row.name),categories:[],photo:'',messages:[]};S.characters.push(c);}idMap.set(row.id,c.id);
  for(const other of matches.slice(1)){if(!c.photo&&other.photo)c.photo=other.photo;a.messages.forEach(m=>{if(m.characterId===other.id)m.characterId=c.id;});a.submitted.forEach(m=>{if(m.characterId===other.id)m.characterId=c.id;});a.history.forEach(h=>{if(h.characterId===other.id)h.characterId=c.id;});other.active=false;other.mergedInto=c.id;c.legacyProfiles=[...(c.legacyProfiles||[]),structuredClone(other)];}
  c.name=String(row.name);c.categories=acList(row.categories);c.active=row.active!==false;c.aliases=acList(row.aliases);c.blockedCategories=acList(row.blockedCategories);c.enforcedBlockedCategories=acList(row.blockedCategories);
  c.categories=c.categories.filter(x=>!c.blockedCategories.includes(x));if(row.photo&&!c.photo&&/^data:image\/(png|jpeg|webp);base64,/.test(row.photo))c.photo=row.photo;
 }
 // The supplied activation policy can retire excluded or neutral seed profiles without deletion.
 if(incoming.activationPolicy?.onlyListed){const keep=new Set([...idMap.values()]);S.characters.forEach(c=>{if(!keep.has(c.id))c.active=false;});}
 if(Array.isArray(incoming.activationPolicy?.excludedNames))a.excludedNames=incoming.activationPolicy.excludedNames.map(normalize);
 S.characters.forEach(c=>{if((a.excludedNames||[]).includes(normalize(c.name)))c.active=false;});
 let added=0;const msgMap=new Map();
 for(const row of incoming.submittedMessages){const cid=idMap.get(row.characterId);if(!cid)throw Error('Submitted message has unknown character');let existing=a.submitted.find(m=>m.id===row.id)||a.submitted.find(m=>m.characterId===cid&&m.originalText===String(row.originalText??row.text)&&JSON.stringify(m.categories)===JSON.stringify(acList(row.categories)));const id=existing?.id||acSafeId(row.id);msgMap.set(row.id,id);if(!existing){a.submitted.push({...row,id,characterId:cid,originalText:String(row.originalText??row.text??'')});added++;}}
 for(const row of incoming.messages){const cid=idMap.get(row.characterId);if(!cid)throw Error('Active message has unknown character');const sourceId=msgMap.get(row.sourceId)||row.sourceId,normalized=acNormalizeMessage({...row,sourceId},cid);const existing=a.messages.find(m=>m.id===row.id)||(sourceId&&a.messages.find(m=>m.characterId===cid&&m.sourceId===sourceId));if(!existing){a.messages.push(normalized);} // Never overwrite local edits on repeat import.
 }
 if(incoming.preferences&&confirm('Also apply notification windows and budgets from this private file? Existing progress is unchanged.'))a.prefs={...a.prefs,...incoming.preferences,limits:{...a.prefs.limits,...incoming.preferences.limits}};
 if(Array.isArray(incoming.notificationHistory)){for(const h of incoming.notificationHistory)if(!a.history.some(x=>x.id===h.id))a.history.push({...h,characterId:idMap.get(h.characterId)||h.characterId});}
 a.plans={};selectedChar=Math.max(0,S.characters.findIndex(c=>c.active));save();render();alert(`Private import merged. ${incoming.characters.filter(c=>c.active!==false).length} configured active profiles; ${incoming.submittedMessages.length} submitted records in file (${added} newly added). Ranked progress, missions and finances were preserved.`);
}

function acMessageFields(m={},prefix=''){
 return `<label class="wide">${m.id?'Message text (edits create a new revision; the submitted original stays archived)':'Message text'}<textarea name="text" required>${esc(m.originalText||'')}</textarea></label><label class="wide">Shared categories (comma separated)<input name="categories" value="${esc((m.categories||S.characters[selectedChar]?.categories||[]).join(', '))}" required></label><label class="wide">Trigger events (choose one or more)<select name="events" multiple size="6" required>${Object.entries(AC_EVENTS).map(([key,[name,kind]])=>`<option value="${key}" ${(m.events||[]).includes(key)?'selected':''}>${esc(name)} · ${kind}</option>`).join('')}</select></label><label>Tone<select name="tone">${['neutral','success','challenge'].map(t=>`<option ${m.tone===t?'selected':''}>${t}</option>`).join('')}</select></label><label>Selection weight (0.1–10)<input name="weight" type="number" min="0.1" max="10" step="0.1" value="${num(m.weight)||1}" required></label><label class="wide"><input class="check" name="enabled" type="checkbox" ${m.enabled?'checked':''}> Enable after review: direct and constructive; no threats, ethnic insults, degrading attacks or pretend personal updates.</label>`;
}
characters=function(){
 const a=S.accountability,c=S.characters[selectedChar]||S.characters[0],active=S.characters.filter(c=>c.active).length;
 const cards=S.characters.map((p,i)=>({p,i})).sort((a,b)=>Number(b.p.active)-Number(a.p.active)).map(({p,i})=>{const msgs=a.messages.filter(m=>m.characterId===p.id&&m.enabled),history=a.history.filter(h=>h.characterId===p.id),last=history.at(-1);return `<article class="panel ac-card ${p.active?'':'ac-inactive'}"><div class="row">${avatar(p)}<strong>${esc(p.name)}</strong><span class="pill">${p.active?'Active':'Archived / inactive'}</span></div><p class="muted">${esc(p.categories.join(' · '))}</p><p>${msgs.length} enabled messages · ${history.length} notifications</p><small>Most recent: ${last?esc(new Date(last.timestamp).toLocaleString('en-US',{timeZone:a.prefs.timezone})):'None'}</small><div class="actions"><button onclick="acEditCharacter(${i})">Edit character / messages</button><button onclick="acTest('${p.id}')" ${p.active?'':'disabled'}>Test notification</button></div></article>`;}).join('');
 return `<div class="panel hero"><div class="row"><div><div class="eyebrow">Private accountability · upgrade 2</div><h2>Characters</h2><p>${active} active profiles · ${a.submitted.length} preserved submitted records · ${a.messages.filter(m=>m.enabled).length} enabled message records</p></div><button onclick="acPause()">${a.prefs.paused?'Resume notifications':'Pause notifications'}</button></div><p class="muted">Simulated messages only. These people are not communicating live. Profiles, photos, originals and history stay in this browser.</p><div class="actions"><button class="primary" onclick="$('#ac-private-file').click()">Import private character JSON</button><button onclick="acExportCharacters()">Export private character database</button><button onclick="acAddCharacter()">Add character</button></div><input hidden id="ac-private-file" type="file" accept="application/json" onchange="acReadPrivate(event)"><p class="muted">Import merges profiles and libraries; it never replaces your ranked progress, missions or finances. Load your private/character_messages.json file here on each device.</p></div><div class="grid two">${cards}</div>${c?`<section id="ac-editor" class="panel"><div class="row">${avatar(c)}<h2>${esc(c.name)}</h2></div><form class="formgrid" onsubmit="acSaveCharacter(event)"><label>Display name<input name="name" value="${esc(c.name)}" required></label><label><input class="check" name="active" type="checkbox" ${c.active?'checked':''} ${c.mergedInto?'disabled':''}> Active profile</label><label class="wide">Assigned categories (comma separated)<textarea name="categories">${esc(c.categories.join(', '))}</textarea></label><label class="wide">Blocked categories (override assignments)<input name="blocked" value="${esc((c.blockedCategories||[]).join(', '))}"></label><button class="primary">Save character</button></form><label style="margin-top:16px">Upload / change private photograph<input type="file" accept="image/png,image/jpeg,image/webp" onchange="photo(event)"></label><button onclick="clearPhoto()">Remove photograph</button><p class="muted">Small copies are saved locally. Keep backups private; browser storage is not an encrypted vault.</p><h3>Add message</h3><form class="formgrid" onsubmit="acSaveMessage(event)">${acMessageFields()}<button class="primary">Save original and message record</button></form><h3 style="margin-top:20px">Active library / revisions</h3>${a.messages.filter(m=>m.characterId===c.id).map(m=>`<details class="ac-message"><summary>${m.enabled?'Enabled':'Disabled'} · ${esc(m.originalText)} · ${m.displayCount} displays</summary><small>Message ID: ${esc(m.id)} · Last shown: ${m.lastDisplayed?esc(new Date(m.lastDisplayed).toLocaleString()):'Never'}</small><form class="formgrid" onsubmit="acSaveMessage(event,'${m.id}')">${acMessageFields(m)}<button>Save revision / settings</button><button type="button" onclick="acDisableMessage('${m.id}')">Disable and archive</button></form></details>`).join('')||'<p class="muted">No active-library records. Import a private library or add a message.</p>'}<details class="ac-message"><summary>Preserved submitted originals (${a.submitted.filter(m=>m.characterId===c.id).length})</summary>${a.submitted.filter(m=>m.characterId===c.id).map(m=>`<article class="ac-history"><p>${esc(m.originalText)}</p><small>${esc((m.categories||[]).join(' · '))} · ${esc(m.archiveReason||'Original retained unchanged')}</small><button onclick="acReviewOriginal('${m.id}')">Review for active library</button></article>`).join('')}</details><details><summary>Character notification history</summary>${acHistory(c.id)}</details></section>`:''}<section class="panel"><h3>All notification history</h3><details><summary>Show history (${a.history.length})</summary>${acHistory()}</details></section>`;
};
function acReadPrivate(e){const file=e.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{const before=structuredClone(S);try{acImportDatabase(JSON.parse(reader.result));}catch(err){S=before;save();alert('Import failed; your existing data is unchanged. '+err.message);}};reader.readAsText(file);}
function acEditCharacter(i){selectedChar=i;render();$('#ac-editor')?.scrollIntoView({behavior:'smooth'});}
function acAddCharacter(){const name=prompt('Display name for a new private simulated character');if(!name?.trim())return;S.characters.push({id:acId(),name:name.trim(),active:true,photo:'',categories:[],messages:[]});selectedChar=S.characters.length-1;save();render();$('#ac-editor')?.scrollIntoView();}
function acSaveCharacter(e){e.preventDefault();const f=new FormData(e.target),c=S.characters[selectedChar];c.name=String(f.get('name')).trim();c.blockedCategories=acList([...acSplit(f.get('blocked')),...(c.enforcedBlockedCategories||[])]);c.categories=acSplit(f.get('categories')).filter(x=>!c.blockedCategories.includes(x));c.active=!c.mergedInto&&!(S.accountability.excludedNames||[]).includes(c.name.toLowerCase())&&f.has('active');save();render();}
function acSaveMessage(e,id=null){e.preventDefault();const f=new FormData(e.target),c=S.characters[selectedChar],a=S.accountability,text=String(f.get('text')||'').trim(),events=f.getAll('events'),tone=f.get('tone'),enabled=f.has('enabled'),categories=acSplit(f.get('categories')),problem=acContentProblem(text);
 if(!text||!events.length||!categories.length)return alert('Enter text, categories and eligible events.');
 if(enabled&&(problem||events.some(event=>AC_EVENTS[event]?.[1]!==tone)))return alert(problem||'Every selected event must match the message tone. Use separate message revisions for success and challenge contexts.');
 let existing=id?a.messages.find(m=>m.id===id):null;
 if(existing&&existing.originalText===text){Object.assign(existing,{events,tone,categories,enabled,weight:clamp(num(f.get('weight')),0.1,10)});}else{
  const source={id:acId(),characterId:c.id,originalText:text,categories,submittedAt:Date.now(),archiveReason:problem||'Original retained unchanged'};a.submitted.push(source);
  if(existing)existing.enabled=false;a.messages.push(acNormalizeMessage({id:acId(),sourceId:source.id,originalText:text,categories,events,tone,enabled,weight:num(f.get('weight')),supersedes:id},c.id));
 }save();render();}
function acDisableMessage(id){const m=S.accountability.messages.find(x=>x.id===id);if(m)m.enabled=false;save();render();}
function acReviewOriginal(id){const a=S.accountability,m=a.submitted.find(x=>x.id===id);if(!m)return;const problem=acContentProblem(m.originalText);if(problem)return alert(problem+' The original remains preserved. Add a separate constructive message to use instead.');if(a.messages.some(x=>x.sourceId===id))return alert('This original already has a library record. Edit its triggers and tone in the library.');a.messages.push(acNormalizeMessage({...m,id:acId(),sourceId:id,events:['checkin'],tone:'neutral',enabled:false},m.characterId));save();render();}
function acTest(cid){const c=S.characters.find(x=>x.id===cid);if(!c?.active)return;const category=c.categories[0];if(!category)return alert('Assign a category first.');if(!acAllowed())return alert('Notification pause, protected time or the allowed window is active. Resume or adjust Settings to test.');acEvent('checkin',[category],`test:${acId()}`,{test:true,characterId:cid,title:'Test notification'});}
function acSettings(){const a=S.accountability,p=a.prefs;return `<section class="panel hero"><div class="eyebrow">Accountability engine · browser local</div><h2>Notification control</h2><p>${p.paused?'Paused':'Enabled'} · ${acUsed(Date.now())} / ${p.budget} routine notifications today · ${esc(p.timezone)}</p><div class="actions"><button class="primary" onclick="acPause()">${p.paused?'Resume':'Pause all notifications'}</button><button onclick="go('characters')">Manage private characters</button></div><p class="muted">Works while this app is open and visible. On return, the persistent schedule is checked and stale reminders are skipped. Closing or suspending the app stops delivery. No closed-app Web Push, push subscription, account or automatic cross-device sync is configured. No notification permission is requested.</p><p class="muted">iPhone: Safari → Share → Add to Home Screen. The app can open as a standalone PWA; background push still needs a server-side scheduler and has not been tested on an iPhone.</p><form class="formgrid" onsubmit="acSavePrefs(event)"><label>Timezone (daylight saving automatic)<input name="timezone" value="${esc(p.timezone)}" required></label><label>Maximum routine notifications / day<input name="budget" type="number" min="0" max="50" value="${p.budget}" required></label>${Object.entries(p.limits).map(([k,v])=>`<label>${esc({morning:'Morning briefings',random:'Random check-ins / warnings',task:'Task-related notifications',social:'Social check-ins',result:'Ranked results'}[k])}<input name="limit_${k}" type="number" min="0" max="50" value="${v}" required></label>`).join('')}<label>Minimum minutes between random check-ins<input name="randomMinutes" type="number" min="10" max="240" value="${p.randomMinutes}" required></label><label>Committed-work check after minutes<input name="inactivityMinutes" type="number" min="15" max="240" value="${p.inactivityMinutes}" required></label><label>Mission lead time (minutes)<input name="leadMinutes" type="number" min="1" max="60" value="${p.leadMinutes}" required></label><label>Not-started grace (minutes)<input name="lateMinutes" type="number" min="1" max="120" value="${p.lateMinutes}" required></label>${['weekdays','weekends'].map(k=>`<label>${k} start<input name="${k}_start" type="time" value="${esc(p[k][0])}" required></label><label>${k} quiet time begins<input name="${k}_end" type="time" value="${esc(p[k][1])}" required></label>`).join('')}<label>Review reminder time<input name="reviewTime" type="time" value="${esc(p.reviewTime)}" required></label><label><input class="check" name="weekendRoutine" type="checkbox" ${p.weekendRoutine?'checked':''}> Optional routine check-ins on flexible weekends</label><label class="wide">Protected periods (one per line: HH:MM, HH:MM, label)<textarea name="protected">${esc(p.protected.map(x=>x.join(', ')).join('\n'))}</textarea></label><label class="wide">Routine windows (one per line: category | HH:MM | HH:MM | morning/random/social)<textarea name="windows" style="min-height:250px">${esc(p.windows.map(w=>[w.category,w.start,w.end,w.kind].join(' | ')).join('\n'))}</textarea></label><button class="primary wide">Save notification preferences</button></form><small>Meal breaks, sleep and recovery suppress all delivery, including queued real events. Major achievements can exceed the routine budget, but still respect pause and protected time. Random check-ins never alter RP.</small></section><section class="panel"><h3>Record annual campaign completion</h3><p class="muted">Only records an accomplishment you explicitly confirm; the clock never marks a campaign complete.</p><form class="formgrid" onsubmit="acMarkAnnual(event)"><label>Campaign year<input name="year" type="number" min="2027" max="2036" value="${Math.max(2027,Math.min(2036,new Date().getFullYear()))}" required></label><label>Completion evidence / review<input name="evidence" required></label><button>Record completed campaign</button></form></section>`;}
function acSavePrefs(e){e.preventDefault();const f=new FormData(e.target),p=structuredClone(S.accountability.prefs);try{
 p.timezone=String(f.get('timezone'));new Intl.DateTimeFormat('en-US',{timeZone:p.timezone}).format();
 for(const k of ['budget','randomMinutes','inactivityMinutes','leadMinutes','lateMinutes'])p[k]=Number(f.get(k));for(const k of Object.keys(p.limits))p.limits[k]=Number(f.get('limit_'+k));
 for(const k of ['weekdays','weekends']){p[k]=[String(f.get(k+'_start')),String(f.get(k+'_end'))];if(!(acMinutes(p[k][0])<acMinutes(p[k][1])))throw Error('Allowed windows must end after they start.');}
 p.weekendRoutine=f.has('weekendRoutine');p.reviewTime=String(f.get('reviewTime'));p.protected=String(f.get('protected')).split('\n').filter(x=>x.trim()).map(x=>x.split(',').map(y=>y.trim()));
 if(p.protected.some(x=>x.length<2||!Number.isFinite(acMinutes(x[0]))||!Number.isFinite(acMinutes(x[1]))))throw Error('Check protected period times.');
 p.windows=String(f.get('windows')).split('\n').filter(x=>x.trim()).map(x=>{const [category,start,end,kind]=x.split('|').map(y=>y.trim());if(!category||!(acMinutes(start)<acMinutes(end))||!['morning','random','social'].includes(kind))throw Error('Check routine window format.');return {category,start,end,kind};});
 S.accountability.prefs=p;S.accountability.plans={};save();render();}catch(err){alert(err.message);}}

acMigrate();acInstallHooks();
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')acScheduler();});
window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue){try{const next=JSON.parse(e.newValue);if(next.version===1){S=next;acMigrate();render();}}catch{}}});
setInterval(()=>acScheduler(),20000);
setTimeout(()=>acScheduler(),1000);
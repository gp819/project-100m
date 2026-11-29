'use strict';
// Project definitions contain no character names, photos, private messages or financial defaults.
const ROBOT_ID='secure-esp32-2026';
const robotDefinition=[
 ['2026-11-30','Complete hardware assembly and wiring',60],
 ['2026-12-01','Complete motor control and movement programming',60],
 ['2026-12-02','Implement ultrasonic obstacle detection',60],
 ['2026-12-03','Implement Wi-Fi and authenticated MQTT communication',60],
 ['2026-12-04','Test functionality, troubleshoot and review security',60],
 ['2026-12-05','Record a working demonstration and complete GitHub documentation',60],
 ['2026-12-06','Conduct final project review',20]
];
const robotCriteria=['Robot movement works correctly','Obstacle detection works','Wireless communication works','Security controls are implemented and tested','A working demonstration is recorded','GitHub documentation is completed'];
function robotEnsure(){
 S.strategicProjects=S.strategicProjects||{};
 if(!S.strategicProjects[ROBOT_ID])S.strategicProjects[ROBOT_ID]={id:ROBOT_ID,title:'Finish and document the secure ESP32 robot',start:'2026-11-30',deadline:'2026-12-06',priority:'A-tier · Primary',status:'planned',repo:'',demo:'',verification:'',verifiedAt:null,reprioritized:false,focusLog:[],milestones:robotDefinition.map(([date,title,duration],i)=>({id:`robot-m${i+1}`,date,title,duration,time:'15:00',completed:false,evidence:'',completedAt:null})),criteria:robotCriteria.map(label=>({label,checked:false})),bonusClaimed:false};
 const p=robot();p.focusLog=p.focusLog||[];
 // Existing match history, rather than a browser flag alone, is authoritative for paid bonuses.
 if(S.history.some(h=>h.outcome!=='Excused'&&h.tasks?.some(t=>t.projectId===ROBOT_ID&&t.projectFinal&&t.progress===100&&!t.excused)))p.bonusClaimed=true;
 return p;
}
function robot(){return S.strategicProjects[ROBOT_ID];}
function robotVerified(){const p=robot();return !!p.verifiedAt&&p.milestones.every(m=>m.completed)&&p.criteria.every(c=>c.checked)&&!!p.verification&&!!p.repo&&!!p.demo;}
function robotHours(){return robot().focusLog.reduce((sum,x)=>sum+x.minutes,0)/60;}
function robotWeek(){const date=dayDate(today());date.setDate(date.getDate()-((date.getDay()+6)%7));const start=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');return {hours:robot().focusLog.filter(x=>x.date>=start&&x.date<=today()).reduce((sum,x)=>sum+x.minutes,0)/60,rp:S.history.filter(h=>h.date>=start&&h.date<=today()&&h.outcome!=='Excused').reduce((sum,h)=>sum+num(h.projectRobotRP),0)};}
function robotEarned(){return S.history.filter(h=>h.outcome!=='Excused').reduce((sum,h)=>sum+num(h.projectRobotRP),0);}
function robotDue(){const p=robot();return p.milestones.filter(m=>!m.completed&&m.date<=S.day).sort((a,b)=>a.date.localeCompare(b.date));}
function robotNext(){return robot().milestones.filter(m=>!m.completed).sort((a,b)=>a.date.localeCompare(b.date))[0];}
function robotStatus(){const p=robot();if(robotVerified())return 'Completed and verified by you';if(p.reprioritized)return 'Explicitly reprioritized';if(p.milestones.some(m=>!m.completed&&m.date<today()))return 'Behind schedule';return today()<p.start?'Planned':p.milestones.some(m=>m.completed)||robotHours()>0?'In progress':'Ready to start';}
function robotSession(){return S.tasks.find(t=>t.projectId===ROBOT_ID&&!t.projectFinal&&t.projectDate===S.day);}
function robotSessionClaimed(date){return S.history.some(h=>h.outcome!=='Excused'&&h.tasks?.some(t=>t.projectId===ROBOT_ID&&!t.projectFinal&&t.projectDate===date&&t.progress===100));}
function robotInject(){
 const p=robotEnsure();if(S.status!=='planning')return false;let changed=false;
 if(!robotVerified()&&!p.reprioritized&&S.day>=p.start&&!robotSessionClaimed(S.day)){
  const due=robotDue(),next=due[0]||robotNext();if(next&&!robotSession()){
   const m=next,t=task('ESP32 secure robot · '+m.title,1,m.duration/60,'primary',2);
   Object.assign(t,{id:`robot-session-${S.day}`,projectId:ROBOT_ID,projectDate:S.day,projectMilestoneId:m.id,activityCategories:[cats[2]],secondaryCategories:[cats[1]],source:`${ROBOT_ID}:development:${S.day}`,scheduledStart:m.time,deadline:robotEndTime(m.time,m.duration),rp:0,plannedMinutes:m.duration});
   S.tasks.unshift(t);changed=true;
  }
 }
 if(robotVerified()&&!p.bonusClaimed&&!S.tasks.some(t=>t.projectId===ROBOT_ID&&t.projectFinal)){
  const t=task('Verified secure ESP32 robot · final milestone',2,1,'secondary',2);
  Object.assign(t,{id:'robot-final-milestone',projectId:ROBOT_ID,projectFinal:true,major:true,rp:30,progress:100,evidence:`${ROBOT_ID}:verified-final`,source:`${ROBOT_ID}:verified-final`,activityCategories:[cats[2]],secondaryCategories:[cats[1]]});S.tasks.push(t);changed=true;
 }
 if(changed)save();return changed;
}
function robotEndTime(start,minutes){const total=Math.min(23*60+59,acMinutes(start)+minutes);return String(Math.floor(total/60)).padStart(2,'0')+':'+String(total%60).padStart(2,'0');}
function robotApplyScores(){
 for(const t of S.tasks.filter(t=>t.projectId===ROBOT_ID)){
  if(t.projectFinal){t.rp=robotVerified()&&!robot().bonusClaimed?30:0;t.major=true;t.progress=t.rp?100:0;continue;}
  // A completed hour is a reward unit. Time is never counted in both technical categories.
  t.rp=robotSessionClaimed(t.projectDate)?0:15*Math.floor(num(t.minutes)/60);t.major=false;
  t.source=`${ROBOT_ID}:development:${t.projectDate}`;
  t.progress=Math.min(100,Math.floor(num(t.minutes)/num(t.plannedMinutes||60)*100));
 }
}
function robotLog(minutes,taskId,source='manual'){
 const t=findTask(taskId);if(!t||t.projectId!==ROBOT_ID||t.projectFinal||!Number.isFinite(minutes)||minutes<=0)return;
 robot().focusLog.push({id:uid(),date:S.day,minutes,taskId,source,timestamp:Date.now()});
 const before=t.progress;t.minutes=num(t.minutes)+minutes;robotApplyScores();save();if(before<100&&t.progress===100)acCompletion(t);render();
}
function robotLogForm(e){e.preventDefault();const t=robotSession(),f=new FormData(e.target),minutes=Number(f.get('minutes'));if(!t||S.status==='closed')return alert('Generate or queue this day’s robot mission first.');if(!Number.isInteger(minutes)||minutes<1||minutes>720)return alert('Enter 1–720 actual focused minutes.');robotLog(minutes,t.id);}
function robotMilestone(e,id){e.preventDefault();const p=robot(),m=p.milestones.find(x=>x.id===id),f=new FormData(e.target);if(!m)return;
 const checked=f.has('completed'),evidence=String(f.get('evidence')||'').trim();if(checked&&!evidence)return alert('Add a completion note or evidence reference. Marking prior work complete does not award study hours.');
 const was=m.completed;m.completed=checked;m.evidence=evidence;m.date=String(f.get('date'));m.time=String(f.get('time'));m.completedAt=checked?(m.completedAt||Date.now()):null;
 if(!checked)p.verifiedAt=null;
 const session=S.tasks.find(t=>t.projectId===ROBOT_ID&&t.projectMilestoneId===id&&!t.projectFinal);if(session&&S.status==='planning'){session.scheduledStart=m.time;session.deadline=robotEndTime(m.time,m.duration);}
 save();if(checked&&!was)acEvent('project',[cats[2]],`${ROBOT_ID}:${id}:complete`,{major:true,title:'Robot milestone completed'});render();
}
function robotVerify(e){e.preventDefault();const p=robot(),f=new FormData(e.target);p.repo=String(f.get('repo')||'').trim();p.demo=String(f.get('demo')||'').trim();p.verification=String(f.get('verification')||'').trim();p.criteria.forEach((c,i)=>c.checked=f.has('criterion'+i));
 if(!/^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/?$/.test(p.repo))return alert('Enter the GitHub repository URL without credentials or query parameters.');
 if(!p.milestones.every(m=>m.completed)||!p.criteria.every(c=>c.checked)||!p.demo||!p.verification){save();return alert('Complete all milestones, confirm every requirement, and provide demonstration and verification evidence first.');}
 p.verifiedAt=p.verifiedAt||Date.now();save();robotInject();acEvent('project',[cats[2]],`${ROBOT_ID}:verified-complete`,{major:true,title:'Secure robot project completed and verified by you'});render();
}
function robotReprioritize(){const p=robot();p.reprioritized=!p.reprioritized;save();render();}
function robotQueue(){if(S.status!=='planning')return alert('Robot sessions are added to the next draft. Finish the current ranked match first.');robotInject();render();}
function robotCard(){const p=robot(),done=p.milestones.filter(m=>m.completed).length,next=robotNext(),days=Math.max(0,Math.ceil((acInstant(p.deadline,'23:59')-Date.now())/86400000));
 return `<section class="panel hero" id="robot-project"><div class="row"><div><div class="eyebrow">This week · Primary strategic objective · A-tier</div><h2>Finish and document the secure ESP32 robot</h2></div><span class="pill">${esc(robotStatus())}</span></div>${bar(done/p.milestones.length*100)}<div class="grid">${metric('Milestones',done+' / '+p.milestones.length,Math.round(done/p.milestones.length*100)+'% complete')}${metric('Deadline',p.deadline,days+' days remaining · '+esc(S.accountability.prefs.timezone))}${metric('Focused development',robotHours().toFixed(2)+'h',robotEarned()+' RP credited in archived matches')}</div><p><strong>Next action:</strong> ${next?esc(next.title):'Verify the complete robot and attach the final evidence.'}</p><p class="muted">Programming, AI and automation · Supporting: Networking and cybersecurity. One activity earns RP once. Scheduled sessions: 60 minutes daily, with a 20-minute final review. +15 RP per full focused hour; one verified +30 RP final bonus.</p><div class="actions"><button onclick="robotQueue()">Queue due robot mission</button><button onclick="robotReprioritize()">${p.reprioritized?'Restore as primary':'Reprioritize this project'}</button>${p.repo?`<a href="${esc(p.repo)}" target="_blank" rel="noopener noreferrer">GitHub repository</a>`:''}</div><p class="muted">${p.bonusClaimed?'Final +30 RP bonus already credited.':robotVerified()?'Final +30 RP bonus is queued for the next eligible ranked match.':'No final bonus has been awarded.'} Previously completed work can be marked below without inventing development hours.</p><details><summary>Project plan, existing work and completion evidence</summary><p>Foundation campaign: practical engineering, cybersecurity, troubleshooting and product development. While this project is primary, new generated technical work is focused here.</p><h3>Hardware</h3><p>ESP32 DEVKIT V1 · HC-SR04 · TB6612FNG · two-wheel-drive chassis with encoders · Windows 11 MQTT broker · Wi-Fi.</p><h3>Security objectives</h3><p>MQTT authentication; TLS where supported; network segmentation; firmware hardening; unauthorized command rejection; security tests and documentation. Record any unsupported control and the protection used instead.</p>${p.milestones.map(m=>`<form class="formgrid panel" onsubmit="robotMilestone(event,'${m.id}')"><strong class="wide">${esc(m.title)} · ${m.duration} min</strong><label><input class="check" type="checkbox" name="completed" ${m.completed?'checked':''}> Already completed / complete</label><label>Reschedule date<input name="date" type="date" value="${esc(m.date)}" required></label><label>Development start (${esc(S.accountability.prefs.timezone)})<input name="time" type="time" value="${esc(m.time)}" required></label><label>Completion note / evidence<input name="evidence" value="${esc(m.evidence)}"></label><button>Save milestone</button></form>`).join('')}<h3>Record focused work</h3><p class="muted">Use the mission’s Focus timer, or record actual minutes here. Session completion is separate from milestone completion.</p><form class="formgrid" onsubmit="robotLogForm(event)"><label>Actual focused minutes<input name="minutes" type="number" min="1" max="720" value="60" required></label><button>Record on current robot mission</button></form><h3>Final verification</h3><form class="stack" onsubmit="robotVerify(event)">${p.criteria.map((c,i)=>`<label><input name="criterion${i}" class="check" type="checkbox" ${c.checked?'checked':''}> ${esc(c.label)}</label>`).join('')}<label>GitHub repository URL<input name="repo" type="url" value="${esc(p.repo)}" placeholder="https://github.com/owner/repository" required></label><label>Working demonstration link or file reference<input name="demo" value="${esc(p.demo)}" required></label><label>Verification evidence: tests run, security results and any TLS limitations<textarea name="verification" required>${esc(p.verification)}</textarea></label><button class="primary">Confirm tested completion / queue one-time +30 RP</button></form><p class="muted">This confirmation records your verification and evidence; the app cannot independently test physical hardware. Final reward is credited when the eligible ranked match is archived.</p></details></section>`;
}
function robotInstall(){
 const oldMigrate=acMigrate;acMigrate=()=>{oldMigrate();robotEnsure();save();};robotEnsure();
 const oldGenerate=generate;generate=()=>{const p=robot(),before=S.tasks;oldGenerate();if(S.tasks===before)return;if(!robotVerified()&&!p.reprioritized&&S.day>=p.start){S.tasks=S.tasks.filter(t=>!['Hands-on portfolio project','Programming and automation practice'].includes(t.name));robotInject();save();render();}};
 const oldResult=result;result=()=>{robotApplyScores();return oldResult();};
 const oldComplete=complete;complete=id=>{const t=findTask(id);if(t?.projectId===ROBOT_ID){if(t.projectFinal)return alert('The verified final bonus is queued automatically and can only be credited once.');if(num(t.minutes)<num(t.plannedMinutes))return alert('Record actual focused minutes with the timer or project card. Mark milestone completion separately on the project card.');}oldComplete(id);};
 const oldPartial=partial;partial=id=>{if(findTask(id)?.projectId===ROBOT_ID)return alert('Record actual focused minutes on the robot card or with the Focus timer.');oldPartial(id);};
 const oldStop=stopTimer;stopTimer=()=>{const t=findTask(S.timer?.id);if(t?.projectId===ROBOT_ID){const minutes=Math.round(elapsed()/60);S.timer=null;robotLog(minutes,t.id,'timer');return;}oldStop();};
 const oldFinish=finish;finish=mode=>{robotApplyScores();const before=S.history.length,allResult=result();
  const tasks=S.tasks;S.tasks=tasks.filter(t=>t.projectId!==ROBOT_ID);let without;try{without=result();}finally{S.tasks=tasks;}
  oldFinish(mode);if(S.history.length===before)return;const h=S.history.at(-1);h.projectRobotRP=h.outcome==='Excused'?0:Math.max(0,allResult.ordinary-without.ordinary)+Math.max(0,allResult.major-without.major);
  // Exclude the ordinary all-essential bonus from project-attributable RP.
  const hoursRP=h.tasks.filter(t=>t.projectId===ROBOT_ID&&!t.projectFinal&&!t.excused&&t.progress===100).reduce((n,t)=>n+t.rp,0);
  h.projectRobotRP=Math.min(hoursRP,Math.max(0,allResult.ordinary-without.ordinary))+(h.outcome==='Excused'?0:h.tasks.filter(t=>t.projectId===ROBOT_ID&&t.projectFinal&&!t.excused&&t.progress===100).reduce((n,t)=>n+t.rp,0));
  if(h.outcome==='Excused')h.projectRobotRP=0;
  if(h.tasks.some(t=>t.projectId===ROBOT_ID&&t.projectFinal&&!t.excused&&t.progress===100)&&h.outcome!=='Excused')robot().bonusClaimed=true;save();render();};
 const oldWeekly=weeklyReview;weeklyReview=e=>{const n=S.weeklyReviews.length;oldWeekly(e);if(S.weeklyReviews.length>n){const w=S.weeklyReviews.at(-1);w.robotProject={completed:robot().milestones.filter(m=>m.completed).length,total:7,focusedHours:robotHours(),rpEarned:robotEarned(),thisWeek:robotWeek(),status:robotStatus(),nextAction:robotNext()?.title||'Complete final verification'};save();}};
 const oldScheduler=acScheduler;acScheduler=now=>{oldScheduler(now);const p=robotEnsure(),n=now??Date.now(),clock=acClock(n);if(!robotVerified()&&!p.reprioritized&&clock.date>=p.start&&p.milestones.some(m=>!m.completed&&m.date<clock.date)&&S.status==='active'&&!S.dayProtected)acEmit('missed',[cats[2]],`${ROBOT_ID}:behind:${clock.date}`,{now:n,title:'Robot project behind schedule: reschedule the next unfinished milestone'});};
 const oldRender=render;render=()=>{robotEnsure();oldRender();if(['command','campaign','missions'].includes(page))$('#main').insertAdjacentHTML('afterbegin',robotCard());if(page==='command')$('#main').insertAdjacentHTML('afterbegin',`<div class="panel"><h3>This week’s three primary objectives</h3><p>1. ${esc(robot().title)} · A-tier</p>${S.objectives.slice(0,2).map((x,i)=>`<p>${i+2}. ${esc(x)}</p>`).join('')}</div>`);if(page==='stats')$('#main').insertAdjacentHTML('afterbegin',`<div class="panel"><h3>Secure ESP32 robot · weekly review</h3><p>${robot().milestones.filter(m=>m.completed).length}/7 milestones · ${robotHours().toFixed(2)} total focused hours · ${robotEarned()} project RP credited.</p><p>Next: ${esc(robotNext()?.title||'Final verification / project complete')}</p></div>`);};
 robotInject();save();
}
robotInstall();

"use client"
import {useState,useEffect,useRef} from 'react'
import {Footprints,Clock3,Flame,Timer,Activity,Plus,Minus,Trash2,Pencil,Play,Pause,Square,Droplet,Check,ChartColumn,ChartLine,Download,MapPin} from 'lucide-react'
import {Modal,Photo} from './showcase'
import {day,clock,pace,types,targets,slots,foods,total,id,api,aims,levels} from './data'
const numeric=(name,label,value=0,step='any',min=0,max=10000000)=><label key={name}>{label}<input type="number" name={name} min={min} step={step} max={max} defaultValue={value} required/></label>
const select=(name,label,values,initial)=><label>{label}<select name={name} defaultValue={initial}>{values.map(v=><option key={v}>{v}</option>)}</select></label>
const values=e=>{e.preventDefault();return Object.fromEntries(new FormData(e.currentTarget))}
const nameField=(value='')=><label>Name<input required name="name" maxLength="80" pattern=".*\S.*" defaultValue={value}/></label>
const dateField=(date=day(),future=false)=><label>Date<input name="date" type="date" defaultValue={date} min={future?day():undefined} max={!future?day():undefined} required/></label>
const save=<button className="pill primary">Save</button>
const runs=r=>['Running','Sprint training','Endurance'].includes(r.type)
function Count({n}){
 const [x,X]=useState(0)
 useEffect(()=>{let start=performance.now(),raf
 function step(t){let p=Math.max(0,Math.min(1,(t-start)/780));X(n*(1-(1-p)**3));if(p<1)raf=requestAnimationFrame(step)}
 raf=requestAnimationFrame(step);return ()=>cancelAnimationFrame(raf)},[n])
 return <>{x.toLocaleString('en-US',{maximumFractionDigits:n%1?2:0})}</>
}
function Metrics({records}){
 return <div className="grid four">{['km','kcal','steps','seconds'].map((key,i)=>{
 let Icon=[Activity,Flame,Footprints,Clock3][i],calc=d=>{let n=total(records.filter(r=>r.date===day(d)),key);return i===3?Math.round(n/60):n}
 let n=calc(0),delta=+(n-calc(-1)).toFixed(2)
 return <div className="card metric" key={key}><div className="between">{['Distance','Calories','Steps','Active time'][i]}<Icon/></div><div className="big"><Count n={n}/> <small>{['km','kcal','','min'][i]}</small></div><span>{delta>0?'+':''}{delta.toLocaleString()} vs yesterday</span></div>
 })}</div>
}
function Analytics({records}){
 const [range,R]=useState(7),[line,L]=useState(false),[hover,H]=useState(null)
 const monthly=range===12
 const keys=Array.from({length:range},(_,i)=>day(i-range+1,monthly).slice(0,monthly?7:10))
 const list=records.filter(r=>runs(r)&&keys.some(k=>r.date.startsWith(k)))
 const series=keys.map(k=>total(list.filter(r=>r.date.startsWith(k)),'km')),max=Math.max(1,...series)
 const km=total(list,'km'),s=total(list,'seconds')
 const best=list.filter(r=>r.km).sort((a,b)=>a.seconds/a.km-b.seconds/b.km)[0]
 const unit=500/range,labels=keys.map(k=>new Date(k+(monthly?'-01':'')+'T12:00').toLocaleDateString('en-GB',monthly?{month:'short'}:range===7?{weekday:'short'}:{day:'numeric',month:'short'}))
 return <div className="card analytics"><div className="between"><h3>Running performance</h3><div className="switch">{[7,30,12].map(r=><button key={r} aria-pressed={r===range} onClick={()=>{R(r);H(null)}}>{r===12?'12 months':r+' days'}</button>)}</div></div>
 <div className="between"><div className="big"><Count n={hover===null?km:series[hover]}/> <small>km {hover===null?'':labels[hover]}</small></div><button className="icon" aria-label={line?'Show bar chart':'Show line chart'} onClick={()=>L(!line)}>{line?<ChartColumn/>:<ChartLine/>}</button></div>
 <svg className="chart" role="img" aria-label={'Distance in km. '+labels.map((l,i)=>l+' '+series[i]).join(', ')} viewBox="0 0 500 130" preserveAspectRatio="none" key={range+String(line)} onMouseLeave={()=>H(null)}>
 {[10,45,80,115].map(y=><path d={'M0 '+y+'H500'} stroke="var(--line)" strokeDasharray="3 4" key={y}/>)}
 {line&&<polyline points={series.map((v,i)=>(i+.5)*unit+','+(121-v/max*110)).join(' ')} stroke="currentColor" fill="none" strokeWidth="2" pathLength="1"/>}
 {series.map((v,i)=><g key={i} onPointerEnter={()=>H(i)} onPointerDown={()=>H(i)} fill="currentColor">{line?<circle cx={(i+.5)*unit} cy={121-v/max*110} r={i===hover?5:2.5}/>:<rect className="column" x={(i+.19)*unit} y={121-v/max*110} width={unit*.62} height={3+v/max*110} rx="3" opacity={i===hover||i===range-1?1:.5}/>}<rect x={i*unit} width={unit} height="130" opacity={0}/></g>)}</svg>
 <div className="axis">{labels.map((l,i)=><span key={i}>{range===30?i%6===0?l:'':monthly?l[0]:l}</span>)}</div>
 <div className="stats">{[['Avg pace',pace(s,km),' /km'],['Avg speed',s?(km*3600/s).toFixed(1):'—',' km/h'],['Run time',clock(s),''],['Best pace',best?pace(best.seconds,best.km):'—',' /km']].map(([l,n,u])=><div key={l}>{l}<b>{n}{u}</b></div>)}</div></div>
}
function Ring({n,target}){
 return <svg width="65" height="65" viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" fill="none" stroke="var(--line)" strokeWidth="5"/><circle key={n} cx="32" cy="32" r="27" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={Math.max(0,1-n/target)} transform="rotate(-90 32 32)" className="ring"/></svg>
}
function Goals({data,change,mini=false}){
 const [editing,set]=useState(false),rs=data.records.filter(runs)
 const scores=[total(rs.filter(r=>r.date===day()),'km'),total(rs.filter(r=>r.date>=day(-6)),'km'),data.records.filter(r=>r.date.startsWith(day().slice(0,7))).length,total(data.meals.filter(m=>m.date===day()),'kcal'),data.water[day()]||0]
 return <div className="card"><div className="between"><h3>My goals</h3><button className="icon" aria-label="Edit goals" onClick={()=>set(true)}><Pencil/></button></div>
 {targets.slice(0,mini?3:5).map((l,i)=><div className="item goal" key={i}><Ring n={scores[i]} target={data.goals[i]}/><div><div className="between"><span>{l}</span><b>{scores[i]} / {data.goals[i]}</b></div><div className="meter"><i style={{width:Math.min(100,100*scores[i]/data.goals[i])+'%'}}/></div></div></div>)}
 <p>Weekly distance covers the last seven days.</p>
 {editing&&<Modal close={()=>set(false)}><h3>Edit goals</h3><form onSubmit={e=>{let v=values(e);change({goals:targets.map((_,i)=>+v[i])});set(false)}}>{targets.map((t,i)=>numeric(i,t,data.goals[i],i<2?.1:1,i<2?.1:1))}{save}</form></Modal>}</div>
}
function History({data,go,change,short=false}){
 const [selected,pick]=useState(null),[filter,set]=useState('All')
 let rows=data.records.filter(r=>filter==='All'||filter===r.type).sort((a,b)=>b.date.localeCompare(a.date))
 if(short)rows=rows.slice(0,4)
 return <div className="card history"><div className="between"><h3>{short?'Recent activity':'Workout history'}</h3>{short?<button className="pill" onClick={()=>go('History')}>View all</button>:<select aria-label="Filter activities" onChange={e=>set(e.target.value)}>{['All',...types].map(t=><option key={t}>{t}</option>)}</select>}</div>
 {!rows.length&&<p>No activities here yet. Your saved sessions will appear here.</p>}
 {rows.map(r=><button key={r.id} className="item record" onClick={()=>pick(r)}><span><b>{r.name}</b>{r.date}</span><span>{r.km} km</span><span>{clock(r.seconds)}</span><span>{r.kcal} kcal</span><span>{pace(r.seconds,r.km)} /km</span></button>)}
 {selected&&<Modal close={()=>pick(null)}><h3>{selected.name}</h3><p>{selected.date} · {selected.type}</p><p>{selected.km} km · {clock(selected.seconds)} · {pace(selected.seconds,selected.km)} /km</p><p>{selected.steps} steps · {selected.kcal} kcal</p><button className="pill" onClick={()=>{if(confirm('Delete this activity?')){change({records:data.records.filter(r=>r.id!==selected.id)});pick(null)}}}>Delete activity</button></Modal>}</div>
}
function Planner({data,change,go,runner,short=false}){
 const [edit,set]=useState(null)
 const list=[...data.plans].sort((a,b)=>a.date.localeCompare(b.date))
 return <div className="card"><div className="between"><h3>Workout planner</h3><button className="icon" aria-label="Plan workout" onClick={()=>set({type:types[0]})}><Plus/></button></div>
 {!list.length&&<p>Plan a session or start a run from the timer.</p>}
 {list.slice(0,short?2:undefined).map(p=><div className="plan" key={p.id}><small>{p.date===day()?'Today':p.date>day()?'Upcoming · '+p.date:'Past due · '+p.date}</small><h3>{p.name}</h3><p>{p.type} · {p.minutes} min · {p.intensity}<br/>{p.exercises}</p><div className="row"><button className="pill primary" onClick={()=>runner?go('Running'):go('Running',p)}>{runner?'View active session':'Start workout'}</button><button className="icon" aria-label="Edit workout" onClick={()=>set(p)}><Pencil/></button><button className="icon" aria-label="Remove plan" onClick={()=>change({plans:data.plans.filter(r=>r.id!==p.id)})}><Trash2/></button></div></div>)}
 {edit&&<Modal close={()=>set(null)}><h3>Plan workout</h3><form onSubmit={e=>{let v=values(e);change({plans:[...data.plans.filter(p=>p.id!==edit.id),{...v,minutes:+v.minutes,id:edit.id||id()}]});set(null)}}>{nameField(edit.name)}{select('type','Activity',types,edit.type)}{dateField(edit.date,true)}<div className="fields">{numeric('minutes','Minutes',edit.minutes||30,1,1,1440)}{select('intensity','Intensity',['Easy','Moderate','Hard'],edit.intensity)}</div><label>Exercises<textarea required name="exercises" maxLength={500} defaultValue={edit.exercises}/></label>{save}</form></Modal>}</div>
}
function TimerPage({runner,T,change,go,data}){
 const [time,tick]=useState(Date.now()),[log,show]=useState(false),[kind,set]=useState(types[0])
 const r=runner||{name:kind,type:kind,elapsed:0,start:0}
 const seconds=r.elapsed+(r.start?Math.max(0,Math.floor((time-r.start)/1000)):0)
 useEffect(()=>{if(!r.start)return;const i=setInterval(()=>tick(Date.now()),250);return ()=>clearInterval(i)},[r.start])
 function toggle(){tick(Date.now());T({...r,start:r.start?0:Date.now(),elapsed:seconds})}
 function record(e){
 let v=values(e),entry={...v,id:id(),seconds:Math.round(+v.seconds),km:+v.km,kcal:+v.kcal,steps:+v.steps}
 change({records:[entry,...data.records],plans:data.plans.filter(p=>p.id!==r.id)})
 T(null);go('History')
 }
 return <><div className="card timer"><Photo n={23}/><div className="timerBody">
 {runner?<h3>{r.name}</h3>:<select aria-label="Activity type" onChange={e=>set(e.target.value)} value={kind}>{types.map(t=><option key={t}>{t}</option>)}</select>}
 <div className="time">{clock(seconds)}</div>
 {r.target&&<p>Route target · {r.target} km</p>}{r.minutes&&<><p>{r.minutes} min · {r.exercises}</p><div className="meter"><i style={{width:Math.min(100,seconds/(r.minutes*.6))+'%'}}/></div></>}
 <div className="row"><button className="pill primary" onClick={toggle}>{r.start?<Pause/>:<Play/>}{r.start?'Pause':runner?'Resume':'Start'}</button>
 <button className="pill" onClick={()=>{if(r.start)toggle();show(true)}}>{runner?'Finish':'Log manually'}</button>{runner&&<button className="pill" onClick={()=>{if(confirm('Discard this session?'))T(null)}}>Discard</button>}</div>
 <p>Time your session here. Enter distance, steps and calories when you finish.</p></div></div>
 {log&&<Modal close={()=>show(false)}><h3>Log activity</h3><form onSubmit={record}>{nameField(r.name)}{select('type','Activity',types,r.type)}{dateField()}<div className="fields">{numeric('seconds','Time (seconds)',seconds||1,1,1)}{numeric('km','Distance (km)',0,.01)}{numeric('steps','Steps',0,1)}{numeric('kcal','Calories (kcal)',0,1)}</div>{save}</form></Modal>}
 <History {...{data,go,change}} short/></>
}
function Diet({data,change}){
 const [date,setDate]=useState(day()),[edit,set]=useState(null)
 const meals=data.meals.filter(m=>m.date===date),cal=total(meals,'kcal'),target=data.goals[3],ml=data.water[date]||0
 const water=inc=>change({water:{...data.water,[date]:Math.max(0,ml+inc)}})
 const [mode,preset]=useState(0)
 function submit(e){
 let v=values(e)
 change({meals:[...data.meals.filter(m=>m.id!==edit.id),{...v,kcal:+v.kcal,p:+v.p,c:+v.c,f:+v.f,slot:edit.slot,id:edit.id||id(),pic:+v.pic,date}]})
 set(null)
 }
 return <><input type="date" aria-label="Meal date" value={date} max={day()} onChange={e=>e.target.value&&e.target.value<=day()&&setDate(e.target.value)}/>
 <div className="grid split"><div className="card"><h3>Daily intake</h3><div className="big">{cal} <small>/ {target} kcal</small></div><p>{Math.abs(target-cal)} kcal {cal>target?'over goal':'remaining'} · {total(data.records.filter(r=>r.date===date),'kcal')} kcal burned</p><div className="between macros">{['p','c','f'].map((k,i)=><div key={k}><Ring n={total(meals,k)} target={target/[16,8,36][i]}/><b>{total(meals,k)} g</b>{['Protein','Carbs','Fat'][i]}</div>)}</div><p>Rings use an illustrative 25%, 50%, 25% calorie split.</p></div>
 <div className="card"><h3>Hydration</h3><div className="water"><i style={{height:Math.min(100,ml*100/data.goals[4])+'%'}}/><Droplet/></div><p>{ml} / {data.goals[4]} ml</p><div className="row"><button className="icon" aria-label="Remove 250 ml" disabled={!ml} onClick={()=>water(-250)}><Minus/></button><button className="pill primary" onClick={()=>water(250)}><Plus/>250 ml</button></div></div></div>
 <div className="grid two">{slots.map((s,i)=><div className="card" key={s}><div className="between"><h3>{s}</h3><button className="icon" aria-label={'Add '+s} onClick={()=>{preset(0);set({slot:i,pic:i})}}><Plus/></button></div>
 {!meals.some(m=>m.slot===i)&&<p>No meals logged.</p>}
 {meals.filter(m=>m.slot===i).map(m=><div className="item food" key={m.id}><Photo n={[17,21,19,20][m.pic]}/><div><b>{m.name}</b>{m.size} · {m.kcal} kcal<br/>P {m.p} g · C {m.c} g · F {m.f} g</div><button aria-label="Edit meal" onClick={()=>{preset(0);set(m)}}><Pencil size={18}/></button><button aria-label="Delete meal" onClick={()=>change({meals:data.meals.filter(a=>a.id!==m.id)})}><Trash2 size={18}/></button></div>)}</div>)}</div>
 {edit&&<Modal close={()=>set(null)}><h3>{slots[edit.slot]}</h3><form onSubmit={submit}><button className="pill" type="button" onClick={()=>{const [name,size,kcal,p,c,f]=foods[edit.slot];preset(mode+1);set({...edit,name,size,kcal,p,c,f})}}>Fill example · {foods[edit.slot][0]}</button><div className="stack" key={mode}>{nameField(edit.name)}<label>Serving size<input name="size" maxLength={100} required defaultValue={edit.size}/></label><label>Food photo<select name="pic" defaultValue={edit.pic}>{['Oats','Rice','Fruit','Pasta'].map((t,i)=><option key={t} value={i}>{t}</option>)}</select></label><div className="fields">{numeric('kcal','Calories',edit.kcal)}{numeric('p','Protein (g)',edit.p)}{numeric('c','Carbs (g)',edit.c)}{numeric('f','Fat (g)',edit.f)}</div></div>{save}</form></Modal>}</>
}
function Profile({data,change,email,setEmail,go}){
 const p=data.profile,[photo,F]=useState(p.photo),[msg,M]=useState('')
 async function avatar(e){
 const f=e.target.files[0]
 if(!f)return
 try{
 const img=await createImageBitmap(f),c=document.createElement('canvas'),size=Math.min(img.width,img.height)
 c.width=c.height=224;c.getContext('2d').drawImage(img,(img.width-size)/2,(img.height-size)/2,size,size,0,0,224,224)
 F(c.toDataURL('image/jpeg',.85));img.close()
 }catch{M('Choose a readable image.')}
 }
 async function submit(e){
 let v=values(e)
 if(email&&email!==v.email){try{setEmail((await api('email',{email:v.email})).email)}catch(ex){return M(ex.message)}}
 delete v.email
 change({profile:{...v,age:+v.age,height:+v.height,weight:+v.weight,photo}});M('Profile updated.')
 }
 const list=data.records.filter(r=>runs(r)&&r.km),best=list.sort((a,b)=>a.seconds/a.km-b.seconds/b.km)[0]
 return <div className="grid split"><form className="card" onSubmit={submit}><h3>Runner profile</h3>
 <div className="row">{photo&&<img alt="Profile" className="avatar" src={photo}/>}<label>Profile picture<input type="file" accept="image/*" onChange={avatar}/></label></div>
 {nameField(p.name)}<div className="fields"><label>Username<input name="username" maxLength={60} defaultValue={p.username}/></label>{numeric('age','Age',p.age,1,1,120)}</div>
 <label>Email<input type="email" required name="email" defaultValue={email||'runner@example.com'} disabled={!email}/></label>
 <div className="fields">{numeric('height','Height (cm)',p.height)}{numeric('weight','Weight (kg)',p.weight)}</div>
 {select('level','Fitness level',levels,p.level)}{select('goal','Fitness goal',aims,p.goal)}
 {save}<span role="status">{msg}</span></form>
 <div className="card"><h3>Personal records</h3>{[['Total distance',total(data.records,'km')+' km'],['Workouts',data.records.length],['Longest run',Math.max(0,...list.map(r=>r.km))+' km'],['Best pace',best?pace(best.seconds,best.km)+' /km':'—']].map(([k,v])=><div key={k} className="item between">{k}<b>{v}</b></div>)}
 <button className="pill" onClick={()=>go('Settings')}>Account settings</button></div></div>
}
function Settings({data,email,go,reduced,motion,logout}){
 function download(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='Stridex-'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 return <div className="card stack"><h3>{email||'Demo account'}</h3>
 <div className="between item">Reduce motion<button className="pill" aria-pressed={reduced} onClick={motion}>{reduced?'On':'Off'}</button></div>
 <div className="between item">Runner details<button className="pill" onClick={()=>go('Profile')}>Edit profile</button></div>
 <div className="between item">Training data<button className="pill" onClick={download}><Download size={18}/>Export</button></div>
 <button className="pill" onClick={email?logout:()=>go('login')}>{email?'Log out':'Log in'}</button></div>
}
export default function Fitness(props){
 const {view,data}=props
 switch(view){
 case 'Running':return <TimerPage {...props}/>
 case 'Workouts':return <><Planner {...props}/><History {...props}/></>
 case 'History':return <History {...props}/>
 case 'Diet & Nutrition':return <Diet {...props}/>
 case 'Profile':return <Profile {...props}/>
 case 'Goals':return <Goals {...props}/>
 case 'Progress & Statistics':return <><Analytics records={data.records}/><History {...props}/></>
 case 'Settings':return <Settings {...props}/>
 default:return <><Metrics records={data.records}/><div className="grid split"><Analytics records={data.records}/><Goals {...props} mini/></div>
 <div className="grid two"><Planner {...props} short/><div className="card"><h3>Nutrition</h3><div className="big">{total(data.meals.filter(m=>m.date===day()),'kcal')} <small>kcal</small></div><p>{data.water[day()]||0} / {data.goals[4]} ml water today</p><button className="pill" onClick={()=>props.go('Diet & Nutrition')}>Meals & hydration</button></div></div><History {...props} short/></>
 }
}

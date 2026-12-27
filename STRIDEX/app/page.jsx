'use client'
import {useEffect,useRef,useState} from 'react'
import {useInstallation, InstallGuide} from './install'
import {Download,House,LayoutGrid,Footprints,Dumbbell,Apple,ChartNoAxesCombined,Target,UserRound,Settings,LogIn,LogOut,Menu,Bell,Search,X,Play,PanelLeft,Check} from 'lucide-react'
import Showcase,{Logo,Modal,Photo} from './showcase'
import {blank,sample,api,day,levels,aims} from './data'
import Fitness from './fitness'
import './fitness.css'
const pages=['Home','Dashboard','Running','Workouts','Diet & Nutrition','Progress & Statistics','Goals','Profile','Settings']
const icons=[House,LayoutGrid,Footprints,Dumbbell,Apple,ChartNoAxesCombined,Target,UserRound,Settings]
function Intro(){
 const [n,set]=useState(0)
 useEffect(()=>{
 const start=performance.now()
 const interval=setInterval(()=>{const v=Math.floor((performance.now()-start)/9);set(Math.min(100,v));if(v>=100)clearInterval(interval)},20)
 return ()=>clearInterval(interval)
 },[])
 return <div className="intro" aria-hidden="true"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96"/><circle cx="100" cy="100" r="84"/></svg><img alt="" src="/favicon.svg"/><small>{n}%</small></div>
}
function Cursor({enabled}){
 const ref=useRef()
 useEffect(()=>{
 if(!enabled||!matchMedia('(hover:hover) and (pointer:fine)').matches)return
 let el=ref.current,last='',t
 function move(e){
 let h=e.target.closest('[data-hint]')?.dataset.hint||(e.target.closest('a,button')?'Explore':'Scroll')
 el.style.translate=Math.min(innerWidth-115,e.clientX+15)+'px '+Math.max(0,e.clientY-40)+'px'
 el.style.opacity=1
 if(last!==h){el.textContent='[ '+h+' ]';last=h;el.animate([{scale:.8},{scale:1}],{duration:210})}
 clearTimeout(t);t=setTimeout(hide,1200)
 }
 function hide(){el.style.opacity=0}
 document.addEventListener('pointermove',move);document.addEventListener('mouseleave',hide)
 return ()=>{clearTimeout(t);hide();document.removeEventListener('pointermove',move);document.removeEventListener('mouseleave',hide)}
 },[enabled])
 return <span aria-hidden className="cursor" ref={ref}/>
}
function Auth({mode,setMode,accept}){
 const [error,err]=useState(''),[loading,busy]=useState(false)
 const signup=mode==='signup',reset=mode==='reset'
 async function submit(e){
 e.preventDefault()
 let d=Object.fromEntries(new FormData(e.target))
 if((signup||reset)&&d.password!==d.confirm)return err('Passwords must match.')
 busy(true);err('')
 try{accept(await api(mode,{...d,content:signup?blank({name:d.name.trim(),age:+d.age,level:d.level,goal:d.goal}):undefined}))}
 catch(ex){err(ex.message);busy(false)}
 }
 return <div className="auth"><Photo n={signup?31:24} priority/><form className="card" onSubmit={submit}>
 <Logo/><h3>{signup?'Create your account':reset?'Reset password':'Runner login'}</h3>
 {signup&&<label>Full name<input required name="name" autoComplete="name" maxLength="100"/></label>}
 <label>Email<input name="email" type="email" autoComplete="email" required/></label>
 {reset&&<label>Recovery key<input required name="code" placeholder="Saved at signup"/></label>}
 <label>{reset?'New password':'Password'}<input name="password" type="password" minLength="10" maxLength="128" placeholder="At least 10 characters" autoComplete={mode==='login'?'current-password':'new-password'} required/></label>
 {signup||reset?<label>Confirm password<input type="password" name="confirm" autoComplete="new-password" required/></label>:<div className="between"><label className="inline"><input type="checkbox" name="remember"/> Remember me</label><button type="button" onClick={()=>setMode('reset')}>Forgot password?</button></div>}
 {signup&&<><div className="fields"><label>Age<input type="number" required min="1" max="120" name="age"/></label><label>Experience<select name="level">{levels.map(l=><option key={l}>{l}</option>)}</select></label></div><label>Fitness goal<select name="goal">{aims.map(a=><option key={a}>{a}</option>)}</select></label></>}
 {error&&<p role="alert">{error}</p>}<button className="pill primary" disabled={loading}>{loading?'Connecting…':signup?'Sign up':reset?'Reset password':'Log in'}</button>
 <button type="button" onClick={()=>setMode(mode==='login'?'signup':'login')}>{mode==='login'?'New to Stridex? Sign up':'Back to login'}</button></form></div>
}
export default function App(){
 const [view,V]=useState('Home'),[menu,M]=useState(false),[compact,C]=useState(false),[popup,P]=useState(''),[q,Q]=useState(''),[reduced,R]=useState(false)
 const [data,D]=useState(blank),[email,E]=useState(''),[status,S]=useState(''),[key,K]=useState(''),[runner,T]=useState(null),[ready,B]=useState(false)
 const version=useRef(0),queue=useRef(Promise.resolve()),latest=useRef(data),failure=useRef('')
 const {installed,install,help,setHelp}=useInstallation()
 const app=pages.slice(1).includes(view)||view==='History'
 function go(page,plan){
 if(plan)T({...plan,elapsed:0,start:0})
 M(false);P('');V(page);window.scrollTo({top:0,behavior:'instant'})
 }
 function hydrate(r){
 version.current=r.version||0;failure.current='';S('');E(r.email||'');D(latest.current=r.content||sample())
 }
 useEffect(()=>{
 R(localStorage.sxMotion?localStorage.sxMotion==='off':matchMedia('(prefers-reduced-motion:reduce)').matches)
 api('load').then(hydrate).catch(()=>{hydrate({});S('Could not sync. Showing demo data.')}).finally(()=>B(true))
 const escape=e=>{if(e.key==='Escape')M(false)}
 window.addEventListener('keydown',escape)
 return ()=>window.removeEventListener('keydown',escape)
 },[])
 function change(patch){
 const next={...latest.current,...patch};latest.current=next;D(next)
 if(!email)return
 S('Saving…')
 queue.current=queue.current.then(async()=>{
 if(failure.current)throw Error(failure.current)
 const res=await api('save',{version:version.current,content:next})
 version.current=res.version;if(latest.current===next)S('Saved')
 }).catch(e=>{failure.current=e.message;S('Unsaved · '+e.message)})
 }
 async function logout(){
 await queue.current
 try{await api('logout');hydrate({});T(null);go('Home')}catch{S('Sign out failed. Try again.')}
 }
 const avatar=data.profile.photo?<img alt="" src={data.profile.photo}/>:data.profile.name[0].toUpperCase()
 const nav=<><div className="between"><button aria-label="Home" onClick={()=>go('Home')}><img className="mark" src="/favicon.svg" alt="Stridex"/></button><button aria-label={menu?'Close menu':'Collapse sidebar'} className="sideCtrl" onClick={()=>menu?M(false):C(!compact)}>{menu?<X/>:<PanelLeft/>}</button></div>
 {!installed&&<button className="install-app" title="Install STRIDEX" aria-label="Install STRIDEX" onClick={()=>{M(false);install()}}><Download size={21}/><span>Install STRIDEX</span></button>}
 <div className="navlinks">{pages.map((name,i)=>{const Icon=icons[i];return <button key={name} title={name} aria-label={name} aria-current={view===name?'page':undefined} onClick={()=>go(name)}><Icon size={21}/><span>{name}</span></button>})}</div>
 <div className="account">{email?<><button onClick={()=>go('Profile')}><span className="avatar">{avatar}</span><span>{data.profile.name}</span></button><button onClick={logout} title="Log out"><LogOut/><span>Log out</span></button></>:<button onClick={()=>go('login')} title="Login or signup"><LogIn/><span>Login / Signup</span></button>}</div></>
 const matches=[...pages,'History',...data.records.map(r=>r.name),...data.meals.map(m=>m.name)].filter((x,i,a)=>a.indexOf(x)===i&&x.toLowerCase().includes(q.toLowerCase()))
 const today=data.plans.filter(p=>p.date===day())
 return <div className={reduced?'reduce':''}>
 <Intro/><InstallGuide device={help} select={setHelp}/><Cursor enabled={!reduced&&!app}/>
 {view==='Home'?<Showcase menu={()=>M(true)} go={go} reduced={reduced}/>:app?<div className={'workspace '+(compact?'compact':'')}>
 <aside className="rail">{nav}</aside><section className="desk">
 <div className="between dashTop"><div className="row"><button className="icon mobile" aria-label="Open menu" onClick={()=>M(true)}><Menu/></button>
 <button className="icon expand" aria-label="Expand sidebar" onClick={()=>C(false)}><PanelLeft/></button>
 <small>{new Date().toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'long',year:'numeric'})}</small></div>
 <div className="row"><button className="icon" aria-label="Search" onClick={()=>{Q('');P('Search')}}><Search/></button><button className="icon" aria-label="Notifications" onClick={()=>P('Notifications')}><Bell/>{today.length>0&&<i/>}</button><button aria-label="Account" className="avatar" onClick={()=>P('Account')}>{avatar}</button></div></div>
 {!ready?<p>Loading activity…</p>:<>
 {!email&&<div className="demo between"><span>Demo data · Changes last until you reload.</span><button onClick={()=>go('signup')}>Sign up to save</button></div>}
 {status&&<div role="status" className="status">{status}{failure.current&&<button onClick={()=>{failure.current='';change({})}}>Retry</button>}</div>}
 <div className="between title"><h2>{view==='Dashboard'?'Hi, '+data.profile.name.split(' ')[0]+'.':view==='Progress & Statistics'?'Statistics':view==='Diet & Nutrition'?'Nutrition':view}</h2>
 {view!=='Running'&&<button className="pill primary" onClick={()=>go('Running')}><Play size={16} fill="currentColor"/>{runner?'View session':'Start run'}</button>}</div>
 <Fitness key={view} {...{view,go,change,data,runner,T,email,reduced}} setEmail={E} motion={()=>{localStorage.sxMotion=reduced?'on':'off';R(!reduced)}} logout={logout}/></>}</section></div>:
 <><button className="icon back" aria-label="Return home" onClick={()=>go('Home')}><X/></button><Auth key={view} mode={view} setMode={go} accept={r=>{hydrate(r);T(null);go('Dashboard');if(r.recovery){K(r.recovery);P('Save your recovery key')}}}/></>}
 {menu&&<><div className="veil" onClick={()=>M(false)}/><aside className="drawer">{nav}{view==='Home'&&<div className="shortcuts">{['gallery','routes','story','gear','about'].map(id=><a href={'#'+id} onClick={()=>M(false)} key={id}>{id}</a>)}</div>}</aside></>}
 {popup&&<Modal close={()=>{P('');K('')}}><h3>{popup}</h3><div className="stack">{popup==='Search'?<><input autoFocus aria-label="Search pages, workouts and food" value={q} onChange={e=>Q(e.target.value)} placeholder="Pages, workouts and food"/>{matches.length?matches.map(v=><button className="item" key={v} onClick={()=>go(pages.includes(v)?v:data.meals.some(m=>m.name===v)?pages[4]:'History')}>{v}</button>):<p>No results.</p>}</>:popup==='Account'?<><button className="pill" onClick={()=>go('Profile')}>Profile</button><button className="pill" onClick={email?logout:()=>go('login')}>{email?'Log out':'Log in'}</button></>:popup==='Notifications'?<>{today.length?today.map(p=><button key={p.id} onClick={()=>go('Workouts')}>{p.name} · {p.minutes} min today</button>):<p>No workouts planned for today.</p>}<button className="pill" onClick={()=>go('Workouts')}>Workout planner</button></>:<><p>You’ll need this key to reset your password. Keep it somewhere private.</p><code>{key}</code><button className="pill" onClick={()=>{P('');K('')}}>I’ve saved it</button></>}</div></Modal>}
 </div>
}

"use client"
import {useState as state,useRef,useEffect,useLayoutEffect} from 'react'
import {Menu,LayoutGrid,ChevronLeft,ChevronRight,Play,Pause,Mouse,X,Plus,Minus,MapPin,RotateCcw,Footprints,Maximize,Minimize} from "lucide-react"
export function Logo({dark=false}){return <span role="img" aria-label="Stridex" className={'logo '+(dark?'dark':'')}/>}
const src=n=>'/'+n+'.webp'
export function Photo({n,alt='',priority=false,style={}}){
 return <div className="duo" style={style}><img draggable="false" loading={priority?'eager':'lazy'} fetchPriority={priority?'high':'auto'} src={src(n)} alt={alt} onError={e=>{e.target.onerror=null;e.target.src='/brand.webp'}}/></div>
}
function Type({children}){
 const clear=e=>{for(const l of e.currentTarget.children)l.style.transform=''}
 return <span className="reactive" onPointerLeave={clear} onPointerMove={e=>{
 if(e.pointerType!=='mouse')return
 for(const l of e.currentTarget.children){
 const r=l.getBoundingClientRect(),dx=r.x+r.width/2-e.clientX,dy=r.y+r.height/2-e.clientY,t=Math.max(0,1-Math.hypot(dx,dy)/180)
 l.style.transform='translate('+dx*t*.19+'px,'+dy*t*.23+'px) scaleY('+(1+t*.05)+')'
 }
 }}>{[...children].map((c,i)=><span key={i}>{c===' '?'\u00a0':c}</span>)}</span>
}
const slides=[[24,'DO','MORE.','A runner sprinting through the trees'],[31,'GO','FAR.','A lakeside run in the mountains'],[32,'RUN','FREE.','Sprinters on a track']]
const scenes=[[6,'Set.'],[23,'Push.'],[9,'Find your pace.'],[15,'Run together.'],[31,'Go further.']]
export function Modal({close,children,wide=false}){
 const ref=useRef()
 useEffect(()=>{let d=ref.current;d.showModal();return ()=>d.close()},[])
 return <dialog className={wide?'wide':''} ref={ref} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}><article><button className="icon close" aria-label="Close" onClick={close}><X/></button>{children}</article></dialog>
}
function Film({close}){
 const [time,set]=state(0),[play,toggle]=state(true)
 useEffect(()=>{if(!play)return;const id=setInterval(()=>set(t=>Math.min(20,t+.05)),50);return ()=>clearInterval(id)},[play])
 useEffect(()=>{if(time>=20)toggle(false)},[time])
 let i=Math.min(4,Math.floor(time/4))
 return <Modal wide close={close}><div className="film">
 {scenes.map(([n,t],j)=><div className="take" key={n} style={{opacity:j===i?1:0,transform:'scale('+(1+Math.max(0,time-j*4)*.03)+')'}}><Photo n={n} priority/><h2>{t}</h2></div>)}
 <div className="row controls"><button className="icon" aria-label={play?'Pause':'Play'} data-hint={play?'Pause':'Play'} onClick={()=>{if(time>=20)set(0);toggle(!play)}}>{play?<Pause/>:time>=20?<RotateCcw/>:<Play/>}</button><input aria-label="Playback position" type="range" max={20} step=".05" value={time} onChange={e=>set(+e.target.value)}/><small>0:{String(Math.floor(time)).padStart(2,'0')} / 0:20</small></div></div></Modal>
}
const gallery=[[34,'On the line'],[1,'First light'],[4,'The climb'],[3,'Race day'],[36,'Low tide'],[23,'Fast lane'],[7,'Last light']]
function Gallery(){
 const track=useRef(),motion=useRef({}),[current,choose]=state(-1)
 function bump(b){b?.animate([{transform:'scale(.97)'},{transform:'scale(1.025)'},{transform:'scale(1)'}],{duration:460,easing:'ease-out'})}
 function down(e){
 if(e.button!==0)return
 const t=track.current,m=motion.current
 cancelAnimationFrame(m.frame);clearTimeout(m.wait)
 Object.assign(m,{x:e.clientX,start:e.clientX,v:0,on:true,last:performance.now(),button:e.target.closest('button')})
 }
 function move(e){
 const m=motion.current,t=track.current
 if(!m.on)return
 if(Math.abs(e.clientX-m.start)>5)t.setPointerCapture(e.pointerId)
 const now=performance.now(),dx=m.x-e.clientX
 m.v=dx/Math.max(10,now-m.last)*16;m.last=now;m.x=e.clientX
 t.scrollLeft+=dx
 if(t.scrollLeft===0||t.scrollLeft+t.clientWidth>=t.scrollWidth-1)t.firstChild.style.transform='translateX('+Math.min(35,Math.max(-35,(m.x-m.start)*.15))+'px)'
 clearTimeout(m.wait);m.wait=setTimeout(()=>bump(document.elementFromPoint(m.x,e.clientY)?.closest('.track button')),180)
 }
 function up(e){
 const t=track.current,m=motion.current;if(!m.on)return;m.on=false;t.firstChild.style.transform=''
 if(performance.now()-m.last>100)m.v=0
 function glide(){t.scrollLeft+=m.v;m.v*=.928;if(Math.abs(m.v)>.5)m.frame=requestAnimationFrame(glide)}
 glide();bump(document.elementFromPoint(e.clientX,e.clientY)?.closest('.track button'))
 }
 useEffect(()=>()=>{clearTimeout(motion.current.wait);cancelAnimationFrame(motion.current.frame)},[])
 return <section id="gallery" className="block"><div className="between"><h2><Type>In motion.</Type></h2><div className="row">{[-1,1].map(d=><button className="icon" key={d} aria-label={d>0?'Next images':'Previous images'} onClick={()=>track.current.scrollBy({left:d*track.current.querySelector('button').offsetWidth,behavior:'smooth'})}>{d>0?<ChevronRight/>:<ChevronLeft/>}</button>)}</div></div>
 <div className="track" ref={track} data-hint="Drag" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}><div>{gallery.map(([n,c],i)=><button key={n} onClick={e=>{if(!e.detail||Math.abs(e.clientX-motion.current.start)<6)choose(i)}}><Photo n={n} alt={c}/><span>{c}</span></button>)}</div></div>
 {current>=0&&<Modal wide close={()=>choose(-1)}><div className="film"><Photo n={gallery[current][0]} alt={gallery[current][1]}/><div className="row controls"><button className="icon" aria-label="Previous photo" onClick={()=>choose((current+6)%7)}><ChevronLeft/></button><button className="icon" aria-label="Next photo" onClick={()=>choose((current+1)%7)}><ChevronRight/></button>{gallery[current][1]}</div></div></Modal>}</section>
}
const locations=[
 ['New York',-74,40.7,'Central Park',9.7,'Rolling hills along the park loop.',3],
 ['London',-.12,51.5,'South Bank',6,'Follow the river from bridge to bridge.',7],
 ['Nairobi',36.8,-1.3,'Karura Forest',10,'A shaded loop over packed earth.',8],
 ['Hyderabad',78.45,17.4,'Necklace Road',5,'An early lakeside out-and-back.',1],
 ['Tokyo',139.7,35.7,'Imperial Palace',5,'A city loop beside the palace moat.',9]]
function Routes({go}){
 const [idx,pick]=state(3),[z,zoom]=state(1)
 const [city,lon,lat,title,km,copy,n]=locations[idx]
 const pos=(x,y)=>[(x+180)/3.6+'%',(85-y)/1.5+'%']
 return <section className="block routes" id="routes"><div className="between"><h2><Type>Run routes.</Type></h2><small>Sample routes</small></div>
 <div className="maprow"><div className="map"><div className="atlas" style={{transform:'scale('+z+')',transformOrigin:pos(lon,lat).join(' ')}}>{locations.map(([name,x,y],i)=><button key={i} style={{left:pos(x,y)[0],top:pos(x,y)[1],scale:1/z}} aria-label={name} aria-pressed={i===idx} onClick={()=>pick(i)}><i/></button>)}</div><div className="row"><button className="icon" aria-label="Zoom in" disabled={z>=2} onClick={()=>zoom(z+.5)}><Plus/></button><button className="icon" aria-label="Zoom out" disabled={z===1} onClick={()=>zoom(z-.5)}><Minus/></button></div></div>
 <div className="route" key={city}><Photo n={n}/><div className="between"><b><MapPin size={17}/> {city}</b><strong>{km} km</strong></div><h3>{title}</h3><p>{copy}</p><div className="between"><button className="pill" onClick={()=>go('Running',{name:title,type:'Running',target:km})}>Start run</button><div className="row"><button className="icon" aria-label="Previous city" onClick={()=>pick((idx+4)%5)}><ChevronLeft/></button><button className="icon" aria-label="Next city" onClick={()=>pick((idx+1)%5)}><ChevronRight/></button></div></div></div></div></section>
}
const bands=[['Weave','/weave.png',null],['Arc','/arc0.png','/arc1.png'],['Slim','/slim0.png','/slim1.png']]
export function ProductRenderer({image,mode='image',model,ModelViewer}){
 const wrap=useRef()
 useEffect(()=>{
 let raf=0,x=0,y=0,u=0,v=0,dx=0,dy=0
 const el=wrap.current
 function tick(){
  dx=(dx+(u-x)*.075)*.74;dy=(dy+(v-y)*.075)*.74;x+=dx;y+=dy
  el.style.setProperty('--x',x);el.style.setProperty('--y',y)
  raf=Math.abs(u-x)+Math.abs(v-y)+Math.abs(dx)+Math.abs(dy)>.002?requestAnimationFrame(tick):0
 }
 function move(e){const r=el.getBoundingClientRect();u=e.type==='pointermove'?2*(e.clientX-r.left)/r.width-1:0;v=e.type==='pointermove'?2*(e.clientY-r.top)/r.height-1:0;if(!raf)tick()}
 const events=['pointermove','pointerleave','pointercancel','pointerup']
 events.forEach(k=>el.addEventListener(k,move))
 return ()=>{events.forEach(k=>el.removeEventListener(k,move));cancelAnimationFrame(raf)}
 },[])
 return <div className="product" ref={wrap} data-hint="Inspect"><div className="spin">{mode==='3d'&&ModelViewer&&model?<ModelViewer src={model} cameraControls/>:<div key={image} className="float"><img src={image} alt="Selected strap" draggable={false}/></div>}</div></div>
}
function Gear(){
 const [i,select]=state(0),[c,color]=state(0),band=bands[i]
 return <section id="gear" className="gear block"><div className="gearcopy"><small>Running straps</small><h2 key={i}><Type>{band[0]+'.'}</Type></h2><div className="row options">{bands.map(([name,src],j)=><button key={name} aria-pressed={j===i} onClick={()=>select(j)}><img src={src} alt=""/>{name}</button>)}</div>
 <div className="row">{['Black','White'].map((name,j)=><button className="pill" key={name} aria-pressed={j===c} onClick={()=>color(j)}>{name}</button>)}</div><p>{!band[c+1]?'White photo unavailable. Showing black.':c&&i===1?'Part of the white band is hidden in the original photo.':'Move over the strap to tilt the view.'}</p></div>
 <ProductRenderer image={band[c+1]||band[1]}/></section>
}
function Signature(){
 return <svg className="signature" viewBox="0 100 2048 520" aria-label="Rahul" role="img"><defs><mask id="ink"><image href="/signature.svg" width="2048" height="682"/></mask></defs>
 <g mask="url(#ink)" stroke="currentColor" strokeWidth="98" fill="none" strokeLinejoin="round" strokeLinecap="round"><path pathLength="1" d="M130 560 Q265 230 490 217 M120 316 C326 158 982 129 807 283 Q660 379 100 417 Q825 325 830 466 M872 430 L1017 322 L893 423 L1033 350 Q1012 501 1200 402 L1400 181 L1175 451 Q1303 342 1321 391 Q1336 518 1520 339 Q1387 544 1664 322 L1600 454 L1904 161 Q1458 664 1945 390"/></g></svg>
}
function Creator(){
 return <footer id="about"><div className="studio">{[26,22,46].map((n,i)=><div className="board" key={n}><Photo n={n} alt={['Runner poised at the start of a track race','Runner on an autumn forest trail','Runner celebrating at the finish'][i]}/></div>)}
 <div className="signed"><small>Designed & built by</small><Signature/></div>
 <div className="foot between"><button onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}><Logo dark/></button><div className="social">{[['Instagram','https://www.instagram.com/rvhlyn/'],['LinkedIn','https://www.linkedin.com/in/rahvxne/'],['GitHub','https://github.com/rahvxne'],['Contact','mailto:rahulsharma.info.work@gmail.com']].map(([name,url])=><a key={name} href={url} target={url.startsWith("mailto:")?undefined:"_blank"} rel="noreferrer">{name}</a>)}</div></div></div></footer>
}
let animationReady
function load(src){return new Promise((ok,fail)=>{const script=document.createElement('script');script.src=src;script.onload=ok;script.onerror=fail;document.head.append(script)})}
function animations(){
 const g=window.gsap
 g.registerPlugin(window.ScrollTrigger)
 const scroll=(trigger,start='top top',end='bottom bottom')=>({trigger,start,end,scrub:.45})
 return g.context(()=>{
 g.fromTo('.spin',{rotate:-18,y:75,scale:.85},{rotate:12,y:-45,scale:1.05,scrollTrigger:scroll('#gear','top bottom','bottom top')})
 const tl=g.timeline({scrollTrigger:scroll('#story')})
 g.utils.toArray('.frame').forEach((el,i)=>{
 tl.fromTo(el,{clipPath:'inset(105% 0% 0%)'},{clipPath:'inset(0% 0% 0%)',duration:.76,ease:'power2.inOut'},i)
 .fromTo(el.querySelector('.duo'),{scale:1.27,yPercent:-10},{scale:1,yPercent:0,duration:1.7},i)
 .fromTo(el.querySelector('h2'),{yPercent:90},{yPercent:0,duration:.8},i)
 })
 const end=g.timeline({scrollTrigger:scroll('footer')})
 end.fromTo('.board',{yPercent:155,rotate:8},{yPercent:0,rotate:i=>(i-1)*11,stagger:.44,duration:.7})
 .to('.board',{filter:'blur(14px)',opacity:.45,scale:1.25,duration:.55})
 .fromTo('.signed',{autoAlpha:0},{autoAlpha:1,duration:.2})
 .fromTo('.signature path',{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,duration:1.45,ease:'none'})
 .to('.studio',{backgroundColor:'#D8FF43',color:'#040404',duration:.65})
 .to('.board',{opacity:.06,duration:.65},'<')
 .fromTo('.foot',{autoAlpha:0,y:40},{autoAlpha:1,y:0,duration:.35})
 })
}
export default function Showcase({go,menu,reduced}){
 const [i,slide]=state(0),[film,show]=state(false),[active,section]=state('Home'),[scroll,fixed]=state(false)
 const [n,a,b,alt]=slides[i]
 useEffect(()=>{
 let active=true,ctx
 if(!reduced){
 animationReady??=load('/gsap.min.js').then(()=>load('/ScrollTrigger.min.js'))
 animationReady.then(()=>{if(active)ctx=animations()}).catch(()=>document.documentElement.classList.add('still'))
 }
 function update(){
 fixed(window.scrollY>45)
 let current='Home'
 for(const s of document.querySelectorAll('main>[id],footer'))if(s.getBoundingClientRect().top<=innerHeight*.45)current=s.id
 section(current)
 }
 update();window.addEventListener('scroll',update,{passive:true})
 return ()=>{active=false;ctx?.revert();window.removeEventListener('scroll',update)}
 },[reduced])
 return <main className={'home '+(reduced?'still':'')}>
 <header className={'topbar between '+(scroll?'fixed':'')}><a href="#Home"><Logo/></a>
 <nav>{['Home','gallery','routes','story','gear','about'].map(t=><a key={t} className={active===t?'on':''} href={'#'+t}>{t}</a>)}</nav>
 <div className="row"><button className="pill dash" onClick={()=>go('Dashboard')}><LayoutGrid size={17}/>Dashboard</button><button className="icon" aria-label="Open menu" onClick={menu}><Menu/></button></div></header>
 <section id="Home" className={'hero slide'+i}>
 <div className="heroimg" key={n}><Photo n={n} alt={alt} priority/></div>
 <div className="heroContent">
 <div className="kicker"><i className="slashes"/> Running performance</div>
 <h1 key={a}><Type>{a}</Type><Type>{b}</Type></h1>
 <div className="actions row"><button className="primary pill" onClick={()=>go('Running')}><Footprints size={21}/>Start running</button><button className="pill" data-hint="Play" onClick={()=>show(true)}><Play size={16} fill="currentColor"/>Play film</button></div></div>
 <div className="bottom between"><a href="#gallery" className="row"><Mouse size={21}/><small>Scroll to explore</small></a><div className="row slider"><small>0{i+1}</small><div className="bar"><i style={{width:(i+1)*100/3+'%'}}/></div><small>03</small>
 <button className="icon" aria-label="Previous slide" onClick={()=>slide((i+2)%3)}><ChevronLeft/></button><button className="icon" aria-label="Next slide" onClick={()=>slide((i+1)%3)}><ChevronRight/></button></div></div>
 </section><Gallery/><Routes go={go}/>
 <section id="story"><div className="sequence">{scenes.map(([n,t])=><div className="frame" key={n}><Photo n={n}/><h2><Type>{t}</Type></h2></div>)}</div></section>
 <Gear/><Creator/>{film&&<Film close={()=>show(false)}/>}</main>
}

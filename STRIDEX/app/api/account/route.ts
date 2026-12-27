import { env } from 'cloudflare:workers'
import { getChatGPTUser } from '../../chatgpt-auth'
import { z } from 'zod'
export const dynamic='force-dynamic'

const enc=new TextEncoder()
const nonce=()=>crypto.randomUUID().replaceAll('-','')
const hex=(v:ArrayBuffer)=>Array.from(new Uint8Array(v),x=>x.toString(16).padStart(2,'0')).join('')
const digest=async(v:string)=>hex(await crypto.subtle.digest('SHA-256',enc.encode(v)))
async function derive(p:string,salt:string){
 const key=await crypto.subtle.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveBits'])
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:100000,salt:enc.encode(salt)},key,256))
}
function matches(x:string,y:string){let d=x.length^y.length; for(let i=0;i<x.length;i++)d|=x.charCodeAt(i)^y.charCodeAt(i); return d===0}
const reply=(body:object,status=200,cookie='')=>Response.json(body,{status,headers:{'Cache-Control':'no-store',...(cookie?{'Set-Cookie':cookie}:{})}})
const fail=(error:string,status=400)=>reply({error},status)
const clean=z.string().trim().min(1).max(120)
const number=z.number().nonnegative().max(1e8)
const dated=z.object({id:clean,date:z.string().regex(/^\d{4}-\d\d-\d\d$/),name:clean})
const state=z.object({
 profile:z.object({name:clean,username:z.string().max(60),level:clean,goal:clean,age:number,height:number,weight:number,photo:z.string().max(150000).regex(/^(data:image\/jpeg;base64,[A-Za-z0-9+/=]+)?$/)}),
 goals:z.array(number.positive()).length(5),
 records:z.array(dated.extend({type:clean,km:number,seconds:number.positive(),steps:number,kcal:number})),
 meals:z.array(dated.extend({slot:number.max(3).int(),size:clean,kcal:number,p:number,c:number,f:number,pic:number.int().max(3)})),
 plans:z.array(dated.extend({type:clean,minutes:number,intensity:clean,exercises:z.string().max(500)})),
 water:z.record(z.string().regex(/^\d{4}-\d\d-\d\d$/),number)
})
export async function POST(req:Request){
 if(!req.headers.get('content-type')?.startsWith('application/json')||req.headers.get('sec-fetch-site')==='cross-site')return fail('Invalid request',403)
 // Only the standalone deployment sets this binding. Never trust browser-supplied identity headers there.
 const standalone=env.STRIDEX_HOST==='cloudflare'
 const owner=standalone?'standalone':(await getChatGPTUser())?.userId || (process.env.NODE_ENV==='development'?'local-preview':null)
 if(!owner||!env.DB)return fail('Open the private site in your signed-in browser.',401)
 const sql=(s:string,...args:unknown[])=>env.DB!.prepare(s).bind(...args)
 const raw=await req.text()
 if(raw.length>900000)return fail('Please export and reduce your history before saving.')
 const data=await Promise.resolve().then(()=>JSON.parse(raw)).catch(()=>null)
 if(!data||typeof data!=='object')return fail('Invalid input.')
 const {action,password,remember}=data
 const now=Date.now()
 const token=await digest(req.headers.get('cookie')?.match(/(?:^|; *)sx_runner=([a-f0-9]+)/)?.[1]||'')
 const cookie=(value:string,age?:number)=>'sx_runner='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax'+(age!==undefined?'; Max-Age='+age:'')
 if(action==='logout'){
  await sql('UPDATE runners SET token=NULL WHERE owner=? AND token=?',owner,token).run()
  return reply({},200,cookie('',0))
 }
 if(['load','save','email'].includes(action)){
  const who=await sql('SELECT email,version,content FROM runners WHERE owner=? AND token=? AND expires>?',owner,token,now).first<{email:string,content:string,version:number}>()
  if(!who)return action==='load'?reply({}):fail('Session expired. Please log in again.',401)
  if(action==='load')return reply({...who,content:JSON.parse(who.content)})
  if(action==='email'){
    const next=z.string().email().max(254).safeParse(data.email)
    if(!next.success)return fail('Enter a valid email.')
    const result=await sql('UPDATE OR IGNORE runners SET email=? WHERE owner=? AND token=?',next.data.toLowerCase(),owner,token).run()
    return result.meta.changes?reply({email:next.data.toLowerCase()}):fail('Email already in use.')
  }
  const parsed=state.safeParse(data.content)
  if(!parsed.success)return fail('Check the entered values.')
  const result=await sql('UPDATE runners SET content=?, version=version+1 WHERE owner=? AND token=? AND version=?',JSON.stringify(parsed.data),owner,token,data.version).run()
  return result.meta.changes?reply({version:who.version+1}):fail('Data changed in another tab. Reload to sync.',409)
 }
 const email=String(data.email).trim().toLowerCase()
 if(!z.string().email().max(254).safeParse(email).success||typeof password!=='string'||password.length<10||password.length>128)return fail('Enter a valid email and a password of 10–128 characters.')
 const session=nonce(),hash=await digest(session),expires=now+(remember?2592000000:86400000)
 const row=await sql('SELECT * FROM runners WHERE owner=? AND email=?',owner,email).first<{verifier:string,salt:string,content:string,version:number,recovery:string,blocked:number,failures:number}>()
 let recovery:string|undefined
 if(action==='signup'){
   const parsed=state.safeParse(data.content)
   if(!parsed.success)return fail('Check the profile fields.')
   const salt=nonce()
   recovery=nonce()
   const result=await sql('INSERT OR IGNORE INTO runners(owner,email,salt,verifier,recovery,content,token,expires) VALUES (?,?,?,?,?,?,?,?)',owner,email,salt,await derive(password,salt),await digest(recovery),JSON.stringify(parsed.data),hash,expires).run()
   if(!result.meta.changes)return fail('Account already exists. Please log in.')
   return reply({email,version:1,content:parsed.data,recovery},200,cookie(session,remember?2592000:undefined))
 }
 if(!row||row.blocked>now)return fail('Check your credentials or try again in 5 minutes.',401)
 if(action==='reset'?matches(await digest(String(data.code).trim()),row.recovery):action==='login'&&matches(await derive(password,row.salt),row.verifier)){
    const salt=nonce()
    if(action==='reset')recovery=nonce()
    const result=await sql('UPDATE runners SET token=?,expires=?,failures=0,blocked=0,salt=?,verifier=?,recovery=? WHERE owner=? AND email=? AND verifier=?',hash,expires,recovery?salt:row.salt,recovery?await derive(password,salt):row.verifier,recovery?await digest(recovery):row.recovery,owner,email,row.verifier).run()
    if(result.meta.changes)return reply({email,content:JSON.parse(row.content),version:row.version,recovery},200,cookie(session,remember?2592000:undefined))
 }
 await sql('UPDATE runners SET failures=(failures+1)%5,blocked=CASE WHEN failures>=4 THEN ? ELSE blocked END WHERE owner=? AND email=?',now+300000,owner,email).run()
 return fail('Check your credentials or try again in 5 minutes.',401)
}

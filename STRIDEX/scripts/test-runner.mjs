// Exercise the account route with an in-memory SQLite database and a local identity.
import {DatabaseSync} from 'node:sqlite'
import {readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import ts from 'typescript'
import {z} from 'zod'
import {blank,sample,day,total,pace} from '../app/data.js'
const db = new DatabaseSync(':memory:')
for(const file of readdirSync('drizzle').filter(s=>s.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+file,'utf8'))
const env={DB:{prepare:query=>({bind:(...args)=>({first:()=>db.prepare(query).get(...args),run:()=>({meta:db.prepare(query).run(...args)})})})}}
const code=readFileSync('app/api/account/route.ts','utf8').replace(/^import .*$/gm,'').replaceAll('export ','')
const handler=new Function('env','getChatGPTUser','z',ts.transpile(code,{target:ts.ScriptTarget.ESNext})+';return POST')(env,()=>({userId:'test'}),z)
let cookie=''
async function call(action,payload={},status=200){
 const response=await handler(new Request('https://example.com/api/account',{method:'POST',headers:{'content-type':'application/json',cookie},body:JSON.stringify({action,...payload})}))
 const body=await response.json()
 assert.equal(response.status,status,action+' '+(body.error||''))
 if(response.headers.has('set-cookie'))cookie=response.headers.get('set-cookie').split(';')[0]
 return body
}
const user={email:'test@example.com',password:crypto.randomUUID()}
assert.deepEqual(await call('load'),{})
const a=await call('signup',{...user,content:blank()})
assert.equal(a.content.records.length,0)
const demo=sample()
assert.equal(total(demo.records.filter(r=>r.date===day()),'km'),5.2)
assert.equal(pace(1938,5.2),'6:13')
assert.equal((await call('save',{content:demo,version:1})).version,2)
await call('save',{content:blank(),version:1},409)
const old=cookie
await call('logout')
cookie=old
assert.deepEqual(await call('load'),{})
await call('signup',{...user,email:'second@example.com',content:blank()})
assert.equal((await call('load')).content.records.length,0)
await call('logout')
await call('login',{...user,password:crypto.randomUUID()},401)
assert.deepEqual((await call('login',user)).content,demo)
await call('logout')
const password=crypto.randomUUID()
const reset=await call('reset',{...user,code:a.recovery,password})
assert.notEqual(reset.recovery,a.recovery)
await call('logout')
await call('login',user,401)
assert.deepEqual((await call('login',{...user,password})).content,demo)
await call('email',{email:'updated@example.com'})
assert.equal((await call('load')).email,'updated@example.com')
console.log('Account creation, saving, stale writes, logout, isolation, login, reset and email change passed.')

// Public Workers use the runner login independently of private host headers.
env.STRIDEX_HOST='cloudflare'
assert.deepEqual(await call('load'),{})
const independent = new Function('env','getChatGPTUser','z',ts.transpile(code,{target:ts.ScriptTarget.ESNext})+';return POST')(env,()=>{throw Error('Do not use private host headers here')},z)
const req=new Request('https://example.com/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'signup',...user,content:blank()})})
assert.equal((await independent(req)).status,200)
assert.deepEqual((await call('login',user)).content,blank())
await call('save',{version:1,content:demo})
assert.deepEqual((await call('load')).content,demo)
delete env.STRIDEX_HOST
assert.deepEqual(await call('load'),{})
console.log('Independent Cloudflare login, storage and host separation passed.')

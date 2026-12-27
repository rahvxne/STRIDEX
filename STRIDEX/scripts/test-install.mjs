import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'

const read = name => fs.readFileSync('dist/client/'+name)
const manifest=JSON.parse(read('manifest.webmanifest'))
assert.equal(manifest.display,'standalone')
assert.equal(manifest.scope,'/')
assert.equal(manifest.start_url,'/')
for(const icon of [...manifest.icons,{src:'/icon-180.png',sizes:'180x180'}]){
  const png=read(icon.src.slice(1))
  assert.equal(png.toString('ascii',1,4),'PNG')
  assert.equal(png.readUInt32BE(16)+'x'+png.readUInt32BE(20),icon.sizes)
}
const events={}
const origin="https://example.com"
const self={location:{origin},addEventListener:(name,fn)=>events[name]=fn}
vm.runInNewContext(read('sw.js').toString(),{self,Response,URL,fetch:async()=>{throw Error('offline')}})
async function dispatch(path,mode,method){
 let result=null
 events.fetch({request:{url:origin+path,mode,method},respondWith:r=>{result=r}})
 return result
}
assert.match(await (await dispatch('/','navigate','GET')).text(),/offline/)
assert.equal(await dispatch('/api/account','cors','POST'),null)
assert.equal(await dispatch('/api/account','navigate','GET'),null)
assert.equal(await dispatch('/','cors','GET'),null)
const pageFile=fs.readdirSync('dist/client/_next/static/chunks').find(n=>n.startsWith('page-'))
const page=read('_next/static/chunks/'+pageFile).toString()
for(const pattern of ['instagram.com/rvhlyn/','github.com/rahvxne','linkedin.com/in/rahvxne/','mailto:rahulsharma.info.work@gmail.com','beforeinstallprompt','Install STRIDEX']){
 assert.ok(page.includes(pattern),pattern)
}
for (const n of [26,22,46])assert.ok(read(n+'.webp').length>10000)
console.log('Verified manifest, PNG dimensions, offline navigation, account exclusions, install handler, links and photographs.')

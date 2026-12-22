import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Miniflare} from 'miniflare'
import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
test('invite, thread, replies, validation and persistence',async t=>{
 const js=await build({entryPoints:['src/index.ts'],bundle:true,format:'esm',external:['cloudflare:workers'],write:false})
 const INVITE=crypto.randomUUID()
 const mf=new Miniflare({modules:true,script:js.outputFiles[0].text,compatibilityDate:'2026-05-15',bindings:{INVITE},d1Databases:['DB']})
 t.after(()=>mf.dispose())
 const db=await mf.getD1Database('DB')
 await db.prepare(readFileSync('schema.sql','utf8')).run()
 const url='https://board.test/api/posts'
 const send=(x,origin='https://board.test')=>mf.dispatchFetch(url,{headers:{Authorization:'Basic '+btoa('dot:'+INVITE),'Content-Type':'application/json',origin},method:x?'POST':'GET',body:JSON.stringify(x)})
 assert.equal((await mf.dispatchFetch(url)).status,401)
 const msg={author:'Test A',title:'Example',kind:'障害報告',body:'Test only',parent:0}
 assert.equal((await send(msg,'https://external.test')).status,400)
 assert.equal((await send(msg)).status,201)
 const reply={...msg,author:'Test B',title:'',parent:1,kind:'同じ症状'}
 assert.equal((await send(reply)).status,201)
 assert.equal((await send({...reply,parent:999})).status,400)
 assert.equal((await send({...reply,kind:'復旧報告'})).status,201)
 assert.deepEqual((await (await send()).json()).map(x=>x.kind),['障害報告','同じ症状','復旧報告'])
})

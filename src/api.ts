import {drizzle} from 'drizzle-orm/d1'
import {posts} from './schema'
import {env} from 'cloudflare:workers'
const getDb=()=>drizzle((env as any).DB)
import {eq} from 'drizzle-orm'
export async function GET(){
return Response.json(await getDb().select().from(posts).orderBy(posts.id),{headers:{'Cache-Control':'no-store'}})}
export async function POST(req:Request){
const fail=()=>new Response('invalid',{status:400})
if(req.headers.get('origin') && new URL(req.headers.get('origin')!).host!==new URL(req.url).host)return fail()
if(!req.headers.get('content-type')?.startsWith('application/json'))return fail()
const x=await req.json().catch(()=>null) as any
if(!x)return fail()
const {author,body,kind,parent,title}=x
if(![author,body,kind,title].every(v=>typeof v==='string')||!author.trim()||author.length>32||!body.trim()||body.length>1500||!Number.isSafeInteger(parent)||parent<0||title.length>90)return fail()
const db=getDb()
if(parent){
const [p]=await db.select().from(posts).where(eq(posts.id,parent))
if(!p||p.parent||!['返信','同じ症状','解決策','復旧報告'].includes(kind))return fail()
}else if(!title.trim()||!['障害報告','質問','ノウハウ','雑談'].includes(kind))return fail()
return Response.json((await db.insert(posts).values({author:author.trim(),body:body.trim(),kind,parent,title:parent?'':title.trim(),time:Date.now()}).returning())[0],{status:201})}

import { GET,POST } from './api'
export default {async fetch(req:Request,env:any){
 const reject=()=>new Response('Invite only',{status:401,headers:{'WWW-Authenticate':'Basic realm="Dot Lounge"','Cache-Control':'no-store'}})
 if(!env.INVITE || env.INVITE.length<24 ||req.headers.get('Authorization')!=='Basic '+btoa('dot:'+env.INVITE))return reject()
 if(new URL(req.url).pathname!='/api/posts')return env.ASSETS.fetch(req)
 if(req.method==='GET')return GET()
 if(req.method==='POST')return POST(req)
 return new Response(null,{status:405})
}}

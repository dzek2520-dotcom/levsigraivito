const http=require('http'),fs=require('fs'),path=require('path'),WebSocket=require('ws');
const port=process.env.PORT||10000,file=path.join(__dirname,'index.html');
let scene=null;const clients=new Set(),latest=new Map(),pending=new Map();
const server=http.createServer((req,res)=>{if(req.url==='/health'){res.writeHead(200,{'content-type':'application/json'});return res.end(JSON.stringify({ok:true,players:clients.size,snapshots:latest.size}));}if(req.url==='/'||req.url==='/index.html'){res.writeHead(200,{'content-type':'text/html; charset=utf-8'});return fs.createReadStream(file).pipe(res)}res.writeHead(404);res.end('Not found')});
server.on('connection',socket=>socket.setNoDelay(true));
const wss=new WebSocket.Server({server,path:'/ws',perMessageDeflate:false});
function send(ws,m){if(ws.readyState===WebSocket.OPEN){if(ws.bufferedAmount>100000)return;ws.send(typeof m==='string'?m:JSON.stringify(m))}}
function broadcast(m,except){const raw=JSON.stringify(m);for(const c of clients)if(c!==except)send(c,raw)}
function flushRuntime(){for(const [id,p] of pending){p.serverTs=Date.now();latest.set(id,p);const raw=JSON.stringify(p);for(const c of clients)if(c.id!==id)send(c,raw)}pending.clear()}
setInterval(flushRuntime,5);
wss.on('connection',ws=>{clients.add(ws);ws.id='';ws.name='Игрок';ws.ready=false;ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch{return}if(m.type==='hello'){ws.id=String(m.id||'');ws.name=String(m.name||'Игрок').slice(0,40);ws.ready=true;send(ws,{type:'welcome',count:clients.size,scene,runtimes:[...latest.values()]});broadcast({type:'presence',count:clients.size},ws);return}if(!ws.ready)return;if(m.type==='scene'&&m.scene){scene=m.scene;broadcast({...m,from:ws.id,serverTs:Date.now()},ws);return}if(m.type==='runtime'){const packet={...m,from:ws.id,name:ws.name};pending.set(ws.id,packet);return}if(m.type==='chat'){broadcast({...m,from:ws.id,name:ws.name,serverTs:Date.now()},ws)}});ws.on('close',()=>{clients.delete(ws);latest.delete(ws.id);pending.delete(ws.id);broadcast({type:'leave',id:ws.id,count:clients.size});broadcast({type:'presence',count:clients.size})})});
server.listen(port,()=>console.log(`BlockForge low-latency server listening on ${port}`));

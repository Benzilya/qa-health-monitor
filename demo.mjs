import {createServer} from "node:http";
export function startDemo(port=4173){
 const server=createServer((req,res)=>{
 const path=new URL(req.url,"http://localhost").pathname;
 const json=(code,data)=>{res.writeHead(code,{"Content-Type":"application/json"});res.end(JSON.stringify(data));};
 if(path==="/api/health")return json(200,{status:"ok",service:"qa-health-demo"});
 if(path.startsWith("/api/"))return json(404,{error:"not_found"});
 if(path==="/"||path==="/about"){res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});res.end('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>QA Health Demo</title><style>body{font:18px system-ui;margin:32px;max-width:680px}a{color:#335eea}</style><main>'+(path==="/"?"<h1>QA Health Demo</h1><p>A tiny smoke-test target.</p><a href='/about'>About</a>":"<h1>About</h1><a href='/'>Home</a>")+'</main></html>');return;}
 res.writeHead(404);res.end("Not found");
 });
 return new Promise((resolve,reject)=>server.once("error",reject).listen(port,"127.0.0.1",()=>resolve(server)));
}

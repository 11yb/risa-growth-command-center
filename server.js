const http = require('http');
const fs = require('fs');
const path = require('path');
const { callGemini } = require('./lib/gemini');
const root = __dirname;
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon'};
function send(res,status,body,type='application/json; charset=utf-8'){res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store'});res.end(typeof body==='string'?body:JSON.stringify(body));}
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/api/chat' && req.method==='POST'){
    let raw='';req.on('data',c=>{raw+=c;if(raw.length>1_000_000)req.destroy();});
    req.on('end',async()=>{try{const body=JSON.parse(raw||'{}');if(!body.question||!body.snapshot)return send(res,400,{error:'Question and snapshot are required.'});const result=await callGemini(body.question,body.snapshot);if(!result)return send(res,503,{error:'GEMINI_API_KEY is not configured. Local analytics copilot is active.'});send(res,200,result);}catch(e){console.error(e.message);send(res,502,{error:'Copilot provider error.'});}});return;
  }
  if(req.method!=='GET'&&req.method!=='HEAD')return send(res,405,{error:'Method not allowed'});
  let pathname=decodeURIComponent(url.pathname);if(pathname==='/')pathname='/index.html';
  const file=path.resolve(root,'.'+pathname);
  if(!file.startsWith(root+path.sep))return send(res,403,{error:'Forbidden'});
  fs.readFile(file,(err,data)=>{if(err)return send(res,404,'Not found','text/plain; charset=utf-8');res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache'});if(req.method==='HEAD')return res.end();res.end(data);});
});
const port=Number(process.env.PORT||3000);server.listen(port,()=>console.log(`CampusFest Growth Command Center running at http://localhost:${port}`));

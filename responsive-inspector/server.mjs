import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const files = new Map([['/',['index.html','text/html']],['/demo.html',['demo.html','text/html']],['/style.css',['style.css','text/css']],['/app.mjs',['app.mjs','text/javascript']],['/overflow.mjs',['overflow.mjs','text/javascript']]]);
createServer(async (req,res) => {
  const entry = files.get(req.url?.split('?')[0]);
  if (!entry || req.method !== 'GET') {res.writeHead(404);res.end('Not found');return;}
  try {const body = await readFile(new URL(entry[0],import.meta.url));res.writeHead(200,{'Content-Type':entry[1]+'; charset=utf-8','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});res.end(body);} catch {res.writeHead(500);res.end('Read error');}
}).listen(5193,'127.0.0.1',()=>console.log('Responsive Inspector: http://127.0.0.1:5193'));

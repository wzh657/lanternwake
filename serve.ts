import {createServer} from 'node:http';
import {createReadStream,statSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('./game',import.meta.url));
const opt=process.argv.indexOf('--port');
const port=opt<0?8080:Number(process.argv[opt+1]);
const mime:Record<string,string>={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
createServer((req,res)=>{
  try {
    const path=decodeURIComponent(new URL(req.url??'/','http://localhost').pathname);
    const file=resolve(root,'.'+path+(path.endsWith('/')?'index.html':''));
    if(!file.startsWith(root+sep)) {res.writeHead(403).end();return;}
    if(!statSync(file).isFile()) throw Error();
    res.writeHead(200,{'content-type':mime[extname(file)]??'application/octet-stream'});
    createReadStream(file).pipe(res);
  } catch {res.writeHead(404).end();}
}).listen(port,'127.0.0.1',()=>console.log('Lanternwake at http://127.0.0.1:'+port));

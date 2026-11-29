import { cpSync, existsSync, mkdirSync, writeFileSync, lstatSync, readdirSync, openSync, readSync, closeSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, INDEX_HTML_MAX_BYTES, GAME_PATH_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const source = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const caps: DossierCaps = {
  text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000,
};
mkdirSync(out, {recursive:true});
cpSync(join(source,'game'), join(out,'game'), {recursive:true});
mkdirSync(join(out,'screenshots'), {recursive:true});
if (existsSync(join(source,'screenshots'))) cpSync(join(source,'screenshots'), join(out,'screenshots'), {recursive:true});
try {
  writeFileSync(join(out,'dossier.json'), buildDossier(out,caps));
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(refusalReport(out,caps,error));
  process.exitCode = 1;
}

function dossierRefusals(dir:string, limits:DossierCaps):string[] {
  const reasons:string[] = [];
  let entries=0, bytes=0;
  function walk(folder:string, prefix:string) {
    for (const name of readdirSync(folder)) {
      const relative=prefix+name, path=join(folder,name), stat=lstatSync(path);
      entries++;
      if (Buffer.byteLength(relative)>(limits.game_path_max_bytes??GAME_PATH_MAX_BYTES)) reasons.push('dossier cap: path too long: game/'+relative);
      if (stat.isDirectory()) walk(path,relative+'/');
      else if (stat.isFile()) bytes+=stat.size;
      else reasons.push('dossier: special file game/'+relative);
    }
  }
  try {
    walk(join(dir,'game'),'');
    const index=lstatSync(join(dir,'game/index.html'));
    if (!index.isFile() || index.size>INDEX_HTML_MAX_BYTES) reasons.push('dossier: game/index.html must be a regular file within its size cap');
  } catch { reasons.push('dossier: game tree or index.html missing or unreadable'); }
  if(entries>(limits.game_max_files??Infinity)) reasons.push('dossier cap: game/ entries: '+entries);
  if(bytes>(limits.game_max_bytes??Infinity)) reasons.push('dossier cap: game/ bytes: '+bytes);
  try {
    const shots=readdirSync(join(dir,'screenshots'),{withFileTypes:true}).filter(e=>e.isFile()&&!e.name.startsWith('.'));
    if(!shots.length) reasons.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    if(shots.length>Math.min(limits.screenshots?.max??Infinity,DOSSIER_MAX_IMAGES)) reasons.push('dossier cap: screenshots/ files: '+shots.length);
    for(const {name} of shots) {
      const path=join(dir,'screenshots',name);
      if(!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) reasons.push('dossier: invalid screenshot name '+name);
      const size=lstatSync(path).size;
      if(size>Math.min(limits.screenshots?.max_bytes??Infinity,DOSSIER_MAX_BYTES)) reasons.push('dossier cap: screenshots/'+name+' is '+size+' bytes');
      const fd=openSync(path,'r'), head=Buffer.alloc(8);
      try {readSync(fd,head,0,8,0);} finally {closeSync(fd);}
      if(head.toString('hex')!=='89504e470d0a1a0a' && head.readUInt16BE()!==0xffd8) reasons.push('dossier: expected PNG or JPEG: '+name);
    }
  } catch { reasons.push('dossier: screenshots/ unreadable'); }
  return reasons;
}
function refusalReport(dir:string, limits:DossierCaps, error:Error):string {
  return ['main.ts: no dossier.json written', ...dossierRefusals(dir,limits),error.message].join('\n');
}

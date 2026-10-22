import {readFile,writeFile,readdir,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
const root='app/static';const files=[];
async function visit(folder){for(const e of await readdir(folder,{withFileTypes:true})){const p=path.join(folder,e.name);if(e.name==='.DS_Store'||e.name.startsWith('._'))continue;if(e.isDirectory())await visit(p);else if(e.isFile()){const b=await readFile(p);files.push({path:p.slice(4),bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')});}else throw Error(`Unsupported static asset ${p}`);}}
await visit(root);files.sort((a,b)=>a.path.localeCompare(b.path));
await writeFile('app/static-manifest.json',JSON.stringify({schema:1,source:'app/static',staticFiles:files.length,files},null,2)+'\n');
console.log(`Sealed ${files.length} current OCI static assets; historical CF export manifest unchanged`);

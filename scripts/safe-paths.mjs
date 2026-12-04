import fs from 'node:fs';
import path from 'node:path';
export function validRelative(value){
 if(!value||value.includes('\\')||value.split('/').some(p=>!p||p==='.'||p==='..'||!/^[a-zA-Z0-9._-]+$/.test(p)))throw new Error('Unsafe relative path');
 return value.split('/');
}
export function safeFile(root,relative){
 const parts=validRelative(relative);let current=path.resolve('.');
 const base=path.resolve(root);for(const part of path.relative(current,base).split(path.sep)){current=path.join(current,part);if(fs.lstatSync(current).isSymbolicLink())throw new Error('Symlink not allowed')}
 for(const part of parts){current=path.join(current,part);if(fs.lstatSync(current).isSymbolicLink())throw new Error('Symlink not allowed')}
 if(!fs.lstatSync(current).isFile()||!fs.realpathSync(current).startsWith(fs.realpathSync(base)+path.sep))throw new Error('Invalid file');return current;
}
export function safeDestination(root,relative){
 const parts=validRelative(relative);const base=path.resolve(root);let current=path.resolve('.');
 for(const part of path.relative(current,base).split(path.sep)){current=path.join(current,part);if(fs.lstatSync(current).isSymbolicLink())throw new Error('Symlink not allowed')}
 for(const part of parts.slice(0,-1)){current=path.join(current,part);try{fs.mkdirSync(current)}catch(e){if(e.code!=='EEXIST')throw e}const st=fs.lstatSync(current);if(st.isSymbolicLink()||!st.isDirectory())throw new Error('Unsafe directory')}
 return path.join(current,parts.at(-1));
}

export function ensureDirectory(relative){let current=path.resolve('.');for(const part of validRelative(relative)){current=path.join(current,part);try{fs.mkdirSync(current)}catch(e){if(e.code!=='EEXIST')throw e}const st=fs.lstatSync(current);if(st.isSymbolicLink()||!st.isDirectory())throw new Error('Unsafe directory')}return current}

import {lstatSync,realpathSync,readFileSync} from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

type ImageInfo={src:string;alt:string;width:number;height:number;file:string;format:string};
const formats=new Set(['jpeg','png','webp','heif']);
export async function imageInfo(image:{src:string;alt:string},owner:string):Promise<ImageInfo>{
 const isNew=image.src.startsWith('/content-media/published/');
 const isOld=image.src.startsWith('/assets/images/');
 if(!isNew&&!isOld)throw new Error(`Image outside allowed directories: ${image.src} in ${owner}`);
 const base=path.resolve(isNew?'content-media/published':'public/assets/images');
 const relative=image.src.slice((isNew?'/content-media/published/':'/assets/images/').length);
 if(!relative||relative.split('/').some(p=>!p||p==='.'||p==='..'||!/^[a-zA-Z0-9._-]+$/.test(p)))throw new Error(`Unsafe image path: ${image.src} in ${owner}`);
 const file=path.join(base,relative);
 try{
  let current=path.resolve('.');
  for(const part of path.relative(current,base).split(path.sep)){current=path.join(current,part);if(lstatSync(current).isSymbolicLink())throw new Error('symlink')}
  current=base;
  for(const part of relative.split('/')){current=path.join(current,part);if(lstatSync(current).isSymbolicLink())throw new Error('symlink')}
  const actual=realpathSync(file),root=realpathSync(base);
  if(!actual.startsWith(root+path.sep)||!lstatSync(file).isFile())throw new Error('unsafe file');
  const data=readFileSync(file);const decoder=sharp(data,{failOn:'error'});const meta=await decoder.metadata();
  if(!meta.format||!formats.has(meta.format)||!meta.width||!meta.height)throw new Error('unsupported image format');
  const ext=path.extname(file).toLowerCase();const extensions:Record<string,string[]>={jpeg:['.jpg','.jpeg'],png:['.png'],webp:['.webp'],heif:['.avif']};if(!extensions[meta.format].includes(ext)||(meta.format==='heif'&&meta.compression!=='av1'))throw new Error('image extension does not match format');
  if(isNew&&(meta.exif||meta.iptc||meta.xmp||meta.orientation))throw new Error('approved image contains metadata; use content:media:approve');
  await decoder.stats();
  const rotated=(meta.orientation||0)>=5&&(meta.orientation||0)<=8;return {...image,file,width:rotated?meta.height:meta.width,height:rotated?meta.width:meta.height,format:meta.format==='heif'?'avif':meta.format};
 }catch(e){throw new Error(`Invalid image ${image.src} in ${owner}: ${e instanceof Error?e.message:String(e)}`)}
}
export type {ImageInfo};

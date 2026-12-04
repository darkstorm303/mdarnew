import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {safeFile,safeDestination} from './safe-paths.mjs';
const args=process.argv.slice(2);const get=name=>{const i=args.indexOf(name);return i<0?undefined:args[i+1]};
try{
 if(!args.includes('--confirm'))throw new Error('Explicit --confirm required after editorial and client consent review');
 const source=get('--source'),output=get('--output')||source;if(!source)throw new Error('Use --source relative/path --output relative/path --confirm');
 const from=safeFile('content-media/private',source);const bytes=fs.readFileSync(from);const image=sharp(bytes,{failOn:'error'});const meta=await image.metadata();await image.stats();
 const formats={jpeg:['.jpg','.jpeg'],png:['.png'],webp:['.webp'],heif:['.avif']};
 if(!meta.format||!formats[meta.format]?.includes(path.extname(source).toLowerCase())||!formats[meta.format]?.includes(path.extname(output).toLowerCase())||!meta.width||!meta.height||(meta.pages||1)>1||(meta.format==='heif'&&meta.compression!=='av1'))throw new Error('Invalid or unsupported image, extension or dimensions');
 const format=meta.format==='heif'?'avif':meta.format;
 const clean=await sharp(bytes,{failOn:'error'}).rotate().toFormat(format).toBuffer();const check=await sharp(clean).metadata();if(check.exif||check.xmp||check.iptc||check.orientation)throw new Error('Metadata stripping failed');
 const target=safeDestination('content-media/published',output);fs.writeFileSync(target,clean,{flag:'wx'});
 console.log(`Approved image: /content-media/published/${output} (${check.width}x${check.height}); source retained privately.`);
}catch(e){console.error(e.message);process.exitCode=1}

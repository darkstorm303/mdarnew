import type {APIRoute} from 'astro';
import {readFile} from 'node:fs/promises';
import {content} from '../../utils/content';
export async function getStaticPaths(){
 const registry=await content();
 return [...registry.images.values()].filter(im=>im.src.startsWith('/content-media/published/')).map(im=>({params:{path:im.src.slice('/content-media/'.length)},props:{im}}));
}
export const GET:APIRoute=async ({props})=>{
 const {im}=props;const mime=im.format==='jpeg'?'jpeg':im.format;
 return new Response(new Uint8Array(await readFile(im.file)),{headers:{'Content-Type':`image/${mime}`}});
};

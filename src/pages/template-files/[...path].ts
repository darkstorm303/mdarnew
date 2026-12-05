import type {APIRoute} from 'astro';
import {readFile} from 'node:fs/promises';
import {content} from '../../utils/content';
export async function getStaticPaths(){const registry=await content();return [...registry.templateFiles].map(([id,info])=>({params:{path:`${id}.xlsx`},props:{info}}))}
export const GET:APIRoute=async ({props})=>new Response(new Uint8Array(await readFile(props.info.file)),{headers:{'Content-Type':props.info.mime}});

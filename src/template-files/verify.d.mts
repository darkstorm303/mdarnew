export interface TemplateFileMeta {id:string;name:string;format:string;mime:string;size:number;sha256:string}
export function verifyTemplateFile(root:string,meta:TemplateFileMeta):Promise<{file:string;size:number;sha256:string;mime:string}>;

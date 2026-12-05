// Validate first, then indent the original tokens so numeric lexemes are never rounded.
export function formatJSON(raw){
 const s=String(raw??'');if(!s.trim()||s.length>200000)throw new Error('أدخل JSON غير فارغ حتى 200 ألف محرف.');
 try{JSON.parse(s)}catch{throw new Error('صيغة JSON غير صالحة؛ تحقق من الأقواس والفواصل وعلامات الاقتباس.')}
 let out='',depth=0,quoted=false,escape=false;
 const indent=()=> '  '.repeat(depth);
 for(let i=0;i<s.length;i++){const c=s[i];if(quoted){out+=c;if(escape)escape=false;else if(c==='\\')escape=true;else if(c==='"')quoted=false;continue}if(c==='"'){quoted=true;out+=c}else if(c==='{'||c==='['){out+=c;depth++;let j=i+1;while(/\s/.test(s[j]||'')&&j<s.length)j++;if(s[j]!=='}'&&s[j]!==']')out+='\n'+indent()}else if(c==='}'||c===']'){depth--;let j=i-1;while(j>=0&&/\s/.test(s[j]))j--;if(s[j]!=='{'&&s[j]!=='[')out+='\n'+indent();out+=c}else if(c===',')out+=',\n'+indent();else if(c===':')out+=': ';else if(!/\s/.test(c))out+=c}
 return out;
}
export function run(fd){return formatJSON(fd.get('text'))}

// Preserve original number/string lexemes. Never evaluate JSON as code.
export const JSON_INPUT_LIMIT=60000,JSON_DEPTH_LIMIT=32,JSON_OUTPUT_LIMIT=400000;
export function formatJSON(raw,mode='pretty'){
 const s=String(raw??'');if(!s.trim()||s.length>JSON_INPUT_LIMIT)throw new Error('أدخل JSON غير فارغ حتى 60 ألف محرف.');if(!['pretty','minify'].includes(mode))throw new Error('اختر نمطاً صالحاً.');
 let quoted=false,escape=false,depth=0;for(const c of s){if(quoted){if(escape)escape=false;else if(c==='\\')escape=true;else if(c==='"')quoted=false}else if(c==='"')quoted=true;else if(c==='{'||c==='['){if(++depth>JSON_DEPTH_LIMIT)throw new Error('تجاوز عمق التداخل الحد الأقصى 32.')}else if(c==='}'||c===']')depth--}
 try{JSON.parse(s)}catch{throw new Error('صيغة JSON غير صالحة؛ تحقق من الأقواس والفواصل وعلامات الاقتباس.')}
 let out=[],size=0;depth=0;quoted=false;escape=false;const add=t=>{size+=t.length;if(size>JSON_OUTPUT_LIMIT)throw new Error('حجم النتيجة أكبر من الحد المسموح.');out.push(t)};const indent=()=> '  '.repeat(depth),pretty=mode==='pretty';
 for(let i=0;i<s.length;i++){const c=s[i];if(quoted){add(c);if(escape)escape=false;else if(c==='\\')escape=true;else if(c==='"')quoted=false;continue}if(c==='"'){quoted=true;add(c)}else if(c==='{'||c==='['){add(c);depth++;let j=i+1;while(j<s.length&&/[ \t\r\n]/.test(s[j]))j++;if(pretty&&s[j]!=='}'&&s[j]!==']')add('\n'+indent())}else if(c==='}'||c===']'){depth--;let j=i-1;while(j>=0&&/[ \t\r\n]/.test(s[j]))j--;if(pretty&&s[j]!=='{'&&s[j]!=='[')add('\n'+indent());add(c)}else if(c===',')add(pretty?',\n'+indent():',');else if(c===':')add(pretty?': ':':');else if(!/[ \t\r\n]/.test(c))add(c)}
 return out.join('');
}
export function run(fd){return formatJSON(fd.get('text'))}

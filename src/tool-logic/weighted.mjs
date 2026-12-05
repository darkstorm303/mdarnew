import {decimal} from './number-input.mjs';
export const MAX_ROWS=50;
/** Return unrounded percentages. Display rounding belongs to the caller. */
export function weightedDetails(rows){
 if(!Array.isArray(rows)||rows.length<1||rows.length>MAX_ROWS)throw new Error('أدخل من صف واحد إلى 50 صفاً.');
 let weight=0,total=0;
 const details=rows.map((row,index)=>{
  if(!Array.isArray(row)||row.length!==3)throw new Error(`الصف ${index+1}: أدخل الدرجة والحد الأقصى والوزن.`);
  let score,max,w;
  try{[score,max,w]=row.map(decimal)}catch{throw new Error(`الصف ${index+1}: أدخل الأرقام الثلاثة؛ الدرجة المفقودة ليست صفراً.`)}
  if(max<=0||max>1e9)throw new Error(`الصف ${index+1}: الدرجة القصوى يجب أن تكون أكبر من صفر ولا تتجاوز ملياراً.`);
  if(score<0||score>max)throw new Error(`الصف ${index+1}: الدرجة يجب أن تكون بين صفر والدرجة القصوى.`);
  if(w<0||w>100)throw new Error(`الصف ${index+1}: الوزن يجب أن يكون بين صفر و100.`);
  const percentage=score/max*100,contribution=score/max*w;
  weight+=w;total+=contribution;
  return {percentage,contribution};
 });
 // Compensate for binary floating point summation; not a display rounding rule.
 if(Math.abs(weight-100)>1e-8)throw new Error('يجب أن يكون مجموع الأوزان 100%.');
 return {weight,total,details};
}
export function weighted(rows){return weightedDetails(rows).total}
export function run(fd){const text=String(fd.get('rows')??'').trim();if(!text||text.length>10000)throw new Error('أدخل صفاً واحداً على الأقل.');const rows=text.split(/\r?\n/).map(line=>line.split(/[;؛]/));return `النتيجة الموزونة: ${Number(weighted(rows).toFixed(4))}%`}

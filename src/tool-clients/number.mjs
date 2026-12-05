import {convertNumber} from '../tool-logic/number.mjs';
export function example(form){form.elements.namedItem('value').value='FF';form.elements.namedItem('base').value='16'}
export function calculate(fd){const x=convertNumber(fd.get('value'),fd.get('base'));return `ثنائي: ${x.binary}\nثماني: ${x.octal}\nعشري: ${x.decimal}\nسداسي عشر: ${x.hex}`}

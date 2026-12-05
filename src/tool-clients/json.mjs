import {formatJSON} from '../tool-logic/json.mjs';
export function example(form){form.elements.namedItem('text').value='{"رسالة":"مرحبا","عدد":9007199254740993}'}
export function calculate(fd){return formatJSON(fd.get('text'),String(fd.get('mode')))}

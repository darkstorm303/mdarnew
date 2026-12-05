import {convertUnit} from '../tool-logic/units.mjs';
export function example(form){form.elements.namedItem('value').value='0';form.elements.namedItem('from').value='C';form.elements.namedItem('to').value='F'}
export function calculate(fd){const x=convertUnit(fd.get('value'),String(fd.get('from')),String(fd.get('to')));return `النتيجة: ${Number(x.toPrecision(12))} ${fd.get('to')}`}

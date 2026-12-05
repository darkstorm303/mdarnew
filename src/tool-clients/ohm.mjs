import {ohm} from '../tool-logic/ohm.mjs';
export function example(form){form.elements.namedItem('target').value='I';form.elements.namedItem('voltage').value='12';form.elements.namedItem('resistance').value='6'}
export function calculate(fd){const x=ohm(String(fd.get('target')),{V:fd.get('voltage'),I:fd.get('current'),R:fd.get('resistance')},{V:String(fd.get('voltageUnit')),I:String(fd.get('currentUnit')),R:String(fd.get('resistanceUnit'))});return `${x.target} = ${Number(x.value.toPrecision(12))} ${x.unit}`}

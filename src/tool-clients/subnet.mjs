import {subnetDetails} from '../tool-logic/subnet.mjs';
export function example(form){form.elements.namedItem('address').value='192.168.1.129';form.elements.namedItem('prefix').value='24'}
export function calculate(fd){const x=subnetDetails(fd.get('address'),fd.get('prefix'));return `الشبكة: ${x.network}/${x.prefix}\nالقناع: ${x.mask}\nWildcard: ${x.wildcard}\nالقناع ثنائياً: ${x.binaryMask}\nآخر عنوان: ${x.last}\nالبث: ${x.broadcast??'لا ينطبق في هذا النموذج'}\nأول مضيف: ${x.firstHost}\nآخر مضيف: ${x.lastHost}\nالعناوين: ${x.addresses}\nالمضيفون: ${x.hosts}\n${x.notice}`}

// IDs and identity are code-owned; frontmatter cannot define import paths.
import {ohm} from '../tool-logic/ohm.mjs';
import {convertUnit} from '../tool-logic/units.mjs';
import {subnetDetails} from '../tool-logic/subnet.mjs';
import {convertNumber} from '../tool-logic/number.mjs';
import {formatJSON} from '../tool-logic/json.mjs';
import {weightedDetails} from '../tool-logic/weighted.mjs';
export const toolImplementations = {
 'ohm-law': {calculate:ohm,uid:'tool-ohm-law',slug:'ohm-law',strategicId:'T-17'},
 'unit-converter': {calculate:convertUnit,uid:'tool-unit-converter',slug:'unit-converter',strategicId:'T-18'},
 'subnet-calculator': {calculate:subnetDetails,uid:'tool-subnet-calculator',slug:'subnet-calculator',strategicId:'T-09'},
 'number-converter': {calculate:convertNumber,uid:'tool-number-converter',slug:'number-converter',strategicId:'T-10'},
 'json-formatter': {calculate:formatJSON,uid:'tool-json-formatter',slug:'json-formatter',strategicId:'T-11'},
 'weighted-grades': {calculate:weightedDetails, uid:'tool-weighted-grades',slug:'weighted-grades',strategicId:'T-02'}
} as const;
export function implementation(id:string){return Object.hasOwn(toolImplementations,id)?toolImplementations[id as keyof typeof toolImplementations]:undefined}

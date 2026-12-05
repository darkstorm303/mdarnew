// Explicit imports are kept on the tool route so other pages do not load tool scripts.
import Ohm from './Ohm.astro';
import Units from './Units.astro';
import Subnet from './Subnet.astro';
import NumberTool from './Number.astro';
import Json from './Json.astro';
import WeightedGrades from './WeightedGrades.astro';
import type {toolImplementations} from '../../config/tool-implementations';
export const toolComponents = {'weighted-grades': WeightedGrades,'subnet-calculator':Subnet,'number-converter':NumberTool,'json-formatter':Json,'ohm-law':Ohm,'unit-converter':Units} satisfies Record<keyof typeof toolImplementations, typeof WeightedGrades>;
export function toolComponent(id:string){return Object.hasOwn(toolComponents,id)?toolComponents[id as keyof typeof toolComponents]:undefined}

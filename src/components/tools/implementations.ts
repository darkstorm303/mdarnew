// Explicit imports are kept on the tool route so other pages do not load tool scripts.
import WeightedGrades from './WeightedGrades.astro';
import type {toolImplementations} from '../../config/tool-implementations';
export const toolComponents = {'weighted-grades': WeightedGrades} satisfies Record<keyof typeof toolImplementations, typeof WeightedGrades>;
export function toolComponent(id:string){return Object.hasOwn(toolComponents,id)?toolComponents[id as keyof typeof toolComponents]:undefined}

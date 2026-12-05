import type { DysonStyle } from '../laboratory/dyson/dyson-laboratory-design';
import { dysonHash } from './system-scene-dyson';

export interface DysonShipDesignInput {
  readonly id: string;
  readonly lineage: DysonStyle;
  readonly tier: 'ADVANCED'|'VERY_ADVANCED';
  readonly structure: 'SPHERE'|'RING';
  readonly mission?: 'CONSTRUCTION'|'PASSENGER';
}
export interface DysonShipDesign {
  readonly lineage: DysonStyle;
  readonly variant: 0|1|2;
  readonly refined: boolean;
  readonly mission?: 'CONSTRUCTION'|'PASSENGER';
}
/** The stable ship identity already contains the founder species and origin.
 * Bound the catalogue to 18 designs so compatible vessels can share batches. */
export function resolveDysonShipDesign(input:DysonShipDesignInput):DysonShipDesign {
  const mission = input.mission ?? 'CONSTRUCTION';
  const channel = mission==='PASSENGER' ? `COLHUB.1/${input.structure}/passenger` : `DYSON.6-HF3/${input.structure}/hull`;
  const variant = (dysonHash(input.id,channel)%3) as 0|1|2;
  return {lineage:input.lineage,variant,refined:input.tier==='VERY_ADVANCED',mission};
}
export function dysonShipDesignKey(design:DysonShipDesign):string {
  return `${design.lineage}:${design.variant}:${Number(design.refined)}:${design.mission??'CONSTRUCTION'}`;
}

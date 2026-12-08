/** Retain the canonical world-relative horizontal coordinates and the original
 * vertical construction lift. This delta reconciles legacy parcel datums;
 * it does not claim that their underlying global geology is already unified. */
export function surfaceSupportDatumDelta39(canonical:number,visible:number,radius:number):number|null {
 if(![canonical,visible,radius].every(Number.isFinite)||radius<=0)return null;
 const delta=visible-canonical;
 return Math.abs(delta)<=radius*.04?delta:null;
}

/** Preserve the original structural type. Return null if the current parcel
 * cannot support the deck without submerging it or inverting the columns. */
export function surfaceSupportBottom39(top:number,ground:number,water:number|null,floating:boolean,footprint:number):number|null {
 if(![top,ground,footprint].every(Number.isFinite)||footprint<=0||water!==null&&!Number.isFinite(water))return null;
 if(floating&&(water===null||ground>=water))return null;
 if(water!==null&&water>=top)return null;
 const bottom=floating?Math.max(ground-footprint*.008,water!-footprint*.65):ground-footprint*.008;
 return bottom<top?bottom:null;
}

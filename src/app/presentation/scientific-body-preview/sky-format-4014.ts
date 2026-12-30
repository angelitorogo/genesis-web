const valid=(value:number|null|undefined):value is number=>typeof value==='number'&&Number.isFinite(value);
const unresolved='No resuelto';
const number=(n:number,digits=1)=>n.toLocaleString('es-ES',{maximumFractionDigits:digits});
export function skyDuration401(hours:number|null):string {
  if(!valid(hours)||hours<0)return unresolved;
  if(hours===0)return '0 s';
  if(hours<1/60)return `${number(hours*3600,3)} s`;
  if(hours>=1e7)return `${number(hours/24,0)} días de 24 h`;
  const minutes=Math.round(hours*60),h=Math.floor(minutes/60),m=minutes%60;
  return [h?`${number(h,0)} h`:'',m?`${m} min`:''].filter(Boolean).join(' ')||`${number(hours*3600,3)} s`;
}

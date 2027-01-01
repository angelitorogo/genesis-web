/** Viewport-relative placement, independent of the scrolling fiche or grid. */
export function fieldInfoPosition(anchor: {left:number;right:number;top:number;bottom:number},
  popup: {width:number;height:number}, viewport: {width:number;height:number}): {left:number;top:number} {
  const margin=8, gap=6;
  const left=Math.max(margin,Math.min((anchor.left+anchor.right-popup.width)/2,viewport.width-popup.width-margin));
  const below=viewport.height-anchor.bottom-margin-gap;
  const above=anchor.top-margin-gap;
  const preferred=popup.height<=below||below>=above?anchor.bottom+gap:anchor.top-gap-popup.height;
  return {left,top:Math.max(margin,Math.min(preferred,viewport.height-popup.height-margin))};
}

import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, inject, input, OnDestroy, viewChild } from '@angular/core';
import { fieldInfoPosition } from './genesis-field-info-position';

let nextInfoId=0;

/** A field's existing scientific note, not a second source of scientific data. */
@Component({
  selector:'genesis-field-info', standalone:true, changeDetection:ChangeDetectionStrategy.OnPush,
  template:`<button #trigger type="button" class="info-trigger" [attr.aria-label]="'Información sobre '+label()"
    [attr.aria-describedby]="tooltipId" (pointerenter)="enter($event)" (pointerleave)="leave()"
    (focus)="focus()" (blur)="blur()" (click)="toggle($event)"><span aria-hidden="true">i</span></button>
    <span #tip class="info-tooltip" [id]="tooltipId" role="tooltip" popover="manual" hidden
      (pointerenter)="cancelClose()" (pointerleave)="leave()">{{note()}}</span>`,
  styles:[`
    :host{display:inline-flex;align-items:center;vertical-align:middle;margin-inline-start:.35rem;line-height:1;text-transform:none;letter-spacing:normal}
    .info-trigger{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:1.55rem;height:1.55rem;padding:0;border:0;background:transparent;color:var(--genesis-color-primary,#7bd6ef);cursor:help;touch-action:manipulation;font:600 .72rem/1 system-ui,sans-serif;flex:none}
    .info-trigger span{display:grid;place-items:center;width:1.05rem;height:1.05rem;border:1px solid currentColor;border-radius:50%;box-sizing:border-box}
    .info-trigger:hover span,.info-trigger:focus-visible span{background:rgba(106,215,255,.16)}
    .info-trigger:focus-visible{outline:2px solid currentColor;outline-offset:1px;border-radius:50%}
    .info-tooltip{position:fixed;inset:auto;margin:0;box-sizing:border-box;width:max-content;max-width:min(24rem,calc(100vw - 16px));max-height:calc(100vh - 16px);overflow:auto;z-index:2000;padding:.65rem .8rem;border:1px solid #416579;border-radius:.5rem;background:#111c29;color:#e3edf5;box-shadow:0 6px 24px #0009;text-align:start;white-space:normal;overflow-wrap:anywhere;font:400 .82rem/1.5 system-ui,sans-serif;text-transform:none;letter-spacing:normal;pointer-events:auto}
    .info-tooltip[hidden]{display:none!important}
  `],
})
export class GenesisFieldInfo implements OnDestroy {
  readonly label=input.required<string>();
  readonly note=input.required<string>();
  readonly tooltipId=`genesis-field-info-${++nextInfoId}`;
  private readonly trigger=viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly tip=viewChild.required<ElementRef<HTMLElement>>('tip');
  private readonly doc=inject(DOCUMENT);
  private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
  private activeTip:HTMLElement|null=null;
  private pinned=false;
  private focused=false;
  private timer:ReturnType<typeof setTimeout>|undefined;

  enter(event:PointerEvent):void {if(event.pointerType!=='touch')this.show();}
  focus():void {this.focused=true;this.show();}
  blur():void {this.focused=false;this.close();}
  toggle(event:MouseEvent):void {
    event.stopPropagation();
    if(this.pinned){this.close();return;}
    this.pinned=true;this.show();
  }
  cancelClose():void {if(this.timer!==undefined){clearTimeout(this.timer);this.timer=undefined;}}
  leave():void {
    this.cancelClose();
    if(!this.pinned&&!this.focused)this.timer=setTimeout(()=>this.close(),150);
  }
  private show():void {
    this.cancelClose();
    if(this.activeTip)return;
    const tip=this.tip().nativeElement;
    tip.hidden=false;
    // Native top layer avoids clipping by the fiche's scrolling containers.
    if(typeof tip.showPopover==='function')tip.showPopover();
    this.activeTip=tip;
    this.place();
    this.doc.addEventListener('pointerdown',this.outside,true);
    this.doc.addEventListener('keydown',this.key,true);
    this.doc.addEventListener('scroll',this.scroll,true);
    this.doc.defaultView?.addEventListener('resize',this.close);
  }
  private place():void {
    const tip=this.tip().nativeElement,anchor=this.trigger().nativeElement.getBoundingClientRect();
    const viewport={width:this.doc.documentElement.clientWidth,height:this.doc.documentElement.clientHeight};
    const position=fieldInfoPosition(anchor,tip.getBoundingClientRect(),viewport);
    tip.style.left=`${position.left}px`;tip.style.top=`${position.top}px`;
  }
  private readonly outside=(event:Event):void=>{if(!event.composedPath().includes(this.host.nativeElement))this.close();};
  private readonly key=(event:KeyboardEvent):void=>{if(event.key==='Escape')this.close();};
  private readonly scroll=(event:Event):void=>{if(!this.activeTip||!event.composedPath().includes(this.activeTip))this.close();};
  private readonly close=():void=>{
    this.cancelClose();this.pinned=false;
    const tip=this.activeTip;
    if(!tip)return;
    if(tip.isConnected&&typeof tip.hidePopover==='function')tip.hidePopover();
    tip.hidden=true;this.activeTip=null;
    this.doc.removeEventListener('pointerdown',this.outside,true);
    this.doc.removeEventListener('keydown',this.key,true);
    this.doc.removeEventListener('scroll',this.scroll,true);
    this.doc.defaultView?.removeEventListener('resize',this.close);
  };
  ngOnDestroy():void {this.close();}
}

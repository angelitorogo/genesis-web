import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { GenesisFieldInfo } from './genesis-field-info';
import { fieldInfoPosition } from './genesis-field-info-position';

@Component({standalone:true,imports:[GenesisFieldInfo],template:`
  <dl>@for(field of fields;track field.label){<div><dt>{{field.label}}
    @if(field.note;as note){<genesis-field-info [label]="field.label" [note]="note" />}
    </dt><dd>{{field.value}}</dd></div>}</dl>`})
class FicheFixture {
  fields=[{label:'Campo magnético',value:'45 %',note:'Índice adimensional; no equivale a teslas.'},
    {label:'Radio',value:'7000 km',note:null},
    {label:'Magnetopausa',value:'No determinada',note:'Transporte de partículas no resuelto.'}];
}

describe('41.9-HF1 · aclaraciones científicas bajo demanda',()=>{
  it('conserva los datos y las aclaraciones exactas, sin icono para campos sin nota',()=>{
    const fixture=TestBed.createComponent(FicheFixture);fixture.detectChanges();
    const el=fixture.nativeElement as HTMLElement;
    const buttons=Array.from(el.querySelectorAll('button'));
    const tips=Array.from(el.querySelectorAll<HTMLElement>('[role="tooltip"]'));
    expect(buttons).toHaveLength(2);expect(tips).toHaveLength(2);
    expect(tips.every(t=>t.hidden)).toBe(true);
    expect(tips[0]!.textContent).toBe(fixture.componentInstance.fields[0]!.note);
    expect(tips[1]!.textContent).toBe(fixture.componentInstance.fields[2]!.note);
    expect(tips[0]!.id).not.toBe(tips[1]!.id);
    expect(buttons[0]!.getAttribute('aria-describedby')).toBe(tips[0]!.id);
    expect(buttons[0]!.getAttribute('aria-label')).toBe('Información sobre Campo magnético');
    expect(Array.from(el.querySelectorAll('dd')).map(d=>d.textContent)).toEqual(['45 %','7000 km','No determinada']);
    fixture.destroy();
  });
  it('abre al pasar el puntero y permite moverlo al tooltip antes de cerrar',()=>{
    vi.useFakeTimers();
    const fixture=TestBed.createComponent(FicheFixture);fixture.detectChanges();
    const el=fixture.nativeElement as HTMLElement,button=el.querySelector('button')!,tip=el.querySelector<HTMLElement>('[role="tooltip"]')!;
    try{
      button.dispatchEvent(new Event('pointerenter'));expect(tip.hidden).toBe(false);
      button.dispatchEvent(new Event('pointerleave'));
      tip.dispatchEvent(new Event('pointerenter'));vi.advanceTimersByTime(200);expect(tip.hidden).toBe(false);
      tip.dispatchEvent(new Event('pointerleave'));vi.advanceTimersByTime(200);expect(tip.hidden).toBe(true);
    }finally{fixture.destroy();vi.useRealTimers();}
  });
  it('permite foco, Escape, toque/clic, segundo clic y cierre exterior',()=>{
    const fixture=TestBed.createComponent(FicheFixture);fixture.detectChanges();
    const el=fixture.nativeElement as HTMLElement,button=el.querySelector('button')!,tip=el.querySelector<HTMLElement>('[role="tooltip"]')!;
    button.dispatchEvent(new Event('focus'));expect(tip.hidden).toBe(false);
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));expect(tip.hidden).toBe(true);
    button.click();expect(tip.hidden).toBe(false);button.click();expect(tip.hidden).toBe(true);
    button.click();expect(tip.hidden).toBe(false);
    document.body.dispatchEvent(new Event('pointerdown',{bubbles:true}));expect(tip.hidden).toBe(true);
    button.click();expect(tip.hidden).toBe(false);fixture.destroy();
    expect(tip.hidden).toBe(true);
  });
  it('sitúa las aclaraciones dentro del viewport en los bordes y en móvil',()=>{
    expect(fieldInfoPosition({left:150,right:170,top:50,bottom:70},{width:120,height:60},{width:400,height:300})).toEqual({left:100,top:76});
    expect(fieldInfoPosition({left:370,right:390,top:265,bottom:285},{width:150,height:80},{width:400,height:300})).toEqual({left:242,top:179});
    expect(fieldInfoPosition({left:0,right:20,top:0,bottom:20},{width:250,height:60},{width:320,height:400})).toEqual({left:8,top:26});
  });
});

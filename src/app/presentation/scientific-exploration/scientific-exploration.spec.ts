import {TestBed} from '@angular/core/testing';
import {signal} from '@angular/core';
import {provideRouter} from '@angular/router';
import {describe,it,expect,vi} from 'vitest';
import {ScientificExploration} from './scientific-exploration';
import {ScientificMilestonesService} from './scientific-milestones-4113-hf1.service';
import type {StoredMilestone} from './scientific-milestones-4113-hf1.store';
describe('41.13-HF2/HF4 · página de hitos científicos',()=>{
  it('presenta únicamente récords y categorías; reacciona al registro persistido',async()=>{
    const records=signal<readonly StoredMilestone[]>([]);const service={records,galaxies:signal([{index:'0',title:'Elixisis',stateCode:5}]),universeRef:signal('test'),hasUniverse:signal(true),
      progress:signal({completed:1,published:1,expected:2,examined:1,total:2,partial:0,failed:0,pending:0,current:''}),paused:signal(false),busy:signal(false),error:signal(''),refresh:vi.fn(),setPaused:vi.fn()};
    await TestBed.configureTestingModule({imports:[ScientificExploration],providers:[provideRouter([]),{provide:ScientificMilestonesService,useValue:service}]}).compileComponents();
    const fixture=TestBed.createComponent(ScientificExploration);fixture.detectChanges();const element=fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Hitos científicos');expect(element.textContent).not.toContain('Comparador');expect(element.textContent).not.toContain('Mundos extraordinarios');
    expect(element.textContent).not.toContain('CT-0');expect(element.textContent).not.toContain('FRAGMENTOS COMPROBADOS');
    expect(element.textContent).toContain('RÉCORDS DISPONIBLES');
    expect(element.querySelector('.summary-grid > div:nth-child(2) strong')?.textContent?.trim()).toBe('0');
    records.set([{id:'g',scope:'u',revision:'r',definitionId:'galaxies:diameter:max',ownerId:'0',title:'Elixisis',galaxyIndex:'0',value:149068.946533,recordedAt:100,resolved:1,action:{label:'Abrir',route:['/galaxies','0']}}]);fixture.detectChanges();
    const galaxyCard=element.querySelector('.record-card')!;
    expect(galaxyCard.querySelector('.record-value')?.textContent).toBe('149.068,95 años luz');
    expect(galaxyCard.querySelector('.record-value')?.getAttribute('title')).toBe('149.068,946533 años luz');
    expect(galaxyCard.querySelector('genesis-field-info [role=tooltip]')?.textContent).toContain('Vía Láctea');
    expect(galaxyCard.querySelector('genesis-field-info [role=tooltip]')?.textContent).toContain('100.000 años luz');
    expect(galaxyCard.querySelectorAll('h3').length).toBe(1);expect(galaxyCard.textContent?.match(/Elixisis/g)?.length).toBe(1);
    expect(element.querySelector('.summary-grid > div:nth-child(2) strong')?.textContent?.trim()).toBe('1');
    fixture.componentInstance.select('planets');records.set([{id:'1',scope:'u',revision:'r',definitionId:'planets:mass:max',ownerId:'p',title:'Planeta A',galaxyIndex:'0',value:10,recordedAt:100,resolved:1,action:{label:'Abrir',route:['/system','0','0','0','planet','0']}}]);fixture.detectChanges();
    expect(element.querySelector('.record-card genesis-field-info [role=tooltip]')?.textContent).toContain('M⊕ = masa de la Tierra');
    expect(element.textContent).toContain('Planeta A');expect(element.textContent).toContain('10 M⊕');expect(element.querySelectorAll('[data-testid="milestone-card"]').length).toBeGreaterThan(10);
    (element.querySelector('[data-testid="milestones-pause"]') as HTMLButtonElement).click();expect(service.setPaused).toHaveBeenCalledWith(true);expect(service.refresh).toHaveBeenCalled();fixture.destroy();
  });
  it('separa la cobertura científica del estado y conserva los ganadores al cambiar de estado',async()=>{
    const initial={completed:2,published:2,expected:3,examined:10,total:10,partial:1,failed:2,pending:0,current:''};
    const winner:StoredMilestone={id:'g',scope:'u',revision:'r',definitionId:'galaxies:diameter:max',ownerId:'0',title:'Elixisis',galaxyIndex:'0',value:149068.946533,recordedAt:100,resolved:1,action:{label:'Abrir',route:['/galaxies','0']}};
    const records=signal<readonly StoredMilestone[]>([winner]);
    const service={records,galaxies:signal([{index:'0',title:'Elixisis',stateCode:5}]),universeRef:signal('test'),hasUniverse:signal(true),
      progress:signal(initial),paused:signal(false),busy:signal(false),error:signal(''),refresh:vi.fn(),setPaused:vi.fn()};
    await TestBed.configureTestingModule({imports:[ScientificExploration],providers:[provideRouter([]),{provide:ScientificMilestonesService,useValue:service}]}).compileComponents();
    const fixture=TestBed.createComponent(ScientificExploration);const element=fixture.nativeElement as HTMLElement;
    const status=()=>{fixture.detectChanges();return element.querySelector('[data-testid="milestones-update-status"]')?.textContent?.trim();};
    expect(status()).toBe('Actualizado');
    expect(element.querySelector('[data-testid="milestones-coverage"]')).not.toBeNull();
    expect(element.querySelectorAll('.record-card')[1]?.textContent).toContain('No determinado');
    service.progress.set({...initial,pending:1});expect(status()).toBe('Pendiente');
    service.progress.set({...initial,completed:1});expect(status()).toBe('Pendiente');
    service.busy.set(true);expect(status()).toBe('Actualizando');
    service.paused.set(true);expect(status()).toBe('Pausado');
    service.error.set('Error de prueba');expect(status()).toBe('Error');
    service.error.set('');service.paused.set(false);service.busy.set(false);service.progress.set(initial);
    expect(status()).toBe('Actualizado');
    expect(service.records()[0]).toBe(winner);
    expect(element.querySelector('.record-value')?.textContent).toBe('149.068,95 años luz');
    expect(element.querySelector('.record-value')?.getAttribute('title')).toBe('149.068,946533 años luz');
    fixture.destroy();
  });
});

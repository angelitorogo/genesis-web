import {ChangeDetectionStrategy,Component,computed,input} from '@angular/core';
import type {Vida9BiologyRecord} from '../../domain/life/vida9-biology-exploration';
import type {Vida2WorldAssessment} from '../../simulation/life/life-plausibility-engine-vida2';
import {GenesisFieldInfo} from '../../ui/components/genesis-field-info/genesis-field-info';
import {colonization4111,type ColonialEnvironment4111} from './colonization-4111';
@Component({selector:'app-colonization-4111-panel',standalone:true,imports:[GenesisFieldInfo],changeDetection:ChangeDetectionStrategy.OnPush,
  styles:[`:host{display:block;min-width:0;margin:.65rem 0}details{border:1px solid rgba(106,215,255,.22);border-radius:8px;padding:.65rem}summary{cursor:pointer;font-weight:600}dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:.5rem}dl>div{border:1px solid rgba(106,215,255,.18);border-radius:8px;padding:.6rem;min-width:0}dt{font-size:.76rem;color:var(--genesis-color-text-muted,#b4becb)}dd{margin:0;font-weight:600;overflow-wrap:anywhere}ul{padding-left:1.25rem}li{margin:.3rem 0}h4{margin:.7rem 0}`],
  template:`<details data-testid="colonization-4111"><summary>Coherencia civilizatoria y colonial: {{report().status}}</summary>
    <dl>@for (item of report().fields; track item.label) {<div><dt>{{item.label}}<genesis-field-info [label]="item.label" [note]="item.note"/></dt><dd>{{item.value}}</dd></div>}</dl>
    @for (colony of report().colonies;track $index) {<details><summary>Colonia {{$index+1}} · Compatibilidad ambiental del hábitat</summary><dl>@for (item of colony.fields;track item.label){<div><dt>{{item.label}}<genesis-field-info [label]="item.label" [note]="item.note"/></dt><dd>{{item.value}}</dd></div>}</dl></details>}
    @if (report().findings.length) {<ul>@for (f of report().findings;track f.id){<li>{{f.severity==='ERROR'?'Revisión':f.severity==='LIMITATION'?'Limitación':'Información'}}: {{f.title}}<genesis-field-info [label]="f.title" [note]="f.explanation"/></li>}</ul>}
  </details>`})
export class Colonization4111Panel {
  readonly record=input.required<Vida9BiologyRecord>();
  readonly assessment=input<Vida2WorldAssessment|null|undefined>(null);
  readonly environment=input<ColonialEnvironment4111|null|undefined>(null);
  readonly report=computed(()=>colonization4111(this.record(),this.assessment(),this.environment()));
}

import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { Vida9BiologyRecord } from '../../domain/life/vida9-biology-exploration';
import type { Vida2WorldAssessment } from '../../simulation/life/life-plausibility-engine-vida2';
import { GenesisFieldInfo } from '../../ui/components/genesis-field-info/genesis-field-info';
import { habitability4110 } from './habitability-4110';
import type { Vida9aAuditResult } from './vida9a-physical-biology-coherence';

@Component({selector:'app-habitability-4110-panel',standalone:true,imports:[GenesisFieldInfo],changeDetection:ChangeDetectionStrategy.OnPush,
  styles:[`:host{display:block;margin:.75rem 0}dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:.5rem;margin:.5rem 0}dl>div{border:1px solid rgba(106,215,255,.18);border-radius:8px;padding:.6rem;min-width:0}dt{font-size:.76rem;color:var(--genesis-color-text-muted,#b4becb)}dd{margin:0;font-weight:600;overflow-wrap:anywhere}details{margin:.65rem 0}summary{cursor:pointer}ul{padding-left:1.25rem}li{margin:.3rem 0}p{margin:.5rem 0}`],
  template:`<section data-testid="habitability-4110" aria-label="Habitabilidad y coherencia biológica">
    <dl>@for (item of report().fields; track item.label) {<div><dt>{{item.label}}<genesis-field-info [label]="item.label" [note]="item.note"/></dt><dd>{{item.value}}</dd></div>}</dl>
    @if (record() && !pending()) {
      <details><summary>Coherencia biológica: {{report().status}}</summary>
        <p>Auditoría de solo lectura del estado actual. No reconstruye la evolución ni certifica toda la bioquímica.</p>
        @if (!report().findings.length) {<p>Sin discrepancias en las comprobaciones disponibles.</p>}
        <ul>@for (item of report().findings; track item.id) {<li>{{item.severity==='ERROR'?'Revisión':item.severity==='LIMITATION'?'Limitación':'Información'}}: {{item.title}}<genesis-field-info [label]="item.title" [note]="item.explanation"/></li>}</ul>
      </details>
    }
  </section>`})
export class Habitability4110Panel {
  readonly assessment=input<Vida2WorldAssessment|null|undefined>(null);
  readonly record=input<Vida9BiologyRecord|null|undefined>(null);
  readonly physicalAudit=input<Vida9aAuditResult|null|undefined>(null);
  readonly auditedDigest=input<string|null|undefined>(null);
  readonly pending=input(false);
  readonly report=computed(()=>habitability4110(this.assessment(),this.record(),this.physicalAudit(),this.auditedDigest(),this.pending()));
}

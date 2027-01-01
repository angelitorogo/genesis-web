import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { BlackHoleLaboratoryRender } from '../laboratory/galactic-objects/black-hole-laboratory-render';
import { blackHoleLaboratoryModel } from '../laboratory/galactic-objects/black-hole-laboratory-render-model';
import { type CompactObjectScientificVisual } from './compact-object-scientific-visual';

/** Scientific illustration: canonical 3D only for disclosed stellar black holes; no new physics. */
@Component({
  selector: 'app-compact-object-scientific-render',
  standalone: true,
  imports: [BlackHoleLaboratoryRender],
  templateUrl: './compact-object-scientific-render.html',
  styleUrl: './compact-object-scientific-render.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompactObjectScientificRender {
  readonly visual = input.required<CompactObjectScientificVisual>();
  readonly canonicalBlackHole417HF4 = computed(() => {
    const visual = this.visual();
    const sample = visual.illustrativeBlackHoleSampleIndex417HF4;
    return visual.kind === 'BLACK_HOLE' && sample !== undefined
      ? blackHoleLaboratoryModel('STELLAR_MASS_BLACK_HOLE', sample) : null;
  });
}

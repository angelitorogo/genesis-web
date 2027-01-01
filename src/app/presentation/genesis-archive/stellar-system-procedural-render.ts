import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

import { BlackHoleLaboratoryRender } from '../laboratory/galactic-objects/black-hole-laboratory-render';
import { blackHoleLaboratoryModel } from '../laboratory/galactic-objects/black-hole-laboratory-render-model';

import {
  type ArchiveStellarSystemRenderDescriptor,
} from './archive-stellar-system-card';

import {
  StellarSystemProceduralRenderModelBuilder,
} from './stellar-system-procedural-render-model';

@Component({
  selector:
    'app-stellar-system-procedural-render',

  standalone:
    true,

  imports: [BlackHoleLaboratoryRender],

  templateUrl:
    './stellar-system-procedural-render.html',

  styleUrl:
    './stellar-system-procedural-render.scss',

  changeDetection:
    ChangeDetectionStrategy.OnPush,
})
export class StellarSystemProceduralRender {

  readonly descriptor =
    input.required<ArchiveStellarSystemRenderDescriptor>();

  readonly canonicalBlackHole417HF4 = computed(() => {
    const components = this.descriptor().components;
    const visual = components.length === 1 ? components[0]?.compactVisual : null;
    const sample = visual?.illustrativeBlackHoleSampleIndex417HF4;
    return visual?.kind === 'BLACK_HOLE' && sample !== undefined
      ? blackHoleLaboratoryModel('STELLAR_MASS_BLACK_HOLE', sample) : null;
  });

  readonly renderModel =
    computed(
      () =>
        StellarSystemProceduralRenderModelBuilder
          .build(
            this.descriptor(),
          ),
    );
}

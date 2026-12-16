/** Planet analogue of 38.bis-a4's verified moon preview parity.
 * Only the selected planet's already-approved visual biological inputs change;
 * no orbit, shape, cloud, texture seed or contextual moon is regenerated.
 */
import type {Vida9BiologyRecord} from '../../domain/life/vida9-biology-exploration';
import {vida38InfrastructurePlansFromConfirmed386} from '../infrastructure/vida38-infrastructure-plan-38-6';
import {ScientificBodyPreviewKind,type ScientificBodyPreviewModel,type ScientificPlanetPreviewVisual} from '../scientific/scientific-body-preview';
import {resolvePlanetVegetationPreviewProfileV1} from './planet-vegetation-preview-profile-visbio';
import {resolveConfirmedPlanetCivilizationTierV1} from './planet-scientific-card';

/** Shared confirmed biological inputs for the primary planet and its lunar sky replica. */
export function planetVisualWithVerifiedBiology38BisT4(
  visual:ScientificPlanetPreviewVisual,biology:Vida9BiologyRecord,
):ScientificPlanetPreviewVisual{
  return Object.freeze({...visual,
    infrastructurePlans:vida38InfrastructurePlansFromConfirmed386(biology),
    vegetationProfile:resolvePlanetVegetationPreviewProfileV1(biology,undefined),
    nightCivilizationTier:resolveConfirmedPlanetCivilizationTierV1(biology),
  });
}

export function planetPreviewWithVerifiedBiology38BisT4(
  preview:ScientificBodyPreviewModel,biology:Vida9BiologyRecord|null,
):ScientificBodyPreviewModel{
  if(preview.kind!==ScientificBodyPreviewKind.PLANET || biology===null)return preview;
  return Object.freeze({...preview,primary:planetVisualWithVerifiedBiology38BisT4(preview.primary,biology)});
}

/** Caller must provide the verified record of this moon's host, not the moon's own record. */
export function lunarHostPreviewWithVerifiedBiology39(
  preview:ScientificBodyPreviewModel,biology:Vida9BiologyRecord|null,
):ScientificBodyPreviewModel{
  if(preview.kind!==ScientificBodyPreviewKind.MOON||!preview.hostPlanet||!biology||biology.identity.kind!=='PLANET')return preview;
  return Object.freeze({...preview,hostPlanet:planetVisualWithVerifiedBiology38BisT4(preview.hostPlanet,biology)});
}

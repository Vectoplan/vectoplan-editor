import { contourBuildingFromLod2, createContourBuildingDraft, contourBuildingHeightProfile, contourBuildingScopes } from './contour_building';
import { storeyScopeBoundaries } from '../storey/height_profile';

export interface PreparedPlanningArea {
  objectInstanceId: string;
  anchor: { x: number; y: number; z: number };
  footprint: Readonly<Record<string, unknown>>;
  metadata: Record<string, any>;
}

/** Pure derived planning data. Never called by the frame loop or persisted as
 * a side effect of discovering a building. */
export function compilePlanningArea(buildingId: string, refs: readonly unknown[]): PreparedPlanningArea | null {
  const contour = contourBuildingFromLod2(refs); if (!contour?.source) return null;
  const draft = createContourBuildingDraft(contour)!;
  const heightProfile = contourBuildingHeightProfile(contour);
  const segmentAdjustments = Object.fromEntries(contourBuildingScopes(contour).map(({ index }) => [String(index),
    storeyScopeBoundaries(heightProfile, `segment:${index}`).length - 1 - contour.source!.originalStoreyCount]));
  return { objectInstanceId: `lod2_building_${buildingId}`,
    anchor: { x: Math.floor(draft.bounds.minimum.x), y: Math.floor(contour.baseY), z: Math.floor(draft.bounds.minimum.z) },
    footprint: draft.footprint,
    metadata: { schemaVersion: 'vectoplan-planning-build-area.v1', semanticRole: 'planning_build_area',
      contourBuilding: contour, pathBrush: { schemaVersion: draft.schemaVersion, kind: draft.kind,
        interpolation: draft.interpolation, width: draft.width, points: draft.points }, virtualLod2: true,
      label: `Bestandsgebäude ${buildingId}`, storeyCount: contour.source.originalStoreyCount,
      storeyProfile: { baseCount: contour.source.originalStoreyCount, segmentAdjustments, heightProfile },
      wallBlockTypeId: 'lod2_exterior_wall', preserveImportedRoof: true,
      generatedObjects: contour.source.roofs.map(roof => ({ objectInstanceId: roof.objectInstanceId,
        anchor: roof.anchor, scope: 'all', role: 'roof' })),
    } };
}

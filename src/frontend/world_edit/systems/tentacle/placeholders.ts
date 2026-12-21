import type { ChunkApiPlaceObjectCommandPayload } from "../../../api/chunk_api_models";
import type { PathBrushDraft, PathBrushHeightConflict } from "../shared/path_brush_geometry";

// A semantic cuboid uses one indexing cell, without claiming terrain or
// road voxels. Selecting it later identifies the source corridor and section.
export function roadPlaceholders(
  draft: PathBrushDraft,
  conflicts: readonly PathBrushHeightConflict[],
  sessionId: string,
  blockTypeId: string,
): ChunkApiPlaceObjectCommandPayload[] {
  const commands: ChunkApiPlaceObjectCommandPayload[] = [];
  for (const conflict of conflicts) {
    if (conflict.kind !== "elevation_gap" || conflict.resolution === "choice_required") continue;
    const segment = draft.segments.find(s => s.index === conflict.segmentIndex);
    if (!segment || segment.rectangle.length < 3 || !(conflict.maximumDelta > 0)) continue;
    const { start, end, rectangle } = segment;
    const coordinates = [...rectangle];
    if (coordinates.at(-1)![0] !== coordinates[0]![0] || coordinates.at(-1)![1] !== coordinates[0]![1])
      coordinates.push(coordinates[0]!);
    const height = conflict.maximumDelta;
    const baseY = (start.y + end.y) / 2 - height;
    const position = { x: Math.floor((start.x + end.x) / 2), y: Math.floor(baseY), z: Math.floor((start.z + end.z) / 2) };
    const extent = (values: number[]) => Math.max(1, Math.min(256, Math.ceil(Math.max(...values) - Math.min(...values))));
    commands.push({
      type: "PlaceObject", userId: "editor_user", sessionId, position, blockTypeId,
      objectTypeId: "planning_road_placeholder", objectKind: "semantic_footprint",
      objectInstanceId: sessionId + "_gap_" + segment.index,
      dimensions: { x: extent(rectangle.map(p => p[0])), y: extent([0, height]), z: extent(rectangle.map(p => p[1])) },
      footprint: { type: "Polygon", coordinateSpace: "world-cell-xz", coordinates: [coordinates], baseY, height },
      occupiedCells: [position],
      metadata: {
        source: "vectoplan-editor.world-edit.road", voxelOccupancy: "none", placeholder: true,
        label: conflict.resolution === "bridge" ? "Platzhalter · Brücke" : "Platzhalter · Aufschüttung",
        semanticRole: "road-placeholder", resolution: conflict.resolution,
        corridorId: sessionId, segmentIndex: segment.index,
      },
    });
  }
  return commands;
}

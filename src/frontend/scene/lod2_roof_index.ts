import type { ChunkRegistryHandle } from '../runtime/world/chunk_registry';
import type { RuntimeChunkContent } from '../runtime/world/chunk_content';
import type { SemanticChunkObjectRef } from './chunk_geometry';

/** A narrow roof wing can carry the complete facade source of a courtyard.
 * Index every source facade column, not only that wing's roof projection. */
export function lod2ReferencePlanBounds(ref: SemanticChunkObjectRef): { minX:number; minZ:number; maxX:number; maxZ:number } {
  const source=(ref.metadata.roofParameters as any)?.importedSource;
  const points:number[][]=[];
  const collect=(value:unknown):void=>{
    if(!Array.isArray(value))return;
    if(value.length>=2 && value.every(item=>typeof item==='number' && Number.isFinite(item)))points.push(value as number[]);
    else value.forEach(collect);
  };
  collect(ref.footprint?.coordinates);
  collect(source?.groundFootprints?.coordinates ?? source?.groundFootprints);
  for(const facade of source?.facadeSegments??[]){collect(facade.start);collect(facade.end);}
  return {minX:points.length?Math.min(...points.map(p=>p[0]!)):ref.anchor.x,
    minZ:points.length?Math.min(...points.map(p=>p[1]!)):ref.anchor.z,
    maxX:points.length?Math.max(...points.map(p=>p[0]!)):ref.anchor.x+ref.dimensions.x,
    maxZ:points.length?Math.max(...points.map(p=>p[1]!)):ref.anchor.z+ref.dimensions.z};
}

/** Update only changed owners and their spatial memberships. Optimistic
 * calculations are still resolved at query time and never stored here. */
export function createLod2RoofIndex(readRefs:(chunk:RuntimeChunkContent)=>readonly SemanticChunkObjectRef[]) {
  let revision=-1;
  let owner:ChunkRegistryHandle|null=null;
  let builds=0;
  type Source={ref:SemanticChunkObjectRef;chunk:RuntimeChunkContent};
  type Indexed={ref:SemanticChunkObjectRef;revision:RuntimeChunkContent['chunkRevision']};
  const columns=new Map<string,Map<string,Indexed>>();
  const owners=new Map<string,Set<string>>(), sources=new Map<string,Map<string,Source>>();
  const memberships=new Map<string,string[]>();
  return {
    query(registry:ChunkRegistryHandle,chunk:RuntimeChunkContent) {
      if(!chunk.paletteByBlockTypeId.has('lod2_exterior_wall'))return [];
      const next=registry.getContentRevision();
      if(owner!==registry || revision!==next) {
        const changes=owner===registry?registry.getContentChangesSince?.(revision):undefined;
        const reset=!changes || changes.reset;
        if(reset){columns.clear();owners.clear();sources.clear();memberships.clear();}
        owner=registry;revision=next;builds++;
        const affected=new Set<string>();
        for(const key of reset?registry.getChunkKeys():changes.keys) {
          for(const id of owners.get(key)??[]) {
            affected.add(id);const values=sources.get(id);values?.delete(key);
            if(!values?.size)sources.delete(id);
          }
          owners.delete(key);
          const other=registry.getChunk(key);
          if(!other)continue;
          const ids=new Set<string>();
          for(const ref of readRefs(other)) {
            if(!['building_roof','building_facade_source'].includes(ref.objectTypeId) || !ref.metadata.lod2BuildingId)continue;
            const id=ref.objectInstanceId, values=sources.get(id)??new Map<string,Source>();
            values.set(key,{ref,chunk:other});sources.set(id,values);ids.add(id);affected.add(id);
          }
          if(ids.size)owners.set(key,ids);
        }
        for(const id of affected) {
            for(const column of memberships.get(id)??[]) {
              const items=columns.get(column);items?.delete(id);if(!items?.size)columns.delete(column);
            }
            memberships.delete(id);
            const candidates=[...(sources.get(id)?.values()??[])];
            const selected=candidates.find(item=>item.ref.primaryChunkKey===item.chunk.chunkKey)??candidates[0];
            if(!selected)continue;
            const {ref,chunk:other}=selected;
            const size=other.chunkSize;
            const {minX,minZ,maxX,maxZ}=lod2ReferencePlanBounds(ref);
            const x0=Math.floor(minX/size),z0=Math.floor(minZ/size),x1=Math.floor(maxX/size),z1=Math.floor(maxZ/size);
            if(![x0,x1,z0,z1].every(Number.isFinite) || (x1-x0+1)*(z1-z0+1)>4096)continue;
            const keys:string[]=[];
            for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++) {
              const column=`${size}:${x}:${z}`,items=columns.get(column)??new Map<string,Indexed>();
              items.set(id,{ref,revision:other.chunkRevision});columns.set(column,items);keys.push(column);
            }
            memberships.set(id,keys);
        }
      }
      return [...(columns.get(`${chunk.chunkSize}:${chunk.chunkX}:${chunk.chunkZ}`)?.values()??[])];
    },
    getBuildCount:()=>builds,
  };
}

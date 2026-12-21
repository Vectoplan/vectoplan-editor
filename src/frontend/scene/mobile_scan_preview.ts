import * as THREE from 'three';
import {earthGridLonLatToWorld} from '../utils/earth_grid_coordinates';

const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=1e9;
export function checkedWorldPreview(value:any, frame:any) {
  if(value?.schema!=='vectoplan-world-preview/1'||!frame||value.publication_confirmed!==false
    ||!['candidate','checked'].includes(value.registration_status)||!Number.isSafeInteger(value.revision)||value.revision<1
    ||typeof value.scan_id!=='string'||value.scan_id.length>64||typeof value.source_revision!=='string'
    ||typeof value.frame_receipt_id!=='string'||!value.frame_receipt_id)return null;
  const f=value.frame;
  if(!f||f.schemaVersion!=='vectoplan-earth-grid-frame.v1'||f.axisConvention!=='x-east-y-up-z-north'
    ||f.horizontalMapping!=='vectoplan-periodic-equirectangular')return null;
  for(const key of ['schemaVersion','axisConvention','horizontalMapping','worldWidthCells','worldHeightCells','metersPerCell','centralMeridianDegrees'])
    if(f[key]!==frame[key])return null;
  for(const key of ['worldWidthCells','worldHeightCells','metersPerCell'])if(!finite(f[key])||f[key]<=0)return null;
  for(const key of ['x','y','z'])if(!finite(f.storageOrigin?.[key])||f.storageOrigin[key]!==frame.storageOrigin?.[key])return null;
  if(!Array.isArray(value.points)||value.points.length>1600||!Array.isArray(value.colors)||value.colors.length!==value.points.length)return null;
  if(value.points.some((p:any)=>!Array.isArray(p)||p.length!==3||!p.every(finite)))return null;
  if(value.colors.some((p:any)=>!Array.isArray(p)||p.length!==3||!p.every((v:any)=>Number.isInteger(v)&&v>=0&&v<=255)))return null;
  return value;
}

/** Geographic coordinates were calculated by the authenticated GeoRef adapter.
 * This is display projection into the loaded Earth frame, not sensor fitting. */
export function checkedGeographicPreview(value:any,frame:any){
  if(value?.schema!=='vectoplan-geographic-scan-candidate/1'||value.registration_status!=='candidate'
    ||value.publication_confirmed!==false||value.horizontal_crs!=='EPSG:4326'||value.vertical_crs!=='EPSG:7837'
    ||!Number.isSafeInteger(value.revision)||value.revision<1||typeof value.scan_id!=='string'
    ||!/^([a-f0-9]{64})$/.test(value.source_revision)||!finite(value.uncertainty_m)||value.uncertainty_m<=0||value.uncertainty_m>100)return null;
  if(frame?.schemaVersion!=='vectoplan-earth-grid-frame.v1'||frame.axisConvention!=='x-east-y-up-z-north'
    ||frame.horizontalMapping!=='vectoplan-periodic-equirectangular')return null;
  if(![frame.worldWidthCells,frame.worldHeightCells,frame.metersPerCell,frame.centralMeridianDegrees,
    frame.storageOrigin?.x,frame.storageOrigin?.y,frame.storageOrigin?.z].every(finite)
    ||frame.worldWidthCells<=0||frame.worldHeightCells<=0||frame.metersPerCell<=0)return null;
  if(!Array.isArray(value.points)||value.points.length>1600||!Array.isArray(value.colors)||value.colors.length!==value.points.length)return null;
  if(value.points.some((p:any)=>!Array.isArray(p)||p.length!==3||!p.every(finite)||Math.abs(p[0])>180||Math.abs(p[1])>90||p[2]<-1000||p[2]>10000))return null;
  if(value.colors.some((p:any)=>!Array.isArray(p)||p.length!==3||!p.every((v:any)=>Number.isInteger(v)&&v>=0&&v<=255)))return null;
  const points=value.points.map((p:number[])=>{const xz=earthGridLonLatToWorld(p[0],p[1],frame)!;
    return [xz[0],p[2]/frame.metersPerCell-frame.storageOrigin.y,xz[1]];});
  return {...value,points,frame};
}

/** One replaceable display object, <=38.4 KiB vertex buffers, one draw call.
 * SceneRuntime owns scheduling/disposal. No model commands, workers or RAF.
 * Server-registered geographic candidates are projected only once on apply. */
export function createMobileScanPreview(parent:THREE.Group,surface:()=>any) {
  let points:THREE.Points|null=null,key='',disposed=false,current:any=null,appliedFrame='';
  const checked=(v:any)=>v?.schema==='vectoplan-geographic-scan-candidate/1'?checkedGeographicPreview(v,surface()?.earthGrid):checkedWorldPreview(v,surface()?.earthGrid);
  const clear=()=>{if(points){parent.remove(points);points.geometry.dispose();(points.material as THREE.PointsMaterial).dispose();points=null;}key='';current=null;};
  return {
    apply(value:any){
      if(disposed)return;
      const preview=checked(value);
      if(!preview){clear();return;}
      const next=`${preview.scan_id}:${preview.revision}:${preview.source_revision}:${JSON.stringify(preview.frame)}`;
      if(next===key)return;
      clear();key=next;current=true;appliedFrame=JSON.stringify(surface()?.earthGrid);
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.Float32BufferAttribute(preview.points.flat(),3));
      const color=new THREE.Color(),colors=new Float32Array(preview.colors.length*3);
      preview.colors.forEach((c:number[],i:number)=>{color.setRGB(c[0]/255,c[1]/255,c[2]/255,THREE.SRGBColorSpace);color.toArray(colors,i*3);});
      geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));geometry.computeBoundingSphere();
      const material=new THREE.PointsMaterial({size:3,sizeAttenuation:false,vertexColors:true,depthTest:true,depthWrite:false,
        transparent:true,opacity:preview.registration_status==='checked'?.95:.65});
      points=new THREE.Points(geometry,material);points.name='mobile-scan-display-only';
      points.userData={displayOnly:true,registrationStatus:preview.registration_status};parent.add(points);
    },
    clear,
    update(){if(current&&JSON.stringify(surface()?.earthGrid)!==appliedFrame)clear();},
    dispose(){clear();disposed=true;},
  };
}

import { earthGridLonLatToWorld, type HorizontalEarthGridFrame } from '../utils/earth_grid_coordinates';
interface MobileCamera {
  getSnapshot(): {position:{x:number;y:number;z:number};angles:{yaw:number;pitch:number;roll:number}};
  setPosition(position:{x:number;y:number;z:number},source:string):void;
  setAngles(angles:{yaw:number;pitch:number;roll:number},source:string):void;
}

const PROTOCOL = 'vectoplan-mobile-device/1';
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
export function mobileWalkPose(sample: any, frame: HorizontalEarthGridFrame & {metersPerCell: number}, ground: number | null, now: number) {
  const p=sample?.position, o=sample?.orientation;
  if(!p || !o || ![p.latitude,p.longitude,p.timestamp_ms,p.accuracy_m,o.heading_deg,o.elevation_deg,o.timestamp_ms].every(finite)
    || Math.abs(p.latitude)>90 || Math.abs(p.longitude)>180 || p.mock===true || p.accuracy_m<=0 || p.accuracy_m>35
    || now-p.timestamp_ms>5000 || now-p.timestamp_ms< -1000 || now-o.timestamp_ms>1000 || now-o.timestamp_ms< -1000
    || !['true-north','magnetic-north','earth-north-browser'].includes(o.north_reference) || !finite(ground) || !finite(frame.metersPerCell) || frame.metersPerCell<=0) return null;
  const xz=earthGridLonLatToWorld(p.longitude,p.latitude,frame);if(!xz)return null;
  return {position:{x:xz[0],y:ground+1.65/frame.metersPerCell,z:xz[1]},
    angles:{yaw:Math.PI+o.heading_deg*Math.PI/180,pitch:Math.max(-89,Math.min(89,o.elevation_deg))*Math.PI/180,
      roll:finite(o.roll_deg)?-o.roll_deg*Math.PI/180:0}};
}

/** Runs in SceneRuntime's existing update phase. One latest sample, no worker,
 * render loop, geometry changes or model commands. Missing data freezes the pose. */
export function createMobileWalk(options: {camera:()=>MobileCamera|null;
  surface:()=>any; spawn:{readonly x:number;readonly y:number;readonly z:number};
  synchronize:()=>void; publication:()=>Promise<void>; preview?:(value:any)=>void; signal?:AbortSignal}) {
  if(document.documentElement.dataset.clientSource!=='mobile'||options.signal?.aborted)return null;
  let host='',nonce='',project='',enabled=false,sample:any=null,received=0,lastApplied=0,active=false,saved:any=null,lastStatus='';
  let pendingRevision='',appliedRevision='',refreshing=false,refreshAt=0,disposed=false;
  let pendingPreview:any=null,previewDirty=false,previewAt=0,previewKey='',previewRevision=0;
  let parents:string[]=[];
  try {parents=JSON.parse(document.documentElement.dataset.mobileDeviceParents||'[]');}catch{/* No bridge without a configured parent. */}
  const allowed=(origin:string)=>parents.some(value=>{try{const a=new URL(value),b=new URL(origin);return a.origin===b.origin||
    ['localhost','127.0.0.1'].includes(a.hostname)&&['localhost','127.0.0.1'].includes(b.hostname)&&a.port===b.port&&a.protocol===b.protocol;}catch{return false;}});
  const status=(text:string)=>{if(host&&text!==lastStatus){lastStatus=text;window.parent.postMessage({protocol:PROTOCOL,type:'status',kind:'3d',nonce,text},host);}};
  const restore=()=>{if(active&&saved){options.camera()?.setPosition(saved.position,'mobile-walk.restore');options.camera()?.setAngles(saved.angles,'mobile-walk.restore');options.synchronize();}active=false;saved=null;lastApplied=0;};
  const receive=(event:MessageEvent)=>{const m=event.data;if(event.source!==window.parent||m?.protocol!==PROTOCOL||!allowed(event.origin))return;
    if(m.type==='init'&&m.mobile===true&&typeof m.nonce==='string'&&m.nonce.length===36&&typeof m.project_public_id==='string'&&m.project_public_id.length>0){
      if(project&&(project!==m.project_public_id||nonce!==m.nonce)){enabled=false;restore();pendingRevision='';appliedRevision='';pendingPreview=null;previewDirty=true;previewKey='';previewRevision=0;}
      host=event.origin;nonce=m.nonce;project=m.project_public_id;window.parent.postMessage({protocol:PROTOCOL,type:'ready',nonce},host);
    }
    if(!host)return;
    if(event.origin!==host||m.nonce!==nonce||m.project_public_id!==project)return;
    if(m.type==='scan-preview'){
      const v=m.preview;
      if(v!==null&&(v?.project_public_id!==project||!Array.isArray(v.points)||v.points.length>1600||!Number.isSafeInteger(v.revision)))return;
      const key=v?.scan_id||'';
      if(v&&key===previewKey&&v.revision<previewRevision)return;
      previewKey=key;previewRevision=v?.revision||0;pendingPreview=v;previewDirty=true;previewAt=performance.now();
    }
    if(m.type==='publication'&&typeof m.revision==='string'&&m.revision.length<=256)pendingRevision=m.revision;
    if(m.type==='measurement'){enabled=m.active===true&&m.follow===true;sample=m.sample;received=performance.now();if(!enabled)restore();}
  };
  const dispose=()=>{disposed=true;enabled=false;restore();options.preview?.(null);window.removeEventListener('message',receive);};
  window.addEventListener('message',receive,{signal:options.signal});
  options.signal?.addEventListener('abort',dispose,{once:true});
  return {update():boolean{
    if(disposed)return false;
    if(pendingPreview&&(document.hidden||performance.now()-previewAt>15000)){pendingPreview=null;previewDirty=true;}
    if(previewDirty){previewDirty=false;options.preview?.(pendingPreview);}
    if(pendingRevision&&pendingRevision!==appliedRevision&&!refreshing&&!document.hidden&&performance.now()>=refreshAt){
      const revision=pendingRevision,revisionProject=project;refreshing=true;refreshAt=performance.now()+5000;
      void options.publication().then(()=>{if(!disposed&&project===revisionProject)appliedRevision=revision;}).catch(()=>{if(!disposed)status('Fertige 3D-Daten werden erneut angefordert.');}).finally(()=>{refreshing=false;});
    }
    if(!enabled)return false;
    const camera=options.camera();if(!camera)return false;
    if(!active){saved=camera.getSnapshot();active=true;}
    // Keep the view frozen while sensors/terrain are missing, including a lost relay.
    if(document.hidden || performance.now()-received>1500){status('Gehmodus pausiert · Messdaten fehlen.');return true;}
    if(received===lastApplied)return true;lastApplied=received;
    const data=options.surface(),frame=data?.earthGrid;
    if(frame?.schemaVersion!=='vectoplan-earth-grid-frame.v1'||frame.axisConvention!=='x-east-y-up-z-north'||frame.horizontalMapping!=='vectoplan-periodic-equirectangular'||
      ![frame.worldWidthCells,frame.worldHeightCells,frame.metersPerCell,frame.storageOrigin?.x,frame.storageOrigin?.z,frame.centralMeridianDegrees].every(finite)||frame.worldWidthCells<=0||frame.worldHeightCells<=0){status('Gehmodus wartet auf den geografischen Projektbezug.');return true;}
    const p=sample?.position;
    const xz=p&&finite(p.longitude)&&finite(p.latitude)?earthGridLonLatToWorld(p.longitude,p.latitude,frame):null;
    if(!xz||Math.hypot(xz[0]-options.spawn.x,xz[1]-options.spawn.z)*frame.metersPerCell>1000){status('Gehmodus pausiert · außerhalb der Projektnähe.');return true;}
    // Use the terrain already prepared by GeodataOverlayScene, never GPS
    // ellipsoid altitude as local building height. No downward scene raycasts.
    const surface=data.surfaceCellY as Map<string,number>|undefined;
    const height=surface?.get(`${Math.floor(xz[0])}:${Math.floor(xz[1])}`);
    const pose=mobileWalkPose(sample,frame,height??null,Date.now());
    if(!pose){status(finite(height)?'Gehmodus pausiert · genaue Position oder Kompass fehlt.':'Gehmodus wartet auf das Gelände am Standort.');return true;}
    camera.setPosition(pose.position,'mobile-walk');camera.setAngles(pose.angles,'mobile-walk');options.synchronize();
    status(`Gehmodus · ±${p.accuracy_m.toFixed(1)} m · ${sample.orientation.heading_deg.toFixed(0)}° · Augenhöhe 1,65 m`);
    return true;
  },dispose};
}

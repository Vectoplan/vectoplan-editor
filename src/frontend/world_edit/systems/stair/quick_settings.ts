import {stairLayout} from "./flight";
export type StairType = "straight_landing" | "l_landing" | "three_u" | "split_t" | "split_e" | "merge_t" | "merge_e" | "straight" | "quarter_turn" | "half_turn" | "u_shaped" | "spiral";
export type StairSide = "bottom" | "top" | "left" | "right";

export interface StairToolParameters {
  readonly stairType: StairType;
  readonly construction?: string;
  readonly heightMm: number;
  readonly strideMm: number;
  readonly widthMm: number;
  readonly treadCount: number;
  readonly startSide: StairSide;
  readonly endSide: StairSide;
  readonly direction: "up" | "down";
}

export const DEFAULT_STAIR_TOOL_PARAMETERS: StairToolParameters = Object.freeze({
  stairType: "straight", heightMm: 3000, strideMm: 630, widthMm: 1000, treadCount: 15,
  startSide: "bottom", endSide: "top", direction: "up",
});

export interface StairQuickSettingsHandle {
  readonly element: HTMLElement;
  readonly isOpen: () => boolean;
  readonly open: (parameters: StairToolParameters) => void;
  readonly close: () => void;
  readonly sync: (parameters: StairToolParameters) => void;
  readonly destroy: () => void;
}

export function createStairQuickSettings(options: Readonly<{
  root: HTMLElement;
  onChange: (parameters: StairToolParameters) => void;
  onApply: () => void;
  onClose?: () => void;
}>): StairQuickSettingsHandle {
  const element = document.createElement("section");
  element.className = "editor-roof-quick-settings editor-stair-quick-settings";
  element.dataset.editorStairQuickSettings = "true";
  element.dataset.editorUiInteractive = "true";
  element.setAttribute("role", "dialog");
  element.setAttribute("aria-label", "Treppenlauf einstellen");
  element.hidden = true;
  element.innerHTML = `
    <header class="editor-roof-quick-settings__header"><div><span>Treppenzone</span><strong>Treppenlauf einstellen</strong></div><button type="button" data-stair-close aria-label="Treppeneinstellungen schließen">×</button></header>
    <div class="editor-stair-quick-settings__grid">
      <label>Treppentyp<select data-stair-type><option value="straight">Gerade Treppe</option><option value="quarter_turn">1/4 gewendelt</option><option value="half_turn">1/2 gewendelt</option><option value="u_shaped">U-Treppe</option><option value="spiral">Spindeltreppe</option></select></label>
      <label>Antritt<select data-stair-start><option value="bottom">Unten</option><option value="top">Oben</option><option value="left">Links</option><option value="right">Rechts</option></select></label>
      <label>Wendelung<select data-stair-end><option value="right">Rechts</option><option value="left">Links</option></select></label>
      <label>Begehung<select data-stair-direction><option value="up">Nach oben</option><option value="down">Nach unten</option></select></label>
    </div>
    <div class="editor-stair-quick-settings__grid">
      <label>Laufbreite (m)<input data-mm="widthMm" inputmode="decimal"></label>
      <label>Gesamthöhe (m)<input data-mm="heightMm" inputmode="decimal"></label>
      <label>Schrittmaß (m)<input data-mm="strideMm" inputmode="decimal"></label>
      <label>Auftritte<input data-count type="number" min="3" max="64"></label>
    </div>
    <output data-measures aria-live="polite"></output>
    <button type="button" class="editor-roof-quick-settings__done" data-stair-done>Übernehmen</button>`;
  options.root.append(element);
  let p={...DEFAULT_STAIR_TOOL_PARAMETERS};
  const get=(name:string)=>element.querySelector<HTMLSelectElement>("[data-stair-"+name+"]")!;
  const chooser=(globalThis as any).VPDraft?.stairs(get("type"),stairLayout);
  const count=element.querySelector<HTMLInputElement>("[data-count]")!;
  const inputs=Array.from(element.querySelectorAll<HTMLInputElement>("[data-mm]"));
  const key=(el:HTMLInputElement)=>el.dataset.mm as "strideMm"|"heightMm"|"widthMm";
  const metres=(mm:number)=>(mm/1000).toFixed(3).replace(".",",");
  const order:StairSide[]=["bottom","right","top","left"];
  function sync(next:StairToolParameters){
    p={...next};
    get("type").value=p.stairType;
    chooser?.sync(p.construction);
    get("start").value=p.startSide;
    get("end").value=(order.indexOf(p.endSide)-order.indexOf(p.startSide)+4)%4===3?"left":"right";
    get("end").disabled=p.stairType==="straight";
    get("direction").value=p.direction;
    count.value=String(p.treadCount);
    for(const input of inputs)input.value=metres(p[key(input)]);
    delete element.querySelector("output")!.dataset.error;
    const rise=p.heightMm/(p.treadCount+1);
    element.querySelector("output")!.textContent="Steigung "+metres(rise)+" m · Auftritt "+metres(p.strideMm-2*rise)+" m";
  }
  element.addEventListener("change",()=>{
    p.stairType=get("type").value as StairType;
    p.construction=chooser?.value()||'solid';
    p.startSide=get("start").value as StairSide;
    p.endSide=order[(order.indexOf(p.startSide)+(p.stairType==="straight"?2:get("end").value==="right"?1:3))%4]!;
    p.direction=get("direction").value as "up"|"down";
    const limit=(v:number,lo:number,hi:number,last:number)=>Number.isFinite(v)?Math.max(lo,Math.min(hi,Math.round(v))):last;
    p.treadCount=limit(count.valueAsNumber,3,64,p.treadCount);
    for(const input of inputs){
      const k=key(input);
      p[k]=limit(Number(input.value.replace(",","."))*1000,300,k==="heightMm"?12000:k==="widthMm"?5000:1200,p[k]);
    }
    sync(p);options.onChange({...p});
  });
  const close=()=>{if(!element.hidden){element.hidden=true;options.onClose?.()}};
  element.querySelector("[data-stair-close]")!.addEventListener("click",close);
  element.querySelector("[data-stair-done]")!.addEventListener("click",options.onApply);
  return {element,isOpen:()=>!element.hidden,open(next){sync(next);element.hidden=false},close,sync,destroy(){element.remove()}};
}

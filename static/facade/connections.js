// 05.5 · face coordinates for the elevation, local depth for the mounting section.
(function(root){
"use strict";
const fmt=new Intl.NumberFormat("de-DE",{maximumFractionDigits:2});
const mm=x=>fmt.format(x)+" mm";
const red="#bd372c",teal="#00766f",ink="#28495e",orange="#bd6225";
const names={MISSING_SUPPORT:"Auflager fehlt",REACH:"Ausladung außerhalb des Entwurfsbereichs",
  BLOCKED_JOINT:"Bewegungsfuge blockiert"};
const checks={
  K01:["Sockel","Geländehöhe, Feuchteschutz und unterer Abschluss"],
  K02:["Geschossrand","Verankerung, Randabstände, Wärmebrücke und Brandschutz"],
  K03:["Ecke","Rückführung beider Aufbauten und Eckprofil"],
  K04:["Öffnung","Leibungen, Sturz, Sohlbank oder Schwelle, Abdichtung und Wasserführung"],
  K05:["Dachrand","Abdeckung, Entwässerung und Dachanschluss"],
  K06:["Systemwechsel","Versatz, Übergangsprofil und Dichtung"],
  K07:["Bewegung","Verformungen, Toleranzen und Gleitweg"],
  K08:["Untersicht","Randabschluss und Befestigung über Kopf"],
  K09:["Durchdringung","Abdichtung und Wärmebrücken"],
  K10:["Kontakt","Abschluss am Nachbarbauteil und Trennung"],
  K11:["Freier Rand","Randabschluss und Sicherung des Freifelds"],
  K12:["Revision","Ausbauweg und Leitungsanschluss"]
};
const edgeNames={left:"links",right:"rechts",head:"Sturz",sill:"unten",threshold:"Schwelle"};
const end=a=>a.end==="head"?"Kopf":"Fuß";
function initial(supports,trial){
  const wanted={missing:"MISSING_SUPPORT",shift:"REACH",blocked:"BLOCKED_JOINT"}[trial];
  return supports.find(s=>s.issues.includes(wanted))||supports.find(s=>s.issues.length)||
    supports.find(s=>s.movement)||supports[0];
}

function diagram(svg,bay,zone,active,select){
  svg.replaceChildren();
  const {supports,seams,closures}=bay.connections;
  const [left,right]=bay.spanMm,H=zone.heightMm;
  const add=(name,attrs,text,parent=svg)=>{
    const el=document.createElementNS(svg.namespaceURI,name);
    for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
    if(text!=null)el.textContent=text;
    parent.append(el);
    return el;
  };
  const path=(d,stroke,w=1,dash="",parent)=>add("path",{d,stroke,"stroke-width":w,
    "stroke-dasharray":dash,fill:"none"},null,parent);
  const title=(el,text)=>add("title",{},text,el);
  const label=(x,y,text,attrs={})=>add("text",{x,y,...attrs},text);
  const scale=Math.min(136/(right-left),158/H);
  const X=x=>88+(x-(right+left)/2)*scale,Y=y=>115+(H/2-y)*scale;
  label(88,19,"Ansicht",{"text-anchor":"middle","font-weight":600});
  path("M176 12V220","#c7d7de");
  for(const field of zone.fields){
    const [x,y,w,h]=field.rectMm;
    if(x!==left)continue;
    add("rect",{x:X(x),y:Y(y+h),width:w*scale,height:h*scale,
      fill:({F02:"#bbdbe5",F04:"#90cec6",F01:"#e3e7e8",F08:"#fff"})[field.kind],
      stroke:"#7d96a6","stroke-width":.8});
  }
  for(const seam of [...seams,...closures]){
    const [x,y,u,v]=seam.lineMm;
    const desc=seam.side?"K04 · "+edgeNames[seam.side]:seam.kind==="panel"?"Plattenstoß":"Riegelende";
    title(path("M"+X(x)+" "+Y(y)+"L"+X(u)+" "+Y(v),seam.missing?red:seam.side?teal:ink,
      seam.missing?4:seam.side?2.5:1.6,seam.missing?"5 3":""),desc+(seam.missing?" fehlt":""));
  }
  for(const a of supports){
    const dot=add("circle",{cx:X(a.xMm),cy:Y(a.yMm),r:a===active?7:4.5,
      fill:a.issues.length?red:a.movement?teal:orange,stroke:a===active?ink:"white",
      "stroke-width":a===active?2:1,style:"cursor:pointer"});
    title(dot,end(a)+" · "+mm(a.xMm)+" · "+(a.supportId||"Auflager fehlt"));
    dot.onclick=()=>select(a);
  }
  label(88,220,mm(right-left),{"text-anchor":"middle"});
  if(!active)return;
  const a=active,head=a.end==="head",p=a.plate;
  label(191,19,"Schnitt · "+end(a),{"font-weight":600});
  label(506,19,"außen →",{"text-anchor":"end"});
  const z0=Math.min(-400,-a.reachMm-40,-bay.depthMm-60),z1=Math.max(24,-a.reachMm+20);
  const s=302/(z1-z0),Z=z=>193+(z-z0)*s;
  const ref=head?74:178,hy=h=>ref-(h-a.yMm)*.65;
  const clip=add("svg",{x:188,y:34,width:321,height:162,viewBox:"188 34 321 162",overflow:"hidden"});
  function box(z,y,d,h,color,desc,stroke=ink){
    const el=add("rect",{x:Z(z),y:hy(y+h),width:d*s,height:h*.65,fill:color,stroke,"stroke-width":.7},null,clip);
    title(el,desc);
  }
  if(p&&p.thicknessMm!=null){
    box(p.backMm,p.bottomMm,p.frontMm-p.backMm,p.thicknessMm,"#d4dfe5",p.id);
    for(let i=190;i<510;i+=12){
      const h1=Math.max(34,hy(p.bottomMm+p.thicknessMm),hy(p.bottomMm)-(i-Z(p.backMm)));
      const h2=Math.min(196,hy(p.bottomMm),hy(p.bottomMm)+(Z(p.frontMm)-i));
      if(h2>h1)path("M"+(i+h1-hy(p.bottomMm))+" "+h1+"l"+(h2-h1)+" "+(h2-h1),"#aebfc8",1,"",clip);
    }
  }
  const layers=new Map(bay.layers.map(l=>[l.key,l]));
  const x=Math.min(right-left-.000001,Math.max(0,a.xMm-left));
  for(const part of bay.parts){
    const [u,y,z,w,h,d]=part.boxMm;
    if(x<u||x>=u+w||hy(y+h)>196||hy(y)<34)continue;
    const layer=layers.get(part.role);
    box(z,y,d,h,layer.color,layer.title+" · "+mm(d));
    if(p&&p.thicknessMm!=null){
      const low=Math.max(y,p.bottomMm),high=Math.min(y+h,p.bottomMm+p.thicknessMm);
      const back=Math.max(z,p.backMm),front=Math.min(z+d,p.frontMm);
      if(high>low&&front>back)box(back,low,front-back,high-low,"#d9594555","Überschneidung",red);
    }
  }
  const c=a.issues.length?red:head?teal:orange;
  path("M192 "+ref+"H504M"+Z(0)+" 34V194",ink,1,"4 4");
  path("M"+Z(-a.reachMm)+" "+ref+"V"+(ref+(head?31:-31))+"H"+Z(-bay.depthMm),c,3,a.supportId?"":"5 4");
  add("circle",{cx:Z(-a.reachMm),cy:ref,r:5,fill:c,stroke:"white"});
  if(a.movement){
    add("rect",{x:191,y:37,width:120,height:21,rx:3,fill:"white",opacity:.92});
    label(196,52,"K07 · "+mm(a.movement.freeMm)+" frei",
      {fill:a.issues.includes("BLOCKED_JOINT")?red:teal,"font-weight":600});
  }
  const l=Z(-a.reachMm),r=Z(0);
  path("M"+l+" 199v9m0 -4H"+r+"m0 -4v9",ink);
  label((l+r)/2,221,mm(a.reachMm),{"text-anchor":"middle"});
}

function review(card,bay,variant,req){
  const c=bay.connections,loads=c.loads;
  const details=document.createElement("details");
  details.className="fa-review";
  details.innerHTML="<summary>Lastanforderung an 03 und offene Fachprüfungen</summary>";
  const line=(heading,value)=>{
    const row=document.createElement("div"),title=document.createElement("b");
    title.textContent=heading+" · ";row.append(title,value);details.append(row);
    return row;
  };
  const id=req.structureId+" · Stand "+req.revisions.structure+" · "+req.structureHash.slice(0,8);
  line("Tragwerk",id+" · Entwurf zur Prüfung");
  const source=line("Feldmasse",loads.panelKg==null?"Profile und Füllungen offen":
    fmt.format(loads.panelKg)+" kg nur Tafeln · "+fmt.format(variant.product.kgM2)+" kg/m²");
  if(loads.source){
    const link=document.createElement("a");
    link.target="_blank";link.rel="noopener noreferrer";link.href=loads.source;
    link.textContent=variant.product.name+" ↗";source.append(" · ",link);
  }else source.append(" · Annahme");
  line("Richtungen","Eigengewicht −Y, Wind ± Normalenrichtung ("+req.normal.map(n=>fmt.format(n)).join(" / ")+")");
  line("Offen","Gesamtgewicht, Wind, Lastverteilung und Reaktionen je Auflager");
  const point=line("Prüfpunkt",document.createElement("span"));
  const codes=new Set(c.edges.map(e=>e.code));
  if(c.supports.length)codes.add("K02");
  if(c.supports.some(a=>a.movement))codes.add("K07");
  if(c.closures.length)codes.add("K04");
  for(const key of [...codes].sort())line(key+" "+checks[key][0],checks[key][1]);
  if(c.closures.some(e=>e.kind==="portal"))line("Eingang","Sturz abfangen und lichte Öffnung freihalten");
  line("Im Feld nicht belegt",Object.keys(checks).filter(k=>!codes.has(k)).map(k=>k+" "+checks[k][0]).join(", "));
  card.append(details);
  return a=>{
    point.lastChild.textContent=a?"X / Y / Z lokal in mm · "+a.pointMm.map(n=>fmt.format(n)).join(" / ")+
      (a.source==="mount"?" · Montagebereich":" · Stichprobe bei "+mm(a.sampleMm)):"offen";
  };
}

function show(card,bay,variant,zone,req){
  const c=bay.connections;
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 520 230");svg.setAttribute("role","img");
  svg.setAttribute("aria-label","Feld und Anschlussschnitt "+bay.id);
  const select=document.createElement("select");
  select.setAttribute("aria-label","Befestigung "+bay.id);select.className="fa-anchor";
  for(const a of c.supports){
    select.add(new Option((a.issues.length?"! ":"")+end(a)+" · "+mm(a.xMm)+" · "+
      (a.movement?"Gleitpunkt":"Festpunkt")+" · "+(a.supportId||"Auflager fehlt")));
  }
  select.hidden=!c.supports.length;
  card.querySelector("canvas").replaceWith(select,svg);
  const info=card.querySelector(".fa-label"),legend=card.querySelector(".fa-legend");
  const chip=(color,text)=>{
    const item=document.createElement("span"),swatch=document.createElement("i");
    swatch.style.background=color;item.append(swatch,text);legend.append(item);
  };
  chip(orange,"Festpunkt");chip(teal,"Gleitpunkt");
  if(c.seams.length)chip(ink,c.seams.length+(bay.id==="A"?" Plattenstöße · "+mm(c.seams[0].gapMm):" Riegelenden"));
  if(c.closures.length)chip(teal,"K04 · "+c.closures.length+" Kanten");
  const missing=c.closures.filter(e=>e.missing);
  const update=review(card,bay,variant,req);
  const choose=a=>{
    select.selectedIndex=c.supports.indexOf(a);
    diagram(svg,bay,zone,a,choose);
    update(a);
    info.replaceChildren();
    info.classList.toggle("fa-clash",!!(missing.length||a?.issues.length));
    const title=document.createElement("b");
    const alerts=(a?.issues||[]).map(k=>names[k]);
    if(missing.length)alerts.unshift("K04 · Leibungsabschluss fehlt "+
      missing.map(e=>edgeNames[e.side]+" bei "+mm(e.lineMm[0])).join(", "));
    title.textContent=alerts.join(" · ")||(a?"K02 · "+(bay.id==="A"?"Schienenhalter":"Pfostenschuh")+
      " · "+end(a)+" bei "+mm(a.xMm):"Kein Auflager im Ausschnitt");
    info.append(title);
    if(!a)return;
    const movement=a.movement;
    const note=movement?"K07 · "+mm(movement.freeMm)+" frei / "+mm(movement.requiredMm)+" Bedarf"+
      (movement.source==="study"?" (Annahme)":" (03)"):"K02 · Lastabtrag am Fuß prüfen";
    info.append(document.createElement("br"),note+" · "+(a.plate?.thicknessMm!=null?
      (a.plate.role==="roof"?"Dach ":"Decke ")+mm(a.plate.thicknessMm):a.source==="mount"?"Montagebereich":"Plattenschnitt offen"));
  };
  select.onchange=()=>choose(c.supports[select.selectedIndex]);
  choose(initial(c.supports,req.trial));
}
root.VPFacadeConnections={show,initial};
})(globalThis);

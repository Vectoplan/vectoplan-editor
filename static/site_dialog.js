// Shared by the CAD and WorldEdit plot tools. Model lengths are integer mm,
// form fields use metres. The sketches are explanatory, never model geometry.
(function(root){
"use strict";
const types={
  house:["Haus","Standard","Kompakt","Großzügig","Langhaus"],complex:["Wohnen","Standard","Kompakt","Großzügig","Langhaus"],
  office:["Büro","Atrium","Terrassen","Winkel","Zwillingsriegel"],
  hall:["Halle","Fachwerk · Büro","Pultbinder · Büro","Bogenträger","Schmetterling"],
  culture:["Kultur","Faltsaal","Fächersaal","Kristallgruppe","Wellenhalle"],
  school:["Schule","Kamm","Hof","Lernbrücke","Lernterrassen"],
  university:["Universität","Zwei Kuppen","Wellenband","Hofkuppeln","Terrassenwelle"],
  conservatory:["Wintergarten","Satteldach","Pultdach","Tonnendach","Doppelschiff"],
  tower:["Hochhaus","Verjüngung","Drehung","Diagrid","Sockelturm"],
  stadium:["Stadion","Oval","Rundrechteck","Ovalfachwerk","Rahmenfachwerk"]
};
const patternKeys=["standard","alternate","third","fourth"];
const patternNames=kind=>Object.fromEntries(patternKeys.map((key,i)=>[key,types[kind][i+1]]));
const defaults={house:[2,2770],complex:[4,2770],office:[4,2770],hall:[2,3770],culture:[2,3770],
  school:[2,3770],university:[1,3770],conservatory:[1,2770],tower:[12,3770],stadium:[4,3770]};
// A named preset uses the same validated recipe fields as a manual edit.
// The four base forms retain their wire IDs, including in older projects.
const presets={
  office:[["Atrium · 2",0,{count:2}],["Hochatrium",0,{count:8}],["Stufen · 6",1,{count:6}],
    ["Winkel · 2",2,{count:2}],["Eckhaus · 7",2,{count:7}],["Doppel · 6",3,{count:6}]],
  school:[["Flachbau",0,{count:1}],["Kamm · 3",0,{count:3}],["Hof · 3",1,{count:3}],
    ["Hof · 4",1,{count:4}],["Brücke · 4",2,{count:4}],["Stufen · 4",3,{count:4}]],
  hall:[["Schmaler Bürotrakt",0,{wingDepth:3600}],["Hohe Halle",0,{rise:5500}],["Pult · hoch",1,{rise:4900}],
    ["Bogen · hoch",2,{rise:5100}],["Bogen · Büro",2,{wingDepth:5600}],["Doppel · hoch",3,{rise:4800}]],
  culture:[["Glattes Foyer",0,{fold:0}],["Tiefe Falten",0,{fold:1850}],["Hoher Fächer",1,{rise:5200}],
    ["Fächer · fein",1,{fold:400,grid:3500}],["Kristall · hoch",2,{rise:5300}],["Welle · hoch",3,{rise:5000}]],
  university:[["Kuppelcampus",0,{campus:true}],["Wellenhof",1,{campus:true}],["Hofcampus",2,{campus:true}],
    ["Terrassenhof",3,{campus:true}],["Flache Welle",1,{amplitude:300}],["Hohe Kuppen",0,{rise:5000,amplitude:1600}]],
  conservatory:[["Giebel · hoch",0,{rise:4250}],["Pult · hoch",1,{rise:4000}],["Tonne · hoch",2,{rise:4250}],
    ["Doppel · hoch",3,{rise:4400}],["Glashaus",0,{rise:5500,grid:2500}],["Galerie",3,{rise:5800,grid:2500}]],
  tower:[["Drehung 10°",1,{twist:10}],["Drehung 35°",1,{twist:35}],["Links 25°",1,{twist:-25}],
    ["Diagrid 15°",2,{twist:15}],["Sockel 12°",3,{twist:12}],["Turm · 20",0,{count:20}]],
  stadium:[["Oval · 16",0,{sectors:16}],["Oval · 36",0,{sectors:36}],["Arena · 32",1,{sectors:32}],
    ["Arena · 48",1,{sectors:48}],["Fachwerk · 32",2,{sectors:32}],["Rahmen · 40",3,{sectors:40,rise:4500}]]
};
const referenceSize={office:[32,18],school:[42,24],hall:[36,22],culture:[40,26],
  university:[48,30],tower:[24,22],conservatory:[12,8],stadium:[68,46]};
function samples(kind){
  const list=Object.entries(patternNames(kind)).map(([pattern,name])=>({id:pattern,pattern,name,values:{}}));
  if(kind==="office")list.unshift({id:"bar",pattern:"standard",name:"Riegel",values:{bar:true}});
  for(const [i,[name,base,values]] of presets[kind].entries())
    list.push({id:"preset"+i,pattern:patternKeys[base],name,values});
  return list;
}
function sampleIcon(kind,{pattern,values},view,rotation){
  const [L,D]=referenceSize[kind].map(n=>n*1000),path=[[0,0],[L,0]];
  const {count=defaults[kind][0],rise=defaults[kind][1],grid=6000,...params}=values;
  const {parts}=root.VPRecipes.forms({kind,pattern,count,rise,grid,path,depth:D,params});
  const canvas=document.createElement("canvas");
  canvas.width=300;canvas.height=148;canvas.setAttribute("aria-hidden","true");
  return thumbnail(parts,path,view,rotation,canvas);
}
const fixed=["university","conservatory","stadium","hall","culture"];
const attachments=["house","complex","office","school","hall"];
const custom=kind=>kind!=="house"&&kind!=="complex";
const minRise=kind=>({hall:3000,culture:3000,university:3650,stadium:3500})[kind]||2200;
const materials={timber:"Holz",concrete:"Stahlbeton",masonry:"Mauerwerk",steel:"Stahl"};
const labels={house:"Einzelhäuser",complex:"Wohnanlagen",culture:"Kultur- und Konzerthalle",university:"Universität · Lernlandschaft"};
const symbols={
  info:"M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 11v6M12 7v.5",
  expand:"M4 10V4H10M14 4H20V10M20 14V20H14M10 20H4V14",
  levels:"M2 7L12 2L22 7L12 12ZM2 12L12 17L22 12M2 17L12 22L22 17",
  settings:"M12 9a3 3 0 1 1 0 6a3 3 0 1 1 0-6M10 2h4l.6 2.4 2 .9 2.2-1.2 2 3.5L19 9.5V12l2 1.8-2 3.6-2.6-.6-1.8 1.3L14 21h-4l-.6-2.9-1.8-1.3-2.6.6-2-3.6L5 12V9.5L3.2 7.6l2-3.5 2.2 1.2 2-.9Z",
  buildings:"M3 21V10L10 6V21H3ZM10 21H21V3H10V6M14 7H17M14 11H17M14 15H17M6 17V21",
  facades:"M3 3H21V21H3ZM9 3V21M15 3V21M3 9H21M3 15H21",
  rules:"M3 6H7M11 6H21M3 12H13M17 12H21M3 18H7M11 18H21M7 4H11V8H7ZM13 10H17V14H13ZM7 16H11V20H7Z",
  parking:"M3 4Q3 2 5 2H19Q21 2 21 4V20Q21 22 19 22H5Q3 22 3 20ZM9 18V6H13A4 4 0 0 1 13 14H9",
  back:"M9 5L3 11 9 17M3 11H15Q21 11 21 17V19",
  reset:"M4 3V9H10M4 9A9 9 0 1 1 4 16",
  books:"M3 3H7V21H3ZM9 3H13V21H9ZM15 5L19 4L23 20L19 21Z",
  file:"M14 2H5V22H19V7ZM14 2V7H19M8 12H16M8 16H14",
  save:"M3 15V21H21V15M12 3V16M7 11L12 16 17 11",
  load:"M3 15V21H21V15M12 16V3M7 8L12 3 17 8",
  check:"M4 12L9 17 20 6",
  plus:"M12 4V20M4 12H20",
  grid:"M4 2V22M12 2V22M20 2V22M2 4H22M2 12H22M2 20H22",
  close:"M5 5L19 19M5 19L19 5",
  draw:"M3 21L5 15 17 3Q19 1 22 5L9 18ZM14 6L18 10",
  trash:"M4 6H20M10 3H14M6 6L7 21H17L18 6M10 10V17M14 10V17",
  chart:"M3 21H21M5 18V9H8V18ZM11 18V4H14V18ZM17 18V12H20V18Z",
  front:"M2 21H22M4 20V9L12 3 20 9V20M10 20V13H14V20",
  plan:"M3 3H21V21H3ZM11 3V10M11 16V21M3 10H7M11 10H18",
  form:"M12 2L22 7V17L12 22 2 17V7ZM2 7L12 12 22 7M12 12V22",
  technical:"M3 21V7L12 2 21 7V21M3 8H21M3 15H21M12 8V21M3 8L12 15 21 8M3 21L12 15 21 21"
};
const icon=key=>'<svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[key]+'"/></svg>';
const svg=(contents,view="0 0 116 72")=>'<svg class="vp-sketch" aria-hidden="true" viewBox="'+view+'" fill="none" stroke="#345b7a" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.25">'+contents+'</svg>';
const shape=(d,fill="#eaf4fb",stroke="#385f80")=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'"/>';
const line=(d,stroke)=>shape(d,"none",stroke);
const top="#f8fcff",front="#c2dbef",side="#78a8d1",glass="#4284bc",accent="#cc7e43",green="#a1d9bf";
function illustration(kind,pattern="standard"){
  const alt=pattern===true||pattern==="alternate";
  // Axonometric solids, with roof and window bands aligned to their axes.
  const pt=(x,y,z)=>[10+x+.7*y,42+.31*x-.45*y-z].map(v=>+v.toFixed(2)).join(",");
  const face=(points,color,stroke)=>shape("M"+points.map(p=>pt(...p)).join("L")+"Z",color,stroke);
  function block(x,y,l,d,h,n=0,b=0){
    const X=x+l,Y=y+d,Z=b+h;
    let out=face([[x,y,b],[X,y,b],[X,y,Z],[x,y,Z]],front)+
      face([[X,y,b],[X,Y,b],[X,Y,Z],[X,y,Z]],side)+face([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],top);
    for(let i=0;i<n;i++){
      const z=b+h*(i+.22)/n,t=z+h*.48/n;
      out+=face([[x+2,y,z],[X-2,y,z],[X-2,y,t],[x+2,y,t]],glass,"none");
      out+=face([[X,y+2,z],[X,Y-2,z],[X,Y-2,t],[X,y+2,t]],"#286599","none");
    }
    return out;
  }
  const ground=face([[0,0,0],[72,0,0],[72,40,0],[0,40,0]],"#e6f3ef","#b4d7cc");
  let art="";
  switch(kind){
    case "house":
      art=alt?block(16,9,36,22,18,1)+face([[16,9,18],[34,9,30],[52,9,18]],front)+
        face([[34,9,30],[34,31,30],[52,31,18],[52,9,18]],"#7294c0"):
        block(11,7,48,25,17,1)+face([[11,7,17],[35,7,33],[59,7,17]],front)+
        face([[35,7,33],[35,32,33],[59,32,17],[59,7,17]],"#7294c0")+
        face([[31,7,0],[39,7,0],[39,7,13],[31,7,13]],accent,"none");
      break;
    case "complex":
      art=alt?block(8,10,56,17,27,4):block(8,7,56,24,27,4);
      break;
    case "office":
      art=alt?block(4,4,62,32,12,2)+block(11,9,47,24,10,1,12)+block(21,15,32,15,10,1,22):
        block(5,5,62,30,26,4)+face([[20,12,26],[52,12,26],[52,28,26],[20,28,26]],"#83b4cb");
      break;
    case "hall":{
      const x=alt?18:4,X=alt?68:54;
      art=block(x,5,50,30,19)+face([[x,5,19],[alt?x:x+25,5,30],[X,5,19]],front)+
        face([[alt?x:x+25,5,30],[alt?x:x+25,35,30],[X,35,19],[X,5,19]],"#8db8da");
      for(let j=10;j<35;j+=5)art+=line("M"+pt(alt?x:x+25,j,30)+"L"+pt(X,j,19)+"L"+pt(X,j,0),"#507ea3");
      art+=face([[x+13,5,0],[x+37,5,0],[x+37,5,14],[x+13,5,14]],glass)+block(alt?3:54,3,15,24,16,2);
      break;
    }
    case "culture":
      art=block(4,15,47,23,26)+shape("M29 40L42 18 88 22 98 35 75 58 34 47Z",front)+
        shape("M42 18L67 41 88 22Z",top)+shape("M88 22L67 41 75 58 98 35Z",side)+
        shape(alt?"M33 47Q60 18 75 58Z":"M45 51L61 33 75 58Z",glass)+line("M29 40L61 33M67 41L98 35");
      break;
    case "school":
      art=block(5,24,60,12,18,2)+block(5,5,12,19,16,2)+block(53,5,12,19,16,2)+
        (alt?block(17,5,36,9,16,2):block(29,5,12,19,16,2));
      break;
    case "university":
      art=shape("M15 39Q32 25 48 39T84 43L104 29V44L80 60Q65 67 45 51T15 51Z",glass)+
        shape(alt?"M15 39Q32 25 48 39T84 43L104 29Q89 39 68 24T35 24Z":
          "M15 39Q33 18 49 38Q68 23 84 43L104 29Q84 7 68 23Q53 3 35 22Z",top);
      for(const [x,y,r] of [[35,33,6],[51,23,5],[68,36,7],[85,26,5]])art+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+r/2+'" fill="'+green+'"/>';
      break;
    case "conservatory":
      art=block(7,6,56,28,13)+face([[7,6,13],[alt?7:35,6,29],[63,6,13]],"#ade4e8")+
        face([[alt?7:35,6,29],[alt?7:35,34,29],[63,34,13],[63,6,13]],"#c6edf5");
      for(let i=0;i<=7;i++)art+=line("M"+pt(7+i*8,6,0)+"L"+pt(7+i*8,6,13));
      for(let i=0;i<=4;i++)art+=line("M"+pt(alt?7:35,6+i*7,29)+"L"+pt(63,6+i*7,13)+"L"+pt(63,6+i*7,0));
      break;
    case "tower":
      art=block(9,5,53,28,10,1);
      for(let i=0;i<5;i++){
        const w=alt?24:30-i*2;
        art+=block(34-w/2+(alt?Math.sin(i*1.35)*5:0),10,w,18,8,1,10+8*i);
      }
      break;
    case "stadium":
      art=shape("M15 32Q55 56 101 32L95 48Q62 65 21 48Z",side);
      for(let i=0;i<9;i++)art+=line("M"+(17+10*i)+" 33l"+(4-i)+" 15","#40698e");
      art+=alt?shape("M18 22Q20 11 39 11L87 20Q105 25 100 35L90 43Q85 51 62 50L26 43Q11 39 14 29Z",top):
        '<ellipse cx="58" cy="31" rx="43" ry="19" fill="'+top+'"/>';
      art+='<ellipse cx="58" cy="31" rx="30" ry="12" fill="'+glass+'"/>'+shape("M36 31L49 25 80 32 67 39Z",green)+line("M52 35L64 28","#e8fff3");
      break;
  }
  // These sketches are shown before a site exists. Once dimensions are
  // available the exact projected volumes replace them.
  if(pattern==="third"||pattern==="fourth"){
    const third=pattern==="third";
    switch(kind){
      case "house":case "complex":{
        const x=third?6:3,y=third?4:13,w=third?56:65,d=third?33:15;
        if(kind==="complex")art=block(x,y,w,d,27,4);
        else art=block(x,y,w,d,16,1)+face([[x,y,16],[x+w/2,y,29],[x+w,y,16]],front)+
          face([[x+w/2,y,29],[x+w/2,y+d,29],[x+w,y+d,16],[x+w,y,16]],"#7294c0");
        break;
      }
      case "office":case "school":{
        const bridge=third===(kind==="school");
        art=bridge?block(7,25,53,11,26,3)+block(5,3,20,13,22,3)+block(46,3,19,13,22,3)+
          block(25,4,21,30,7,1,15):third?block(5,21,59,13,24,3)+block(5,3,16,18,24,3):
          block(6,23,58,12,25,3)+block(6,12,47,11,17,2)+block(6,2,36,10,9,1);
        break;
      }
      case "tower":
        art=third?"":block(5,3,59,31,11,1)+block(3,6,47,27,7,1,11);
        for(let i=third?0:2;i<6;i++){
          const w=third?19+Math.abs(i-2)*5:28;
          art+=block(34-w/2,10,w,18,9,1,9*i);
          if(third)art+=line("M"+pt(34-w/2,10,9*i)+"l"+w+" "+(w*.31-9),"#225789");
        }
        break;
      case "culture":
        art=third?shape("M15 45L33 13L50 31L74 10L103 46L61 59Z",front)+shape("M33 13L63 57L50 31Z",side)+
          shape("M74 10L61 59L103 46Z",glass)+line("M15 45L50 31L103 46"):
          shape("M12 30Q24 10 40 30T68 30L96 19V46L68 59L12 42Z",side)+shape("M12 30Q24 10 40 30T68 30L96 19Q86 39 68 19T40 19Z",top);
        break;
      case "hall":case "conservatory":
        art=block(5,5,58,30,15)+shape(third?"M19 26Q54 -3 77 44L97 30Q75 -16 39 12Z":kind==="hall"?
          "M19 14L48 35L77 32L97 18L68 21L39 0Z":"M19 26L33 15L48 35L62 24L77 44L97 30L82 10L68 21L53 1L39 12Z",top);
        for(let i=0;i<5;i++)art+=line("M"+pt(5+i*14.5,5,0)+"L"+pt(5+i*14.5,5,15));
        break;
      case "university":
        if(!third)art=block(5,24,60,10,21)+block(5,14,60,10,15)+block(5,4,60,10,9);
        else for(const [x,y] of [[22,33],[51,33],[75,30]])art+=shape("M"+x+" "+y+"q9 -26 20 0q-10 6 -20 0Z",front);
        break;
      case "stadium":
        if(!third)art=block(6,5,59,30,18)+face([[14,11,18],[57,11,18],[57,29,18],[14,29,18]],green);
        art+=line("M17 33L26 42L33 36L40 48L48 40L55 52L63 42L71 51L78 39L87 46L94 35","#244769");
        break;
    }
  }
  return svg(ground+art,kind==="tower"?"0 -18 116 89":undefined);
}
function diagram(key){
  const box=(x,y,w,h,fill=side)=>shape("M"+x+" "+y+"h"+w+"v"+h+"h-"+w+"Z",fill);
  if(key==="area")return svg(shape("M9 47L16 10 101 5 108 37 45 52Z","#e0f3ed","#248270")+
    [[9,47],[16,10],[101,5],[108,37],[45,52]].map(([x,y])=>box(x-2.5,y-2.5,5,5,"white")).join("")+
    box(25,18,35,19)+box(69,16,24,18),"0 0 116 58");
  if(key==="road")return svg(shape("M4 44L38 19 112 19V37H43L13 56Z","#dce6ee")+
    line("M8 49L40 28H112","white")+box(46,3,23,11)+box(77,3,23,11)+box(46,42,23,11)+box(77,42,23,11),"0 0 116 58");
  if(["row","court"].includes(key)){
    let art=box(6,23,104,13,"#d4e5ef")+line("M9 29H107","white");
    for(let x=14;x<=94;x+=10){
      art+=box(x,6,8,16,x===54?"#f6c081":front);
      if(key==="court")art+=box(x,37,8,16,x===34?green:front);
    }
    return svg(art,"0 0 116 58");
  }
  const form={auto:box(8,17,19,14)+box(36,8,18,22),open:box(13,10,38,19),
    freeClosed:box(2,3,60,33)+box(21,12,22,14,"#ecf7f3"),
    joined:box(5,10,27,19)+box(32,10,27,19),closed:box(2,10,60,19)+line("M2 7V32M62 7V32",accent)};
  return svg('<path d="M2 3H62V36H2Z" fill="#ecf7f3" stroke="#759f96" stroke-dasharray="3 3"/>'+form[key],"0 0 64 39");
}

const parameters={
  gateWidth:["Torbreite",1,15],gateOffset:["Tormitte ab Beginn",0,98],gateHeight:["Torhöhe",2.2,15],
  axisShift:["Versatz Achse 2",-12,12],wingDepth:["Bürotiefe",3.6,72],
  fold:["Faltentiefe",0,6],amplitude:["Hub",0,10],
  courtIndex:["Hof",1,7,1],courtX:["Hofversatz X",-98,98],courtZ:["Hofversatz Z",-78,78],
  radiusX:["Hofradius X",.1,98],radiusZ:["Hofradius Z",.1,78],minWeb:["Mindeststeg",.05,5],
  twist:["Drehung · °",-90,90,1],sectors:["Sektoren",8,96,1],
  sectorIndex:["Sektor",1,96,1],sectorRows:["Reihen · Schätzung",1,12,1]
};
const controls={hall:["wingDepth","wingSystem","gateWidth","gateHeight","gateOffset","axisShift"],culture:["fold","open"],
  university:["amplitude","campus","courtIndex","courtX","courtZ","radiusX","radiusZ","minWeb"],tower:["twist"],
  stadium:["sectors","sectorIndex","sectorRows","sectorSystem"]};
const booleans={open:"Säle verbinden",campus:"Lernhaus ergänzen"};
const systems={sectorSystem:"Tragwerk im Sektor",wingSystem:"Bürotragwerk"};
const technical=["wingSystem","gateWidth","gateHeight","gateOffset","axisShift","open","sectorIndex","sectorRows","sectorSystem"];
const stages={form:"3D-Form",technical:"Tragwerk"};
const homeLabels={
  house:["Familienhaus","Kleinhaus","Breites Haus","Langhaus"],
  complex:["Wohnriegel","Schmaler Riegel","Tiefer Riegel","Langhaus"]
};
const scopes={office:"Büroflügel",school:"Lernhäuser",hall:"Büroflügel der Halle",culture:"Foyer",
  tower:"Geschosse um den Kern",university:"Campusgebäude",conservatory:"Pflanzbereiche",stadium:"Service im Erdgeschoss"};
const recipeFormat="vectoplan-recipe/1";
const indexed={university:["court",3,["courtX","courtZ","radiusX","radiusZ"]],
  stadium:["sector",1,["sectorRows","sectorSystem"]]};
function checkRecipe(value){
  // Saved one-level stadium templates are upgraded when applied. The
  // original project stays untouched until the user regenerates the group.
  if(value?.kind==="stadium"&&value.count===1)value={...value,count:defaults.stadium[0]};
  const {kind,pattern,count,rise,grid,system,roofSystem,stage="form",params={}}=value||{};
  if(kind==="house"||kind==="complex"){
    if(!patternKeys.includes(pattern)||!Number.isInteger(count)||count<1||count>30||
       stage!=="technical"||typeof params?.automatic!=="boolean"||Object.keys(params).length!==1||
       Object.keys(value).some(key=>!["kind","pattern","count","stage","params"].includes(key)))
      throw Error("Wohnmuster und Geschosszahl prüfen.");
    return {kind,pattern,count,stage,params:{automatic:params.automatic}};
  }
  if([kind,system,roofSystem,stage].some(v=>typeof v!=="string")||
     !Object.hasOwn(types,kind)||!custom(kind)||!patternKeys.includes(pattern)||
     !Number.isInteger(count)||count<1||count>30||fixed.includes(kind)&&count!==defaults[kind][0]||
     !Number.isInteger(rise)||rise<minRise(kind)||rise>8000||count*rise>120000||
     !Number.isInteger(grid)||grid<2500||grid>15000||
     !Object.hasOwn(materials,system)||system==="masonry"&&!["office","school"].includes(kind)||
     !Object.hasOwn(materials,roofSystem)||roofSystem==="masonry"||
     !Object.hasOwn(stages,stage)||!params||typeof params!=="object"||Array.isArray(params))
    throw Error("Muster, Geschosse, Raster und Materialien prüfen.");
  const result={kind,pattern,count,rise,grid,system,roofSystem,stage,params:{}};
  for(const [key,val] of Object.entries(params)){
    const meta=indexed[kind];
    if(meta&&key===meta[0]+"Edits"){
      if(!val||typeof val!=="object"||Array.isArray(val))throw Error("Ungültige Einzeländerungen.");
      const max=kind==="university"?7:params.sectors??24;
      const entries={};
      for(const [id,edit] of Object.entries(val)){
        if(!/^[1-9]\d?$/.test(id)||+id>max||!edit||typeof edit!=="object"||Array.isArray(edit)||
           !Object.keys(edit).length||Object.keys(edit).some(k=>!meta[2].includes(k)))
          throw Error("Einzeländerung "+id+" passt nicht zum Muster.");
        entries[id]=checkRecipe({...value,params:edit}).params;
      }
      if(Object.keys(entries).length)result.params[key]=entries;
      continue;
    }
    if(key==="bar"&&kind==="office"&&pattern==="standard"&&val===true){result.params.bar=true;continue}
    if(key!=="facade"&&!controls[kind]?.includes(key))throw Error("Unbekannter Musterparameter. Werkzeugversion prüfen.");
    if(key==="facade"||Object.hasOwn(booleans,key)){
      if(typeof val!=="boolean")throw Error("Öffnungszustand prüfen.");
    }else if(Object.hasOwn(systems,key)){
      if(!["steel","timber","concrete"].includes(val))throw Error("Tragwerk der Zone prüfen.");
    }else{
      const [name,lo,hi,scale=1000]=parameters[key];
      if(!Number.isFinite(val)||val<lo*scale||val>hi*scale||key!=="twist"&&!Number.isInteger(val))
        throw Error(name+" liegt außerhalb des Musterbereichs.");
    }
    result.params[key]=val;
  }
  if(params.sectorIndex>(params.sectors??24))throw Error("Sektor liegt außerhalb des eingestellten Rings.");
  return result;
}
function readRecipe(data){
  if(data?.format!==recipeFormat||typeof data.name!=="string"||!data.name.trim()||data.name.length>100)
    throw Error("Erwartet wird ein benanntes CAD-Rezept der Version 1.");
  return {name:data.name,recipe:checkRecipe(data.recipe)};
}
function localMap(points,width,height,pad){
  const range=k=>[Math.min(...points.map(p=>p[k])),Math.max(...points.map(p=>p[k]))];
  const [x,X]=range(0),[y,Y]=range(1);
  const factor=Math.min((width-2*pad)/Math.max(1,X-x),(height-2*pad)/Math.max(1,Y-y));
  return ([u,v])=>[+(width/2+(u-(x+X)/2)*factor).toFixed(2),+(height/2+(v-(y+Y)/2)*factor).toFixed(2)];
}
function preview(variant,pts,road){
  if(variant.floorPreview?.units?.length){
    const {units,cores,halls}=variant.floorPreview;
    const project=localMap([...units,...halls,...cores].flat(),208,66,2);
    const draw=(ring,color)=>shape("M"+ring.map(project).join("L")+"Z",color,"#42658a");
    const colors=["#aed3f4","#b5e3d8","#f4d6aa","#bfcaf4"];
    return svg(units.map((p,i)=>draw(p,colors[i%colors.length])).join("")+
      halls.map(p=>draw(p,"#f7f9fd")).join("")+cores.map(p=>draw(p,"#6682a0")).join(""),"0 0 208 66");
  }
  const pool=pts.concat(...variant.buildings.map(b=>b.lot?.length?b.lot:b.ring));
  const project=localMap(pool,152,76,4),path=points=>"M"+points.map(project).join("L")+"Z";
  const plot=road?line("M"+pts.map(project).join("L"),"#6387a3"):shape(path(pts),"#daf0e8","#4c9883");
  return svg(plot+variant.buildings.map(b=>b.lot?.length?line(path(b.lot),"#8fb9aa"):"").join("")+
    (variant.zones||[]).filter(z=>["parking","garage","drive"].includes(z.type)).slice(0,200)
      .map(z=>shape(path(z.ring),z.type==="drive"?"#abc5cf":"#e7b679","none")).join("")+
    variant.buildings.map(b=>b.plates?b.plates[0].polygons.map(poly=>
      '<path fill-rule="evenodd" fill="#5d97d0" stroke="#2d648e" d="'+poly.map(path).join("")+'"/>').join(""):
      shape(path(b.ring),"#5d97d0","#2d648e")).join(""),"0 0 152 76");
}
// Draw a thumbnail from the actual form meshes. A small depth buffer keeps
// overlapping wings and courtyard openings visible without a second 3D viewer.
function thumbnail(parts,path,view,rotation,target=null){
  const W=target?.width||440,H=target?.height||184,canvas=target||document.createElement("canvas");
  if(!target){canvas.width=W;canvas.height=H;canvas.setAttribute("aria-hidden","true")}
  const ctx=canvas.getContext("2d"),image=ctx.createImageData(W,H);
  const buffer=new Float32Array(W*H).fill(-Infinity);
  const [[ox,oz],[ex,ez]]=path;
  const angle=Math.atan2(ez-oz,ex-ox)+(view==="form"?.58:0)+rotation*Math.PI/2;
  const tilt=view==="form"?.53:view==="plan"?Math.PI/2:0;
  const c=Math.cos(angle),s=Math.sin(angle),u=Math.cos(tilt),v=Math.sin(tilt);
  const points=parts.map(({body:b})=>b.mesh_mm.vertices.map(([x,y,z])=>{
    x-=ox;z-=oz;y+=b.preview_base_mm;
    const depth=(z*c-x*s);
    return [x*c+z*s,depth*v-y*u,y*v+depth*u];
  }));
  const bounds=[Infinity,Infinity,-Infinity,-Infinity];
  for(const list of points)for(const [x,y] of list){
    bounds[0]=Math.min(bounds[0],x);bounds[1]=Math.min(bounds[1],y);
    bounds[2]=Math.max(bounds[2],x);bounds[3]=Math.max(bounds[3],y);
  }
  const [x0,y0,x1,y1]=bounds,scale=Math.min((W-14)/(x1-x0),(H-14)/(y1-y0));
  function triangle([x,y,z],[a,b,d],[e,f,g],color){
    const xx=Math.min(W-1,Math.ceil(Math.max(x,a,e))),yy=Math.min(H-1,Math.ceil(Math.max(y,b,f)));
    const l=Math.max(0,Math.floor(Math.min(x,a,e))),t=Math.max(0,Math.floor(Math.min(y,b,f)));
    a-=x;b-=y;d-=z;e-=x;f-=y;g-=z;
    const normal=a*f-b*e;
    if(Math.abs(normal)<1e-6)return;
    const dx=(b*g-d*f)/normal,dy=(d*e-a*g)/normal;
    const light=Math.max(.56,Math.min(1.05,.74+(.26-.45*dy-.32*dx)/Math.hypot(dx,dy,1)));
    const [red,green,blue]=color.map(channel=>channel*light);
    for(let j=t;j<=yy;j++)for(let i=l;i<=xx;i++){
      const m=((i-x)*f-(j-y)*e)/normal,n=(a*(j-y)-b*(i-x))/normal;
      if(m<0||n<0||m+n>1)continue;
      const k=j*W+i,w=z+d*m+g*n;
      if(w<=buffer[k])continue;
      buffer[k]=w;
      image.data.set([red,green,blue,255],4*k);
    }
  }
  parts.forEach(({body:b},k)=>{
    const colors=[[197,221,240],[137,187,209],[222,193,157],[162,199,186]];
    const ps=points[k].map(([x,y,z])=>[W/2+(x-(x0+x1)/2)*scale,H/2+(y-(y0+y1)/2)*scale,z*scale]);
    const color=target&&/^#[a-f0-9]{6}$/i.test(b.preview_color)?
      [1,3,5].map(i=>parseInt(b.preview_color.slice(i,i+2),16)):colors[k%colors.length];
    for(const face of b.mesh_mm.faces){
      if(face.length>4&&root.CadMesh){
        for(const [a,d,e] of root.CadMesh.triangles(b.mesh_mm,face))triangle(ps[a],ps[d],ps[e],color);
      }else for(let i=2;i<face.length;i++)
        triangle(ps[face[0]],ps[face[i-1]],ps[face[i]],color);
    }
  });
  for(let k=0;k<buffer.length;k++)if(buffer[k]>-Infinity&&
      (Math.abs(buffer[k]-buffer[k-1])>5||Math.abs(buffer[k]-buffer[k-W])>5))
    image.data.set([57,96,129,255],4*k);
  ctx.putImageData(image,0,0);
  return canvas;
}
function variantButton(variant,pts,road){
  const button=document.createElement("button"),m=variant.metrics;
  button.type="button";button.innerHTML=preview(variant,pts,road);
  const title=document.createElement("span"),text=document.createElement("small");
  const b=variant.buildings[0],n=variant.buildings.length;
  const size=([a,b])=>(Math.hypot(a[0]-b[0],a[1]-b[1])/1000).toLocaleString("de-DE",{maximumFractionDigits:1});
  const dims=size(b.path)+" × "+(b.depth/1000).toLocaleString("de-DE")+" m";
  const per=m.units/(m.floors*n);
  title.textContent=m.units&&m.units>n&&Number.isInteger(per)?per+" Whg./Etage":dims;
  text.textContent=n+" × "+m.floors+" Gesch. · "+(m.units?m.units+" Whg.":Math.round(m.floorArea).toLocaleString("de-DE")+" m²");
  button.title=variant.label+" · "+dims+" · "+text.textContent;
  button.append(title,text);
  return button;
}
function edgePicker(host,points,edges,change){
  host.replaceChildren();
  if(points.length<3){host.textContent="Erst eine Fläche zeichnen.";return}
  const project=localMap(points,320,118,17),ps=points.map(project);
  const paths=ps.map(([x,y],i)=>{
    const [u,v]=ps[(i+1)%ps.length],active=edges.has(i);
    return '<g data-segment="'+i+'" stroke="'+(active?"#ce660f":"#418c7d")+'">'+
      '<path d="M'+[x,y]+'L'+[u,v]+'" stroke-width="'+(active?4:2)+'"/>'+
      '<path d="M'+[x,y]+'L'+[u,v]+'" stroke-width="14" stroke-opacity="0"/>'+
      (ps.length<=24?'<g transform="translate('+[(x+u)/2,(y+v)/2]+')"><circle r="9" fill="'+(active?"#ce660f":"#fff")+
        '"/><text fill="'+(active?"white":"#1c5b50")+'" stroke="none" text-anchor="middle" y="4">'+(i+1)+'</text></g>':"")+"</g>";
  });
  host.innerHTML=svg(shape("M"+ps.join("L")+"Z","#e3f2eb")+paths.join(""),"0 0 320 118");
  const list=document.createElement("div");
  host.append(list);
  for(const [i,p] of points.entries()){
    const next=points[(i+1)%points.length];
    const button=document.createElement("button");
    const length=(Math.hypot(next[0]-p[0],next[1]-p[1])/1000).toLocaleString("de-DE",{maximumFractionDigits:2});
    button.textContent=(i+1)+" · "+length+" m";
    button.type="button";button.setAttribute("aria-label","Kante "+(i+1)+", Länge "+length+" m");
    button.setAttribute("aria-pressed",String(edges.has(i)));
    button.onclick=()=>{
      if(edges.has(i))edges.delete(i);else edges.add(i);
      change();host.querySelectorAll("button")[i]?.focus({preventScroll:true});
    };
    list.append(button);
  }
  host.querySelector("svg").onclick=e=>{
    const target=e.target.closest("[data-segment]");
    if(target)list.children[+target.dataset.segment]?.click();
  };
}
function cards(key,set,paint){
  return '<div class="vp-cards vp-'+key+'-cards">'+Object.entries(set).map(([v,label])=>
    '<button type="button" data-choice-for="'+key+'" data-value="'+v+'" aria-label="'+label+'" title="'+(key==="use"?labels[v]||label:label)+'">'+
    paint(v)+'<span>'+label+'</span></button>').join("")+"</div>";
}
const options=set=>Object.entries(set).map(([v,label])=>'<option value="'+v+'">'+label+'</option>').join("");
const field=(key,label,lo,hi,step="any",placeholder="Auto")=>'<label>'+label+'<input data-'+key+' type="number" step="'+step+'" min="'+lo+'" max="'+hi+'" placeholder="'+placeholder+'"></label>';
const action=(key,symbol,text,title=text)=>'<button type="button" data-'+key+' title="'+title+'" aria-label="'+title+'">'+icon(symbol)+(text?'<span>'+text+'</span>':"")+'</button>';
const switcher=(key,name,checked=false)=>'<label>'+name+'<input type="checkbox" data-'+key+(checked?" checked":"")+'></label>';
const tabs={buildings:"Gebäude",facades:"Fassaden",rules:"Regeln",parking:"Stellplätze"};
const forms={auto:"Auto",open:"Offen",freeClosed:"Geschlossen",closed:"Anbaukante",joined:"Verbunden"};
const profileLimits=["grz","gfz","bmz","cap","secondary","factor","boundary"];
const layouts={row:"Eine Reihe",court:"Parkhof"};
const usages=Object.fromEntries(Object.entries(types).map(([k,[v]])=>[k,v]));
// Hand-modelled buildings share the same type picker. Only the subsequent
// choice of a standard pattern or an existing building part differs.
const buildingCards=()=>cards("use",usages,illustration);
// Library entries are snapshots of bounded parameters. Geometry, selections,
// access grants and project information never become recipe fields.
function catalog(panel,url,read,apply,signal,beforeLoad){
  const grants=new URLSearchParams(root.location?.hash?.slice(1)||"");
  const ticket=grants.get("recipe_access"),access=grants.get("cad_access");
  const box=panel.querySelector("[data-catalog]");
  if(!ticket||!access||!url)return;
  box.hidden=false;
  const get=key=>box.querySelector("[data-lib-"+key+"]");
  const list=get("items"),message=get("status"),title=get("title"),history=get("history");
  const editor=get("editor"),write=get("new"),update=get("update"),filter=get("search");
  let items=[],versions=[],current=null,serial=0,pending=null,writing=false,canEdit=false;
  const validId=id=>typeof id==="string"&&/^(?:[a-f0-9]{32}|std-[a-z]+-(?:standard|alternate|third|fourth))$/.test(id);
  const parse=item=>{
    if(!validId(item?.id)||!Number.isSafeInteger(item.version)||item.version<1)throw Error("Ungültige Musterversion.");
    return {...readRecipe(item),id:item.id,version:item.version,builtin:item.id.startsWith("std-")};
  };
  function report(text,problem=false){
    message.textContent=text;message.classList.toggle("vp-lib-error",problem);
  }
  function controls(){
    editor.hidden=!canEdit||!read(false);
    write.disabled=writing;
    title.disabled=writing;
    update.hidden=!current||current.builtin;
    update.disabled=writing||!versions.length||versions[0].id!==current?.id||versions[0].version!==current?.version;
    history.hidden=versions.length<2;history.disabled=writing;
    get("reload").disabled=writing;
  }
  function selected(item,rows,saved=false){
    apply(item,saved);
    versions=rows;
    history.replaceChildren(...rows.map(row=>new Option("Version "+row.version,row.version)));
    history.value=item.version;
    current=item;title.value=item.name;
    controls();render();
  }
  function render(){
    list.replaceChildren();
    const text=filter.value.toLowerCase().trim();
    for(const item of items){
      const {kind,pattern}=item.recipe;
      if(text&&!(item.name+" "+types[kind][0]).toLowerCase().includes(text))continue;
      const button=document.createElement("button"),label=document.createElement("span"),tag=document.createElement("small");
      button.type="button";button.dataset.recipeId=item.id;
      button.innerHTML=illustration(kind,pattern);
      label.textContent=item.name;tag.textContent=(item.builtin?"Standard":"Eigenes")+" · V"+item.version;
      button.title=item.name;
      button.setAttribute("aria-pressed",String(item.id===current?.id));
      button.append(label,tag);button.disabled=writing;
      button.onclick=()=>load(item);
      list.append(button);
    }
    if(!list.children.length)list.textContent="Keine passenden Muster";
  }
  async function request(query="",body){
    const headers={"X-Recipe-Access":ticket,"X-CAD-Access":access};
    if(body)headers["Content-Type"]="application/json";
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
    if(!body){pending?.abort();pending=controller}
    try{
      const target=new URL(url,root.location.href);
      if(target.origin!==root.location.origin)throw Error("Ungültige Bibliotheksadresse.");
      if(target.pathname==="/editor/api/cad/library/recipes"){
        const search=new URLSearchParams(root.location.search);
        const project=search.get("chunk_project_id")||search.get("chunkProjectId")||search.get("project_id");
        if(project)target.searchParams.set("chunk_project_id",project);
      }
      for(const [k,v] of new URLSearchParams(query))target.searchParams.set(k,v);
      const response=await fetch(target,{method:body?"PUT":"GET",headers,
        body:body?JSON.stringify(body):undefined,signal:controller.signal,cache:"no-store",redirect:"error"});
      const result=await response.json();
      if(response.status===409)throw Error("Neuere Version vorhanden. Als Kopie speichern oder neu laden.");
      if(!response.ok)throw Error(result.message||"Bibliothek ist nicht verfügbar.");
      return result;
    }finally{clearTimeout(timeout)}
  }
  function cancel(){
    if(!writing){serial++;pending?.abort();pending=null}
  }
  function failed(e){
    report(e.name==="AbortError"?"Zeitüberschreitung. Bibliothek neu laden.":e.message||"Bibliothek nicht verfügbar.",true);
  }
  async function reload(){
    if(writing)return;
    const job=++serial;
    report("Muster werden geladen …");
    try{
      const result=await request();
      if(job!==serial)return;
      items=result.items.map(parse).filter(v=>!beforeLoad||custom(v.recipe.kind))
        .sort((a,b)=>a.builtin-b.builtin||a.name.localeCompare(b.name,"de"));
      canEdit=result.edit===true;
      controls();render();report(items.length+" Muster · "+(canEdit?"persönliche Bibliothek":"nur Lesen"));
    }catch(error){if(job===serial)failed(error)}
  }
  async function load(item,version){
    if(writing)return;
    beforeLoad?.();
    const job=++serial;
    report("Version wird geladen …");
    try{
      const query="?id="+item.id;
      const data=await request(query+(version?"&version="+version:""));
      if(job!==serial)return;
      const rows=version?versions:data.items.map(parse).sort((a,b)=>b.version-a.version);
      const entry=version?parse(data.item):rows[0];
      if(!entry||entry.id!==item.id||version&&version!==entry.version||rows.some(v=>v.id!==item.id))
        throw Error("Musterversion nicht verfügbar.");
      selected(entry,rows);
      report(entry.name+" · V"+entry.version+" geladen");
    }catch(error){
      if(job===serial){
        if(current)history.value=current.version;
        failed(error);
      }
    }
  }
  async function save(revise){
    if(writing||!canEdit)return;
    let snapshot;
    try{
      const body={format:recipeFormat,name:title.value.trim(),recipe:read(true)};
      readRecipe(body);
      if(revise){
        if(!current||current.builtin||current.id!==versions[0]?.id||current.version!==versions[0]?.version)
          throw Error("Aktuelle Version auswählen.");
        Object.assign(body,{id:current.id,version:current.version});
      }
      snapshot=JSON.stringify(body.recipe);
      cancel();writing=true;controls();render();report("Wird gespeichert …");
      const data=await request("",body);
      const entry=parse(data.item);
      items=[entry,...items.filter(v=>v.id!==entry.id)];
      if(snapshot===JSON.stringify(read(false))&&box.open&&panel.isConnected&&!panel.hidden){
        selected(entry,revise?[entry,...versions]:[entry],true);
      }
      report(entry.name+" · V"+entry.version+" gespeichert");
    }catch(error){failed(error)}
    finally{writing=false;controls();render()}
  }
  function detach(){
    cancel();current=null;versions=[];title.value="";controls();
  }
  box.addEventListener("input",e=>e.stopPropagation());
  box.addEventListener("change",e=>e.stopPropagation());
  const launch=panel.querySelector("[data-open-templates]");
  launch.hidden=false;
  launch.onclick=()=>{box.showModal();reload()};
  box.onclose=cancel;
  box.onkeydown=e=>e.stopPropagation();
  get("close").onclick=()=>box.close();
  filter.oninput=render;get("reload").onclick=reload;
  write.onclick=()=>save(false);update.onclick=()=>save(true);
  history.onchange=()=>{if(current)load(current,Number(history.value))};
  signal?.addEventListener("abort",cancel,{once:true});
  return {detach,cancel,controls};
}
function catalogMarkup(){
  return '<dialog data-catalog hidden aria-label="Gespeicherte Muster">'+
        '<div class="vp-site-heading"><strong>Gespeicherte Muster</strong>'+action("lib-close","close","","Schließen")+'</div>'+
        '<div class="vp-lib-row"><input data-lib-search type="search" aria-label="Muster suchen" placeholder="Muster suchen">'+
        '<select data-lib-history aria-label="Musterversion" hidden></select>'+
        action("lib-reload","reset","","Bibliothek neu laden")+'</div>'+
        '<div data-lib-items class="vp-cards"></div>'+
        '<div data-lib-editor hidden><div class="vp-lib-row"><input data-lib-title maxlength="100" placeholder="Mustername" aria-label="Mustername">'+
        action("lib-new","plus","Neu speichern")+action("lib-update","load","Neue Version")+'</div>'+
        '<small>Speichert Name und Musterparameter ohne Grundstück und Projektgeometrie.</small></div>'+
        '<small data-lib-status role="status" aria-live="polite"></small></dialog>';
}
function modelCatalog(host,url,read,apply,beforeLoad){
  if(!new URLSearchParams(root.location?.hash?.slice(1)||"").has("recipe_access"))return;
  const box=document.createElement("section");
  box.className="vp-site vp-library";box.innerHTML=action("open-templates","books","Gespeicherte Muster")+catalogMarkup();
  host.before(box);
  const control=catalog(box,url,strict=>{
    try{
      const value=read();
      if(!value?.kind)return null;
      return checkRecipe(value);
    }catch(error){if(strict)throw error;return null}
  },apply,undefined,beforeLoad);
  if(!control){box.remove();return}
  return {...control,show(enabled){
    box.hidden=!enabled;
    if(!enabled){box.querySelector("dialog").close();control.cancel()}
    control.controls();
  }};
}
function structureIcon(key){
  const paths={
    steel:shape("M25 10H91V18H62V54H91V62H25V54H54V18H25Z","#65869f"),
    timber:shape("M29 9H87V63H29Z","#e5b174")+line("M32 20Q46 25 52 16T82 15M35 32Q61 11 80 38M42 54Q46 25 71 39T61 57M51 47Q60 36 66 48T51 47","#92592f"),
    concrete:shape("M29 9H87V63H29Z","#c0cbd3")+line("M35 17H81V55H35ZM40 22h3m30 0h3M40 50h3m30 0h3M48 30l6 3-5 4ZM63 46l6-3-3-6Z","#53697d"),
    masonry:shape("M17 11H99V61H17Z","#c98163")+line("M17 28H99M17 44H99M44 11V28M72 11V28M30 28V44M58 28V44M86 28V44M44 44V61M72 44V61","#fff3df")
  };
  return svg(paths[key]);
}
function markup(){
  return '<nav class="vp-pages" aria-label="Bebauungsplanung">'+Object.entries(tabs).map(([key,title])=>
    '<button type="button" data-page-key="'+key+'">'+icon(key)+'<span>'+title+'</span></button>').join("")+'</nav>'+
  '<div class="vp-site-scroll">'+
    '<div data-pane="buildings">'+catalogMarkup()+
      '<select hidden data-use aria-label="Nutzung">'+options(usages)+'</select>'+
      buildingCards()+
      '<div data-recipe hidden><input type="hidden" value="form" data-stage>'+
        cards("stage",{...stages,complete:"Gesamtmodell"},key=>icon(key==="complete"?"plan":key))+
        '<label data-program-row hidden>Raumaufteilung<select data-program></select></label></div>'+
      '<div data-system-row><strong>Tragwerk</strong><select hidden aria-label="Tragwerk" data-system>'+options(materials)+'</select>'+
        cards("system",materials,structureIcon)+'<small data-system-info role="status"></small>'+
        '<canvas hidden data-frame-preview width="860" height="420" aria-label="Tragwerk des ersten Gebäudes"></canvas></div>'+
      '<div data-floor-mode hidden><label title="Grundriss">'+icon("plan")+'<select data-floor-source aria-label="Grundriss">'+
        '<option value="shape">Musterform</option>'+
        '<option value="programme">Raumprogramm</option></select></label>'+
        '<div data-floor-fields hidden><select data-floor-category aria-label="Kategorie"></select>'+
        '<select data-floor-subtype aria-label="Unterkategorie"></select>'+
        action("floor-edit","draw","","Raumprogramm bearbeiten")+'</div></div>'+
      '<div class="vp-site-programs" aria-label="Grundrissvarianten" hidden></div>'+
      '<div data-floor-result hidden><div class="vp-floor-heading">'+
        '<select data-floor-building aria-label="Vorschau Gebäude" hidden></select>'+
        '<select data-floor-level aria-label="Vorschau Geschoss"></select><small data-floor-report></small></div>'+
        '<button type="button" data-enlarge title="Grundriss vergrößern" aria-label="Grundriss vergrößern"><span data-floor-drawing></span>'+icon("expand")+'</button></div>'+
        '<div class="vp-site-heading"><strong data-pattern-name>Muster</strong>'+
        '<div data-view-controls hidden>'+action("projection","form","","3D-Ansicht")+
          action("topview","plan","","Draufsicht")+action("facade","front","","Ansicht von vorn")+
          action("rotate","reset","","Vorschau um 90° drehen")+'</div>'+
        '<button type="button" data-open-templates hidden title="Gespeicherte Muster" aria-label="Gespeicherte Muster">'+icon("books")+'</button>'+
        action("load","load","","Rezept laden")+action("save","save","","Rezept speichern")+'</div>'+
        '<input type="file" accept=".json,application/json" hidden data-file>'+
        '<input type="hidden" value="standard" data-pattern><div data-pattern-list></div>'+
        '<select hidden data-home-shape>'+options({"":"Automatisch",...patternNames("house")})+'</select>'+
      '<div class="vp-levels">'+field("target",icon("buildings")+"Gebäude",1,80,1)+field("count",icon("levels")+"Geschosse",1,30,1,"–")+
        switcher("auto","Auto",true)+
        '<details data-site-volumes hidden><summary aria-label="3D-Änderungen" title="3D-Änderungen und weitere Körper">'+icon("form")+'</summary>'+
        '<div><label><span>Bearbeitete Form beibehalten</span><input type="checkbox" data-preserve-form checked></label>'+
        '<small>Zusätzliche Körper einem Gebäude zuordnen. Ohne Zuordnung bleiben sie eigenständig.</small>'+
        '<div data-attachments></div></div></details></div>'+
    '</div>'+
    '<div data-pane="facades" hidden>'+
      '<div class="vp-skin-heading"><strong data-skin-title>Fassaden</strong><div data-facade-tools></div></div>'+
      '<input type="hidden" value="bare" data-skin>'+
      cards("skin",{bare:"Offen",sample:"Raster",band:"Fensterband",full:"Bodentief"},v=>svg(
        (v==="bare"?"":shape("M15 10H101V62H15Z",v==="full"?"#a5e1dc":"#b6dcec"))+
        (v==="band"?shape("M15 26H101V36H15ZM15 52H101V62H15Z","#e4e9ef"):"")+
        line("M15 62V10H101V62ZM15 36H101M43 10V62M73 10V62","#244769")+
        (v==="sample"?line("M29 10V62M58 10V62M87 10V62M15 26H101M15 52H101","#6088a0"):"")
      ))+'<small data-skin-hint></small>'+
      '<div data-comparisons hidden><strong>Systemvergleich</strong><div class="vp-products">'+
        '<button type="button" data-panel-choice="tectiva"><i data-pattern="grid"></i><b>EQUITONE</b><span>[tectiva]</span></button>'+
        '<button type="button" data-panel-choice="carat"><i data-pattern="grid"></i><b>Swisspearl</b><span>Carat Largo</span></button>'+
        '<button type="button" data-profile-choice="fws50"><i></i><b>Schüco</b><span>FWS 50</span></button>'+
        '<button type="button" data-profile-choice="therm50"><i></i><b>RAICO</b><span>THERM+ H-I</span></button></div></div>'+
      '<div data-finishes hidden><strong>Fassadensystem</strong><div class="vp-products"></div><small data-finish-message hidden role="alert"></small></div>'+

    '</div>'+
    '<div data-pane="rules" hidden>'+
      '<nav class="vp-rule-tabs" aria-label="Regelbereich">'+
        '<button type="button" data-group="model" aria-pressed="true">Platzierung</button>'+
        '<button type="button" data-group="limits" aria-pressed="false">Bauregeln</button>'+
        '<button type="button" data-group="plot" aria-pressed="false">Grundstück</button></nav>'+
      '<div data-rule-group="model">'+
      '<div class="vp-placement"><strong>Platzierung</strong><div class="vp-site-options" aria-label="Lagevarianten"></div></div>'+
      '</div><div data-rule-group="limits" hidden>'+

      '<div class="vp-settings">'+field("rise","Geschosshöhe (m)",2.2,8)+field("grid","Raster (m)",2.5,15)+
      '<div data-construction hidden>'+

        '<label data-roof-row>Dach<select data-roof>'+options(materials)+'</select></label>'+
        '<details data-parameters><summary title="Muster anpassen" aria-label="Muster anpassen">'+icon("rules")+'</summary><div class="vp-pair" data-params></div></details>'+
        '</div></div>'+
      '<div data-structure><strong>Bauweise</strong><select hidden data-form aria-label="Bauweise">'+options(forms)+'</select>'+
        cards("form",forms,diagram)+'<small data-form-hint></small>'+
        '<div data-closed hidden><strong>Anbaukanten wählen</strong><div data-edges></div></div></div>'+
      '<label>Entwurfsziel<select data-objective>'+options({balance:"Ausgewogen",floorArea:"Mehr Geschossfläche",footprint:"Mehr Grundfläche"})+'</select></label>'+
      '<label>Gebietsprofil<select data-area><option>WA</option></select></label>'+
      '<div class="vp-pair" data-density></div>'+
      '</div><div data-rule-group="plot" hidden>'+
      '<div class="vp-cards vp-route-cards">'+["area","road"].map((key,i)=>'<button type="button" data-route="'+key+'">'+diagram(key)+'<span>'+(i?"Straßenlinie":"Fläche")+'</span></button>').join("")+'</div>'+
      '<div class="vp-pair" data-road hidden><label>Seite<select data-side>'+options({both:"Beidseitig",left:"Links",right:"Rechts"})+'</select></label>'+
        field("aisle","Breite · m",2,40,.5)+'</div>'+
      '<div data-parcel>'+switcher("whole","Ganze Grenze übernehmen")+'</div>'+switcher("divide","Grundstücke teilen",true)+
      switcher("setbacks","Abstandsflächen anzeigen",true)+
      '<details data-constraints><summary>Baufeld und Bestand <span data-scope-count></span></summary>'+
        '<div data-invalid-scope hidden><small>Gespeicherte Vorgaben sind unlesbar.</small>'+action("reset-scope","reset","Vorgaben verwerfen")+'</div>'+
        '<div data-contours></div><small data-contour-hint></small>'+
        '<strong>Baulinien</strong><small>Kante wählen und Versatz nach innen in Metern angeben.</small>'+
        '<div data-lines></div><div class="vp-pair" data-offsets></div></details>'+
      '<div class="vp-site-actions">'+action("reset","reset","Neu zeichnen")+action("outline","file","Nur Umriss")+'</div>'+
      '<div data-check-row hidden>'+action("check","check","Bestand prüfen")+'<small data-check-result role="status"></small></div>'+
      '<details data-summary hidden><summary>'+icon("chart")+' Kennzahlen zum Grundstück</summary><div class="vp-metrics"></div></details>'+
    '</div></div>'+
    '<div data-pane="parking" hidden>'+
      '<label data-parking-row>Bedarf<select data-parking>'+options({standard:"2 je Wohnung",bound:"0,5 · BayWoFG",custom:"Eigener Wert"})+'</select></label>'+
      '<label data-custom hidden><span data-rate-title>Plätze je Wohnung</span><input data-rate type="number" min="0" max="6" step="any" value="1"></label>'+
      '<label data-garage-row>Tiefgarage<select data-garage>'+options({auto:"Automatisch",off:"Nein",prefer:"Bevorzugen"})+'</select></label>'+
      '<div data-layout-row><select hidden data-layout aria-label="Anordnung">'+options(layouts)+'</select>'+cards("layout",layouts,diagram)+'</div>'+
      '<details><summary>Stellplatzmaße und Zufahrt</summary><div class="vp-pair" data-parking-limits></div></details>'+
      '<small>Kommunale Satzung und Befahrbarkeit prüfen.</small>'+
    '</div>'+
  '</div>'+
  '<div class="vp-results">'+
    '<div class="vp-site-state"><output aria-live="polite"></output></div>'+
    '<div class="vp-site-toolbar">'+action("info","info","","Details und Prüfhinweise")+action("undo","back","","Letzten Punkt entfernen")+
      action("end","check","Abschließen","Umriss abschließen (Esc)")+action("build","plus","Erstellen")+
    '</div></div>'+
    '<dialog data-site-info><div class="vp-site-heading"><strong data-info-title></strong>'+action("dismiss","close","","Schließen")+'</div>'+
      '<div data-plan-large></div><small data-floor-details></small><small data-stage-hint></small>'+
      '<small data-floor-brief></small><small data-scope-note>Rechteckiger Baukörper mit Randtragwerk. Stellplätze und Dichte beziehen sich auf das Grundstücksmuster.</small>'+
      '<small data-footnote></small><div data-info-text></div>'+
      '<details><summary>Abstände und Höhe</summary><div class="vp-pair" data-limits></div></details>'+
      '<small>Entwurfswerte · Festsetzungen vor Ort prüfen.</small>'+
      '<details data-sources hidden><summary>Quellen und Annahmen</summary><div data-source-list></div></details>'+
      '<section data-floor-notes><strong>Prüfhinweise</strong><div></div></section></dialog>';
}
const sections={
  density:["grz","gfz","bmz","cap","secondary","green"],
  limits:["factor","boundary","maxHeight","maxFloors","pitch","overhang","plinth","attic"],
  "parking-limits":["bayWidth","bayDepth","lane","garages","rampWidth","slope","drop","apron","grossSpace","basements"]
};
const ruleFields=Object.values(sections).flat();
// The drawing stays in project coordinates. Only the server query and the
// persisted snapshot are relative to the first point of the site.
function siteConstraints(get,onChange){
  const lines=new Set(),offsets=new Map(),entries=[];
  let shapeKey="",invalid=false;
  function reset(contours,original){
    lines.clear();offsets.clear();entries.length=0;shapeKey="";
    get("contours").replaceChildren();get("offsets").replaceChildren();
    const available=new Map(contours.map(c=>[JSON.stringify(c.ring),c]));
    invalid=false;
    try{
      const saved=JSON.parse(original?.study?.rules?.siteConstraints||"{}");
      const attach=(ring,role)=>{
        if(!Array.isArray(ring)||ring.length<3||ring.length>128||
           ring.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isSafeInteger)))throw Error();
        const absolute=ring.map(p=>p.map((x,k)=>x+original.ring[0][k])),key=JSON.stringify(absolute);
        const item=available.get(key)||{ring:absolute,label:"Gespeichert"};
        available.set(key,{...item,role});
      };
      if(saved.buildable)attach(saved.buildable,"buildable");
      for(const ring of saved.exclusions||[])attach(ring,"excluded");
      for(const {edge,offset} of saved.buildingLines||[]){
        if(!Number.isInteger(edge)||edge<0||edge>=original.ring.length||!Number.isInteger(offset)||offset<0||offset>1e6)throw Error();
        lines.add(edge);offsets.set(edge,offset);
      }
    }catch{invalid=true}
    get("invalid-scope").hidden=!invalid;
    get("reset-scope").onclick=()=>{reset(contours,null);onChange()};
    for(const {label,ring,role} of available.values()){
      const row=document.createElement("label"),select=document.createElement("select"),text=document.createElement("span");
      const project=localMap(ring,52,36,3);
      row.innerHTML=svg(shape("M"+ring.map(project).join("L")+"Z","#dce9f5"),"0 0 52 36");
      const sqm=Math.abs(ring.reduce((sum,[x,y],i)=>{
        const [u,v]=ring[(i+1)%ring.length];return sum+x*v-y*u;
      },0))/2e6;
      text.textContent=label+" · "+sqm.toLocaleString("de-DE",{maximumFractionDigits:1})+" m²";
      select.innerHTML=options({off:"Aus",buildable:"Baufeld",excluded:"Sperrfläche"});
      select.value=role||"off";
      select.oninput=()=>{
        if(select.value==="buildable")for(const entry of entries)
          if(entry.select!==select&&entry.select.value==="buildable")entry.select.value="off";
      };
      entries.push({ring,select});row.append(text,select);get("contours").append(row);
    }
    get("contour-hint").textContent=entries.length?"Ein Baufeld und beliebige Sperrflächen aus der Zeichnung wählen.":
      "Für Baufeld oder Bestand zuerst einen Umriss oder ein Rechteck auf dieser Ebene zeichnen.";
    get("constraints").open=!!original?.study?.rules?.siteConstraints;
  }
  function refresh(mode,points){
    get("constraints").hidden=mode!=="area";
    if(mode!=="area")return;
    const key=JSON.stringify([points,[...lines]]);
    if(key!==shapeKey){
      shapeKey=key;
      edgePicker(get("lines"),points,lines,onChange);
      for(const edge of offsets.keys())if(!lines.has(edge))offsets.delete(edge);
      get("offsets").replaceChildren();
      for(const edge of lines){
        const id="offset-"+edge;
        get("offsets").insertAdjacentHTML("beforeend",field(id,"Kante "+(edge+1)+" · m",0,1000,.001,"0"));
        const input=get(id);
        input.value=(offsets.get(edge)||0)/1000;
        input.oninput=()=>offsets.set(edge,Math.round(+input.value*1000));
      }
    }
    let active=lines.size;
    for(const {select} of entries){
      select.parentNode.dataset.role=select.value;
      if(select.value!=="off")active++;
    }
    get("scope-count").textContent=active?"· "+active+" aktiv":"";
  }
  function read(origin){
    const value={};
    for(const {select,ring} of entries){
      if(select.value==="off")continue;
      const local=origin?ring.map(p=>p.map((x,k)=>x-origin[k])):ring;
      if(select.value==="buildable")value.buildable=local;
      else (value.exclusions??=[]).push(local);
    }
    if(lines.size)value.buildingLines=[...lines].map(edge=>({edge,offset:offsets.get(edge)||0}));
    return value;
  }
  function validate(){
    if(get("constraints").hidden)return;
    if(invalid)return "Unter Regeln die Grundstücksvorgaben prüfen.";
    if(lines.size>16)return "Maximal 16 Baulinien auswählen.";
    const rings=entries.filter(item=>item.select.value==="excluded");
    if(rings.length>128||rings.reduce((sum,item)=>sum+item.ring.length,0)>4096)
      return "Maximal 128 Sperrflächen mit zusammen 4.096 Punkten auswählen.";
  }
  function splitEdge(split){
    const old=read().buildingLines||[];
    lines.clear();offsets.clear();
    for(const {edge,offset} of old){
      for(const i of splitIndices(edge,split)){lines.add(i);offsets.set(i,offset)}
    }
  }
  return {reset,refresh,validate,read,lines,splitEdge};
}
function splitIndices(edge,split){
  return edge===split?[edge,edge+1]:[edge>split?edge+1:edge];
}
const units={grz:"GRZ I",gfz:"GFZ",bmz:"BMZ",cap:"GRZ II · Kappung",green:"Grünanteil min.",secondary:"GRZ · Zuschlag",
  factor:"Faktor H",boundary:"Randabstand · m",pitch:"Dachneigung · °",overhang:"Überstand · m",plinth:"Geländeversatz · m",
  maxHeight:"Höhe max. · m",maxFloors:"Geschosse max.",attic:"DG-Anteil BMZ",garages:"Garagenanteil",
  bayWidth:"Stellplatzbreite · m",bayDepth:"Stellplatztiefe · m",lane:"Fahrgasse · m",rampWidth:"Rampe · m",
  slope:"Gefälle · %",drop:"TG-Tiefe · m",apron:"Vorlauf · m",grossSpace:"TG m² je Platz",basements:"TG-Ebenen"};
function initialProgramme(c,item,version,count,areaM2,homes=1){
    const room=(p,id)=>({id,profile:p.profile,name:p.name,baseM2:p.baseM2,source:"Entwurfswert",
      routes:[{group:p.group}]});
    const zone=(id,p)=>({id,category:c.id,subtype:item.id,name:p.name,copies:1,
      levels:Array.from({length:count},(_,i)=>i),rooms:[room(p,"r"+id)]});
    const [main,other]=item.profiles;
    const zones=[zone("haupt",main)];
    if(c.id==="K01"){
      zones[0].copies=homes;
      zones[0].name=item.name;
      zones[0].rooms.push(room(other,"rzimmer"),{...room({profile:"01.03",name:"Bad",baseM2:6,group:"Bewohner"},"rbad"),kitHint:"bath"});
    }else{
      // Separate accessible units start on the shared corridor. The
      // programme editor can combine rooms, mix uses and change floors.
      zones[0].copies=Math.max(1,Math.min(18,Math.floor((areaM2*.62-other.baseM2-18)/Math.max(28,main.baseM2))));
      zones.push(zone("neben",other));
      const wc=zone("service",{profile:"01.03",name:"Sanitärbereich",group:main.group,baseM2:10});
      wc.rooms[0].kitHint="toilet";zones.push(wc);
    }
    return {schema:"vp-room-program/1",catalogVersion:version,count,zones,relations:[]};
  }

function mount(panel,{onChange,onFinish,send,libraryUrl,signal,planUrl}){
  const area=document.createElement("div");
  area.className="vp-site";area.hidden=true;area.innerHTML=markup();panel.append(area);
  const el=s=>area.querySelector(s),get=k=>el("[data-"+k+"]"),all=s=>[...area.querySelectorAll(s)];
  const status=el("output");
  const info=get("site-info");
  // An explicit choice applies to all wall plans. Leave individual choices
  // from the detailed facade editor alone until the user picks a finish.
  let finish=null,marked="existing";
  function selectFinish(id,explicit=false){
    marked=id;finish=explicit?id:null;
    for(const button of all("[data-product-finish]"))button.setAttribute("aria-pressed",String(button.dataset.productFinish===id));
    get("finishes").querySelector("strong").textContent=id==="mixed"?"Fassadensystem · je Gebäude":"Fassadensystem";
  }
  function finishes(items){
    const box=el("[data-finishes] .vp-products");
    box.replaceChildren();
    for(const p of items||[]){
      const button=document.createElement("button"),swatch=document.createElement("i");
      button.type="button";button.dataset.productFinish=p.id;
      button.title=p.name+" · "+p.title;
      swatch.style.backgroundColor=p.swatch;
      swatch.dataset.pattern=p.pattern;
      if(p.pattern==="grid"&&p.moduleMm)swatch.style.backgroundSize="30px "+Math.round(30*p.moduleMm[1]/p.moduleMm[0])+"px";
      const brand=document.createElement("b"),series=document.createElement("span");
      brand.textContent=p.brand;series.textContent=p.series;
      button.append(swatch,brand,series);
      button.onclick=()=>{
        if(marked===p.id&&finish!==null)return;
        const prior={marked,finish};
        selectFinish(p.id,true);
        onFinish?.(p.id,()=>selectFinish(prior.marked,prior.finish!==null));
      };
      box.append(button);
    }
    get("finishes").hidden=!(full()||!isRecipe())||!box.children.length;
    selectFinish(marked,finish!==null);
  }
  function showGroup(key){
    for(const node of all("[data-rule-group]"))node.hidden=node.dataset.ruleGroup!==key;
    for(const button of all(".vp-rule-tabs button"))button.setAttribute("aria-pressed",String(key===button.dataset.group));
    el(".vp-site-scroll").scrollTop=0;
  }
  for(const button of all(".vp-rule-tabs button"))button.onclick=()=>showGroup(button.dataset.group);
  for(const key of ["parameters","site-volumes"]){
    const box=get(key);
    box.ontoggle=()=>{
      if(box.open)get(key==="parameters"?"site-volumes":"parameters").open=false;
    };
  }
  function showInfo(){
    const plan=!get("floor-result").hidden,large=get("plan-large");
    large.replaceChildren();
    if(plan)large.append(get("floor-drawing").firstElementChild.cloneNode(true));
    get("info-title").textContent=plan?(lastPlan?subtype().name:"Grundriss")+" · "+get("floor-level").selectedOptions[0].textContent:"Entwurf · "+types[kind()][0];
    for(const key of ["floor-brief","scope-note"])get(key).hidden=!full();
    get("floor-details").hidden=!plan;
    get("footnote").hidden=full()||!isRecipe();
    const summary=[...status.childNodes].map(n=>(n.classList?.contains("vp-site-distance")?" · ":"")+n.textContent).join("");
    get("info-text").textContent=[summary,status.title].filter(Boolean).join(" · ");
    info.showModal();
  }
  get("info").onclick=get("enlarge").onclick=showInfo;
  get("dismiss").onclick=()=>info.close();
  signal.addEventListener("abort",()=>info.close(),{once:true});
  const sizing=new ResizeObserver(()=>{
    const height=panel.offsetParent?.clientHeight||0;
    const room=height-panel.offsetTop-(panel.classList.contains("editor-pencil")&&panel.offsetTop>80?112:14);
    area.style.setProperty("--vp-room",room+"px");
    area.classList.toggle("vp-low",room>0&&room<647);
    area.classList.toggle("vp-short",room>0&&room<560);
  });
  sizing.observe(panel);
  if(panel.parentElement)sizing.observe(panel.parentElement);
  signal.addEventListener("abort",()=>sizing.disconnect(),{once:true});
  let loading,library,startRules={},view="form",rotation=0,display;
  const editedLimits=new Set();
  let free=false;
  const edges=new Set();
  const constraints=siteConstraints(get,onChange);
  const kind=()=>get("use").value;
  const isRecipe=()=>custom(kind());
  const full=()=>get("floor-source").value==="programme"&&(!isRecipe()||get("stage").value==="complete");
  const catalogue=()=>library?.floorProgrammes;
  const categories=()=>catalogue()?.categories||[];
  const category=()=>categories().find(c=>c.id===get("floor-category").value);
  const subtype=()=>category()?.subtypes.find(t=>t.id===get("floor-subtype").value);
  let edited=null,cores=0,lastPlan=null,chosenHome=false,chosenFloors=false,missingProgramme=false;
  function brief(){
    const item=subtype();
    get("floor-brief").textContent=missingProgramme?"Gespeichertes Raumprogramm fehlt. Zum Ersetzen eine Unterkategorie wählen.":
      edited?"Eigenes Programm · "+edited.zones.map(z=>z.copies+" × "+z.name).join(" · "):
      item?"Vorschlag · "+item.profiles.map(p=>p.name+" ("+p.baseM2+" m²)").join(" + "):"Katalog wird geladen …";
  }
  function subtypes(value){
    const list=category()?.subtypes||[],node=get("floor-subtype");
    node.replaceChildren(...list.map(t=>new Option(t.name,t.id)));
    if(list.some(t=>t.id===value))node.value=value;
    brief();
  }
  function populate(values){
    const preferred={house:"K01",complex:"K01",office:"K02",school:"K03",university:"K05",tower:"K02",
      hall:"K17",culture:"K12",conservatory:"K27",stadium:"K29"};
    const node=get("floor-category");
    node.replaceChildren(...categories().map(c=>new Option(c.name,c.id)));
    node.value=values.floorCategory||preferred[kind()];
    subtypes(values.floorSubtype||({complex:"K01.mehrfamilienhaus",tower:"K02.burohochhaus"})[kind()]);
  }
  function programme(count,areaM2,homes=1){
    if(missingProgramme)throw Error("Gespeichertes Raumprogramm fehlt. Zum Ersetzen eine Unterkategorie wählen.");
    if(edited){
      if(edited.count!==count)throw Error("Geschosszahl im Raumprogramm anpassen oder das Programm zurücksetzen.");
      return structuredClone(edited);
    }
    const item=subtype(),c=category();
    if(!item||!c)throw Error("Gebäudekatalog nicht verfügbar. Gebietsprofile neu laden.");
    return initialProgramme(c,item,catalogue().version,count,areaM2,homes);
  }
  let seedArgs=null;
  function previewPlan(plans){
    const result=get("floor-result"),building=get("floor-building");
    result.hidden=!plans;
    if(!plans){lastPlan=null;get("floor-notes").hidden=true;return}
    const previous=+building.value;
    building.replaceChildren(...plans.map((p,i)=>new Option("Gebäude "+(i+1)+(p.programReport.placementPending?" · offen":""),i)));
    building.hidden=plans.length<2;
    building.value=String(Math.min(previous,plans.length-1));
    building.onchange=()=>showPlan(plans[+building.value]);
    building.onchange();
  }
  // Slice the very same local part outlines used by the wing/sector model.
  function previewStrips(models,count,rise){
    const building=get("floor-building"),levels=get("floor-level");
    // A double-height concert hall has a single walkable floor.
    if(kind()==="culture")count=1;
    const previous=+building.value,level=+levels.value;
    building.replaceChildren(...models.map((_,i)=>new Option("Gebäude "+(i+1),i)));
    building.hidden=models.length<2;
    building.value=String(Math.min(previous,models.length-1));
    levels.replaceChildren(...Array.from({length:count},(_,i)=>new Option(i?i+". OG":"Erdgeschoss",i)));
    levels.value=String(Math.min(level,count-1));
    function draw(){
      const items=models[+building.value],base=+levels.value*rise,cut=base+1200;
      const order=["deck","room","glass","stairs","lift","wall","column","door"];
      const slice=items.filter(p=>p.t&&p.type!=="deck"?p.y<=cut&&cut<p.y+p.t:p.y>=base&&p.y<base+rise)
        .sort((a,b)=>order.indexOf(a.type)-order.indexOf(b.type));
      const points=items.flatMap(p=>p.ring),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
      const x=Math.min(...xs),X=Math.max(...xs),y=Math.min(...ys),Y=Math.max(...ys);
      const {svg}=planView({outline:{points:[[x,y],[X,y],[X,Y],[x,Y]]}});
      svg.setAttribute("viewBox",[x-700,y-700,X-x+1400,Y-y+1400].join(" "));
      svg.setAttribute("aria-label","Grundriss "+levels.selectedOptions[0].textContent);
      const palette={deck:"#fff",room:"#e5f1fb",glass:"#6ab7d4",wall:"#597087",column:"#223d58",stairs:"#fcfdff",lift:"#eef2f8"};
      function mark(tag,attrs){
        const node=document.createElementNS(svg.namespaceURI,tag);
        for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
        svg.append(node);
        return node;
      }
      const line=(a,b)=>mark("polyline",{points:[a,b].join(" "),stroke:"#496881","stroke-width":36,fill:"none"});
      let rooms=0,cores=0;
      for(const {type,ring,name} of slice){
        const [a,b,c,e]=ring;
        if(type==="door"){
          const dx=b[0]-a[0],dy=b[1]-a[1],r=Math.hypot(dx,dy);
          const sweep=dx*(c[1]-a[1])-dy*(c[0]-a[0])<0?1:0;
          mark("path",{d:"M"+a+"L"+c+"A"+r+","+r+" 0 0 "+sweep+" "+b,stroke:"#4d718c","stroke-width":32,fill:"none"});
          continue;
        }
        mark("polygon",{points:ring.join(" "),fill:palette[type],stroke:type==="glass"?"#479fc4":"#71849a","stroke-width":type==="deck"?42:24,"data-part":type});
        if(type==="stairs"){
          cores++;
          for(let i=1;i<=11;i++){
            const along=(p,q)=>p.map((v,j)=>v+(q[j]-v)*i/14);
            line(along(a,e),along(b,c));
          }
          line(a.map((v,j)=>(v+b[j])/2),e.map((v,j)=>(v+c[j])/2));
        }
        if(type==="lift"){line(a,c);line(b,e)}
        if(type==="room"){
          rooms++;
          const w=Math.max(...ring.map(p=>p[0]))-Math.min(...ring.map(p=>p[0]));
          const font=Math.min(780,w*1.35/name.length);
          mark("text",{x:(a[0]+c[0])/2,y:(a[1]+c[1])/2,"font-size":font,fill:"#24496c","text-anchor":"middle"}).textContent=name;
        }
      }
      get("floor-drawing").replaceChildren(svg);
      const summary=rooms+(rooms===1?" Raum":" Räume")+(cores?" · "+cores+(cores===1?" Kern":" Kerne"):"");
      get("floor-details").textContent=get("floor-report").textContent=summary;
    }
    get("pattern-list").hidden=true;
    get("pattern-name").closest(".vp-site-heading").hidden=true;
    get("floor-result").hidden=false;
    building.onchange=levels.onchange=draw;
    draw();
  }
  function planView(f){
      const points=f.outline.points;
      const edges=points.map(([x,y],i)=>{const [u,v]=points[(i+1)%points.length];return [u-x,v-y]});
      const [dx,dy]=edges.sort((a,b)=>Math.hypot(...b)-Math.hypot(...a))[0];
      const angle=Math.atan2(dy,dx),c=Math.cos(angle),s=Math.sin(angle);
      const project=([x,y])=>[x*c+y*s,y*c-x*s];
      const corners=points.map(project),x=corners.map(p=>p[0]),y=corners.map(p=>p[1]);
      const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
      const a=Math.min(...x),b=Math.min(...y);
      svg.setAttribute("viewBox",[a-800,b-800,Math.max(...x)-a+1600,Math.max(...y)-b+1600].join(" "));
      return {svg,project};
  }
  function floorIcon(plan){
    const f=root.VPPlan.floor(plan,0),{svg,project}=planView(f);
    svg.setAttribute("aria-hidden","true");
    const region=(r,color)=>{
      if(!r?.points?.length||r.removed)return;
      const path=document.createElementNS(svg.namespaceURI,"path");
      path.setAttribute("d",[r.points,...(r.holes||[])].map(ps=>"M"+ps.map(project).join("L")+"Z").join(" "));
      path.setAttribute("fill",color);path.setAttribute("fill-rule","evenodd");
      path.setAttribute("stroke","#497091");path.setAttribute("stroke-width","0.65");
      path.setAttribute("vector-effect","non-scaling-stroke");svg.append(path);
    };
    region(f.outline,"#fdfefe");
    f.units.forEach((unit,i)=>region(unit,["#a3c6eb","#c2e0e1","#cadbf1"][i%3]));
    (f.halls||[f.hall]).forEach(h=>region(h,"#fee2ac"));
    f.cores.forEach(core=>region({points:core.corners},"#5f7693"));
    return svg;
  }
  function showPlan(plan){
    lastPlan=plan;
    const r=plan.programReport,levels=get("floor-level"),previous=+levels.value;
    levels.replaceChildren(...Array.from({length:plan.options.count},(_,i)=>new Option(i?i+". OG":"Erdgeschoss",i)));
    levels.value=String(Math.min(previous,plan.options.count-1));
    const draw=()=>{
      const level=+levels.value,f=root.VPPlan.floor(plan,level),{svg,project}=planView(f);
      svg.setAttribute("aria-label","Grundriss "+levels.selectedOptions[0].textContent);
      const drawing=root.VPPlan.drawing(plan,project,true,level);
      // Draw labels above furniture and fit long names to the room on this
      // view only. Keep the original CAD annotations and coordinates intact.
      for(const text of drawing.querySelectorAll('text[data-part^="room"]')){
        const unit=f.units[Number(text.dataset.part.slice(4))];
        if(!unit?.points?.length)continue;
        const xs=unit.points.map(p=>project(p)[0]),x=Number(text.getAttribute("x"));
        const width=2*Math.min(x-Math.min(...xs),Math.max(...xs)-x);
        const name=text.firstElementChild,area=text.lastElementChild;
        const fit=width*.81/(.6*Math.max(name.textContent.length,area.textContent.length));
        const font=Math.min(490,Math.max(145,fit));
        text.setAttribute("font-size",font);
        area.setAttribute("font-size",font*.9);
        area.setAttribute("dy",font*1.25);
        text.setAttribute("stroke","white");
        text.setAttribute("stroke-width",font*.24);
        text.setAttribute("paint-order","stroke");
        drawing.append(text);
      }
      svg.append(drawing);
      get("floor-drawing").replaceChildren(svg);
      const objects=f.furniture?.rooms?.reduce((s,t)=>s+(t.objects?.length||0),0)||0;
      get("floor-report").textContent=r.placedRooms+" von "+r.requestedRooms+" Räumen";
      get("floor-details").textContent=get("floor-report").title=
        r.placedRooms+" von "+r.requestedRooms+" Räumen im Gebäude · "+
        f.cores.length+(f.cores.length===1?" Kern · ":" Kerne · ")+f.windows.length+" Fenster · "+objects+" Möbel auf dieser Ebene";
      const notes=[...new Set([...(plan.warnings||[]),...(f.furniture?.issues||[])])];
      if(r.unassigned||r.placedRooms<r.requestedRooms)notes.unshift("Raumprogramm teilweise offen. Belegung prüfen.");
      get("floor-notes").hidden=!notes.length;
      get("floor-notes").querySelector("div").replaceChildren(...notes.map(s=>{
        const p=document.createElement("p");p.textContent=s;return p;
      }));
    };
    levels.onchange=draw;draw();
  }
  get("floor-edit").onclick=async()=>{
    const dialog=document.createElement("dialog");
    dialog.className="vp-floor-editor";dialog.dataset.editorUiInteractive="true";
    dialog.innerHTML='<header><strong>Raumprogramm</strong><button type="button" data-close>Schließen</button></header>'+
      '<section class="ap"><div class="ap-program"></div></section><footer><small role="status"></small>'+
      '<button type="button" data-reset>Vorschlag verwenden</button><button type="button" data-apply disabled>Übernehmen</button></footer>';
    const q=s=>dialog.querySelector(s),note=q("small"),apply=q("[data-apply]");
    document.body.append(dialog);dialog.showModal();
    const editor=root.VPPlan.roomProgram(q(".ap-program"),planUrl,()=>{note.textContent="Geändert"});
    const cancel=()=>dialog.close();
    signal.addEventListener("abort",cancel,{once:true});
    dialog.onclose=()=>{editor.reset();signal.removeEventListener("abort",cancel);dialog.remove()};
    q("[data-close]").onclick=cancel;
    q("[data-reset]").onclick=()=>{edited=null;cores=0;missingProgramme=false;brief();cancel();onChange(get("floor-subtype"))};
    try{
      const count=+get("count").value||lastPlan?.options.count||edited?.count||defaults[kind()][0];
      const seed=edited?structuredClone(edited):programme(count,...(seedArgs||[240,1]));
      if(seed.count!==count){
        for(const z of seed.zones)if(z.levels?.length===seed.count)z.levels=Array.from({length:count},(_,i)=>i);
        seed.count=count;
      }
      editor.reset(seed,{cores});note.textContent="Katalog wird geladen …";
      await editor.prepare(count,category().kind);
      if(!dialog.open)return;
      note.textContent="";apply.disabled=false;
      if(lastPlan)editor.report(lastPlan);
      apply.onclick=async()=>{
        apply.disabled=true;
        try{
          const value=structuredClone(editor.read()),res=await send(value,signal);
          if(!dialog.open)return;
          if(!res.program)throw Error(res.message||"Programm prüfen.");
          edited=value;cores=editor.coreCount();brief();cancel();onChange(get("floor-subtype"));
        }catch(e){note.textContent=e.message;apply.disabled=false;editor.issue(e.message)}
      };
    }catch(e){note.textContent=e.message}
  };
  function restoreProgramme(plan){
    if(plan?.program){edited=structuredClone(plan.program);cores=plan.options.cores||0}
    else missingProgramme=true;
    brief();
  }
  function programOptions(value){
    const list=library?.sitePrograms?.[kind()]||[];
    const node=get("program");
    node.replaceChildren(...list.map(p=>new Option(p.name+" · ca. "+p.target+" m² je Raum",p.subtype)));
    if(list.some(p=>p.subtype===value))node.value=value;
  }
  function footprint(label){
    const home=get("home-shape");
    const option=[...home.options].find(o=>o.textContent===label);
    if(option)home.value=option.value;
    for(const b of all('[data-choice-for="home-shape"]'))b.setAttribute("aria-pressed",String(b.dataset.value===home.value));
  }
  // Inspect the frame of a complete study without downgrading the saved model.
  let inspectingFrame=false;
  let origin=null,patterns,overrides={},sampleId,choices=[];
  function paintSamples(){
    const k=kind();
    if(!isRecipe())return;
    for(const [i,button] of all('[data-choice-for="pattern"]').entries()){
      const sample=choices[i];
      try{button.firstElementChild.replaceWith(sampleIcon(k,sample,view,rotation))}
      catch{button.firstElementChild.outerHTML=illustration(k,sample.pattern)}
    }
  }
  function applySample(next){
    const previous=choices.find(c=>c.id===sampleId);
    sampleId=next.id;
    get("pattern").value=next.pattern;
    get("pattern-name").textContent=next.id===next.pattern?"Muster":next.name;
    // Restore only the settings owned by the previous preset.
    for(const key of new Set([...Object.keys(previous?.values||{}),...Object.keys(next.values)])){
      const v=next.values[key];
      if(key==="bar")continue;
      if(key==="count"){
        get("auto").checked=false;
        get("count").value=v??defaults[kind()][0];
      }else if(key==="rise"||key==="grid"){
        get(key).value=(v??(key==="rise"?defaults[kind()][1]:6000))/1000;
      }else{
        const input=get("param-"+key.toLowerCase());
        if(Object.hasOwn(booleans,key))input.checked=!!v;
        else input.value=v==null?"":v/(parameters[key][3]||1000);
      }
    }
    origin=null;patterns?.detach();
    onChange(next.values.rise||previous?.values.rise?get("rise"):next.values.count||previous?.values.count?get("count"):get("pattern"));
  }
  function show(key){
    showGroup("model");
    for(const node of all("[data-pane]"))node.hidden=node.dataset.pane!==key;
    for(const button of all("[data-page-key]"))button.setAttribute("aria-pressed",String(key===button.dataset.pageKey));
    el(".vp-site-scroll").scrollTop=0;
    for(const box of all("details[open]"))box.open=false;
  }
  for(const button of all("[data-page-key]"))button.onclick=()=>show(button.dataset.pageKey);
  get("aisle").value=7;
  function shapeFields(values={}){
    inspectingFrame=false;
    showGroup("model");
    const k=kind(),extra=isRecipe();
    get("finish-message").hidden=true;selectFinish("existing");
    edited=null;cores=0;seedArgs=null;missingProgramme=false;previewPlan(null);
    chosenHome=!!(values.pattern||values.label);
    chosenFloors=!!values.count;
    get("floor-source").value=values.floorCategory?"programme":"shape";
    populate(values);
    overrides={};
    // The plan SVG also tags wall paths with data-construction.
    get("recipe").hidden=false;
    get("stage").value=values.floorCategory?"complete":"form";el("div[data-construction]").hidden=!extra;display=null;
    get("grid").parentElement.hidden=!extra;
    get("grid").value=(values.grid||6000)/1000;
    get("rise").min=minRise(k)/1000;
    get("rise").value=(values.riseMm||defaults[k][1])/1000;
    get("skin").value=values.skinStyle||(!extra||values.param_facade===true?"sample":"bare");
    programOptions(values.siteProgram);
    get("pattern-name").textContent=values.recipeName||"Muster";
    view="form";rotation=0;
    choices=extra?samples(k):[];
    const bar=k==="office"&&(values.param_bar||!values.pattern||values.floorCategory&&!values.recipeName);
    sampleId=bar?"bar":choices.find(c=>c.name===values.recipeName&&c.pattern===values.pattern)?.id||values.pattern||"standard";
    if(bar)get("pattern-name").textContent="Riegel";
    const names=extra?Object.fromEntries(choices.map(c=>[c.id,c.name])):Object.fromEntries(patternKeys.map((key,i)=>[key,homeLabels[k][i]]));
    get("pattern-list").innerHTML=cards(extra?"pattern":"home-shape",names,v=>extra?"<span></span>":illustration(k,v));
    get("pattern-list").scrollTop=0;paintSamples();
    get("auto").disabled=get("count").disabled=fixed.includes(k);
    get("count").value=k==="stadium"?defaults.stadium[0]:values.count||defaults[k][0];
    get("count").min=1;get("count").max=30;
    get("auto").checked=!fixed.includes(k)&&(values.automatic??!extra);
    get("system").value=values.system||(extra?"steel":"concrete");
    if(!extra){
      get("home-shape").value=values.pattern||patternKeys.find(p=>patternNames(k)[p]===values.label)||"standard";
      return;
    }
    get("pattern").value=bar?"standard":values.pattern||"standard";get("stage").value=values.siteProgram||values.floorCategory?"complete":values.stage||"form";
    get("roof").querySelector('[value="masonry"]').disabled=true;
    get("roof").value=k==="university"?"concrete":values.roofSystem||(get("system").value==="masonry"?"concrete":get("system").value);
    get("roof").disabled=k==="university";
    const params=controls[k]||[];
    get("parameters").hidden=!params.length;
    get("parameters").open=false;
    get("params").innerHTML=params.map(key=>{
      if(Object.hasOwn(booleans,key))return switcher("param-"+key,booleans[key]);
      if(Object.hasOwn(systems,key))return '<label>'+systems[key]+'<select data-param-'+key.toLowerCase()+'>'+
        options({"":"Wie Tragwerk",steel:"Stahl",timber:"Holz",concrete:"Beton"})+'</select></label>';
      const [name,lo,hi,scale=1000]=parameters[key];
      return field("param-"+key.toLowerCase(),name+(scale===1000?" · m":""),lo,hi,scale===1&&key!=="twist"?1:"any");
    }).join("");
    for(const key of params){
      const node=get("param-"+key.toLowerCase()),v=values["param_"+key];
      if(Object.hasOwn(booleans,key))node.checked=v===true;
      else if(Object.hasOwn(systems,key))node.value=v||"";
      else if(v!=null)node.value=v/(parameters[key][3]||1000);
    }
    if(indexed[k]){
      const [type,initial,fields]=indexed[k],node=key=>get("param-"+key.toLowerCase());
      const index=node(type+"Index"),raw=values["param_"+type+"Edits"];
      const entries=typeof raw==="string"?JSON.parse(raw):raw;
      let selected=+(index.value||initial);
      if(entries&&typeof entries==="object"&&!Array.isArray(entries))overrides=structuredClone(entries);
      const restore=(edit,fillBlanks)=>{
        for(const key of fields){
          const v=edit?.[key],input=node(key);
          if(!fillBlanks&&input.value!=="")continue;
          input.value=v==null?"":Object.hasOwn(systems,key)?v:v/(parameters[key][3]||1000);
        }
      };
      restore(overrides[selected],false);
      delete overrides[selected];
      index.oninput=()=>{
        const next=+(index.value||initial);
        if(!index.checkValidity()||next===selected)return;
        const edit={};
        for(const key of fields){
          const v=node(key).value;
          if(v!=="")edit[key]=Object.hasOwn(systems,key)?v:Math.round(+v*(parameters[key][3]||1000));
        }
        if(Object.keys(edit).length)overrides[selected]=edit;
        selected=next;restore(overrides[selected],true);delete overrides[selected];
      };
    }
    const minimum=root.VPRecipes?.minimum?.[k];
    get("footnote").textContent=(minimum?minimum.map(v=>v/1000).join(" × ")+" m Mindestmaß · ":"")+
      (k==="stadium"?"4 Ebenen mit Stahlbetonsockel · ":"")+"Entwurf ohne Tragwerksnachweis";
  }
  function recipe(count,geometryOnly=false){
    if(!isRecipe())return checkRecipe({kind:kind(),pattern:get("home-shape").value||"standard",
      count:count||get("auto").checked&&defaults[kind()][0],stage:"technical",params:{automatic:get("auto").checked}});
    const complete=get("stage").value==="complete";
    const params=complete||get("skin").value!=="bare"?{facade:true}:{};
    if(kind()==="office"&&sampleId==="bar")params.bar=true;
    if(indexed[kind()]&&Object.keys(overrides).length)params[indexed[kind()][0]+"Edits"]=structuredClone(overrides);
    for(const key of controls[kind()]||[]){
      const node=get("param-"+key.toLowerCase());
      if(Object.hasOwn(booleans,key))params[key]=node.checked;
      else if(Object.hasOwn(systems,key)){if(node.value)params[key]=node.value}
      else if(node.value!==""){
        const scale=parameters[key][3]||1000;
        params[key]=scale===1000?Math.round(+node.value*scale):+node.value;
      }
    }
    const material=get("system").value;
    // The volume recipe only supplies floor outlines to the room solver.
    // Its specialist truss systems do not accept masonry members.
    const system=geometryOnly&&material==="masonry"&&!["office","school"].includes(kind())?"concrete":material;
    const result=checkRecipe({kind:kind(),stage:complete?"technical":get("stage").value,pattern:get("pattern").value,system,
      roofSystem:get("roof").value,count,rise:Math.round(+get("rise").value*1000),grid:Math.round(+get("grid").value*1000),params});
    return origin?{...result,libraryRef:{...origin}}:result;
  }
  function render(row,count){
    if(full())return;
    get("view-controls").hidden=!isRecipe()||!row;
    if(!isRecipe()||!row)return;
    display={row,count};
    // Check only the chosen form against real dimensions. Keep catalogue
    // projections independent of solver latency and parcel proportions.
    const {path,depth,ring,partyEdges=[]}=row;
    const input={...recipe(count),path,depth,ring,partyEdges};
    root.VPRecipes.forms(input);
    if(input.stage==="technical"&&!get("system-row").hidden)framePreview(root.VPRecipes.build(input).parts,path);
  }
  function framePreview(parts,path){
    const canvas=get("frame-preview");
    canvas.hidden=!parts?.length;
    if(!canvas.hidden)thumbnail(parts,path,"form",0,canvas);
  }
  function selectSolver(buildings){
    const selector=get("floor-source"),option=selector.querySelector('[value="programme"]');
    const layers=buildings.flatMap(b=>b.plates||[]);
    // The general solver accepts one connected floor with at most six
    // courtyards. Use the actual wing/sector layouts for the other forms.
    const tower=kind()==="tower"&&(
      ["third","fourth"].includes(get("pattern").value)||
      +(get("param-twist").value||(get("pattern").value==="alternate"?22:0))!==0);
    // Rotated or projecting floors need the tower builder with continuous
    // columns and transfer beams. The generic solver requires nested levels.
    const mode=tower?"Turmkern":kind()==="stadium"?"Je Sektor":
      kind()==="school"&&["third","fourth"].includes(get("pattern").value)?"Je Flügel":
      layers.some(layer=>layer.polygons.length!==1)?"Je Flügel":
      layers.some(layer=>layer.polygons[0].length>7)?"Je Baukörper":"";
    option.disabled=!!mode&&!edited;
    selector.options[0].textContent=mode||"Musterform";
    if(mode&&full()&&!edited){
      selector.value="shape";
      refresh(currentView);
    }
    selector.title=mode?mode+" · Raumaufteilung der gewählten 3D-Form":selector.selectedOptions[0].textContent;
  }
  for(const [name,mode] of Object.entries({projection:"form",topview:"plan",facade:"front",rotate:null})){
    get(name).onclick=()=>{
      if(!display)return;
      if(mode){view=mode;rotation=0}else rotation=(rotation+1)%4;
      try{paintSamples()}catch(error){status.textContent=error.message}
    };
  }
  function remember(count){
    const skinStyle=get("skin").value;
    if(full()){
      const shape={};
      if(isRecipe()){
        const {params,roofSystem}=recipe(count,true);
        shape.roofSystem=roofSystem;
        for(const [key,val] of Object.entries(params))if(key!=="facade")
          shape["param_"+key]=typeof val==="object"?JSON.stringify(val):val;
      }
      return {skinStyle,...shape,floorCategory:category().id,floorSubtype:subtype().id,floorCustom:!!edited,
      riseMm:Math.round(+get("rise").value*1000),grid:Math.round(+get("grid").value*1000),
      system:get("system").value,...(isRecipe()?{recipeName:get("pattern-name").textContent}:{}),pattern:isRecipe()?get("pattern").value:get("home-shape").value,stage:"technical"};
    }
    if(!isRecipe())return {skinStyle,pattern:get("home-shape").value,riseMm:Math.round(+get("rise").value*1000),
      ...(origin?{libraryId:origin.id,libraryVersion:origin.version}:{})};
    const {pattern,system,roofSystem,rise,grid,params,stage}=recipe(count);
    const flat={pattern,system,roofSystem,riseMm:rise,grid,stage,skinStyle,recipeName:get("pattern-name").textContent};
    if(get("stage").value==="complete")flat.siteProgram=get("program").value;
    if(origin)Object.assign(flat,{libraryId:origin.id,libraryVersion:origin.version});
    for(const [key,val] of Object.entries(params))flat["param_"+key]=typeof val==="object"?JSON.stringify(val):val;
    return flat;
  }
  function restore(r={}){
    startRules=r;edges.clear();editedLimits.clear();
    free=r.form==="freeClosed";
    const k=r.kind||"house";
    if(!Object.hasOwn(types,k))throw Error("Dieses Nutzungsprofil kann nicht geladen werden.");
    get("use").value=k;
    shapeFields(r);
    patterns?.detach();
    origin=typeof r.libraryId==="string"&&/^(?:[a-f0-9]{32}|std-[a-z]+-(?:standard|alternate|third|fourth))$/.test(r.libraryId)&&
      Number.isSafeInteger(r.libraryVersion)&&r.libraryVersion>0?{id:r.libraryId,version:r.libraryVersion}:null;
    for(const [key,val] of Object.entries({form:r.form||"auto",side:r.side||"both",aisle:r.aisle||7,
      parking:isRecipe()?"custom":r.parkingMode||"standard",rate:r.parking??1,target:r.buildingCount||"",
      layout:r.parkingLayout||"row",garage:r.garageMode||"auto",objective:r.siteObjective||"balance"}))get(key).value=val;
    get("divide").checked=r.divide??!isRecipe();
    get("whole").checked=false;
    get("setbacks").checked=r.setbacks!==false;
    for(const value of String(r.boundaryEdges||"").split(","))if(/^\d+$/.test(value))edges.add(+value);
    get("summary").open=false;
    view="form";rotation=0;
    get("check-result").textContent="";
    if(library)applyRules(r);
    show("buildings");
  }
  function applyRules(r){
    get("area").value=r.area||"WA";
    const values=library.profiles[get("area").value];
    const sources=get("source-list");
    sources.replaceChildren();
    for(const entry of library.sources||[]){
      if(entry.profiles?.length&&!entry.profiles.includes(get("area").value))continue;
      const link=document.createElement("a"),note=document.createElement("small");
      if(!/^https:\/\/(?:www\.gesetze-im-internet\.de|www\.gesetze-bayern\.de)\//.test(entry.url))continue;
      link.href=entry.url;link.target="_blank";link.rel="noopener noreferrer";link.textContent=entry.title;
      note.textContent=entry.note;
      sources.append(link,note);
    }
    if(library.assumptions?.note){
      const text=document.createElement("small");text.textContent=library.assumptions.note;sources.append(text);
    }
    get("sources").hidden=!sources.childElementCount;
    for(const key of ruleFields){
      const node=get("rule-"+key);
      if(!node)continue;
      const fallback=profileValue(key,values);
      if(profileLimits.includes(key)&&r[key]!=null&&(free||r[key]!==fallback))editedLimits.add(key);
      node.value=r[key]??(free&&profileLimits.includes(key)?"":fallback??"");
    }
  }
  function profileValue(key,values){
    const index=["grz","gfz","bmz"].indexOf(key);
    return index>=0?values?.[index]:key==="factor"&&["GE","GI"].includes(get("area").value)?.2:library.fields[key][0];
  }
  function syncForm(){
    const next=get("form").value==="freeClosed";
    if(free===next)return;
    free=next;
    // Drop only the profile suggestions. Keep explicit B-plan inputs in both modes.
    for(const key of profileLimits){
      if(editedLimits.has(key))continue;
      const node=get("rule-"+key);
      if(node)node.value=free?"":profileValue(key,library.profiles[get("area").value])??"";
    }
  }
  // Catalogue data originates in the same service that evaluates each variant.
  function loadRules(){
    if(library||loading)return;
    loading=send({schema:"vp-site-rules/1"}).then(data=>{
      if(!data.profiles||!data.fields)throw Error("Gebietsprofile fehlen.");
      get("area").replaceChildren(...Object.keys(data.profiles).map(key=>new Option(key,key)));
      for(const [section,keys] of Object.entries(sections)){
        for(const key of keys){
          const range=data.fields[key];
          if(!range||!Number.isFinite(range[1])||!Number.isFinite(range[2]))continue;
          get(section).insertAdjacentHTML("beforeend",field("rule-"+key,units[key],range[1],range[2],["maxFloors","basements"].includes(key)?1:"any"));
        }
      }
      library=data;finishes(data.facadeFinishes);programOptions(startRules.siteProgram);populate(startRules);applyRules(startRules);refreshRuleVisibility();
    }).catch(error=>{
      status.textContent="Gebietsprofile nicht geladen. "+error.message;
    }).finally(()=>{loading=null});
  }
  function rules(){
    const r={area:library?get("area").value:startRules.area||"WA",parkingMode:get("parking").value};
    if(startRules.largeCity)r.largeCity=true;
    if(r.parkingMode==="custom")r.parking=+get("rate").value;
    for(const key of ruleFields){
      const node=get("rule-"+key);
      if(node&&node.value!=="")r[key]=+node.value;
      else if(!library&&startRules[key]!=null&&(!free||!profileLimits.includes(key)))r[key]=startRules[key];
    }
    return r;
  }
  function refreshRuleVisibility(){
    for(const key of profileLimits){
      const node=get("rule-"+key);
      if(!node)continue;
      node.placeholder=free?"frei":"";
      if(["factor","boundary"].includes(key))node.min=free?0:library.fields[key][1];
    }
    for(const key of ["pitch","overhang","attic"]){
      const node=get("rule-"+key);
      if(node)node.parentElement.hidden=isRecipe()&&!(full()&&kind()==="office"&&sampleId==="bar"&&key!=="attic")||key==="overhang"&&["closed","freeClosed"].includes(get("form").value);
    }
  }
  let currentView;
  function refresh(view){
    currentView=view;
    const {mode,points,original,canCheck}=view;
    constraints.refresh(mode,points);
    syncForm();
    const k=kind(),extra=isRecipe(),closed=get("form").value==="closed";
    const allowed=mode==="area"&&attachments.includes(k);
    const house=k==="house";
    if(closed||free)get("divide").checked=false;
    get("divide").disabled=closed||free;
    get("closed").hidden=!closed;
    get("form-hint").textContent=({auto:"",open:"Bis 50 m Länge mit seitlichem Abstand.",
      closed:"Anbau an markierten Kanten, ohne Teilung. GRZ und GFZ gelten weiter.",
      freeClosed:"Freier Entwurf ohne pauschale Abstände und Dichtewerte. Eigene Festsetzungen bleiben aktiv. Kein baurechtlicher Nachweis.",
      joined:"Lange Baukörper mit Abstand zur Grundstücksgrenze."})[get("form").value];
    get("form-hint").hidden=!get("form-hint").textContent;
    get("check-row").hidden=!(canCheck&&original&&mode==="area"&&!original.study.rules.divide);
    get("parking-row").hidden=extra;
    get("rate-title").textContent=extra?"Plätze je 100 m² Geschossfläche":"Plätze je Wohnung";
    get("garage-row").hidden=house;
    get("layout-row").hidden=house||get("garage").value==="prefer";
    get("custom").hidden=get("parking").value!=="custom";
    for(const b of all("[data-choice-for]")){
      const key=b.dataset.choiceFor,v=b.dataset.value;
      b.setAttribute("aria-pressed",String((key==="pattern"?sampleId:key==="stage"&&inspectingFrame?"technical":get(key).value)===v));
      if(key==="form"&&v==="freeClosed"){
        b.disabled=mode!=="area";b.title=b.disabled?"Nur im Flächenmodus":"Geschlossen · freier Entwurf";
      }
      if(key==="form"&&v==="closed"){
        b.disabled=!allowed;
        b.title=allowed?"Anbaukanten festlegen":mode==="road"?"Nur im Flächenmodus":"Keine durchgehende Stirnwand für diese Nutzung";
      }
    }
    get("skin-title").textContent=full()||!extra?"Fensteranordnung":types[k][0]+" · "+(k==="stadium"?"Fassade und Dachhaut":"Fassaden");
    const complete=extra&&get("stage").value==="complete",skin=get("skin").value;
    const name=el('[data-choice-for="skin"][data-value="'+skin+'"]').textContent;
    const native=full();
    const structure=inspectingFrame||get("stage").value==="technical";
    area.classList.toggle("vp-programme",native||complete);
    area.classList.toggle("vp-frame",structure);
    const header=panel.querySelector(":scope > header");
    if(header)header.dataset.useName=types[k][0];
    for(const button of all("[data-page-key]"))button.setAttribute("aria-label",tabs[button.dataset.pageKey]);
    el('[data-page-key="buildings"]').title="Gebäude · "+types[k][0];
    for(const button of all('[data-choice-for="use"]'))button.title=button.getAttribute("aria-label");
    get("floor-edit").title="Raumprogramm bearbeiten · "+get("floor-brief").textContent;
    for(const key of ["floor-category","floor-subtype","floor-source"]){
      const select=get(key);select.title=select.selectedOptions[0]?.textContent||"";
    }
    get("floor-mode").hidden=structure||extra&&!complete;
    get("floor-fields").hidden=!native;
    get("program-row").hidden=!complete||native;
    get("pattern-list").hidden=native||structure||complete&&!get("floor-result").hidden;
    get("pattern-name").closest(".vp-site-heading").hidden=native||structure||complete&&!get("floor-result").hidden;
    get("parameters").hidden=native||complete||!controls[k]?.length;
    get("facade-tools").hidden=false;
    get("finishes").hidden=!(native||!extra)||!el("[data-finishes] .vp-products").children.length;
    get("skin-hint").hidden=native||!extra;
    get("comparisons").hidden=native||!["office","school"].includes(k);
    get("system-row").hidden=!structure;
    get("grid").parentElement.hidden=(!native&&!extra)||get("system").value==="masonry";
    const allowMasonry=native||["office","school"].includes(k);
    get("system").querySelector('[value="masonry"]').disabled=!allowMasonry;
    el('[data-choice-for="system"][data-value="masonry"]').hidden=!allowMasonry;
    get("stage-hint").textContent=native?"Tragwerk, Grundriss und Fassade · "+name:
      !extra?"Grundrisse, Dach und Fassade · "+name:
      complete?"Tragwerk, Grundriss und Fassade · "+name+" · Vorentwurf für "+scopes[k]:
      get("stage").value==="form"?"Nur Baukörper und Dachform":skin==="bare"?"Tragwerk ohne Innenausbau und Fassade":"Tragwerk mit Fassade · "+name;
    get("skin-hint").textContent=native?"Fenster und Eingänge folgen der Raumaufteilung. Das Randtragwerk wird mit den Öffnungen abgestimmt.":
      skin==="bare"?"Offenes Tragwerk. Eine Fassadenwahl ergänzt die Hülle.":
      (extra?"Die Auswahl gilt für passende Glasfelder. ":"")+"Bereits bestätigte Fassaden haben Vorrang.";
    for(const button of all('[data-choice-for="skin"]'))button.hidden=button.dataset.value==="bare"&&(!extra||complete);
    get("save").disabled=extra&&!get("count").value;
    refreshRuleVisibility();
    patterns?.controls();
    if(closed)edgePicker(get("edges"),points,edges,onChange);
    if(extra){
      const form=get("stage").value==="form";
      get("roof-row").hidden=form||native;
      for(const key of controls[k]||[])get("param-"+key.toLowerCase()).parentElement.hidden=form&&technical.includes(key);
    }
  }
  function validate(){
    const problem=constraints.validate();
    if(problem)return problem;
    if(get("form").value==="closed"&&(!edges.size||edges.size>8))
      return "Unter Regeln 1 bis 8 Anbaukanten wählen.";
    for(const node of all('input[type="number"]')){
      if(node.disabled||node.closest("[hidden]:not([data-pane],[data-rule-group])")||node===get("count")&&get("auto").checked)continue;
      const required=[get("rate"),get("rise"),get("grid"),get("count"),get("aisle")].includes(node);
      if(node.checkValidity()&&(node.value!==""||!required))continue;
      const key=node.closest("[data-pane]")?.dataset.pane||"rules";
      return tabs[key]+" · "+node.parentElement.textContent+" prüfen ("+node.min+"–"+node.max+").";
    }
    return "";
  }
  function changed(node,fromLibrary=false){
    if(node===get("home-shape"))chosenHome=true;
    if(node===get("auto")||node===get("count"))chosenFloors=true;
    if((node===get("floor-source")||node===get("stage")&&node.value==="complete")&&!isRecipe()&&
       (node===get("stage")||full())){
      // The density optimum on a large parcel can be a 30-storey house.
      // Start with the normal building height and enough room for the core.
      if(!chosenFloors){
        get("auto").checked=false;
        get("count").value=defaults[kind()][0];
      }
      if(kind()==="house"&&!chosenHome)get("home-shape").value="third";
    }
    if(node===get("floor-category")||node===get("floor-subtype")){
      edited=null;cores=0;missingProgramme=false;
      if(node===get("floor-category"))subtypes();
      brief();
    }
    for(const key of profileLimits)if(node===get("rule-"+key)){
      if(node.value==="")editedLimits.delete(key);else editedLimits.add(key);
    }
    if(node===get("use")){
      const old=get("parking-row").hidden;
      shapeFields();
      origin=null;if(!fromLibrary)patterns?.detach();
      if(old!==isRecipe()){
        get("parking").value=isRecipe()?"custom":"standard";
        get("rate").value="1";
        get("target").value=isRecipe()?"1":"";
        get("divide").checked=!isRecipe();
      }
      if(!attachments.includes(kind())&&get("form").value==="closed")get("form").value="auto";
    }
    if(node===get("stage")){
      if(node.value==="complete"){
        // Keep the distinctive roof and frame of specialist forms. A user
        // can still choose the general solver for a supported floor contour.
        get("floor-source").value=["hall","culture","conservatory","university","stadium"].includes(kind())?"shape":"programme";
        if(get("skin").value==="bare")get("skin").value="sample";
        if(kind()==="university")get("param-campus").checked=true;
      }else get("skin").value="bare";
    }
    if(!full()&&isRecipe()&&!["office","school"].includes(kind())&&get("system").value==="masonry")get("system").value="steel";
    if(node===get("skin")&&isRecipe()&&get("stage").value==="form")get("stage").value="technical";
    if(node===get("pattern")||node===get("home-shape")){
      sampleId=node.value;origin=null;get("pattern-name").textContent="Muster";patterns?.detach();
    }
    if(node===get("count"))get("auto").checked=false;
    if(node===get("auto")&&!node.checked&&!get("count").value)get("count").value=defaults[kind()][0];
    if(node===get("area")&&library){
      const old=rules();for(const key of ["grz","gfz","bmz","factor"])if(!editedLimits.has(key))delete old[key];
      applyRules(old);
    }
    onChange(node);
  }
  area.addEventListener("input",e=>{if(![get("file"),get("floor-level"),get("floor-building")].includes(e.target))changed(e.target)});
  area.addEventListener("click",e=>{
    const button=e.target.closest("[data-choice-for]");
    if(!button||button.disabled)return;
    const node=get(button.dataset.choiceFor);
    if(node===get("stage")){
      const next=button.dataset.value;
      if(next==="technical"&&(full()||!isRecipe())){
        inspectingFrame=true;
        if(!isRecipe()&&!full()){
          get("floor-source").value="programme";node.value="complete";changed(node);
        }else refresh(currentView);
        return;
      }
      if(inspectingFrame){
        inspectingFrame=false;
        if(node.value===next){refresh(currentView);return}
      }
      if(!isRecipe()&&next==="form")get("floor-source").value="shape";
    }
    if(node===get("pattern")){
      if(sampleId!==button.dataset.value)applySample(choices.find(c=>c.id===button.dataset.value));
      return;
    }
    if(node===get("home-shape"))chosenHome=true;
    if(node.value===button.dataset.value)return;
    node.value=button.dataset.value;changed(node);
  });
  get("load").onclick=()=>get("file").click();
  function applyTemplate({name,recipe:r,id,version},saved=false){
    if(area.hidden||area.inert)return;
    if(saved){
      // Saving a template must not reinitialize a drawn site's form, layout
      // or automatic storey choice.
      origin={id,version};
      if(isRecipe())get("pattern-name").textContent=name;
      return;
    }
    get("use").value=r.kind;
    changed(get("use"),!!id);
    origin=id?{id,version}:null;
    shapeFields({...r,riseMm:r.rise,automatic:r.params.automatic,recipeName:name,
      ...Object.fromEntries(Object.entries(r.params).map(([k,v])=>["param_"+k,v]))});
    onChange();
  }
  patterns=catalog(area,libraryUrl,strict=>{
    try{return checkRecipe(recipe(+get("count").value))}
    catch(error){if(strict)throw error;return null}
  },applyTemplate,signal);
  get("file").onchange=async()=>{
    const file=get("file").files[0];get("file").value="";
    if(!file)return;
    try{
      if(file.size>65536)throw Error("Rezept über 64 KiB.");
      applyTemplate(readRecipe(JSON.parse(await file.text())));
    }catch(error){status.textContent="Rezept konnte nicht geladen werden. "+error.message}
  };
  get("save").title="Muster als lokale Rezeptdatei herunterladen";
  get("save").onclick=()=>{
    try{
      const selected=checkRecipe(recipe(+get("count").value));
      const name=types[kind()][0]+" · "+(selected.params.bar?"Riegel":patternNames(kind())[selected.pattern]);
      const data={format:recipeFormat,name,recipe:selected};
      const file=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
      const a=document.createElement("a");
      a.href=URL.createObjectURL(file);a.download="vectoplan-"+kind()+"-"+selected.pattern+".json";a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    }catch(error){status.textContent=error.message}
  };
  restore();
  function splitEdge(split){
    const next=[...edges].flatMap(edge=>splitIndices(edge,split));
    edges.clear();for(const edge of next)edges.add(edge);
    constraints.splitEdge(split);
  }
  return {area,el,get,edges,constraints,refresh,validate,show,render,restore,loadRules,ready:()=>loading,recipe,remember,rules,isRecipe,variantButton,icon,splitEdge,splitIndices,footprint,
    full,selectSolver,framePreview,bar:()=>kind()==="office"&&sampleId==="bar",finish:()=>finish,selectFinish,previewStrips,previewPlan,restoreProgramme,floorIcon,programme(count,size,homes){seedArgs=[size,homes];return programme(count,size,homes)},
    coreCount:()=>cores,programmeName:()=>subtype()?.name};
}
root.VPSiteDialog={initialProgramme,mount,readRecipe,preview,illustration,thumbnail,modelCatalog,patternNames,buildingCards};
})(globalThis);

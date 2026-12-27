// The SVG and WebGL previews use the same local planes. Sampling of the visible
// pattern never changes the quantities or the horizontal / vertical LED pitch.
(function(root){
"use strict";
const F=root.VPFacadeActive;
function draw(cell,plane,reveal,leaf){
  const {id,settings:s}=cell,p=F.catalog[id],front=p.replace?0:s.space+p.depth;
  const steel="#506270";
  for(const [x,y,w,h] of cell.units){
    const patch=(u,v,W,H,d,color)=>plane(x+u*w,y+v*h,W*w,H*h,front+d,color);
    if(p.family==="pv"){
      if(id==="rail"){
        for(const a of [.12,.82]){
          patch(a,.04,.055,.92,-p.depth,steel);
          reveal(x+a*w,y+.04*h,.055*w,.92*h,s.space,0,steel);
        }
        reveal(x,y,w,h,front,s.space,"#253d54");
      }
      patch(0,0,1,1,0,id==="rail"?"#aebfce":"#22364a");
      patch(.016,.022,.968,.956,2,p.color);
      for(let j=1;j<4;j++)patch(j/4-.003,.022,.006,.956,3,"#6393ad");
      patch(.016,.492,.968,.016,3,"#517d99");
      patch(.018,.956,.964,.014,4,"#9abbcf");
    }else if(p.family==="media"){
      const rows=id==="v4"?6:4,thickness=(1-p.free)/rows;
      patch(.015,0,.014,1,-1,steel);patch(.971,0,.014,1,-1,steel);
      for(let j=0;j<rows;j++){
        const v=(j+.5)/rows-thickness/2;
        patch(0,v,1,thickness,0,"#263b4e");
        if(s.light==="on"){
          const t=.5+.36*Math.sin((x+w/2)/1700+j*.7+cell.index*.3);
          patch(.035,v+.008,t,.6*thickness,2,id==="v4"?"#4ee0db":"#c19aff");
          patch(.035+t,v+.008,.925-t,.6*thickness,2,"#f6bd63");
        }
      }
    }else{
      const trough=id==="trough",pot=trough?Math.min(.5,280/h):0;
      if(trough){
        const material=s.material==="stone"?"#b69c81":"#788b93";
        reveal(x,y,w,pot*h,front,s.space,material);
        patch(0,0,1,pot,0,material);
        patch(0,pot-.036,1,.036,2,"#c6cfd0");
        for(const u of [.15,.5,.85])patch(u,pot,.01,.95-pot,-p.depth/2,steel);
      }else{
        reveal(x,y,w,h,front,s.space,"#284e3d");
        patch(0,0,1,1,0,"#26553e");
        patch(0,0,1,.035,1,steel);
      }
      const cols=trough?5:Math.min(8,Math.round(w/p.cut)),rows=trough?2:3;
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
        const r=(i*17+j*11+cell.index+Math.round(x/10))%5;
        const u=(i+.5)/cols,v=pot+(1-pot)*(j+.44+.045*r)/rows;
        leaf(x+u*w,y+v*h,front+(trough?-80:8)+r*7,
          w/cols*.49,(1-pot)*h/rows*.57,["#56894a","#285f48","#71a453","#418261","#8eae56"][r]);
      }
    }
  }
}
function draw3d(cell,plane,reveal,quad,vertex){
  draw(cell,plane,reveal,(x,y,z,a,b,color)=>{
    quad(vertex(x-a,y,z),vertex(x-a*.27,y-b,z-15),vertex(x+a,y,z),vertex(x+a*.27,y+b,z+15),color);
  });
}
root.VPFacadeActiveGeometry={draw,draw3d};
})(globalThis);

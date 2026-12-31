(()=>{
'use strict';
const data={"project":"Katja North / ISKRYSTAL","revision":"V1.1","scope":"Concept drawing. Outer facets only. No tooling allowances, cavities, fillets or dispensing mechanism.","units":"mm","origin":"Sprayer axis at base level","axes":{"x":"right in front view","y":"toward back","z":"up"},"point_indexing":"1-based per piece. Each polygon closes from the last point to the first. Counterclockwise from outside.","body":{"size_xyz_mm":[76,33,83],"points_xyz_mm":{"1":[-18,-12.5,83],"2":[12.5,-12.5,83],"3":[12.5,12.5,83],"4":[-14,12.5,83],"5":[-31,-7,70],"6":[-22,-15.5,69],"7":[6,-15.5,76],"8":[28,-15.5,73],"9":[31,-9,76],"10":[29,6,74],"11":[28,14.5,72],"12":[6,14.5,76],"13":[-22,14.5,69],"14":[-31,6,67],"15":[-33,-15.5,56],"16":[-40,11,37],"17":[-33,-15.5,31],"18":[-19,-15.5,24],"19":[24,-15.5,11],"20":[36,2,17],"21":[31,17.5,33],"22":[24,14.5,11],"23":[-19,14.5,24],"24":[-33,14.5,31],"25":[-33,14.5,56],"26":[-30,-12,2],"27":[-21,-14,0],"28":[21,-14,0],"29":[30,-10,2],"30":[30,10,2],"31":[21,11,0],"32":[-21,11,0],"33":[-30,9,2]},"facet_boundaries_point_ids":[[9,20,21],[21,20,30],[30,22,21],[21,11,9],[8,20,9],[20,8,29],[29,30,20],[4,5,1],[19,29,8],[26,17,16],[27,17,26],[25,24,16],[1,15,6],[1,5,15],[17,15,16],[5,16,15],[3,11,12],[12,4,3],[31,32,22],[22,30,31],[6,7,1],[9,2,8],[7,8,2],[2,1,7],[2,9,3],[18,17,27],[27,19,18],[19,27,28],[28,29,19],[33,26,16],[24,33,16],[33,24,32],[23,22,32],[32,24,23],[14,5,4],[4,25,14],[14,16,5],[16,14,25],[4,12,13],[13,25,4],[9,11,10],[3,10,11],[3,9,10],[1,2,3,4],[19,8,7,6,15,17,18],[32,31,28,27],[31,30,29,28],[33,32,27,26],[23,24,25,13,12,11,22],[11,21,22]]},"collar":{"axis_xy_mm":[0,0],"bottom_z_mm":83,"diameter_mm":24,"height_mm":5},"cap":{"size_xyz_mm":[45,34,27],"points_xyz_mm":{"1":[-18,12,88],"2":[18,12,88],"3":[18,-12,88],"4":[-18,-12,88],"5":[-21,13,92],"6":[-15,17,93],"7":[14,16,97],"8":[20,12,91],"9":[20,-12,92],"10":[14,-16,97],"11":[-15,-17,93],"12":[-21,-12,92],"13":[-23,0,100],"14":[-21,12,110],"15":[-11,14,105],"16":[20,12.5,111],"17":[22,10.5,115],"18":[21,-13,109],"19":[-9,-14,105],"20":[-21,-10,103]},"facet_boundaries_point_ids":[[5,12,13],[5,13,14],[19,20,11],[12,11,20],[13,12,20],[20,19,14],[20,14,13],[4,3,11],[11,12,4],[16,14,17],[15,14,16],[11,3,10],[6,14,15],[14,6,5],[6,2,1],[1,5,6],[18,10,9],[9,10,3],[9,17,18],[7,2,6],[16,8,7],[2,7,8],[8,16,17],[17,9,8],[8,3,2],[9,3,8],[19,18,17,14],[1,2,3,4],[5,1,4,12],[11,10,18,19],[15,16,7,6]],"monogram":{"center_mm":[0,0,109.625],"surface_z_mm":"109.625 + X/8 + Y/4","up_direction":[0,1,0.25],"right_direction":[1,0,0.125]}}},bars=[[-6, -4.25, -6, 4.25, 0.78], [-6, -0.62, -1.23, 4.22, 0.45], [-4.42, 0.97, -0.14, -4.25, 0.72], [-1.3, 4.25, 6, -4.25, 0.74], [6, -4.25, 6, 4.25, 0.39], [-7.08, -4.25, -4.92, -4.25, 0.29], [-7.08, 4.25, -4.92, 4.25, 0.29], [-2.38, 4.25, -0.21999999999999997, 4.25, 0.29], [-1.2200000000000002, -4.25, 0.9400000000000001, -4.25, 0.29], [4.92, 4.25, 7.08, 4.25, 0.29]], $=id=>document.getElementById(id);
const canvas=$('scene'),ctx=canvas.getContext('2d'),PI=Math.PI,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b)),{sin,cos,hypot,abs,min,max}=Math;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>a.map(v=>v/hypot(...a)),avg=A=>A.reduce((s,p)=>s.map((v,i)=>v+p[i]/A.length),[0,0,0]);
const make=(p,id)=>({p,id,cen:avg(p),n:unit(cross(sub(p[1],p[0]),sub(p[2],p[0])))});
function mesh(part){let o=data[part];return o.facet_boundaries_point_ids.map((f,i)=>make(f.map(k=>o.points_xyz_mm[k]),i+1))}
const body=mesh("body"),cap=mesh("cap");
let w,h,dpr,S,ox,oy,right,up,eye,cZ,rot=.15,tilt=.14,zoom=1,dx=0,dy=0,wire=false,opened=false,auto=false,lift=0,frame,prev=0,ani=null,focus=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function project(p){return [ox+S*dot(right,p),oy-S*(dot(up,p)-cZ*up[2])]}
function shape(points){const p=new Path2D();for(const [x,y] of points)p.lineTo(x,y);p.closePath();return p}
function ramp(x,y,X,Y,stops){const g=ctx.createLinearGradient(x,y,X,Y);for(let i=0;i<stops.length;i++){let s=stops[i];if(typeof s=='string')g.addColorStop(i/(stops.length-1),s);else g.addColorStop(...s)}return g}
function rgb(c,t=1){return 'rgb('+c.map(a=>clamp(a*t,0,255)|0).join(',')+')'}
function white(a){return 'rgba(255,255,255,'+clamp(a)+')'}
function line(p,col,width){ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke(p)}
function fill(p,col){ctx.fillStyle=col;ctx.fill(p)}
function shine(px,py,rx,ry,c,angle=0){ctx.save();ctx.translate(px,py);ctx.rotate(angle);ctx.scale(max(rx,.01),max(ry,.01));let g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,c);g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()}
function affine(origin,X,Y){
 let a=project(origin),b=project(X),c=project(Y);
 ctx.transform(b[0]-a[0],b[1]-a[1],c[0]-a[0],c[1]-a[1],a[0],a[1])
}
function brand(top,z){
 ctx.save();
 if(top){
  affine([0,0,109.625+z],[1,0,109.75+z],[0,-1,109.375+z]);
  // Fixed to the inclined surface. Camera yaw must not change the engraving.
 }
 else affine([0,-15.5,55],[1,-15.5,55],[0,-15.5,54]);
 if(top&&!wire){ctx.shadowColor='#f7fbffcc';ctx.shadowOffsetY=.5;ctx.shadowBlur=.8}
 let ink=wire||top?'#1a354e':ramp(-8,0,8,2,['#dde4ea','#fff','#acbac7','#fff','#ecedf2']);
 ctx.strokeStyle=ctx.fillStyle=ink;ctx.lineCap='butt';
 for(let [x,y,X,Y,t] of bars){ctx.lineWidth=t;ctx.beginPath();ctx.moveTo(x,-y);ctx.lineTo(X,-Y);ctx.stroke()}
 if(!top){
  if(!wire){ctx.shadowColor='#001325ee';ctx.shadowBlur=1.6*dpr;ctx.shadowOffsetY=.45*dpr}
  ctx.scale(.01,.01);ctx.font='295px Georgia,serif';ctx.textAlign='center';let str='KATJA NORTH';
  for(let i=0;i<str.length;i++)ctx.fillText(str[i],(i-5)*297,1020)
 }ctx.restore()
}
const tank={"sections": [[10.0, 12, 3.604, -0.9], [10.4, 18, 5.9466, -0.9], [11.3, 21.5, 7.208, -0.9], [13, 24, 8.109, -0.9], [16, 26, 8.7397, -0.9], [21, 27, 9.2082, -0.9], [30, 27.6, 9.5506, -0.9], [42, 27.7, 9.6407, -0.9], [54, 27.4, 9.5506, -0.9], [62, 26.8, 9.3704, -0.9], [66, 26, 9.1271, -0.9], [69, 24.5, 8.8298, -0.9], [71.7, 21.4, 8.3793, -0.9], [74, 17.1, 7.6134, -0.75], [75.9, 11.8, 6.4872, -0.4], [76.9, 7.5, 5.406, -0.17], [78, 4.35, 3.9193, 0], [80, 4.35, 3.92, 0]], "level": 64.94654753711075, "power": 3.6, "volume_ml": 50};
const rings=tank.sections, L=tank.level, TAU=2*PI;
const outline=Array.from({length:72},(_,i)=>{
 const t=i*TAU/72, x=cos(t),y=sin(t),r=(abs(x)**tank.power+abs(y)**tank.power)**(-1/tank.power);
 return [r*x,r*y];
});
function section(z){
 let k=1;while(k<rings.length-1&&rings[k][0]<z)k++;
 const a=rings[k-1],b=rings[k],t=clamp((z-a[0])/(b[0]-a[0]));
 return [z,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,a[3]+(b[3]-a[3])*t]
}
function ringPoint(q,p){return [q[3]+q[1]*p[0],-.45+q[2]*p[1],q[0]]}
const curves=rings.map(q=>outline.map(p=>ringPoint(q,p)));
function hull(pts){
 pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let out=[];
 for(let sign of [1,-1]){
   const base=out.length;
   for(let i=0;i<pts.length;i++){
    let p=pts[sign===1?i:pts.length-1-i];
    while(out.length>=base+2){
     const a=out[out.length-2],b=out[out.length-1];
     if((b[0]-a[0])*(p[1]-a[1])-(p[0]-a[0])*(b[1]-a[1])>1e-5)break;
     out.pop()
    }
    out.push(p)
   }
   out.pop()
 }
 return out
}
const flow={x:0,y:0,vx:0,vy:0,w:0,vw:0,r:0,vr:0,ra:rot,ta:tilt,phase:0,energy:0};
function rock(sign=1){
 if(wire){wire=false;pressed('edges',false);hints()}
 flow.vr=sign*1.39;flow.vx=sign*26;flow.vy=11;flow.vw=10;flow.energy=1;enqueue()
}
function solve(ms){
 const q=flow,dt=clamp(ms/1000,.001,.085),dr=clamp(rot-q.ra,-.32,.32),da=clamp(tilt-q.ta,-.23,.23);
 q.ra=rot;q.ta=tilt;
 if(reduced){q.vr=q.r=q.x=q.vx=q.y=q.vy=q.w=q.vw=q.energy=0;return false}
 q.vx=clamp(q.vx-105*dr,-76,76);q.vy=clamp(q.vy+100*da,-41,41);q.vw=clamp(q.vw-22*dr+9*da,-19,19);
 q.energy=max(q.energy*Math.exp(-dt*2.35),min(1,(abs(dr)+abs(da))*.145/dt));q.phase+=dt*9.8;
 const steps=Math.ceil(dt*180),d=dt/steps;
 for(let i=0;i<steps;i++){
  q.vr+=d*(-63*q.r-6.5*q.vr);q.r+=q.vr*d;
  q.vx+=d*(162*(q.r*24-q.x)-4.5*q.vx);
  q.vy+=d*(-295*q.y-6.5*q.vy);
  q.vw+=d*(-478*q.w-6.4*q.vw);
  q.x+=q.vx*d;q.y+=q.vy*d;q.w+=q.vw*d;
 }
 if(abs(q.x)+abs(q.y)+abs(q.w)+abs(q.r)*24+(abs(q.vx)+abs(q.vy)+abs(q.vw)+abs(q.vr)*20)/12+q.energy<.012){
  q.vr=q.r=q.x=q.vx=q.y=q.vy=q.w=q.vw=q.energy=0;return false
 }
 return true
}
function drawLiquid(fs){
 const q=flow,xs=5.35*Math.tanh(q.x/5.35),ys=2.3*Math.tanh(q.y/2.3),amp=clamp(q.energy+abs(q.vx)*.007),sw=q.phase;
 let screenR=right,depth=[-sin(rot),cos(rot),0],a=section(L);
 let rx=hypot(screenR[0]*a[1],screenR[1]*a[2]),ry=hypot(depth[0]*a[1],depth[1]*a[2]);
 function height(p){
  let x=p[0]*a[1],y=p[1]*a[2],u=(x*screenR[0]+y*screenR[1])/rx,v=(x*depth[0]+y*depth[1])/ry;
  return L+clamp(xs*u+ys*v+.7*q.w*cos(u*3.5)+amp*(.43*sin(5*u+sw)*cos(3*v)+.19*sin(sw*1.42-7*v+u)),-7.3,7.3)
 }
 const levels=outline.map(height);
 const rim=outline.map((p,i)=>project(ringPoint(section(levels[i]+.23),p)));
 const boundaries=curves.map(row=>row.map(project)),points=[],all=[];
 for(let i=0;i<rings.length;i++)for(let j=0;j<outline.length;j++){
  const p=boundaries[i][j];all.push(p);if(rings[i][0]<levels[j])points.push(p)
 }
 const cavity=shape(hull(all)),wet=hull(points.concat(rim)),liquid=shape(wet);
 const x0=min(...wet.map(p=>p[0])),x1=max(...wet.map(p=>p[0])),y0=min(...rim.map(p=>p[1])),y1=max(...wet.map(p=>p[1])),ym=max(...rim.map(p=>p[1]));
 const width=x1-x0,H=y1-y0,c=(x0+x1)/2,glint=clamp(.51+.3*sin(2*rot+.55)+.028*xs+.028*q.w+amp*.08*cos(sw*.63),.1,.9);
 const slope=tilt-.06*ys,alpha=1-.7*clamp((abs(tilt)-.63)/.88);
 ctx.save();
 // Bound the chamber to the visible glass panels, leaving the cut edges over the fluid.
 const shell=shape(hull(Object.values(data.body.points_xyz_mm).map(project)));
 ctx.clip(shell);ctx.globalAlpha*=alpha;
 insidePump();
 fill(cavity,ramp(c,y0-14*S,c,y1,['#06112519','#568dc52e','#b1d5ff18','#6c9ac344']));
 line(cavity,'#a1cffa4a',S*.24);
 ctx.save();ctx.clip(cavity);
 fill(liquid,ramp(c,y0,c,y1,[[0,'#378cd78a'],[.065,'#074172ad'],[.23,'#032446ce'],[.48,'#063567a6'],[.72,'#276c9e72'],[.89,'#a4ddff7a'],[1,'#36578896']]));
 ctx.save();ctx.clip(liquid);
 const wide=ramp(x0,y0,x1,y0,[[0,'#dbf7ffd0'],[.018,'#92d7ff70'],[.05,'#0e457868'],[.09,'#81ceff30'],[.21,'#00142d1f'],[.58,'#00122818'],[.82,'#a2d7ff16'],[.92,'#051c423f'],[.971,'#88caff69'],[1,'#e1faffaf']]);
 fill(liquid,wide);
 shine(c,y1-H*.07,width*.49,H*.23,'#cdecff99');
 shine(x0+width*(.12+glint*.07),y1-H*.34,S*1.6,H*.49,'#b4e7ff42',-.095);
 shine(x1-width*.08,y1-H*.32,S*1.1,H*.57,'#caf3ff61',.074);
 const base=ramp(x0,y1,x1,y1,['#b7dafa33','#fffcfcd9','#3a709388','#e2f5ff55','#ffffffef','#79acd944']);
 line(liquid,'#081e3a73',S*1.12);line(liquid,base,S*.54);
 shine(x0+width*(1-glint),y1-1.6*S,width*.35,S*2.4,'#e0fafff0',.035*xs);
 for(let i=0;i<3;i++){
  const xx=x0+width*(.24+.25*i+.052*xs+.034*sin(2*rot+i+.5*sw)*amp);
  shine(xx,y1-S*(1.9+i*.61),S*(2.5+i),S*.57,white(.37+.26*amp),-.13+.04*xs);
 }
 ctx.restore();
 const surface=shape(rim);
 // Curved edge and reflection of a long softbox across the air–liquid boundary.
 line(surface,'#031736a8',max(1.65,S*.86));
 const edgeGrad=ramp(x0,0,x1,0,[[0,'#92c4df99'],[.1,'#e8fcffeb'],[.34,'#75b2e3ca'],[.64,'#afd9f1bb'],[.9,'#e7faffee'],[1,'#5892baac']]);
 fill(surface,ramp(x0,y0,x1,ym,[[0,'#8dc2ecc5'],[.08,'#235887c7'],[.34,'#467ca2c8'],[.54,'#77c0e8bb'],[.76,'#1c5188c5'],[1,'#a4d5ffe6']]));
 ctx.save();ctx.clip(surface);
 fill(surface,ramp(c,y0,c,max(ym,y0+.3),['#f5feff8c','#0c33666a','#264a74a1','#b4efffd7']));
 shine(x0+width*glint,(y0+ym)*.5,width*.24,max(S*.6,ym-y0),'#e2f6ffbe',-.24);
 for(let i=0;i<3;i++){
  let xp=x0+width*clamp(glint+(i-1)*.21),yp=(ym+y0)/2+S*.14*xs;
  shine(xp,yp,width*.18,.28*S,white(.41+amp*.26),-.02*xs+.045*sin(i+rot))
 }
 ctx.restore();
 line(surface,edgeGrad,max(.87,S*.225));
 let rimShine=ramp(x0,y0,x1,y0,[[0,white(.1)],[glint-.08,white(.04)],[glint,white(.95)],[glint+.08,white(.17)],[1,white(.18)]]);
 line(surface,rimShine,max(1.24,S*.45));
 ctx.restore();ctx.restore()
}

function drawPart(faces,metal,off=0){
 let fs=faces.filter(f=>dot(f.n,eye)>.00001);
 fs.sort((a,b)=>dot(a.cen,eye)-dot(b.cen,eye));
 if(!metal&&eye[0]<0&&eye[1]<.002)fs.sort((a,b)=>(b.id===50)-(a.id===50));
 for(let f of fs){
  let P=f.p.map(([x,y,z])=>project([x,y,z+off])),p=shape(P),n=f.n,nx=dot(n,right),ny=dot(n,up),nz=dot(n,eye);
  let [x,y]=project([f.cen[0],f.cen[1],f.cen[2]+off]);
  let t=nx*.72+ny*.38+nz*.23,spec=sin(9*t+sin(rot)*.02),v=nz*.66-nx*.44+ny*.58;
  let m=metal?11:22,grad,base=(!metal&&f.p.length===7);
  const tiltG=(ax,ay,r,c)=>ramp(x-ax*S*r,y-ay*S*r,x+ax*S*r,y+ay*S*r,c);
  if(wire){
   let a=clamp(.42+v*.45+.06*sin(f.id*11),.18,1);
   grad=tiltG(.33,1,m,[rgb(metal?[181,194,207]:[143,186,215],.78+a*.42),rgb(metal?[136,155,177]:[111,155,193],.68+a*.6)]);
   if(base)grad=tiltG(0,1,39,['#f5fbff','#c4d9e8']);
  }else if(metal){
   let l=clamp(.65+v*.21+.21*spec,.31,1.05),a=nx*2+ny*.6;
   grad=tiltG(.88+ny*.35,.43+nx*.8,21,[[0,rgb([94,102,115],l)],[.24,rgb([201,206,214],l)],[.47+.18*sin(a*3),rgb([255,255,255],l+.14)],[.76,rgb([146,151,158],l)],[1,rgb([59,68,80],l)]]);
  }else{
   let hi=clamp(.10+.58*Math.pow(1-nz,2)+.32*(.5+.5*spec)),a=.77+.25*v;
   let y0=project([0,0,82])[1],y1=project([0,0,0])[1];
   if(abs(y1-y0)<S*15)y1=y0+15*S;
   grad=ramp(x,y0,x,y1,[[0,'#030d1c'],[.32,rgb([7,24,46],a)],[.54,rgb([13,42,76],a)],[.68,rgb([48,85,130],a)],[.77,'#8daac8'],[.86,'#e3effb'],[.92,'#8ca6c0'],[1,'#d7e4f0']]);
   if(f.cen[2]<13&&ny<0)grad=tiltG(.5,.8,13,['#526b88','#f7fcff','#91abc6','#f3faff','#57728f']);
  }
  fill(p,grad);line(p,grad,.72);
  if(!wire){
   ctx.save();ctx.clip(p);
   if(metal){
    for(let i=0;i<52;i++){
     let yy=y+(i-26)*S*.52;
     ctx.beginPath();ctx.moveTo(x-25*S,yy+S);ctx.lineTo(x+25*S,yy-S);ctx.lineWidth=.35;ctx.strokeStyle=white(.04+.09*sin(i*52));ctx.stroke()
    }
   }else if(base){
    let shift=sin(2*rot)*.7+nx;
    shine(x+S*(26+shift*12),y+18*S,6*S,51*S,white(.19+.15*abs(nx)),.21);
    shine(x-28*S,y-16*S,6*S,53*S,white(.07+abs(nx)*.19),.08);
    shine(x,y+24*S,32*S,12*S,white(.13));
   }else{
    let b=clamp(.11+.84*(1-nz)**2+.4*max(0,spec)),k=.35+ny*.7;
    fill(p,tiltG(1,k,m,[[0,'#0c294d99'],[.2,white(b*.17)],[.49+.18*sin(t*12),white(b*.97)],[.74,'#29405a44'],[1,white(b)]]));
    if(nz<.48||f.cen[2]<25)fill(p,tiltG(.36,1,m,['#091d3833',white(.21),'#11294366',white(.33)]));
   }
   ctx.restore();
   let edge=tiltG(.6,.9,m,[white(.92),'#44668a88',white(.95),'#0c243caf',white(.72)]);
   line(p,'#08152488',max(.75,S*.33));line(p,edge,max(.48,S*.176));
  }else line(p,'#14344d',max(1.05,min(2.1,S*.21)));
  if(!metal&&wire&&n[1]<-.99999)brand(false,0);
  if(metal&&f.id===27)brand(true,off)
 }
}
function crystal(){
 drawPart(body,false);
 if(wire){baseType();return;}
 const fs=body.filter(f=>dot(f.n,eye)>1e-5);
 drawLiquid(fs);
 for(let f of fs){
  const poly=shape(f.p.map(project)),n=f.n,nz=dot(n,eye),nx=dot(n,right);
  if(nz<.995&&f.p.length!==7){
   ctx.save();ctx.clip(poly);
   const [x,y]=project(f.cen);
   fill(poly,ramp(x-S*15,y-S*7,x+S*15,y+S*7,['#e2f4ff31','#10335814',white(.09+.2*(1-nz)), '#21345a12','#f0f9ff45']));
   ctx.restore()
  }
  line(poly,'#d7eaff75',max(.5,S*.13));
 }
 if(eye[1]<-.0001)brand(false,0);baseType();
}
function cylinder(r,z,Z,black=false){
 let low=project([0,0,z]),high=project([0,0,Z]),a=r*S,sy=sin(tilt),b=abs(sy)*a;
 let x=low[0],y=low[1],Y=high[1],t=sy>=0?Y:y;
 const col=black?'#152030':wire?'#b7cbdc':ramp(x-a,t,x+a,t,['#455165','#ecf4ff','#8d959f','#fafbfc','#c4cbd0','#6b737d','#202933','#ced7df']);
 let p=new Path2D();p.ellipse(x,y,a,b,0,0,PI);p.ellipse(x,Y,a,b,0,PI,PI*2);p.closePath();fill(p,col);line(p,wire?'#13324b':'#111e3060',wire?.88:.5);
 if(b>.05){let q=new Path2D();q.ellipse(x,t,a,b,0,0,2*PI);fill(q,black?col:wire?'#dcebf6':ramp(x-a,t,x+a,t,['#818998','#f0f3f6','#b0becb']));line(q,wire?'#18324b':'#253c51a0',.7)}
}
let pumpFocus=0,closeMode=false,press=0,elapsed=2,delay=0;
function baseType(){
 if(tilt>=-.002)return;
 ctx.save();
 affine([0,-1.5,0],[1,-1.5,0],[0,-.5,0]);
 ctx.scale(.01,.01);
 ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='#091c31';ctx.shadowColor='#ffffffde';ctx.shadowBlur=.55*dpr;
 ctx.shadowOffsetY=.55*dpr;
 ctx.font='bold 360px Georgia,"Times New Roman",serif';
 const text='KATJA NORTH';
 for(let i=0;i<text.length;i++)ctx.fillText(text[i],(i-5)*306,-275);
 ctx.font='bold 355px Georgia,"Times New Roman",serif';ctx.fillText('50 ml',0,303);
 ctx.restore()
}
function insidePump(){
 const a=project([0,0,81]),b=project([0,0,65]),c=project([12,1,11.1]);
 const tube=new Path2D();tube.moveTo(...b);
 tube.bezierCurveTo(...project([0,0,43]),...project([6,.1,19]),...c);
 ctx.save();ctx.lineCap='round';ctx.globalAlpha*=1-.9*abs(sin(tilt))**4;
 line(tube,'#031d3555',max(1.05,S*1.52));
 line(tube,ramp(...b,...c,['#f6fcff9a','#a7d6eb46','#def5ff54','#edfaffac','#6389a9b5']),max(.84,S*1.23));
 line(tube,'#2b506e6b',max(.3,S*.66));
 ctx.save();ctx.translate(-S*.39,0);line(tube,'#e3f6ff70',max(.28,S*.17));ctx.restore();
 ctx.strokeStyle='#294764ab';ctx.lineWidth=S*.25;ctx.beginPath();ctx.ellipse(...c,.76*S,.27*S,.48,0,TAU);ctx.stroke();
 ctx.globalAlpha*=.65;
 const pump=[[2.45,66.8,69.3],[3.1,69.3,76.8],[3.8,76.8,80.8],[1.48,64.7,66.8]];
 if(tilt<0)pump.reverse();
 for(let [r,lo,hi] of pump)cylinder(r,lo,hi);
 ctx.restore()
}
function metalHead(){
 const z=98.12-press;
 if(eye[1]<-.015){
  ctx.save();
  affine([0,-5.22,z],[1,-5.22,z],[0,-5.22,z-1]);
  for(let [r,col] of [[1.23,'#162334'],[.93,'#c7d4e0'],[.7,'#435567'],[.44,'#040f19']]){
   ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fillStyle=col;ctx.fill()
  }
  ctx.restore()
 }
 // The engraving is attached to the top disk of the actuator.
 if(eye[2]>.001){
  const zTop=100.01-press;
  ctx.save();
  affine([0,0,zTop],[1,0,zTop],[0,-1,zTop]);
  ctx.scale(.50,.50);
  ctx.lineCap='butt';
  ctx.shadowColor='#f5fbffb0';ctx.shadowOffsetY=.4*dpr;ctx.shadowBlur=.45*dpr;
  for(const [x,y,X,Y,t] of bars){
   const path=new Path2D();path.moveTo(x,-y);path.lineTo(X,-Y);
   line(path,'#0c2036',t)
  }
  ctx.restore()
 }
}
function sprayer(){
 const parts=[[12,83,83.48,1],[12,83.48,87.72],[12,87.72,87.92,1],[11.96,87.92,88],[6.85,88,88.68,1],[6.17,88.67,92.9],[5.09,92.65-press,100.01-press]];
 if(tilt<0)parts.reverse();
 for(const a of parts){
  if(a[0]<11&&lift===0)continue;
  cylinder(...a);
  if(a[0]===5.09)metalHead()
 }
}
function macro(v){
 closeMode=v;$('macro').textContent=v?'Весь флакон':'Крупнее';pressed('macro',v)
}
function shoot(){
 if(!opened||elapsed<.32)return;
 spin(false);
 let needView=(cos(rot)<.18&&tilt<.95)||tilt<-.68||(!closeMode&&(zoom>1.3||abs(dx)>w*.15||abs(dy)>h*.15));
 if(needView)orient(.48,.1,closeMode);
 elapsed=0;delay=max(needView&&!reduced?.41:0,(1-lift)*.42,ani&&!reduced?.4:0);
 enqueue()
}


function updateMist(dt){
 if(!opened){elapsed=2;press=0;return false}
 if(delay>0){delay-=dt/1000;return true}
 const old=elapsed;elapsed+=dt/1000;
 press=.78*min(clamp(elapsed/.095),clamp((.36-elapsed)/.18));
 if(old<.07&&elapsed>=.07){flow.vw+=4;flow.vy+=3;flow.energy=max(.24,flow.energy)}
 return elapsed<1.53
}
let seedKN=6382;
const randKN=()=>((seedKN=(Math.imul(seedKN,1664525)+1013904223)>>>0)/4294967296);
const specks=Array.from({length:630},(_,i)=>{
 const a=TAU*randKN(),r=Math.sqrt(randKN());
 return [cos(a)*r,sin(a)*r,randKN()*.16,.58+randKN()*.62,.041+.128*randKN(),randKN(),randKN()*TAU]
});
function mist(){
 if(elapsed<.06||elapsed>=1.53||!opened||delay>0)return;
 const t=elapsed-.06;
 ctx.save();
 const k=reduced?.52:1;
 // A cone of droplets travels along the nozzle's local negative Y axis, slows, then disperses.
 for(let i=0;i<specks.length;i++){
  const [u,v,start,speed,size,tint,phase]=specks[i],age=t-start;
  if(age<0)continue;
  const life=clamp(1-age/(.66+speed*.49)),fade=life*life*clamp(age/.034);
  if(fade<.003)continue;
  const len=58*speed*(1-Math.exp(-4.3*age))*k;
  const rad=len*.26+age*7;
  const x=u*rad+sin(phase+age*6)*age*2.35;
  const z=97.34+v*rad-3.45*age*age+age*1.85*cos(phase+age*4.5);
  const a=project([x,-5.38-len,z]);
  if(i<64){
   const r=(.55+rad*.47)*S;
   let g=ctx.createRadialGradient(...a,0,...a,r);
   const tone=i%4===0?'240,252,255':'61,114,158';
   g.addColorStop(0,'rgba('+tone+','+fade*.163+')');g.addColorStop(1,'rgba('+tone+',0)');
   ctx.fillStyle=g;ctx.fillRect(a[0]-r,a[1]-r,2*r,2*r)
  }else{
   const r=max(.32,min(S,9)*size*(.80+age*.54));
   ctx.globalAlpha=.95*fade;
   ctx.fillStyle=tint<.43?'#36668a':tint<.68?'#99bed7':'#ffffff';
   ctx.beginPath();ctx.arc(...a,r,0,TAU);ctx.fill();
   ctx.globalAlpha=1
  }
 }
 if(t<.2){
  let a=project([0,-5.4,97.34]),b=project([0,-5.4-min(15,t*178),97.34]);
  ctx.lineWidth=max(.6,S*.41);ctx.strokeStyle=white(.76*(1-t/.2));
  ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()
 }
 ctx.restore()
}
function draw(){
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.lineJoin='round';
 let a=rot,b=tilt;right=[cos(a),sin(a),0];up=[-sin(a)*sin(b),cos(a)*sin(b),cos(b)];eye=[sin(a)*cos(b),-cos(a)*cos(b),sin(b)];
 let top=abs(sin(b)),open=lift,fit=max(128-10*open-36*top**4,(115-15*open)*cos(b)+76*top+5);
 cZ=(57.5-open*7.5)*(1-pumpFocus)+94.1*pumpFocus;
 S=h/146;
 ox=w/2+dx;oy=h*.5;
 if(!wire&&top<.81&&pumpFocus<.05){
 let fade=(1-clamp((top-.31)/.5))*clamp(1.2+sin(b)*4);
 ctx.save();ctx.globalAlpha=fade;
 let y=oy+S*(cZ*cos(b)+1.4);
 shine(ox+12*S,y,58*S,5.1*S,'#17324b43',.01);shine(ox,y,33*S,2.4*S,'#0b172b65');shine(ox-10*S,y,22*S,1.3*S,'#ffffff9a',-.025);ctx.restore()}
 let metal=()=>{if(open>=1)return;ctx.save();ctx.globalAlpha=1-clamp((open-.14)/.73);drawPart(cap,true,open*16);ctx.restore()};
 ctx.save();
 if(!wire&&flow.r&&!closeMode){
 // Pivot at the contact edge when the bottle is seen upright.
 const c=clamp(1-abs(sin(tilt))*1.6), bx=ox+Math.sign(flow.r)*c*S*hypot(21*cos(rot),12*sin(rot)), by=oy+c*S*cZ;
 ctx.translate(bx,by);ctx.rotate(flow.r);ctx.translate(-bx,-by)
 }
 if(eye[1]>.0001)mist();
 if(tilt<0){metal();sprayer();crystal()}else{crystal();sprayer();metal()}
 if(eye[1]<=.0001)mist();
 ctx.restore();
 
}

window.paintStudy=(straight,showWire)=>{
 dpr=2;w=576;h=720;rot=straight?0:.15;tilt=straight?0:.14;wire=showWire;draw()
};paintStudy(false,false)
})()
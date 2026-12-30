// Rendu 3D logiciel commun aux téléphones et aux navigateurs sans WebGL.
const Studio=(()=>{
 const c=document.getElementById('model3d'),ctx=c.getContext('2d'),buffer=document.createElement('canvas'),off=buffer.getContext('2d');
 const floor=document.createElement('canvas'),shade=floor.getContext('2d');
 const palette=[[202,150,94],[125,72,43],[175,105,48],[31,22,18],[231,216,194],[70,52,40],[159,83,43],[187,143,78],[63,55,49],[113,29,24],[161,65,35],[218,196,165],[255,229,149],[60,58,55],[211,190,162],[48,79,66],[117,122,82],[233,223,202]];
 const woods=[],clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 let id=0,faces=[],rot=.45,tilt=.27,zoom=1,mode=0,span=1,focus=[0,0,0],shift=0,goal=0,raf=0,active=false,turn=false,last=0,moving=false,panX=0,panY=0;
 const fingers=new Map();
 function request(){if(active&&!raf)raf=requestAnimationFrame(paint)}
 for(let i of [0,1]){
  const img=new Image();img.onload=()=>{
   const cv=document.createElement('canvas');cv.width=768;cv.height=1152;
   const g=cv.getContext('2d');g.drawImage(img,0,0);let data=g.getImageData(0,0,768,1152).data;
   const levels=woods[i]=new Float32Array(768*1152);
   for(let j=0;j<levels.length;j++)levels[j]=clamp(1+(data[4*j+1]-(i?54:119))*(i?.0062:.0041),.54,1.53);
   request()
  };img.src='photos/bois'+i+'.webp'
 }
 function measure(){
  let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(let f of faces)for(let p of f.slice(0,3))for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k])}
  focus=lo.map((a,i)=>(a+hi[i])/2);span=hi.map((a,i)=>a-lo[i]);
 }
 function paint(now){
  raf=0;if(!active||!c.clientWidth)return;
  let dt=Math.min(.1,(now-last)/1000);last=now;
  if(turn)rot+=dt*.44;
  if(shift!==goal){shift+=Math.sign(goal-shift)*Math.min(Math.abs(goal-shift),dt*1.75);faces=furniture(id,shift*(2-shift));measure()}
  const anim=turn||goal!==shift,fast=anim||moving;
  if(anim)request();
  const W=c.clientWidth,H=c.clientHeight,quality=Math.min(fast?1:2.35,Math.sqrt((fast?235000:1700000)/(W*H)));
  const w=Math.round(W*quality),h=Math.round(H*quality);
  if(c.width!==w||c.height!==h){c.width=buffer.width=w;c.height=buffer.height=h;floor.width=Math.ceil(w*.35);floor.height=Math.ceil(h*.35)}
  const r=Math.cos(rot),s=Math.sin(rot),u=Math.cos(tilt),v=Math.sin(tilt);
  const [a,b,d]=span,area=Math.hypot(a,d);
  const projectedH=b*u+Math.abs(v)*(Math.abs(s)*a+Math.abs(r)*d);
  const scale=Math.min(w*.885/Math.max(area*.84,Math.abs(r)*a+Math.abs(s)*d),Math.max(h*.54,h-132*quality)/Math.max(projectedH,b*.64))*zoom;
  const cx=w*.5+panX*quality,cy=h*.51+panY*quality;
  const out=off.createImageData(w,h),rgb=out.data,Z=new Float32Array(w*h).fill(-1e8);
  function point(P){
   let x=P[0]-focus[0],y=P[1]-focus[1],z=P[2]-focus[2],depth=s*x+r*z;
   return [cx+scale*(r*x-s*z),cy-scale*(u*y-v*depth),scale*(u*depth+v*y),P[3],P[4]]
  }
  const lamp=({13:[-22,22,52.8,-11,28.35],14:[-107,33,47.2,-14,34.4],18:[-50,50,29.7,-11,7.8]})[id];
  const mat=palette.map((color,j)=>j<3&&mode?palette[mode-1]:color);
  for(let f of faces){
   let A=point(f[0]),B=point(f[1]),C=point(f[2]),m=f[3],x=A[0],y=A[1],z=A[2],
    dx=B[0]-x,dy=B[1]-y,dz=B[2]-z,ex=C[0]-x,ey=C[1]-y,ez=C[2]-z,det=dx*ey-ex*dy;
   if(det>=-.00001)continue;
   const x0=Math.max(0,Math.ceil(Math.min(x,B[0],C[0])-.5)),x1=Math.min(w-1,Math.floor(Math.max(x,B[0],C[0])-.5)),y0=Math.max(0,Math.ceil(Math.min(y,B[1],C[1])-.5)),y1=Math.min(h-1,Math.floor(Math.max(y,B[1],C[1])-.5));
   if(x1<x0||y1<y0)continue;
   let nx=dz*ey-dy*ez,ny=dz*ex-dx*ez,nz=-det,n=Math.hypot(nx,ny,nz);
   nx/=n;ny/=n;nz/=n;
   const up=ny*u+nz*v;
   const diffuse=Math.max(0,-.59*nx+.64*ny+.49*nz);
   let l=m===12?1:.612+.21*up+.44*diffuse+.07*nz;
   const spec=Math.pow(Math.max(0,-.34*nx+.38*ny+.86*nz),14)*(m===8||m===7?90:13);
   let [red,green,blue]=mat[m],tex=m<3?woods[+(mode?mode===2:m===1)]:null;
   const P=A[3],Q=A[4],pu=B[3]-P,pv=C[3]-P,qu=B[4]-Q,qv=C[4]-Q;
   const ux=ey/det,vx=-dy/det,uy=-ex/det,vy=dx/det;
   let rowU=(x0+.5-x)*ux+(y0+.5-y)*uy,rowV=(x0+.5-x)*vx+(y0+.5-y)*vy;
   for(let Y=y0;Y<=y1;Y++,rowU+=uy,rowV+=vy){
    let U=rowU,V=rowV;
    for(let i=Y*w+x0,end=Y*w+x1;i<=end;i++,U+=ux,V+=vx){
     if(U<-.00001||V<-.00001||U+V>1.00001)continue;
     const dep=z+U*dz+V*ez;if(dep<=Z[i])continue;Z[i]=dep;
     let grain=1;
     if(tex){
      const tx=Math.abs(P+pu*U+pv*V)%2,ty=Math.abs(Q+qu*U+qv*V)%2;
      grain=tex[((1-Math.abs(1-ty))*1151|0)*768+((1-Math.abs(1-tx))*767|0)]
     }
     let light=0;
     if(lamp&&m!==12){
      let Yc=f[0][1]+(f[1][1]-f[0][1])*U+(f[2][1]-f[0][1])*V;
      if(Yc<=lamp[2]+.5&&Yc>=lamp[4]-.1){
       let Xc=f[0][0]+(f[1][0]-f[0][0])*U+(f[2][0]-f[0][0])*V;
       let Zc=f[0][2]+(f[1][2]-f[0][2])*U+(f[2][2]-f[0][2])*V;
       if(Xc>=lamp[0]-2.4&&Xc<=lamp[1]+2.4&&Zc>-span[2]/2+.3){
        light=1.14/(1+.009*((Yc-lamp[2])**2+(Zc-lamp[3])**2));
       }
      }
     }
     const value=l*grain*(1-.09*Math.max(0,(Y/h)-.26)),ptr=i*4;
     rgb[ptr]=red*value+spec+light*126;rgb[ptr+1]=green*value+spec*.88+light*75;rgb[ptr+2]=blue*value+spec*.72+light*19;rgb[ptr+3]=255;
    }
   }
  }
  // Occlusion de proximité des joints et des niches.
  if(!fast){
   const taps=[];
   for(let j=1;j<=28;j++){
    let radial=(j/28)**1.6*Math.min(w,h)*.064+1.6;
    taps.push([(Math.round(radial*Math.sin(j*2.4))*w+Math.round(radial*Math.cos(j*2.4))),radial])
   }
   for(let i=0;i<Z.length;i++){
    if(Z[i]<-1e7)continue;
    let ao=0;
    for(let j=0;j<taps.length;j++){
     let delta=Z[i+taps[j][0]]-Z[i],radius=taps[j][1];
     if(delta>radius*.76)ao+=Math.min(1,(delta/radius-.76)*1.8)*Math.max(0,1-delta/(.26*w))
    }
    let k=1-.028*ao;rgb[i*4]*=k;rgb[i*4+1]*=k;rgb[i*4+2]*=k
   }
  }
  off.putImageData(out,0,0);ctx.clearRect(0,0,w,h);
  if(v>0){
   shade.clearRect(0,0,floor.width,floor.height);shade.save();shade.scale(.35,.35);shade.fillStyle='#381d10';shade.beginPath();
   for(let f of faces){
    if(f[0][1]>b*.36&&f[1][1]>b*.36&&f[2][1]>b*.36)continue;
    let tri=f.slice(0,3).map(p=>point([p[0]+p[1]*.28,0,p[2]-p[1]*.18,0,0]));
    let [A,B,C]=tri;
    if((B[0]-A[0])*(C[1]-A[1])>(C[0]-A[0])*(B[1]-A[1]))continue;
    shade.moveTo(...A.slice(0,2));shade.lineTo(...B.slice(0,2));shade.lineTo(...C.slice(0,2));shade.closePath()
   }
   shade.fill();shade.restore();ctx.save();ctx.globalAlpha=.27;ctx.filter='blur('+Math.max(3,w*.012)+'px)';ctx.drawImage(floor,0,0,w,h);ctx.restore()
  }
  ctx.drawImage(buffer,0,0)
 }
 const stop=()=>{turn=false;document.getElementById('turn').setAttribute('aria-pressed',false)};
 function reset(){stop();rot=[11,14,15,18,20].includes(id)?.305:.44;tilt=[2,4,8,16,19].includes(id)?.35:[11,14,15,18,20].includes(id)?.15:.21;zoom=1;panX=panY=0;request()}
 function magnify(n){zoom=clamp(zoom*n,.45,4);request()}
 function distance(){let [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)||1}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);stop();fingers.set(e.pointerId,e);moving=true};
 c.onpointermove=e=>{
  const p=fingers.get(e.pointerId);if(!p)return;
  let dx=e.x-p.x,dy=e.y-p.y,old=fingers.size===2?distance():0;
  fingers.set(e.pointerId,e);
  if(old){panX+=dx/2;panY+=dy/2;magnify(distance()/old)}
  else if(e.shiftKey||e.buttons===2){panX+=dx;panY+=dy}
  else{rot-=dx*.009;tilt=clamp(tilt+dy*.008,-1.36,1.55)}request()
 };
 c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{fingers.delete(e.pointerId);moving=fingers.size>0;request()};
 c.oncontextmenu=e=>e.preventDefault();
 c.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.001))};
 c.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();stop();rot+=({ArrowRight:.13,ArrowLeft:-.13}[e.key]||0);tilt=clamp(tilt+({ArrowUp:.12,ArrowDown:-.12}[e.key]||0),-1.36,1.55);request()}if(e.key==='+'||e.key==='-')magnify(e.key==='+'?1.15:1/1.15)};
 new ResizeObserver(request).observe(c);
 return {
  load(n){id=n;mode=shift=goal=0;faces=furniture(n);measure();reset()},
  show(on){active=on;if(!on){stop();fingers.clear();moving=false}else request()},
  color(n){mode=n;request()},open(){goal=1-goal;request();return goal},
  spin(){turn=!turn;request();return turn},reset,magnify
 }
})();

'use strict';
// Toutes les distances sont en millimètres. Origine au coin des deux murs.
const $=id=>document.getElementById(id), T=THREE, PI=Math.PI;
const icons={
logo:'M3 6l8-4 10 4v12l-10 4-8-4zM3 6l8 4 10-4M11 10v12M7 8v12M16 8v12',
list:'M8 5h13M8 12h13M8 19h13M3 5h.4M3 12h.4M3 19h.4',
pdf:'M6 2h8l5 5v15H5V2zM14 2v6h5M8 12h8M8 16h6',
minus:'M5 12h14',plus:'M5 12h14M12 5v14',fit:'M3 9V4h5M16 4h5v5M3 15v5h5M16 20h5v-5',
ruler:'M2 16L16 2l6 6L8 22zM6 12l3 3m0-6 2 2m1-5 3 3',
layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
light:'M9 18v-1.5a7 7 0 1 1 6 0V18zM10 22h4M12 18v-6',
door:'M4 2h16v20H4zM12 2v20M9 11v3m6-3v3',
shirt:'M8 3L2 6l2 6 3-1v10h10V11l3 1 2-6-6-3c-1 4-7 4-8 0z',
reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',unit:'M5 1h14v22H5zM5 6h14M5 16h14M5 19h14M12 6v10'};
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[n]+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(b=>{b.insertAdjacentHTML('afterbegin',icon(b.dataset.i));if(b.title)b.setAttribute('aria-label',b.title)});
const canvas=$('view'),stage=$('stage'),scene=new T.Scene(),camPlan=new T.OrthographicCamera(-1,1,1,-1,10,26000),camHD=new T.PerspectiveCamera(60,1,12,26000);
let camera=camHD;
let renderer;
try{const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});if(!gl)throw new Error('WebGL indisponible');renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));}
catch(err){console.info('Mode de rendu sur processeur')}
const group=(par,x=0,y=0,z=0)=>{let g=new T.Group();par.add(g);g.position.set(x,y,z);return g};
const world=group(scene), furniture=group(world),measureGroup=group(scene);
const mat=(color,other={})=>new T.MeshStandardMaterial({color,roughness:.72,...other});
const basic=(color,other={})=>new T.MeshBasicMaterial({color,...other});
const palette=[['Chêne miel','#c89970'],['Noyer','#85553e'],['Chêne clair','#e3c69f'],['Graphite','#575553']];
let seed=39;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
function texture(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
 let m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m
}
function grain(ctx,w,h){
 ctx.fillStyle='#f9f7f4';ctx.fillRect(0,0,w,h);
 for(let i=0;i<1200;i++){const x=rand()*w,off=rand()*50,len=rand()*h,y=rand()*h;
 ctx.beginPath();ctx.strokeStyle='rgba(79,50,26,'+(rand()*.13)+')';ctx.lineWidth=rand()*1.65;
 for(let j=y-len;j<y+len;j+=8)ctx.lineTo(x+3*Math.sin(j/100+x/50)+2*Math.cos(j/34+off/55),j);ctx.stroke()}
}
const grainMap=texture(512,1024,grain),horizontal=grainMap.clone();horizontal.center.set(.5,.5);horizontal.rotation=PI/2;
const wood=mat('#c89970',{map:grainMap}),shelf=mat('#c89970',{map:horizontal}),edge=mat('#c89970'),panel=mat('#c89970'),dark=mat('#553321');
const frame=mat('#292422',{metalness:.38,roughness:.39}),gold=mat('#b6935f',{metalness:.48}),steel=mat('#807569',{metalness:.28});
const fabric=['#e8d7c1','#f5eee4','#8b614a','#c6ac95','#574a43','#39464a','#ac835d','#f5e4c8'].map(c=>mat(c));
const glow=basic('#ffebbd'),warm=basic('#fff2cf',{transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.52,map:texture(256,256,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffd588');g.addColorStop(.18,'#be6928');g.addColorStop(.6,'#482400');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,w,h)
})});
const glass=basic('#493120',{transparent:true,opacity:.26,side:T.DoubleSide,depthWrite:false});
const sheen=basic('#fff8e9',{transparent:true,opacity:.095,side:T.DoubleSide,depthWrite:false,map:texture(128,512,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,128,112);['#fff','#444','#eee','#111','#999','#000'].forEach((v,i)=>g.addColorStop(i/5,v));c.fillStyle=g;c.fillRect(0,0,w,h)
}),blending:T.AdditiveBlending});
const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),cyl=new T.CylinderGeometry(1,1,1,20);
function mesh(par,geo,m,x,y,z,w=1,h=1,d=1){
 let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,d);par.add(o);return o
}
const box=(par,m,x,y,z,w,h,d)=>mesh(par,cube,m,x,y,z,w,h,d);
const flat=(par,m,x,y,z,w,h)=>mesh(par,plane,m,x,y,z,w,h);
function rod(par,m,a,b,r){
 const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),P=A.add(B).multiplyScalar(.5);
 const o=mesh(par,cyl,m,...P.toArray(),r,v.length(),r);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o
}
const shade=basic(0x392319,{transparent:true,opacity:.27,depthWrite:false,map:texture(256,256,(c,w,h)=>{
 const g=c.createRadialGradient(128,128,5,128,128,128);g.addColorStop(0,'#ffffff');g.addColorStop(.55,'#ffffffaa');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,w,h)
})});
function shadow(par,x,y,z,w,d){let o=flat(par,shade,x,y,z,w,d);o.rotation.x=-PI/2;return o}
const ambient=new T.HemisphereLight(0xfff8ed,0xe0d1bc,1.92);scene.add(ambient);
const sun=new T.DirectionalLight(0xfff2dc,2.09);sun.position.set(4,7,2);scene.add(sun);
const bounce=new T.DirectionalLight(0xe4efff,.91);bounce.position.set(-4,2,6);scene.add(bounce);
const mods={},accessories=[],leds=[],leaves=[],boxes=[],explodeParts=[];
function separate(node,dx,dy,dz){explodeParts.push({node,base:node.position.clone(),delta:new T.Vector3(dx,dy,dz)});return node}
function led(par,x,y,z,w,h,back=9){
 const g=group(par);leds.push(g);
 const front=back===29?588:y===2362?597:565;
 box(g,glow,x,y-5,front,w,10,11);flat(g,warm,x,y-h/2,back,w,h);flat(g,warm,x,y-54,front-1,w,107);
}
function folded(par,x,y,z,w,n){
 shadow(par,x,y+1,z,w*1.5,470);
 for(let i=0;i<n;i++){
 let a=group(par,x+(rand()-.5)*25,y+i*51+25,z);a.rotation.y=(rand()-.5)*.09;let m=fabric[[3,1,4,2,0][i%5]];
 box(a,m,0,0,0,w,50,248);rod(a,m,[-w/2,0,124],[w/2,0,124],25)
 }}
function bin(par,x,y,z,w,h,m){
 shadow(par,x,y+1,z,w*1.44,540);
 box(par,m,x,y+h*.5,z,w,h,350);box(par,m,x,y+h-9,z,w+10,22,361);
 box(par,frame,x,y+h*.61,z+176,88,13,4);box(par,gold,x,y+h*.61+8,z+180,92,3,6)
}
function vase(par,x,y,z){
 const p=[[0,0],[50,0],[64,35],[55,100],[25,135],[24,161],[18,161],[18,135]].map(a=>new T.Vector2(...a));
 mesh(par,new T.LatheGeometry(p,24),fabric[4],x,y,z);
 for(let i=0;i<9;i++){
 let a=x-70+rand()*140,b=y+230+rand()*119,d=z-85+rand()*170;
 rod(par,gold,[x,y+125,z],[a,b,d],2.1);rod(par,fabric[6],[a,b,d],[a+(a-x)/4,b+29,d+(d-z)/4],7)}
}
function bag(par,x,y,z){
 box(par,frame,x,y+76,z,207,152,105);box(par,fabric[4],x,y+111,z+55,210,74,8);box(par,gold,x,y+80,z+63,30,27,8);
 mesh(par,new T.TorusGeometry(55,6,8,28,PI),frame,x,y+153,z)
}
function coat(g,x,i){
 const a=group(g,x,1870,308);a.rotation.y=.13+.11*rand();
 const m=fabric[(i+Math.floor(rand()*3))%8],len=720+rand()*220;
 rod(a,gold,[0,-78,0],[0,12,0],4);
 for(let dir of [-1,1])rod(a,shelf,[0,-68,0],[0,-143,dir*193],9);
 // Sections ovales, du col à l’ourlet.
 let pos=[],ind=[],N=26;
 [[-72,14,53],[-114,31,154],[-157,43,207],[-247,38,197],[-len*.7,31,165],[-len,39,184]].forEach(([y,w,d],j)=>{
 for(let k=0;k<N;k++){
 let t=k*PI*2/N;pos.push(w*Math.cos(t)+Math.sin(t*7+j*.29)*8,y+Math.sin(t*5)*9,(d+Math.sin(t*7+j*.48)*8)*Math.sin(t));
 if(j>0){let b=j*N+k,c=j*N+(k+1)%N;ind.push(b-N,c-N,b,c-N,c,b)}
 }});
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setIndex(ind);geom.computeVertexNormals();m.side=T.DoubleSide;mesh(a,geom,m,0,0,0);
 for(let dir of [-1,1])rod(a,m,[0,-182,dir*170],[5,68-len,dir*196],34);
}
function door(m,pivot,dir,w){
 let g=group(m.body,pivot,82,611);g.userData.door={m,dir};m.doors.push(g);leaves.push(g);
 let x=dir*w/2;
 for(let b of [14,w-14])box(g,frame,b*dir,1148,0,28,2296,22);
 for(let h of [14,2282])box(g,frame,x,h,0,w-56,28,22);
 flat(g,glass,x,1148,1,w-56,2240).renderOrder=3;flat(g,sheen,x,1148,2,w-56,2240).renderOrder=4;
 const u=dir*(w-15);
 box(g,frame,u,1090,36,15,362,16);for(let b of [920,1260])box(g,frame,u,b,20,15,16,32);
}
function drawer(m,index,y,wide){
 let W=wide?753:425, g=group(m.body,0,y,0);
 let t={g,m,index,amt:0};boxes.push(t);m.drawers.push(t);g.userData.drawer=t;
 box(g,shelf,0,16,270,W,12,500);
 for(let dir of [-1,1]){
 box(g,shelf,dir*(W/2-7.5),77,270,15,110,500);box(g,steel,dir*(W/2+5),77,270,10,48,500);
 box(m.body,steel,dir*(W/2+15),y+77,270,9,53,500);
 }
 for(let z of [27.5,512.5])box(g,shelf,0,77,z,W-30,110,15);
 box(g,panel,0,75.5,529,W+35,151,18);box(g,dark,0,151,528,W+35,2,17);box(g,frame,0,118,550,wide?170:111,14,16)
}
function plinth(g,w){
 for(let z of [9,551])box(g,edge,0,40,z,w,80,18);
 for(let x of [-w/2+9,w/2-9,...w===900?[0]:[]])box(g,edge,x,40,280,18,80,524);
 shadow(g,0,-1,324,w*2.45,1150);shadow(g,0,-2,270,w*1.82,810);
}
function unit(id,wall,start,w){
 let left=wall==='G',center=start+w/2;
 let root=group(furniture,left?0:center,0,left?center:0);
 if(left)root.rotation.y=PI/2;
 separate(root,left?0:(start-700)*.28,0,left?(start-700)*.28:0);
 let body=group(root),deco=group(body);accessories.push(deco);
 let m=mods[id]={id,root,body,deco,w,doors:[],drawers:[],amt:0};root.userData.mod=m;
 plinth(root,w);
 if(id==='N'){
 box(body,wood,0,1230,9,320,2300,18);
 const levels=[80,536,992,1448,1904,2362];
 let sh=new T.Shape();sh.moveTo(-115,18);sh.lineTo(160,18);sh.lineTo(160,600);sh.lineTo(-115,600);sh.quadraticCurveTo(-160,600,-160,555);sh.lineTo(-160,63);sh.quadraticCurveTo(-160,18,-115,18);
 let geo=new T.ExtrudeGeometry(sh,{depth:18,bevelEnabled:false});
 levels.forEach((h,i)=>{
 let o=mesh(body,geo,shelf,0,h+18,0);o.rotation.x=PI/2;
 if(i){for(let k=0;k<10;k++)box(body,wood,-135+30*k,h-219,23,20,438,10);led(body,0,h,494,280,400,29)}
 });
 vase(deco,0,1922,282);bag(deco,0,1466,357);folded(deco,0,554,351,200,2);vase(deco,0,656,351);
 for(let i=0;i<3;i++){let h=106+48*i;box(deco,fabric[2*i],-80+i*78,1010+h/2,378,58,h,62);box(deco,gold,-80+i*78,1017+h,378,27,17,28)}
 return
 }
 let wide=w===900,half=w/2;
 separate(box(body,dark,0,1230,4,w,2300,8),0,0,-155);
 for(let f of [-1,1])separate(box(body,wood,f*(half-9),1230,304,18,2300,592),f*60,0,0);
 for(let h of [80,2362,718,1960,...id==='D3'?[390,1024,1336,1648]:[]]){
 let full=h===80||h===2362,d=full?592:560;
 separate(box(body,shelf,0,h+9,8+d/2,w-36,18,d),0,h===2362?120:0,full?0:112);
 }
 led(body,0,2362,531,w-60,380);led(body,0,1960,526,w-60,1080);
 if(wide){
 for(let f of [-1,1])box(body,wood,f*(half-36),408,265,36,620,510);
 for(let i=0;i<4;i++)drawer(m,i,100+155*i,true);
 door(m,-half+2,1,447);door(m,half-2,-1,447);
 }else if(id==='D3'){
 drawer(m,0,410,false);drawer(m,1,565,false);
 folded(deco,0,736,353,329,3);vase(deco,0,1042,290);folded(deco,0,1354,324,298,3);folded(deco,0,1666,320,330,4);bin(deco,0,98,291,336,166,fabric[3])
 }else{
 door(m,left?-half+2:half-2,left?1:-1,496);bin(deco,0,98,330,344,261,fabric[3])
 }
 if(id!=='D3'){
 rod(body,steel,[-half+18,1870,308],[half-18,1870,308],12.5);
 let n=wide?7:3;for(let i=0;i<n;i++)coat(deco,(i-(n-1)/2)*100,i);
 if(id==='D2'||id==='G3')bag(deco,15,736,403);
 else folded(deco,0,736,343,301,2);
 }
 if(wide){bin(deco,-205,1978,304,333,229,fabric[3]);folded(deco,200,1978,331,321,4)}
 else bin(deco,0,1978,306,340,238,fabric[id==='D3'?4:6])
}
unit('N','G',3000,320);unit('G3','G',2100,900);unit('G2','G',1200,900);unit('G1','G',700,500);unit('D1','D',700,500);unit('D2','D',1200,900);unit('D3','D',2100,500);
box(furniture,edge,613,1230,652,18,2300,96);box(furniture,edge,661,1230,613,78,2300,18);
box(furniture,wood,589,1230,685,30,2300,30);box(furniture,wood,685,1230,589,30,2300,30);
box(furniture,edge,551,40,621,18,80,158);box(furniture,edge,630,40,551,140,80,18);
const cornice=separate(group(furniture),0,306,0);
box(cornice,edge,613,2415,2260,18,70,2120);box(cornice,edge,613,2415,902,18,70,596);
box(cornice,edge,1611,2415,613,1978,70,18);
box(cornice,edge,2591,2415,302,18,70,604);box(cornice,edge,302,2415,3311,604,70,18);

// Données Cycles. Les positions ont été extraites de la scène Blender, en mm.
// L'UV de lumière dessert chaque face. La seconde UV garde le fil du placage.
let tone=0,current=null,ready=false;
const roomGroup=group(scene),ceiling=group(roomGroup),wallG=group(roomGroup),wallD=group(roomGroup);
const cpu={},maps={},textures=[],nodes=[],painted=[],brass=basic(0xffefd8);
const common={day:{value:null},bark:{value:null},finish:{value:0},adapt:{value:0},apart:{value:0}};
const timberKeys=new Set(['wood','shelf','dark','edge','panel']);
const vert=`
 attribute vec2 grain;
 varying vec2 uvDay,uvBark;
 varying vec3 where;
 void main(){
  uvDay=uv;uvBark=grain;
  vec4 p=modelMatrix*vec4(position,1.);
  where=p.xyz;
  gl_Position=projectionMatrix*viewMatrix*p;
 }`;
const frag=`
 uniform sampler2D day,bark;
 uniform float timber,finish,adapt,apart,openAmount;
 varying vec2 uvDay,uvBark;
 varying vec3 where;
 void main(){
  vec3 c=texture2D(day,uvDay).rgb;
  c=c*0.974+vec3(.035,.028,.024);
  if(timber>.5){
   float grain=texture2D(bark,uvBark).g/(finish==1.?0.212:0.467);
   float detail=clamp(grain-.99,-.61,.69);
   float light=max(openAmount,apart)*(finish==1. && adapt<.5?.61:1.);
   c=max(c,light*vec3(.665,.451,.312)*(1.+detail*.34));
   if(finish==1. && adapt>.5)c*=vec3(.62,.585,.594);
   if(finish==2.)c=mix(c,vec3(c.r*1.07,c.r*.962,c.r*.809),.77)+vec3(.071,.052,.04);
   if(finish==3.)c=vec3(dot(c,vec3(.32,.52,.16)))*vec3(.565,.535,.527);
   c*=1.+(finish==1.?.11:.17)*detail;
   if(finish==1.)c=c*.92+vec3(.054,.045,.037);
  }
  if(timber<-.5)c=c*1.035+vec3(.029,.021,.017);
  gl_FragColor=vec4(c,1.);
 }`;
function surface(timber,move){
 const m=new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,side:T.DoubleSide,
  uniforms:{...common,timber:{value:+timber},openAmount:{value:0}}});
 m.userData={timber,move};
 if(move)painted.push(m);
 return m
}
const clearSurface=surface(false),woodSurface=surface(true),clothSurface=surface(false);
clothSurface.uniforms.timber.value=-1;
const bronze=new T.ShaderMaterial({
 uniforms:{lightsOn:{value:1}},
 transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`varying vec3 pos,n;
 void main(){vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;n=normalize(modelMatrix[2].xyz);
 gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`varying vec3 pos,n;uniform float lightsOn;
 void main(){
 vec3 view=normalize(pos-cameraPosition),r=reflect(view,n);
 float f=pow(1.-abs(dot(view,n)),4.);
 float wall=abs(n.x)>.5?1.:0.;
 float u=mix(r.x,r.z,wall),z=mix(r.z,r.x,wall);
 float outX=mix(pos.x,pos.z,wall)+u*(mix(5270.,4700.,wall)-mix(pos.z,pos.x,wall))/max(z,.01);
 float outY=pos.y+r.y*(mix(5270.,4700.,wall)-mix(pos.z,pos.x,wall))/max(z,.01);
 float win=smoothstep(490.,575.,outX)*(1.-smoothstep(2110.,2210.,outX))*smoothstep(300.,430.,outY)*(1.-smoothstep(2360.,2560.,outY));
 float light=(.35+.65*smoothstep(.022,.097,abs(fract((outX-490.)/420.)-.5)))*win;
 float soft=pow(max(0.,1.-abs(u+.21)),9.);
 // Reflet des bandeaux LED du retour opposé sur le verre bronze.
 float side=mix(pos.x,pos.z,wall),front=mix(pos.z,pos.x,wall);
 float travel=(side-564.)/max(.01,-u);
 float lateral=front+z*travel,high=pos.y+r.y*travel;
 float distanceLED=min(abs(high-1955.),abs(high-2357.));
 float opposite=step(710.,lateral)*step(lateral,mix(2990.,2580.,wall))*step(.03,-u);
 float streak=(1.-smoothstep(4.,23.,distanceLED))*opposite*lightsOn;
 float shine=.32*light+.135*soft+.16*f+.46*streak;
 gl_FragColor=vec4(vec3(.19,.098,.045)+vec3(1.,.96,.9)*shine*2.7,.084+shine*.42+.32*f);
 }`});
scene.updateMatrixWorld(true);
furniture.traverse(o=>{
 if(!o.isMesh)return;
 if([warm,shade,sheen].includes(o.material)){o.visible=false;return}
 nodes.push(o);
 if(o.material===glass)o.material=bronze;
});
if(nodes.length!==738)throw Error('Vérifier la liste des pièces avant de charger les surfaces.');
const roomParents={'Mur gauche':wallG,'Plinthe G':wallG,'Mur droit':wallD,'Plinthe D':wallD,'Plafond':ceiling,'Corniche':ceiling};
function installMeshes(){
 const bytes=Uint8Array.from(atob(modelHD.mesh),c=>c.charCodeAt(0)),U=new Uint16Array(bytes.buffer),I=new Int16Array(bytes.buffer);
 let p=0,leftLight;
 for(const [id,key] of modelHD.sets){
  if(id!==U[p++])throw Error('Indice de pièce incohérent');
  const n=U[p++],f=U[p++],pos=new Float32Array(n*3),uv=new Float32Array(n*2),grain=new Float32Array(n*2);
  for(let i=0;i<n;i++){
   pos[3*i]=I[p++]/4;pos[3*i+1]=I[p++]/4;pos[3*i+2]=I[p++]/4;
   uv[2*i]=U[p++]/65535;uv[2*i+1]=U[p++]/65535;
   grain[2*i]=I[p++]/9000;grain[2*i+1]=I[p++]/9000;
  }
  let g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));
  g.setAttribute('grain',new T.BufferAttribute(grain,2));g.setIndex(new T.BufferAttribute(U.slice(p,p+f),1));p+=f;
  // Les deux enduits intérieurs utilisent la lumière du retour gauche.
  if(key==='Parquet'){
   // Fermer les joints submillimétriques pour que le fond ne scintille pas.
   let center=0;
   for(let i=0;i<n;i++)center+=pos[3*i]/n;
   for(let i=0;i<n;i++)pos[3*i]+=pos[3*i]>center?.42:-.42;
  }
  if(key==='Mur gauche'){
   leftLight=uv.slice(8,16);
   g.setIndex(Array.from(g.index.array.slice(6)));g.setDrawRange(0,6);
  }else if(key==='Mur droit'){
   // Face intérieure orientée vers +Z. Recaler l'ombre sur le bord de D3.
   pos[2]=pos[5]=pos[8]=pos[11]=-1;
   uv.set(leftLight);g.setIndex([0,2,1,0,3,2]);
   const k=(3320-2600)/(5700-2600);
   for(let i of [0,1])uv[2*i]+=k*(leftLight[4]-leftLight[0]);
  }
  let o=nodes[id];
  if(o){
   g.applyMatrix4(o.matrixWorld.clone().invert());o.geometry=g;
   const drawer=o.parent.userData.drawer;
   if(key.startsWith('fabric') && g.attributes.position.count>24 && o.scale.x===25){
    // Chaque bout du pli reçoit la luminance du tissu tourné vers la pièce.
    g=g.toNonIndexed();o.geometry=g;
    const uv2=g.attributes.uv, xyz=g.attributes.position;
    let top=-Infinity,tx=0,ty=0;
    for(let i=0;i<uv2.count;i++){
     if(xyz.getZ(i)>top){top=xyz.getZ(i);tx=uv2.getX(i)}
     ty+=uv2.getY(i)
    }
    ty/=uv2.count;
    for(let i=0;i<uv2.count;i+=3){
     const cap=Math.abs(xyz.getY(i)-xyz.getY(i+1))<.001&&Math.abs(xyz.getY(i)-xyz.getY(i+2))<.001;
     for(let j=i;j<i+3;j++){
      if(cap)uv2.setX(j,tx);
      uv2.setY(j,(uv2.getY(j)-ty)*(cap?.61:.93)+ty)
     }
    }
   }
   o.material=timberKeys.has(key)?(drawer?surface(true,drawer):woodSurface):key.startsWith('fabric')?clothSurface:clearSurface;
   if(drawer){
    const side=key==='shelf',bed=side&&o.scale.y<20;
    o.material.userData.strength=bed?1.08:side?(o.position.z<50?.73:.94):key==='panel'?1.12:.91;
   }
  }else{
   o=new T.Mesh(g,clearSurface);(roomParents[key]||roomGroup).add(o);
  }
  o.userData.hd=key;
 }
 if(p!==U.length)throw Error('Géométrie incomplète');
 modelHD.mesh=null;
}
installMeshes();
for(let x of [1300,2900])for(let z of [1300,2900])box(ceiling,brass,x,2795,z,72,14,72);
box(ceiling,brass,825,2660,2500,27,22,5000);box(ceiling,brass,2550,2660,825,5100,22,27);
glow.color.set(0xfff1d7);
frame.color.set(0x2a201b);steel.color.set(0xad967e);
// Les cartes supplémentaires sont chargées à la demande, y compris hors ligne.
function parseTexture(src,wooden=false){
 return new Promise((resolve,reject)=>{
  const image=new Image();
  image.onerror=reject;
  image.onload=()=>{
   const w=image.width,h=image.height,t={w,h};
   if(renderer){
    const m=t.tex=new T.Texture(image);m.flipY=false;
    if(wooden)m.wrapS=m.wrapT=T.MirroredRepeatWrapping;
    else{m.minFilter=T.LinearFilter;m.generateMipmaps=false}
    m.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),6);
    m.needsUpdate=true;
   }else{
    const a=document.createElement('canvas');a.width=w;a.height=h;
    let ctx=a.getContext('2d');ctx.drawImage(image,0,0);t.pixels=ctx.getImageData(0,0,w,h).data;
    a.width=a.height=1;
   }
   resolve(t)
  };
  image.src=src
 })
}
function getMap(key){
 if(!maps[key])maps[key]=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src=key+'.js';script.onerror=reject;
  script.onload=()=>{parseTexture(window.bakedLight).then(resolve,reject);window.bakedLight=null;script.remove()};
  script.async=false;document.head.append(script)
 });
 return maps[key]
}
let activeKey='',lastRequested='',busy=0;
async function updateMaps(){
 let key=(!lit||exploded?'jour':'')+(!dressed||exploded?'vide':'')|| (tone===1?'noyer':'placage');
 const wi=+(tone===1),request=key+wi;
 if(lastRequested===request)return;
 lastRequested=request;
 const stamp=++busy;
 try{
  textures[wi]??=parseTexture(surfaces[wi],true);
  const [atlas,grain]=await Promise.all([getMap(key),textures[wi]]);
  if(stamp!==busy)return;
  if(activeKey!==key && activeKey && !['placage','jour'].includes(activeKey)){
   if(current.atlas.tex)current.atlas.tex.dispose();delete maps[activeKey];
  }
  activeKey=key;current={atlas,grain};common.day.value=atlas.tex;common.bark.value=grain.tex;
  common.adapt.value=+(key!=='noyer');ready=true;$('loading').hidden=true;redraw()
 }catch(e){$('loading').hidden=false;$('loading').textContent='Les textures n’ont pas pu être chargées. Rechargez la page.';lastRequested='';console.error(e)}
}

// Commandes et cinématique
const list=Object.values(mods);
let selected=mods.G3,opened=null,pull=null,showDoors=true,lit=true,dressed=true,exploded=false,measured=false,ex=0;
const views=[[Math.atan2(2700,2780),0],[PI/2,.003],[0,.003],[0,PI/2-.001]];
let angle=views[0][0],elev=0,vIndex=0,zoom=1,panX=0,panY=0,W=0,H=0,raf=0,last=0;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const setOn=(b,a)=>{b.classList.toggle('on',a);b.setAttribute('aria-pressed',a)};
function button(parent,text,fn,active=false){const b=document.createElement('button');b.textContent=text;b.onclick=fn;parent.appendChild(b);setOn(b,active);return b}
list.forEach(m=>m.btn=button($('modules'),m.id,()=>select(m)));
palette.forEach(([label,color],i)=>{let b=button($('wood'),'',()=>finish(i));b.setAttribute('aria-label',label);b.title=label;b.style.setProperty('--tone',color);b.style.backgroundImage='url('+surfaces[i===1?1:0]+')';b.style.backgroundSize='180%';b.style.backgroundPosition='50% 50%';if(i>1)b.style.backgroundBlendMode='luminosity';if(i===3)b.style.backgroundBlendMode='multiply'});
function finish(i){
 tone=i;
 let [name,col]=palette[i];$('finish').textContent=name;
 Array.from($('wood').children).forEach((b,k)=>setOn(b,k===i));
 for(let [m,mul] of [[wood,1],[shelf,1.14],[panel,1.19],[edge,.88],[dark,.53]])m.color.set(col).multiplyScalar(mul);common.finish.value=i;updateMaps();
 redraw()
}
function select(m){
 if(selected!==m){selected=m;opened=null;pull=null}
 if((vIndex===1&&m.id.startsWith('D'))||(vIndex===2&&!m.id.startsWith('D')))setView(0);
 sync()
}
function toggleDoor(m){
 if(exploded)exploded=false;
 if(!showDoors)showDoors=true;
 selected=m;opened=opened===m?null:m;pull=null;sync()
}
function toggleBox(t){
 selected=t.m;exploded=false;
 if(pull===t)pull=null;else{pull=t;opened=selected.doors.length?selected:null}
 sync()
}
function sync(){
 updateMaps();
 let m=selected,n=m.drawers.length,d=m.doors.length;
 list.forEach(a=>setOn(a.btn,a===m));
 let title=m.id==='N'?'Niche décorative':m.id==='D3'?'Colonne ouverte':d===1?'Penderie simple':'Penderie double';
 $('details').innerHTML='<div>'+icon('unit')+'<div><strong>'+m.id+' · '+title+'</strong><p>'+m.w+' × 600 × 2 300 mm</p></div></div>';
 $('doors').replaceChildren();$('doors').hidden=!d;
 if(d)button($('doors'),(opened===m&&showDoors?'Fermer':'Ouvrir')+(d===1?' la porte':' les deux portes'),()=>toggleDoor(m),opened===m&&showDoors);
 $('drawers').replaceChildren();$('drawers').hidden=!n;
 if(n){$('drawers').innerHTML='<span>Tiroirs · bas → haut</span>';m.drawers.forEach((t,j)=>{let b=button($('drawers'),j+1,()=>toggleBox(t),pull===t);b.setAttribute('aria-label','Tiroir '+(j+1)+' depuis le bas')})}
 if(!n&&!d)$('details').innerHTML+='<p>5 cases · 6 plateaux arrondis</p>';
 for(let [id,v] of [['light',lit],['faces',showDoors&&!exploded],['deco',dressed&&!exploded]]){$(id).setAttribute('aria-pressed',v)}
 setOn($('measure'),measured);setOn($('explode'),exploded);
 $('hint').textContent=exploded?'Vue éclatée des modules et des panneaux':pull?'Tiroir '+(pull.index+1)+' · '+pull.m.id+' · '+(preset===1&&pull===mods.G3.drawers[3]?'ouverture de 447 mm':'course de 500 mm'):opened?'Module '+opened.id+' · toucher un vantail pour fermer':'Glisser pour tourner · Pincer ou défiler pour zoomer';
 for(let a of accessories)a.visible=dressed&&!exploded;
 for(let a of leds)a.visible=lit&&!exploded;
 for(let a of leaves)a.visible=showDoors&&!exploded;
 dark.emissive.set(lit&&!exploded?0x492710:0);shelf.emissive.set(lit&&!exploded?0x211104:0);
 redraw()
}
$('light').onclick=()=>{lit=!lit;sync()};
$('faces').onclick=()=>{showDoors=exploded?true:!showDoors;exploded=false;opened=null;pull=null;sync()};
$('deco').onclick=()=>{dressed=exploded?true:!dressed;exploded=false;sync()};
$('measure').onclick=()=>{measured=!measured;if(measured){exploded=false;zoom=1;panX=panY=0}sync()};
$('explode').onclick=()=>{exploded=!exploded;measured=false;opened=pull=null;zoom=1;panX=panY=0;sync()};
function setView(n){const ret=n>=0&&preset;vIndex=n;if(n>=0){preset=0;[angle,elev]=views[n];zoom=1;panX=panY=0}document.querySelectorAll('[data-v]').forEach(b=>setOn(b,+b.dataset.v===n));if(ret&&pull)sync();redraw()}
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>setView(+b.dataset.v));
let sharpTimer;
function magnify(f){
 zoom=clamp(zoom*f,.6,4.5);
 if(!renderer){cpu.zooming=true;clearTimeout(sharpTimer);sharpTimer=setTimeout(()=>{cpu.zooming=false;redraw()},146)}
 redraw()
}
$('plus').onclick=()=>magnify(1.18);$('minus').onclick=()=>magnify(1/1.18);$('fit').onclick=()=>setView(vIndex<0?0:vIndex);
$('reset').onclick=()=>{opened=pull=null;selected=mods.G3;exploded=measured=false;showDoors=lit=dressed=true;finish(0);setView(0);sync()};
const dims=[];
function dimension(p,q,label,normal,face){
 const points=[p,q].map(a=>new T.Vector3(...a)),d=new T.Vector3(...normal);
 const g=group(measureGroup),v=[...points];
 points.forEach(pt=>v.push(pt.clone().add(d),pt.clone().sub(d)));
 g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(v),new T.LineBasicMaterial({color:'#286458',depthTest:false,transparent:true})));
 const el=document.createElement('span');el.className='measure';el.textContent=label;$('labels').append(el);
 dims.push({g,el,face,mid:points[0].clone().lerp(points[1],.5)})
}
dimension([0,2600,0],[0,2600,3320],'3 320 mm',[0,45,45],'G');
dimension([0,2600,0],[2600,2600,0],'2 600 mm',[45,45,0],'D');
dimension([2770,0,0],[2770,2450,0],'2 450 mm',[48,30,0],'H');
dimension([600,0,3470],[600,2450,3470],'2 450 mm',[0,30,48],'L');
dimension([0,200,3470],[600,200,3470],'600 mm',[30,0,35],'P');
const corners=[];
for(let [x,z] of [[0,0],[0,3320],[622,3320],[622,622],[2600,0],[2600,622]])for(let y of [0,2450])corners.push(new T.Vector3(x,y,z));
// Les objectifs et les cibles sont ceux de la galerie Cycles, capteur de 36 mm.
const setups=[
 [3740,1235,4210,1040,1235,1430,25.7],
 [1980,1180,3740,700,630,2580,45],
 [1600,1520,4560,430,1450,3020,54]
].map(([x,y,z,X,Y,Z,f])=>{
 const axis=new T.Vector3(x-X,y-Y,z-Z);
 return {aim:new T.Vector3(X,Y,Z),radius:axis.length(),az:Math.atan2(axis.x,axis.z),alt:Math.asin(axis.y/axis.length()),f}
});
let preset=0;
function focusPhoto(i){
 preset=i===3?1:i===4?2:0;
 const v=setups[preset];angle=v.az;elev=v.alt;zoom=1;panX=panY=0;
 setView(-1);
 if(!preset)setView(0);
 sync();
}
function frameView(){
 const altitude=(vIndex<=0&&ex>0)?Math.max(elev,.32*ex):vIndex<=0&&measured?Math.max(.13,elev):elev;
 let v=new T.Vector3(Math.sin(angle)*Math.cos(altitude),Math.sin(altitude),Math.cos(angle)*Math.cos(altitude));
 const inRoom=vIndex<=0&&!measured&&!exploded&&ex===0;
 roomGroup.visible=inRoom;
 if(inRoom){
  const setup=setups[preset];camera=camHD;
  camera.position.copy(setup.aim).addScaledVector(v,setup.radius);camera.lookAt(setup.aim);
  wallG.visible=camera.position.x>100;wallD.visible=camera.position.z>100;
  ceiling.visible=camera.position.y<2510&&wallG.visible&&wallD.visible;
  if(!wallG.visible||!wallD.visible)roomGroup.visible=false;
  const focal=Math.min(W,Math.max(120,H-Math.max(0,Math.min(50,(660-H)*.21)))/.858)*setup.f*zoom/36;
  camera.fov=360/Math.PI*Math.atan(H*.5/focal);camera.aspect=W/H;
  camera.updateProjectionMatrix();
  camera.projectionMatrix.elements[8]-=panX*2/W;
  camera.projectionMatrix.elements[9]+=(panY-(H<600?5:0))*2/H;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  camera.updateMatrixWorld();
 }else{
  camera=camPlan;
 camera.position.copy(v).multiplyScalar(11000);camera.lookAt(0,0,0);camera.updateMatrixWorld();
 let bounds=new T.Box3();for(let pt of corners)bounds.expandByPoint(pt.clone().applyMatrix4(camera.matrixWorldInverse));
 let span=bounds.getSize(new T.Vector3()),c=bounds.getCenter(new T.Vector3());
 let room=H-(H<430?113:161),ratio=Math.max(span.x/(W*(W<600?.92:.9)),span.y/Math.max(100,room))*(1+.27*ex)*(measured?1.17:1)/zoom;
 c.x-=panX*ratio;c.y+=(panY-(H<430?10:14))*ratio;
 camera.left=c.x-W*ratio/2;camera.right=c.x+W*ratio/2;camera.top=c.y+H*ratio/2;camera.bottom=c.y-H*ratio/2;camera.updateProjectionMatrix();
 }
 for(let {g,el,face,mid} of dims){
 let visible=measured&&(face==='G'?vIndex!==2:face==='D'?vIndex!==1:face==='L'?vIndex===1:face==='P'?vIndex===3:vIndex!==3&&vIndex!==1);
 g.visible=visible;el.hidden=!visible;if(visible){let at=mid.clone().project(camera);el.style.left=(at.x+1)*W/2+'px';el.style.top=(1-at.y)*H/2+'px'}
 }
}
const approach=(a,b,d)=>a<b?Math.min(b,a+d):Math.max(b,a-d);
function redraw(){if(!raf)raf=requestAnimationFrame(draw)}
function draw(now){
 raf=0;if(!W||!H||!ready)return;const dt=clamp((now-last)*.001,0,.09);last=now;let moving=false;
 function move(a,b,speed){let v=approach(a,b,dt*speed);if(v!==a||v!==b)moving=true;return v}
 ex=move(ex,exploded?1:0,2.55);
 for(let o of explodeParts)o.node.position.copy(o.base).addScaledVector(o.delta,ex);
 let others=boxes.some(t=>t!==pull&&t.amt>0);
 for(let m of list){
 let hold=m.drawers.some(t=>t.amt>0),desired=hold||m===opened&&!list.some(a=>a!==m&&a.amt>0);
 m.amt=move(m.amt,desired?1:0,2.15);
 for(let o of m.doors)o.rotation.y=-o.userData.door.dir*PI/2*m.amt*(2-m.amt)
 }
 for(let t of boxes){
 let ready=!showDoors||!t.m.doors.length||t.m.amt===1;
 t.amt=move(t.amt,t===pull&&ready&&!others?1:0,2.6);t.g.position.z=t.amt*(preset===1&&t===mods.G3.drawers[3]?447:500)+ex*(160+65*t.index)
 }
 common.apart.value=ex*.88;bronze.uniforms.lightsOn.value=+lit;
 for(const m of painted)m.uniforms.openAmount.value=Math.sqrt(m.userData.move.amt)*m.userData.strength;
 frameView();if(renderer)renderer.render(scene,camera);else {cpu.motion=moving;drawCPU()}
 drawLight();if(moving)redraw()
}
function resize(){W=stage.clientWidth;H=stage.clientHeight;if(!W||!H)return;if(renderer)renderer.setSize(W,H,false);redraw()}
const fingers=new Map(),ray=new T.Raycaster();let tap=false,origin;
function hit(e){
 const r=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/W*2-1,1-(e.clientY-r.top)/H*2),camera);
 for(let {object:o} of ray.intersectObject(furniture,true)){
 let chain=[];for(let a=o;a;a=a.parent)chain.push(a);if(chain.some(a=>!a.visible))continue;
 for(let a of chain){
 let {drawer,door,mod}=a.userData;
 if(door)return toggleDoor(door.m);
 if(drawer)return toggleBox(drawer);
 if(mod)return select(mod)
 }
 }
}
const distance=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)||1};
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);origin={x:e.clientX,y:e.clientY};fingers.set(e.pointerId,origin);tap=fingers.size===1};
canvas.onpointermove=e=>{
 let old=fingers.get(e.pointerId);if(!old)return;
 let dx=e.clientX-old.x,dy=e.clientY-old.y;
 if(tap&&Math.hypot(e.clientX-origin.x,e.clientY-origin.y)<5)return;tap=false;
 let before=fingers.size===2?distance():0;fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(before){panX+=dx/2;panY+=dy/2;magnify(distance()/before)}
 else if(e.shiftKey||e.buttons===2){panX+=dx;panY+=dy;redraw()}
 else{angle-=dx*.007;elev=clamp(elev+dy*.006,.001,PI/2-.001);setView(-1)}
};
canvas.onpointerup=e=>{if(tap)hit(e);tap=false;fingers.delete(e.pointerId);redraw()};
canvas.onpointercancel=e=>{fingers.delete(e.pointerId);tap=false;redraw()};
canvas.oncontextmenu=e=>e.preventDefault();
canvas.addEventListener('wheel',e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.001))},{passive:false});
canvas.onkeydown=e=>{if(e.key==='+'||e.key==='=')return magnify(1.18);if(e.key==='-')return magnify(.85);
 if(e.key.startsWith('Arrow')){e.preventDefault();angle+=({ArrowLeft:.12,ArrowRight:-.12}[e.key]||0);elev=clamp(elev+({ArrowDown:-.1,ArrowUp:.1}[e.key]||0),.001,1.569);setView(-1)}};
// Un halo suit la projection réelle des diffuseurs. Les parois fermées
// et les vues de fabrication n'ont pas cette passe de lumière.
const bloom=$('halo'),lightCtx=bloom.getContext('2d');
function drawLight(){
 const yes=lit&&roomGroup.visible&&camera.position.y<2500;
 bloom.hidden=!yes;
 if(!yes)return;
 if(bloom.width!==W||bloom.height!==H){bloom.width=W;bloom.height=H}
 lightCtx.clearRect(0,0,W,H);
 lightCtx.lineCap='round';
 const a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3(),s=new T.Vector3(),p=new T.Vector3();
 for(const strip of leds){
  const led=strip.children[0];
  n.setFromMatrixColumn(led.matrixWorld,2).normalize();
  p.setFromMatrixPosition(led.matrixWorld);s.copy(camera.position).sub(p);
  const dist=s.length(),direct=n.dot(s)/dist;
  if(direct<.185||p.y+135<camera.position.y)continue;
  a.set(-.49,0,.45).applyMatrix4(led.matrixWorld).project(camera);
  b.set(.49,0,.45).applyMatrix4(led.matrixWorld).project(camera);
  if(Math.max(a.z,b.z)>1||Math.min(a.z,b.z)<-1)continue;
  const size=clamp(H*camera.projectionMatrix.elements[5]/(2*dist)*20,1.4,28);
  lightCtx.beginPath();lightCtx.moveTo((a.x+1)*W/2,(1-a.y)*H/2);lightCtx.lineTo((b.x+1)*W/2,(1-b.y)*H/2);
  lightCtx.lineWidth=1.5*size;lightCtx.strokeStyle='rgba(255,138,48,.085)';lightCtx.stroke();
  lightCtx.lineWidth=.42*size;lightCtx.strokeStyle='rgba(255,210,135,.45)';lightCtx.stroke()
 }
}

new ResizeObserver(resize).observe(stage);resize();finish(0);sync();

// Chemin logiciel hors WebGL. Même géométrie, lumière Cycles et perspective.
// Interpolation de u/w,v/w et 1/w pour que le bois ne glisse pas en tournant.
function drawCPU(){
 scene.updateMatrixWorld(true);
 const fast=fingers.size||cpu.motion||cpu.zooming;
 const scale=Math.min(fast?.88:2.4,Math.sqrt((fast?310000:3100000)/(W*H)));
 const w=Math.max(1,Math.round(W*scale)),h=Math.max(1,Math.round(H*scale));
 if(!cpu.ctx||w!==cpu.w||h!==cpu.h){
  canvas.width=w;canvas.height=h;cpu.ctx=canvas.getContext('2d');cpu.w=w;cpu.h=h;
  cpu.image=cpu.ctx.createImageData(w,h);cpu.depth=new Float32Array(w*h)
 }
 const {ctx,image,depth}=cpu,buf=image.data;
 depth.fill(-1e8);buf.fill(0);
 const vp=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 const transform=new T.Matrix4(),a=new T.Vector3(),persp=!!camera.isPerspectiveCamera;
 const screen=(v,M)=>{v.applyMatrix4(M);v.x=(1+v.x)*w*.5;v.y=(1-v.y)*h*.5;return v};
 const {atlas,grain}=current,tex=atlas.pixels,tw=atlas.w,th=atlas.h,bark=grain.pixels,gw=grain.w,gh=grain.h;
 const transparent=[],clipNear=12,lay=new Float64Array(4*8),raw=new Float64Array(4*8);
 const viewX=camera.position.x,viewY=camera.position.y,viewZ=camera.position.z;
 const unitX=new T.Vector3(),unitY=new T.Vector3(),unitZ=new T.Vector3();
 const point=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3();
 let isMap,wooden,cloth,film,openAmount,r0,g0,b0,faceReflect,faceScreen,shineX,shineZ,matWorld,cameraPlane,metal;
 const reflectScale=tone===1?1/54:1/119;
 const adapt=common.adapt.value;
 function triangle(t,i,j,k){
  const x=t[i],y=t[i+1],x1=t[j],y1=t[j+1],x2=t[k],y2=t[k+1],
    bx=x1-x,by=y1-y,cx=x2-x,cy=y2-y,d=bx*cy-by*cx;
  if(d===0||(!film&&d>0&&!faceScreen))return;
  let L=Math.max(0,Math.ceil(Math.min(x,x1,x2)-.5)),R=Math.min(w-1,Math.floor(Math.max(x,x1,x2)-.5)),
      U=Math.max(0,Math.ceil(Math.min(y,y1,y2)-.5)),D=Math.min(h-1,Math.floor(Math.max(y,y1,y2)-.5));
  if(L>R||D<U)return;
  let du=cy/d,dv=-by/d,eu=-cx/d,ev=bx/d,
   s=(L+.5-x)*du+(U+.5-y)*eu,q=(L+.5-x)*dv+(U+.5-y)*ev;
  const z=t[i+3],zu=t[j+3]-z,zv=t[k+3]-z,iv=t[i+2],iu=t[j+2]-iv,iw=t[k+2]-iv;
  const a1=t[i+4],a2=t[j+4]-a1,a3=t[k+4]-a1,b1=t[i+5],b2=t[j+5]-b1,b3=t[k+5]-b1;
  const c1=t[i+6],c2=t[j+6]-c1,c3=t[k+6]-c1,d1=t[i+7],d2=t[j+7]-d1,d3=t[k+7]-d1;
  for(let py=U;py<=D;py++,s+=eu,q+=ev){
   let u=s,v=q,ptr=py*w+L;
   for(let px=L;px<=R;px++,ptr++,u+=du,v+=dv){
    if(u<-.000002||v<-.000002||u+v>1.000002)continue;
    const Z=z+zu*u+zv*v;
    if(Z<=depth[ptr])continue;
    const off=ptr*4;
    if(film){
     const iz=1/(iv+iu*u+iw*v),f=(a1+a2*u+a3*v)*iz-.5,l=(b1+b2*u+b3*v)*iz-.5;
     const X=matWorld[12]+matWorld[0]*f,Y=matWorld[13]+matWorld[5]*l,P=matWorld[14]+matWorld[2]*f;
     let uX=X-viewX,uZ=P-viewZ,uY=Y-viewY;
     const len=Math.sqrt(uX*uX+uY*uY+uZ*uZ),dot=(uX*shineX+uZ*shineZ)/len;
     let tx=uX/len-2*dot*shineX,tz=uZ/len-2*dot*shineZ;
     const lat=cameraPlane?tz:tx,front=cameraPlane?tx:tz;
     const gap=(cameraPlane?4700-X:5270-P)/Math.max(.01,front);
     const rx=(cameraPlane?P:X)+gap*lat,ry=Y+gap*uY/len;
     const win=rx>490&&rx<2210&&ry>320&&ry<2550?Math.min(1,(rx-490)/80,(2210-rx)/90,(ry-320)/100,(2550-ry)/100)*Math.min(1,.35+Math.abs(((rx-490)/420)%1-.5)*7):0;
     const fres=(1-Math.abs(dot))**4;
     let value=.32*win+.135*Math.pow(Math.max(0,1-Math.abs(lat+.21)),9)+.16*fres;
     if(lit && lat<-.03){
      const travel=((cameraPlane?P:X)-564)/-lat,at=(cameraPlane?X:P)+front*travel,hy=Y+uY/len*travel;
      if(at>710&&at<(cameraPlane?2580:2990))value+=.46*clamp((23-Math.min(Math.abs(hy-1955),Math.abs(hy-2357)))/19,0,1)
     }
     let alpha=.084+.42*value+.32*fres;
     buf[off]=buf[off]*(1-alpha)+(48+value*688)*alpha;
     buf[off+1]=buf[off+1]*(1-alpha)+(25+value*661)*alpha;
     buf[off+2]=buf[off+2]*(1-alpha)+(11+value*620)*alpha;buf[off+3]=255;continue
    }
    depth[ptr]=Z;
    let r=r0,g=g0,b=b0;
    if(isMap){
     const zinv=1/(iv+iu*u+iw*v);
     const fx=(a1+a2*u+a3*v)*zinv*tw-.5,fy=(b1+b2*u+b3*v)*zinv*th-.5;
     const ix=fx|0,iy=fy|0,at=4*(iy*tw+ix);
     if(fast){
      const p=((fy+.5|0)*tw+(fx+.5|0))*4;
      r=tex[p];g=tex[p+1];b=tex[p+2];
     }else{
      const f=fx-ix,e=fy-iy,tx=at+tw*4,o=(1-f)*(1-e),p=f*(1-e),q=(1-f)*e,s=f*e;
      r=tex[at]*o+tex[at+4]*p+tex[tx]*q+tex[tx+4]*s;
      g=tex[at+1]*o+tex[at+5]*p+tex[tx+1]*q+tex[tx+5]*s;
      b=tex[at+2]*o+tex[at+6]*p+tex[tx+2]*q+tex[tx+6]*s;
     }
     r=r*.974+9;g=g*.974+7;b=b*.974+6;
     if(wooden){
      let Gx=Math.abs((c1+c2*u+c3*v)*zinv)%2,Gy=Math.abs((d1+d2*u+d3*v)*zinv)%2;
      let pix=4*((Math.min(gh-1,(1-Math.abs(Gy-1))*gh)|0)*gw+(Math.min(gw-1,(1-Math.abs(Gx-1))*gw)|0));
      const grainFine=Math.min(.69,Math.max(-.61,bark[pix+1]*reflectScale-.99)),factor=1+grainFine*(tone===1?.11:.17);
      if(openAmount){
       let glow=openAmount*(1+grainFine*.34)*(tone===1&&!adapt?.61:1);r=Math.max(r,glow*170);g=Math.max(g,glow*115);b=Math.max(b,glow*80)
      }
      if(tone===1&&adapt){r*=.62;g*=.585;b*=.594}
      else if(tone===2){g=.23*g+.741*r+13;b=.23*b+.623*r+10;r=r*1.054+18}
      else if(tone===3){const v=.32*r+.52*g+.16*b;r=v*.565;g=v*.535;b=v*.527}
      r*=factor;g*=factor;b*=factor;
      if(tone===1){r=r*.92+14;g=g*.92+11;b=b*.92+9}
     }else if(cloth){r=r*1.035+7;g=g*1.035+5;b=b*1.035+4}
    }
    buf[off]=r;buf[off+1]=g;buf[off+2]=b;buf[off+3]=255;
   }
  }
 }
 function clipTriangle(t,i,j,k){
  let count=0;
  for(let l of [i,j,k]){
   const p=l===i?k:l===j?i:j;
   const a=t[p+2],b=t[l+2];
   if((a>=clipNear)!==(b>=clipNear)){
    let ratio=(clipNear-a)/(b-a);
    for(let x=0;x<8;x++)raw[count*8+x]=t[p+x]+(t[l+x]-t[p+x])*ratio;
    count++
   }
   if(b>=clipNear){for(let x=0;x<8;x++)raw[count*8+x]=t[l+x];count++}
  }
  if(count<3)return;
  for(let i=0;i<count*8;i+=8){
   const inv=1/raw[i+2];lay[i]=(1+raw[i]*inv)*w/2;lay[i+1]=(1-raw[i+1]*inv)*h/2;
   lay[i+2]=inv;lay[i+3]=inv*4096;
   for(let k=4;k<8;k++)lay[i+k]=raw[i+k]*inv;
  }
  triangle(lay,0,8,16);if(count===4)triangle(lay,0,16,24)
 }
 function paint(o,pass){
  const m=o.material;
  if(!pass&&m===bronze){transparent.push(o);return}
  const geo=o.geometry,att=geo.attributes.position,index=geo.index?.array,arr=att.array;
  const key=o.userData.hd;
  isMap=!!key;cloth=m===clothSurface;wooden=m.userData.timber;film=m===bronze;
  faceScreen=key?.startsWith('fabric')||key==='Parquet'||key==='Tapis';
  openAmount=wooden?Math.max(m.uniforms.openAmount.value,common.apart.value):0;
  const uv=geo.attributes.uv?.array,grain=geo.attributes.grain?.array;
  transform.multiplyMatrices(vp,o.matrixWorld);
  const M=transform.elements;matWorld=o.matrixWorld.elements;
  if(film){
   unitZ.setFromMatrixColumn(o.matrixWorld,2).normalize();
   shineX=unitZ.x;shineZ=unitZ.z;cameraPlane=Math.abs(shineX)>.5
  }
  const t=geo.cpuVerts||(geo.cpuVerts=new Float64Array(att.count*8));
  let nearCross=false,minX=w+2,maxX=-1,minY=h+2,maxY=-1,any=false;
  for(let a=0,i=0,v=0;a<arr.length;a+=3,i+=8,v+=2){
   const x=arr[a],y=arr[a+1],z=arr[a+2];
   const cx=M[0]*x+M[4]*y+M[8]*z+M[12],cy=M[1]*x+M[5]*y+M[9]*z+M[13],
    cw=persp?M[3]*x+M[7]*y+M[11]*z+M[15]:1,inv=1/cw;
   if(persp&&cw<clipNear)nearCross=true;else any=true;
   let X=t[i]=(1+cx*inv)*w/2,Y=t[i+1]=(1-cy*inv)*h/2;
   minX=Math.min(minX,X);minY=Math.min(minY,Y);maxX=Math.max(maxX,X);maxY=Math.max(maxY,Y);
   t[i+2]=inv;t[i+3]=persp?4096*inv:-(M[2]*x+M[6]*y+M[10]*z+M[14]);
   if(uv){t[i+4]=uv[v]*inv;t[i+5]=uv[v+1]*inv}
   if(wooden){t[i+6]=grain[v]*inv;t[i+7]=grain[v+1]*inv}
  }
  if(!any||(!nearCross&&(minX>=w||minY>=h||maxX<0||maxY<0)))return;
  if(nearCross){
   for(let i=0;i<t.length;i+=8){
    let d=1/t[i+2];t[i]=(2*t[i]/w-1)*d;t[i+1]=(1-2*t[i+1]/h)*d;t[i+2]=d;
    for(let j=4;j<8;j++)t[i+j]*=d
   }
  }
  if(!isMap&&!film){
   let col=m.color.clone().convertLinearToSRGB();unitX.set(col.r*255,col.g*255,col.b*255);
   metal=m===frame||m===steel||m===gold
  }
  const n=index?index.length:att.count;
  for(let a=0;a<n;a+=3){
   let i=index?index[a]:a,j=index?index[a+1]:a+1,k=index?index[a+2]:a+2;
   if(!isMap&&!film){
    let shade=1;
    if(m!==glow&&m!==brass){
     point.fromArray(arr,i*3).applyMatrix4(o.matrixWorld);
     B.fromArray(arr,j*3).applyMatrix4(o.matrixWorld).sub(point);
     C.fromArray(arr,k*3).applyMatrix4(o.matrixWorld).sub(point);
     B.cross(C).normalize();
     shade=.61+.56*B.y+.25*B.x+.16*B.z;
     if(metal)shade+=.19*Math.max(0,B.x-B.z)+.09*Math.cos(point.y*.006)
    }
    r0=unitX.x*shade;g0=unitX.y*shade;b0=unitX.z*shade
   }
   if(nearCross)clipTriangle(t,i*8,j*8,k*8);else triangle(t,i*8,j*8,k*8)
  }
 }
 furniture.traverseVisible(o=>{if(o.isMesh)paint(o,false)});
 if(roomGroup.visible)roomGroup.traverseVisible(o=>{if(o.isMesh)paint(o,false)});
 transparent.sort((a,b)=>b.getWorldPosition(point).distanceToSquared(camera.position)-a.getWorldPosition(point).distanceToSquared(camera.position));
 for(let o of transparent)paint(o,true);
 ctx.putImageData(image,0,0);
 if(measured){
  ctx.beginPath();ctx.strokeStyle='#286458';ctx.lineWidth=scale;
  for(let d of dims)if(d.g.visible){
   let pos=d.g.children[0].geometry.attributes.position;
   for(let i=0;i<pos.count;i++){screen(a.fromBufferAttribute(pos,i),vp);if(i%2===0)ctx.moveTo(a.x,a.y);else ctx.lineTo(a.x,a.y)}
  }
  ctx.stroke()
 }
}

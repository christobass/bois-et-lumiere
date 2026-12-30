// Géométrie en centimètres, origine au sol, face vers +Z.
function furniture(id,q=0){
 const faces=[],PI=Math.PI,{sin,cos}=Math,O=0,N=1,K=2,D=3,C=4,B=5,L=6,G=7,M=8,R=9,T=10,S=11,E=12;
 let seed=0;
 function form(x,y,z,w,h,d,m,r=0,rx=0,ry=0,rz=0,taper=1){
  const circ=r<0,steps=circ?48:r?7:1,loop=[];
  r=Math.min(r,w/2,d/2);
  if(circ){for(let i=0;i<steps;i++){let a=2*PI*i/steps;loop.push([w/2*cos(a),d/2*sin(a)])}}
  else for(let k=0;k<4;k++)for(let i=0;i<steps;i++){
   const a=PI/2*(k+i/Math.max(1,steps-1));
   loop.push([(k===0||k===3?1:-1)*(w/2-r)+r*cos(a),(k<2?1:-1)*(d/2-r)+r*sin(a)])
  }
  const offset=(++seed*.37542)%1,off2=(seed*.1737)%1;
  function point(u,v,a,s,t){
   let b=v*cos(rx)-a*sin(rx),c=v*sin(rx)+a*cos(rx),e=u*cos(ry)+c*sin(ry),f=c*cos(ry)-u*sin(ry);
   return [x+e*cos(rz)-b*sin(rz),y+b*cos(rz)+e*sin(rz),z+f,offset+s/75,off2+t/138]
  }
  const edge=(i,up,side,dist,vertical=false)=>{
   const [u,v]=loop[i],a=up?1:taper,Y=(up?.5:-.5)*h;
   const st=side?(vertical?[dist,Y]:[Y,dist]):w>=d?[v,u]:[u,v];
   return point(u*a,Y,v*a,...st)
  };
  let dist=0;
  for(let i=0;i<loop.length;i++){
   let j=(i+1)%loop.length;
   const len=Math.hypot(loop[j][0]-loop[i][0],loop[j][1]-loop[i][1]);
   if(len>.0001){
    const vert=h>Math.max(w,d)*.8||circ&&h>8||h>len&&steps===1;
    let a=edge(i,0,1,dist,vert),b=edge(i,1,1,dist,vert),c=edge(j,1,1,dist+len,vert),e=edge(j,0,1,dist+len,vert);
    faces.push([a,b,c,m],[a,c,e,m]);dist+=len;
   }
   if(i>0&&j!==0)faces.push([edge(0,1),edge(j,1),edge(i,1),m],[edge(0,0),edge(i,0),edge(j,0),m])
  }
 }
 const b=form,drum=(x,z,w,d,ht,m,Y=0,s=1)=>b(x,Y+ht/2,z,w,ht,d,m,-1,0,0,0,s);
 const sides=fn=>{fn(-1);fn(1)};
 function plinth(w,d,h,m=N){b(0,h/2,0,w,h,d,m,1)}
 function feet(w,d,h,m){sides(i=>sides(j=>drum(i*w/2,j*d/2,6,6,h,m,0,.66)))}
 function frame(x,Y,w,h,d,m,t=2){
  for(let i of [0,1])b(x,Y+t/2+(h-t)*i,0,w,t,d,m,.55);
  sides(i=>b(x+i*(w-t)/2,Y+h/2,0,t,h-2*t,d,m,.37));
  b(x,Y+h/2,-d/2+.64,w-2*t,h-2*t,1.2,m);
 }
 function drawer(x,y,w,h,d,m,knob=false,travel=0){
  const z=d/2+travel;
  b(x,y,z-1,w-.45,h-.45,2,m,.32);
  if(knob!==false)b(x,y,z+1,Math.min(w*.32,29),1.7,2.7,knob,.75);
  b(x,y-h*.4,z-d*.43,w-3,1.2,d*.81,m);
  sides(i=>b(x+i*(w/2-2.1),y,z-d*.43,1.2,h*.78,d*.81,m));
  b(x,y,z-d*.83,w-3,h*.78,1.2,m)
 }
 function reed(x,z,r,h,m,y,n){
  drum(x,z,2*r-1.5,2*r-1.5,h,m,y);
  for(let j=0;j<n;j++){
   let a=2*PI*j/n;
   b(x+(r-.8)*sin(a),y+h/2,z+(r-.8)*cos(a),2*PI*r/n-.16,h,1.6,m,.56,0,a)
  }
 }
 // Série MDF mélaminé. Panneaux rectangulaires, angles droits.
 const graphite=13,sand=14,green=15,olive=16,ivory=17;
 function base(w,d,h,m){b(0,h/2,0,w,h,d,m)}
 function caisson(x,y,w,h,d,m,t=1.8,back=m){
  b(x,y+t/2,0,w,t,d,m);b(x,y+h-t/2,0,w,t,d,m);
  sides(i=>b(x+i*(w-t)/2,y+h/2,0,t,h-2*t,d,m));
  if(back!==null)b(x,y+h/2,-d/2+.4,w-2*t,h-2*t,.8,back)
 }
 function slide(x,y,w,h,d,m,m2,amount=0,pull=false){
  let z=d/2+amount,k=d*.79;
  b(x,y,z-.9,w-.42,h-.42,1.8,m);
  if(pull)b(x,y,z+1,Math.min(w*.27,24),1.6,2,m2);
  b(x,y-h*.375,z-1.8-k/2,w-3.2,1.2,k,m2);
  sides(i=>b(x+(w/2-2.2)*i,y,z-1.8-k/2,1.2,h*.75-1.2,k,m2));
  b(x,y,z-1.2-k,w-5.6,h*.75-1.2,1.2,m2)
 }
 function leaf(hinge,dir,y,w,h,d,m,amt=0,handle=0){
  const a=-dir*amt*1.48;
  const slab=(dx,dz,width,height,depth,color)=>b(hinge+dx*cos(a)+dz*sin(a),y,d/2-.9+dz*cos(a)-dx*sin(a),width,height,depth,color,0,0,a);
  slab(dir*w/2,0,w-.38,h-.4,1.8,m);
  if(handle)slab(dir*(w-3.2),2,1.35,handle,2.4,D)
 }
 function pair(w,y,h,d,m,amt,handle=0){
  sides(i=>leaf(i*w/2,-i,y,w/2,h,d,m,amt,handle))
 }
 switch(id){
 case 11:
  sides(i=>{b(i*58,32,0,3.6,64,36,N);slide(i*37.05,73,72.3,14.4,36,N,N,i<0?q*22:0)});
  b(0,12,0,112.4,3.6,32,graphite);caisson(0,64,150,18,36,N);b(0,73,-1,1.8,14.4,32,N);break;
 case 12:
  base(140,42,7,graphite);caisson(0,7,150,78,50,graphite);
  b(0,46,-.6,1.8,74.4,47,graphite);
  sides(i=>{for(let j=0;j<3;j++)slide(i*37.05,21.2+j*24.8,72.3,24.8,50,O,O,i<0&&j===2?q*32:0)});break;
 case 13:
  base(46,34,5,graphite);caisson(0,5,52,50,40,O);
  b(0,27.5,0,48.4,1.8,38,O);slide(0,16.7,48.4,19.8,40,sand,O,q*25);
  b(0,52.8,-11,45,.75,2,E);break;
 case 14:
  base(209,35,6,D);caisson(0,6,220,26,42,graphite);
  for(let j=-1;j<=1;j++)slide(j*72.13,19,72.13,22.4,42,graphite,O,j===0?q*28:0);
  sides(i=>b(i*36,19,-1,1.8,22.4,37,D));caisson(-37,32,146,18,42,O,2.4,O);b(-37,47.2,-14,140,.7,1.8,E);break;
 case 15:
  base(133,54,6,N);caisson(0,6,140,209,60,N);
  for(let j=0;j<2;j++)slide(0,20.8+26*j,136.4,26,60,sand,N);
  for(const y of [60.7,179])b(0,y,-1,136.4,1.8,56,N);
  b(0,169,0,2.3,136.4,2.3,B,0,0,0,PI/2);pair(136.4,137.4,151.6,60,N,q,63);break;
 case 16:
  base(173,78,8,O);caisson(0,8,182,80.4,87,O);
  b(0,90.2,0,185,3.6,90,O);b(31,48.2,0,1.8,76.8,87,O);
  for(let j=0;j<3;j++)slide(-29.55,22.6+25.6*j,119.3,25.6,87,sand,O,j===2?q*53:0);
  b(60.55,48,0,57.3,1.8,85,O);break;
 case 17:
  base(149,36,7,N);caisson(0,7,160,58,44,N);
  sides(i=>{
   b(i*25,36,0,1.8,54.4,44,N);
   b(i*52,36,-1.2,52.3,1.8,40,N);
   leaf(i*78.2,-i,36,52.3,54.4,44,green,q)
  });break;
 case 18:
  base(97,30,6,D);caisson(0,6,105,109,36,O);
  b(0,31,0,101.4,1.8,35,O);
  b(0,29.7,-11,100,.7,1,E);
  for(let y of [51,72,93])b(0,y,-1,101.4,1.8,32,O);
  pair(101.4,72.55,81.3,36,ivory,q);break;
 case 19:
  base(115,61,4,D);caisson(0,4,125,34,70,N,3.6,null);
  slide(0,15.3,117.8,15.4,70,graphite,N,q*46);b(0,23.9,0,117.8,1.8,70,N);break;
 case 20:
  base(82,29,6,D);caisson(0,6,90,179,36,O);
  for(let y of [52,84,118,151])b(0,y,0,86.4,1.8,34,O);
  b(-9,101,0,1.8,32.2,34,O);
  b(-26.55,101,-16,33.3,32.2,1.8,olive);b(14,134.5,0,1.8,31.2,34,O);b(-20,68,0,1.8,30.2,34,O);
  pair(86.4,29.45,43.3,36,olive,q);break;
 case 1:
  b(0,112.5,-20,320,225,5,S);b(-10,127,-13,175,100,5,D,1);b(-10,127,-10,171,96,1,M);
  for(let i=0;i<13;i++)b(-158+3.3*i,134,-15,2.45,182,8,O);
  frame(0,14,320,32,45,N);for(let j=0;j<4;j++)drawer(-120+j*80,30,79,28,45,N);
  frame(123,46,74,179,41,N);for(let i=1;i<4;i++)b(123,46+i*44.75,0,70,2,39,N);
  for(let i=1;i<=4;i++)b(123,43+i*44.75,17,69,1,2,E);
  sides(i=>b(123+i*36,135,21,2,179,2,D));b(-9,50,8,93,6,10,D,1);break;
 case 2:
  drum(-16,0,49,43,31,S);b(-16,34.5,0,110,7,70,S,-1);reed(38,14,26,24,N,0,53);drum(38,14,60,60,4,N,24);break;
 case 3:
  plinth(190,40,6,D);frame(0,6,193,69,43,N);b(0,76.5,0,200,3,46,S,10);
  sides(i=>{b(i*32,40,0,2,68,44,N);for(let j=0;j<23;j++)b(i*(33+j*2.8),40.4,22,2.45,68.8,2,N,.46);b(i*31,40,23,1.2,68,1.5,G)});
  b(0,42,0,64,2,42,N);for(let y of [40,73])b(0,y,15,61,.9,2,E);break;
 case 4:
  sides(i=>drum(53*i,0,43,57,71,O));b(0,73.5,0,210,5,100,O,47);break;
 case 5:
  plinth(120,54,6,N);frame(0,6,125,202,58,N,3);
  sides(i=>b(i*30,48,28,59.3,80,2,N));b(0,90,0,119,4,58,S);b(0,117,-25,119,51,2,S);
  for(let y of [144,175,204]){b(0,y,0,119,2,54,N);b(0,y-1.5,22,118,1,3,E)}
  for(let x of [-58,0,58])b(x,175,28,2,64,2,D);
  sides(i=>b(i*29,175,26,56,62,1,M));break;
 case 6:
  b(0,60,-105,340,120,8,N);
  for(let i=0;i<85;i++)b(-168+4*i,60,-100,2.6,120,2,N);
  b(0,69,-95,189,97,11,C,5);b(0,11,5,164,22,179,N);
  b(0,25,5,194,15,208,N,3);b(0,43,6,180,24,200,C,9);
  sides(i=>{b(43*i,63,-60,78,16,42,C,15,.2);b(137*i,52,-77,58,18,44,N);b(i*137,52,-54,54,14,2,N)});break;
 case 7:
  b(0,73,0,130,6,48,O,9);b(-19,69,0,84,6,43,O);
  for(let j=0;j<3;j++)b(44,11.7+j*23.5,0,42,23,48,R,9);
  b(-33,125,-23,43,2.5,78,G,-1,PI/2);b(-33,125,-21,41,2,76,M,-1,PI/2);break;
 case 8:
  b(0,73.5,0,165,5,75,N,5);b(7,76.15,1,104,.3,51,L,3);
  b(-56,35.5,0,50,71,71,N,4);for(let i=0;i<3;i++){b(-56,12+i*23.4,36,47,22.8,2,N,1);b(-56,20+i*23.4,38,13,1.3,2,G)}
  sides(i=>b(79,35.5,33*i,3,71,3,B));b(79,1.5,0,3,3,67,B);break;
 case 9:
  plinth(205,34,7,O);frame(0,7,220,45,40,O);for(let i=0;i<4;i++)b(-82.5+55*i,29.5,19,54.5,41,2,O);
  for(let i=0;i<4;i++){
   const y=52+39.5*i;
   for(let x of [-103,i%2?12:-26,102])b(x,y+18,0,6,36,36,O);
   b(0,y+37.75,0,220,3.5,40,O)
  }frame(-71,52,52,36,37,T);frame(59,131,56,36,37,T);break;
 case 10:
  plinth(147,39,5,D);frame(0,5,155,32,45,O);b(36,21,0,2,28,45,O);
  for(let i=0;i<2;i++){let x=-48+i*55.3;b(x,21,21.5,54.5,27,2,O);b(x,21,22.6,48,21,.5,K);
   for(let j=0;j<24;j++)b(x-23+j*2,21,22.95,.7,21,.5,O);
   for(let j=0;j<11;j++)b(x,11+j*2,22.95,48,.67,.55,O)}
  b(-20,41.5,0,114,9,44,C,6);break
 }
 return faces
}

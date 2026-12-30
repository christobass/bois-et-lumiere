'use strict';
const $=id=>document.getElementById(id),icons={
 doc:'M5 2h9l5 5v15H5V2Zm9 0v6h5M9 13l3 3 3-3m-3-3v6M8 19h8', cube:'M12 2 2.7 7v10l9.3 5 9.3-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
 heart:'M12 21C10 19 2 14 2 8.4a5.4 5.4 0 0 1 10-2.7 5.4 5.4 0 0 1 10 2.7C22 14 14 19 12 21Z',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',down:'M6 9l6 6 6-6',close:'M5 5l14 14M5 19 19 5',plus:'M4 12H20M12 4V20',minus:'M4 12H20',fit:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5',turn:'M5 9C-1 12 2 18 12 18s13-6 7-9M8 14l4 4-4 4M9 10l6-4-6-4Z',save:'M4 5v16h16V5l-2-2H4ZM8 3v6h8V3M8 21v-8h8v8'
};
const icon=k=>'<i class="'+k+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg></i>';
document.querySelectorAll('[data-i]').forEach(e=>e.outerHTML=icon(e.dataset.i));
const list=collection.map(([name,type,room,dim,diff,desc,mat,note,variant],i)=>({name,type,room:room==='Séjour'?'Salon':room,dim,diff,desc,mat,note,variant,id:i+1,img:'photos/'+String(i+1).padStart(2,'0')+'.webp'}));
const ordered=list.slice(10).concat(list.slice(0,10)),pressed=(e,v)=>e.setAttribute('aria-pressed',String(v));
let liked=new Set();try{liked=new Set(JSON.parse(localStorage.getItem('bois-favoris')||'[]'))}catch{}
let onlyFav=false,onlyNew=false,cur,results=[],feature=0,three=false;
const featured=[11,15,19,12,17];
function slide(d){
 feature=(feature+d+featured.length)%featured.length;
 const o=list[featured[feature]-1];$('title').textContent=o.name;$('sub').textContent=o.type;
 $('feature').src=o.img;$('feature').alt=o.type+' · '+o.name;
 $('markers').innerHTML=featured.map((n,i)=>'<span class="'+(i===feature?'live':'')+'"></span>').join('')
}
$('back').onclick=()=>slide(-1);$('next').onclick=()=>slide(1);
$('launch').onclick=()=>view(featured[feature],true);$('showcase').onclick=()=>view(featured[feature],false);
for(const name of new Set(ordered.map(m=>m.room)))$('rooms').add(new Option(name,name));
function pin(e,p){
 pressed(e,liked.has(p.id));e.setAttribute('aria-label',(liked.has(p.id)?'Retirer des favoris · ':'Ajouter aux favoris · ')+p.name)
}
function like(p){
 if(liked.has(p.id))liked.delete(p.id);else liked.add(p.id);
 try{localStorage.setItem('bois-favoris',JSON.stringify([...liked]))}catch{}
 render();if(cur)pin($('pin'),cur)
}
function render(){
 pressed($('favorites'),onlyFav);pressed($('new'),onlyNew);$('total').textContent=liked.size;
 results=ordered.filter(p=>(!onlyFav||liked.has(p.id))&&(!onlyNew||p.id>10)&&(!$('rooms').value||p.room===$('rooms').value));
 $('nb').textContent=results.length;
 $('catalogue').querySelector('h2').firstChild.textContent=(onlyFav?'Mes favoris':onlyNew?'MDF mélaminé':'La collection')+' ';
 $('empty').hidden=!!results.length;$('empty').querySelector('p').textContent=onlyFav&&!liked.size?'Marquez un modèle avec le cœur pour le retrouver ici.':'Essayez une autre pièce ou retirez un filtre.';
 $('grid').replaceChildren(...results.map(p=>{
  let el=document.createElement('div');el.className='item';
  el.innerHTML='<button class="tile"><span class="picture"><img loading="lazy" src="'+p.img+'" alt="'+p.type+'"><span class="cubeTag">'+icon('cube')+'3D</span></span><span class="line">'+p.name+'<em>'+p.dim+' cm</em></span><span class="caption">'+p.type+(p.id>10?' · MDF mélaminé':'')+'</span></button><button class="like">'+icon('heart')+'</button>';
  el.firstChild.onclick=()=>view(p.id,false);el.lastChild.onclick=()=>like(p);pin(el.lastChild,p);
  return el
 }))
}
$('new').onclick=()=>{onlyNew=!onlyNew;render();if(location.hash==='#mdf'&&!onlyNew)history.replaceState(null,'','#catalogue')};
$('rooms').onchange=render;
$('favorites').onclick=()=>{onlyFav=!onlyFav;onlyNew=false;$('rooms').value='';render();$('catalogue').scrollIntoView()};
$('all').onclick=()=>{onlyFav=onlyNew=false;$('rooms').value='';render()};
const product=$('product'),photo=$('photo'),pic=$('pic');
let zoom=1,tx=0,ty=0,photoFingers=new Map(),sequence=[];
function zoomPic(n){
 zoom=Math.min(5,Math.max(1,n));let dx=photo.clientWidth*(zoom-1)/2,dy=photo.clientHeight*(zoom-1)/2;
 tx=Math.max(-dx,Math.min(dx,tx));ty=Math.max(-dy,Math.min(dy,ty));
 pic.style.transform='translate('+tx+'px,'+ty+'px) scale('+zoom+')';photo.style.cursor=zoom===1?'zoom-in':'grab'
}
let tap;
function gap(){let [a,b]=photoFingers.values();return Math.hypot(a.x-b.x,a.y-b.y)||1}
photo.onpointerdown=e=>{photo.setPointerCapture(e.pointerId);photoFingers.set(e.pointerId,e);tap=photoFingers.size===1?e:null};
photo.onpointermove=e=>{
 const p=photoFingers.get(e.pointerId);if(!p)return;
 if(tap&&Math.hypot(e.x-tap.x,e.y-tap.y)<5)return;tap=null;
 let g=photoFingers.size===2?gap():0;tx+=(e.x-p.x)/(g?2:1);ty+=(e.y-p.y)/(g?2:1);
 photoFingers.set(e.pointerId,e);zoomPic(g?zoom*gap()/g:zoom)
};
photo.onpointerup=e=>{if(tap){const r=photo.getBoundingClientRect();tx=r.left+r.width/2-e.x;ty=r.top+r.height/2-e.y;zoomPic(zoom===1?2.1:1)}tap=null;photoFingers.delete(e.pointerId)};
photo.onpointercancel=e=>{photoFingers.clear();tap=null};
photo.onwheel=e=>{e.preventDefault();zoomPic(zoom*Math.exp(-.0015*e.deltaY))};
function mode(is3d){
 three=is3d;pressed($('modePic'),!three);pressed($('mode3d'),three);
 $('model3d').hidden=!three;photo.hidden=three;$('turn').hidden=!three;$('wood').hidden=!three;
 Studio.show(three);if(!three)zoomPic(1)
}
function view(id,is3d,keep=false){
 cur=list[id-1];
 if(!keep)sequence=results.includes(cur)?[...results]:ordered;
 $('model').textContent=cur.name+' · '+cur.room;
 $('room').textContent=cur.id>10?'MDF mélaminé':'Collection originale';
 for(let k of ['type','name','mat','note','variant'])$(k).textContent=cur[k];
 $('text').textContent=cur.desc;$('difficulty').textContent='En atelier · '+cur.diff.toLowerCase();
 $('dims').innerHTML=cur.dim.split(' × ').map((d,i)=>'<span>'+['Largeur','Profondeur','Hauteur'][i]+'<b>'+d+' cm</b></span>').join('');
 $('save').href=pic.src=cur.img;$('save').download=cur.name+'.webp';pic.alt=cur.name+' · '+cur.type;
 photo.style.setProperty('--img','url("'+cur.img+'")');pin($('pin'),cur);
 document.querySelectorAll('details').forEach(e=>e.open=false);
 document.querySelector('.swap').hidden=sequence.length<2;
 if(!product.open)product.showModal();product.scrollTop=0;product.querySelector('article').scrollTop=0;
 Studio.load(id);zoomPic(1);$('wood').replaceChildren();
 const colors=['Origine','Chêne','Noyer'];
 colors.forEach((s,i)=>{
  const b=document.createElement('button');b.textContent=s;pressed(b,i===0);
  b.onclick=()=>{Studio.color(i);Array.from($('wood').children).slice(0,3).forEach((a,j)=>pressed(a,j===i))};
  $('wood').append(b)
 });
 if(id>10){
  const b=document.createElement('button');let label=[15,17,18,20].includes(id)?'les portes':'le tiroir';
  b.textContent='Ouvrir '+label;b.onclick=()=>{let open=Studio.open();b.textContent=(open?'Fermer ':'Ouvrir ')+label;pressed(b,!!open)};
  $('wood').append(b)
 }
 mode(is3d)
}
function swap(k){let i=(sequence.indexOf(cur)+k+sequence.length)%sequence.length;view(sequence[i].id,three,true)}
$('modePic').onclick=()=>mode(false);$('mode3d').onclick=()=>mode(true);$('close').onclick=()=>product.close();product.onclose=()=>Studio.show(false);
product.onclick=e=>{if(e.target===product)product.close()};
$('prevModel').onclick=()=>swap(-1);$('nextModel').onclick=()=>swap(1);$('pin').onclick=()=>like(cur);
$('bigger').onclick=()=>three?Studio.magnify(1.22):zoomPic(zoom*1.25);
$('smaller').onclick=()=>three?Studio.magnify(1/1.22):zoomPic(zoom/1.25);
$('fit').onclick=()=>three?Studio.reset():zoomPic(1);
$('turn').onclick=()=>pressed($('turn'),Studio.spin());
product.addEventListener('keydown',e=>{if(e.target===$('model3d'))return;if(e.key==='ArrowLeft')swap(-1);if(e.key==='ArrowRight')swap(1)});
function direct(){
 if(location.hash==='#mdf'){
  onlyNew=true;onlyFav=false;$('rooms').value='';render();$('catalogue').scrollIntoView()
 }
}
slide(0);render();direct();window.addEventListener('hashchange',direct);

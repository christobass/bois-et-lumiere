// Images haute définition, distinctes de la scène 3D manipulable.
const photos=[
 ['ambiance.jpg','Vue d’ambiance','Chêne miel et verre bronze','Illustration réalisée à partir du modèle 3D. Les vues suivantes sont calculées directement dans Blender.'],
 ['ensemble.jpg','Ensemble en chêne','Lumière sur le chêne','Le veinage suit les joues verticales et se prolonge dans la longueur des façades. Les cadres noirs soulignent les huit vantaux.'],
 ['sombre.jpg','Ensemble en noyer','Noyer et métal noir','Même agencement en noyer brun. Les contrastes entre bois sombre et éclairage chaud sont plus marqués.'],
 ['detail.jpg','Tiroir ouvert','Penderie G3','Le tiroir supérieur est avancé. Le fil horizontal de la façade contraste avec celui de la joue intérieure.'],
 ['niche.jpg','Niche latérale','Bois et lumière rasante','Vue rapprochée des tasseaux verticaux et des tablettes arrondies. Les rubans LED soulignent le relief du bois.']
];
let photoIndex=0,photoZoom=1,px=0,py=0;
const hero=$('hero'),holder=hero.parentElement;
function scalePhoto(next){
 photoZoom=clamp(next,1,4);
 px=clamp(px,-holder.clientWidth*(photoZoom-1)*.45,holder.clientWidth*(photoZoom-1)*.45);
 py=clamp(py,-holder.clientHeight*(photoZoom-1)*.45,holder.clientHeight*(photoZoom-1)*.45);
 hero.style.transform='translate('+px+'px,'+py+'px) scale('+photoZoom+')';
 hero.style.cursor=photoZoom===1?'zoom-in':'grab';$('ratio').textContent=Math.round(photoZoom*100)+' %';
}
function showPhoto(i){
 photoIndex=i;const [src,label,title,body]=photos[i];
 hero.alt=label+' du dressing';hero.src=src;holder.style.setProperty('--photo','url('+src+')');
 $('photoTitle').textContent=title;$('caption').textContent=body;
 Array.from($('thumbs').children).forEach((b,j)=>setOn(b,i===j));scalePhoto(1)
}
photos.forEach(([src,label],i)=>{const b=button($('thumbs'),'',()=>showPhoto(i));b.innerHTML='<img alt="" src="'+src+'"><span>'+label+'</span>';b.setAttribute('aria-label',label);b.title=label});
function changeMode(three){
 $('gallery').hidden=three;$('maquette').hidden=!three;setOn($('show3d'),three);setOn($('showHD'),!three);
 if(three){resize();redraw()}else scalePhoto(1);
 window.scrollTo(0,0)
}
$('showHD').onclick=()=>changeMode(false);
$('show3d').onclick=()=>changeMode(true);
$('interact').onclick=()=>{
 changeMode(true);$('reset').click();finish(photoIndex===2?1:0);
 if(photoIndex===3)toggleBox(mods.G3.drawers[3]);
 if(photoIndex===4)select(mods.N);focusPhoto(photoIndex)
};
$('pplus').onclick=()=>scalePhoto(photoZoom*1.4);$('pminus').onclick=()=>scalePhoto(photoZoom/1.4);$('pfit').onclick=()=>scalePhoto(1);
hero.ondragstart=e=>e.preventDefault();const touches=new Map();let still;
function gap(){let [p,q]=touches.values();return Math.hypot(p[0]-q[0],p[1]-q[1])||1}
hero.onpointerdown=e=>{hero.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY]);still=touches.size===1};
hero.onpointermove=e=>{
 const t=touches.get(e.pointerId);if(!t)return;let dx=e.clientX-t[0],dy=e.clientY-t[1];
 if(still&&Math.abs(dx)+Math.abs(dy)<6)return;still=false;
 const d=touches.size===2?gap():0;touches.set(e.pointerId,[e.clientX,e.clientY]);px+=dx*(d?.5:1);py+=dy*(d?.5:1);scalePhoto(d?photoZoom*gap()/d:photoZoom)
};
hero.onpointerup=e=>{if(still){let r=holder.getBoundingClientRect();px=r.left+r.width/2-e.clientX;py=r.top+r.height/2-e.clientY;scalePhoto(photoZoom===1?2:1)}touches.delete(e.pointerId);still=false};
hero.onpointercancel=e=>{touches.delete(e.pointerId);still=false};
hero.addEventListener('wheel',e=>{e.preventDefault();scalePhoto(photoZoom*Math.exp(-e.deltaY*.0015))},{passive:false});
document.addEventListener('keydown',e=>{if($('gallery').hidden)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft')showPhoto((photoIndex+(e.key==='ArrowRight'?1:4))%5);if(e.key==='Escape')scalePhoto(1)});
showPhoto(1);changeMode(true);

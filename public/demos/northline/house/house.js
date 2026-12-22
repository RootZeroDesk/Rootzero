
const rooms=[
 {name:'The entry',short:'Entry',note:'A low bench, a clay wall, and a view straight through to the living room. Shoes off, shoulders down.',mat:'Limewash, teak, terrazzo',img:'entry'},
 {name:'The living room',short:'Living',note:'Low seating keeps the view open. The sofa faces the garden, while two chairs turn in for conversation.',mat:'Oak, linen, brushed brass',img:'living'},
 {name:'The dining room',short:'Dining',note:'A solid table sits under a warm pendant. The kitchen stays close, but out of sight until it is needed.',mat:'Ash, stone, ceramic',img:'dining'},
 {name:'The kitchen',short:'Kitchen',note:'Closed storage keeps the counters calm. A small herb shelf catches the morning light by the window.',mat:'Oak, marble, steel',img:'kitchen'},
 {name:'The bedroom',short:'Bedroom',note:'Soft light, quiet corners, and nothing extra. The wardrobe wall hides storage behind a continuous grain.',mat:'Walnut, cotton, plaster',img:'bedroom'},
 {name:'The garden bath',short:'Garden bath',note:'Stone underfoot and planting by the window. The bath faces the trees, not the door.',mat:'Limestone, teak, greenery',img:'garden'}
];
const tour=document.getElementById('tour');
const route=document.getElementById('route');
const len=route.getTotalLength();
const walker=document.getElementById('walker');
const photo=document.getElementById('photo');
const sketch=document.getElementById('sketch');
const title=document.getElementById('title');
const note=document.getElementById('note');
const mat=document.getElementById('mat');
const count=document.getElementById('count');
const roomName=document.getElementById('roomName');
const bar=document.getElementById('bar');
const rects=[...document.querySelectorAll('[data-room]')];
const steps=document.getElementById('steps');
let current=-1;
rooms.forEach((r,i)=>{
  const b=document.createElement('button');
  b.type='button'; b.textContent=i+1; b.title=r.name; b.setAttribute('aria-label',`Go to ${r.name}`);
  b.addEventListener('click',()=>{
    const total=tour.offsetHeight-innerHeight;
    const target=tour.offsetTop + ((i+.18)/rooms.length)*total;
    window.scrollTo({top:target,behavior:'smooth'});
  });
  steps.appendChild(b);
});
const dots=[...steps.children];
function setRoom(i){
 if(i===current) return; current=i; const r=rooms[i];
 title.textContent=r.name; roomName.textContent=r.short; note.textContent=r.note; mat.textContent=r.mat;
 count.textContent=`0${i+1} / 06`;
 photo.src=r.img+'.webp'; photo.alt=r.name; sketch.src=r.img+'-plan.webp';
 rects.forEach((el,idx)=>el.classList.toggle('on',idx===i));
 dots.forEach((el,idx)=>el.classList.toggle('on',idx===i));
}
function onScroll(){
 const r=tour.getBoundingClientRect();
 const total=r.height-innerHeight;
 const p=Math.min(1,Math.max(0,-r.top/total));
 const i=Math.min(5,Math.floor(p*6));
 const local=(p*6)-i;
 const reveal=Math.min(1,Math.max(0,(local-.16)/.42));
 tour.style.setProperty('--photo', reveal.toFixed(3));
 const pt=route.getPointAtLength(p*len);
 walker.setAttribute('transform',`translate(${pt.x} ${pt.y})`);
 bar.style.width=(p*100).toFixed(2)+'%';
 setRoom(i);
}
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',onScroll);
onScroll();


const rooms=[
 {name:'The entry',note:'A low bench, a clay wall, and a view straight through to the living room. Shoes off, shoulders down.',mat:'Limewash, teak, terrazzo',img:'entry'},
 {name:'The living room',note:'Low seating keeps the view open. The sofa faces the garden, while two chairs turn in for conversation.',mat:'Oak, linen, brushed brass',img:'living'},
 {name:'The dining room',note:'A solid table sits under a warm pendant. The kitchen stays close, but out of sight until it is needed.',mat:'Ash, stone, ceramic',img:'dining'},
 {name:'The kitchen',note:'Closed storage keeps the counters calm. A small herb shelf catches the morning light by the window.',mat:'Oak, marble, steel',img:'kitchen'},
 {name:'The bedroom',note:'Soft light, quiet corners, and nothing extra. The wardrobe wall hides storage behind a continuous grain.',mat:'Walnut, cotton, plaster',img:'bedroom'},
 {name:'The garden bath',note:'Stone underfoot and planting by the window. The bath faces the trees, not the door.',mat:'Limestone, teak, greenery',img:'garden'}
];
const tour=document.getElementById('tour'); const dot=document.getElementById('dot');
const route=document.getElementById('route'); const len=route.getTotalLength();
const photo=document.getElementById('photo'); const sketch=document.getElementById('sketch');
const title=document.getElementById('title'); const note=document.getElementById('note'); const mat=document.getElementById('mat'); const count=document.getElementById('count');
const rects=[...document.querySelectorAll('[data-room]')];
let current=-1;
function setRoom(i){
 if(i===current) return; current=i; const r=rooms[i];
 title.textContent=r.name; note.textContent=r.note; mat.textContent=r.mat; count.textContent=`0${i+1} / 06`;
 photo.src=r.img+'.webp'; photo.alt=r.name; sketch.src=r.img+'-plan.webp';
 rects.forEach((el,idx)=>el.classList.toggle('on',idx===i));
}
function onScroll(){
 const r=tour.getBoundingClientRect();
 const total=r.height-innerHeight; const p=Math.min(1,Math.max(0, -r.top/total));
 const i=Math.min(5,Math.floor(p*6));
 const local=(p*6)-i; const reveal=Math.min(1,Math.max(0,(local-.18)/.45));
 tour.style.setProperty('--photo', reveal.toFixed(3));
 const pt=route.getPointAtLength(p*len); dot.setAttribute('cx',pt.x); dot.setAttribute('cy',pt.y);
 setRoom(i);
}
addEventListener('scroll',onScroll,{passive:true}); onScroll();

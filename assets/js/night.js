(() => {
'use strict';
const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function create(tag,cls,parent) {
  const node=document.createElement(tag);
  node.className=cls;
  if(parent) parent.append(node);
  return node;
}
function group(parent,items,change) {
  const buttons=items.map((label,index)=>{
    const button=create('button','',parent);
    button.type='button';
    button.textContent=label;
    button.onclick=()=>{
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      change(index);
    };
    return button;
  });
  buttons[0].click();
}
const entries=all('.publication');
const records=entries.map(el=>({
  el,venue:el.querySelector('.venue').textContent,words:el.innerText.toLowerCase()
}));
const list=$('.publication-list');
const tools=create('div','paper-tools');
const tabs=create('div','paper-tabs',tools);
tabs.setAttribute('role','group');
tabs.setAttribute('aria-label','Filter by venue');
const search=create('input','paper-search',tools);
search.type='search';
search.placeholder='Search title, author, year…';
search.setAttribute('aria-label','Search publications');
const status=create('div','paper-count');
status.setAttribute('role','status');
list.before(tools,status);
const venues=['All','ICLR','NeurIPS','PNAS','Nature Communications','Nature Reviews'].filter((v,i)=>!i||records.some(r=>r.venue.startsWith(v)));
let filter=0;
function updatePapers(){
  const query=search.value.trim().toLowerCase().split(/\s+/);
  let total=0;
  for(const {el,venue,words} of records){
    el.hidden=!!((filter&&!venue.startsWith(venues[filter]))||!query.every(t=>words.includes(t)));
    if(!el.hidden) total++;
  }
  status.textContent=total?total+' / '+entries.length+' papers':'No matches. Try another venue or search term.';
}
group(tabs,venues,i=>{filter=i;updatePapers()});
search.addEventListener('input',updatePapers);
search.addEventListener('keydown',e=>{if(e.key==='Escape'){search.value='';updatePapers()}});
const models=[['Q80',588.75,24],['Q80T',573.19,24],['Q122',407.53,64],['Q122T',365.90,48]];
group($('#ibr .choices'),models.map(d=>d[0]),i=>{
  const [model,rate,batch]=models[i];
  $('#ibr .reading').innerHTML='<b>'+rate.toFixed(2)+'</b> tok/s · '+model+' · C'+batch;
  $('#ibr .meter i').style.width=100*rate/600+'%';
});
$('#ibr .rates').hidden=false;
$('#quantfirefly p[lang=zh]').textContent='单卡运行 80B 和 122B 混合专家模型。切换型号查看端到端吞吐，C 表示并发请求数。';
const progress=create('div','reading-progress',document.body);
const topButton=create('button','to-top',$('#main'));
topButton.type='button';
topButton.textContent='↑';
topButton.setAttribute('aria-label','Back to top');
topButton.onclick=()=>{window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});$('.masthead a').focus({preventScroll:true})};
const nav=$('.masthead__menu');
const mobile=create('nav','mobile-kf',nav);
mobile.setAttribute('aria-label','Mobile navigation');
const menu=document.createElement('details');
const summary=create('summary','',menu);
summary.textContent='Menu ☰';
const links=create('div','',menu);
for(const a of all('#site-nav a')){
  const target=a.hash==='#ibr'||!a.hash?mobile:links;
  if(a.textContent.trim())target.append(a.cloneNode(true));
}
mobile.append(menu);
document.addEventListener('click',e=>{if(!summary.contains(e.target))menu.open=false});
document.addEventListener('keydown',e=>{if(menu.open&&e.key==='Escape'){menu.open=false;summary.focus()}});
const sections=all('.masthead a[href*="#"]').map(a=>[a,document.getElementById(a.hash.slice(1))]).filter(pair=>pair[1]);
function position(){
  const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  progress.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/max))+')';
  topButton.hidden=scrollY<innerHeight;
  let active=null;
  for(const [a,section] of sections)if(section.getBoundingClientRect().top<innerHeight*.3)active=a;
  for(const [a] of sections)if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
}
addEventListener('scroll',position,{passive:true});
new ResizeObserver(position).observe(document.body);
position();
for(const card of all('.research-card')){
  card.addEventListener('pointermove',e=>{
    if(reduced.matches||e.pointerType!=='mouse')return;
    const bounds=card.getBoundingClientRect();
    card.style.setProperty('--x',e.clientX-bounds.left+'px');
    card.style.setProperty('--y',e.clientY-bounds.top+'px');
  });
  card.addEventListener('pointerleave',()=>{card.style.removeProperty('--x');card.style.removeProperty('--y')});
}

// Lorenz trajectories integrated with fourth-order Runge-Kutta.
const canvas=$('#field'),ctx=canvas.getContext('2d');
if(!ctx)return;
const {sin,cos,PI}=Math;
function derivative([x,y,z]){return [10*(y-x),x*(28-z)-y,x*y-8*z/3]}
function offset(q,k,h){return q.map((x,j)=>x+h*k[j])}
function advance(q,h){
  const a=derivative(q),b=derivative(offset(q,a,h/2)),c=derivative(offset(q,b,h/2)),d=derivative(offset(q,c,h));
  return q.map((x,j)=>x+h*(a[j]+2*b[j]+2*c[j]+d[j])/6);
}
let state=[1,1,1];
const flow=[],orbit=[];
for(let i=0;i<5100;i++){
  state=advance(state,.009);
  if(i<600)continue;
  const [x,y,z]=state;
  flow.push([(x+y)*.66,(z-25)*.89,(y-x)*.65]);
  const t=2*PI*i/4500,r=17+6*cos(7*t);
  orbit.push([r*cos(3*t),r*sin(3*t),9*sin(7*t)]);
}
let mode='flow',playing=false,inView=false,raf=0,clock=0,last=0,yaw=0,pitch=0,targetX=0,targetY=0;
const controls=all('[data-scene]');
function render(){
  const data=mode==='flow'?flow:orbit;
  const a=yaw+.18*sin(clock*.32),b=pitch+(mode==='orbit'?.68:.12)+.1*cos(clock*.38);
  const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),scale=mode==='flow'?10.6:10;
  const gradient=ctx.createLinearGradient(100,0,640,0);
  gradient.addColorStop(0,'#77b6e0');gradient.addColorStop(.56,'#82dfbf');gradient.addColorStop(1,'#b6b4ed');
  ctx.clearRect(0,0,740,540);
  ctx.strokeStyle=gradient;ctx.lineWidth=1.35;ctx.globalAlpha=.44;
  ctx.beginPath();
  const dots=[];
  const head=Math.floor(clock*75)%data.length;
  for(let j=0;j<data.length;j++){
    const [x,y,z]=data[j],depth=z*ca-x*sa;
    const u=370+(x*ca+z*sa)*scale,v=270-(y*cb-depth*sb)*scale;
    if(!j)ctx.moveTo(u,v);else ctx.lineTo(u,v);
    if((j-head)%300===0)dots.push([u,v]);
  }
  ctx.stroke();ctx.globalAlpha=1;
  for(const [x,y] of dots){
    ctx.fillStyle='#91e7c52a';ctx.beginPath();ctx.arc(x,y,10,0,2*PI);ctx.fill();
    ctx.fillStyle='#b6ecda';ctx.beginPath();ctx.arc(x,y,3.6,0,2*PI);ctx.fill();
  }
}
function tick(now){
  if(now-last>=40){
    clock+=Math.min(60,now-last)/1000;last=now;
    yaw+=(targetX-yaw)*.12;pitch+=(targetY-pitch)*.12;render();
  }
  raf=requestAnimationFrame(tick);
}
function sync(){
  cancelAnimationFrame(raf);render();
  if(playing&&inView&&!document.hidden&&!$('dialog[open]'))raf=requestAnimationFrame(tick);
}
function choose(next){
  playing=next!=='still';
  if(playing)mode=next;
  for(const b of controls)b.setAttribute('aria-pressed',String(b.dataset.scene===next));
  canvas.setAttribute('aria-label',mode==='flow'?'Lorenz attractor':'Three-dimensional torus knot');
  sync();
}
controls.forEach(b=>b.onclick=()=>{choose(b.dataset.scene);try{localStorage.setItem('kf-scene',b.dataset.scene)}catch{}});
let preferred='flow';
try{preferred=localStorage.getItem('kf-scene')||preferred}catch{}
$('.orbit-view').hidden=false;
choose(reduced.matches?'still':controls.some(b=>b.dataset.scene===preferred)?preferred:'flow');
reduced.addEventListener('change',()=>choose(reduced.matches?'still':'flow'));
new IntersectionObserver(([e])=>{inView=e.isIntersecting;sync()}).observe(canvas);
new MutationObserver(sync).observe($('#ibr-screen'),{attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',sync);
canvas.addEventListener('pointermove',e=>{
  if(!playing)return;
  const r=canvas.getBoundingClientRect();
  targetX=(e.clientX-r.left-r.width/2)*2.3/r.width;
  targetY=(e.clientY-r.top-r.height/2)*1.45/r.height;
});
canvas.addEventListener('pointerleave',()=>{targetX=targetY=0});
})();

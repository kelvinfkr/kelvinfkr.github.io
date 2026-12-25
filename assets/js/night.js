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
const models=[
  ['Q80',588.75,'tok/s · Q80 · C24','RTX 4090 48 GB · 1,024 in / 256 out · incl. prefill'],
  ['Q80T',573.19,'tok/s · Q80T · C24','RTX 4090 48 GB · 1,024 in / 256 out · incl. prefill'],
  ['Q122',407.53,'tok/s · Q122 · C64','RTX 4090 48 GB · 1,024 in / 256 out · incl. prefill'],
  ['Q122T',365.90,'tok/s · Q122T · C48','RTX 4090 48 GB · 1,024 in / 256 out · incl. prefill'],
  ['M1.5-4.00',107.17,'tok/s · 4.00-eb6 · 128K','RTX 4090 24 GB · DFlash-2 ON · 16 prompts · 18.79 GiB'],
  ['M1.5-4.50',100.37,'tok/s · 4.50-eb6 · 128K','RTX 4090 24 GB · DFlash-2 ON · 16 prompts · 20.09 GiB']
];
group($('#ibr .choices'),models.map(d=>d[0]),i=>{
  const [model,rate,label,proto]=models[i];
  $('#ibr .reading').innerHTML='<b>'+rate.toFixed(2)+'</b> '+label;
  $('#ibr .meter i').style.width=100*rate/600+'%';
  $('#ibr .protocol').textContent=proto;
});
$('#ibr .rates').hidden=false;
$('#quantfirefly p[lang=zh]').textContent='单卡运行 30B、80B 与 122B 量化模型。切换型号查看速度（80B/122B 为 48 GB 并发吞吐，Muse-1.5 为 24 GB DFlash-2 单请求）。';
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
})();

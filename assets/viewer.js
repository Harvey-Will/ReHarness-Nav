'use strict';
const viewer=document.querySelector('#viewer');
const area=viewer.querySelector('.canvas');
const plate=area.querySelector('img');
const zoom=viewer.querySelector('#zoom');
const cn=document.documentElement.lang.startsWith('zh');
const files=['overview','architecture','selection','lineages','landmarks','doorway','transfer'];
const names=cn ? ['图 1 · 导航表现','图 2 · 总体架构','图 4 · 架构选择与经验继承','图 5 · 多轮架构演化','图 12 · 哪间浴室？','图 13 · 门前重观','图 15 · 跨模型部署的配对结果'] :
 ['Fig. 1 · Navigation performance','Fig. 2 · System architecture','Fig. 4 · Selection and inheritance','Fig. 5 · Harness lineages','Fig. 12 · Which bathroom?','Fig. 13 · At the doorway','Fig. 15 · Cross-model transfer'];
const links=files.map(name=>document.querySelector('a.plate[href$="/'+name+'.png"]') || document.querySelector('a[href$="/'+name+'.png"]'));
let index=0;
const captions=cn?[
 'H4 时切换思考深度，H6-A 时只更换导航器。',
 '在线导航将决策与运动连接起来，离线修订利用轨迹中的执行证据。',
 '完整任务表现决定晋升，未采纳的候选仍可留下反例。',
 '从 H4 High 出发，两条路线分别到达 H8-N 与 H6-A。',
 '反例（淘汰 H5 OFF，保留 H4 OFF）：第 5、6 帧都能看见洗手池，H5 OFF 停在区外，距目标 3.16 m。H4 OFF 停在区内，距目标 0.39 m。',
 '正例（H4 High → H5-A → 采纳 H6-A）：黄色区间为第 25–28 步，H6-A 收到中断提示后在此期间原地调整朝向并重新观察，随后穿过第二道门。',
 '固定 H6-A，对比 DeepSeek 与 GPT-6.3 Astra 在同一组指令上的表现。'
]:[
 'Reasoning changes at H4. Only the navigator changes at H6-A.',
 'Online navigation couples decisions with motion. Offline revisions use execution evidence.',
 'Full episodes determine promotion. Rejected revisions still supply counterexamples.',
 'Two lineages from H4 High reach H8-N and H6-A.',
 'Counterexample (H5 OFF rejected, H4 OFF retained): both final views show a sink, yet H5 OFF stopped outside the goal region, 3.16 m from the goal. H4 OFF stopped inside, 0.39 m from the goal.',
 'Promoted revision (H4 High → H5-A → H6-A): during steps 25–28 (yellow), H6-A re-observed after an interrupted move before crossing the second doorway.',
 'DeepSeek and GPT-6.3 Astra navigate the same routes with H6-A.'
];
const lang=document.querySelector('.language');
function anchor(){lang.hash=location.hash}
anchor();addEventListener('hashchange',anchor);

function setScale(on,event) {
  const b=plate.getBoundingClientRect();
  const center=event?.target===plate && event.detail;
  const x=center ? (event.clientX-b.left)/b.width : .5;
  const y=center ? (event.clientY-b.top)/b.height : .5;
  plate.style.width='';
  area.classList.toggle('zoomed',on);
  zoom.setAttribute('aria-pressed',on);
  zoom.textContent=on ? (cn?'适应窗口':'Fit') : (cn?'放大':'Zoom in');
  area.scrollLeft=on?plate.clientWidth*x-area.clientWidth/2:0;
  area.scrollTop=on?plate.clientHeight*y-area.clientHeight/2:0;
}
// Each rectangle uses the original figure's pixel coordinates.
const detail=document.createElement('div');
detail.className='closeup';
area.append(detail);
function focusDetail(link) {
  const source=links[index].querySelector('img');
  const W=Number(source.getAttribute('width')),H=Number(source.getAttribute('height'));
  for(const box of link.dataset.region.split(',')){
    const [x,y,w,h]=box.split(' ').map(Number);
    const part=document.createElement('span');
    part.style.setProperty('--ratio',w/h);
    part.style.backgroundImage='url("'+source.src+'")';
    part.style.backgroundSize=(100*W/w)+'% '+(100*H/h)+'%';
    part.style.backgroundPosition=(100*x/(W-w))+'% '+(100*y/(H-h))+'%';
    detail.append(part);
  }
  detail.classList.toggle('two',detail.childElementCount===2);
  area.classList.add('focused');
  zoom.setAttribute('aria-pressed','true');
  zoom.textContent=cn?'查看全图':'Full figure';
  viewer.querySelector('#figtitle').textContent=(cn?'图 ':'Fig. ')+(index===4?'12':'13')+' · '+link.textContent;
  viewer.querySelector('#legend').textContent=link.dataset.note;
}
detail.onclick=()=>render(index);
function render(i,link) {
  area.classList.remove('focused');
  detail.replaceChildren();
  index=(i+links.length)%links.length;
  viewer.querySelector('#counter').textContent=(index+1)+' / '+links.length;
  viewer.querySelector('#legend').textContent=captions[index];
  plate.style.width='';
  if(plate.src!==links[index].href)plate.src=links[index].href;
  plate.alt=links[index].querySelector('img')?.alt || names[index];
  viewer.querySelector('#figtitle').textContent=names[index];
  setScale(false);
  if(link?.dataset.region)focusDetail(link);
}
document.querySelectorAll('a[aria-haspopup="dialog"]').forEach(a=>a.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!viewer.showModal)return;
  e.preventDefault();
  viewer.showModal();
  render(links.findIndex(l=>l.href===a.href),a);
});
viewer.querySelector('#previous').onclick=()=>render(index-1);
viewer.querySelector('#next').onclick=()=>render(index+1);
viewer.querySelector('#close').onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
zoom.onclick=()=>area.classList.contains('focused')?render(index):setScale(!area.classList.contains('zoomed'));
let dragged=false,origin;
const fingers=new Map();
function geometry(){
 const [a,b=a]=[...fingers.values()];
 return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
}
area.onpointerdown=e=>{
 if(e.button!==0 || e.target!==plate)return;
 if(!fingers.size)dragged=false;
 fingers.set(e.pointerId,e);
 plate.setPointerCapture(e.pointerId);
 const g=geometry(),r=plate.getBoundingClientRect();
 origin={...g,left:area.scrollLeft,top:area.scrollTop,w:r.width,u:(g.x-r.left)/r.width,v:(g.y-r.top)/r.height};
};
area.onpointermove=e=>{
 if(!fingers.has(e.pointerId))return;
 fingers.set(e.pointerId,e);
 const g=geometry(),o=origin;
 if(fingers.size===2 && o.d>0){
   dragged=true;
   const w=Math.min(4200,o.w*g.d/o.d);
   if(w<=area.clientWidth-24){setScale(false);return}
   area.classList.add('zoomed');zoom.setAttribute('aria-pressed',true);zoom.textContent=cn?'适应窗口':'Fit';
   plate.style.width=w+'px';
   const b=area.getBoundingClientRect();
   area.scrollLeft=w*o.u-g.x+b.left;
   area.scrollTop=plate.clientHeight*o.v-g.y+b.top;
 }else if(fingers.size===1){
   if(Math.hypot(g.x-o.x,g.y-o.y)>5)dragged=true;
   area.scrollLeft=o.left+o.x-g.x;
   area.scrollTop=o.top+o.y-g.y;
 }
};
area.onlostpointercapture=e=>{
 fingers.delete(e.pointerId);
 if(fingers.size)origin={...geometry(),left:area.scrollLeft,top:area.scrollTop};
};
plate.onclick=e=>{if(!dragged)setScale(!area.classList.contains('zoomed'),e)};
viewer.onkeydown=e=>{
  if(area.classList.contains('zoomed'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    render(index+(e.key==='ArrowLeft'?-1:1));
  }
};

'use strict';
const $ = s => document.querySelector(s);
const cn = document.documentElement.lang.startsWith('zh');
const lang = cn ? 'zh' : 'en';
const tr = (en, zh) => cn ? zh : en;
let ready = false;
const track = (name, data) => window.reharnessTrack?.(name, data ? { lang, ...data } : { lang });
const boardUrl = $('link[rel="canonical"]').href;
const head = [...document.querySelectorAll('.board button')];
const rows = [...$('.board tbody').rows].map((el, index) => {
  const vals = [...el.cells].slice(2).map(c => c.textContent);
  const numbers = vals.map(s => s === '—' ? null : Number(s.replace(/[$,%]/g, '')));
  const token = el.querySelector('[data-tokens]');
  numbers[5] = token ? Number(token.dataset.tokens) : null;
  const cost = el.querySelector('[data-cost]');
  numbers[6] = cost ? Number(cost.dataset.cost) : null;
  el.style.setProperty('--v', vals[0]);
  return {el, index, name:el.querySelector('th span').textContent,
    effort:el.querySelector('small').textContent, vals, numbers};
});
let metric = 0, direction = -1;
const filtered = () => rows.filter(r => !$('#high').checked || r.effort === 'High');
function sort(k, toggle, fromUser = false) {
  direction = toggle && k === metric ? -direction : (k >= 5 ? 1 : -1);
  metric = k;
  const chosen = options[k];
  $('#order b').textContent = chosen.textContent;
  options.forEach(option => option.setAttribute('aria-selected', option === chosen));
  head.forEach((b,i) => b.parentNode.setAttribute('aria-sort', i !== k ? 'none' :
    direction === 1 ? 'ascending' : 'descending'));
  const visible = filtered().sort((a,b) => {
    const x = a.numbers[k], y = b.numbers[k];
    if(x === null || y === null) return (x === null) - (y === null);
    return direction * (x - y) || a.index - b.index;
  });
  rows.forEach(r => r.el.hidden = !visible.includes(r));
  visible.forEach((r,i) => {
    r.el.cells[0].textContent = r.numbers[k] === null ? '—' : i + 1;
    $('.board tbody').append(r.el);
  });
  rows.filter(r=>r.el.hidden).forEach(r=>$('.board tbody').append(r.el));
  $('#orderinfo').textContent = visible.length + tr(' configurations · ',' 组配置 · ') +
    chosen.textContent + (direction === 1 ? tr(' ↑ lowest first',' ↑ 从低到高') : tr(' ↓ highest first',' ↓ 从高到低'));
  $('.board').classList.toggle('default-sort',k===0&&direction===-1&&!$('#high').checked);
  reverse.textContent=direction===1?'↑':'↓';
  reverse.setAttribute('aria-label',tr('Reverse sort order','反转排序方向'));
  $('.fallback')?.remove();$('#notice').textContent='';
  revealColumn(head[k]);
  syncLinks();
  if (ready && fromUser) track('rank-sort', { metric: keyNames[metric], dir: direction === 1 ? 'asc' : 'desc' });
}
function revealColumn(button) {
  const viewport = $('.rank-scroll');
  if (viewport.scrollWidth <= viewport.clientWidth) return;
  const pinned = $('.board thead th:nth-child(2)').getBoundingClientRect().right;
  const bounds = button.getBoundingClientRect();
  const right = viewport.getBoundingClientRect().right;
  if (bounds.left < pinned) viewport.scrollLeft += bounds.left - pinned;
  else if (bounds.right > right) viewport.scrollLeft += bounds.right - right;
}
head.forEach(button => button.addEventListener('focus', () => revealColumn(button)));
head.forEach((b,i) => b.addEventListener('click', () => sort(i, true, true)));
const chooser=$('.sorter'), trigger=$('#order'), menu=$('#options');
const options=[...menu.children];
function toggleSort(open, focus=false) {
  menu.hidden=!open;
  trigger.setAttribute('aria-expanded',open);
  if(open)options[metric].focus({preventScroll:true});
  else if(focus)trigger.focus({preventScroll:true});
}
trigger.onclick=()=>toggleSort(menu.hidden);
options.forEach((option,i)=>{
  option.tabIndex=-1;
  option.onclick=()=>{sort(i, false, true);toggleSort(false,true)};
});
chooser.addEventListener('keydown',e=>{
  const i=options.indexOf(document.activeElement);
  if(e.key==='Escape'){toggleSort(false,true);return}
  if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
  e.preventDefault();
  if(menu.hidden)return toggleSort(true);
  options[e.key==='Home'?0:e.key==='End'?options.length-1:
    (i+(e.key==='ArrowDown'?1:-1)+options.length)%options.length].focus();
});
document.addEventListener('pointerdown',e=>{if(!chooser.contains(e.target))toggleSort(false)});
chooser.addEventListener('focusout',()=>setTimeout(()=>{if(!chooser.contains(document.activeElement))toggleSort(false)},0));
$('#high').onchange = () => {
  direction *= -1;
  sort(metric, true, false);
  if (ready) track('rank-filter', { high_only: $('#high').checked });
};
const pairCounts = [75,50,48,35,29,29,21,49,48,35,29,29,21,32,28,25,21,18,27,25,23,18,23,19,13,17,12,13];
const both = rows.map(()=>[]);
let k=0;
rows.forEach((a,i)=>rows.slice(i+1).forEach(b=>{
  both[i][b.index]=both[b.index][i]=pairCounts[k++];
}));
const picks=[2,3].map((value,n)=>{
  const box=label($('.choices'),'label','',n?'B':'A');
  const el=label(box,'select','', '');
  rows.forEach((r,i)=>el.add(new Option(r.name+' · '+r.effort,String(i))));
  el.selectedIndex=value;
  el.onchange=()=>{
    displayPair();
    if (ready) track('pair-compare-select', { pair: picks.map(p=>p.selectedIndex).join('-') });
  };
  return el;
});
function displayPair(){
  const [i,j]=picks.map(p=>p.selectedIndex);
  picks.forEach((p,n)=>[...p.options].forEach(o=>o.disabled=o.index===(n?i:j)));
  const joint=both[i][j],a=rows[i].numbers[0]-joint,b=rows[j].numbers[0]-joint;
  const target=$('.pairview');
  target.replaceChildren();
  const bar=label(target,'div','partition','');
  const list=label(target,'div','outcomes','');
  [joint,a,b,100-joint-a-b].forEach((count,i)=>{
    const title=tr(['Both','Only A','Only B','Neither'],['共同完成','仅 A 完成','仅 B 完成','均未完成'])[i];
    label(bar,'i','','').style.width=count+'%';
    const part=label(list,'div','',title);
    label(part,'strong','',count);
  });
  label(target,'p','',tr('The navigators differed on '+(a+b)+' of 100 tasks.','两者在 '+(a+b)+' 道任务上的成败不同。'));
  syncLinks();
}
const url=new URL(location.href);
const state=url.searchParams;
const keyNames=['sr','spl','osr','ndtw','aa','tokens','cost'];
const fromQuery=keyNames.indexOf(state.get('sort'));
const selection=state.get('pair');
if(selection && /^[0-7]-[0-7]$/.test(selection) && selection[0]!==selection[2]){
  picks[0].selectedIndex=Number(selection[0]);picks[1].selectedIndex=Number(selection[2]);
}
const langBase=new URL($('.language').href);
function syncLinks(){
  const next=new URL(location.href);
  const q=new URLSearchParams();
  if(metric!==0 || direction===1)q.set('sort',keyNames[metric]);
  if(direction!==(metric>=5?1:-1))q.set('dir',direction===1?'asc':'desc');
  if($('#high').checked)q.set('high','1');
  let pair=picks.map(p=>p.selectedIndex).join('-');
  if(pair!=='2-3')q.set('pair',pair);
  if($('#pairs').open)q.set('compare','1');
  if($('#magnify').ariaPressed==='true')q.set('zoom','1');
  langBase.search=q;langBase.hash=next.hash;
  $('.language').href=langBase.href;
  for(const key of ['sort','dir','high','pair','compare','zoom']){
    if(q.has(key))next.searchParams.set(key,q.get(key));
    else next.searchParams.delete(key);
  }
  if(next.href!==location.href && /^https?:$/.test(location.protocol))history.replaceState(null,'',next);
}
$('.language').addEventListener('click',syncLinks);
function expand(){
  const el=document.querySelector(':target');
  if(el?.matches('details'))el.open=true;
  syncLinks();
}
addEventListener('hashchange',expand);
let pairsOpen = false;
$('#pairs').hidden=false;
$('#pairs').open=state.get('compare')==='1';
$('#pairs').ontoggle=()=>{
  syncLinks();
  const open = $('#pairs').open;
  if (ready && open !== pairsOpen) {
    pairsOpen = open;
    track(open ? 'pair-compare-open' : 'pair-compare-close');
  }
};
$('#high').checked=state.get('high')==='1';
const reverse=document.createElement('button');
reverse.id='reverse';
reverse.onclick=()=>sort(metric, true, true);
chooser.after(reverse);
metric=Math.max(0,fromQuery);
direction=state.get('dir')==='asc'?-1:state.get('dir')==='desc'?1:metric>=5?-1:1;
sort(metric,true,false);
displayPair();
function summary() {
  const lines=[...$('.board tbody').rows].filter(el=>!el.hidden).map(el=>{
    const r=rows.find(x=>x.el===el);
    return [el.cells[0].textContent,r.name,r.effort,...r.vals].join('  ');
  });
  return ['ReHarness-Bench v0.1.0 · H6-A · OpenNav-100', $('#orderinfo').textContent,
    tr('# Navigator Effort SR SPL OSR nDTW AA5.1 TotalTokens TotalUSD','# 导航器 思考深度 SR SPL OSR nDTW AA5.1 总输出Token 总费用USD'),
    ...lines, boardUrl].join('\n');
}
$('#copy').onclick=async()=>{
  const txt=summary();
  try {
    await navigator.clipboard.writeText(txt);
    $('#notice').textContent=tr('Current ranking copied.','已复制当前排名。');
    track('copy-summary');
  } catch {
    const area=$('.fallback') || label($('.join'),'textarea','fallback','');
    area.value=txt;area.select();
    $('#notice').textContent=tr('Select and copy the text.','请手动复制选中的文字。');
  }
};
const zoomPanel=label($('#cost figure'),'div','zoompanel','');
$('#cost figcaption').before(zoomPanel);
const costRows=rows.filter(r=>r.numbers[6]!==null && r.numbers[6]<20).sort((a,b)=>a.numbers[6]-b.numbers[6]);
label(zoomPanel,'b','',tr('Detail · $0 to $0.20 per task','局部对照 · 每题 $0 至 $0.20'));
costRows.forEach(r=>{
  const el=label(zoomPanel,'div','detail','');
  const perTask=r.numbers[6]/100;
  label(el,'span','',r.name+' · '+r.effort);
  label(el,'strong','','$'+perTask.toFixed(4));
  label(el,'i','','').style.width=perTask*500+'%';
});
const compactBars = matchMedia('(max-width:955px)');
const mobileCost = $('#cost .mobilebars');
const costTicks = [...mobileCost.querySelectorAll('.scale span')];
const costUnits = [...mobileCost.querySelectorAll('.miniunit')];
function detail(on){
  $('#magnify').ariaPressed=String(on);
  $('#magnify').textContent=on?tr('Hide detail','收起局部图'):tr('Zoom under $0.20','放大 $0.20 以下');
  const zoomBars = on && compactBars.matches;
  zoomPanel.hidden = !on || zoomBars;
  $('#cost .frame').hidden = !zoomPanel.hidden;
  mobileCost.style.setProperty('--scale',zoomBars ? 5 : 1);
  costUnits.forEach(unit => {
    const fraction = parseFloat(unit.style.getPropertyValue('--share'));
    unit.hidden = zoomBars && fraction >= 20;
  });
  costTicks.forEach((tick,i) => {
    const level = 1 - i / (costTicks.length - 1);
    tick.dataset.tick = level ? (zoomBars ? level / 5 : level).toFixed(zoomBars ? 2 : 1) : '0';
  });
  $('#cost .export').hidden=on;
  syncLinks();
}
detail(state.get('zoom')==='1');
const zoomed = () => $('#magnify').ariaPressed === 'true';
$('#magnify').onclick = () => {
  const next = !zoomed();
  detail(next);
  if (ready) track(next ? 'cost-zoom-open' : 'cost-zoom-close');
};
compactBars.addEventListener('change', () => detail(zoomed()));
expand();
pairsOpen = $('#pairs').open;
ready = true;
$('#save').onclick=()=>{
  try {
    const c=document.createElement('canvas'); c.width=1440; c.height=(323+64*rows.length)*2;
    const ctx=c.getContext('2d');
    if(!ctx) throw new Error('canvas');
    ctx.scale(2,2);
    function text(s,x,y,sz,color='#10263c',weight=600,align='left') {
      ctx.fillStyle=color;ctx.textAlign=align;ctx.font=weight+' '+sz+'px "Segoe UI", "Microsoft YaHei", sans-serif';ctx.fillText(s,x,y);
    }
    ctx.fillStyle='#f4fbfb';ctx.fillRect(0,0,720,c.height/2);
    ctx.fillStyle='#10263c';ctx.fillRect(0,0,720,160);
    text('ReHarness-Bench    /    v0.1.0   ·   H6-A',34,42,18,'#88ead8');
    text(tr('Embodied Navigation Leaderboard for VLMs','具身机器人导航 VLM 性能榜单'),34,93,27,'white',700);
    text(tr('R2R-CE · OpenNav-100    ·    100 instructions    ·    Ranked by success rate','R2R-CE · OpenNav-100    ·    100 条指令    ·    按导航成功率排名'),34,133,17,'#dceaf5');
    text(tr('Navigator','导航模型'),64,201,17);text('SR',568,201,17,'#10263c',600,'right');text('SPL',684,201,17,'#10263c',600,'right');
    rows.forEach((r,i)=>{
      const y=243+i*64;
      text(i+1,30,y,17,'#526778');text(r.name+' · '+r.effort,64,y,20);
      text(r.vals[0],568,y,23,'#00796f',700,'right');text(r.vals[1],684,y,20,'#294b61',600,'right');
      ctx.fillStyle='#dce8e8';ctx.fillRect(64,y+15,620,6);ctx.fillStyle=i?'#008574':'#d38b19';ctx.fillRect(64,y+15,6.2*r.numbers[0],6);
    });
    text(tr('Fixed H6-A  ·  Offline Habitat replay  ·  100 / 100 per configuration','固定 H6-A  ·  Habitat 离线回放  ·  每组 100 / 100'),32,253+64*rows.length,17);
    text(boardUrl,32,291+64*rows.length,18,'#00796f');
    const dataUrl=c.toDataURL('image/png');
    if(!dataUrl.startsWith('data:image/png')) throw new Error('png');
    const link=document.createElement('a');link.href=dataUrl;link.download='ReHarness-Bench-v0.1.0-'+(cn?'zh':'en')+'.png';link.click();
    $('#notice').textContent=tr('Full SR ranking exported.','已生成完整成功率榜单。');
    track('export-png');
  } catch {
    $('#notice').textContent=tr('Export failed.','导出失败，请重试。');
  }
};
document.querySelectorAll('.tools,.filters,.actions').forEach(e=>e.hidden=false);


function label(parent,tag,cls,txt) {
  const e=document.createElement(tag);
  e.className=cls;
  e.textContent=txt;
  parent.append(e);
  return e;
}
document.querySelectorAll('.paper figure').forEach(fig=>{
  const panel=fig.closest('section');
  const svg=fig.querySelector('svg.wide') || fig.querySelector('svg');
  panel.querySelector('.export').onclick=async()=>{
    try {
      const ns='http://www.w3.org/2000/svg';
      const el=(tag,attrs,text)=>{
        const node=document.createElementNS(ns,tag);
        for(const [k,v] of Object.entries(attrs||{})) node.setAttribute(k,String(v));
        if(text!==undefined) node.textContent=text;
        return node;
      };
      const clone=svg.cloneNode(true);
      clone.querySelectorAll('[tabindex]').forEach(n=>n.removeAttribute('tabindex'));
      const embeds=[];
      for(const mark of clone.querySelectorAll('image')) {
        const image=new Image();
        image.src=mark.getAttribute('href');
        await image.decode();
        const c=document.createElement('canvas');
        c.width=c.height=192;
        const ctx=c.getContext('2d');
        if(!ctx) throw new Error('canvas');
        ctx.drawImage(image,0,0,c.width,c.height);
        const id=embeds.push(c.toDataURL())-1;
        mark.removeAttribute('href');
        mark.setAttribute('data-embed',String(id));
      }
      const sans='-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,"PingFang SC","Microsoft YaHei",sans-serif';
      const serif='Charter,"Bitstream Charter",Georgia,"Times New Roman","Songti SC",SimSun,serif';
      const padX=28,topH=76,plotW=Number(clone.getAttribute('width'))||1040,plotH=Number(clone.getAttribute('height'))||410;
      const figcap=fig.querySelector('figcaption');
      let capText='';
      if(figcap){
        const cc=figcap.cloneNode(true);
        cc.querySelectorAll('a').forEach(a=>a.remove());
        capText=cc.textContent.replace(/\s+/g,' ').trim();
      }
      const botH=capText?54:24;
      const totalW=plotW+padX*2,totalH=topH+plotH+botH;
      const out=el('svg',{xmlns:ns,viewBox:`0 0 ${totalW} ${totalH}`,width:totalW,height:totalH,'font-family':sans,role:'img','aria-label':svg.getAttribute('aria-label')||''});
      const defs=el('defs');
      defs.append(el('style',{},'text{font-variant-numeric:tabular-nums}'));
      const origDefs=clone.querySelector('defs');
      if(origDefs){
        while(origDefs.firstChild) defs.append(origDefs.firstChild);
        origDefs.remove();
      }
      out.append(defs);
      out.append(el('rect',{x:0,y:0,width:totalW,height:totalH,fill:'#ffffff'}));
      out.append(el('rect',{x:0.5,y:0.5,width:totalW-1,height:totalH-1,rx:13,fill:'#ffffff',stroke:'#d8e4e9','stroke-width':1}));

      const h2=panel.querySelector('h2');
      const numEl=h2?.querySelector('span');
      const numTxt=numEl?numEl.textContent.trim():'';
      const h2Clone=h2?h2.cloneNode(true):null;
      h2Clone?.querySelector('span')?.remove();
      const headingTxt=(h2Clone?h2Clone.textContent.trim():svg.getAttribute('aria-label')||'').replace(/\s+/g,' ');

      let titleX=padX;
      if(numTxt){
        out.append(el('text',{x:padX,y:45,'font-family':'Arial,sans-serif','font-size':13,'font-weight':600,'letter-spacing':'0.08em',fill:'#00796f'},numTxt));
        out.append(el('line',{x1:padX+31,y1:31,x2:padX+31,y2:48,stroke:'#8cbbb5','stroke-width':1}));
        titleX=padX+46;
      }
      out.append(el('text',{x:titleX,y:48,'font-family':serif,'font-size':27,'font-weight':500,'letter-spacing':cn?'0.005em':'-0.02em',fill:'#10263c'},headingTxt));

      const brand=el('text',{x:totalW-padX,y:45,'text-anchor':'end','font-family':sans,'font-size':12.5,'font-weight':500,fill:'#526778'});
      brand.append(el('tspan',{'font-weight':650,fill:'#10263c'},'ReHarness'));
      brand.append(el('tspan',{'font-weight':650,fill:'#00796f'},'-Bench'));
      brand.append(el('tspan',{},' · v0.1.0 · H6-A · OpenNav-100'));
      out.append(brand);

      const plotGroup=el('g',{transform:`translate(${padX},${topH})`});
      while(clone.firstChild) plotGroup.append(clone.firstChild);
      out.append(plotGroup);

      if(capText){
        const ruleY=topH+plotH+14;
        out.append(el('line',{x1:padX,y1:ruleY,x2:totalW-padX,y2:ruleY,stroke:'#e6edf0','stroke-width':1}));
        out.append(el('text',{x:padX,y:ruleY+24,'font-family':sans,'font-size':13.5,fill:'#526778'},capText));
      }

      const xml=new XMLSerializer().serializeToString(out).replace(/data-embed="(\d+)"/g,(_,i)=>'href="'+embeds[Number(i)]+'"');
      const link=document.createElement('a');
      link.download='ReHarness-Bench-v0.1.0-'+panel.id+'-'+(cn?'zh':'en')+'.svg';
      link.href=URL.createObjectURL(new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n'+xml],{type:'image/svg+xml;charset=utf-8'}));
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),5000);
      track('export-svg', { chart: panel.id });
    } catch {}
  };
});
const tip=label(document.body,'div','hint','');
tip.hidden=true;
function show(el,x,y){
  tip.textContent=el.getAttribute('aria-label');
  tip.hidden=false;
  tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,x+12))+'px';
  tip.style.top=(y+tip.offsetHeight+21<innerHeight?y+13:Math.max(5,y-tip.offsetHeight-13))+'px';
}
function dismiss(){tip.hidden=true}
document.querySelectorAll('.unit,.miniunit').forEach(el=>{
  el.onpointermove=e=>show(el,e.clientX,e.clientY);
  el.onpointerleave=dismiss;
  el.onfocus=()=>{const r=el.getBoundingClientRect();show(el,r.left+r.width/2,r.top+r.height/2)};
  el.onclick=e=>show(el,e.clientX,e.clientY);
  el.onblur=dismiss;
});
addEventListener('keydown',e=>{if(e.key==='Escape')dismiss()});
addEventListener('pointerdown',dismiss);
addEventListener('scroll',()=>{
  const el=document.activeElement;
  if(!tip.hidden && el?.classList.contains('unit')) {
    const b=el.getBoundingClientRect();
    if(b.top<innerHeight && b.bottom>0) {show(el,b.left+b.width/2,b.top+b.height/2);return;}
  }
  dismiss();
},{passive:true});


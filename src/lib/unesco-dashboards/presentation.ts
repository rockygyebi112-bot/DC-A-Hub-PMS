// Dashboard display code is versioned separately from the embedded data snapshots.

const bars = String.raw`function bars(counts,{order,percent=false}={}){
 const arr=ordered(counts,order);if(!arr.length)return empty();
 const total=arr.reduce((sum,[,n])=>sum+n,0);if(!percent&&!total)return empty();
 return '<div class="bars">'+arr.map(([label,n])=>{
  const share=percent?n:100*n/total;
  const value=percent?share.toFixed(1)+'%':pct(n,total);
  const detail=percent?value:value+' ('+fmt(n)+' of '+fmt(total)+')';
  return '<div class="barrow" title="'+esc(label+' · '+detail)+'"><span class="cat">'+esc(label)+'</span><span class="track"><i class="fill" style="width:'+share+'%"></i></span><span class="val">'+esc(value)+'</span></div>'
 }).join('')+'</div>'
}
`;

const pairedBars = String.raw`function pairedBars(before={},after={}){
 const bands=data.bands.filter(b=>before[b]||after[b]);if(!bands.length)return empty('No interviews reported an earnings band for both periods.');
 const beforeTotal=bands.reduce((sum,b)=>sum+(before[b]||0),0),afterTotal=bands.reduce((sum,b)=>sum+(after[b]||0),0);
 const legend='<div class="legend"><span>'+key('Before DARE',0)+'</span><span>'+key('At interview',1)+'</span></div>';
 return legend+'<div class="bars labeled-bars paired-bars">'+bands.map(b=>labeledBarRow(b,[
  {status:'Before DARE',color:0,count:before[b]||0,total:beforeTotal},
  {status:'At interview',color:1,count:after[b]||0,total:afterTotal},
 ],true)).join('')+'</div>'
}

function labeledBarRow(label,items,paired=false){
 const values=items.map(({status,color,count,total})=>({
  status,color,count,value:pct(count,total),width:total?100*count/total:0,
 }));
 const summary=values.map(({status,count,value})=>status+': '+value+' ('+fmt(count)+')').join(' · ');
 const segments=values.map(({status,color,value,width})=>
  '<i class="fill" title="'+esc(status+': '+value)+'" style="width:'+width+'%;background:'+palette[color%palette.length]+';--inside-ink:'+([1,5].includes(color%palette.length)?'#fff':'#142133')+'"><span class="segment-value n" hidden>'+value+'</span></i>'
 ).join('');
 const labels=paired?'':'<div class="segment-key" aria-hidden="true">'+values.map(({status,color,value})=>
  '<strong class="n" title="'+esc(status)+'" style="--series-color:'+palette[color%palette.length]+'">'+value+'</strong>'
 ).join('')+'</div>';
 return '<div class="barrow"><span class="cat">'+esc(label)+'</span><span class="track" role="img" aria-label="'+esc(label+' · '+summary)+'">'+segments+'</span>'+labels+'</div>'
}

let barLabelObserver;
function fitBarLabels(){
 barLabelObserver?.disconnect();
 const rows=[...$('content').querySelectorAll('.labeled-bars .barrow')].map(row=>({
  track:row.querySelector('.track'),
  labels:[...row.querySelectorAll('.segment-value')],
  key:row.querySelector('.segment-key'),
 }));
 if(!rows.length)return;
 function fit(){
  for(const {labels,key} of rows){
   let outside=0;
   labels.forEach((label,i)=>{
    label.hidden=false;
    const fits=label.parentElement.getBoundingClientRect().width>=label.getBoundingClientRect().width+4;
    if(key){
     label.hidden=!fits;
     key.children[i].hidden=fits;
     if(!fits)outside++;
    }else label.classList.toggle('outside',!fits);
   });
   if(key)key.hidden=outside===0;
  }
 }
 fit();
 if(typeof ResizeObserver!=='undefined'){
  barLabelObserver=new ResizeObserver(fit);
  rows.forEach(({track})=>barLabelObserver.observe(track));
 }
}
`;

const labelStyles = String.raw`
.labeled-bars .barrow{grid-template-columns:minmax(76px,32%) minmax(0,1fr);row-gap:3px}
.labeled-bars .track{height:24px}
.labeled-bars .fill{position:relative;height:100%}
.labeled-bars .segment-value{position:absolute;inset-inline-start:50%;top:50%;transform:translate(-50%,-50%);white-space:nowrap;font-size:.75rem;line-height:1.25;color:var(--inside-ink);font-style:normal;font-weight:700}
.labeled-bars .segment-key{grid-column:2;display:flex;flex-wrap:wrap;gap:.25rem .75rem;font-size:.75rem}
.labeled-bars .segment-key strong{color:var(--series-color);color:color-mix(in srgb,var(--series-color) 65%,#142133);font-style:normal}
.labeled-bars [hidden]{display:none}
.paired-bars .track{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:repeat(2,20px);gap:3px;height:auto;margin-inline-end:2.75rem}
.paired-bars .segment-value.outside{inset-inline-start:calc(100% + 4px);transform:translateY(-50%);color:#394653}
`;

const trainingBars = String.raw` const stacked=mods.length?'<div class="legend">'+statuses.map((s,i)=>'<span>'+key(s,i)+'</span>').join('')+'</div><div class="bars labeled-bars">'+mods.map(([label,counts,total])=>{
  const items=statuses.map((status,color)=>({status,color,count:counts[status]||0,total})).filter(item=>item.count);
  return labeledBarRow(label,items)
 }).join('')+'</div>':empty();
 $('content').innerHTML=group(chart('Training status by module',stacked),chart('Enrollments by district',bars(byD)))+chart('Caregiver training, certification and placement',table(['Training status','Certification status','Placement status','Caregiver trainees'],[...byC].map(([k,v])=>[...JSON.parse(k),v])),true);
`;

const participantOptions = String.raw` const input=$('person'),box=$('results'),searchBox=input.parentElement;input.value=st.query;
 function close(){box.innerHTML='';$('found').textContent=''}
 function pick(p){st.chosen=p.ParticipantID;st.query=p.ParticipantName+' ('+p.ParticipantID+')';input.value=st.query;update();input.focus();close()}
 function suggestions(){
  const q=st.chosen?'':normalize(input.value);
  const terms=q?q.split(/\s+/):[];const hits=terms.length?searchIndex.filter(r=>terms.every(k=>r.text.includes(k))):searchIndex;
  const first=hits.slice(0,40);
  $('found').textContent=!hits.length?'No matching participants.':hits.length>40
   ?'Showing the first 40 of '+fmt(hits.length)+(q?' matches.':' participants.')+' Type a name or ID to narrow the list.'
   :fmt(hits.length)+' matching '+(hits.length===1?'participant.':'participants.');
  box.innerHTML=first.map(({p},i)=>'<button type="button" data-i="'+i+'">'+esc(p.ParticipantName)+' · '+esc(p.ParticipantID)+' · '+esc(p.District)+'</button>').join('');
  box.querySelectorAll('button').forEach(b=>b.onclick=()=>pick(first[+b.dataset.i].p))
 }
 input.onfocus=suggestions;
 input.onclick=()=>{if(!box.firstElementChild)suggestions()};
 input.oninput=()=>{st.query=input.value;st.chosen='';update();suggestions()};
 input.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();if(!box.firstElementChild)suggestions();box.firstElementChild?.focus()}if(e.key==='Enter'&&box.firstElementChild){e.preventDefault();box.firstElementChild.click()}if(e.key==='Escape')close()};
 box.onkeydown=e=>{const b=e.target;if(e.key==='ArrowDown'){e.preventDefault();b.nextElementSibling?.focus()}if(e.key==='ArrowUp'){e.preventDefault();(b.previousElementSibling||input).focus()}if(e.key==='Escape'){input.focus();close()}};
 searchBox.onfocusout=e=>{if(!searchBox.contains(e.relatedTarget))close()};
`;

const searchIndex = String.raw`const searchIndex=[...people].sort((a,b)=>String(a.ParticipantName||"").localeCompare(String(b.ParticipantName||""))).map(p=>({p,text:normalize([p.ParticipantName,p.NameVariants,p.ParticipantID].join(' '))}));`;


export function presentUnescoDashboard(html: string) {
  // Limit substitutions to the executable script following the embedded dataset.
  const presented = html.replace(/(<\/script>\s*<script>\s*'use strict';\s*const data=JSON\.parse\(document\.getElementById\('dataset'\)\.textContent\);)([\s\S]*?)(<\/script>)/,
    (_script, opening: string, renderer: string, closing: string) => opening + renderer
      .replace(/function bars\([\s\S]*?(?=function key\()/, () => bars)
      .replace(/function pairedBars\([\s\S]*?(?=function donut\()/, () => pairedBars)
      .replace(/ const stacked=mods\.length\?[\s\S]*?(?=}\r?\nfunction profile\()/, () => trainingBars)
      .replace(/function update\(\)\{[^\r\n]*\}/,
        "function update(){if(trajectory&&page===2)training();else if(trajectory&&page===3)profile();else if(trajectory&&page===4)details();else analysis();fitBarLabels()}")
      .replace(/ const input=\$\('person'\),box=\$\('results'\);[\s\S]*?(?=}\r?\nfunction filters\()/, () => participantOptions)
      .replace(/^const searchIndex=people\.map\([^\r\n]+/m, () => searchIndex)
      .replace("pct(v,n)+' ('+fmt(v)+')</span>", "pct(v,n)+'</span>")
      .replace("chart('How participants linked their main work to DARE'", "chart('Youth in Work Category'")
      + closing);
  if (presented === html || presented.includes("/* UNESCO chart labels */")) return presented;
  return presented.replace("</style>", () => "/* UNESCO chart labels */" + labelStyles + "</style>");
}

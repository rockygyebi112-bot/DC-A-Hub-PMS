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
 return '<div class="legend"><span>'+key('Before DARE',0)+'</span><span>'+key('At interview',1)+'</span></div><div class="bars multi">'+bands.map(b=>{
  const a=before[b]||0,c=after[b]||0,ap=pct(a,beforeTotal),cp=pct(c,afterTotal);
  const title=b+' · Before DARE: '+ap+' ('+fmt(a)+') · At interview: '+cp+' ('+fmt(c)+')';
  return '<div class="barrow" title="'+esc(title)+'"><span class="cat">'+esc(b)+'</span><span class="track"><i class="fill" style="width:'+(beforeTotal?100*a/beforeTotal:0)+'%"></i><i class="fill" style="background:'+palette[1]+';width:'+(afterTotal?100*c/afterTotal:0)+'%"></i></span><span class="val">'+ap+'<br>'+cp+'</span></div>'
 }).join('')+'</div>'
}
`;

const trainingBars = String.raw` const stacked=mods.length?'<div class="legend">'+statuses.map((s,i)=>'<span>'+key(s,i)+'</span>').join('')+'</div><div class="bars">'+mods.map(([label,counts,total])=>{
  const summary=statuses.filter(s=>counts[s]).map(s=>s+': '+pct(counts[s],total)+' ('+fmt(counts[s])+')').join(' · ');
  const segments=statuses.map((s,i)=>{
   const count=counts[s]||0;if(!count)return '';
   const value=pct(count,total);
   return '<i class="fill" title="'+esc(label+' · '+s+': '+value+' ('+fmt(count)+')')+'" style="width:'+100*count/total+'%;background:'+palette[i]+'"></i>'
  }).join('');
  return '<div class="barrow" title="'+esc(label+' · '+summary)+'"><span class="cat">'+esc(label)+'</span><span class="track">'+segments+'</span><span class="val">'+statuses.filter(s=>counts[s]).map(s=>'<span title="'+esc(s)+'">'+pct(counts[s],total)+'</span>').join('<br>')+'</span></div>'
 }).join('')+'</div>':empty();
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
  return html.replace(/(<\/script>\s*<script>\s*'use strict';\s*const data=JSON\.parse\(document\.getElementById\('dataset'\)\.textContent\);)([\s\S]*?)(<\/script>)/,
    (_script, opening: string, renderer: string, closing: string) => opening + renderer
      .replace(/function bars\([\s\S]*?(?=function key\()/, () => bars)
      .replace(/function pairedBars\([\s\S]*?(?=function donut\()/, () => pairedBars)
      .replace(/ const stacked=mods\.length\?[\s\S]*?(?= \$\('content'\)\.innerHTML=group\(chart\('Training status by module')/, () => trainingBars)
      .replace(/ const input=\$\('person'\),box=\$\('results'\);[\s\S]*?(?=}\r?\nfunction filters\()/, () => participantOptions)
      .replace(/^const searchIndex=people\.map\([^\r\n]+/m, () => searchIndex)
      .replace("pct(v,n)+' ('+fmt(v)+')</span>", "pct(v,n)+'</span>")
      .replace("chart('How participants linked their main work to DARE'", "chart('Youth in Work Category'")
      + closing);
}

(() => {
'use strict';
const $=id=>document.getElementById(id);
const expected=Number(document.body.dataset.edition);
const api='https://knwvnbfqnccjiezprrme.supabase.co/rest/v1/rpc/isc_public_current_results_hub';
const key='sb_publishable_Zw8H9mMmUop7wkYNKtZB3Q_7dM1QHut';
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let entries=[],ballots=[],points=[],top=12,idx=0,paused=false,running=false;
const score=new Map(),rows=new Map();
const board=$('live-scoreboard'),quick=$('quick-votes-grid'),intro=$('replay-intro');
const overlay=$('twelve-overlay'),take=$('winner-takeover');
function text(id,value){$(id).textContent=value;}
function order(){return [...entries].sort((a,b)=>{
 const A=score.get(a.entry_id),B=score.get(b.entry_id);
 if(B.total!==A.total)return B.total-A.total;
 for(const p of points){const diff=(B.counts.get(p)||0)-(A.counts.get(p)||0);if(diff)return diff;}
 return a.running_order-b.running_order;
});}
function el(tag,cls,value){const node=document.createElement(tag);if(cls)node.className=cls;if(value!==undefined)node.textContent=value;return node;}
function build(){
 board.replaceChildren();quick.replaceChildren();
 for(const p of [...points].reverse().filter(p=>p!==top))quick.append(el('span','',p));
 for(const e of entries){
  score.set(e.entry_id,{total:0,counts:new Map()});
  const row=el('article','live-row'),rank=el('div','live-rank'),entry=el('div','live-entry'),act=el('div','live-act');
  act.append(el('strong','',e.artist),el('span','',e.song));
  entry.append(el('div','live-country',e.country),act);
  const award=el('div','award-chip','+0'),total=el('div','live-points'),number=el('strong','','0');
  total.append(number,el('small','','PUAN'));row.append(rank,entry,award,total);board.append(row);
  rows.set(e.entry_id,{row,rank,award,number});
 }
 render();progress();
}
function render(hit=null,p=0){
 const old=new Map([...rows].map(([id,v])=>[id,v.row.getBoundingClientRect()]));
 order().forEach((e,i)=>{const v=rows.get(e.entry_id),n=score.get(e.entry_id).total;
  v.row.style.order=i;v.rank.textContent=String(i+1).padStart(2,'0');v.number.textContent=n;
  v.row.classList.toggle('leader',i===0&&n>0);
  if(e.entry_id===hit){v.award.textContent='+'+p;v.row.classList.add('receiving');setTimeout(()=>v.row.classList.remove('receiving'),1500);}
 });
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(()=>rows.forEach((v,id)=>{
  const a=old.get(id),b=v.row.getBoundingClientRect();if(a&&a.top!==b.top)v.row.animate?.([{transform:'translateY('+(a.top-b.top)+'px)'},{transform:'translateY(0)'}],{duration:850,easing:'ease-out'});
 }));
 const e=order()[0],n=score.get(e.entry_id).total;text('leader-caption',n?e.country+' · '+n+' puan':'Oylama başlamadı');
}
function progress(){text('replay-progress-count',String(idx).padStart(2,'0')+' / '+String(ballots.length).padStart(2,'0'));$('replay-progress-bar').style.width=(100*idx/ballots.length)+'%';}
function award(v){const s=score.get(v.entry_id);s.total+=v.points;s.counts.set(v.points,(s.counts.get(v.points)||0)+1);render(v.entry_id,v.points);}
async function delay(ms){for(let elapsed=0;elapsed<ms;){await wait(100);if(!paused)elapsed+=100;}}
async function announce(b,i){
 text('delegation-name',b.voter_country);text('delegation-number',String(i+1).padStart(2,'0'));text('live-badge-text','VOTING');
 [...quick.children].forEach(x=>x.classList.remove('done'));
 for(const v of b.votes.filter(v=>v.points!==top).sort((a,b)=>a.points-b.points)){
  award(v);[...quick.children].find(x=>Number(x.textContent)===v.points)?.classList.add('done');
  text('delegation-status',v.points+' puan · '+v.country);await delay(1500);
 }
 const v=b.votes.find(v=>v.points===top);
 text('delegation-status','Ve şimdi… '+top+' puan.');await delay(2000);
 text('overlay-giver',b.voter_country+' VERİYOR');text('overlay-points',top);text('overlay-recipient','…');text('overlay-song',top+' puanın sahibi açıklanıyor');overlay.hidden=false;
 await delay(2100);text('overlay-recipient',v.country);text('overlay-song',v.artist+' · '+v.song);await delay(2800);
 overlay.hidden=true;award(v);text('delegation-status',top+' puan · '+v.country);await delay(1500);
}
async function run(){if(running||!entries.length)return;running=true;intro.classList.add('dismissed');$('replay-start').disabled=true;$('replay-pause').disabled=false;
 try{while(idx<ballots.length){await announce(ballots[idx],idx);idx++;progress();if(idx<ballots.length)await delay(1800);}const w=order()[0];text('live-badge-text','FINAL');$('takeover-image').src=w.image_url||'assets/isc157-star.svg';text('takeover-country',w.country);text('takeover-artist',w.artist);text('takeover-song','“'+w.song+'”');text('takeover-points',score.get(w.entry_id).total);await delay(1000);take.hidden=false;$('open-final-results').focus();}
 finally{running=false;$('replay-pause').disabled=true;}
}
function validate(d){
 if(!d?.ok||Number(d.edition_number)!==expected||d.revealed!==true)return false;
 entries=(d.scoreboard||[]).slice().sort((a,b)=>a.running_order-b.running_order);ballots=(d.ballots||[]).slice().sort((a,b)=>a.voter_running_order-b.voter_running_order);
 points=(d.voting_scheme?.points||[]).slice().sort((a,b)=>a.rank-b.rank).map(x=>Number(x.points));top=points[0];
 const ids=new Set(entries.map(e=>e.entry_id)),voters=new Set(),totals=new Map(entries.map(e=>[e.entry_id,0]));
 if(entries.length<2||ids.size!==entries.length||!ballots.length||points.length!==entries.length-1||new Set(points).size!==points.length||points.some(p=>!Number.isFinite(p)))return false;
 for(const b of ballots){if(voters.has(b.voter_slug)||!entries.some(e=>e.country_slug===b.voter_slug)||b.votes.length!==points.length)return false;voters.add(b.voter_slug);const seen=new Set(),used=new Set();
 for(const v of b.votes){if(!ids.has(v.entry_id)||seen.has(v.entry_id)||used.has(v.points)||!points.includes(v.points)||entries.find(e=>e.entry_id===v.entry_id).country_slug===b.voter_slug)return false;seen.add(v.entry_id);used.add(v.points);totals.set(v.entry_id,totals.get(v.entry_id)+v.points);}}
 return entries.every(e=>totals.get(e.entry_id)===e.total_points);
}
async function boot(){try{const response=await fetch(api,{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:'{}',cache:'no-store'});if(!response.ok)throw Error('results unavailable');const data=await response.json();
 if(!data?.ok||Number(data.edition_number)!==expected)throw Error('edition mismatch');
 if(!data.revealed){text('intro-copy','Sonuçlar mühürlü. Resmî açıklama yapılmadan reveal başlatılamaz.');text('live-badge-text','SEALED');return;}
 if(!validate(data))throw Error('invalid official ballots');
 build();text('intro-copy',entries.length+' delegasyon · '+ballots.length+' resmî pusula · Puanlar geldikçe final sıralaması değişecek.');text('replay-progress-label',ballots.length+' delegasyon · resmî oylar');$('intro-start').disabled=false;$('replay-start').disabled=false;$('replay-restart').disabled=false;
 }catch(e){console.error(e);text('intro-copy','Resmî sonuçlar doğrulanamadı. Reveal başlatılmadı.');text('live-badge-text','UNAVAILABLE');}}
$('intro-start').onclick=run;$('replay-start').onclick=run;$('replay-pause').onclick=()=>{paused=!paused;text('replay-pause',paused?'Devam Et':'Duraklat');};$('replay-next').hidden=true;$('replay-restart').onclick=()=>location.reload();$('open-final-results').onclick=()=>location.href='editions/'+expected+'/results.html';
boot();
})();
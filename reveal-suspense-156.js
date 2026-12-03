/* ISC GRAND FINAL — THE DECISION
 Original composition and adaptive broadcast cues.
 Real acoustic instrument samples: VSCO 2 Community Edition, CC0.
 No paid service, external runtime dependency, or copyrighted song recording. */
(()=>{
"use strict";
const AC=window.AudioContext||window.webkitAudioContext;
const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
const button=document.getElementById("reveal-sound"),label=document.getElementById("reveal-sound-label");
if(!button||!label)return;
if(!AC||!Offline){button.disabled=true;label.textContent="SES DESTEKLENMİYOR";return}
const names=["cello-a","cello-b","viola","violin","tremolo","horn","timpani","bass-drum","cymbal","snare"];
const roots={"cello-a":38,"cello-b":38,viola:50,violin:69,tremolo:62,horn:38};
const url=n=>new URL("assets/reveal-orchestra/"+n+".wav",document.baseURI);
let wanted=true;try{wanted=sessionStorage.getItem("isc156Sound")!=="off"}catch(_){}
let ctx,master,bed,cue,source,preparePromise,startPromise,loaded={},finished=false,loading=false,failed=false,active=[];
let currentPhase="idle",suspendedReveal=false;
const bpm=108,beat=60/bpm,bar=beat*4,bars=16,length=bars*bar;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const key=n=>Math.pow(2,n/12);
function update(){
 const on=!!(wanted&&source&&ctx?.state==="running");
 button.setAttribute("aria-pressed",String(on));
 label.textContent=on?"MÜZİK AÇIK":loading&&wanted?"MÜZİK YÜKLENİYOR…":failed?"TEKRAR DENE":"SESİ AÇ";
}
function init(){
 if(ctx)return;
 ctx=new AC();master=ctx.createGain();bed=ctx.createGain();cue=ctx.createGain();
 const limiter=ctx.createDynamicsCompressor();
 limiter.threshold.value=-10;limiter.knee.value=12;limiter.ratio.value=5;limiter.attack.value=.008;limiter.release.value=.19;
 master.gain.value=wanted?.82:0;bed.gain.value=.72;cue.gain.value=.78;
 bed.connect(master);cue.connect(master);master.connect(limiter);limiter.connect(ctx.destination);
 ctx.addEventListener("statechange",update);
}
function decode(data){return new Promise((res,rej)=>{ctx.decodeAudioData(data,res,rej)})}
function inspect(buf){
 let peak=0,first=0;const d=buf.getChannelData(0);for(let i=0;i<d.length;i++)peak=Math.max(peak,Math.abs(d[i]));
 const threshold=peak*.015;while(first<Math.min(d.length-1,buf.sampleRate*.7)&&Math.abs(d[first])<threshold)first++;
 return {buf,offset:Math.max(0,(first-buf.sampleRate*.012)/buf.sampleRate),normal:clamp(.66/Math.max(.025,peak),.65,6)};
}
async function load(){
 const r=await Promise.all(names.map(async n=>{
   const res=await fetch(url(n),{cache:"force-cache"});if(!res.ok)throw Error(n+" sample unavailable");
   return [n,inspect(await decode(await res.arrayBuffer()))];
 }));
 loaded=Object.fromEntries(r);
}
function sample(c,out,note,name,t,d,amp,pan=0,attack=.012,release=.12,rateShift=0,reverse=false){
 const a=loaded[name];if(!a)return null;
 const s=c.createBufferSource(),g=c.createGain();s.buffer=a.buf;
 const rate=roots[name]===undefined?key(rateShift):key(note-roots[name]+rateShift);s.playbackRate.value=rate;
 const available=(a.buf.duration-a.offset)/rate;d=Math.min(d,available-.006);
 if(d<.028)return null;
 const vol=Math.max(.00011,amp*a.normal),end=t+d,att=Math.min(attack,d*.27),rel=Math.min(release,d*.46);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+att);
 if(end-rel>t+att)g.gain.setValueAtTime(vol,end-rel);
 g.gain.exponentialRampToValueAtTime(.0001,end);
 s.connect(g);if(c.createStereoPanner&&pan){const p=c.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(out)}else g.connect(out);
 s.start(t,a.offset);s.stop(end+.005);
 return {s,g};
}
function sub(c,out,n,t,d,amp){
 const o=c.createOscillator(),g=c.createGain();o.frequency.value=440*key(n-69);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.035);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.01);
}
function makeImpulse(c){
 const ir=c.createBuffer(2,Math.ceil(c.sampleRate*1.6),c.sampleRate);let seed=156;
 for(let k=0;k<2;k++){const d=ir.getChannelData(k);for(let i=0;i<d.length;i++){seed=(seed*1664525+1013904223)>>>0;d[i]=(seed/2147483648-1)*Math.pow(1-i/d.length,3.8)}}
 return ir;
}
async function render(){
 const rate=24000,c=new Offline(2,Math.ceil(rate*length),rate);
 const mix=c.createGain(),dry=c.createGain(),wet=c.createGain(),reverb=c.createConvolver();
 dry.gain.value=.9;wet.gain.value=.22;reverb.buffer=makeImpulse(c);mix.connect(dry);dry.connect(c.destination);mix.connect(reverb);reverb.connect(wet);wet.connect(c.destination);
 const play=(n,name,t,d,amp,p=0,a=.012,r=.12,shift=0)=>sample(c,mix,n,name,t,Math.min(d,length-t-.009),amp,p,a,r,shift);
 // A memorable four-note identity and an unresolved dominant return.
 const harmony=[[38,45,50,53],[34,41,46,50],[36,43,48,52],[33,40,45,49],[38,45,50,53],[34,41,46,50],[43,50,55,58],[33,40,45,49]];
 const motif=[62,65,64,69,67,65,64,61];
 for(let b=0;b<bars;b++){
  const t=b*bar,ch=harmony[b%8],build=b>=8?1.12:1;
  // Low orchestral heartbeat, recorded gran cassa and timpani.
  for(const [pos,g] of [[0,.16],[1.5,.075],[2,.12],[3.5,.075]]){
    const q=t+pos*beat;play(0,"bass-drum",q,.77,g,0,.006,.32);sub(c,mix,ch[0]-12,q,.36,.028);
  }
  play(0,"timpani",t,1.15,.13*build,-.15,.009,.45);
  if(b%2)play(0,"timpani",t+3*beat,.65,.10,.18,.008,.32,2);
  // Two independent low string sections alternate recorded articulations.
  const low=[ch[0],ch[0],ch[1],ch[0],ch[0],ch[2],ch[1],ch[0]];
  for(let i=0;i<8;i++){
   const q=t+i*beat/2,accent=i%4===0?1.25:1;
   play(low[i],i%2?"cello-b":"cello-a",q,beat*.44,.18*accent*build,-.27,.009,.075);
   if(i%2===1||b>=8)play(ch[2]+(i%4===3?7:0),"viola",q+.018,beat*.39,.085*build,.32,.009,.075);
   if(i%4===2)play(0,"snare",q,.18,.032,.37,.004,.08);
  }
  // Recorded bowed tremolo and horn provide the suspense's long arc.
  play(ch[3]+12,"tremolo",t+.02,bar*.96,.105*build,-.48,.28,.36);
  play(ch[2]+12,"tremolo",t+beat*.43,bar-beat*.48,.055*build,.48,.4,.42);
  if(b%2===0)play(ch[1],"horn",t+.12,bar*.88,.068,.05,.24,.45);
  const m=motif[b%8];
  play(m,"violin",t+beat*1.25,beat*.76,.093*build,.52,.014,.18);
  play(m-2,"violin",t+beat*2.75,beat*.52,.067,.52,.014,.14);
  if(b%4===3){for(let i=0;i<4;i++)play(0,"snare",t+beat*(3+i*.25),.12,.035+i*.013,.16,.004,.07);play(0,"cymbal",t+beat*3.5,.28,.035,0,.01,.14);}
 }
 const buffer=await c.startRendering();let peak=0;
 for(let k=0;k<buffer.numberOfChannels;k++){const d=buffer.getChannelData(k);for(let i=0;i<d.length;i++)peak=Math.max(peak,Math.abs(d[i]))}
 const scale=Math.min(2,.88/Math.max(peak,.001));
 for(let k=0;k<buffer.numberOfChannels;k++){const d=buffer.getChannelData(k);for(let i=0;i<d.length;i++)d[i]*=scale;const n=160;for(let i=0;i<n;i++){d[i]*=i/n;d[d.length-1-i]*=i/n}}
 return buffer;
}
function prepare(){
 if(preparePromise)return preparePromise;
 init();loading=true;failed=false;update();
 preparePromise=load().then(render).catch(e=>{preparePromise=null;failed=true;throw e}).finally(()=>{loading=false;update()});
 return preparePromise;
}
function start(){
 if(!wanted)return Promise.resolve();
 if(startPromise)return startPromise;
 try{init();const resume=ctx.resume();startPromise=Promise.all([resume,prepare()]).then(([,buf])=>{
   if(!source){source=ctx.createBufferSource();source.buffer=buf;source.loop=true;source.connect(bed);source.start()}
   master.gain.setTargetAtTime(wanted?.82:0,ctx.currentTime,.08);update();
 }).catch(e=>{failed=true;console.warn("ISC orchestral soundtrack:",e);update()}).finally(()=>{startPromise=null});return startPromise}
 catch(e){failed=true;update();return Promise.resolve()}
}
function setSound(v){
 wanted=v;try{sessionStorage.setItem("isc156Sound",v?"on":"off")}catch(_){}
 if(ctx&&master)master.gain.setTargetAtTime(v?.82:0,ctx.currentTime,.08);
 if(v)start();else update();
}
button.addEventListener("click",()=>setSound(!(wanted&&(source||startPromise))));
document.addEventListener("click",e=>{if(e.target.closest?.("#intro-start,#replay-start")&&wanted)start()},{capture:true});
function clear(){
 if(!ctx)return;const t=ctx.currentTime;
 for(const v of active){if(!v)continue;try{v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(.0001,t,.025);v.s.stop(t+.12)}catch(_){}}
 active=[];
}
function cuePlay(n,name,t,d,amp,p=0,a=.012,r=.12,shift=0){active.push(sample(ctx,cue,n,name,t,d,amp,p,a,r,shift))}
function gain(v,tc=.15){if(!ctx)return;const t=ctx.currentTime;bed.gain.cancelScheduledValues(t);bed.gain.setTargetAtTime(v,t,tc)}
function phase(name){
 currentPhase=name;if(!ctx||!source||!wanted||ctx.state!=="running")return;
 clear();const t=ctx.currentTime+.02;
 if(name==="tension"){
  gain(.43,.4); // leave space for an explicit four-and-a-half-second crescendo
  for(let j=0;j<3;j++){const q=t+j*.84;cuePlay(62+j,"tremolo",q,4.48-j*.84,.11+j*.065,j%2?.43:-.43,.5,.15)}
  cuePlay(49,"horn",t+.25,4.1,.19,.1,1.65,.25);
  for(let i=0;i<14;i++){const q=t+4.2*(1-Math.pow(1-i/14,1.7));cuePlay(0,"snare",q,.12,.05+i*.012,-.15,.004,.06);if(i%3===0)cuePlay(0,"timpani",q,.35,.11+i*.013,.12,.008,.15)}
 }else if(name==="twelve"){
  gain(.19,.045);cuePlay(0,"bass-drum",t,1.1,.39,0,.004,.45);
  cuePlay(0,"timpani",t,1.4,.34,-.2,.006,.55);cuePlay(0,"cymbal",t+.02,.8,.18,.24,.005,.4);
  for(const [n,p] of [[38,-.35],[50,.2],[57,-.2],[62,.4]])cuePlay(n,"horn",t+.015,1.22,.18,p,.045,.4);
  bed.gain.setTargetAtTime(.72,t+1.4,.42);
 }else if(name==="final"){
  finished=true;gain(.13,.08);cuePlay(0,"bass-drum",t,1.5,.42,0,.006,.55);cuePlay(0,"cymbal",t,1.2,.23,.25,.005,.5);
  for(const [n,i] of [[50,0],[57,1],[62,2],[66,3],[69,4],[74,5]]){
   cuePlay(n,"horn",t+i*.10,3.4-i*.1,.20,(i-2)*.12,.06,.6);
   cuePlay(n+12,"tremolo",t+.16+i*.07,2.6,.075,(i-2)*.12,.22,.6);
  }
  for(let i=0;i<4;i++)cuePlay(0,"timpani",t+i*.22,.55,.18+i*.025,-.18,.007,.3);
  bed.gain.setTargetAtTime(.36,t+3.6,.8);
 }else gain(finished?.36:.72,.35);
}
const overlay=document.getElementById("twelve-overlay"),recipient=document.getElementById("overlay-recipient"),winner=document.getElementById("winner-takeover"),status=document.getElementById("delegation-status");
let prevSuspense=false,lastRecipient="",prevWinner=false;
new MutationObserver(()=>{
 const suspense=!!status&&status.textContent.includes("Ve şimdi");
 if(suspense&&!prevSuspense&&!suspendedReveal)phase("tension");prevSuspense=suspense;
 const val=overlay&&!overlay.hidden&&recipient?recipient.textContent.trim():"";
 if(val&&val!=="…"&&val!=="—"&&val!==lastRecipient&&!suspendedReveal)phase("twelve");lastRecipient=val;
 const w=!!winner&&!winner.hidden;if(w&&!prevWinner)phase("final");prevWinner=w;
}).observe(document.getElementById("vote-replay"),{subtree:true,attributes:true,attributeFilter:["hidden"],childList:true,characterData:true});
document.getElementById("replay-pause")?.addEventListener("click",()=>{suspendedReveal=!suspendedReveal;if(suspendedReveal){clear();gain(.45)}else if(prevSuspense&&(!lastRecipient||lastRecipient==="…"))phase("tension");else gain(finished?.36:.72)});
update();
// Prefetch audio bytes and render while the visitor is on the intro, without playing.
// The browser still requires a real user gesture for audible playback.
if(wanted){try{prepare().catch(()=>{})}catch(_){}}
})();
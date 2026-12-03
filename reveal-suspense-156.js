/* ISC 156 — Behind the Scoreboard.
   Original instrumental score generated locally by Web Audio. No external media,
   licensed recordings or autoplay bypass. Music loops independently of reveal. */
(()=>{
"use strict";
const AC=window.AudioContext||window.webkitAudioContext;
const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
const button=document.getElementById("reveal-sound"),label=document.getElementById("reveal-sound-label");
if(!button||!label)return;
if(!AC||!Offline){button.disabled=true;label.textContent="SES DESTEKLENMİYOR";return;}
let wanted=true;
try{wanted=sessionStorage.getItem("isc156Sound")!=="off"}catch(_){}
let ctx,master,bed,cues,source,renderPromise,starting=false,ready=false,finished=false;
const bpm=104,beat=60/bpm,bars=8,length=bars*4*beat;
const hz=m=>440*Math.pow(2,(m-69)/12);
function display(){
 const on=!!(wanted&&source&&ctx&&ctx.state==="running");
 button.setAttribute("aria-pressed",String(on));
 label.textContent=on?"MÜZİK AÇIK":starting&&wanted?"YÜKLENİYOR…":"SESİ AÇ";
}
function init(){
 if(ctx)return;
 ctx=new AC();master=ctx.createGain();bed=ctx.createGain();cues=ctx.createGain();
 const comp=ctx.createDynamicsCompressor();
 comp.threshold.value=-20;comp.knee.value=20;comp.ratio.value=3;comp.attack.value=.012;comp.release.value=.22;
 master.gain.value=wanted?.84:0;bed.gain.value=.82;cues.gain.value=.8;
 bed.connect(master);cues.connect(master);master.connect(comp);comp.connect(ctx.destination);
 ctx.addEventListener("statechange",display);
}
function tone(c,out,n,t,d,amp,type="triangle",cut=1600,attack=.018,pan=0,detune=0){
 if(t+d>length&&c!==ctx)d=length-t-.004;
 if(d<=.03)return;
 const o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();
 o.type=type;o.frequency.value=hz(n);o.detune.value=detune;f.type="lowpass";f.frequency.value=cut;f.Q.value=.3;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),t+Math.min(attack,d*.34));g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(f);f.connect(g);
 if(c.createStereoPanner&&pan){const p=c.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(out)}else g.connect(out);
 o.start(t);o.stop(t+d+.005);
}
function drum(c,out,t,amp,freq=76,d=.34){
 const o=c.createOscillator(),g=c.createGain();o.type="sine";
 o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(36,t+d*.7);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.01);
}
function noise(c,out,buffer,t,d,amp,cut,pan=0){
 if(t+d>length&&c!==ctx)d=length-t-.004;
 if(d<=.025)return;
 const n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=buffer;
 f.type="highpass";f.frequency.value=cut;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 n.connect(f);f.connect(g);if(c.createStereoPanner&&pan){const p=c.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(out)}else g.connect(out);
 n.start(t,0,d);n.stop(t+d+.005);
}
async function renderScore(){
 const rate=32000,c=new Offline(2,Math.ceil(rate*length),rate);
 const sum=c.createGain(),dry=c.createGain(),wet=c.createGain(),verb=c.createConvolver();
 sum.gain.value=.86;dry.gain.value=.83;wet.gain.value=.23;sum.connect(dry);dry.connect(c.destination);sum.connect(verb);verb.connect(wet);wet.connect(c.destination);
 let seed=156;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 const impulse=c.createBuffer(2,rate*2,rate);for(let k=0;k<2;k++){let d=impulse.getChannelData(k);for(let i=0;i<d.length;i++)d[i]=(rnd()*2-1)*Math.pow(1-i/d.length,3.8)*.25;}verb.buffer=impulse;
 const noiseBuf=c.createBuffer(1,rate,rate),nd=noiseBuf.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=rnd()*2-1;
 function strings(n,t,d,amp,pan,cut=1300,attack=.16){
   d=Math.min(d,length-t-.015);if(d<.06)return;
   const bus=c.createGain(),lp=c.createBiquadFilter(),bp=c.createBiquadFilter(),vib=c.createOscillator(),vg=c.createGain(),p=c.createStereoPanner?c.createStereoPanner():null;
   lp.type="lowpass";lp.frequency.setValueAtTime(cut*.58,t);lp.frequency.linearRampToValueAtTime(cut,t+d*.62);lp.Q.value=.65;
   bp.type="peaking";bp.frequency.value=780;bp.Q.value=.8;bp.gain.value=3;
   bus.gain.setValueAtTime(.0001,t);bus.gain.exponentialRampToValueAtTime(amp,t+Math.min(attack,d*.25));bus.gain.setValueAtTime(amp,t+d*.63);bus.gain.exponentialRampToValueAtTime(.0001,t+d);
   vib.frequency.value=5.1+rnd()*.9;vg.gain.value=7;vib.connect(vg);
   for(const det of [-9,0,8]){const o=c.createOscillator(),g=c.createGain();o.type="sawtooth";o.frequency.value=hz(n);o.detune.value=det;g.gain.value=det===0?.42:.27;vg.connect(o.detune);o.connect(g);g.connect(lp);o.start(t);o.stop(t+d+.008);}
   vib.start(t);vib.stop(t+d+.008);lp.connect(bp);bp.connect(bus);if(p){p.pan.value=pan;bus.connect(p);p.connect(sum)}else bus.connect(sum);
 }
 // D pedal with a chromatic upper voice. Never resolve to a bright pop chord.
 const harmony=[[50,53,57,61],[50,53,58,62],[50,52,55,61],[50,53,56,60],[50,53,57,61],[50,53,58,63],[50,54,57,60],[50,52,55,61]];
 for(let bar=0;bar<bars;bar++){
   const t=bar*4*beat,h=harmony[bar%8],lift=bar%8>=4?1.17:1;
   // Unbroken low drone, dissonant cellos and distant trembling violins.
   tone(c,sum,26,t,4*beat-.015,.115,"sine",140,.10);
   strings(38,t,4*beat-.025,.095,-.25,460,.19);
   strings(h[1],t,4*beat-.035,.043*lift,.44,960,.35);
   strings(h[3]+12,t,4*beat-.035,.025*lift,-.55,1900,.43);
   if(bar%4>=2)strings(h[2]+12,t+beat,3*beat-.04,.020,.46,2100,.50);
   // Repeating close, urgent low-string figure, with accented semitone strikes.
   const notes=[38,38,h[0],38,39,38,h[1],38,38,h[0],38,39,38,h[2],38,38];
   for(let i=0;i<16;i++){
     const q=t+i*beat/4;
     if(i%4===0||i===6||i===14){tone(c,sum,38,q,beat*.34,.070,"triangle",440,.012);drum(c,sum,q,.13*(i%4===0?1:.66),i%8===0?79:61,.24);}
     strings(notes[i],q,beat*.21,(i%4===0?.066:.033)*lift,i%2?.27:-.27,1200,.019);
     if(i%4===2||i%4===3)noise(c,sum,noiseBuf,q,.032,.012,3800,i%2?.5:-.5);
     if(i%8===4)tone(c,sum,74-(bar%4),q,.28,.025,"sine",2600,.018,.4);
   }
   if(bar%2===1){drum(c,sum,t+3*beat,.17,93,.36);noise(c,sum,noiseBuf,t+3*beat,.45,.025,1100);}
   if(bar%4===3){for(let i=0;i<6;i++)drum(c,sum,t+2.5*beat+i*beat/4,.045+i*.012,87+i*4,.13);}
 }
 const rendered=await c.startRendering();
 // Level normalization plus short ramps for a click-free loop.
 let peak=0;for(let k=0;k<rendered.numberOfChannels;k++){const d=rendered.getChannelData(k);for(let i=0;i<d.length;i++)peak=Math.max(peak,Math.abs(d[i]));}
 const scale=Math.min(2.5,.86/Math.max(.001,peak));for(let k=0;k<rendered.numberOfChannels;k++){const d=rendered.getChannelData(k),n=220;for(let i=0;i<d.length;i++)d[i]*=scale;for(let i=0;i<n;i++){d[i]*=i/n;d[d.length-1-i]*=i/n;}}
 return rendered;
}
async function start(){
 if(!wanted||starting)return;
 try{
   init();starting=true;display();
   const resume=ctx.resume(); // invoked synchronously from the activation event
   if(!renderPromise)renderPromise=renderScore().catch(e=>{renderPromise=null;throw e});
   await resume;const buffer=await renderPromise;
   if(!source){source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(bed);source.start();ready=true}
   master.gain.setTargetAtTime(wanted?.84:0,ctx.currentTime,.09);
 }catch(e){console.warn("ISC reveal audio:",e)}
 finally{starting=false;display()}
}
function setWanted(v){
 wanted=v;try{sessionStorage.setItem("isc156Sound",v?"on":"off")}catch(_){}
 if(ctx&&master)master.gain.setTargetAtTime(v?.84:0,ctx.currentTime,.08);
 if(v){if(ctx&&source){ctx.resume().catch(()=>{});display()}else start()}else display();
}
button.addEventListener("click",()=>setWanted(!(wanted&&(ready||starting))));
function unlock(e){if(!wanted||e.target.closest?.("#reveal-sound"))return;if(!source)start();else if(ctx.state!=="running")ctx.resume().catch(()=>{});}
document.addEventListener("pointerdown",unlock,{passive:true,capture:true});
document.addEventListener("keydown",unlock,{capture:true});
document.addEventListener("click",e=>{if(e.target.closest?.("#intro-start,#replay-start")&&wanted){if(!source)start();else ctx.resume().catch(()=>{})}},{capture:true});
let risers=[];
function clearRiser(){
 if(!ctx)return;const t=ctx.currentTime;
 for(const r of risers){try{r.g.gain.cancelScheduledValues(t);r.g.gain.setTargetAtTime(.0001,t,.04);r.o.stop(t+.2)}catch(_){}}
 risers=[];
}
function tension(){
 if(!ctx||!source||!wanted||ctx.state!=="running")return;
 clearRiser();const t=ctx.currentTime+.015,d=4.45;
 bed.gain.cancelScheduledValues(t);bed.gain.setTargetAtTime(.96,t,.65);
 for(const [n,pan] of [[50,-.35],[61,.35],[74,-.5],[75,.5]]){
   const o=ctx.createOscillator(),g=ctx.createGain(),lp=ctx.createBiquadFilter();
   o.type="sawtooth";o.frequency.setValueAtTime(hz(n),t);o.frequency.exponentialRampToValueAtTime(hz(n+3),t+d);
   lp.type="lowpass";lp.frequency.setValueAtTime(380,t);lp.frequency.exponentialRampToValueAtTime(2700,t+d);
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.063,t+d*.86);g.gain.exponentialRampToValueAtTime(.0001,t+d);
   o.connect(lp);lp.connect(g);if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(cues)}else g.connect(cues);
   o.start(t);o.stop(t+d+.02);risers.push({o,g});
 }
 for(let i=0;i<12;i++){const q=t+4.15*(1-Math.pow(1-i/12,1.65));drum(ctx,cues,q,.09+i*.009,70+i*4,.12);}
}
function sting(kind){
 if(!ctx||!wanted||!source||ctx.state!=="running")return;
 clearRiser();const t=ctx.currentTime+.02;
 bed.gain.cancelScheduledValues(t);bed.gain.setTargetAtTime(.18,t,.035);
 if(kind==="twelve"){
   // Impact, not a cheerful notification: sub hit and short dark brass chord.
   drum(ctx,cues,t,.36,120,.65);tone(ctx,cues,26,t,.8,.19,"sine",220,.012);
   [38,50,53,57,62].forEach((n,i)=>tone(ctx,cues,n,t+i*.018,1.05,.067,"sawtooth",1100,.022,(i-2)*.17));
   bed.gain.setTargetAtTime(.82,t+1.02,.38);
 }else if(kind==="final"){
   finished=true;drum(ctx,cues,t,.34,112,.6);
   [38,50,57,62,66,69,74].forEach((n,i)=>tone(ctx,cues,n,t+i*.055,2.8,.065,"sawtooth",1400,.08,(i-3)*.11));
   [62,66,69,74].forEach((n,i)=>tone(ctx,cues,n,t+.6+i*.13,2.2,.045,"triangle",3600,.045));
   bed.gain.setTargetAtTime(.45,t+3.0,.7);
 }else{bed.gain.setTargetAtTime(finished?.45:.82,t+.65,.35)}
}
const overlay=document.getElementById("twelve-overlay"),recipient=document.getElementById("overlay-recipient"),leader=document.getElementById("leader-flash"),winner=document.getElementById("winner-takeover");
let lastRecipient="",wasLeader=false,wasWinner=false,wasTension=false;const status=document.getElementById("delegation-status");
new MutationObserver(()=>{
 const suspense=!!status&&status.textContent.includes("Ve şimdi");if(suspense&&!wasTension)tension();wasTension=suspense;
 const value=overlay&&!overlay.hidden&&recipient?recipient.textContent.trim():"";
 if(value&&value!=="…"&&value!=="—"&&value!==lastRecipient)sting("twelve");lastRecipient=value;
 if(leader&&!leader.hidden&&!wasLeader)sting("leader");wasLeader=!!leader&&!leader.hidden;
 if(winner&&!winner.hidden&&!wasWinner)sting("final");wasWinner=!!winner&&!winner.hidden;
}).observe(document.getElementById("vote-replay"),{subtree:true,attributes:true,attributeFilter:["hidden"],childList:true,characterData:true});
display();
// Browser autoplay policies may prevent playback until the first click.
// Do not block the reveal or display an artificial playing state.
if(wanted&&navigator.userActivation?.hasBeenActive)start();
})();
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
const bpm=112,beat=60/bpm,bars=16,length=bars*4*beat;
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
 master.gain.value=wanted?.65:0;bed.gain.value=.58;cues.gain.value=.64;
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
 const rate=24000,c=new Offline(2,Math.ceil(rate*length),rate);
 const sum=c.createGain();sum.gain.value=.8;sum.connect(c.destination);
 const noiseBuf=c.createBuffer(1,rate,rate),nd=noiseBuf.getChannelData(0);let seed=156;
 for(let i=0;i<nd.length;i++){seed=(seed*1664525+1013904223)>>>0;nd[i]=seed/2147483648-1}
 // D minor, B-flat, G minor, A suspended/dominant; eight-bar motifs vary twice.
 const chords=[[38,50,57,62,65],[34,46,53,58,62],[43,55,62,67,70],[33,45,52,57,64],[38,50,57,62,65],[34,46,53,58,62],[36,48,55,60,64],[33,45,52,57,61]];
 const arp=[0,1,2,1,3,2,1,2],pattern=[0,0,1,0,2,0,1,2];
 for(let bar=0;bar<bars;bar++){
   const t=bar*4*beat,ch=chords[bar%8],intensity=bar>=8?1.12:1;
   // Sustained low strings with detuned voices and a restrained high harmonic bed.
   for(let k=1;k<ch.length;k++){
     const p=(k%2?-.42:.42);
     tone(c,sum,ch[k],t+.016*k,4*beat-.06,.017*intensity,"triangle",620,.29,p,-5);
     tone(c,sum,ch[k],t+.024*k,4*beat-.09,.012*intensity,"sawtooth",790,.35,-p,5);
   }
   // Tight heartbeat bass, rhythmic string ostinato and glassy upper plucks.
   for(let step=0;step<8;step++){
     const q=t+step*beat/2;
     if(step===0||step===3||step===4||step===6){
       tone(c,sum,ch[0],q,beat*.63,.105,"sine",240,.025);
       tone(c,sum,ch[0]+12,q,beat*.42,.027,"triangle",480,.012);
     }
     tone(c,sum,ch[1+pattern[step]],q,beat*.32,.038*intensity,"sawtooth",1350,.012,step%2?.22:-.22);
     if(step%2===1)tone(c,sum,ch[1+arp[step]]+12,q,beat*.78,.023,"triangle",2500,.012,step%4===1?-.52:.52);
     if(step!==0&&step!==4)noise(c,sum,noiseBuf,q,.035,.013,5200,step%2?.4:-.4);
   }
   drum(c,sum,t,.145,86,.32);drum(c,sum,t+2*beat,.12,72,.27);
   if(bar%4===3){drum(c,sum,t+3*beat,.09,98,.18);drum(c,sum,t+3.5*beat,.085,115,.15);noise(c,sum,noiseBuf,t+3*beat,.46,.022,2700)}
   // A sparse original high-register motif rather than a repetitive single tone.
   if(bar%2===0){tone(c,sum,ch[4]+12,t+beat*1.5,beat*1.5,.022,"sine",3800,.08,-.3);tone(c,sum,ch[3]+12,t+beat*2.5,beat*1.35,.015,"triangle",2200,.08,.3)}
 }
 const rendered=await c.startRendering();
 // Very short endpoint ramps prevent a click without creating an audible break.
 for(let k=0;k<rendered.numberOfChannels;k++){const d=rendered.getChannelData(k),n=Math.min(160,d.length/2);for(let i=0;i<n;i++){d[i]*=i/n;d[d.length-1-i]*=i/n}}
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
   master.gain.setTargetAtTime(wanted?.65:0,ctx.currentTime,.09);
 }catch(e){console.warn("ISC reveal audio:",e)}
 finally{starting=false;display()}
}
function setWanted(v){
 wanted=v;try{sessionStorage.setItem("isc156Sound",v?"on":"off")}catch(_){}
 if(ctx&&master)master.gain.setTargetAtTime(v?.65:0,ctx.currentTime,.08);
 if(v){if(ctx&&source){ctx.resume().catch(()=>{});display()}else start()}else display();
}
button.addEventListener("click",()=>setWanted(!(wanted&&(ready||starting))));
function unlock(e){if(!wanted||e.target.closest?.("#reveal-sound"))return;if(!source)start();else if(ctx.state!=="running")ctx.resume().catch(()=>{});}
document.addEventListener("pointerdown",unlock,{passive:true,capture:true});
document.addEventListener("keydown",unlock,{capture:true});
document.addEventListener("click",e=>{if(e.target.closest?.("#intro-start,#replay-start")&&wanted){if(!source)start();else ctx.resume().catch(()=>{})}},{capture:true});
function sting(kind){
 if(!ctx||!wanted||!source||ctx.state!=="running")return;
 const t=ctx.currentTime+.025;
 bed.gain.cancelScheduledValues(t);bed.gain.setTargetAtTime(.27,t,.075);
 if(kind==="twelve"){
   drum(ctx,cues,t,.19,105,.45);
   [50,57,62,65,69].forEach((n,i)=>tone(ctx,cues,n,t+i*.08,1.12,.055,"triangle",2300,.02,(i-2)*.12));
   bed.gain.setTargetAtTime(.58,t+1.5,.4);
 }else if(kind==="final"){
   finished=true;drum(ctx,cues,t,.24,112,.58);
   [50,57,62,66,69,74].forEach((n,i)=>tone(ctx,cues,n,t+i*.105,2.8,.075,"triangle",3300,.035,(i-2)*.1));
   [62,66,69,74].forEach((n,i)=>tone(ctx,cues,n,t+.7+i*.13,2.2,.035,"sine",4000,.045));
   bed.gain.setTargetAtTime(.39,t+3.1,.7);
 }else{[57,62,65,69].forEach((n,i)=>tone(ctx,cues,n,t+i*.06,.54,.043,"triangle",2400,.012));bed.gain.setTargetAtTime(finished?.39:.58,t+.8,.35)}
}
const overlay=document.getElementById("twelve-overlay"),recipient=document.getElementById("overlay-recipient"),leader=document.getElementById("leader-flash"),winner=document.getElementById("winner-takeover");
let lastRecipient="",wasLeader=false,wasWinner=false;
new MutationObserver(()=>{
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
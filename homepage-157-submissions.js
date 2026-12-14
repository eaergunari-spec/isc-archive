(() => {
  'use strict';
  const url='https://knwvnbfqnccjiezprrme.supabase.co/rest/v1/rpc/isc_public_submission_context';
  const key='sb_publishable_Zw8H9mMmUop7wkYNKtZB3Q_7dM1QHut';
  const set=(selector,value)=>document.querySelectorAll(selector).forEach(el=>{if(el.textContent!==value)el.textContent=value;});
  let closesAt=null,open=false,valid=false;
  function render(){
    const expired=closesAt && Date.now()>=Date.parse(closesAt);
    const active=valid && open && !expired;
    set('[data-entry-state]',valid?(active?'SUBMISSIONS OPEN':'SUBMISSIONS CLOSED'):'STATUS UNAVAILABLE');
    set('[data-entry-cta]',active?'SUBMIT YOUR SONG ↗':'OFFICIAL ENTRY DESK ↗');
    set('[data-entry-deadline]',valid?(closesAt?new Intl.DateTimeFormat('tr-TR',{timeZone:'Europe/Istanbul',dateStyle:'medium',timeStyle:'short'}).format(new Date(closesAt))+' TSİ':'Henüz açıklanmadı'):'Başvuru masasından kontrol et');
    document.querySelectorAll('[data-entry-step]').forEach(el=>el.dataset.open=String(active));
    document.querySelectorAll('.ribbon .status-dot').forEach(el=>el.hidden=!active);
  }
  async function refresh(){
    try{
      const response=await fetch(url,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({p_edition_number:157}),cache:'no-store'});
      if(!response.ok)throw Error('request failed');
      const data=await response.json();
      if(!data?.ok||data.edition?.edition_number!==157)throw Error('edition mismatch');
      const eligible=(data.participation||[]).filter(x=>x.status==='participating').length;
      if(eligible) set('[data-entry-count]',String(data.submissions?.received??0)+' / '+eligible);
      open=Boolean(data.submissions?.open);closesAt=data.submissions?.closes_at||null;valid=true;
    }catch(_){valid=false;}
    render();
  }
  refresh();setInterval(refresh,60000);setInterval(()=>{if(valid&&closesAt&&Date.now()>=Date.parse(closesAt))render();},1000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
})();
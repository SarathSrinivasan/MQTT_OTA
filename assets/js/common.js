
(() => {
 const $=id=>document.getElementById(id);
 const stamp=()=>new Date().toLocaleTimeString();
 window.TBLog={
  write(msg){const el=$('log');if(!el)return;el.textContent+=`\n[${stamp()}] ${msg}`;el.scrollTop=el.scrollHeight;},
  clear(){const el=$('log');if(el)el.textContent='Console cleared.';}
 };
 window.tbToast=msg=>{const el=$('toast');if(!el)return;el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2400)};
 document.addEventListener('DOMContentLoaded',()=>{
  $('clearLog')?.addEventListener('click',()=>TBLog.clear());
  $('clearLog2')?.addEventListener('click',()=>TBLog.clear());
  const cfg=TBSettings.load();
  $('profileDevice') && ($('profileDevice').textContent=cfg.deviceId);
  $('profileBroker') && ($('profileBroker').textContent=`${cfg.host}:${cfg.port}`);
 });
})();

(() => {
 const KEY='testingBootloader.transferHistory.v1';
 const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return[]}};
 const record=item=>{const rows=read();rows.unshift({id:`OTA-${Date.now()}-${Math.random().toString(16).slice(2,6)}`,...item,completedAt:new Date().toISOString()});localStorage.setItem(KEY,JSON.stringify(rows.slice(0,2000)));document.dispatchEvent(new CustomEvent('tb:history-updated'));};
 window.TBHistory={read,record};
 document.addEventListener('DOMContentLoaded',()=>{
  const body=document.getElementById('historyRows');if(!body)return;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function render(){const rows=read();body.innerHTML=rows.length?rows.map(r=>`<tr><td>${esc(new Date(r.completedAt).toLocaleString())}</td><td>${esc(r.method)}</td><td>${esc(r.deviceId)}</td><td>${esc(r.fileName)}</td><td>${Number(r.bytes||0).toLocaleString()}</td><td>${esc(r.crc32||'—')}</td><td>${esc(r.duration||'—')}</td><td>${esc(r.result)}</td><td>${esc(r.evidence||'')}</td></tr>`).join(''):'<tr><td colspan="9">No transfer records yet. Completed or failed OTA attempts will appear here.</td></tr>';}
  render();document.addEventListener('tb:history-updated',render);
  document.getElementById('exportHistory')?.addEventListener('click',()=>{const rows=read(),headers=['Record ID','Completed at','Method','Device ID','BIN filename','Bytes','CRC32','Duration','Result','Evidence'];const data=rows.map(r=>[r.id,r.completedAt,r.method,r.deviceId,r.fileName,r.bytes,r.crc32,r.duration,r.result,r.evidence]);const csv=[headers,...data].map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\r\n');if(window.XLSX){const ws=XLSX.utils.aoa_to_sheet([headers,...data]);const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'OTA History');XLSX.writeFile(wb,`OTA_transfer_history_${new Date().toISOString().slice(0,10)}.xlsx`)}else{const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`OTA_transfer_history_${new Date().toISOString().slice(0,10)}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}});
  document.getElementById('clearHistory')?.addEventListener('click',()=>{if(confirm('Delete all locally stored transfer history?')){localStorage.removeItem(KEY);render();}});
 });
})();

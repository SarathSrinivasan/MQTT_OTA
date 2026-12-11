
(() => {
 const $=id=>document.getElementById(id);
 document.addEventListener('DOMContentLoaded',()=>{
  const c=TBSettings.load();
  const mqttLive=$('connectivityLiveConsole'),usartLive=$('connectivityUsartConsole');
  const transport=$('consoleTransport'),count=$('consoleLineCount'),title=$('connectivityConsoleTitle'),description=$('connectivityConsoleDescription');
  let activeMode='mqtt';
  function appendTo(el,message,source){if(!el)return;const stamp=new Date().toLocaleString();el.textContent+=`\n[${stamp}] [${source}] ${String(message).replace(/[\r\n]+/g,' ')}`;const rows=el.textContent.split('\n');if(rows.length>1500)el.textContent=rows.slice(-1500).join('\n');el.scrollTop=el.scrollHeight;}
  function consoleWrite(message,source='SYSTEM'){appendTo(source==='USART'?usartLive:mqttLive,message,source);updateCount();}
  function updateCount(){const el=activeMode==='usart'?usartLive:mqttLive;if(count&&el)count.textContent=`${el.textContent.split('\n').length} lines`;}
  function showConfig(mode){activeMode=mode;const grid=document.querySelector('.connectivity-grid'),up=$('usartConnectivity');if(grid)grid.hidden=mode!=='mqtt';if(up)up.hidden=mode!=='usart';document.querySelectorAll('[data-cfg-tab]').forEach(b=>b.classList.toggle('active',b.dataset.cfgTab===mode));if(mqttLive)mqttLive.hidden=mode!=='mqtt';if(usartLive)usartLive.hidden=mode!=='usart';if(title)title.textContent=mode==='mqtt'?'MQTT live console':'USART live console';if(description)description.textContent=mode==='mqtt'?'Broker events and device status messages appear here with timestamps.':'USB-UART receive data and serial connection errors appear here with timestamps.';if(transport)transport.textContent=mode==='mqtt'?'MQTT console · waiting for connection':($('serialConnection')?.textContent||'USART console · disconnected');updateCount();}
  window.TBConnectivityLog=consoleWrite;
  document.addEventListener('tb:mqtt-log',e=>consoleWrite(e.detail,'MQTT'));
  document.addEventListener('tb:serial-log',e=>consoleWrite(e.detail.text,'USART'));
  document.addEventListener('tb:mqtt-state',e=>{if(activeMode==='mqtt'&&transport)transport.textContent=e.detail.connected?'MQTT console · connected':'MQTT console · disconnected'});
  $('clearConnectivityConsole')?.addEventListener('click',()=>{const el=activeMode==='usart'?usartLive:mqttLive;if(el)el.textContent='[SYSTEM] Console cleared.';updateCount()});
  $('downloadConnectivityConsole')?.addEventListener('click',()=>{const el=activeMode==='usart'?usartLive:mqttLive;const blob=new Blob([el?.textContent||''],{type:'text/plain'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`${activeMode}-connectivity-log-${new Date().toISOString().replace(/[:.]/g,'-')}.txt`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)});
  if('serial' in navigator){navigator.serial.addEventListener('connect',()=>consoleWrite('USB serial adapter detected. Refresh adapter list to select it.','USART'));navigator.serial.addEventListener('disconnect',()=>consoleWrite('USB serial adapter disconnected.','USART'));}
  const main=document.querySelector('.main'),usartPanel=$('usartConnectivity');
  if(main&&usartPanel){
   const panels=[...main.querySelectorAll(':scope > .panel')].filter(x=>x!==usartPanel&&!x.classList.contains('connectivity-console-panel'));
   const mqttGrid=document.createElement('div');mqttGrid.className='connectivity-grid';panels.forEach(x=>mqttGrid.appendChild(x));
   const tabs=document.createElement('div');tabs.className='connectivity-tabs';tabs.innerHTML='<button type="button" data-cfg-tab="mqtt" class="active">MQTT connectivity</button><button type="button" data-cfg-tab="usart">USART connectivity</button>';
   const workspace=document.createElement('div');workspace.className='connectivity-workspace';const left=document.createElement('div');left.className='connectivity-controls';const right=$('connectivityConsolePanel');right.classList.add('connectivity-console-side');
   main.insertBefore(workspace,right);workspace.append(left,right);left.append(tabs,mqttGrid,usartPanel);usartPanel.classList.add('connectivity-usart-panel');
   tabs.addEventListener('click',e=>{const b=e.target.closest('[data-cfg-tab]');if(b)showConfig(b.dataset.cfgTab)});
   showConfig('mqtt');
  }
  for(const [k,v] of Object.entries(c)){const e=$('cfg_'+k);if(e){if(e.type==='checkbox')e.checked=!!v;else e.value=v}}
  function read(){
   const n={...TBSettings.load()};
   for(const k of Object.keys(n)){const e=$('cfg_'+k);if(e)n[k]=e.type==='checkbox'?e.checked:e.value.trim()}
   if(!n.host||!n.port||!n.path||!n.deviceId||!n.rxTopic||!n.statusTopic)throw Error('Host, port, path, Device ID and both topics are required.');
   if(!/^\d+$/.test(n.port)||+n.port<1||+n.port>65535)throw Error('Port must be 1–65535.');
   if(!['0','1','2'].includes(n.qos))throw Error('QoS must be 0, 1 or 2.');
   if(!/^[A-Za-z0-9_-]{1,80}$/.test(n.deviceId))throw Error('Device ID may contain letters, numbers, underscore and hyphen only.');
   return n;
  }
  $('saveSettings')?.addEventListener('click',()=>{try{const n=read();TBSettings.save(n);tbToast('Profile saved');$('mqttUrlPreview').textContent=`${n.scheme}://${n.host}:${n.port}${n.path.startsWith('/')?n.path:'/ '+n.path}`.replace('/ ','/');TBLog.write('Connectivity profile saved locally.');}catch(e){tbToast(e.message)}});
  $('exportSettings')?.addEventListener('click',()=>{const blob=new Blob([JSON.stringify(TBSettings.load(),null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='testing-bootloader-profile.json';a.click();URL.revokeObjectURL(a.href)});
  $('importSettings')?.addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const x=JSON.parse(r.result),n={...TBSettings.defaults,...x};TBSettings.save(n);location.reload()}catch{tbToast('Invalid profile JSON')}};r.readAsText(f)});
  $('resetSettings')?.addEventListener('click',()=>{TBSettings.save({...TBSettings.defaults});location.reload()});
  $('cfg_deviceId')?.addEventListener('change',()=>{const id=$('cfg_deviceId').value.trim();$('cfg_rxTopic').value=`ota/stm32g0b0/${id}/rx`;$('cfg_statusTopic').value=`ota/stm32g0b0/${id}/status`});
 });
})();


(() => {
 const KEY='testingBootloader.settings.v2', THEME='testingBootloader.theme';
 const defaults={scheme:'wss',host:'broker.hivemq.com',port:'8884',path:'/mqtt',username:'',password:'',clientId:'TESTING_BOOTLOADER_WEB',deviceId:'STM32G0B0_OTA_001',rxTopic:'ota/stm32g0b0/STM32G0B0_OTA_001/rx',statusTopic:'ota/stm32g0b0/STM32G0B0_OTA_001/status',qos:'1',keepalive:'30',clean:true,baud:'115200',usart:'USART1',serialBaud:'115200',serialVendorId:null,serialProductId:null};
 const load=()=>{try{return {...defaults,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return {...defaults}}};
 const save=s=>localStorage.setItem(KEY,JSON.stringify(s));
 const LINK='testingBootloader.activeLink';
 const activeLink=()=>localStorage.getItem(LINK)||'';
 const claimLink=kind=>{const current=activeLink();if(current&&current!==kind)throw Error(`${current.toUpperCase()} is already connected. Please disconnect ${current.toUpperCase()} first, then try connecting ${kind.toUpperCase()}.`);localStorage.setItem(LINK,kind);return true};
 const releaseLink=kind=>{if(activeLink()===kind)localStorage.removeItem(LINK)};
 const theme=()=>localStorage.getItem(THEME)||'light';
 const applyTheme=()=>{document.documentElement.dataset.theme=theme();const b=document.querySelector('[data-theme-toggle]');if(b)b.textContent=theme()==='dark'?'☀ Light':'☾ Dark'};
 document.addEventListener('DOMContentLoaded',()=>{
   applyTheme();
   document.querySelector('[data-theme-toggle]')?.addEventListener('click',()=>{localStorage.setItem(THEME,theme()==='dark'?'light':'dark');applyTheme()});
   document.querySelectorAll('[data-active-page]').forEach(a=>{if(a.dataset.activePage===document.body.dataset.page)a.classList.add('active')});
 });
 window.TBSettings={KEY,defaults,load,save,theme,activeLink,claimLink,releaseLink};
})();

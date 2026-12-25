'use strict';
let installPrompt;
const installButton=document.getElementById('installApp'),installHint=document.getElementById('installHint');
if('serviceWorker' in navigator && (location.protocol==='https:' || location.hostname==='localhost')){
 navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();installPrompt=event;installButton.style.display='block';
});
installButton.addEventListener('click',async()=>{
 if(!installPrompt)return;
 await installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;installButton.style.display='none';
});
window.addEventListener('appinstalled',()=>{installButton.style.display='none';installHint.style.display='none'});
if(/iPhone|iPad|iPod/.test(navigator.userAgent)&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches)installHint.style.display='block';


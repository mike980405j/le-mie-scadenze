// Pagina d'ingresso: senza la password non si apre e non si scarica niente. I file pubblicati sono cifrati.
'use strict';
(async()=>{const P={"n":600000,"s":"ZN8Y+uTxoopyi1uGk4rIIQ==","k":"zJGzs2wq6OEJnqfqQroQk92h1jR78vIDYohxSraPxJgxse7hUlPGB81DtjQLiElTKeBZzHQuVpRYi786","v":[]},$=i=>document.getElementById(i),bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),K='scadenze-chiave',G='AES-GCM';
const ua=navigator.userAgent,android=/Android/.test(ua),iphone=/iPhone|iPad|iPod/.test(ua)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
let daApp=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
try{if(Object.keys(JSON.parse(localStorage.scadenze).items).length)daApp=true}catch{}
const apri=async(k,d)=>crypto.subtle.decrypt({name:G,iv:d.slice(0,12)},k,d.slice(12)),chiave=b=>crypto.subtle.importKey('raw',b,G,false,['decrypt']);
const scarica=async f=>{const r=await fetch(f);if(!r.ok)throw new Error('rete');return new Uint8Array(await r.arrayBuffer())};
const daPassword=async p=>{const b=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveKey']),k=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:bin(P.s),iterations:P.n},b,{name:G,length:256},false,['decrypt']);return new Uint8Array(await apri(k,bin(P.k)))};
const avvia=async k=>{const f=JSON.parse(new TextDecoder().decode(await apri(k,await scarica('app.bin')))),d=new DOMParser().parseFromString(f['index.html'],'text/html'),s=[...d.querySelectorAll('script')].map(x=>{x.remove();return x.getAttribute('src')});
 document.querySelectorAll('style').forEach(x=>x.remove());document.head.append(...d.querySelectorAll('style'));document.body.replaceWith(d.body);
 for(const n of s)await new Promise((ok,no)=>{const x=document.createElement('script');x.src=URL.createObjectURL(new Blob([f[n]],{type:'text/javascript'}));x.onload=()=>{URL.revokeObjectURL(x.src);ok()};x.onerror=no;document.body.append(x)})};
const dillo=t=>{$('p-err').textContent=t;$('p-err').hidden=!t};
navigator.serviceWorker?.register('offline.js').catch(()=>{});
// La password serve solo per scaricare. Chi ha già l'app entra da solo: con la chiave salvata, con quella che l'icona porta con sé, o riconoscendo la versione installata prima della password.
const salva=b=>{try{localStorage.setItem(K,btoa(String.fromCharCode(...b)))}catch{}};
const dallaVecchia=async()=>{const c=await caches.open('scadenze-app'),r=await c.match(new URL('app.js',location.href).href);if(!r)return null;const h=await chiave(await crypto.subtle.digest('SHA-256',await r.arrayBuffer()));for(const v of P.v)try{return new Uint8Array(await apri(h,bin(v)))}catch{}return null};
const pronta=b=>{history.replaceState(null,'','#k='+btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,''));
 $('p-f').hidden=true;$('p-and').hidden=iphone;$('p-ios').hidden=android;document.querySelectorAll('.pc').forEach(x=>x.hidden=android||iphone);
 $('p-dl').onclick=async()=>{const t=$('p-dl');t.disabled=true;dillo('');try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([await apri(await chiave(b),await scarica('android.bin'))],{type:'application/vnd.android.package-archive'}));a.download='Le-mie-scadenze.apk';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}catch{dillo('Scaricamento non riuscito. Riprova.')}t.disabled=false}};
const m=location.hash.match(/^#k=([\w-]{43})$/),link=m&&bin(m[1].replace(/-/g,'+').replace(/_/g,'/')+'=');
if(daApp){if(m)history.replaceState(null,'',location.pathname);
 const prove=[()=>{const v=localStorage.getItem(K);return v&&bin(v)},()=>link,dallaVecchia];
 for(const f of prove){let b=null;try{b=await f()}catch{}if(!b)continue;
  try{await avvia(await chiave(b));salva(b);caches.delete('scadenze-app').catch(()=>{});return}catch(e){if(e.name!='OperationError'){dillo('Non riesco ad aprire l\'app. Controlla Internet e riprova.');return}}}
}else if(link)return pronta(link);
$('p-f').hidden=false;
$('p-f').onsubmit=async e=>{e.preventDefault();const p=$('p-in').value.normalize('NFC').replace(/\s/g,'').replace(/[“”„«»]/g,'"').replace(/^\(|\)$/g,'');if(!p)return dillo('Scrivi la password.');$('p-ok').disabled=true;dillo('');
 let b;try{b=await daPassword(p)}catch{$('p-ok').disabled=false;return dillo('Password non corretta.')}
 if(!daApp)return pronta(b);
 try{await avvia(await chiave(b));salva(b)}catch{dillo('Non riesco ad aprire l\'app. Controlla Internet e riprova.');$('p-ok').disabled=false}}})();

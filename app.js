(function(){
'use strict';
var B=window.BRS||{base:'',feed:'/ebooks.json',symbol:'R$',locale:'pt-BR',prefix:'BRS',tz:'Asia/Manila'};
var KEY='brasilshop_cart_v1',CAT=null,CATP=null,REFKEY='brasilshop_order_ref_v1';
function money(n){return B.symbol+'\u00a0'+Number(n).toLocaleString(B.locale,{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})}
function fold(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function load(){try{var c=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(c)?c.filter(function(x){return x&&x.id}):[]}catch(e){return []}}
function save(c){try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}badge();document.dispatchEvent(new CustomEvent('cart:change'))}
function getCatalog(){if(CAT)return Promise.resolve(CAT);if(!CATP)CATP=fetch(B.feed).then(function(r){return r.json()}).then(function(j){CAT={};(j.ebooks||[]).forEach(function(b){CAT[b.slug]=b});return CAT}).catch(function(){CAT={};return CAT});return CATP}
function badge(){var n=load().length;document.querySelectorAll('[data-cartcount]').forEach(function(e){e.textContent=n;e.dataset.n=n});document.querySelectorAll('[data-cartbtn]').forEach(function(b){b.setAttribute('aria-label','Carrinho, '+n+(n===1?' item':' itens'))})}
function has(id){return load().some(function(x){return x.id===id})}
function add(id){if(has(id))return false;var c=load();c.push({id:id,qty:1});save(c);return true}
function remove(id){save(load().filter(function(x){return x.id!==id}))}
function linesOf(cat){return load().map(function(x){return cat[x.id]}).filter(function(b){return b&&b.price>0})}
function totalOf(ls){return ls.reduce(function(a,b){return a+b.price},0)}
function bookUrl(b){return b.url}
function lineHTML(b,ctl){return '<li class="line"><a href="'+esc(bookUrl(b))+'">'+(b.cover?'<img src="'+esc(b.cover)+'" width="64" height="85" alt="Capa de '+esc(b.title)+'" loading="lazy">':'')+'</a><div><h3><a href="'+esc(bookUrl(b))+'">'+esc(b.title)+'</a></h3><p class="meta">E-book em PDF</p><div class="lrow"><strong>'+money(b.price)+'</strong>'+(ctl?'<button type="button" class="rm" data-rm="'+esc(b.slug)+'">Remover</button>':'')+'</div></div></li>'}
var tt;function toast(m){var t=document.getElementById('toast');if(!t)return;t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('on')},2200)}
/* drawer */
var drawer,ovl,lastF;
function emptyHTML(t,p){return '<div class="emptycart" style="border:0"><h3 class="hf plain" style="font-size:32px;padding:0">'+t+'</h3><p>'+p+'</p><a class="ibtn ibtn-y" href="'+B.base+'/#catalogo">Ver e-books</a></div>'}
function renderDrawer(){if(!drawer)return;getCatalog().then(function(cat){var ls=linesOf(cat),body=drawer.querySelector('.dbody');
body.innerHTML=ls.length?'<ul class="lines" style="border:0">'+ls.map(function(b){return lineHTML(b,true)}).join('')+'</ul>':emptyHTML('Carrinho vazio','Escolha os e-books que você quer e adicione aqui.');
drawer.querySelector('[data-sub]').textContent=money(totalOf(ls));drawer.querySelector('.dfoot').hidden=!ls.length})}
function openD(){if(!drawer)return;lastF=document.activeElement;renderDrawer();drawer.classList.add('on');ovl.classList.add('on');drawer.setAttribute('aria-hidden','false');drawer.querySelector('.x').focus();document.body.style.overflow='hidden'}
function closeD(){if(!drawer)return;drawer.classList.remove('on');ovl.classList.remove('on');drawer.setAttribute('aria-hidden','true');document.body.style.overflow='';if(lastF)lastF.focus()}
document.addEventListener('keydown',function(e){if(!drawer||!drawer.classList.contains('on'))return;if(e.key==='Escape')closeD();if(e.key==='Tab'){var f=drawer.querySelectorAll('button,a[href]'),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
document.addEventListener('DOMContentLoaded',function(){
drawer=document.getElementById('drawer');ovl=document.getElementById('ovl');badge();
document.querySelectorAll('[data-price]').forEach(function(e){e.textContent=money(+e.dataset.price)});
document.addEventListener('click',function(e){var r=e.target.closest('[data-rm]');if(r)remove(r.dataset.rm)});
if(drawer){drawer.querySelector('.x').addEventListener('click',closeD);ovl.addEventListener('click',closeD);document.addEventListener('cart:change',function(){if(drawer.classList.contains('on'))renderDrawer()})}
document.querySelectorAll('[data-cartbtn]').forEach(function(b){b.addEventListener('click',function(e){if(drawer){e.preventDefault();openD()}})});
document.addEventListener('click',function(e){var a=e.target.closest('[data-add]');if(!a)return;if(add(a.dataset.add))toast('Adicionado ao carrinho: '+a.dataset.title);else toast('Este e-book já está no carrinho');openD()});
var nt=document.querySelector('.nav-toggle'),nv=document.getElementById('nav');if(nt)nt.addEventListener('click',function(){var o=nv.classList.toggle('open');nt.setAttribute('aria-expanded',o)});
var grid=document.getElementById('grid');if(grid)initCatalog(grid);
var cp=document.getElementById('cartpage');if(cp)initCart(cp);
var cop=document.getElementById('checkoutpage');if(cop)initCheckout(cop);
if(document.getElementById('thankspage'))initThanks();
var rel=document.getElementById('relacionados');if(rel)initRelated(rel);
});
function initRelated(rel){getCatalog().then(function(cat){var self=rel.dataset.self,c=rel.dataset.cat;
var all=Object.keys(cat).map(function(k){return cat[k]}).filter(function(b){return b.slug!==self});
all.sort(function(a,b){return ((a.category===c?0:1)-(b.category===c?0:1))||(a.order-b.order)});
var pick=all.slice(0,4);if(!pick.length)return;
document.getElementById('relgrid').innerHTML=pick.map(function(b){return '<div class="bk"><a class="bk-cover" href="'+esc(b.url)+'">'+(b.cover?'<img class="'+(b.cover_fit==='contain'?'fit-contain':'')+'" src="'+esc(b.cover)+'" width="600" height="800" alt="Capa do e-book '+esc(b.title)+'" loading="lazy">':'<span class="bk-ph">'+esc(b.title)+'</span>')+'</a><div class="bk-body"><span class="bk-cat">'+esc(b.category)+'</span><h3><a href="'+esc(b.url)+'">'+esc(b.title)+'</a></h3></div></div>'}).join('');
rel.hidden=false})}
function initCatalog(grid){
var cards=[].slice.call(grid.children),q='',cat='All',sort='featured',qi=document.getElementById('q'),sel=document.getElementById('sort'),cnt=document.getElementById('count'),empty=document.getElementById('empty'),chips=document.querySelectorAll('.chip');
cards.forEach(function(c){c.dataset.f=fold(c.dataset.s)});
function pv(c,hi){var p=c.dataset.p;return p===''?(hi?-1:1e9):+p}
function apply(){var s=fold(q.trim()),vis=[];
cards.forEach(function(c){var ok=(cat==='All'||c.dataset.cat===cat)&&(!s||c.dataset.f.indexOf(s)>-1);c.hidden=!ok;if(ok)vis.push(c)});
var key={title:function(a,b){return a.dataset.t.localeCompare(b.dataset.t,'pt')},plo:function(a,b){return pv(a)-pv(b)},phi:function(a,b){return pv(b,1)-pv(a,1)},pages:function(a,b){return b.dataset.pg-a.dataset.pg},featured:function(a,b){return a.dataset.o-b.dataset.o}}[sort];
cards.slice().sort(key).forEach(function(c){grid.appendChild(c)});
cnt.textContent=vis.length+(vis.length===1?' e-book':' e-books')+(cat!=='All'?' em '+cat:'')+(s?' para \u201C'+q.trim()+'\u201D':'');empty.hidden=vis.length>0}
if(qi)qi.addEventListener('input',function(){q=qi.value;apply()});
sel.addEventListener('change',function(){sort=sel.value;apply()});
chips.forEach(function(c){c.addEventListener('click',function(){cat=c.dataset.cat;chips.forEach(function(x){x.setAttribute('aria-pressed',x===c)});apply()})});
var clr=document.getElementById('clear');if(clr)clr.addEventListener('click',function(){q='';if(qi)qi.value='';cat='All';chips.forEach(function(x){x.setAttribute('aria-pressed',x.dataset.cat==='All')});apply()});
apply()}
function initCart(root){function r(){getCatalog().then(function(cat){var ls=linesOf(cat);
if(!ls.length){root.innerHTML=emptyHTML('Carrinho vazio','Escolha os e-books que você quer e adicione aqui.');return}
root.innerHTML='<div class="co"><div><ul class="lines">'+ls.map(function(b){return lineHTML(b,true)}).join('')+'</ul></div><aside class="sum"><h2 class="hf plain" style="font-size:28px;padding:0 0 8px">Resumo</h2><div class="row"><span>'+ls.length+(ls.length===1?' item':' itens')+'</span><span></span></div><div class="row tot"><span>Total</span><span>'+money(totalOf(ls))+'</span></div><a class="ibtn ibtn-y" href="'+B.base+'/checkout/">Finalizar compra</a><a class="ibtn" href="'+B.base+'/#catalogo" style="margin-top:8px">Continuar vendo</a></aside></div>'})}
document.addEventListener('cart:change',r);r()}
function orderRef(){
try{var s=sessionStorage.getItem(REFKEY);if(s&&new RegExp('^'+B.prefix+'-\\d{8}-[A-Z0-9]{4}$').test(s))return s}catch(e){}
var day=new Intl.DateTimeFormat('en-CA',{timeZone:B.tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).replace(/-/g,'');
var chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',x='',buf=new Uint8Array(4);
(window.crypto||window.msCrypto).getRandomValues(buf);
for(var i=0;i<4;i++)x+=chars[buf[i]%chars.length];
var r=B.prefix+'-'+day+'-'+x;try{sessionStorage.setItem(REFKEY,r)}catch(e){}
return r}
function initThanks(){try{localStorage.removeItem(KEY);sessionStorage.removeItem(REFKEY)}catch(e){}badge();document.dispatchEvent(new CustomEvent('cart:change'))}
function initCheckout(root){
var MAX=5*1024*1024,ACCEPT={'image/jpeg':1,'image/png':1,'image/webp':1,'image/gif':1,'image/jpg':1};
var f=document.getElementById('coform'),msg=document.getElementById('coMsg'),btn=document.getElementById('pay');
var file=document.getElementById('slip'),prev=document.getElementById('slipprev'),ferr=document.getElementById('sliperr');
var refEl=document.getElementById('oref'),amtEl=document.getElementById('oamt'),box=document.getElementById('osum');
var fileOk=false,prevUrl=null,ref=orderRef(),lastLs=[],lastTotal=0;
if(refEl)refEl.textContent=ref;
function cur(){var on=document.querySelector('.paymethod[aria-selected="true"]')||document.querySelector('.paymethod');
if(!on)return{id:'',label:'',qr:'',note:'',download:'',openUrl:'',openLabel:'',ok:false};
var qr=on.getAttribute('data-qr')||'',ou=on.getAttribute('data-open-url')||'';
return{id:on.getAttribute('data-method')||'',label:on.getAttribute('data-label')||'',qr:qr,note:on.getAttribute('data-note')||'',download:on.getAttribute('data-download')||'',openUrl:ou,openLabel:on.getAttribute('data-open-label')||'',ok:!!(qr||ou)}}
function applyMethod(b){
if(b)document.querySelectorAll('.paymethod').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});
var m=cur(),img=document.getElementById('payqr'),save=document.getElementById('saveqr'),note=document.getElementById('paynote'),hid=document.getElementById('fomethod'),op=document.getElementById('openpay'),soon=document.getElementById('qrsoon');
if(img){if(m.qr){img.src=m.qr;img.alt='QR code '+m.label+'. Leia para pagar.';img.hidden=false}else{img.removeAttribute('src');img.hidden=true}}
if(soon)soon.hidden=!!m.qr;
if(save){if(m.qr){save.href=m.qr;save.setAttribute('download',m.download);save.hidden=false}else save.hidden=true}
if(op){if(m.openUrl){op.href=m.openUrl;op.textContent=m.openLabel||('Abrir '+m.label);op.hidden=false}else{op.removeAttribute('href');op.hidden=true}}
if(note){note.textContent=m.ok?m.note:'Este método de pagamento ainda não está disponível («Em breve»). Escolha outro quando estiver liberado.';note.hidden=false}
if(hid)hid.value=m.label;checkReady()}
document.querySelectorAll('.paymethod').forEach(function(b){b.addEventListener('click',function(){applyMethod(b)})});
function setErr(t){if(!ferr)return;if(!t){ferr.hidden=true;ferr.textContent='';return}ferr.hidden=false;ferr.textContent=t}
function clean(s){return String(s||'').trim().replace(/[\s\-().]/g,'')}
function validEmail(s){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)}
function val(id){var e=document.getElementById(id);return e?(e.value||'').trim():''}
function mobileCanon(raw){var s=clean(raw);if(/^\+\d{7,15}$/.test(s))return s;if(/^09\d{9}$/.test(s))return '+63'+s.slice(1);if(/^\d{10,11}$/.test(s))return '+55'+s;if(/^55\d{10,11}$/.test(s))return '+'+s;return ''}
function checkReady(){
if(!f||!btn)return false;
var nm=val('nm'),em=val('em'),em2=val('em2'),mob=val('mob');
var match=!!em&&!!em2&&em.toLowerCase()===em2.toLowerCase(),mobOk=!!mobileCanon(mob);
var e2=document.getElementById('em2err');if(e2)e2.hidden=!(em2&&!match);
var me=document.getElementById('moberr');if(me){if(mob&&!mobOk){me.hidden=false;me.textContent='Informe o número com código do país (+55, +1, +63…) ou com DDD (ex.: 11 91234-5678).'}else{me.hidden=true;me.textContent=''}}
var ok=lastLs.length>0&&cur().ok&&nm.length>1&&validEmail(em)&&match&&mobOk&&fileOk;
btn.disabled=!ok;return ok}
function itemsText(buyer){var lines=lastLs.map(function(b){return '1 \u00d7 '+b.title+' \u2014 '+money(b.price)});
var head=[];if(buyer.name)head.push('Nome: '+buyer.name);if(buyer.email)head.push('E-mail: '+buyer.email);if(buyer.mobile)head.push('Celular: '+buyer.mobile);
head.push('Pagamento: '+cur().label);head.push('Referência: '+ref);head.push('');head.push('Pedido:');
return head.concat(lines,['Total: '+money(lastTotal)]).join('\n')}
function paint(){getCatalog().then(function(cat){var ls=linesOf(cat);lastLs=ls;lastTotal=totalOf(ls);
if(amtEl)amtEl.textContent=ls.length?money(lastTotal):'\u2014';
if(!ls.length){root.innerHTML=emptyHTML('Carrinho vazio','Adicione um e-book antes de finalizar a compra.');return}
if(box)box.innerHTML='<ul class="lines" style="border:0">'+ls.map(function(b){return lineHTML(b,false)}).join('')+'</ul><div class="row tot sum" style="display:flex;justify-content:space-between;padding:14px;border:0;font:800 18px/1.2 Montserrat,sans-serif;color:#fcbc02"><span>Total</span><span>'+money(lastTotal)+'</span></div>';
checkReady()})}
function onFile(){fileOk=false;if(prevUrl){URL.revokeObjectURL(prevUrl);prevUrl=null}
if(prev){prev.hidden=true;prev.innerHTML=''}
var fl=file.files&&file.files[0];if(!fl){setErr('');checkReady();return}
var typ=(fl.type||'').toLowerCase(),nm=(fl.name||'').toLowerCase(),byExt=/\.(jpe?g|png|webp|gif)$/.test(nm);
if(!(ACCEPT[typ]||(!typ&&byExt))){setErr('Envie uma imagem (JPG, PNG ou WebP).');file.value='';checkReady();return}
if(fl.size>MAX){setErr('Imagem grande demais. Use um arquivo de até 5 MB.');file.value='';checkReady();return}
setErr('');fileOk=true;prevUrl=URL.createObjectURL(fl);
if(prev){prev.hidden=false;prev.innerHTML='<img src="'+prevUrl+'" alt="Prévia do comprovante de pagamento">'}
checkReady()}
if(file)file.addEventListener('change',onFile);
if(f){f.addEventListener('input',checkReady);f.addEventListener('change',checkReady);
f.addEventListener('submit',function(e){e.preventDefault();
if(!checkReady()){if(f.reportValidity)f.reportValidity();return}
var name=val('nm'),email=val('em'),mobile=mobileCanon(val('mob'));
document.getElementById('em').value=email;document.getElementById('mob').value=mobile;
document.getElementById('fosub').value='Novo pedido de e-book '+ref;document.getElementById('foreply').value=email;
document.getElementById('foref').value=ref;document.getElementById('fotot').value=money(lastTotal);
document.getElementById('foitems').value=itemsText({name:name,email:email,mobile:mobile});document.getElementById('fomethod').value=cur().label;
if(window.__BRS_MOCK_SUBMIT__||f.getAttribute('data-mock')==='1'){if(msg){msg.hidden=false;msg.textContent='Pedido pronto (teste). Nada foi enviado.'}document.dispatchEvent(new CustomEvent('checkout:mocksubmit',{detail:{ref:ref}}));return}
f.submit()})}
document.addEventListener('cart:change',paint);applyMethod(null);paint()}
})();

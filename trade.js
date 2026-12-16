(function(){
var css=[
'.sheet.full{align-items:stretch}',
'.sheet.full>div{max-width:none;max-height:none;height:100%;border-radius:0;padding-top:calc(12px + env(safe-area-inset-top,0px));padding-bottom:0}',
'.sbar{position:sticky;bottom:0;margin:16px -18px 0;background:#101a14;border-top:1px solid var(--line);padding:10px 18px calc(10px + env(safe-area-inset-bottom,0px));z-index:7}',
'.sbar>div{display:flex;gap:8px}',
'html[data-theme="light"] .sbar{background:#fff}',
'@media (prefers-color-scheme:light){html:not([data-theme="dark"]) .sbar{background:#fff}}'
].join('');
var st=document.createElement('style');
st.textContent=css;
document.head.appendChild(st);
var sh=document.getElementById('sheet');
if(sh)new MutationObserver(function(){if(!sh.classList.contains('show')&&sh.classList.contains('full'))sh.classList.remove('full')}).observe(sh,{attributes:true,attributeFilter:['class']});
['openPrice','openCo'].forEach(function(n){var o=window[n];if(o)window[n]=function(){sh.classList.remove('full');return o.apply(this,arguments)}});
var oi=window.openInfo;
function tradesHTML(t){
var L=S.trades.filter(function(x){return x.t===t}).sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:b.id-a.id});
if(!L.length)return '';
return '<h2>Your trades in '+t+'</h2><div class="card">'+L.map(function(x){return '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><div><b>'+(x.s==='buy'?'Bought':'Sold')+'</b> '+fq(x.q)+' × KES '+f(x.p)+'<div class="mute">'+x.d+'</div></div><button class="ghost" data-del="'+x.id+'">Delete</button></div>'}).join('')+'</div>';
}
function divHTML(t){
var U=(typeof UP!=='undefined'?UP:[]).filter(function(u){return u.t===t}),tax=(S.dtax||5)/100,got=divsFor(t),h='<h2>Dividends</h2><div class="card">';
if(!U.length)h+='<span class="mute">No dividend announced yet.</span>';
U.forEach(function(u){
var q=sharesAt(t,u.buy);
h+='<div class="row"><b>'+esc(u.type)+' dividend</b><b>KES '+f(u.dps)+' per share</b></div><div class="mute" style="margin:6px 0">Buy by '+dl(u.buy)+' (estimate), book closure '+dl(u.bc)+(u.pay?', paid '+dl(u.pay):'')+'.</div>'+(q>0?'<div>You own '+fq(q)+' shares, so about <b>KES '+f(q*u.dps*(1-tax))+'</b> after '+(tax*100).toFixed(0)+'% tax.</div>':'<div class="mute">You do not own shares in this company yet.</div>');
});
if(got>0)h+='<div class="mute" style="margin-top:8px">Received so far: KES '+f(got)+'</div>';
return h+'</div>';
}
function alertHTML(t){
var pr=S.prices[t],cur=pr&&pr.p?pr.p:null;
var L=(S.alerts||[]).filter(function(a){return a.t===t&&!a.hit}).map(function(a){return '<div class="row" style="padding:6px 0;border-top:1px solid var(--line)"><span>'+(a.dir==='b'?'Falls to':'Rises to')+' <b>KES '+f(a.price)+'</b></span><button class="ghost" data-pdel="'+a.id+'" data-pt="'+t+'">Delete</button></div>'}).join('');
return '<h2>Price alert</h2><div class="card"><div class="mute">'+(cur?'Now KES '+f(cur)+'. ':'')+'You get a message when the price reaches your target while the app is open.</div><div style="display:flex;gap:8px;margin:8px 0"><select id="pal-d" style="flex:1.2"><option value="b">Falls to</option><option value="a">Rises to</option></select><input id="pal-p" type="number" inputmode="decimal" placeholder="KES" style="flex:1"></div><button class="btn" data-addal="'+t+'">Add alert</button>'+L+'</div>';
}
window.openInfo=function(t){
oi(t);
try{
sh.classList.add('full');
var b=document.getElementById('sheetBody');
b.insertAdjacentHTML('afterbegin','<div style="margin-bottom:10px"><button class="ghost" id="sc">← Back</button></div>');
var ho=holdings().list.filter(function(o){return o.t===t})[0];
var pr=S.prices[t],cur=pr&&pr.p?pr.p:null;
var pcard=[].filter.call(b.querySelectorAll('.card'),function(c){return c.textContent.indexOf('You own')===0})[0];
if(pcard&&ho){
var v=cur?ho.q*cur:ho.c,pl=v-ho.c;
pcard.innerHTML='<div class="row"><span>You own '+fq(ho.q)+' shares</span><b>KES '+f(v)+'</b></div><div class="row mute" style="margin-top:6px"><span>Average buy price</span><span>KES '+f(ho.c/ho.q)+'</span></div><div class="row" style="margin-top:6px"><span class="mute">Profit or loss</span><b class="'+(pl>=0?'up':'down')+'">'+(pl>=0?'+':'')+f(pl)+' ('+pc(ho.c?pl/ho.c*100:0)+')</b></div>';
}
var thin=(S.vol&&S.vol[t]>=0&&S.vol[t]<1000&&b.textContent.indexOf('hard to sell')<0)?'<div class="card" style="border-color:var(--gold)">Few shares traded recently ('+fq(S.vol[t])+'). It may be hard to sell quickly or at a fair price.</div>':'';
var rt=document.getElementById('rt'),extra=thin+tradesHTML(t);
if(rt&&extra)rt.insertAdjacentHTML('beforebegin',extra);
var fh=[].filter.call(b.querySelectorAll('h2'),function(h){return h.textContent.trim()==='Financial history'})[0];
if(fh)fh.insertAdjacentHTML('beforebegin',divHTML(t));
var bt=[].filter.call(b.querySelectorAll('#sc'),function(x){return x.textContent.trim()==='Close'})[0];
if(bt&&bt.parentNode){
var sp=bt.parentNode.querySelector('[data-price]');
if(sp)sp.remove();
bt.parentNode.insertAdjacentHTML('beforebegin',alertHTML(t));
}
b.insertAdjacentHTML('beforeend','<div class="sbar"><div><button class="btn" data-qt="buy" data-qc="'+t+'" style="flex:1">Buy</button>'+(ho?'<button class="btn" data-qt="sell" data-qc="'+t+'" style="flex:1;background:var(--down)">Sell</button>':'')+'</div></div>');
}catch(e){}
};
function tradeCards(){
try{
var d=document.createElement('div');
d.innerHTML=add();
return [].filter.call(d.querySelectorAll('.card'),function(c){
var x=c.textContent;
return x.indexOf('Where to buy')>-1||x.indexOf('Open a trading app')>-1;
}).map(function(c){return c.outerHTML}).join('');
}catch(e){return ''}
}
function openTrade(side,t,k){
k=k||{};
sh.classList.add('full');
var h=holdings().list.filter(function(o){return o.t===t})[0],pr=S.prices[t],rate=S.rate||0.0134;
var p=k.p!==undefined?k.p:(pr&&pr.p?pr.p:''),q=k.q!==undefined?k.q:'',d=k.d||today();
var fee=k.man?k.f:((parseFloat(q)>0&&parseFloat(p)>0)?(parseFloat(q)*parseFloat(p)*rate).toFixed(2):0);
$('#sheetBody').innerHTML='<h2 style="margin-top:0">'+(side==='buy'?'Buy':'Sell')+' '+t+' <span class="mute">'+name(t)+'</span></h2>'
+'<div class="seg" style="margin-bottom:6px"><button data-qs="buy" data-qc="'+t+'" class="'+(side==='buy'?'on':'')+'">Buy</button><button data-qs="sell" data-qc="'+t+'" class="'+(side==='sell'?'on':'')+'">Sell</button></div>'
+(side==='sell'?'<div class="mute">You hold '+(h?fq(h.q):0)+' shares.</div>':'')
+'<label>Number of shares</label><input id="qQ" type="number" inputmode="decimal" min="0" value="'+q+'">'
+'<label>Price per share (KES)</label><input id="qP" type="number" inputmode="decimal" min="0" step="0.01" value="'+p+'">'
+'<label>Broker fees and taxes (KES, estimated at '+(rate*100).toFixed(2)+'%. Change it if your app shows a different fee)</label><input id="qF" type="number" inputmode="decimal" min="0" value="'+fee+'"'+(k.man?' data-man="1"':'')+'>'
+'<label>Date</label><input id="qD" type="date" value="'+d+'">'
+'<div class="err" id="qErr"></div>'
+'<div style="display:flex;gap:8px;margin-top:14px"><button class="ghost" data-qx="'+t+'" style="flex:1">Cancel</button><button class="btn" id="qSave" data-s="'+side+'" data-tk="'+t+'" style="flex:2;'+(side==='sell'?'background:var(--down)':'')+'">Save trade</button></div>'
+'<div style="margin-top:16px">'+tradeCards()+'</div>';
$('#sheet').classList.add('show');
}
document.addEventListener('input',function(e){
var id=e.target.id;
if(id==='qF'){e.target.dataset.man='1';return}
if(id==='qQ'||id==='qP'){
var ff=$('#qF');if(!ff||ff.dataset.man==='1')return;
var q=parseFloat($('#qQ').value),p=parseFloat($('#qP').value);
if(q>0&&p>0)ff.value=(q*p*(S.rate||0.0134)).toFixed(2);
}
});
document.addEventListener('click',function(e){
var x=e.target.closest('[data-qx]');
if(x){openInfo(x.dataset.qx);return}
var sw=e.target.closest('[data-qs]');
if(sw){
var ff=$('#qF');
openTrade(sw.dataset.qs,sw.dataset.qc,{q:$('#qQ').value,p:$('#qP').value,f:ff.value,man:ff.dataset.man==='1',d:$('#qD').value});
return;
}
var b=e.target.closest('[data-qt]');
if(b){openTrade(b.dataset.qt,b.dataset.qc);return}
var al=e.target.closest('[data-addal]');
if(al){
var t0=al.dataset.addal,pp=parseFloat($('#pal-p').value),dir=$('#pal-d').value;
if(!(pp>0)){toast('Enter a target price');return}
S.alerts=S.alerts||[];
S.alerts.push({id:Date.now(),t:t0,dir:dir,price:pp});
checkAlerts();save();openInfo(t0);toast('Alert saved');
return;
}
var pd=e.target.closest('[data-pdel]');
if(pd){
S.alerts=(S.alerts||[]).filter(function(a){return String(a.id)!==pd.dataset.pdel});
save();openInfo(pd.dataset.pt);
return;
}
var s=e.target.closest('#qSave');
if(!s)return;
var side=s.dataset.s,t=s.dataset.tk,q=parseFloat($('#qQ').value),p=parseFloat($('#qP').value),fe=parseFloat($('#qF').value)||0,d=$('#qD').value,er=$('#qErr');
if(!(q>0)||!(p>0)||!d){er.textContent='Fill in the shares, price and date.';return}
if(side==='sell'){
var h=holdings().list.filter(function(o){return o.t===t})[0];
if(!h||h.q<q){er.textContent='You only hold '+(h?fq(h.q):0)+' shares of '+t+'.';return}
}
S.trades.push({id:Date.now(),s:side,t:t,q:q,p:p,fee:fe,d:d});
if(fe>0)S.rate=fe/(q*p);
var pr=S.prices[t]||(S.prices[t]={hist:[]});
if(pr.p!==p){if(pr.p)pr.prev=pr.p;pr.p=p;pr.hist=pr.hist||[];pr.hist.push([Date.now(),p]);if(pr.hist.length>30)pr.hist.shift()}
snap();
$('#sheet').classList.remove('show');
tab='pf';render();toast('Trade saved');
});
})();

(function(){
var ctab='ov';
var st=document.createElement('style');
st.textContent='.sheet.full{align-items:stretch}.sheet.full>div{max-width:none;max-height:none;height:100%;border-radius:0;padding-top:calc(12px + env(safe-area-inset-top,0px))}';
document.head.appendChild(st);
var sh=document.getElementById('sheet');
if(sh)new MutationObserver(function(){if(!sh.classList.contains('show')&&sh.classList.contains('full'))sh.classList.remove('full')}).observe(sh,{attributes:true,attributeFilter:['class']});
['openPrice','openCo'].forEach(function(n){
var o=window[n];
if(o)window[n]=function(){sh.classList.remove('full');return o.apply(this,arguments)};
});
var oi=window.openInfo;
function applySec(){
var b=document.getElementById('sheetBody');
if(!b)return;
[].forEach.call(b.querySelectorAll('[data-sec]'),function(el){
el.style.display=el.tagName==='H2'?'none':(el.getAttribute('data-sec')===ctab?'':'none');
});
[].forEach.call(b.querySelectorAll('[data-ct]'),function(x){
x.className=x.dataset.ct===ctab?'on':'';
});
}
window.openInfo=function(t){
oi(t);
try{
sh.classList.add('full');
var b=document.getElementById('sheetBody');
b.insertAdjacentHTML('afterbegin','<div style="margin-bottom:10px"><button class="ghost" id="sc">← Back</button></div>');
function tag(h,s){
h.setAttribute('data-sec',s);
var n=h.nextElementSibling;
if(n)n.setAttribute('data-sec',s);
}
[].forEach.call(b.querySelectorAll('h2'),function(h){
var x=h.textContent.trim();
if(x==='About')tag(h,'ov');
else if(x==='Financial history')tag(h,'fi');
else if(x.indexOf('News')===0)tag(h,'nw');
});
var rt=document.getElementById('rt');
if(rt){
rt.setAttribute('data-sec','ov');
rt.insertAdjacentHTML('beforebegin','<div class="seg" style="margin:12px 0 8px"><button data-ct="ov">Overview</button><button data-ct="fi">Financials</button><button data-ct="nw">News</button></div>');
}
applySec();
var bt=[].filter.call(b.querySelectorAll('#sc'),function(x){return x.textContent.trim()==='Close'})[0];
if(bt&&bt.parentNode){
var h=holdings().list.filter(function(o){return o.t===t})[0];
bt.parentNode.insertAdjacentHTML('beforebegin','<div style="display:flex;gap:8px;margin-top:14px"><button class="btn" data-qt="buy" data-qc="'+t+'" style="flex:1">Buy</button>'+(h?'<button class="btn" data-qt="sell" data-qc="'+t+'" style="flex:1;background:var(--down)">Sell</button>':'')+'</div>');
}
}catch(e){}
};
function openTrade(side,t){
sh.classList.remove('full');
var h=holdings().list.filter(function(o){return o.t===t})[0],pr=S.prices[t],cur=pr&&pr.p?pr.p:'',rate=S.rate||0.0134;
$('#sheetBody').innerHTML='<h2 style="margin-top:0">'+(side==='buy'?'Buy':'Sell')+' '+t+' <span class="mute">'+name(t)+'</span></h2>'
+(side==='sell'?'<div class="mute">You hold '+(h?fq(h.q):0)+' shares.</div>':'')
+'<label>Number of shares</label><input id="qQ" type="number" inputmode="decimal" min="0">'
+'<label>Price per share (KES)</label><input id="qP" type="number" inputmode="decimal" min="0" step="0.01" value="'+cur+'">'
+'<label>Broker fees and taxes (KES, estimated at '+(rate*100).toFixed(2)+'%. Change it if your app shows a different fee)</label><input id="qF" type="number" inputmode="decimal" min="0" value="0">'
+'<label>Date</label><input id="qD" type="date" value="'+today()+'">'
+'<div class="err" id="qErr"></div>'
+'<div style="display:flex;gap:8px;margin-top:14px"><button class="ghost" id="sc" style="flex:1">Cancel</button><button class="btn" id="qSave" data-s="'+side+'" data-t="'+t+'" style="flex:2">Save trade</button></div>';
$('#sheet').classList.add('show');
}
document.addEventListener('click',function(e){
if(e.target.closest('[data-info]'))ctab='ov';
},true);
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
var c=e.target.closest('[data-ct]');
if(c){ctab=c.dataset.ct;applySec();return}
var b=e.target.closest('[data-qt]');
if(b){openTrade(b.dataset.qt,b.dataset.qc);return}
var s=e.target.closest('#qSave');
if(!s)return;
var side=s.dataset.s,t=s.dataset.t,q=parseFloat($('#qQ').value),p=parseFloat($('#qP').value),fe=parseFloat($('#qF').value)||0,d=$('#qD').value,er=$('#qErr');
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

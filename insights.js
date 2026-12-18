(function(){
var DV={},view='main';
// Selling fee estimate in %: the rate the app works out from your last trade, or 1.34% (the app's default)
function feePct(){var r=(window.S&&S.rate>0&&S.rate<0.2)?S.rate:0.0134;return r*100}
var BIG=40;  // warn when one holding is above this % of the portfolio
function redo(){var sh=$('#sheet');if(tab==='pf'&&!(sh&&sh.classList.contains('show')))render()}
function ld(t){
if(DV[t])return;DV[t]={w:1};
try{claude.use('db').then(function(db){return db.doc('company/'+t).get()}).then(function(s){
var d=s&&s.exists?s.data():null,r=d&&d.fin&&d.fin[0],v=NaN;
if(r){var x=String(r.dps).toLowerCase();v=x==='none'?0:parseFloat(x)}
DV[t]={v:v,y:r?r.y:''};redo();
}).catch(function(){DV[t]={v:NaN};redo()})}catch(e){DV[t]={v:NaN}}
}
function dps(t){
var d=DV[t];
if(d&&!d.w&&d.v>=0)return{v:d.v,y:d.y};
var u=(typeof UP!=='undefined'?UP:[]).filter(function(x){return x.t===t})[0];
if(u)return{v:u.dps,y:'declared'};
return null;
}
function val(o){var p=S.prices[o.t];return p&&p.p?o.q*p.p:o.c}
function seg(){
return '<div class="seg"><button data-pv="main" class="'+(view==='main'?'on':'')+'">Overview</button><button data-pv="ins" class="'+(view==='ins'?'on':'')+'">Insights</button></div>';
}
function sumCard(H){
var cost=0,value=0;
H.list.forEach(function(o){cost+=o.c;value+=val(o)});
if(!cost)return '';
var pl=value-cost,pct=pl/cost*100,cls=pl>=0?'up':'down';
return '<div class="card"><b>Portfolio summary</b>'
+'<div class="row" style="margin-top:8px"><span class="mute">Value now</span><b>KES '+f(value)+'</b></div>'
+'<div class="row" style="margin-top:4px"><span class="mute">Total invested</span><span>KES '+f(cost)+'</span></div>'
+'<div class="row" style="margin-top:4px"><span class="mute">Profit or loss</span><b class="'+cls+'">'+(pl>=0?'+':'')+f(pl)+' ('+pc(pct)+')</b></div>'
+'<div class="mute" style="font-size:12px;margin-top:6px">Price movement only, before selling fees. Dividends are not included.</div></div>';
}
function divCard(H){
var tax=(S.dtax||5)/100,gross=0,value=0,loading=false,miss=[],rows='';
H.list.forEach(function(o){
value+=val(o);
if(DV[o.t]&&DV[o.t].w)loading=true;
var x=dps(o.t);
if(!x){miss.push(o.t);return}
gross+=o.q*x.v;
rows+='<div class="row" style="padding:4px 0"><span><b>'+o.t+'</b> <span class="mute">'+fq(o.q)+' × KES '+f(x.v)+(x.y?' ('+x.y+')':'')+'</span></span><span>KES '+f(o.q*x.v)+'</span></div>';
});
if(loading&&!gross)return '<div class="card"><b>Dividend forecast</b><div class="mute" style="margin-top:6px">Loading...</div></div>';
if(!gross)return '<div class="card"><b>Dividend forecast</b><div class="mute" style="margin-top:6px">No dividend data found for your holdings yet.</div></div>';
return '<div class="card"><b>Dividend forecast</b>'
+'<div class="row" style="margin-top:8px"><span class="mute">Expected in the next year (after '+(tax*100).toFixed(0)+'% tax)</span><b class="up">KES '+f(gross*(1-tax))+'</b></div>'
+'<div class="row" style="margin-top:4px"><span class="mute">Portfolio dividend yield</span><b>'+(value?(gross/value*100).toFixed(1):'0.0')+'%</b></div>'
+'<div style="margin-top:8px;border-top:1px solid var(--line);padding-top:6px"><div class="mute" style="font-size:12px">Before tax, per company</div>'+rows+'</div>'
+(miss.length?'<div class="mute" style="font-size:12px;margin-top:4px">No dividend data for: '+miss.join(', ')+'</div>':'')
+'<div class="mute" style="font-size:12px;margin-top:6px">Based on each company\'s latest full-year dividend. Companies can cut or skip dividends, so this is an estimate, not a promise.</div></div>';
}
function perfCard(H){
var L=H.list.filter(function(o){var p=S.prices[o.t];return p&&p.p&&o.c>0}).map(function(o){
var v=val(o);return{t:o.t,amt:v-o.c,pl:(v-o.c)/o.c*100};
}).sort(function(a,b){return b.pl-a.pl});
if(L.length<2)return '';
var k=Math.min(2,Math.floor(L.length/2));
function li(a){return a.map(function(x){return '<div class="row" style="padding:4px 0"><span><b>'+x.t+'</b> <span class="mute">'+name(x.t)+'</span></span><span class="'+(x.pl>=0?'up':'down')+'">'+(x.amt>=0?'+':'')+f(x.amt)+' ('+pc(x.pl)+')</span></div>'}).join('')}
return '<div class="card"><b>Best and worst performers</b><div class="mute" style="margin-top:6px">Best</div>'+li(L.slice(0,k))+'<div class="mute" style="margin-top:6px">Worst</div>'+li(L.slice(-k).reverse())+'<div class="mute" style="font-size:12px;margin-top:6px">Profit or loss since you bought, price only.</div></div>';
}
// Selling fee for one company: the fee % from your last trade in it, or the general estimate if it has none
function feeFor(t){var best=null;(S.trades||[]).forEach(function(x){if(x.t!==t||!(x.fee>0)||!(x.q*x.p>0))return;if(!best||x.d>best.d||(x.d===best.d&&x.id>best.id))best=x});var r=best?best.fee/(best.q*best.p):0;return(r>0&&r<0.2)?r*100:feePct()}
function feeText(r){var lo=Math.min.apply(null,r),hi=Math.max.apply(null,r);return hi-lo<0.005?'a '+lo.toFixed(2)+'% selling fee':'selling fees taken from your last trade in each company ('+lo.toFixed(2)+'% to '+hi.toFixed(2)+'%)'}
function beCard(H){
var rows='',rates=[];
H.list.forEach(function(o){
var p=S.prices[o.t];
if(!p||!p.p||!(o.q>0)||!(o.c>0))return;
var fee=feeFor(o.t),be=o.c/(o.q*(1-fee/100)),gap=(p.p-be)/be*100;rates.push(fee);
rows+='<div class="row" style="padding:4px 0"><span><b>'+o.t+'</b> <span class="mute">needs KES '+f(be)+'</span></span><span class="'+(gap>=0?'up':'down')+'">now '+f(p.p)+' ('+pc(gap)+')</span></div>';
});
if(!rows)return '';
return '<div class="card"><b>Break-even prices</b><div class="mute" style="font-size:12px;margin-top:4px">The price each share must reach for you to sell and get back what you paid, after '+feeText(rates)+'.</div><div style="margin-top:6px">'+rows+'</div><div class="mute" style="font-size:12px;margin-top:6px">Green means you are above break-even, red means below. An estimate: your broker\'s real fees may differ.</div></div>';
}
function concCard(H){
var L=H.list.map(function(o){return{t:o.t,v:val(o)}}),total=0;
L.forEach(function(x){total+=x.v});
if(L.length<2||!total)return '';
L.sort(function(a,b){return b.v-a.v});
var rows=L.map(function(x){
var w=x.v/total*100;
return '<div style="padding:5px 0"><div class="row"><b>'+x.t+'</b><span>'+w.toFixed(1)+'%</span></div><div style="height:6px;border-radius:3px;background:var(--line);margin-top:4px"><div style="height:6px;border-radius:3px;width:'+Math.min(100,w).toFixed(1)+'%;background:'+(w>BIG?'#ff8a6b':'#3ddc97')+'"></div></div></div>';
}).join('');
var top=L[0],tw=top.v/total*100;
var warn=tw>BIG?'<div style="font-size:13px;margin-top:6px;color:#ff8a6b">'+top.t+' is '+tw.toFixed(0)+'% of your portfolio. If it drops, your whole portfolio feels it. Spreading across more companies lowers that risk.</div>':'<div class="mute" style="font-size:12px;margin-top:6px">No single company is above '+BIG+'% of your portfolio. Good spread.</div>';
return '<div class="card"><b>Concentration</b><div class="mute" style="font-size:12px;margin-top:4px">How your money is split across companies</div><div style="margin-top:6px">'+rows+'</div>'+warn+'</div>';
}
var origPf=window.pf;
window.pf=function(){
var h=origPf(),H=holdings();
if(!H.list.length)return h;
H.list.forEach(function(o){ld(o.t)});
if(view==='ins')return '<h1>My portfolio</h1>'+seg()+sumCard(H)+perfCard(H)+beCard(H)+concCard(H)+divCard(H);
var i=h.indexOf('</h1>');
return i>-1?h.slice(0,i+5)+seg()+h.slice(i+5):seg()+h;
};
document.addEventListener('click',function(e){
var b=e.target.closest('[data-pv]');
if(b){view=b.dataset.pv;render()}
});
render();
})();

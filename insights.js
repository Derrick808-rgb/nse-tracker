(function(){
var DV={},view='main';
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
var origPf=window.pf;
window.pf=function(){
var h=origPf(),H=holdings();
if(!H.list.length)return h;
H.list.forEach(function(o){ld(o.t)});
if(view==='ins')return '<h1>My portfolio</h1>'+seg()+perfCard(H)+divCard(H);
var i=h.indexOf('</h1>');
return i>-1?h.slice(0,i+5)+seg()+h.slice(i+5):seg()+h;
};
document.addEventListener('click',function(e){
var b=e.target.closest('[data-pv]');
if(b){view=b.dataset.pv;render()}
});
render();
})();

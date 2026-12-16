(function(){
var st=document.createElement('style');
st.textContent=[
'.gsw{display:inline-block;width:18px;height:0;border-top:3px solid;vertical-align:middle;margin-right:5px}',
'.gleg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;margin:8px 0}',
'.gro{background:var(--bg);border-radius:10px;padding:8px 10px;font-size:14px;margin-top:6px}',
'.gro div{display:flex;justify-content:space-between}',
'.gtg{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px;font-size:14px}',
'.gtg button{border:1px solid var(--line);background:var(--card);border-radius:99px;padding:6px 14px;font-weight:600;color:var(--ink)}',
'.gtg button.on{background:var(--brand);color:var(--on);border-color:var(--brand)}',
'#gch{display:block;width:100%;touch-action:pan-y;user-select:none}',
'.bw{position:relative;height:10px;margin-top:4px}',
'.bw i{position:absolute;top:0;bottom:0;border-radius:99px}',
'.bw u{position:absolute;left:50%;top:-3px;bottom:-3px;border-left:1px solid var(--mute)}'
].join('');
document.head.appendChild(st);

var gsel=null;
function sgn(x){return(x>=0?'+':'−')+f(Math.abs(x))}
function nice(mn,mx){
var r=mx-mn||1,raw=r/3,m=Math.pow(10,Math.floor(Math.log10(raw))),k=raw/m,
step=m*(k<=1?1:k<=2?2:k<=5?5:10),lo=Math.floor(mn/step)*step,hi=Math.ceil(mx/step)*step,t=[];
for(var v=lo;v<=hi+step/2;v+=step)t.push(v);
return t;
}

function gdata(){
if(!S.snaps||!Object.keys(S.snaps).length)snap();
var ks=Object.keys(S.snaps).sort(),tr=!!S.tr,D={dt:[],inv:[],val:[],cd:[],ns:[],hasB:true};
ks.forEach(function(d){
var s=S.snaps[d];
D.dt.push(dl(d));D.inv.push(s.inv);D.val.push(s.tot);
D.cd.push(tr?cumDiv(d):0);
var b=bench(d);
if(b===null)D.hasB=false;
D.ns.push(b);
});
return D;
}

function gsum(){
var H=holdings();
if(!H.list.length)return '';
var inv=0,val=0;
H.list.forEach(function(o){var p=S.prices[o.t];inv+=o.c;val+=p&&p.p?o.q*p.p:o.c});
var g=val-inv,pc2=inv?g/inv*100:0,cd=S.tr?cumDiv(today()):0,t=g+cd;
return '<div class="card"><div style="font-size:17px;line-height:1.45">You put in <b>KES '+f(inv)+'</b>. Today it is worth <b>KES '+f(val)+'</b>. So you are <b class="'+(g>=0?'up':'down')+'">'+(g>=0?'up':'down')+' KES '+f(Math.abs(g))+' ('+Math.abs(pc2).toFixed(2)+'%)</b>.'+(cd>0?' With <b>KES '+f(cd)+'</b> dividends after tax, you are <b class="'+(t>=0?'up':'down')+'">'+(t>=0?'up':'down')+' KES '+f(Math.abs(t))+'</b>.':'')+'</div></div>';
}

function gcard(){
var pl=(S.gm||'pl')==='pl';
return '<div class="card" id="gcard"><b>How your money is doing</b>'
+'<div class="seg" style="margin:10px 0"><button data-gm="pl" class="'+(pl?'on':'')+'">Profit or loss</button><button data-gm="val" class="'+(pl?'':'on')+'">Value vs money in</button></div>'
+'<div class="mute" id="gmx"></div><div class="gleg" id="glg"></div>'
+'<svg id="gch" viewBox="0 0 340 190"></svg><div class="gro" id="gro"></div>'
+'<div class="gtg"><span>Compare with the market</span><button data-gc="1" class="'+(S.gc?'on':'')+'">'+(S.gc?'On':'Off')+'</button></div><div class="mute" id="gnt"></div>'
+'<div class="gtg"><span>Include dividends</span><button data-gd="1" class="'+(S.tr?'on':'')+'">'+(S.tr?'On':'Off')+'</button></div><div class="mute" id="gdn"></div>'
+'<details style="margin-top:10px"><summary style="font-weight:600">How to read this graph</summary><p class="mute">Green shading means you are making money, red means you are losing. When the line touches zero you are even. Prices move every day, so ups and downs are normal.</p></details>'
+'<div class="mute" style="font-size:12px;margin-top:6px">Market data starts from the first day this app recorded it.</div></div>';
}
window.growthCard=function(){return gsum()+gcard()};

function gpaint(D){
var n=D.dt.length,sel=gsel===null?n-1:Math.min(gsel,n-1),pl=(S.gm||'pl')==='pl',cmp=!!S.gc&&D.hasB,dv=!!S.tr;
function gain(i){return D.val[i]-D.inv[i]+D.cd[i]}
var W=340,Hh=190,pL=50,pR=8,pT=10,pB=22,A,B=null,I=null,all;
if(pl){A=D.val.map(function(v,i){return gain(i)});if(cmp)B=D.ns.map(function(v,i){return v-D.inv[i]});all=A.concat(B||[],[0])}
else{A=D.val.map(function(v,i){return v+D.cd[i]});I=D.inv;if(cmp)B=D.ns;all=A.concat(I,B||[])}
var tk=nice(Math.min.apply(0,all),Math.max.apply(0,all)),mn=tk[0],mx=tk[tk.length-1],r=mx-mn||1;
function X(i){return n>1?pL+i/(n-1)*(W-pL-pR):(pL+W-pR)/2}
function Y(v){return pT+(Hh-pT-pB)*(1-(v-mn)/r)}
function P(a){return a.map(function(v,i){return X(i).toFixed(1)+','+Y(v).toFixed(1)}).join(' ')}
var fin=pl?A[n-1]:A[n-1]-I[n-1],c=fin>=0?'var(--up)':'var(--down)',y0=Y(0),g='';
tk.forEach(function(v){var y=Y(v);g+='<line x1="'+pL+'" x2="'+(W-pR)+'" y1="'+y+'" y2="'+y+'" stroke="var(--line)"/><text x="'+(pL-6)+'" y="'+(y+4)+'" text-anchor="end" font-size="10" fill="var(--mute)">'+(pl&&v>0?'+':'')+v.toLocaleString('en-KE')+'</text>'});
var fill='';
if(pl){
var poly=P(A)+' '+X(n-1)+','+y0+' '+X(0)+','+y0;
fill='<clipPath id="gca"><rect x="0" y="0" width="'+W+'" height="'+Math.max(0,y0)+'"/></clipPath><clipPath id="gcb"><rect x="0" y="'+y0+'" width="'+W+'" height="'+Hh+'"/></clipPath>'
+'<polygon points="'+poly+'" fill="var(--up)" opacity=".3" clip-path="url(#gca)"/><polygon points="'+poly+'" fill="var(--down)" opacity=".3" clip-path="url(#gcb)"/>'
+'<line x1="'+pL+'" x2="'+(W-pR)+'" y1="'+y0+'" y2="'+y0+'" stroke="var(--ink)" opacity=".5"/>';
}else{
var rev=[];for(var i=n-1;i>=0;i--)rev.push(X(i).toFixed(1)+','+Y(I[i]).toFixed(1));
fill='<polygon points="'+P(A)+' '+rev.join(' ')+'" fill="'+c+'" opacity=".3"/><polyline points="'+P(I)+'" fill="none" stroke="var(--mute)" stroke-width="2" stroke-dasharray="5 4"/>';
}
var x=X(sel);
document.getElementById('gch').innerHTML=g+fill
+(B?'<polyline points="'+P(B)+'" fill="none" stroke="var(--gold)" stroke-width="2.5" stroke-dasharray="1 5" stroke-linecap="round"/>':'')
+'<polyline points="'+P(A)+'" fill="none" stroke="'+c+'" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>'
+'<line x1="'+x+'" x2="'+x+'" y1="'+pT+'" y2="'+(Hh-pB)+'" stroke="var(--ink)" opacity=".35"/><circle cx="'+x+'" cy="'+Y(A[sel])+'" r="5" fill="'+c+'" stroke="var(--card)" stroke-width="2"/>'
+'<text x="'+pL+'" y="'+(Hh-6)+'" font-size="10" fill="var(--mute)">'+D.dt[0]+'</text>'+(n>1?'<text x="'+(W-pR)+'" y="'+(Hh-6)+'" text-anchor="end" font-size="10" fill="var(--mute)">'+D.dt[n-1]+'</text>':'');
var gold='<span><i class="gsw" style="border-color:var(--gold);border-top-style:dotted"></i>Same money in the market</span>';
document.getElementById('glg').innerHTML=pl?'<span><i class="gsw" style="border-color:'+c+'"></i>Your profit or loss</span>'+(cmp?gold:''):'<span><i class="gsw" style="border-color:var(--mute);border-top-style:dashed"></i>Money you put in</span><span><i class="gsw" style="border-color:'+c+'"></i>What it is worth</span>'+(cmp?gold:'');
document.getElementById('gmx').textContent=pl?'This line only moves when prices move. Adding more money does not push it up.':'This line goes up when you add money, even if prices fall. Compare it with the dashed line.';
var gn=gain(sel);
document.getElementById('gro').innerHTML='<div><b>'+D.dt[sel]+'</b><span></span></div><div><span>Profit or loss</span><b class="'+(gn>=0?'up':'down')+'">'+sgn(gn)+'</b></div><div><span>Money you put in</span><b>KES '+f(D.inv[sel])+'</b></div><div><span>What it was worth</span><b>KES '+f(D.val[sel])+'</b></div>'+(dv?'<div><span>Dividends received (after tax)</span><b>KES '+f(D.cd[sel])+'</b></div>':'')+(cmp?'<div><span>Market (NASI) gain</span><b>'+sgn(D.ns[sel]-D.inv[sel])+'</b></div>':'');
var L=n-1,me=D.inv[L]?gain(L)/D.inv[L]*100:0,nm=D.inv[L]&&D.hasB?(D.ns[L]-D.inv[L])/D.inv[L]*100:0;
document.getElementById('gnt').innerHTML=S.gc?(D.hasB?'Your return is <b class="'+(me>=0?'up':'down')+'">'+(me>=0?'+':'−')+Math.abs(me).toFixed(2)+'%</b>. The same money in the market would be <b>'+(nm>=0?'+':'−')+Math.abs(nm).toFixed(2)+'%</b>, so you are '+(me>=nm?'ahead of':'behind')+' the market.':'Market data is not available yet.'):'';
document.getElementById('gdn').innerHTML=dv?'Adds the dividends you received, <b>after the '+(S.dtax||5)+'% tax</b>, as cash you kept. This also works if you reinvested a dividend, because the new shares count in your cost.':'';
if(n<2)document.getElementById('gdn').innerHTML+='<div>Update prices on other days to see the line grow.</div>';
}

function gdraw(){
var svg=document.getElementById('gch');
if(!svg)return;
var D=gdata();
gpaint(D);
function pos(e){
var n=D.dt.length;if(n<2)return;
var b=svg.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*340,i=Math.round((x-50)/(340-50-8)*(n-1));
gsel=Math.max(0,Math.min(n-1,i));
gpaint(D);
}
svg.addEventListener('pointerdown',pos);
svg.addEventListener('pointermove',function(e){if(e.buttons||e.pointerType==='touch')pos(e)});
}

function glcard(){
var H=holdings();
if(!H.list.length)return '';
var L=H.list.map(function(o){var p=S.prices[o.t],v=p&&p.p?o.q*p.p:o.c;return{t:o.t,g:v-o.c}}).sort(function(a,b){return b.g-a.g});
var mxg=Math.max.apply(0,L.map(function(x){return Math.abs(x.g)}))||1,tot=0;
var rows=L.map(function(x){
tot+=x.g;
var w=Math.max(2,Math.abs(x.g)/mxg*50);
return '<div style="margin-top:12px"><div class="row"><span><b>'+x.t+'</b> <span class="mute">'+name(x.t)+'</span></span><b class="'+(x.g>=0?'up':'down')+'">'+sgn(x.g)+'</b></div><div class="bw"><u></u><i style="background:var(--'+(x.g>=0?'up':'down')+');'+(x.g>=0?'left:50%':'right:50%')+';width:'+w+'%"></i></div></div>';
}).join('');
return '<div class="card"><b>Gain or loss by company</b><div class="mute">Compared with what you paid. Right of the middle is a gain, left is a loss.</div>'+rows
+'<div class="row" style="margin-top:14px;padding-top:10px;border-top:1px solid var(--line)"><b>Total</b><b class="'+(tot>=0?'up':'down')+'">'+sgn(tot)+'</b></div>'
+(L.length>1?'<div class="mute" style="margin-top:10px">Doing best: <b>'+L[0].t+'</b>. Doing worst: <b>'+L[L.length-1].t+'</b>.</div>':'')
+(H.real?'<div class="mute" style="margin-top:6px">Profit from shares you sold (not in the total): KES '+f(H.real)+'</div>':'')
+'</div>';
}
var oS=window.sectorCard;
window.sectorCard=function(){return glcard()+(oS?oS():'')};

var oPf=window.pf;
window.pf=function(){
var h=oPf(),a=h.indexOf('<div class="card"><b>Best and worst performers</b>');
if(a>-1){
var key='price only.</div></div>',e=h.indexOf(key,a);
if(e>-1)h=h.slice(0,a)+h.slice(e+key.length);
}
return h;
};

var oR=window.render;
window.render=function(){oR.apply(this,arguments);if(tab==='pf')gdraw()};

document.addEventListener('click',function(e){
var b=e.target.closest('[data-gm],[data-gc],[data-gd]');
if(!b)return;
if(b.dataset.gm)S.gm=b.dataset.gm;
else if(b.dataset.gc)S.gc=!S.gc;
else S.tr=!S.tr;
save();gsel=null;render();
});

render();
})();

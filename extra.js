// extra.js: broker rates, trade checks, trade notes, monthly summary, graph ranges
(function(){
var NAMES=['Hisa','Dosikaa','ABC Capital','AIB-AXYS Africa','Dyer & Blair','EFG Hermes','Equity Investment Bank','KCB Investment Bank','Faida Investment Bank','Genghis Capital','Kingdom Securities','NCBA Investment Bank','SBG Securities','Standard Investment Bank','Sterling Capital'];
var note='';
/* total % per trade under KES 100,000, from public guides read 25 Dec 2026; 1 = a figure for that firm, 0 = estimate */
var RATES={'Hisa':[1.34,1],'ABC Capital':[2.1,1],'Dyer & Blair':[2.13,1],'EFG Hermes':[2.1,1],'Faida Investment Bank':[2.1,1],'KCB Investment Bank':[2.1,1],'NCBA Investment Bank':[2.1,1],'SBG Securities':[2.12,1],'Sterling Capital':[2.1,1],'AIB-AXYS Africa':[1.63,1]};
document.addEventListener('input',function(e){
if(e.target.id!=='bN')return;
var n=e.target.value.trim(),low=n.toLowerCase(),key=NAMES.filter(function(x){return x.toLowerCase()===low})[0],saved=(S.brokers||{})[n],msg='';
if(saved){$('#bR').value=+(saved.rate*100).toFixed(2);$('#bT').value=saved.dtax;msg='Your saved rates.'}
else if(key){var r=RATES[key]||[2.1,0];$('#bR').value=r[0];
msg=(r[1]?'Filled from a public guide.':'No reliable published rate, so this is an estimate.')+' Confirm it with the firm, then save.'}
$('#bH').textContent=msg;
});
function h(s){return esc(s==null?'':s)}

/* ---- broker rates ---- */
function brokerCard(){
var B=S.brokers||{},cur=S.broker||'',r=((S.rate||0.0134)*100).toFixed(2),d=S.dtax===undefined?5:S.dtax;
return '<div class="card"><b>Broker and tax rates</b><div class="mute" style="font-size:12px;margin:4px 0">Type your stockbroker or investment bank, enter its rates, then save. Tap a saved name to switch. Check the rates with the firm.</div>'
+Object.keys(B).map(function(n){return '<button class="ghost" data-bpick="'+h(n)+'" style="margin:4px 6px 0 0">'+(n===cur?'✓ ':'')+h(n)+'</button>'}).join('')
+'<label>Stockbroker or investment bank</label><input id="bN" list="bl" value="'+h(cur)+'"><datalist id="bl">'+NAMES.map(function(n){return '<option value="'+h(n)+'">'}).join('')+'</datalist>'
+'<label>Broker fee and levies per trade (%)</label><input id="bR" type="number" inputmode="decimal" step="0.01" value="'+r+'"><div class="mute" id="bH" style="font-size:12px"></div>'
+'<label>Tax on dividends (%). Set by tax law, not by your broker</label><input id="bT" type="number" inputmode="decimal" step="0.1" value="'+d+'">'
+'<div style="margin-top:10px"><button class="btn" id="bSave">Save rates</button></div></div>';
}
var ost=window.st;
window.st=function(){return ost().replace(/<div class='card'><b>Money defaults<\/b>[\s\S]*?id='ssave'>Save settings<\/button><\/div><\/div>/,brokerCard)};
function use(n){var b=S.brokers[n];S.broker=n;S.rate=b.rate;S.dtax=b.dtax;save();render();toast('Using '+n+' rates')}

/* ---- never sell before you buy ---- */
function valid(list){
var q={};return list.slice().sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:a.id-b.id}).every(function(x){q[x.t]=(q[x.t]||0)+(x.s==='buy'?x.q:-x.q);return q[x.t]>-0.000001});
}
document.addEventListener('input',function(e){if(e.target.id==='tnote')note=e.target.value});
document.addEventListener('click',function(e){
var el=e.target.closest('#save,#qSave,#dd,#bSave,[data-bpick],[data-gr]');if(!el)return;
function stop(){e.preventDefault();e.stopImmediatePropagation()}
if(el.dataset.bpick){stop();use(el.dataset.bpick);return}
if(el.dataset.gr){stop();S.gr=+el.dataset.gr;save();render();return}
if(el.id==='bSave'){stop();var n=$('#bN').value.trim(),r=parseFloat($('#bR').value),t=parseFloat($('#bT').value);
if(!n||!(r>=0&&r<20)||!(t>=0&&t<100)){toast('Enter a name and both rates');return}
(S.brokers=S.brokers||{})[n]={rate:r/100,dtax:t};use(n);return}
if(el.id==='dd'){var rest=S.trades.filter(function(x){return String(x.id)!==el.dataset.id});
if(valid(S.trades)&&!valid(rest)){stop();toast('Delete the later sale first: it uses these shares')}return}
/* save buttons */
var quick=el.id==='qSave',code=quick?el.dataset.tk:($('#fT')||{}).value,qty=parseFloat(($(quick?'#qQ':'#fQ')||{}).value),date=($(quick?'#qD':'#fD')||{}).value,s=quick?el.dataset.s:side;
code=String(code||'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'');
if(s==='sell'&&qty>0&&date&&!valid(S.trades.concat([{id:Date.now(),s:'sell',t:code,q:qty,d:date}]))){stop();toast('You did not own that many '+code+' shares on that date');return}
var before=S.trades.length,text=note.trim();
setTimeout(function(){if(S.trades.length<=before)return;var x=S.trades[S.trades.length-1];if(text)x.n=text.slice(0,200);note='';var b=(S.brokers||{})[S.broker];if(b)S.rate=b.rate;save()},0);
},true);

/* ---- note box and saved notes ---- */
new MutationObserver(function(){
var fee=$('#fF')||$('#qF');
if(fee&&!$('#tnote'))fee.insertAdjacentHTML('afterend','<label>Note: why this trade? (optional)</label><input id="tnote" maxlength="200" value="'+h(note)+'">');
[].forEach.call(document.querySelectorAll('[data-del]:not([data-n])'),function(b){
b.setAttribute('data-n','1');var x=S.trades.filter(function(t){return String(t.id)===b.dataset.del})[0],box=b.parentNode.firstElementChild;
if(x&&x.n&&box&&box!==b)box.insertAdjacentHTML('beforeend','<div class="mute">“'+h(x.n)+'”</div>');
});
}).observe(document.body,{childList:true,subtree:true});

/* ---- monthly summary ---- */
function month(){
var H=holdings(),m=today().slice(0,7),inn=0,out=0,div=0;
S.trades.forEach(function(x){if(x.d.slice(0,7)===m){if(x.s==='buy')inn+=x.q*x.p+x.fee;else out+=x.q*x.p-x.fee}});
(S.divs||[]).forEach(function(x){if(x.pd.slice(0,7)===m)div+=x.net});
var ks=Object.keys(S.snaps||{}).sort(),old=ks.filter(function(k){return k.slice(0,7)<m}).pop()||ks[0];
var now=0;H.list.forEach(function(o){var p=S.prices[o.t];now+=(p&&p.p?o.q*p.p:o.c)-o.c});
var ch=old?now-(S.snaps[old].tot-S.snaps[old].inv):0;
function row(a,v,sign){return '<div class="row" style="padding:4px 0"><span class="mute">'+a+'</span><b'+(sign?' class="'+(v>=0?'up':'down')+'"':'')+'>KES '+(sign&&v>0?'+':'')+f(v)+'</b></div>'}
return '<div class="card"><b>This month</b>'+row('Money put in',inn)+(out?row('Money from selling',out):'')+row('Dividends received',div)+(old?row('Change in profit or loss on shares held',ch,true):'')+(old&&old.slice(0,7)===m?'<div class="mute" style="font-size:12px">Measured from '+dl(old)+'.</div>':'')+'</div>';
}
var og=window.growthCard;
window.growthCard=function(){
var seg='<div class="seg" style="margin:0 0 8px">'+[[7,'1W'],[30,'1M'],[0,'All']].map(function(a){return '<button data-gr="'+a[0]+'" class="'+((S.gr||0)===a[0]?'on':'')+'">'+a[1]+'</button>'}).join('')+'</div>';
return month()+seg+og();
};
render();
})();

// cost preview, statement, app lock, share
(function(){
var APK='https://github.com/Derrick808-rgb/nse-tracker/releases/latest/download/NSE-Tracker.apk';
/* cost preview */
function preview(){
var box=$('#cprev'),quick=!!$('#qQ'),q=parseFloat(($(quick?'#qQ':'#fQ')||{}).value),p=parseFloat(($(quick?'#qP':'#fP')||{}).value),fe=$(quick?'#qF':'#fF');
if(!fe){return}
if(!box){fe.insertAdjacentHTML('afterend','<div id="cprev" class="mute" style="margin:8px 0"></div>');box=$('#cprev')}
var s=quick?(($('#qSave')||{dataset:{}}).dataset.s):side,r=S.rate||0.0134,fee=parseFloat(fe.value),msg='';
if(q>0&&p>0){if(!(fee>=0))fee=q*p*r;
msg=s==='sell'?'Fee KES '+f(fee)+'. You receive about KES '+f(q*p-fee)+'.'
:'Fee KES '+f(fee)+'. Total KES '+f(q*p+fee)+'. To break even when selling, the price must reach about KES '+f((q*p+fee)/q/(1-r))+'.'}
if(box.textContent!==msg)box.textContent=msg;
}
document.addEventListener('input',preview);
new MutationObserver(preview).observe(document.body,{childList:true,subtree:true});

/* statement (opens in Sheets or Excel) */
function cell(v){v=String(v==null?'':v);if(/^[=+\-@]/.test(v)&&isNaN(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'}
function statement(){
var rows=[['Date','Type','Company','Shares','Price','Fee','Tax','Net KES','Note']];
S.trades.forEach(function(x){rows.push([x.d,x.s,x.t,x.q,x.p,x.fee.toFixed(2),'',(x.s==='buy'?-(x.q*x.p+x.fee):x.q*x.p-x.fee).toFixed(2),x.n||''])});
(S.divs||[]).forEach(function(x){rows.push([x.pd,'dividend',x.t,x.q,x.dps,'',(x.tax||0).toFixed(2),x.net.toFixed(2),''])});
rows=[rows[0]].concat(rows.slice(1).sort(function(a,b){return a[0]<b[0]?-1:1}));
var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(function(r){return r.map(cell).join(',')}).join('\r\n')],{type:'text/csv'}));
a.download='nse-statement-'+today()+'.csv';document.body.appendChild(a);a.click();a.remove();toast('Statement downloaded');
}
/* app lock: stays on this phone */
var KEY='nse-pin',REC='nse-pin-rec';
function word(v){return hash(String(v).trim().toLowerCase())}
function get(){try{return localStorage.getItem(KEY)}catch(e){return null}}
function hash(p){var h=5381,s='nse'+p;for(var i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return String(h)}
function lock(){
if(!get()||$('#lockbox'))return;
try{if(sessionStorage.getItem('nse-open'))return}catch(e){}
var st=document.createElement('style');st.textContent=
'#lockbox{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;color:var(--ink);background:radial-gradient(ellipse 90% 40% at 50% 0%,rgba(var(--acc-rgb),.18),transparent 70%),radial-gradient(ellipse 90% 40% at 50% 100%,rgba(var(--glow-rgb),.22),transparent 70%),var(--bg);transition:opacity .35s}'
+'#lockbox svg{width:100%;max-width:340px;height:120px;overflow:visible}#lkLine{fill:none;stroke:var(--brand);stroke-width:3;stroke-linejoin:round;stroke-linecap:round}#lkDot{fill:var(--brand)}'
+'#lockbox.bad #lkLine{stroke:var(--down)}#lockbox.bad #lkDot{fill:var(--down)}#lockbox.bad #lkDots{animation:lkShake .4s}'
+'#lkDots{display:flex;gap:16px}#lkDots i{width:14px;height:14px;border-radius:50%;border:2px solid var(--brand);transition:.2s}#lkDots i.on{background:var(--brand);transform:scale(1.25)}'
+'#lkPad{display:grid;grid-template-columns:repeat(3,72px);gap:12px}#lkPad button{height:72px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink);font:600 24px Outfit,sans-serif;transition:transform .1s}#lkPad button:active{transform:scale(.9);background:rgba(var(--acc-rgb),.3)}'
+'@keyframes lkShake{25%{transform:translateX(-10px)}75%{transform:translateX(10px)}}@media(max-height:640px){#lockbox svg{height:60px}#lkPad button{height:56px}}';
var d=document.createElement('div');d.id='lockbox';
d.innerHTML='<svg viewBox="0 0 340 120" preserveAspectRatio="none"><polyline id="lkLine"/><circle id="lkDot" r="6"/></svg><b>Enter your PIN</b><div id="lkDots"><i></i><i></i><i></i><i></i></div><div id="lkPad">'
+[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(function(k){return k===''?'<span></span>':'<button data-k="'+k+'">'+k+'</button>'}).join('')+'</div>';
d.appendChild(st);document.body.appendChild(d);
/* the live line: it drifts, climbs with each digit, falls on a wrong PIN */
var v='',pts=[],level=75,t=0,line=d.querySelector('#lkLine'),dot=d.querySelector('#lkDot');
for(var i=0;i<35;i++)pts.push(75);
function tick(){if(!d.isConnected)return;t++;pts.push(level+Math.sin(t/2)*7+Math.random()*10-5);pts.shift();
line.setAttribute('points',pts.map(function(y,i){return i*10+','+y.toFixed(1)}).join(' '));dot.setAttribute('cx',340);dot.setAttribute('cy',pts[34].toFixed(1));setTimeout(tick,110)}
tick();
function dots(){[].forEach.call(d.querySelectorAll('#lkDots i'),function(x,i){x.className=i<v.length?'on':''});if(!d.classList.contains('bad'))level=75-v.length*14}
d.querySelector('#lkPad').addEventListener('click',function(e){
var k=e.target.dataset.k;if(k===undefined||v.length>3)return;
v=k==='⌫'?v.slice(0,-1):v+k;dots();if(v.length<4)return;
if(hash(v)===get()){level=5;try{sessionStorage.setItem('nse-open','1')}catch(e){}setTimeout(function(){d.style.opacity=0;setTimeout(function(){d.remove()},350)},300)}
else{d.classList.add('bad');level=112;toast('Wrong PIN');setTimeout(function(){d.classList.remove('bad');v='';dots()},600)}
});
var rec=null;try{rec=localStorage.getItem(REC)}catch(e){}
if(rec){d.insertAdjacentHTML('beforeend','<button class="ghost" id="pinF">Forgot PIN?</button>');
d.querySelector('#pinF').addEventListener('click',function(){
d.querySelector('#lkPad').remove();d.querySelector('#lkDots').remove();
this.outerHTML='<input id="pinR" placeholder="Your recovery word" autocomplete="off" style="max-width:220px;text-align:center"><button class="btn" id="pinOk">Remove PIN</button>';
d.querySelector('#pinOk').addEventListener('click',function(){
if(word(d.querySelector('#pinR').value)!==rec){toast('Wrong recovery word');return}
try{localStorage.removeItem(KEY);localStorage.removeItem(REC)}catch(e){}
d.remove();render();toast('PIN removed. Set a new one in Settings')});
});}
}
/* remember the current colours for the opening animation */
setInterval(function(){try{var c=getComputedStyle(document.documentElement);localStorage.setItem('nse-splash',c.getPropertyValue('--bg').trim()+'|'+c.getPropertyValue('--brand').trim())}catch(e){}},3000);
var away=0;document.addEventListener('visibilitychange',function(){if(document.hidden)away=Date.now();else if(away&&Date.now()-away>30000){try{sessionStorage.removeItem('nse-open')}catch(e){}lock()}});
/* settings card */
var prev=window.st;
window.st=function(){var on=!!get();return prev()+'<div class="card"><b>Tools</b><div style="margin-top:8px"><button class="ghost" id="xCsv">Download statement</button> <button class="ghost" id="xShare">Share this app</button></div><label>'+(on?'App lock is on. Enter your PIN to turn it off':'App lock: choose a 4-digit PIN')+'</label><input id="xPin" type="password" inputmode="numeric" maxlength="4">'+(on?'':'<label>Recovery word, in case you forget the PIN</label><input id="xRec" autocomplete="off">')+'<div style="margin-top:8px"><button class="btn" id="xLock">'+(on?'Turn lock off':'Turn lock on')+'</button></div></div>'};
document.addEventListener('click',function(e){
var id=(e.target.closest('#xCsv,#xShare,#xLock')||{}).id;if(!id)return;
if(id==='xCsv')statement();
else if(id==='xShare'){var data={title:'NSE Tracker',text:'Track your NSE shares with this app',url:APK};
if(navigator.share)navigator.share(data).catch(function(){});else navigator.clipboard.writeText(APK).then(function(){toast('Link copied')})}
else{var v=$('#xPin').value;if(!/^\d{4}$/.test(v)){toast('Enter 4 digits');return}
try{if(!get()){var w=$('#xRec').value;if(w.trim().length<4){toast('Add a recovery word of 4 or more letters');return}localStorage.setItem(REC,word(w));localStorage.setItem(KEY,hash(v));toast('App lock on')}else if(hash(v)===get()){localStorage.removeItem(KEY);localStorage.removeItem(REC);toast('App lock off')}else{toast('Wrong PIN');return}}catch(x){toast('Could not save the PIN');return}
render()}
});
lock();render();
})();

// phone back button: company page -> list -> Portfolio -> exit
(function(){
var pushed=0,skip=false,sh=$('#sheet');
function open(){return !!sh&&sh.classList.contains('show')}
function depth(){return (tab!=='pf'?1:0)+(open()?1:0)}
function sync(){
if(skip)return;var d=depth();
while(pushed<d){history.pushState({nse:++pushed},'')}
if(pushed>d){var n=pushed-d;pushed=d;skip=true;history.go(-n)}
}
document.addEventListener('click',function(){setTimeout(sync,0)},true);
window.addEventListener('popstate',function(){
if(skip){skip=false;sync();return}
if(pushed>0)pushed--;
if(open())sh.classList.remove('show');else if(tab!=='pf'){tab='pf';render()}
});
})();

// price history saved online, so trends come back after a reinstall
(function(){
var H=null,sig='';
function ts(d){return Date.parse(d+'T15:00:00+03:00')}
function dayOf(t){return new Date(t+3*36e5).toISOString().slice(0,10)}
function apply(){
var days=Object.keys(H).sort(),codes={};
days.forEach(function(d){for(var t in H[d].p)codes[t]=1;if(H[d].nasi){S.nasi=S.nasi||{};if(!S.nasi[d])S.nasi[d]=H[d].nasi}});
Object.keys(codes).forEach(function(t){
var s=S.prices[t]||(S.prices[t]={hist:[]}),by={};
days.forEach(function(d){if(H[d].p[t])by[d]=[ts(d),H[d].p[t]]});
(s.hist||[]).forEach(function(x){by[dayOf(x[0])]=x});
s.hist=Object.keys(by).sort().map(function(d){return by[d]}).slice(-30);
if(!s.p){s.p=s.hist[s.hist.length-1][1]}
});
/* rebuild the portfolio graph from your trades and the closing prices */
var all=S.trades,snaps=S.snaps||(S.snaps={});
Object.keys(snaps).forEach(function(d){if(snaps[d].h)delete snaps[d]});
try{days.forEach(function(d){
if(snaps[d])return;
S.trades=all.filter(function(x){return x.d<=d});if(!S.trades.length)return;
var o={inv:0,tot:0,by:{},h:1};
holdings().list.forEach(function(h){var p=H[d].p[h.t],v=p?h.q*p:h.c;o.tot+=v;o.inv+=h.c;o.by[h.t]=[v,h.c]});
if(o.inv)snaps[d]=o;
})}finally{S.trades=all}
save();
}
function check(){
if(!H)return;
var now=S.trades.map(function(x){return x.id}).join()+'|'+Object.keys(S.prices).length;
if(now===sig)return;
apply();sig=S.trades.map(function(x){return x.id}).join()+'|'+Object.keys(S.prices).length;
var a=document.activeElement,sh=$('#sheet');
if((tab==='pf'||tab==='mk')&&!(sh&&sh.classList.contains('show'))&&!(a&&a.tagName==='INPUT'))render();
}
fetch('history.json?t='+Date.now()).then(function(r){return r.json()}).then(function(j){H=j.days;check();setInterval(check,3000)}).catch(function(){});
})();

// wide screens: cards share each row and stretch to fill it
(function(){
var W='main#app,main#app .wide';
var s=document.createElement('style');s.textContent=
'@media (min-width:700px){main#app{max-width:none!important;padding-left:24px;padding-right:24px}'
+'main#app,main#app .wide{display:flex;flex-wrap:wrap;column-gap:14px;align-content:flex-start;align-items:stretch}'
+'main#app>*,main#app .wide>*{flex:1 1 100%;min-width:0;box-sizing:border-box}'
+'main#app>.card,main#app .wide>.card{flex:1 1 340px}'
+'main#app .card.form{display:flex;flex-wrap:wrap;column-gap:14px}main#app .card.form>*{flex:1 1 100%}main#app .card.form>.fld{flex:1 1 280px}.fld input,.fld select{width:100%}'
+'nav{margin-left:auto!important;margin-right:auto!important}#sheetBody{max-width:900px;margin-left:auto;margin-right:auto}}'
+'@media (max-height:500px){#lockbox{gap:6px!important;padding:8px!important;justify-content:safe center!important;overflow-y:auto}#lockbox svg{display:none}#lkPad{gap:6px!important;grid-template-columns:repeat(3,56px)!important}#lkPad button{height:44px!important;font-size:18px!important}}';
document.head.appendChild(s);
/* lists of cards sit inside boxes: let those share rows too */
function spread(){[].forEach.call(document.querySelectorAll('#app div:not(.card):not(.wide):not(.row):not(.seg)'),function(d){
if(d.querySelector(':scope>.card'))d.classList.add('wide')});
if(window.innerWidth<700)return;
/* search bars go on top */
var app=$('#app'),top=app&&app.querySelector(':scope>.seg,:scope>h1');
var find=app&&[].filter.call(app.querySelectorAll('input[placeholder]'),function(i){return /Search by name/.test(i.placeholder)})[0];
var news=$('#nsq'),box=find||(news&&news.closest('.card'));
if(box&&top&&box.parentNode===app&&top.nextElementSibling!==box)app.insertBefore(box,top.nextElementSibling);
/* long forms: fields sit side by side */
[].forEach.call(document.querySelectorAll('#app .card'),function(c){
var l=c.querySelectorAll(':scope>label');if(l.length<3)return;c.classList.add('form');
[].forEach.call(l,function(x){var n=x.nextElementSibling;if(!n||!/INPUT|SELECT|TEXTAREA/.test(n.tagName))return;
var w=document.createElement('div');w.className='fld';c.insertBefore(w,x);w.appendChild(x);w.appendChild(n)});
});}
new MutationObserver(spread).observe(document.body,{childList:true,subtree:true});spread();
})();

// keep the page still behind a company page, and add info to roomy cards
(function(){
var s=document.createElement('style');s.textContent=
'html:has(.sheet.show),html:has(.sheet.show) body{overflow:hidden!important;overscroll-behavior:none}.sheet>div{overscroll-behavior:contain}'
+'.card:has(>.xinfo){flex-wrap:wrap;align-content:flex-start}.card>.xinfo{flex:1 1 100%}'
+'.xinfo{border-top:1px solid var(--line);margin-top:12px;padding-top:10px;font-size:13px}.xinfo div{display:flex;justify-content:space-between;gap:10px;padding:3px 0}.xinfo span{color:var(--mute)}'
+'@media (min-width:700px){.sheet>div{max-width:none!important;border-radius:0}#mlist .card:first-child [style*="height"]{max-height:110px}}';
document.head.appendChild(s);
function rows(a){return a.map(function(r){return '<div><span>'+r[0]+'</span><b>'+r[1]+'</b></div>'}).join('')}
function add(c,html){if(c&&!c.querySelector(':scope>.xinfo'))c.insertAdjacentHTML('beforeend','<div class="xinfo">'+html+'</div>')}
function card(re){return [].filter.call(document.querySelectorAll('#app .card'),function(c){return re.test(c.textContent.slice(0,60))})[0]}
function fill(){
if(window.innerWidth<700)return;
var H=holdings().list,fees=0,div=0;
S.trades.forEach(function(x){fees+=x.fee||0});(S.divs||[]).forEach(function(x){div+=x.net});
if(tab==='pf'&&H.length){
var v=0,c=0,up=0,big=null,bv=0;H.forEach(function(o){var p=S.prices[o.t],x=p&&p.p?o.q*p.p:o.c;v+=x;c+=o.c;if(x>=o.c)up++;if(x>bv){bv=x;big=o.t}});
add(card(/^\s*You put in/),rows([['Companies you own',H.length],['In profit / in loss',up+' / '+(H.length-up)],['Rise needed to break even',v<c?((c-v)/v*100).toFixed(2)+'%':'You are ahead'],['Fees paid so far','KES '+f(fees)],['Dividends received','KES '+f(div)],['Largest holding',big+' ('+Math.round(bv/v*100)+'%)']]));
add(card(/^\s*Where your money/),rows([['Largest holding',big+' · KES '+f(bv)],['Average per company','KES '+f(v/H.length)]]));
}
if(tab==='st'){
add(card(/^\s*Data/),rows([['Trades recorded',S.trades.length],['Dividends recorded',(S.divs||[]).length],['Companies watched',(S.watch||[]).length||Object.keys(S.watch||{}).length],['Price alerts',(S.alerts||[]).length],['Fees paid','KES '+f(fees)]]));
add(card(/^\s*Install app/),'<b>Tips</b><div><span>Turn your phone sideways to see more cards at once.</span></div><div><span>Settings → Tools can download your statement and share the app.</span></div><div><span>Phone Back steps back one screen.</span></div>');
}
if(tab==='nw')[].forEach.call(document.querySelectorAll('#mlist>.card'),function(c){
if(!CO||c.querySelector(':scope>.xinfo'))return;
var text=c.textContent,t=Object.keys(CO).filter(function(k){return new RegExp('\\b'+k+'\\b').test(text)||(name(k)!==k&&text.indexOf(name(k))>-1)})[0];
if(!t||!CO[t].about)return;
var p=S.prices[t];
add(c,'<b>About '+esc(name(t))+'</b><div><span>'+esc((CO[t].about.match(/^.*?\.(\s|$)/)||[CO[t].about])[0])+'</span></div>'+(p&&p.p?rows([[t+' price now','KES '+f(p.p)]]):''));
});
var g=card(/^\s*Saving for something/);
if(tab==='pf'&&g&&H.length){
var list=H.map(function(o){var p=S.prices[o.t];return[o.t,p&&p.p?(o.q*p.p-o.c)/o.c*100:0]}).sort(function(a,b){return b[1]-a[1]});
var pc=function(x){return x[0]+' '+(x[1]>=0?'+':'')+x[1].toFixed(2)+'%'};
add(g,rows([['Best so far',pc(list[0])],['Weakest so far',pc(list[list.length-1])]]));
}
}
var CO=null;fetch('companies.json').then(function(r){return r.json()}).then(function(j){CO=j;fill()}).catch(function(){});
var wait;new MutationObserver(function(){clearTimeout(wait);wait=setTimeout(fill,150)}).observe(document.querySelector('#app'),{childList:true,subtree:true});fill();
})();

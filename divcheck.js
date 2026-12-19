(function(){
// Dividend check: shows on each company page whether the company pays dividends
// steadily, using the Financial history table already on the page.
var MIN=3; // years of dividend data needed before we call a company consistent
function num(x){
var s=String(x==null?'':x).trim().toLowerCase();
if(s==='none')return 0;
var v=parseFloat(s.replace(/,/g,''));
return isNaN(v)?NaN:v;
}
// rows: newest first, each {y, eps, dps}
function check(rows){
var known=rows.filter(function(r){return !isNaN(r.dps)});
var n=known.length,paid=known.filter(function(r){return r.dps>0}).length;
var out={n:n,paid:paid,chips:[]};
if(n===0){out.label=['No dividend data yet','m'];return out}
if(paid===0)out.label=['Not paying dividends','m'];
else if(n<MIN)out.label=['Not enough history yet','m'];
else if(paid===n)out.label=['Consistent payer','up'];
else if(paid/n>=0.6)out.label=['Irregular payer','gold'];
else out.label=['Weak payer','down'];
out.chips.push(['Paid in '+paid+' of '+n+' year'+(n===1?'':'s')+' on record',paid===n&&n>=MIN?'up':paid===0?'m':n<MIN?'m':'gold']);
if(paid>0||known[0].dps>0){
var a=known[0],b=known[1];
if(a.dps===0)out.chips.push(['No dividend in '+a.y,'down']);
else if(b){
if(b.dps===0)out.chips.push(['Restarted in '+a.y,'gold']);
else if(a.dps>b.dps)out.chips.push(['Dividend rising ('+b.dps+' to '+a.dps+')','up']);
else if(a.dps<b.dps)out.chips.push(['Dividend cut ('+b.dps+' to '+a.dps+')','down']);
else out.chips.push(['Dividend steady','up']);
}
}
var p=known.filter(function(r){return r.eps>0})[0];
if(p&&p.dps>0){
var po=p.dps/p.eps*100;
out.chips.push(['Pays out '+Math.round(po)+'% of profit ('+p.y+')',po<=70?'up':po<=100?'gold':'down']);
}
return out;
}
function read(fin){
var rows=[];
[].forEach.call(fin.children,function(d){
var s=d.children;
if(!s||s.length!==5)return;
var y=s[0].textContent.trim();
if(!y||y.toLowerCase()==='year')return;
rows.push({y:y,eps:num(s[3].textContent),dps:num(s[4].textContent)});
});
return rows;
}
function chip(c){
var st='margin:0 6px 6px 0;display:inline-block'+(c[1]==='gold'?';color:var(--gold)':c[1]==='m'?';color:var(--mute)':'');
return '<span class="chip '+(c[1]==='up'||c[1]==='down'?c[1]:'')+'" style="'+st+'">'+c[0]+'</span>';
}
function card(o){
var l=o.label,lc=l[1]==='up'||l[1]==='down'?l[1]:'';
var lst=l[1]==='gold'?' style="color:var(--gold)"':l[1]==='m'?' style="color:var(--mute)"':'';
return '<div class="card" id="dvc" data-sig="'+o.sig+'"><div class="row"><b>Dividend check</b><b class="'+lc+'"'+lst+'>'+l[0]+'</b></div>'
+'<div style="margin-top:8px">'+o.chips.map(chip).join('')+'</div>'
+'<div class="mute" style="font-size:12px;margin-top:2px">Based on the years in the table below. A company that paid before can still cut or skip a dividend, so this is a guide, not a promise.'
+(o.n<MIN&&o.paid>0?' With fewer than '+MIN+' years on record, it is too early to call a company consistent.':'')+'</div></div>';
}
var busy=false;
function fix(){
busy=false;
var fin=document.getElementById('fin'),rt=document.getElementById('rt');
if(!fin||!rt)return;
var rows=read(fin);
var old=document.getElementById('dvc');
if(!rows.length){if(old)old.remove();return}
var o=check(rows);
o.sig=rows.map(function(r){return r.y+':'+r.eps+':'+r.dps}).join('|');
if(old){if(old.getAttribute('data-sig')===o.sig)return;old.remove()}
rt.insertAdjacentHTML('afterend',card(o));
}
function queue(){if(busy)return;busy=true;requestAnimationFrame(fix)}
(window.__nseWatch||function(f){new MutationObserver(f).observe(document.body,{childList:true,subtree:true,characterData:true})})(queue);
queue();
window.dividendCheck=check;
})();

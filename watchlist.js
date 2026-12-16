(function(){
var view='all';
var origMk=window.mk;
window.watchCard=function(){return''};
function seg(){
var n=(S.watch||[]).length;
return '<div class="seg"><button data-mv="all" class="'+(view==='all'?'on':'')+'">All companies</button><button data-mv="watch" class="'+(view==='watch'?'on':'')+'">★ Watchlist ('+n+')</button></div>';
}
function row(t){
var pr=S.prices[t],ch=pr&&pr.prev?(pr.p-pr.prev)/pr.prev*100:null;
return '<div class="card row" data-info="'+t+'"><div><span class="tick">'+t+'</span><div class="mute">'+name(t)+'</div></div>'+spark(pr&&pr.hist)+'<div style="text-align:right">'+(pr&&pr.p?'<b>'+f(pr.p)+'</b>':'<span class="mute">Set price</span>')+(ch!==null?'<div class="chip '+(ch>=0?'up':'down')+'">'+pc(ch)+'</div>':'')+'</div></div>';
}
window.mk=function(){
if(view==='watch'){
var W=sortBySector((S.watch||[]).slice());
return '<h1>NSE market</h1>'+seg()+(W.length?W.map(row).join(''):'<div class="card empty">You are not watching any company yet. Open a company in All companies and tap ☆ Watch.</div>');
}
var h=origMk(),i=h.indexOf('</h1>');
return i>-1?h.slice(0,i+5)+seg()+h.slice(i+5):seg()+h;
};
document.addEventListener('click',function(e){
var b=e.target.closest('[data-mv]');
if(b){view=b.dataset.mv;render();return}
if(view==='watch'&&tab==='mk'&&e.target.closest('#sc'))setTimeout(render,0);
});
render();
})();

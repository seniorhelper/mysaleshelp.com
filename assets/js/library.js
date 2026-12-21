(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s);};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};

/* ---------- mobile nav ---------- */
var hamb=$("#hamb"),mob=$("#mobnav");
if(hamb&&mob){
  hamb.addEventListener("click",function(){
    var open=mob.classList.toggle("open");
    hamb.setAttribute("aria-expanded",open?"true":"false");
    document.body.style.overflow=open?"hidden":"";
    document.body.classList.toggle("navopen",open);
  });
  $$("#mobnav a").forEach(function(a){
    a.addEventListener("click",function(){
      mob.classList.remove("open");hamb.setAttribute("aria-expanded","false");
      document.body.style.overflow="";document.body.classList.remove("navopen");
    });
  });
}

/* ---------- matching, shared with the homepage engine ---------- */
var STOP={"the":1,"a":1,"an":1,"is":1,"it":1,"its":1,"to":1,"i":1,"we":1,"you":1,"of":1,"and":1,"for":1,"in":1,"on":1,"that":1,"this":1,"my":1,"our":1,"me":1,"be":1,"are":1,"was":1,"im":1,"do":1,"does":1,"have":1,"has":1,"with":1,"at":1,"but":1,"so":1};
function norm(s){return (s||"").toLowerCase().replace(/[^a-z0-9\s']/g," ").replace(/\s+/g," ").trim();}
function toks(s){return norm(s).split(" ").filter(function(w){return w.length>1&&!STOP[w];});}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function famKey(o){return o.c.split(" ")[0];}

DB.forEach(function(o,i){ o._i=i; o._blob=norm(o.q+" "+o.k+" "+(CATS[famKey(o)]?CATS[famKey(o)].n:"")); });

function score(query,o){
  var q=norm(query); if(!q) return 0;
  var s=0;
  if(o._blob.indexOf(q)>-1) s+=60;
  if(norm(o.q).indexOf(q)>-1) s+=40;
  var qt=toks(query), kt=o._blob;
  qt.forEach(function(w){
    if(kt.indexOf(" "+w+" ")>-1||kt.indexOf(w+" ")===0||kt.slice(-w.length)===w) s+=12;
    else if(kt.indexOf(w)>-1) s+=7;
    else if(w.length>4&&kt.indexOf(w.slice(0,Math.max(4,w.length-2)))>-1) s+=4;
  });
  return s;
}

/* ---------- state ---------- */
var active=null, query="", allOpen=false;

function matches(o){
  if(active && famKey(o)!==active) return false;
  if(query){
    var q=query.trim();
    if(q.length<3) return o._blob.indexOf(norm(q))>-1;
    return score(q,o)>=10;
  }
  return true;
}

var DEEP={"its-too-expensive":"price-is-too-high","your-competitor-quoted-me-less":"other-company-is-cheaper","theyre-cheaper-than-you":"other-company-is-cheaper","we-cant-afford-it-right-now":"cant-afford-it-right-now","i-need-to-think-about-it":"i-need-to-think-about-it","i-want-to-wait-until-the-new":"wait-until-spring","were-waiting-until-after-tax-season":"wait-until-spring","put-me-down-for-next-year":"wait-until-spring","i-need-to-talk-to-my-partner":"i-need-to-talk-to-my-spouse","my-spouse-handles-all-the-finances":"i-need-to-talk-to-my-spouse","my-partner-is-going-to-say-its":"i-need-to-talk-to-my-spouse","im-getting-three-other-quotes":"getting-other-bids","send-me-an-email-and-ill-take":"send-me-the-quote"};
function card(o,n){
  return '<article class="obj'+(allOpen?" open":"")+'" id="'+o.id+'" data-i="'+o._i+'">'+
    '<h3 class="obj-h"><button class="obj-btn" type="button" aria-expanded="'+(allOpen?"true":"false")+'" aria-controls="body-'+o.id+'">'+
      '<span class="obj-n">'+n+'</span>'+
      '<span class="obj-q">&ldquo;'+esc(o.q)+'&rdquo;</span>'+
      '<span class="obj-plus" aria-hidden="true">+</span></button></h3>'+
    '<div class="obj-body" id="body-'+o.id+'">'+
      '<p class="lab">The reframe</p><div class="reframe">'+esc(o.f)+'</div>'+
      '<p class="lab">Say this</p>'+
      o.s.map(function(x){return '<div class="script">'+esc(x)+'</div>';}).join("")+
      '<p class="lab">Power move</p><div class="power">'+o.p+'</div>'+
      '<div class="obj-tools"><button class="mini" type="button" data-copy="'+o._i+'">Copy the scripts</button>'+
      '<a class="permalink" href="#'+o.id+'">Link to this objection</a>'+
      (DEEP[o.id]?'<a class="permalink deep-link" href="/objection-library/'+DEEP[o.id]+'/">Full talk track and drill &rarr;</a>':'')+'</div>'+
    '</div></article>';
}

function render(){
  var box=$("#libResults"); if(!box) return;
  var html="", shown=0, n=0;
  ORDER.forEach(function(k){
    var items=DB.filter(function(o){ return famKey(o)===k && matches(o); });
    if(!items.length) return;
    shown+=items.length;
    html+='<section class="fam" id="'+SLUG[k]+'" data-fam="'+k+'">'+
      '<div class="fam-head"><span class="fam-dot" style="background:'+CATS[k].col+'"></span>'+
      '<h2>'+esc(CATS[k].n)+' objections</h2><span class="fam-count">'+items.length+'</span></div>'+
      '<p class="fam-desc">'+esc(DESC[k])+'</p>';
    items.forEach(function(o){ n++; html+=card(o,n); });
    html+='</section>';
  });
  box.innerHTML=html;
  $("#libEmpty").classList.toggle("on",shown===0);
  $("#jumpBox").style.display=(active||query)?"none":"";
  var c=$("#libCount");
  if(c) c.textContent=(active||query)
    ? ("Showing "+shown+" of "+DB.length+" objections")
    : ("Showing all "+DB.length+" objections across 12 families");
}

/* ---------- filters ---------- */
(function(){
  var box=$("#libFilters"); if(!box) return;
  function pill(k,label,count){
    var b=document.createElement("button");
    b.type="button"; b.className="filt"; b.setAttribute("data-k",k||"");
    b.setAttribute("aria-pressed",k?"false":"true");
    b.innerHTML=(k?'<span class="fdot" style="background:'+CATS[k].col+'"></span>':'')+label+' <span class="fct">'+count+'</span>';
    return b;
  }
  box.appendChild(pill(null,"All",DB.length));
  ORDER.forEach(function(k){
    box.appendChild(pill(k,CATS[k].n,DB.filter(function(o){return famKey(o)===k;}).length));
  });
  box.addEventListener("click",function(e){
    var b=e.target.closest("[data-k]"); if(!b) return;
    active=b.getAttribute("data-k")||null;
    $$(".filt",box).forEach(function(x){x.setAttribute("aria-pressed","false");});
    b.setAttribute("aria-pressed","true");
    render();
    var top=$("#controls");
    if(top) window.scrollTo({top:top.offsetTop-4,behavior:"smooth"});
  });
})();

/* ---------- filter box ---------- */
(function(){
  var f=$("#libForm"),i=$("#libInput"),c=$("#libClear"),x=$("#libExpand"),t;
  if(f) f.addEventListener("submit",function(e){e.preventDefault();query=i.value;render();});
  if(i) i.addEventListener("input",function(){
    c.classList.toggle("on",i.value.length>0);
    clearTimeout(t);
    t=setTimeout(function(){ query=i.value; render(); },260);
  });
  if(c) c.addEventListener("click",function(){ i.value="";c.classList.remove("on");query="";render();i.focus(); });
  if(x) x.addEventListener("click",function(){
    allOpen=!allOpen; x.textContent=allOpen?"Collapse all":"Expand all"; render();
  });
})();

/* ---------- open, close, copy ---------- */
document.addEventListener("click",function(e){
  var btn=e.target.closest?e.target.closest(".obj-btn"):null;
  if(btn){
    var open=btn.closest(".obj").classList.toggle("open");
    btn.setAttribute("aria-expanded",open?"true":"false");
    return;
  }
  var q=e.target.closest?e.target.closest(".faq-q"):null;
  if(q){ q.parentElement.classList.toggle("open"); return; }
  var cb=e.target.closest?e.target.closest("[data-copy]"):null;
  if(cb){
    var o=DB[parseInt(cb.getAttribute("data-copy"),10)];
    var txt='OBJECTION: "'+o.q+'"\n\nREFRAME: '+o.f+'\n\nSAY THIS:\n1) '+o.s[0]+'\n2) '+(o.s[1]||"")+
      '\n\nPOWER MOVE: '+o.p.replace(/<[^>]+>/g,"")+'\n\nSource: mysaleshelp.com/objection-library/#'+o.id;
    var done=function(){cb.textContent="Copied";cb.classList.add("done");setTimeout(function(){cb.textContent="Copy the scripts";cb.classList.remove("done");},2200);};
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done,function(){});}
    else{var ta=document.createElement("textarea");ta.value=txt;document.body.appendChild(ta);ta.select();try{document.execCommand("copy");done();}catch(err){}ta.remove();}
  }
});

/* ---------- deep links ----------
   #libResults ships PRE-RENDERED with all objections so crawlers and language
   models see the whole library without executing JS. render() only runs once
   the visitor filters, searches, or arrives on a deep link. */
function openById(id,scroll){
  var el=document.getElementById(id);
  if(!el||!el.classList.contains("obj")) return false;
  el.classList.add("open");
  var b=el.querySelector(".obj-btn"); if(b) b.setAttribute("aria-expanded","true");
  if(scroll) setTimeout(function(){ el.scrollIntoView({behavior:"smooth",block:"start"}); },80);
  return true;
}
(function(){
  var s=window.location.search;
  var mc=/[?&]cat=([a-z]+)/.exec(s);
  var mq=/[?&]q=([^&]+)/.exec(s);
  var changed=false;
  if(mc&&CATS[mc[1]]){
    active=mc[1]; changed=true;
    var b=document.querySelector('.filt[data-k="'+active+'"]');
    if(b){ $$(".filt").forEach(function(x){x.setAttribute("aria-pressed","false");}); b.setAttribute("aria-pressed","true"); }
  }
  if(mq){
    query=decodeURIComponent(mq[1].replace(/\+/g," "));
    var i=$("#libInput"); if(i){ i.value=query; $("#libClear").classList.add("on"); }
    changed=true;
  }
  if(changed) render();
  var h=window.location.hash?window.location.hash.slice(1):"";
  if(h){
    if(!openById(h,true)){
      var el=document.getElementById(h);
      if(el) setTimeout(function(){ el.scrollIntoView({behavior:"smooth",block:"start"}); },140);
    }
  }
})();
window.addEventListener("hashchange",function(){
  var h=window.location.hash.slice(1);
  if(h) openById(h,false);
});

})();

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

/* ---------- FAQ ---------- */
$$(".faq-q").forEach(function(b){
  b.setAttribute("aria-expanded","false");
  b.addEventListener("click",function(){
    var open=b.parentElement.classList.toggle("open");
    b.setAttribute("aria-expanded",open?"true":"false");
  });
});

/* ===================================================================
   GLOSSARY FILTERING

   Every term is server-rendered in #glResults, so crawlers, AI answer
   engines, and no-JS visitors get the complete glossary. This script
   only shows and hides what is already in the DOM — the definitions
   are never duplicated into JavaScript.
   =================================================================== */
var ORDER=["proc", "disc", "obj", "psy", "met", "pros", "prc", "meth", "role", "field", "mod"];
var CATS={"proc": {"n": "Process & Pipeline", "col": "#E85C16"}, "disc": {"n": "Discovery & Questioning", "col": "#0F6157"}, "obj": {"n": "Objections & Closing", "col": "#A93B5B"}, "psy": {"n": "Psychology & Persuasion", "col": "#5C4E9E"}, "met": {"n": "Metrics & Forecasting", "col": "#1F6E9C"}, "pros": {"n": "Prospecting & Outreach", "col": "#B8873B"}, "prc": {"n": "Pricing & Negotiation", "col": "#8A5A2B"}, "meth": {"n": "Methodologies & Frameworks", "col": "#146B62"}, "role": {"n": "Roles, Team & Comp", "col": "#4A7C93"}, "field": {"n": "In-Home & Field Selling", "col": "#C74704"}, "mod": {"n": "Modern & AI-Era Selling", "col": "#3E4F87"}};
var active=null, query="";

function norm(s){
  return s.toLowerCase()
    .replace(/[\u2018\u2019]/g,"'").replace(/[\u201C\u201D]/g,'"')
    .replace(/[^a-z0-9\s']/g," ").replace(/\s+/g," ").trim();
}

var TERMS=$$(".term").map(function(el){
  return {
    el:el,
    cat:el.getAttribute("data-c"),
    letter:(el.getAttribute("data-t")||"?").charAt(0).toUpperCase(),
    blob:norm(el.getAttribute("data-t")+" "+(el.getAttribute("data-a")||"")+" "+el.textContent)
  };
});

function apply(){
  var q=norm(query), shown=0, perGroup={};
  TERMS.forEach(function(t){
    var ok=true;
    if(active && t.cat!==active) ok=false;
    if(ok && q && t.blob.indexOf(q)===-1) ok=false;
    t.el.hidden=!ok;
    if(ok){ shown++; perGroup[t.cat]=(perGroup[t.cat]||0)+1; }
  });
  ORDER.forEach(function(k){
    var g=document.getElementById("cat-"+k);
    if(g) g.hidden=!perGroup[k];
  });
  var empty=$("#glEmpty");
  if(empty) empty.classList.toggle("on",shown===0);
  var c=$("#glCount");
  if(c) c.textContent=(active||q)
    ? ("Showing "+shown+" of "+TERMS.length+" terms")
    : ("Showing all "+TERMS.length+" terms across "+ORDER.length+" categories");
}

function resetFilters(){
  active=null; query="";
  var i=$("#glInput"); if(i) i.value="";
  $$(".filt").forEach(function(x){ x.setAttribute("aria-pressed", x.getAttribute("data-k")===""?"true":"false"); });
  apply();
}

/* category filters */
(function(){
  var box=$("#glFilters"); if(!box) return;
  var counts={}; TERMS.forEach(function(t){ counts[t.cat]=(counts[t.cat]||0)+1; });

  function addBtn(k,label,color,count){
    var b=document.createElement("button");
    b.type="button"; b.className="filt"; b.setAttribute("data-k",k);
    b.setAttribute("aria-pressed",k===""?"true":"false");
    b.innerHTML=(color?'<span class="dotc" style="background:'+color+'"></span>':'')+label+' <span class="ct">'+count+'</span>';
    box.appendChild(b);
  }
  addBtn("","All","",TERMS.length);
  ORDER.forEach(function(k){
    if(!CATS[k]) return;
    addBtn(k,CATS[k].n,CATS[k].col,counts[k]||0);
  });

  box.addEventListener("click",function(e){
    var b=e.target.closest("[data-k]"); if(!b) return;
    active=b.getAttribute("data-k")||null;
    $$(".filt",box).forEach(function(x){ x.setAttribute("aria-pressed","false"); });
    b.setAttribute("aria-pressed","true");
    apply();
    var c=$("#glControls");
    if(c) window.scrollTo({top:c.offsetTop-4,behavior:"smooth"});
  });
})();

/* A to Z jump */
(function(){
  var box=$("#glAlpha"); if(!box) return;
  var have={}; TERMS.forEach(function(t){ have[t.letter]=1; });
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(function(L){
    var b=document.createElement("button");
    b.type="button"; b.textContent=L; b.setAttribute("aria-label","Jump to terms starting with "+L);
    if(!have[L]){ b.disabled=true; }
    b.addEventListener("click",function(){
      resetFilters();
      var hit=TERMS.filter(function(t){ return t.letter===L; })[0];
      if(hit) setTimeout(function(){ hit.el.scrollIntoView({behavior:"smooth",block:"start"}); },60);
    });
    box.appendChild(b);
  });
})();

/* search */
(function(){
  var f=$("#glSearch"), i=$("#glInput"), c=$("#glClear"), r=$("#glReset"), t;
  if(f) f.addEventListener("submit",function(e){ e.preventDefault(); query=i.value; apply(); });
  if(i) i.addEventListener("input",function(){ clearTimeout(t); t=setTimeout(function(){ query=i.value; apply(); },220); });
  if(c) c.addEventListener("click",resetFilters);
  if(r) r.addEventListener("click",function(){ resetFilters(); i.focus(); });
})();

/* deep links: ?cat= , ?q= , and #term-slug */
(function(){
  var m=/[?&]cat=([a-z]+)/.exec(window.location.search);
  var q=/[?&]q=([^&]+)/.exec(window.location.search);
  var changed=false;
  if(m&&CATS[m[1]]){ active=m[1]; changed=true; }
  if(q){
    query=decodeURIComponent(q[1].replace(/\+/g," "));
    var i=$("#glInput"); if(i) i.value=query;
    changed=true;
  }
  if(changed){
    apply();
    if(active){
      var b=document.querySelector('.filt[data-k="'+active+'"]');
      if(b){ $$(".filt").forEach(function(x){x.setAttribute("aria-pressed","false");}); b.setAttribute("aria-pressed","true"); }
    }
  }
  if(window.location.hash){
    var el=document.querySelector(window.location.hash);
    if(el) setTimeout(function(){ el.scrollIntoView({behavior:"smooth",block:"start"}); },200);
  }
})();

/* copy a permalink for any term */
document.addEventListener("click",function(e){
  var a=e.target.closest?e.target.closest(".permalink"):null;
  if(!a) return;
  e.preventDefault();
  var url=window.location.origin+window.location.pathname+a.getAttribute("href");
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(url).then(function(){
      var old=a.textContent; a.textContent="copied";
      setTimeout(function(){ a.textContent=old; },1600);
    },function(){});
  }
  history.replaceState(null,"",a.getAttribute("href"));
});

})();

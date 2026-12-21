(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s);};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}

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

/* ---------- one scroll reveal, applied only to listed blocks ---------- */
if("IntersectionObserver" in window && !reduced){
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } });
  },{threshold:.15,rootMargin:"0px 0px -40px 0px"});
  $$(".rev").forEach(function(el,i){ el.style.transitionDelay=(Math.min(i%4,3)*0.06)+"s"; io.observe(el); });
}else{
  $$(".rev").forEach(function(el){ el.classList.add("in"); });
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
   TECHNIQUE LAB
   =================================================================== */
var TECH=[
{
  id:"price-conditioning",
  name:"Price conditioning",
  tease:"Set the frame before the number lands",
  line:"Several of the companies around town run around $30,000 for something like this. But don't worry, we aren't anywhere close to that.",
  where:"Just before the price, and never after it.",
  doing:"A price is meaningless in isolation. This gives the buyer a reference point so your number is heard against something instead of against nothing, and it lets relief do work that discounting would otherwise have to do.",
  why:"Whoever supplies the first number owns the scale everything after it gets measured on. If you skip this, the buyer supplies their own anchor, and the one in their head is almost always lower than reality.",
  rule:"The comparison has to be true. If nobody in town charges $30,000, you have not conditioned a price, you have told a lie that your buyer will discover on the third quote."
},
{
  id:"tie-down",
  name:"Tie-downs",
  tease:"Small agreements before the big one",
  line:"Is having a company with these kinds of credentials and this reputation important to you?",
  where:"Woven through the presentation, roughly one every few minutes.",
  doing:"Confirms you are still together before you move on. Each yes is small, honest, and specific, so the final decision is the eighth yes rather than the first.",
  why:"Buyers who have agreed out loud to the criteria find it far harder to object on those criteria later, and you find out immediately when something has not landed instead of at the end.",
  rule:"A tie-down checks agreement. It does not manufacture it. If the honest answer is no, that is the information you needed, and the correct move is to stop and ask why."
},
{
  id:"spin",
  name:"Question-sequence selling",
  tease:"Situation, problem, implication, payoff",
  line:"What kind of benefits would your family get from installing this electronic air cleaner?",
  where:"Late in discovery, once a problem has been named.",
  doing:"Hands the persuasion job to the buyer. They build the picture in their own head, in their own words, attached to their own family, which makes it far more convincing than anything you could have said.",
  why:"Nobody sells anyone better than they sell themselves. A claim from a stranger gets filed under things a salesperson said. A picture the buyer just built is a memory they made.",
  rule:"Ask it about a benefit your product genuinely delivers. Asking someone to imagine an outcome you cannot produce is the most expensive kind of lie, because they will remember imagining it."
},
{
  id:"trial-close",
  name:"Trial closes",
  tease:"Test readiness before you ask",
  line:"If I can find you exactly what you're looking for at the right price today, are you ready to move forward now?",
  where:"Before the real close, and after any objection you think you've resolved.",
  doing:"Measures temperature without spending the close. A yes tells you to proceed. A no tells you there is an unresolved objection, and now you can go find it instead of walking into it blind.",
  why:"The two most common closing errors are asking into an objection nobody surfaced, and missing a buyer who was ready three minutes ago. One question prevents both.",
  rule:"When the trial close returns a no, the answer is a question, not more pressure. 'What would need to be true?' is the follow-up, every time."
},
{
  id:"self-selling",
  name:"Self-selling questions",
  tease:"Stop describing the benefit, ask them to",
  line:"What do you think your back is going to feel like after a month of sleeping on proper support?",
  where:"Anywhere you were about to make a claim.",
  doing:"Converts your assertion into their conclusion. Their version comes with their history attached, which is a stronger argument than anything you would have written.",
  why:"Mental rehearsal builds the association between your product and the outcome they want. That association is what a decision is actually made of.",
  rule:"If you would be embarrassed for them to hold you to the picture they just built, do not ask the question."
},
{
  id:"isolation",
  name:"The isolation question",
  tease:"Turn an endless queue into a list",
  line:"If we solved that, is there anything else keeping you from moving forward?",
  where:"Immediately after acknowledging any objection, before answering it.",
  doing:"Bounds the problem. Without it you solve objection one and receive objection two, then three, forever, which is the most demoralizing pattern in selling.",
  why:"People rarely volunteer their full list. Asking for it converts an infinite process into a finite one you can actually finish.",
  rule:"Ask it to find the real concern, not to trap someone into agreeing there is only one. If they name four things, you write down four things."
},
{
  id:"reduction",
  name:"Reduction to the real ratio",
  tease:"Break the number into an honest denominator",
  line:"That's $71 a month across the seven years it'll be in your house. What's the current setup costing you every month you keep it?",
  where:"After price conditioning, during any cost conversation.",
  doing:"Moves the comparison from your price against zero to your price against the cost of the problem continuing.",
  why:"Buyers evaluate a lump sum emotionally and a ratio rationally. Showing both gives them a way to justify the decision to themselves and to a spouse.",
  rule:"Use the real lifespan and the real math. Dividing a subscription by a lifetime is a trick, and buyers who catch it stop believing every other number you gave them."
},
{
  id:"advance",
  name:"The forward-moving close",
  tease:"Ask for the next step, not the whole decision",
  line:"Does it make sense to get the measurement on the calendar so you're working from real numbers instead of an estimate?",
  where:"The end of every conversation, without exception.",
  doing:"Replaces a large, deliberation-restarting question with a small, specific, easy one that still moves the deal.",
  why:"Next-step booking rate is the strongest early predictor of close rate there is, because it is a behavior you can control today that shows up in revenue one cycle later.",
  rule:"The next step has to be genuinely useful to them. A meeting scheduled only to keep the deal alive is a meeting they will cancel."
}
];

(function buildLab(){
  var list=$("#labList"), panel=$("#specimen");
  if(!list||!panel) return;

  function render(i){
    var t=TECH[i];
    panel.innerHTML=
      '<div class="spec-head"><b>'+esc(t.name)+'</b><em>'+esc(t.where)+'</em></div>'+
      '<div class="spec-body">'+
        '<div class="spec-line"><q>'+esc(t.line)+'</q></div>'+
        '<div class="spec-grid">'+
          '<div class="spec-cell"><h4>What it\'s doing</h4><p>'+esc(t.doing)+'</p></div>'+
          '<div class="spec-cell"><h4>Why it works</h4><p>'+esc(t.why)+'</p></div>'+
        '</div>'+
        '<div class="spec-rule"><b>The rule:</b> '+esc(t.rule)+'</div>'+
      '</div>';
    $$(".lab-btn",list).forEach(function(b,bi){ b.setAttribute("aria-selected",bi===i?"true":"false"); });
  }

  TECH.forEach(function(t,i){
    var b=document.createElement("button");
    b.type="button"; b.className="lab-btn"; b.setAttribute("role","tab");
    b.setAttribute("aria-selected",i===0?"true":"false");
    b.innerHTML='<strong>'+esc(t.name)+'</strong><span>'+esc(t.tease)+'</span>';
    b.addEventListener("click",function(){ render(i); });
    list.appendChild(b);
  });
  render(0);
})();

/* ===================================================================
   REVENUE GAP CALCULATOR
   =================================================================== */
var GAP_TEXT="";
(function(){
  var conv=$("#c_conv"),deal=$("#c_deal"),rate=$("#c_rate");
  if(!conv) return;
  var money=function(n){ return "$"+Math.round(n).toLocaleString("en-US"); };

  function calc(){
    var c=Math.max(0,parseFloat(conv.value)||0);
    var d=Math.max(0,parseFloat(deal.value)||0);
    var r=Math.min(99,Math.max(0,parseFloat(rate.value)||0));
    var now=c*d*(r/100);
    var then=c*d*(Math.min(99,r+7)/100);
    var gap=(then-now)*12;
    $("#c_now").textContent=money(now);
    $("#c_then").textContent=money(then);
    $("#c_gap").textContent=money(gap);
    GAP_TEXT=c+" conversations/mo at "+money(d)+" avg deal, "+r+"% close rate. Modeled gap at +7 points: "+money(gap)+"/yr.";
    var f=$("#gapField"); if(f) f.value=GAP_TEXT;
  }
  [conv,deal,rate].forEach(function(el){ el.addEventListener("input",calc); });
  calc();

  var send=$("#sendNumber");
  if(send){
    send.addEventListener("click",function(){
      var msg=$("#f_msg");
      if(msg && !msg.value.trim()) msg.value="Ran the numbers on your page: "+GAP_TEXT+" ";
      setTimeout(function(){ var n=$("#f_name"); if(n) n.focus(); },420);
    });
  }
})();

/* ===================================================================
   FORMS — Lead Net (see /assets/lead.js)
   =================================================================== */

function wireForm(opts){
  var f=$(opts.form); if(!f) return;
  var status=$(opts.status), btn=$(opts.btn), loadedAt=Date.now();
  function say(cls,msg){ status.className="fstat on "+cls; status.innerHTML=msg; }

  f.addEventListener("submit",function(e){
    e.preventDefault();
    var hp=f.querySelector('[name="_honey"]');
    if(hp&&hp.value) return;
    if(Date.now()-loadedAt<3500){ say("warn","Give the form a moment, then send again."); return; }

    var bad=false;
    opts.required.forEach(function(id){
      var el=$(id); if(!el) return;
      if(!el.value.trim()){ el.style.borderColor="#E85C16"; bad=true; } else { el.style.borderColor=""; }
    });
    var em=opts.email?$(opts.email):null;
    if(em&&em.value.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim())){ em.style.borderColor="#E85C16"; bad=true; }
    if(bad){ say("err","Please fill in the required fields with valid details."); return; }
    var chk=window.MSHLead?MSHLead.check(f):"Please call 1-800-481-8638.";
    if(chk){ say("err",esc(chk)); return; }

    if(GAP_TEXT && !f.querySelector('[name="Revenue_Gap_Estimate"]')){
      var hid=document.createElement("input");
      hid.type="hidden"; hid.name="Revenue_Gap_Estimate"; hid.value=GAP_TEXT; f.appendChild(hid);
    }

    var label=btn.textContent;
    btn.disabled=true; btn.textContent="Sending";
    say("warn","Sending.");

    MSHLead.send(f)
      .then(function(){
        say("ok","<strong>Sent.</strong> We'll get back to you shortly.");
        btn.textContent="Sent"; f.reset();
        markDone();
        if(opts.onSuccess) opts.onSuccess();
      })
      .catch(function(){
        say("err","<strong>That did not go through.</strong> Please call 1-800-481-8638.");
        btn.disabled=false; btn.textContent=label;
      });
  });
}

/* ===================================================================
   MODALS — one scroll trigger, one exit trigger, never both open
   =================================================================== */
function store(k,v){
  try{ if(v===undefined) return window.sessionStorage.getItem(k); window.sessionStorage.setItem(k,v); }
  catch(e){ return null; }
}
var converted=false, openAt=0;
function markDone(){ converted=true; store("msh_mk_done","1"); }
function isDone(){ return converted||store("msh_mk_done")==="1"; }

function openModal(el){
  if(!el||isDone()) return false;
  if($(".modal.open")) return false;
  el.classList.add("open");
  document.body.style.overflow="hidden";
  openAt=Date.now();
  var first=el.querySelector("input:not([type=hidden])");
  if(first) setTimeout(function(){ first.focus(); },120);
  return true;
}
function closeModal(el){
  if(!el) return;
  el.classList.remove("open");
  document.body.style.overflow="";
}
function wireModal(id,xId,laterId){
  var el=$(id); if(!el) return el;
  if($(xId)) $(xId).addEventListener("click",function(){ closeModal(el); });
  if($(laterId)) $(laterId).addEventListener("click",function(){ closeModal(el); });
  el.addEventListener("click",function(e){ if(e.target===el) closeModal(el); });
  return el;
}
var quoteModal=wireModal("#quoteModal","#quoteX","#quoteLater");
var exitModal=wireModal("#exitModal","#exitX","#exitLater");

document.addEventListener("keydown",function(e){
  if(e.key==="Escape"){ var open=$(".modal.open"); if(open) closeModal(open); }
  if(e.key!=="Tab") return;
  var m=$(".modal.open"); if(!m) return;
  var f=$$("button, [href], input, select, textarea",m).filter(function(el){return !el.disabled&&el.offsetParent!==null;});
  if(!f.length) return;
  var first=f[0],last=f[f.length-1];
  if(e.shiftKey&&document.activeElement===first){ e.preventDefault(); last.focus(); }
  else if(!e.shiftKey&&document.activeElement===last){ e.preventDefault(); first.focus(); }
});

wireForm({form:"#leadForm",status:"#formStatus",btn:"#leadSubmit",required:["#f_name","#f_company","#f_phone","#f_email","#f_msg"],email:"#f_email"});
wireForm({form:"#quoteForm",status:"#quoteStatus",btn:"#quoteSubmit",required:["#q_name","#q_company","#q_phone","#q_email"],email:"#q_email",
          onSuccess:function(){ setTimeout(function(){ closeModal(quoteModal); },2800); }});
wireForm({form:"#exitForm",status:"#exitStatus",btn:"#exitSubmit",required:["#x_name","#x_phone"],
          onSuccess:function(){ setTimeout(function(){ closeModal(exitModal); },2800); }});

/* scroll trigger at 55% depth, once */
(function(){
  if(!quoteModal) return;
  var fired=false, ticking=false;
  window.addEventListener("scroll",function(){
    if(fired||ticking||isDone()) return;
    ticking=true;
    requestAnimationFrame(function(){
      var h=document.documentElement.scrollHeight-window.innerHeight;
      if(h>0 && (window.scrollY/h)>=0.55){ fired=true; store("msh_mk_scroll","1"); openModal(quoteModal); }
      ticking=false;
    });
  },{passive:true});
})();

/* exit trigger: desktop pointer leaving the top of the viewport,
   or a fast upward flick on touch, which is the closest mobile has to exit intent */
(function(){
  if(!exitModal) return;
  var fired=false;
  function tryExit(){
    if(fired||isDone()) return;
    if($(".modal.open")) return;
    if(openAt && Date.now()-openAt<60000) return;   /* don't stack on a just-dismissed popup */
    if(window.scrollY<300) return;                  /* they never really engaged */
    fired=true;
    openModal(exitModal);
  }
  document.addEventListener("mouseout",function(e){
    if(!e.relatedTarget && e.clientY<=0 && window.innerWidth>900) tryExit();
  });
  var lastY=window.scrollY, lastT=Date.now();
  window.addEventListener("scroll",function(){
    var y=window.scrollY, t=Date.now(), dt=t-lastT;
    if(dt>40){
      var v=(lastY-y)/dt;
      if(v>2.2 && y<600 && window.innerWidth<=900) tryExit();
      lastY=y; lastT=t;
    }
  },{passive:true});
})();

})();
/* print buttons on guide pages */
Array.prototype.forEach.call(document.querySelectorAll("[data-print]"),function(b){b.addEventListener("click",function(){window.print();});});

(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s);};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Header height is owned by CSS (--hdr) and never recomputed at runtime.
   Measuring a border-box sticky header and writing the result back into the
   variable that sets its own height is what made the old page creep on resize. */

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
      mob.classList.remove("open");hamb.setAttribute("aria-expanded","false");document.body.style.overflow="";document.body.classList.remove("navopen");
    });
  });
}

/* ===================================================================
   OBJECTION ENGINE
   =================================================================== */
var STOP={"the":1,"a":1,"an":1,"is":1,"it":1,"its":1,"to":1,"i":1,"we":1,"you":1,"of":1,"and":1,"for":1,"in":1,"on":1,"that":1,"this":1,"my":1,"our":1,"me":1,"be":1,"are":1,"was":1,"im":1,"do":1,"does":1,"have":1,"has":1,"with":1,"at":1,"but":1,"so":1};
function norm(s){return (s||"").toLowerCase().replace(/[^a-z0-9\s']/g," ").replace(/\s+/g," ").trim();}
function toks(s){return norm(s).split(" ").filter(function(w){return w.length>1&&!STOP[w];});}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function famKey(o){return o.c.split(" ")[0];}
function famName(o){var k=famKey(o);return CATS[k]?CATS[k].n:"General";}

DB.forEach(function(o,i){ o._i=i; o._blob=norm(o.q+" "+o.k+" "+famName(o)); });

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
  if(qt.length){ s=s*(1+Math.min(qt.length,6)*0.03); }
  return s;
}

function renderResults(list,query){
  var box=$("#results"); if(!box) return;
  if(!list.length){
    box.innerHTML='<div class="nores"><h3>No exact match, but you\'re not stuck.</h3>'+
      '<p>Try fewer words, or the buyer\'s actual phrasing. Every objection belongs to one of twelve families, and the family tells you the move.</p>'+
      '<p style="margin-top:12px"><a href="#families" class="btn btn-line">See the twelve families</a></p></div>';
    return;
  }
  var html='<div class="res-head"><span>'+list.length+' match'+(list.length===1?"":"es")+' for &ldquo;'+esc(query)+'&rdquo;</span><span>Tap a card for the scripts</span></div>';
  list.forEach(function(o,idx){
    html+='<div class="res'+(idx===0?" open":"")+'" data-i="'+o._i+'">'+
      '<button class="res-top" type="button" aria-expanded="'+(idx===0?"true":"false")+'">'+
        '<span class="res-fam">'+esc(famName(o))+'</span>'+
        '<span class="res-q">&ldquo;'+esc(o.q)+'&rdquo;</span><span class="res-plus" aria-hidden="true">+</span>'+
      '</button>'+
      '<div class="res-body">'+
        '<p class="lab">The reframe</p><div class="reframe">'+esc(o.f)+'</div>'+
        '<p class="lab">Say this</p>'+
        o.s.map(function(x){return '<div class="script">'+esc(x)+'</div>';}).join("")+
        '<p class="lab">Power move</p><div class="power">'+o.p+'</div>'+
        '<button class="mini" type="button" data-copy="'+o._i+'">Copy the scripts</button>'+
      '</div></div>';
  });
  box.innerHTML=html;
}

function runSearch(q){
  q=(q||"").trim();
  var box=$("#results");
  if(!q){ if(box) box.innerHTML=""; return; }
  var out=[];
  DB.forEach(function(o){ var s=score(q,o); if(s>=10) out.push({o:o,s:s}); });
  out.sort(function(a,b){return b.s-a.s;});
  renderResults(out.slice(0,8).map(function(x){return x.o;}),q);
}

var fform=$("#finderForm"),finput=$("#objInput"),fclear=$("#objClear");
if(fform&&finput){
  fform.addEventListener("submit",function(e){e.preventDefault();runSearch(finput.value);});
  var deb;
  finput.addEventListener("input",function(){
    fclear.classList.toggle("on",finput.value.length>0);
    clearTimeout(deb);
    deb=setTimeout(function(){
      if(finput.value.trim().length>2) runSearch(finput.value);
      else if(!finput.value.trim()) $("#results").innerHTML="";
    },340);
  });
  fclear.addEventListener("click",function(){finput.value="";fclear.classList.remove("on");$("#results").innerHTML="";finput.focus();});
}

document.addEventListener("click",function(e){
  var top=e.target.closest?e.target.closest(".res-top"):null;
  if(top){
    var card=top.parentElement;
    var open=card.classList.toggle("open");
    top.setAttribute("aria-expanded",open?"true":"false");
    return;
  }
  var cb=e.target.closest?e.target.closest("[data-copy]"):null;
  if(cb){
    var o=DB[parseInt(cb.getAttribute("data-copy"),10)];
    var txt='OBJECTION: "'+o.q+'"\n\nREFRAME: '+o.f+'\n\nSAY THIS:\n1) '+o.s[0]+'\n2) '+(o.s[1]||"")+'\n\nPOWER MOVE: '+o.p.replace(/<[^>]+>/g,"")+'\n\nSource: mysaleshelp.com';
    var done=function(){cb.textContent="Copied";cb.classList.add("done");setTimeout(function(){cb.textContent="Copy the scripts";cb.classList.remove("done");},2200);};
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done,function(){});}
    else{var ta=document.createElement("textarea");ta.value=txt;document.body.appendChild(ta);ta.select();try{document.execCommand("copy");done();}catch(x){}ta.remove();}
  }
});

/* hint chips */
var HINTS=["It's too expensive","I need to think about it","Send me some information","We're happy with our current provider","I need to talk to my partner","Now's not a good time","What if it doesn't work?","I'm getting three other quotes","We're fine as we are","I've never heard of you","Can you do better on price?","We don't have time"];
var hintBox=$("#hints");
if(hintBox&&finput){
  HINTS.forEach(function(c){
    var b=document.createElement("button");b.type="button";b.className="hint";b.textContent=c;
    b.addEventListener("click",function(){finput.value=c;fclear.classList.add("on");runSearch(c);});
    hintBox.appendChild(b);
  });
}
if($("#dbCount")) $("#dbCount").textContent=DB.length;
if($("#scriptCount")) $("#scriptCount").textContent=DB.reduce(function(a,o){return a+o.s.length;},0);

/* hero transcript type-in: one orchestrated moment */
(function(){
  var el=$("#saidText"),wrap=$("#said"),clock=$("#consoleClock");
  if(!el) return;
  var line="Look, it's just too expensive for us right now.";
  if(reduced){ el.textContent=line; wrap.classList.add("done"); return; }
  var i=0,secs=11;
  var tick=setInterval(function(){
    el.textContent=line.slice(0,++i);
    if(i>=line.length){
      clearInterval(tick);
      setTimeout(function(){wrap.classList.add("done");},900);
    }
  },38);
  var ct=setInterval(function(){
    secs++;
    if(clock) clock.textContent="00:"+(secs<10?"0":"")+secs;
    if(secs>=24) clearInterval(ct);
  },1000);
})();

/* deep link ?objection= */
(function(){
  var m=/[?&]objection=([^&]+)/.exec(window.location.search);
  if(m&&finput){
    var v=decodeURIComponent(m[1].replace(/\+/g," "));
    finput.value=v; fclear.classList.add("on"); runSearch(v);
  }
})();

/* ===================================================================
   SPIN THE WHEEL
   =================================================================== */
var WKEYS=Object.keys(CATS);
var SEG=WKEYS.length, ARC=360/SEG, rotation=0, spinning=false, spins=0, wTimer=null;

(function buildWheel(){
  var svg=$("#wheelSvg"); if(!svg) return;
  var cx=200,cy=200,r=194,html="";
  WKEYS.forEach(function(k,i){
    var a0=(i*ARC-90)*Math.PI/180, a1=((i+1)*ARC-90)*Math.PI/180;
    var x0=cx+r*Math.cos(a0),y0=cy+r*Math.sin(a0),x1=cx+r*Math.cos(a1),y1=cy+r*Math.sin(a1);
    html+='<path d="M'+cx+' '+cy+' L'+x0.toFixed(2)+' '+y0.toFixed(2)+' A'+r+' '+r+' 0 0 1 '+x1.toFixed(2)+' '+y1.toFixed(2)+' Z" fill="'+CATS[k].col+'" stroke="#0C1A2B" stroke-width="2"/>';
    /* labels run radially: a 12-segment wheel gives ~67px of arc but ~120px of spoke */
    var mid=(i+0.5)*ARC-90;
    var mr=r*0.63;
    var tx=cx+mr*Math.cos(mid*Math.PI/180), ty=cy+mr*Math.sin(mid*Math.PI/180);
    var nrm=((mid%360)+360)%360;
    var rot=(nrm>90&&nrm<270)?mid+180:mid;
    var label=CATS[k].n;
    var fs=label.length<=6?16:label.length<=8?14.5:13;
    html+='<text x="'+tx.toFixed(1)+'" y="'+ty.toFixed(1)+'"'+
      ' transform="rotate('+rot.toFixed(1)+' '+tx.toFixed(1)+' '+ty.toFixed(1)+')"'+
      ' text-anchor="middle" dominant-baseline="central"'+
      ' font-family="Bricolage Grotesque, system-ui, sans-serif" font-weight="800" font-size="'+fs+'"'+
      ' fill="#FFFFFF">'+label+'</text>';
  });
  html+='<circle cx="200" cy="200" r="195.5" fill="none" stroke="#0C1A2B" stroke-width="6"/>';
  svg.innerHTML=html;
})();

function wheelPick(key){
  var pool=DB.filter(function(o){return famKey(o)===key;});
  if(!pool.length) pool=DB;
  return pool[Math.floor(Math.random()*pool.length)];
}

function showDrill(o,key){
  var box=$("#drillOut"); if(!box) return;
  box.innerHTML='<span class="wo-fam">'+esc(CATS[key].n)+'</span>'+
    '<p style="font-size:.85rem;color:var(--dust);margin:0 0 8px;font-weight:600">The buyer says</p>'+
    '<div class="wo-q">&ldquo;'+esc(o.q)+'&rdquo;</div>'+
    '<p class="wo-count" id="woCount">Say your answer out loud. 15 seconds.</p>'+
    '<div class="wo-bar"><i id="woBar"></i></div>'+
    '<button class="btn btn-line btn-block" type="button" id="woShow">Show me the answer</button>'+
    '<div class="wo-reveal" id="woReveal">'+
      '<p class="lab">The reframe</p><div class="reframe">'+esc(o.f)+'</div>'+
      '<p class="lab">Say this</p><div class="script">'+esc(o.s[0])+'</div>'+
      (o.s[1]?'<div class="script">'+esc(o.s[1])+'</div>':'')+
      '<p class="lab">Power move</p><div class="power">'+o.p+'</div>'+
      '<button class="mini" type="button" data-copy="'+o._i+'">Copy the scripts</button>'+
    '</div>';

  var left=15,bar=$("#woBar"),cnt=$("#woCount");
  clearInterval(wTimer);
  wTimer=setInterval(function(){
    left--;
    if(bar) bar.style.width=Math.max(0,(left/15)*100)+"%";
    if(cnt) cnt.textContent=left>0?("Say your answer out loud. "+left+" seconds."):"Time. Here's how I'd handle it.";
    if(left<=0){ clearInterval(wTimer); reveal(); }
  },1000);

  function reveal(){
    var r=$("#woReveal"),b=$("#woShow");
    if(r) r.classList.add("on");
    if(b) b.style.display="none";
    clearInterval(wTimer);
  }
  var sb=$("#woShow"); if(sb) sb.addEventListener("click",reveal);
}

var spinBtn=$("#spinBtn");
if(spinBtn){
  spinBtn.addEventListener("click",function(){
    if(spinning) return;
    spinning=true; spinBtn.disabled=true;
    var hub=$("#hubText"); if(hub) hub.textContent="...";
    var idx=Math.floor(Math.random()*SEG);
    var target=360*(4+Math.floor(Math.random()*3)) + (360-(idx*ARC+ARC/2));
    rotation+=target;
    var svg=$("#wheelSvg");
    if(svg) svg.style.transform="rotate("+rotation+"deg)";
    var wait=reduced?60:4700;
    setTimeout(function(){
      spinning=false; spinBtn.disabled=false;
      if(hub) hub.textContent="SPIN";
      spins++;
      var sc=$("#spinCount");
      if(sc) sc.textContent=spins===1?"1 spin so far. Nine more is a real drill.":(spins+" spins so far. Ten is a real drill.");
      var key=WKEYS[idx];
      showDrill(wheelPick(key),key);
    },wait);
  });
}

/* ===================================================================
   LIGHTBOX
   =================================================================== */
var lb=$("#lightbox"),fr=$("#figFrame"),lbc=$("#lbClose");
function openLb(){ if(lb){lb.classList.add("open");document.body.style.overflow="hidden";} }
function closeLb(){ if(lb){lb.classList.remove("open");document.body.style.overflow="";} }
if(fr){ fr.addEventListener("click",openLb); fr.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();openLb();}}); }
if(lbc) lbc.addEventListener("click",closeLb);
if(lb) lb.addEventListener("click",function(e){ if(e.target===lb) closeLb(); });

/* ===================================================================
   SCRATCH-OFF
   =================================================================== */
var DISCOUNT_CODE="";
(function(){
  var cv=$("#scratchCanvas"); if(!cv) return;
  DISCOUNT_CODE="MSH-"+Math.random().toString(36).slice(2,6).toUpperCase()+"-10";
  var pc=$("#prizeCode"); if(pc) pc.textContent="Code: "+DISCOUNT_CODE;

  var ctx=cv.getContext("2d"),drawing=false,revealed=false,W=0,H=0;
  function paint(){
    var rect=cv.getBoundingClientRect();
    W=cv.width=Math.max(10,Math.round(rect.width));
    H=cv.height=Math.max(10,Math.round(rect.height));
    var g=ctx.createLinearGradient(0,0,W,H);
    g.addColorStop(0,"#B8873B"); g.addColorStop(.35,"#E4C88A"); g.addColorStop(.62,"#9B6F26"); g.addColorStop(1,"#D8B468");
    ctx.globalCompositeOperation="source-over";
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    ctx.fillStyle="rgba(12,26,43,.26)";
    ctx.font="600 14px 'Public Sans', system-ui, sans-serif"; ctx.textAlign="center";
    for(var y=26;y<H;y+=40){ for(var x=0;x<W+150;x+=175){ ctx.fillText("scratch here",x+((y/40)%2)*82,y); } }
    revealed=false;
  }
  paint();
  window.addEventListener("resize",function(){ if(!revealed) paint(); });

  function pos(e){
    var r=cv.getBoundingClientRect();
    var p=e.touches&&e.touches[0]?e.touches[0]:e;
    return {x:(p.clientX-r.left)*(cv.width/r.width),y:(p.clientY-r.top)*(cv.height/r.height)};
  }
  var lastCheck=0;
  function check(){
    var now=Date.now(); if(now-lastCheck<220) return; lastCheck=now;
    try{
      var d=ctx.getImageData(0,0,cv.width,cv.height).data,clearPx=0,total=0;
      for(var i=3;i<d.length;i+=4*24){ total++; if(d[i]<40) clearPx++; }
      if(total&&clearPx/total>0.42) win();
    }catch(err){}
  }
  function scratch(e){
    if(!drawing||revealed) return;
    e.preventDefault();
    var p=pos(e);
    ctx.globalCompositeOperation="destination-out";
    ctx.beginPath(); ctx.arc(p.x,p.y,Math.max(20,W*0.055),0,Math.PI*2); ctx.fill();
    check();
  }
  function win(){
    if(revealed) return; revealed=true;
    cv.style.transition="opacity .5s"; cv.style.opacity="0";
    setTimeout(function(){cv.style.display="none";},550);
    var h=$("#scratchHint"); if(h) h.innerHTML="You revealed <strong style='color:#fff'>10% off</strong>. Your code is <strong style='color:#fff'>"+DISCOUNT_CODE+"</strong>.";
    var c=$("#scratchClaim"); if(c) c.classList.add("on");
    var hidden=$("#hiddenCode"); if(hidden) hidden.value=DISCOUNT_CODE;
    var mcode=$("#modalCode"); if(mcode) mcode.value=DISCOUNT_CODE;
  }
  ["mousedown","touchstart"].forEach(function(ev){cv.addEventListener(ev,function(e){drawing=true;scratch(e);},{passive:false});});
  ["mousemove","touchmove"].forEach(function(ev){cv.addEventListener(ev,scratch,{passive:false});});
  ["mouseup","mouseleave","touchend","touchcancel"].forEach(function(ev){cv.addEventListener(ev,function(){drawing=false;},{passive:true});});
})();

/* ===================================================================
   ARCADE
   =================================================================== */
$$(".tab").forEach(function(t){
  t.addEventListener("click",function(){
    $$(".tab").forEach(function(x){x.setAttribute("aria-selected","false");});
    $$(".game").forEach(function(x){x.classList.remove("on");x.hidden=true;});
    t.setAttribute("aria-selected","true");
    var p=$("#game-"+t.getAttribute("data-game"));
    if(p){p.classList.add("on");p.hidden=false;}
  });
});

var WORDS=[
 ["DISCOVERY","The phase where you map current state, desired state, cost of the gap, and the decision process."],
 ["OBJECTION","A request for information delivered in the grammar of refusal."],
 ["QUALIFY","Determining whether a prospect matches your written criteria before investing time."],
 ["PIPELINE","The set of live opportunities, organized by stage, that predicts future revenue."],
 ["REFRAME","Changing the axis of comparison a buyer is using to evaluate your offer."],
 ["CHAMPION","The internal advocate who sells your solution in rooms you are not in."],
 ["ANCHOR","The first number mentioned, which biases every number that follows."],
 ["ISOLATE","Confirming an objection is the only thing standing between you and a yes."],
 ["RAPPORT","Earned trust that comes from useful questions, not from small talk."],
 ["CADENCE","The defined rhythm and sequence of follow-up touches after a conversation."],
 ["ATTRITION","The rate at which customers or reps leave over a given period."],
 ["UPSELL","Expanding an existing customer into a higher-value version of what they have."],
 ["REFERRAL","A warm introduction from an existing customer, the cheapest lead you will ever get."],
 ["GATEKEEPER","The person whose job includes deciding whether you reach the decision maker."],
 ["SCORECARD","The written definition of what a good sales call contains, used to coach objectively."],
 ["INERTIA","The status quo, statistically the most common competitor in any market."],
 ["CLOSING","The administrative confirmation of a decision the buyer already made."],
 ["PROSPECT","A potential buyer who meets your qualifying criteria but has not yet purchased."],
 ["TIEDOWN","A small confirming question that checks you and the buyer are still together."],
 ["DISQUALIFY","Deciding early that a prospect is not a fit, and saying so."]
];
var scr={i:-1,ans:"",score:0,streak:0,best:0};
function shuffleStr(w){
  var a=w.split(""),out;
  do{ for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;} out=a.join(""); }while(out===w&&w.length>1);
  return out;
}
function newScramble(){
  var n; do{ n=Math.floor(Math.random()*WORDS.length); }while(n===scr.i&&WORDS.length>1);
  scr.i=n; scr.ans=WORDS[n][0];
  var el=$("#scrWord"); if(el) el.textContent=shuffleStr(scr.ans);
  var cl=$("#scrClue"); if(cl) cl.textContent=WORDS[n][1];
  var m=$("#scrMsg"); if(m){m.textContent="";m.className="gmsg";}
  var inp=$("#scrInput"); if(inp) inp.value="";
}
function checkScramble(){
  var inp=$("#scrInput"),m=$("#scrMsg"); if(!inp) return;
  var v=inp.value.trim().toUpperCase();
  if(!v) return;
  if(v===scr.ans){
    scr.score++; scr.streak++; if(scr.streak>scr.best) scr.best=scr.streak;
    m.textContent="Correct: "+scr.ans; m.className="gmsg ok";
    $("#scrScore").textContent=scr.score; $("#scrStreak").textContent=scr.streak; $("#scrBest").textContent=scr.best;
    setTimeout(newScramble,950);
  }else{
    scr.streak=0; $("#scrStreak").textContent=0;
    m.textContent="Not quite. It starts with "+scr.ans.charAt(0)+"."; m.className="gmsg no";
  }
}
if($("#scrGo")){
  $("#scrGo").addEventListener("click",checkScramble);
  $("#scrInput").addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();checkScramble();}});
  $("#scrSkip").addEventListener("click",function(){scr.streak=0;$("#scrStreak").textContent=0;newScramble();});
  newScramble();
}

var QUIZ=[
 {q:'A buyer says "it\'s too expensive." What is the strongest first move?',o:["Offer a 10% discount","Ask compared to what","Explain your quality advantages","Ask if they want financing"],a:1,w:"Price is meaningless without a comparison. Until you know what they are comparing you to, any response is a guess, and discounting teaches them the first number was fake."},
 {q:"What does isolating an objection accomplish?",o:["It makes the buyer feel pressured","It converts an infinite objection queue into a finite list","It ends the call faster","It qualifies the budget"],a:1,w:"Without isolation you solve objection one and get objection two, forever. 'If we solved that, is there anything else?' bounds the problem."},
 {q:"A prospect says they need to think about it. What is usually true?",o:["They genuinely need reflection time","There is one specific unresolved concern","They cannot afford it","They already chose a competitor"],a:1,w:"Almost nobody actually thinks about it. There is one specific thing they did not say out loud. Asking what specifically surfaces it while you are still in the room."},
 {q:"What is the most common competitor in any market?",o:["The lowest bidder","The market leader","Doing nothing","In-house teams"],a:2,w:"The status quo wins more deals than any company. It costs nothing today and requires no decision, which is exactly why it is so hard to displace."},
 {q:"Which metric best predicts future close rate?",o:["Number of calls made","Percentage of calls ending with a booked next step","Average deal size","CRM data completeness"],a:1,w:"Next-step booking rate is a behavior you can control today that reliably shows up in close rate one sales cycle later."},
 {q:"A buyer says your competitor is cheaper. What first?",o:["Match the price","Explain why you are worth more","Ask to see what is in their scope","Offer to add extras"],a:2,w:"Two numbers buying different things are not comparable. Nine times out of ten the gap is a line item somebody left out, and showing it beats claiming it."},
 {q:"What is the healthiest rough talk-to-listen ratio on a discovery call?",o:["80% rep and 20% buyer","60% rep and 40% buyer","40% rep and 60% buyer","Exactly 50/50"],a:2,w:"The buyer should do most of the talking. If your rep is talking more than the prospect during discovery, they are presenting, not discovering."},
 {q:"A prospect has been ghosting you for three weeks. What gets the highest reply rate?",o:["A discount offer","A case study","Asking permission to close the file","A fifth follow-up email"],a:2,w:"Asking whether to close the file gets replies when nothing else does, because it removes the obligation to be polite and gives them an easy exit."},
 {q:"Someone says they have been burned before. What is the right response?",o:["Explain how you are different","Offer a guarantee immediately","Ask what happened, in detail","Provide references"],a:2,w:"The failure story contains the exact objection you must solve. Rushing past it to reassure means you will solve the wrong problem."},
 {q:"What does 'whoever sets the decision criteria usually wins' mean in practice?",o:["Present first","Establish what a good solution looks like before you present","Always give the lowest bid","Get the contract signed early"],a:1,w:"If your competitor defines the evaluation criteria, you spend the whole cycle defending. Framing before presenting is how you shape the comparison."},
 {q:"A buyer asks whether that is your best price. What is the strongest reply?",o:["Offer 5% off","Say yes calmly and immediately","Say you will check with your manager","Ask what number they need"],a:1,w:"Instant, calm confirmation protects every negotiation you will ever have. Hesitation tells them the first number was padded."},
 {q:"What usually causes a deal to go sideways late in the cycle?",o:["Weak closing technique","A skipped gate earlier in the process","Bad pricing","Slow follow-up"],a:1,w:"Most losses trace back to presenting before discovering or quoting before framing. When a deal breaks at the end, the cause is almost always upstream."},
 {q:"Roughly how much sales training is still retained after ninety days without reinforcement?",o:["About 16%","About 45%","About 70%","Almost all of it"],a:0,w:"Reported retention figures put it near 16% at ninety days. That single number is the entire argument for spaced repetition over one-off events."},
 {q:"A prospect says they will train people and those people will leave. Best answer?",o:["Point out they might stay","Explain that a documented process stays with the company","Offer a discount","Agree and move on"],a:1,w:"The cliché comeback is weak. The real protection is structural: if the method is written down and owned by the company, the investment survives the turnover."}
];
var qz={i:-1,score:0,total:0,answered:false};
function newQuiz(){
  var n; do{ n=Math.floor(Math.random()*QUIZ.length); }while(n===qz.i&&QUIZ.length>1);
  qz.i=n; qz.answered=false;
  var q=QUIZ[n];
  $("#qzQ").textContent=q.q;
  var box=$("#qzOpts"); box.innerHTML="";
  q.o.forEach(function(opt,idx){
    var b=document.createElement("button"); b.type="button"; b.className="qopt"; b.textContent=opt;
    b.addEventListener("click",function(){ answerQuiz(idx,b); });
    box.appendChild(b);
  });
  var w=$("#qzWhy"); w.classList.remove("on"); w.innerHTML="";
}
function answerQuiz(idx,btn){
  if(qz.answered) return; qz.answered=true;
  var q=QUIZ[qz.i]; qz.total++;
  $$("#qzOpts .qopt").forEach(function(b,i){ b.disabled=true; if(i===q.a) b.classList.add("right"); });
  if(idx===q.a){ qz.score++; } else { btn.classList.add("wrong"); }
  var w=$("#qzWhy"); w.innerHTML="<strong>Why:</strong> "+q.w; w.classList.add("on");
  $("#qzScore").textContent=qz.score; $("#qzTotal").textContent=qz.total;
  $("#qzPct").textContent=Math.round((qz.score/qz.total)*100)+"%";
}
if($("#qzNext")){ $("#qzNext").addEventListener("click",newQuiz); newQuiz(); }

var PAIRS=[
 ["\"Too expensive\"","Compared to what?"],
 ["\"Need to think\"","Think through what, specifically?"],
 ["\"Happy with current\"","What one thing would you change?"],
 ["\"Send me info\"","What should it answer?"],
 ["\"Not a priority\"","What's above it, and why?"],
 ["\"What if it fails?\"","Here's the exact remedy."]
];
var mt={flip:[],pairs:0,moves:0,t0:null,timer:null,lock:false};
function buildMatch(){
  clearInterval(mt.timer);
  mt={flip:[],pairs:0,moves:0,t0:Date.now(),timer:null,lock:false};
  var tiles=[];
  PAIRS.forEach(function(p,i){ tiles.push({id:i,txt:p[0]}); tiles.push({id:i,txt:p[1]}); });
  for(var i=tiles.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=tiles[i];tiles[i]=tiles[j];tiles[j]=t;}
  var g=$("#mtGrid"); if(!g) return;
  g.innerHTML="";
  tiles.forEach(function(t){
    var b=document.createElement("button"); b.type="button"; b.className="mtile"; b.textContent=t.txt;
    b.setAttribute("data-id",t.id);
    b.addEventListener("click",function(){ flipTile(b); });
    g.appendChild(b);
  });
  $("#mtPairs").textContent="0"; $("#mtMoves").textContent="0"; $("#mtTime").textContent="0s";
  var m=$("#mtMsg"); if(m){m.textContent="";m.className="gmsg";}
  mt.timer=setInterval(function(){
    if(mt.pairs>=PAIRS.length){clearInterval(mt.timer);return;}
    $("#mtTime").textContent=Math.round((Date.now()-mt.t0)/1000)+"s";
  },1000);
}
function flipTile(b){
  if(mt.lock||b.classList.contains("up")||b.classList.contains("done")) return;
  b.classList.add("up"); mt.flip.push(b);
  if(mt.flip.length===2){
    mt.moves++; $("#mtMoves").textContent=mt.moves; mt.lock=true;
    var a=mt.flip[0],c=mt.flip[1];
    if(a.getAttribute("data-id")===c.getAttribute("data-id")){
      setTimeout(function(){
        a.classList.add("done");c.classList.add("done");a.classList.remove("up");c.classList.remove("up");
        mt.pairs++; $("#mtPairs").textContent=mt.pairs; mt.flip=[]; mt.lock=false;
        if(mt.pairs>=PAIRS.length){
          clearInterval(mt.timer);
          var m=$("#mtMsg");
          m.textContent="All matched in "+mt.moves+" moves and "+Math.round((Date.now()-mt.t0)/1000)+" seconds.";
          m.className="gmsg ok";
        }
      },380);
    }else{
      setTimeout(function(){ a.classList.remove("up");c.classList.remove("up");mt.flip=[];mt.lock=false; },850);
    }
  }
}
if($("#mtGrid")){ buildMatch(); $("#mtReset").addEventListener("click",buildMatch); }

/* ===================================================================
   FAQ
   =================================================================== */
$$(".faq-q").forEach(function(b){
  b.setAttribute("aria-expanded","false");
  b.addEventListener("click",function(){
    var open=b.parentElement.classList.toggle("open");
    b.setAttribute("aria-expanded",open?"true":"false");
  });
});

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
      var el=$(id);
      if(!el) return;
      if(!el.value.trim()){ el.style.borderColor="#E85C16"; bad=true; } else { el.style.borderColor=""; }
    });
    var em=$(opts.email);
    if(em&&em.value.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim())){ em.style.borderColor="#E85C16"; bad=true; }
    if(bad){ say("err","Please fill in the required fields with a valid email address."); return; }
    var chk=window.MSHLead?MSHLead.check(f):"Please call 1-800-481-8638.";
    if(chk){ say("err",esc(chk)); return; }

    var label=btn.textContent;
    btn.disabled=true; btn.textContent="Sending";
    say("warn","Sending.");

    MSHLead.send(f)
      .then(function(){
        say("ok","<strong>Sent.</strong> We'll get back to you shortly.");
        btn.textContent="Sent";
        f.reset();
        if(opts.onSuccess) opts.onSuccess();
      })
      .catch(function(){
        say("err","<strong>That did not go through.</strong> Please call 1-800-481-8638.");
        btn.disabled=false; btn.textContent=label;
      });
  });
}

wireForm({form:"#leadForm",status:"#formStatus",btn:"#leadSubmit",required:["#f_name","#f_company","#f_email","#f_msg"],email:"#f_email"});
wireForm({form:"#modalForm",status:"#modalStatus",btn:"#modalSubmit",required:["#m_name","#m_company","#m_email","#m_phone"],email:"#m_email",onSuccess:function(){ markModalDone(); setTimeout(closeModal,2600); }});

/* ===================================================================
   BOOKING MODAL — 45% scroll depth, once per session, exit intent on desktop
   =================================================================== */
var modal=$("#bookModal"), modalShown=false, modalDone=false, lastFocus=null;

function store(key,val){
  try{ if(val===undefined) return window.sessionStorage.getItem(key); window.sessionStorage.setItem(key,val); }catch(e){ return null; }
}
function alreadyHandled(){ return store("msh_modal")==="1"||modalDone; }
function markModalDone(){ modalDone=true; store("msh_modal","1"); }

function openModal(){
  if(!modal||modalShown||alreadyHandled()) return;
  modalShown=true;
  lastFocus=document.activeElement;
  modal.classList.add("open");
  document.body.style.overflow="hidden";
  var first=$("#m_name"); if(first) setTimeout(function(){first.focus();},120);
}
function closeModal(){
  if(!modal) return;
  modal.classList.remove("open");
  document.body.style.overflow="";
  store("msh_modal","1");
  if(lastFocus&&lastFocus.focus) lastFocus.focus();
}
if($("#modalX")) $("#modalX").addEventListener("click",closeModal);
if($("#modalLater")) $("#modalLater").addEventListener("click",closeModal);
if(modal) modal.addEventListener("click",function(e){ if(e.target===modal) closeModal(); });

document.addEventListener("keydown",function(e){
  if(e.key==="Escape"){ closeLb(); if(modal&&modal.classList.contains("open")) closeModal(); }
});

/* simple focus trap while the modal is open */
document.addEventListener("keydown",function(e){
  if(e.key!=="Tab"||!modal||!modal.classList.contains("open")) return;
  var f=$$("button, [href], input, select, textarea",modal).filter(function(el){return !el.disabled&&el.offsetParent!==null;});
  if(!f.length) return;
  var first=f[0],last=f[f.length-1];
  if(e.shiftKey&&document.activeElement===first){ e.preventDefault(); last.focus(); }
  else if(!e.shiftKey&&document.activeElement===last){ e.preventDefault(); first.focus(); }
});

(function(){
  if(!modal) return;
  var ticking=false;
  function onScroll(){
    if(ticking||modalShown||alreadyHandled()) return;
    ticking=true;
    requestAnimationFrame(function(){
      var h=document.documentElement.scrollHeight-window.innerHeight;
      var pct=h>0?(window.scrollY/h):0;
      if(pct>=0.45) openModal();
      ticking=false;
    });
  }
  window.addEventListener("scroll",onScroll,{passive:true});

  /* desktop exit intent as a second, gentler trigger */
  document.addEventListener("mouseout",function(e){
    if(modalShown||alreadyHandled()) return;
    if(!e.relatedTarget&&e.clientY<=0&&window.innerWidth>900) openModal();
  });
})();

/* copy the scratch code into whichever form is used */
document.addEventListener("submit",function(){
  if(!DISCOUNT_CODE) return;
  var a=$("#hiddenCode"),b=$("#modalCode");
  if(a&&!a.value) a.value=DISCOUNT_CODE;
  if(b&&!b.value) b.value=DISCOUNT_CODE;
},true);

})();

(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s);};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

/* ---------- single scroll reveal ---------- */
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
   ROI CALCULATOR
   =================================================================== */
var ROI_TEXT="";
(function(){
  if(!$("#rTeam")) return;
  function money(n){
    n=Math.round(n);
    if(n>=1000000) return "$"+(n/1000000).toFixed(n>=10000000?1:2)+"M";
    return "$"+n.toLocaleString("en-US");
  }
  function calc(){
    var team=+$("#rTeam").value, conv=+$("#rConv").value, deal=+$("#rDeal").value,
        close=+$("#rClose").value, lift=+$("#rLift").value, disc=+$("#rDisc").value;

    $("#vTeam").textContent=team;
    $("#vConv").textContent=conv;
    $("#vDeal").textContent="$"+deal.toLocaleString("en-US");
    $("#vClose").textContent=close+"%";
    $("#vLift").textContent="+"+lift+" points";
    $("#vDisc").textContent=disc+"%";

    var annualConv=team*conv*12;
    var dealsNow=annualConv*(close/100);
    var newClose=Math.min(95,close+lift);
    var dealsNew=annualConv*(newClose/100);
    var revNow=dealsNow*deal;
    var revNew=dealsNew*deal;
    var closeGain=revNew-revNow;
    /* recovering roughly half of average discount is a conservative,
       defensible assumption rather than eliminating it entirely */
    var leak=revNew*(disc/100)*0.5;
    var total=closeGain+leak;

    $("#oConv").textContent=Math.round(annualConv).toLocaleString("en-US");
    $("#oNow").textContent=money(revNow);
    $("#oNew").textContent=money(revNew);
    $("#oDisc").textContent=money(leak);
    $("#oDeals").textContent=Math.round(dealsNew-dealsNow).toLocaleString("en-US")+" deals";
    $("#oTotal").textContent=money(total);

    ROI_TEXT=team+" reps, "+conv+" conversations/mo each, "+money(deal)+" avg deal, "+close+"% close rate, +"+lift+" points modeled = "+money(total)+" annual upside";
    var hid=$("#hiddenROI"); if(hid) hid.value=ROI_TEXT;
  }
  ["rTeam","rConv","rDeal","rClose","rLift","rDisc"].forEach(function(id){
    var el=$("#"+id); if(el) el.addEventListener("input",calc);
  });
  calc();

  var send=$("#sendNumber");
  if(send){
    send.addEventListener("click",function(){
      var msg=$("#f_msg");
      if(msg && !msg.value.trim()) msg.value="Ran the calculator on your page: "+ROI_TEXT+". ";
      setTimeout(function(){ var n=$("#f_name"); if(n) n.focus(); },420);
    });
  }
})();

/* ===================================================================
   PROGRAM FIT FINDER
   =================================================================== */
(function(){
  if(!$("#ffQ")) return;
  var Q=[
   {q:"How many people at your company talk to prospects?",
    o:[["Just me","F"],["2 to 3","F"],["4 to 12","B"],["13 or more","P"]]},
   {q:"Is your sales process written down anywhere?",
    o:[["Nothing written","B"],["A few notes or a script","B"],["Documented but nobody follows it","R"],["Documented and enforced","R"]]},
   {q:"Where do deals most often die?",
    o:[["They go quiet after the quote","F"],["We lose on price","B"],["Big gap between our best and worst rep","P"],["We win, then people slip back into old habits","R"]]},
   {q:"Do your reps sell in person, in homes, on sites, or across territories?",
    o:[["Yes, mostly in person","P"],["Mixed in-person and remote","P"],["Almost entirely phone or video","B"],["Just me, however it happens","F"]]},
   {q:"Have you trained this team before?",
    o:[["Never","B"],["Once, it did not stick","R"],["We do it regularly","R"],["No team to train yet","F"]]}
  ];
  var RES={
   F:{n:"The Foundation",c:"#0F6157",w:"You are the sales department, or close to it. The highest-value move is getting what you already do intuitively written down, so it can be improved and eventually handed to someone else.",
      b:["Do The Right Thing Sales Perfect Training Course","Call review with a written scorecard","Custom objection library from your real conversations","Two live coaching sessions with Zach"],
      alt:"If money is tight right now, start with the free objection library and the wheel drill. Genuinely."},
   B:{n:"The Systematic Selling Build",c:"#E85C16",w:"You have a team and no shared method, which means every rep is running a different experiment. This is the program that gets the process out of your best performer's head and into a document anyone can execute.",
      b:["Seven-phase process with stage gates","Systematic sales presentation development","Tie-downs, trial closes, and price conditioning drilled live","Onboarding curriculum for future hires","Two days on-site with Zach"],
      alt:"This is the most requested program and usually the right answer for four to twelve sellers. If nothing at all is documented, look at the full makeover instead."},
   P:{n:"The Field Program",c:"#5C4E9E",w:"You sell in person and at scale, which means the gap between your best and worst rep is where your money is. Recordings catch a lot; sitting in the truck catches the rest.",
      b:["Everything in the Systematic Selling Build","In-person ride-alongs with Zach on real appointments","Individual scorecards and development plans","Sales manager coaching","Quarterly on-site refreshers"],
      alt:"If you have multiple locations, this includes consistency auditing across them."},
   R:{n:"The Coaching Retainer",c:"#A93B5B",w:"You have already been trained and it faded. That is not a discipline failure, it is what happens without reinforcement. Look at the retention chart above. What you need is the boring version that works.",
      b:["Monthly call review with written per-rep feedback","Live role play on the objections that came up that month","Pipeline coaching by stage","Direct line to Zach on live deals","New-hire onboarding included"],
      alt:"Can be added on top of any other program, and usually should be."}
  };
  var i=0, tally={F:0,B:0,P:0,R:0};

  function render(){
    $("#ffBar").style.width=((i/Q.length)*100)+"%";
    if(i>=Q.length){ finish(); return; }
    $("#ffStage").style.display="";
    $("#ffResult").classList.remove("on");
    $("#ffQ").innerHTML="<em>Question "+(i+1)+" of "+Q.length+"</em>"+Q[i].q;
    var box=$("#ffOpts"); box.innerHTML="";
    Q[i].o.forEach(function(pair){
      var b=document.createElement("button");
      b.type="button"; b.className="ff-opt"; b.textContent=pair[0];
      b.addEventListener("click",function(){ tally[pair[1]]++; i++; render(); });
      box.appendChild(b);
    });
  }
  function finish(){
    $("#ffBar").style.width="100%";
    $("#ffStage").style.display="none";
    var best="F",max=-1;
    ["F","B","P","R"].forEach(function(k){ if(tally[k]>max){max=tally[k];best=k;} });
    var r=RES[best];
    $("#ffResult").innerHTML=
      '<p style="font-size:.82rem;font-weight:700;color:var(--dust);text-align:center">Your recommended program</p>'+
      '<h3 style="text-align:center;color:'+r.c+';font-size:1.8rem;margin:6px 0 16px">'+r.n+'</h3>'+
      '<p style="font-size:1.02rem">'+r.w+'</p>'+
      '<p style="font-size:.82rem;font-weight:700;color:var(--dust);margin-top:20px">What you would get</p>'+
      '<ul class="chk" style="font-size:.95rem">'+r.b.map(function(x){return "<li>"+x+"</li>";}).join("")+'</ul>'+
      '<div class="rc-fix"><strong>Note:</strong> '+r.alt+'</div>'+
      '<a href="tel:+18004818638" class="btn btn-solid btn-lg btn-block">Call 1-800-481-8638 about '+r.n+'</a>'+
      '<p style="text-align:center;margin:12px 0 0"><a href="#book">Or send the details in writing</a></p>';
    $("#ffResult").classList.add("on");
    var hid=$("#hiddenFit"); if(hid) hid.value=r.n;
    var sel=$("#f_prog");
    if(sel){ for(var j=0;j<sel.options.length;j++){ if(sel.options[j].text.indexOf(r.n)===0) sel.selectedIndex=j; } }
  }
  $("#ffReset").addEventListener("click",function(){ i=0; tally={F:0,B:0,P:0,R:0}; render(); });
  render();
})();

/* ===================================================================
   SALES TEAM REPORT CARD
   24 questions across 6 subjects. Value Building, Differentiation and
   Price Conditioning are load-bearing: failing one caps the grade.
   =================================================================== */
(function(){
  if(!$("#rcQ")) return;

  var SUBJ={
   val :{n:"Value Building",       col:"#E85C16", crit:true},
   diff:{n:"Differentiation",      col:"#5C4E9E", crit:true},
   prc :{n:"Price Conditioning",   col:"#1F6E9C", crit:true},
   cls :{n:"Closing Technique",    col:"#0F6157", crit:false},
   dis :{n:"Discovery & Questions",col:"#A93B5B", crit:false},
   dtrt:{n:"Do The Right Thing",   col:"#B8873B", crit:false}
  };
  var ORDER=["val","diff","prc","cls","dis","dtrt"];

  var Q=[
   {s:"val",t:"Before we quote, we can say in dollars or hours what the prospect's problem is costing them right now."},
   {s:"val",t:"We connect our price to a specific outcome the buyer named, not to our feature list."},
   {s:"val",t:"We use cost-of-inaction framing: what staying exactly as they are will cost them."},
   {s:"val",t:"Our reps can explain total cost of ownership over the life of the purchase, not just the sticker."},

   {s:"diff",t:"Our reps can name three specific, verifiable differences between us and the top competitor."},
   {s:"diff",t:"We concede a genuine competitor strength out loud instead of claiming we win on everything."},
   {s:"diff",t:"We hand buyers a comparison framework so price isn't the only axis they can see."},
   {s:"diff",t:"Nobody on our team badmouths competitors. We ask the buyer questions about them instead."},

   {s:"prc",t:"We set a frame — a range, a comparison, some context — before the number ever lands."},
   {s:"prc",t:"When asked whether that's our best price, we answer calmly and immediately, without hedging."},
   {s:"prc",t:"We rarely discount, and when we do we get something in return for it."},
   {s:"prc",t:"We never give an unqualified ballpark without stating the variables that move it."},

   {s:"cls",t:"Our reps use trial closes to test readiness before asking for the decision."},
   {s:"cls",t:"We use tie-downs to confirm genuine agreement as the conversation goes along."},
   {s:"cls",t:"We use an option close — two paths that both move forward — instead of a yes or no ask."},
   {s:"cls",t:"Every single call ends with a specific next step on a calendar."},

   {s:"dis",t:"On a first call, the prospect talks more than we do."},
   {s:"dis",t:"We ask implication questions about what the problem leads to, not just situation questions."},
   {s:"dis",t:"We ask payoff questions that get the buyer describing the value of solving it, in their words."},
   {s:"dis",t:"We know who signs, who influences, and who can block, before we present anything."},

   {s:"dtrt",t:"Our reps will tell a prospect this isn't right for you when it genuinely isn't."},
   {s:"dtrt",t:"Our sales process is written down and everyone actually follows it."},
   {s:"dtrt",t:"When an objection comes up, our response is prepared rather than improvised on the spot."},
   {s:"dtrt",t:"A new hire can run a passable discovery call within their first month."}
  ];

  var OPTS=[
   {l:"Never",     d:"\u25CB\u25CB\u25CB", v:0},
   {l:"Sometimes", d:"\u25CF\u25CB\u25CB", v:1},
   {l:"Usually",   d:"\u25CF\u25CF\u25CB", v:2},
   {l:"Always",    d:"\u25CF\u25CF\u25CF", v:3}
  ];

  var GRADES=[
   {g:"A", min:90, col:"#0F6157", v:"Your team is in good shape.",
    b:"This is the top few percent of teams I assess. Everything load-bearing is intact. Your risk now is decay rather than capability. Skills fade without reinforcement, and the teams that lose it are almost always the ones that assumed they were done."},
   {g:"B", min:80, col:"#1F6E9C", v:"Good team. Inconsistent execution.",
    b:"The knowledge is there and it isn't reliable under pressure. That gap is a drilling problem rather than a training problem, and it is usually the cheapest thing on this page to fix."},
   {g:"C", min:70, col:"#B8873B", v:"Average, which is the actual problem.",
    b:"Average teams survive on good leads and lose the moment lead quality dips or a sharper competitor shows up. There is nothing catastrophic here and nothing that wins a competitive deal either."},
   {g:"D", min:60, col:"#C86A2B", v:"You're leaving serious money on the table.",
    b:"Multiple fundamentals are missing. Your close rate is being set by how motivated the buyer already was when they called, which means you are paying for leads and converting a fraction of them."},
   {g:"F", min:0,  col:"#C74704", v:"This team is quoting, not selling.",
    b:"Said without judgment, and it is almost never the reps' fault. Nobody ever gave them a system. But right now every lead you buy is being handed to a process that cannot convert it, and that is a fixable problem rather than a hiring one."}
  ];

  var i=0, ans=[];

  function paint(){
    var q=Q[i], sub=SUBJ[q.s];
    $("#rcCount").textContent="Question "+(i+1)+" of "+Q.length;
    $("#rcBar").style.width=((i/Q.length)*100)+"%";
    var cat=$("#rcCat");
    cat.style.background=sub.col;
    cat.innerHTML="Subject "+(ORDER.indexOf(q.s)+1)+": "+sub.n+(sub.crit?' <span class="n">load-bearing</span>':'');
    $("#rcQ").textContent=q.t;
    var box=$("#rcOpts"); box.innerHTML="";
    OPTS.forEach(function(o){
      var b=document.createElement("button");
      b.type="button"; b.className="rc-opt";
      b.innerHTML='<span class="dots" aria-hidden="true">'+o.d+'</span>'+o.l;
      b.addEventListener("click",function(){ ans[i]=o.v; i++; if(i>=Q.length){ score(); } else { paint(); } });
      box.appendChild(b);
    });
    $("#rcBack").style.visibility = i===0 ? "hidden" : "visible";
  }

  function score(){
    var sums={},counts={};
    Q.forEach(function(q,k){ sums[q.s]=(sums[q.s]||0)+ans[k]; counts[q.s]=(counts[q.s]||0)+1; });

    var pct={},failed=[],aced=[];
    ORDER.forEach(function(k){
      pct[k]=Math.round((sums[k]/(counts[k]*3))*100);
      if(SUBJ[k].crit && pct[k]<50) failed.push(k);
      if(pct[k]>=90) aced.push(SUBJ[k].n);
    });

    var raw=Math.round((Q.reduce(function(a,q,k){return a+ans[k];},0)/(Q.length*3))*100);

    var eff=raw, capped=false;
    if(failed.length>=2){ eff=Math.min(eff,45); capped=true; }
    else if(failed.length===1){ eff=Math.min(eff,62); capped=true; }

    var G=GRADES.filter(function(x){return eff>=x.min;})[0]||GRADES[GRADES.length-1];

    var html='<div class="grade-hero">'+
      '<div class="grade-stamp" style="border-color:'+G.col+';color:'+G.col+'">'+G.g+
      '<small style="color:'+G.col+'">Grade</small></div>'+
      '<p class="grade-verdict" style="color:'+G.col+'">'+G.v+'</p>'+
      '<p class="grade-blurb">'+G.b+'</p>'+
      '<p class="grade-pct">Raw score '+raw+'%'+(capped?', capped at '+eff+'% by the load-bearing rule':'')+'</p>'+
      '</div>';

    if(capped){
      html+='<div class="rc-flag"><h4>Load-bearing subject failed</h4><p>You scored under 50% on <strong>'+
        failed.map(function(k){return SUBJ[k].n;}).join("</strong> and <strong>")+
        '</strong>. That caps the grade regardless of everything else, and it is not me being harsh, it is arithmetic. A team that cannot build value, differentiate without bashing, or condition a price is competing on number alone, and the winner of that competition is whoever is most willing to lose money. Fix these before anything else on the card.</p></div>';
    }

    html+='<h3 style="margin:26px 0 14px">Subject breakdown</h3><div class="rc-bars">';
    ORDER.forEach(function(k){
      var isFail=SUBJ[k].crit&&pct[k]<50;
      html+='<div class="rc-bar'+(isFail?" crit":"")+'">'+
        '<div class="lab"><span>'+SUBJ[k].n+(SUBJ[k].crit?" (load-bearing)":"")+'</span><span class="sc">'+pct[k]+'%</span></div>'+
        '<div class="track"><div class="mark"></div><div class="fill" data-w="'+pct[k]+'" style="background:'+SUBJ[k].col+'"></div></div></div>';
    });
    html+='</div><p style="font-size:.84rem;color:var(--dust);margin-top:-4px">The line at the halfway point is the pass mark for the three load-bearing subjects.</p>';

    if(aced.length){
      html+='<div class="rc-win"><h4>What you are already doing well</h4><p>You scored 90% or better on <strong>'+
        aced.join("</strong>, <strong>")+'</strong>. Do not let anyone rebuild that. Any program worth paying for should start by identifying what already works and protecting it.</p></div>';
    }

    var weakest=ORDER.slice().sort(function(a,b){return pct[a]-pct[b];})[0];
    var FIX={
      val:'Start with the seven price reframes: cost of inaction, cost per unit of time, total cost of ownership, and the shopping tax. <a href="/#price">They are written out here</a>.',
      diff:'Build a written three-difference statement and a comparison framework you can hand a buyer. Concede one genuine competitor strength out loud; it makes everything else you say credible.',
      prc:'Never state a number without a frame around it first. Then practise answering "is that your best price?" with a calm immediate yes until it stops feeling risky.',
      cls:'The fastest fix on the whole card. One rule: every call ends with a calendared next step. Add trial closes and the option close on top. Two weeks of drilling.',
      dis:'The highest-leverage fix and the slowest to feel natural. Start with the <a href="/#discovery">ten discovery questions</a> and the rule that you may not present until all four maps are filled in.',
      dtrt:'Write the process down. Then adopt one standard: only sell what genuinely helps the buyer, and once you are sure it does, be as persuasive as you know how. <a href="/#course">The course</a> is built on it.'
    };
    html+='<div class="rc-fix"><strong>Your weakest subject: '+SUBJ[weakest].n+' at '+pct[weakest]+'%.</strong> '+FIX[weakest]+'</div>';

    html+='<div class="rc-actions">'+
      '<button class="btn btn-line" type="button" id="rcPrint">Print this card</button>'+
      '<button class="btn btn-line" type="button" id="rcMailBtn">Send it to Zach</button>'+
      '<a class="btn btn-solid" href="tel:+18004818638">Call 1-800-481-8638</a>'+
      '</div>'+
      '<p style="text-align:center;margin:16px 0 0"><button class="rc-back" type="button" id="rcRedo">Retake the evaluation</button></p>';

    var out=$("#rcResult");
    out.innerHTML=html; out.classList.add("on");
    $("#rcStage").style.display="none";
    $("#rcBar").style.width="100%";
    $("#rcTitle").textContent="Grade "+G.g+": "+G.v.replace(/\.$/,"");
    $("#rcSub").textContent="Overall "+eff+"%, evaluated "+new Date().toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"});

    setTimeout(function(){ $$(".rc-bar .fill",out).forEach(function(f){ f.style.width=f.getAttribute("data-w")+"%"; }); },120);

    $("#rcHidGrade").value=G.g;
    $("#rcHidScore").value=eff+"% (raw "+raw+"%)";
    $("#rcHidSubjects").value=ORDER.map(function(k){return SUBJ[k].n+": "+pct[k]+"%";}).join(" | ");
    $("#rcHidFailed").value=failed.length?failed.map(function(k){return SUBJ[k].n;}).join(", "):"None";

    out.scrollIntoView({behavior:"smooth",block:"start"});

    $("#rcPrint").addEventListener("click",function(){ window.print(); });
    $("#rcMailBtn").addEventListener("click",function(){
      var e=$("#rcEmail"); e.classList.add("on");
      e.scrollIntoView({behavior:"smooth",block:"center"});
      setTimeout(function(){ var n=$("#rc_name"); if(n) n.focus(); },400);
    });
    $("#rcRedo").addEventListener("click",reset);
  }

  function reset(){
    i=0; ans=[];
    $("#rcResult").classList.remove("on"); $("#rcResult").innerHTML="";
    $("#rcStage").style.display="";
    $("#rcEmail").classList.remove("on");
    $("#rcTitle").textContent="Sales team evaluation";
    $("#rcSub").textContent="24 questions, six subjects, roughly two minutes";
    paint();
    $("#rcCard").scrollIntoView({behavior:"smooth",block:"start"});
  }

  $("#rcBack").addEventListener("click",function(){ if(i>0){ i--; paint(); } });
  paint();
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
    if(bad){ say("err","Please fill in the required fields with a valid email address."); return; }
    var chk=window.MSHLead?MSHLead.check(f):"Please call 1-800-481-8638.";
    if(chk){ say("err",String(chk).replace(/&/g,"&amp;").replace(/</g,"&lt;")); return; }
    if(ROI_TEXT && !f.querySelector('[name="Calculator_Result"]')){
      var hid=document.createElement("input");
      hid.type="hidden"; hid.name="Calculator_Result"; hid.value=ROI_TEXT; f.appendChild(hid);
    }

    var label=btn.textContent;
    btn.disabled=true; btn.textContent="Sending";
    say("warn","Sending.");

    MSHLead.send(f)
      .then(function(){
        say("ok","<strong>Sent.</strong> "+(opts.okMsg||"We'll get back to you shortly."));
        btn.textContent="Sent";
        if(!opts.keep) f.reset();
      })
      .catch(function(){
        say("err","<strong>That did not go through.</strong> Please call 1-800-481-8638.");
        btn.disabled=false; btn.textContent=label;
      });
  });
}

wireForm({form:"#leadForm",status:"#formStatus",btn:"#leadSubmit",required:["#f_name","#f_company","#f_email","#f_msg"],email:"#f_email"});
wireForm({form:"#rcForm",status:"#rcStatus",btn:"#rcSend",required:["#rc_name","#rc_company","#rc_email"],email:"#rc_email",keep:true,
          okMsg:"Your report card is on its way to Zach, and he will follow up about the subjects you failed. Want to skip the wait? Call 1-800-481-8638."});

})();

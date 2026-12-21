/* Objection drill scorecard. Pure client-side: nothing is stored or sent.
   Seven skills scored 0-3. Weakest = lowest score; ties go to the skill earliest in the sale. */
(function(){
"use strict";
var form=document.getElementById("scForm"); if(!form) return;
var out=document.getElementById("scOut"), msg=document.getElementById("scMsg");
var SK=[
 {k:"discovery",n:"Discovery",d:"Five whys at the table",steps:["Buyer secretly decides what the problem costs them (money, safety, time) and who else decides.","Rep may only ask questions for three minutes. No features, no pitching.","Rep wins when the buyer says the cost in their own words and names who decides."],link:["/in-home-sales-training/","In-home sales training guide"]},
 {k:"conditioning",n:"Price conditioning",d:"Frame, then number",steps:["Rep writes one truthful reference point for a made-up job, plus the buyer's top three priorities.","Rep delivers frame, priorities, then price in under 45 seconds.","Partner flags any comparison that would not survive a second bid, and any apology or hedge."],link:["/objection-library/price-is-too-high/","\u201cYour price is too high\u201d talk track"]},
 {k:"tiedowns",n:"Tie-downs",d:"The read-back",steps:["Buyer gives three priorities during a short discovery.","Rep presents and confirms each priority in the buyer's exact words, once each.","Buyer answers \u201cno\u201d to one at random. Rep must stop and ask why before moving on."],link:["/how-to-close-a-sale/","How to close a sale"]},
 {k:"trialcloses",n:"Trial closes",d:"One to ten",steps:["Buyer holds a secret number from 4 to 9 and a secret reason it is not a 10.","Rep summarizes a made-up appointment and asks the scale question.","Rep must find the reason and close the gap before asking for the decision."],link:["/how-to-close-a-sale/","How to close a sale"]},
 {k:"handling",n:"Objection handling",d:"The three envelopes",steps:["Buyer draws COMPANY, PRODUCT or MONEY in secret and gives a stall.","Rep acknowledges, then uses questions only to find the envelope within 90 seconds.","Rep answers that one concern and confirms it is resolved before going on."],link:["/objection-library/i-need-to-think-about-it/","\u201cI need to think about it\u201d talk track"]},
 {k:"close",n:"The close",d:"Ask and hold",steps:["Rep gets three positive trial closes from the buyer.","Rep asks for the decision in one plain sentence or an A/B choice.","Manager times the silence. Rep may not speak first. Repeat until it feels normal."],link:["/how-to-close-a-sale/","How to close a sale"]},
 {k:"nextstep",n:"Next step",d:"Calendar before you stand",steps:["Buyer says \u201cnot today\u201d to every close.","Rep must leave with a specific day and time, a purpose for the call, and a recap promise.","Partner checks the recap email is sent within the hour of a real appointment."],link:["/sales-follow-up-scripts/","Sales follow-up scripts"]}
];
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function val(k){var r=form.querySelector('input[name="'+k+'"]:checked');return r?parseInt(r.value,10):null;}
function band(p){
  if(p>=90) return ["Ready for live calls","Keep scoring weekly so the habits hold under pressure."];
  if(p>=70) return ["One habit away","The structure is there. Fix the weakest skill and this becomes a strong call."];
  if(p>=50) return ["Drill daily","Several habits are inconsistent. Ten minutes a day on the weakest skill will move this fastest."];
  return ["Rebuild from discovery","Most of the sale is improvised. Start with discovery and price conditioning before working on closing."];
}
var lastSummary="";
form.addEventListener("submit",function(e){
  e.preventDefault();
  var missing=[],scores=[],total=0;
  SK.forEach(function(s){var v=val(s.k);if(v===null){missing.push(s);}else{scores.push({s:s,v:v});total+=v;}});
  if(missing.length){
    msg.className="fstat on err";
    msg.textContent="Pick a level for "+missing.map(function(m){return m.n;}).join(", ")+".";
    var first=form.querySelector('#c-'+missing[0].k+' input'); if(first) first.focus();
    return;
  }
  msg.className="fstat"; msg.textContent="";
  var pct=Math.round(total/21*100), weakest=scores[0];
  scores.forEach(function(x){ if(x.v<weakest.v) weakest=x; });
  var gates=scores.filter(function(x){return (x.s.k==="discovery"||x.s.k==="conditioning")&&x.v===0;});
  var b=band(pct), rep=document.getElementById("scRep").value.trim(), obj=document.getElementById("scObj").value;
  out.textContent="";
  var g=el("div","sc-grade"); g.appendChild(el("div","big",pct+"%"));
  var gp=el("p"); var gb=el("b",null,b[0]+". "); gp.appendChild(gb); gp.appendChild(document.createTextNode(total+" of 21 points"+(rep?" for "+rep:"")+", practicing \u201c"+obj+".\u201d "+b[1])); g.appendChild(gp); out.appendChild(g);
  var bars=el("div","bars");
  scores.forEach(function(x){
    var r=el("div","bar"+(x===weakest?" low":"")); r.appendChild(el("span",null,x.s.n+(x===weakest?" (weakest)":"")));
    var tr=el("span","tr"); var i=el("i"); i.style.width=Math.round(x.v/3*100)+"%"; tr.appendChild(i); r.appendChild(tr);
    r.appendChild(el("em",null,x.v+"/3")); bars.appendChild(r);
  });
  out.appendChild(bars);
  var rx=el("div","sc-rx");
  rx.appendChild(el("h3",null,"Next drill: "+weakest.s.d+" ("+weakest.s.n.toLowerCase()+")"));
  if(gates.length){ var gw=el("p",null,"Gate flag: "+gates.map(function(x){return x.s.n;}).join(" and ")+" scored zero. Fix "+(gates.length>1?"these":"this")+" before anything else, because most later objections start here."); gw.style.fontWeight="700"; gw.style.color="var(--signal-2)"; rx.appendChild(gw); }
  var ol=el("ol"); weakest.s.steps.forEach(function(t){ol.appendChild(el("li",null,t));}); rx.appendChild(ol);
  var more=el("p"); more.appendChild(document.createTextNode("Run it for ten minutes, then repeat the role-play and score it again. Study guide: "));
  var a=el("a",null,weakest.s.link[1]); a.href=weakest.s.link[0]; more.appendChild(a); more.appendChild(document.createTextNode(".")); rx.appendChild(more);
  var act=el("p","no-print"); act.style.display="flex"; act.style.flexWrap="wrap"; act.style.gap="10px"; act.style.marginTop="16px";
  var pb=el("button","btn btn-line","Print this scorecard"); pb.type="button"; pb.addEventListener("click",function(){window.print();});
  var sb=el("a","btn btn-solid","Book training for the team"); sb.href="#start";
  act.appendChild(pb); act.appendChild(sb); rx.appendChild(act);
  out.appendChild(rx);
  out.hidden=false;
  lastSummary="Scorecard: "+pct+"% ("+total+"/21) on \u201c"+obj+".\u201d Weakest: "+weakest.s.n+". "+scores.map(function(x){return x.s.n+" "+x.v;}).join(", ")+(gates.length?". Gate flag: "+gates.map(function(x){return x.s.n;}).join(", "):"");
  var lf=document.getElementById("leadForm");
  if(lf){
    var h=lf.querySelector('input[name="Scorecard_Result"]');
    if(!h){ h=document.createElement("input"); h.type="hidden"; h.name="Scorecard_Result"; lf.appendChild(h); }
    h.value=lastSummary;
    var m=document.getElementById("f_msg"); if(m && !m.value.trim()) m.value="I scored a role-play on your scorecard: "+lastSummary+" ";
  }
  out.focus({preventScroll:true});
  out.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
});
form.addEventListener("reset",function(){ out.hidden=true; out.textContent=""; msg.className="fstat"; msg.textContent=""; });
})();

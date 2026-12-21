/* ===================================================================
   OBJECTION LIBRARY — data shared with the homepage engine.
   q = objection  c = family  k = match keywords
   f = reframe    s = scripts  p = power move   id = permalink slug
   All scripts original, written by Zach Wennstedt.
   =================================================================== */
var CATS={"price":{"n":"Price","col":"#E85C16"},"timing":{"n":"Timing","col":"#C87D12"},"trust":{"n":"Trust","col":"#0F6157"},"authority":{"n":"Authority","col":"#3E4F87"},"need":{"n":"Need","col":"#A93B5B"},"competitor":{"n":"Competitor","col":"#1F6E9C"},"status":{"n":"Status Quo","col":"#8A5A2B"},"risk":{"n":"Risk","col":"#B8873B"},"fit":{"n":"Fit","col":"#146B62"},"compare":{"n":"Comparison","col":"#5C4E9E"},"bandwidth":{"n":"Bandwidth","col":"#B0455F"},"apathy":{"n":"Apathy","col":"#4A7C93"}};
var ORDER=["price","timing","trust","authority","need","competitor","status","risk","fit","compare","bandwidth","apathy"];
var SLUG={"price":"price-objections","timing":"timing-objections","trust":"trust-objections","authority":"authority-objections","need":"need-objections","competitor":"competitor-objections","status":"status-quo-objections","risk":"risk-objections","fit":"fit-objections","compare":"comparison-objections","bandwidth":"bandwidth-objections","apathy":"apathy-objections"};
var DESC={"price":"Almost never about available money. A price objection means the buyer has not connected the cost to an outcome they care about. Your job is to move the comparison, not lower the number.","timing":"Delay is a decision with a cost. The move is always the same: find out what will actually be different later, and if the answer is nothing, name that gently.","trust":"Risk is the real currency here. Answer with proof, structure, and verifiable specifics, never with adjectives about yourself.","authority":"Either they genuinely cannot decide, or they can and are using someone else as cover. Find out which, then equip your champion for the room you will not be in.","need":"A need objection means discovery failed. Do not present harder. Go backward and find a problem they will admit to owning.","competitor":"Switching cost, not dissatisfaction, is usually the barrier. Never attack the incumbent, because you are insulting a decision your buyer made.","status":"The hardest competitor in every market is doing nothing. Inertia costs zero today and everything eventually. Your job is to make the invisible cost visible.","risk":"Fear of a visible, blameable mistake. De-risk with pilots, phasing, guarantees, and a written picture of what happens if it goes wrong.","fit":"They think you built this for somebody else. Answer with a near-identical case at their exact scale, not with reassurance.","compare":"They lack criteria, so price becomes the only visible axis. Whoever gives them the comparison framework usually wins the deal.","bandwidth":"A real objection disguised as a soft one. Quantify the client-side hours precisely, because vague implementation asks feel infinite.","apathy":"The least discussed and most common. The deal never had a real problem attached. Giving them permission to say no produces honest answers."};

/* The objection data lives in the rendered HTML above, once. This reads it back
   out of the DOM at load, so the page has a single source of truth and does not
   ship the same 216 objections twice. */
var DB=(function(){
  var out=[];
  Array.prototype.forEach.call(document.querySelectorAll("#libResults .obj"),function(el){
    var q=(el.querySelector(".obj-q")||{}).textContent||"";
    out.push({
      id:el.id,
      c:el.getAttribute("data-fam")||"",
      k:el.getAttribute("data-k")||"",
      q:q.replace(/^[\s\u201c"]+|[\s\u201d"]+$/g,""),
      f:((el.querySelector(".reframe")||{}).textContent||"").trim(),
      s:Array.prototype.map.call(el.querySelectorAll(".script"),function(x){return x.textContent.trim();}),
      p:((el.querySelector(".power")||{}).innerHTML||"").trim()
    });
  });
  return out;
})();

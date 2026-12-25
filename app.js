const DEFAULT_PLAYERS = [
 {name:"bin",eligible:[2,5]},{name:"xl",eligible:[1,4]},{name:"pix",eligible:[1,2,3,5]},
 {name:"conlax",eligible:[2,5]},{name:"kev",eligible:[1,2,4,5]},
 {name:"alpuroy",eligible:[1,2]},{name:"snorky",eligible:[1,3,5]},
 {name:"jj",eligible:[1,2,4]},{name:"brefe",eligible:[1,2,3,5]}
];
const ROLES=["Opener","Anchor","Closer","Hail Mary","Ice-Cold Finisher"];
const BIN_ROLES=["Opener/RNG","Anchor/RNG","Anchor","RNG","Finisher"];
const CRITERIA={pd:{label:"PD",roles:ROLES},bin:{label:"Bin",roles:BIN_ROLES}};
const fresh=()=>({day:1,round:1,players:structuredClone(DEFAULT_PLAYERS),selectedCriterion:"pd",initialLineup:null,currentLineup:null,suggested:null,rounds:[],dailyRounds:[],dayStats:{},dayStreaks:{},tournamentStats:{},tournamentStreaks:{},history:[]});
let state=load();
let generatedRankingCursor=state.suggested?[...state.suggested]:null;
let suggestionEdited=false;
let workflowStep="lineup";
let scoreDraft=Array.from({length:5},()=>({pf:"",pa:""}));
function clearSuggestion(){state.suggested=null;generatedRankingCursor=null;suggestionEdited=false}
function clearScoreDraft(render=true){scoreDraft=Array.from({length:5},()=>({pf:"",pa:""}));if(render)renderResults()}
function normalizePositions(values,fallback=[]){if(!Array.isArray(values))return [...new Set(fallback)].filter(position=>Number.isInteger(position)&&position>=1&&position<=5);const positions=[...new Set(values.map(Number))];return positions.filter(position=>Number.isInteger(position)&&position>=1&&position<=5)}
function normalizeState(value){
 const next={...fresh(),...value};
 next.selectedCriterion=next.selectedCriterion==="bin"?"bin":"pd";
 next.players=next.players.map(p=>{
  const legacy=normalizePositions(p.eligible);
  const eligiblePD=normalizePositions(p.eligiblePD,legacy);
  const eligibleBin=normalizePositions(p.eligibleBin,legacy);
  return {...p,present:p.present!==false,eligiblePD,eligibleBin,eligible:normalizePositions(next.selectedCriterion==="bin"?eligibleBin:eligiblePD)};
 });
 return next;
}
function load(){try{const x=JSON.parse(localStorage.getItem("rbpd-v1"));return x?normalizeState(x):fresh()}catch{return fresh()}}
function persist(renderState=true){localStorage.setItem("rbpd-v1",JSON.stringify(state));if(renderState)render()}
function player(name){return state.players.find(p=>p.name===name)}
function statObj(){return {w:0,l:0,games:0,pf:0,pa:0}}
function hasKey(bucket,name){return Object.prototype.hasOwnProperty.call(bucket,name)}
function setKey(bucket,name,value){Object.defineProperty(bucket,name,{value,writable:true,enumerable:true,configurable:true})}
function getStats(bucket,name){return hasKey(bucket,name)?bucket[name]:statObj()}
function streakText(s){return s?.count?`${s.type}${s.count}`:"—"}
function updateStreak(bucket,name,won){let s=hasKey(bucket,name)?bucket[name]:{type:"",count:0};let type=won?"W":"L";s={type,count:s.type===type?s.count+1:1};setKey(bucket,name,s)}
function updateRecord(bucket,name,pf,pa){let s=getStats(bucket,name);s.games++;s.pf+=pf;s.pa+=pa;if(pf>pa)s.w++;else s.l++;setKey(bucket,name,s)}
function setWorkflowStep(step){
 workflowStep=step;
 document.getElementById("lineupStep").classList.toggle("hidden",step!=="lineup");
 document.getElementById("scoreStep").classList.toggle("hidden",step!=="scores");
 document.getElementById("workflowProgress").textContent=step==="lineup"?"Step 1 of 2":"Step 2 of 2";
}
document.getElementById("backToLineup").onclick=()=>{setWorkflowStep("lineup");renderLineup()};
function showPage(id){document.querySelectorAll(".page").forEach(x=>x.classList.toggle("hidden",x.id!==id));document.querySelectorAll(".tabs button").forEach(x=>x.classList.toggle("active",x.dataset.page===id));if(id==="dashboard"||id==="lineup")renderLineup();if(id==="standings")renderStandings();if(id==="history")renderHistory();window.scrollTo(0,0)}
window.showPage=showPage;
document.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>showPage(b.dataset.page));
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function capHTML(s){return escapeHTML(cap(s))}
function selectedCriterion(){return state.selectedCriterion==="bin"?"bin":"pd"}
function criterionRoles(criterion=selectedCriterion()){return CRITERIA[criterion].roles}
function playerEligibility(p,criterion=selectedCriterion()){
 const key=criterion==="bin"?"eligibleBin":"eligiblePD";
 if(!p)return [];
 const normalized=normalizePositions(p[key]);
 if(Array.isArray(p.eligible)&&p.eligible.length===0)return [];
 return normalized;
}
function options(selected="",position){return `<option value="">Choose player</option>`+state.players.filter(p=>p.present!==false&&playerEligibility(p).includes(position)).map(p=>`<option ${p.name===selected?"selected":""} value="${escapeHTML(p.name)}">${capHTML(p.name)}</option>`).join("")}
function lineupHTML(lineup){if(!lineup)return `<div class="empty">No lineup selected yet.</div>`;const roles=criterionRoles();return lineup.map((n,i)=>`<div class="lineup"><div class="pos">${i+1}</div><div><strong>${capHTML(n)}</strong><small>${roles[i]} · ${CRITERIA[selectedCriterion()].label}</small></div></div>`).join("")}
function lineupSelectorHTML(lineup){const criterion=selectedCriterion(),roles=criterionRoles(criterion);return lineup.map((name,index)=>`<div class="field"><label for="lineupPlayer${index}">Position ${index+1} · ${roles[index]} (${CRITERIA[criterion].label})</label><select id="lineupPlayer${index}" data-slot="${index}">${state.players.filter(p=>p.present!==false&&playerEligibility(p,criterion).includes(index+1)).map(p=>`<option value="${escapeHTML(p.name)}" ${p.name===name?"selected":""}>${capHTML(p.name)}</option>`).join("")}</select></div>`).join("")}
function renderLiveBoard(){
 const el=document.getElementById("liveTournamentBoard");if(!el)return;
 const active=state.currentLineup||state.initialLineup||[];
 const criterionControl=document.getElementById("liveCriterionFilter");
 if(criterionControl&&!criterionControl.value)criterionControl.value=selectedCriterion();
 const criterion=criterionControl?.value||selectedCriterion();
 const positionControl=document.getElementById("livePositionFilter");
 const positionFilter=Number(positionControl?.value)||0;
 if(positionControl){
  const currentPosition=positionControl.value;
  const roles=criterionRoles(criterion);
  positionControl.innerHTML=`<option value="">All positions</option>`+roles.map((role,index)=>`<option value="${index+1}">${index+1} · ${role}</option>`).join("");
  positionControl.value=currentPosition;
 }
 const latest=state.dailyRounds[state.dailyRounds.length-1];
 const lastByName=Object.create(null);if(latest)latest.results.forEach(r=>lastByName[r.name]=r);
 const ordered=[...state.players].sort((a,b)=>{
   const aa=active.includes(a.name)?0:1,bb=active.includes(b.name)?0:1;
   if(aa!==bb)return aa-bb;
   const sa=getStats(state.dayStats,a.name),sb=getStats(state.dayStats,b.name);
   return (sb.w-sb.l)-(sa.w-sa.l);
 });
 const visible=ordered.filter(p=>{
  const eligible=playerEligibility(p,criterion);
  return positionFilter?eligible.includes(positionFilter):eligible.length>0;
 });
 document.getElementById("liveRoundBadge").textContent=latest?`After ${latest.label}`:`Ready for R${state.round}`;
 el.innerHTML=`<div class="row between" style="margin-bottom:8px"><span class="muted">PLAYER</span><span class="muted">TODAY · STREAK · STATUS</span></div>`+
 (visible.length?visible.map(p=>{
   const s=getStats(state.dayStats,p.name),st=state.dayStreaks[p.name],last=lastByName[p.name];
   const isActive=active.includes(p.name);
   const status=p.present===false?'<span class="pill">ABSENT</span>':isActive?'<span class="pill win">IN LINEUP</span>':'<span class="pill">AVAILABLE</span>';
   const positionPills=["pd","bin"].map(filterCriterion=>{
    const roles=criterionRoles(filterCriterion);
    return playerEligibility(p,filterCriterion).slice().sort((a,b)=>a-b).map(position=>`<span class="pill position-pill ${filterCriterion}-position-pill" aria-label="${CRITERIA[filterCriterion].label} eligible for position ${position} · ${roles[position-1]}" title="${CRITERIA[filterCriterion].label} · ${roles[position-1]}">${position}</span>`).join("");
   }).join("");
   const streak=streakText(st);
   const lastText=last?`Last: ${last.pf}-${last.pa}`:"No result today";
   return `<div class="row between" style="padding:10px 0;border-top:1px solid #edf1f5;gap:8px">
     <div style="min-width:0"><div class="row" style="gap:6px;flex-wrap:wrap"><b>${capHTML(p.name)}</b><div class="row position-pills" aria-label="Eligible positions">${positionPills}</div>${status}</div><div class="muted">${lastText}</div></div>
     <div style="text-align:right;white-space:nowrap"><b>${s.w}-${s.l}</b><div class="muted">${streak} · ${s.games} GP</div></div>
   </div>`;
 }).join(""):`<div class="empty">No players match ${CRITERIA[criterion].label}${positionFilter?` position ${positionFilter}`:" criteria"}.</div>`);
}
if(document.getElementById("livePositionFilter"))document.getElementById("livePositionFilter").onchange=renderLiveBoard;
if(document.getElementById("liveCriterionFilter"))document.getElementById("liveCriterionFilter").onchange=renderLiveBoard;
function render(){
 document.getElementById("dayBadge").textContent="Day "+state.day;
 document.getElementById("dayInput").value=state.day;document.getElementById("currentRoundDisplay").textContent=`R${state.round}`;
 setWorkflowStep(workflowStep);
 document.getElementById("totalRounds").textContent=state.dailyRounds.length;
 document.getElementById("activePlayers").textContent=state.players.length;
 document.getElementById("dayWins").textContent=Object.values(state.dayStats).reduce((a,s)=>a+s.w,0);
 document.getElementById("dayLosses").textContent=Object.values(state.dayStats).reduce((a,s)=>a+s.l,0);
 document.getElementById("dashLineup").innerHTML=lineupHTML(state.currentLineup||state.initialLineup);
 renderEligibility();renderLineup();renderResults();renderStandings();renderHistory();renderLiveBoard();
}
function renderEligibility(){
 document.getElementById("eligibilityList").innerHTML=state.players.map((p,i)=>`<div class="card" style="padding:12px;margin:10px 0">
  <div class="row between"><b>${capHTML(p.name)}</b><label class="playercheck"><input type="checkbox" onchange="setPlayerPresence(${i},this.checked)" ${p.present!==false?"checked":""}>Present today</label></div>
  <div class="field"><label for="playerName${i}">Player name</label><input id="playerName${i}" value="${escapeHTML(p.name)}"></div>
  <fieldset style="border:0;padding:0;margin:8px 0"><legend class="muted">PD eligibility</legend>${ROLES.map((role,j)=>`<label class="playercheck"><input type="checkbox" data-eligible-player="${i}" data-criterion="pd" value="${j+1}" ${playerEligibility(p,"pd").includes(j+1)?"checked":""}>${j+1} · ${role}</label>`).join("")}</fieldset>
  <fieldset style="border:0;padding:0;margin:8px 0"><legend class="muted">Bin eligibility</legend>${BIN_ROLES.map((role,j)=>`<label class="playercheck"><input type="checkbox" data-eligible-bin-player="${i}" data-criterion="bin" value="${j+1}" ${playerEligibility(p,"bin").includes(j+1)?"checked":""}>${j+1} · ${role}</label>`).join("")}</fieldset>
  <button onclick="savePlayerEdits(${i})">Save player</button>
 </div>`).join("");
}
function renameReferences(oldName,newName){
 if(oldName===newName)return;
 ["dayStats","dayStreaks","tournamentStats","tournamentStreaks"].forEach(key=>{
  const bucket=state[key];if(hasKey(bucket,oldName)){setKey(bucket,newName,bucket[oldName]);delete bucket[oldName]}
 });
 ["initialLineup","currentLineup","suggested"].forEach(key=>{
  if(state[key])state[key]=state[key].map(name=>name===oldName?newName:name);
 });
 ["rounds","dailyRounds","history"].forEach(key=>{
  state[key].forEach(round=>{
   if(round.lineup)round.lineup=round.lineup.map(name=>name===oldName?newName:name);
   round.results.forEach(result=>{if(result.name===oldName)result.name=newName});
  });
 });
}
function updatePlayer(index,name,eligiblePD,eligibleBin){
 const current=state.players[index];if(!current)return false;
 const nextName=String(name).trim();
 if(!nextName)return alert("Player name cannot be blank.");
 if(state.players.some((p,i)=>i!==index&&p.name.toLowerCase()===nextName.toLowerCase()))return alert("Another player already has that name.");
 const pdPositions=normalizePositions(eligiblePD,current.eligiblePD||[]);
 const binPositions=eligibleBin===undefined?normalizePositions(current.eligibleBin||[],pdPositions):normalizePositions(eligibleBin,current.eligibleBin||[]);
 if(pdPositions.length!==new Set(pdPositions).size||pdPositions.some(position=>position<1||position>ROLES.length))return alert("Choose valid positions.");
 if(binPositions.length!==new Set(binPositions).size||binPositions.some(position=>position<1||position>ROLES.length))return alert("Choose valid positions.");
 const oldName=current.name;
 renameReferences(oldName,nextName);
 current.name=nextName;current.eligiblePD=pdPositions;current.eligibleBin=binPositions;current.eligible=normalizePositions(selectedCriterion()==="bin"?binPositions:pdPositions);
 clearSuggestion();state.lastReason="Roster updated. Generate a new lineup suggestion to apply the current roster settings.";
 persist();renderLineup();alert("Player details saved.");return true;
}
function savePlayerEdits(index){
 const name=document.getElementById(`playerName${index}`).value;
 const eligiblePD=[...document.querySelectorAll(`[data-eligible-player="${index}"]:checked`)].map(input=>input.value);
 const eligibleBin=[...document.querySelectorAll(`[data-eligible-bin-player="${index}"]:checked`)].map(input=>input.value);
 return updatePlayer(index,name,eligiblePD,eligibleBin);
}
function setPlayerPresence(index,present){
 const p=state.players[index];if(!p)return false;
 p.present=Boolean(present);clearSuggestion();
 state.lastReason="Attendance updated. Generate a new lineup suggestion to apply today's available roster.";
 persist(false);renderLineup(true);renderLiveBoard();return true;
}
window.savePlayerEdits=savePlayerEdits;window.setPlayerPresence=setPlayerPresence;
function renderInitialSlots(preserveSelection=false){
 const el=document.getElementById("initialSlots");if(!el)return;
 const draft=preserveSelection?[...document.querySelectorAll("#initialSlots select")].map(x=>x.value):[];
 const existing=state.initialLineup||(draft.length?draft:["","","","",""]);
 const roles=criterionRoles();
 el.innerHTML=roles.map((r,i)=>`<div class="field"><label>Position ${i+1} · ${r} (${CRITERIA[selectedCriterion()].label})</label><select data-slot="${i}">${options(existing[i],i+1)}</select></div>`).join("");
 document.querySelectorAll("#initialSlots select").forEach(select=>select.onchange=()=>clearScoreDraft());
}
function setGenerationCriterion(criterion){
 if(!CRITERIA[criterion])return;
 if(state.selectedCriterion===criterion)return;
 state.selectedCriterion=criterion;
 state.players.forEach(p=>{p.eligible=normalizePositions(criterion==="bin"?p.eligibleBin:p.eligiblePD)});
 clearSuggestion();clearScoreDraft(false);state.lastReason=`${CRITERIA[criterion].label} criteria selected. Generate or revalidate a lineup before use.`;
 persist();
}
function renderLineup(preserveInitialDraft=false){
 const manualSetup=Number(state.round)===1||state.dailyRounds.length===0;
 const criterionControl=document.getElementById("generationCriterion");
 if(criterionControl){
  criterionControl.value=selectedCriterion();
  criterionControl.onchange=()=>setGenerationCriterion(criterionControl.value);
 }
 document.getElementById("initialSetup").classList.toggle("hidden",!manualSetup);
 document.getElementById("generatedSetup").classList.toggle("hidden",manualSetup);
 document.getElementById("lineupStepDescription").textContent=manualSetup
  ?"Assign five valid players manually for this opening round."
  :"Generate a lineup from this day's results, then adjust it if needed.";
 renderInitialSlots(preserveInitialDraft);
 if(!manualSetup){
  const suggestion=state.suggested;
  document.getElementById("editCurrentLineup").classList.toggle("hidden",Boolean(suggestion));
  document.getElementById("acceptLineup").classList.toggle("hidden",!suggestion);
  document.getElementById("lineupHeading").textContent=`R${state.round} · ${suggestion?"Suggested":"Current"} lineup · ${CRITERIA[selectedCriterion()].label} criteria`;
  const lineupSlots=document.getElementById("lineupSlots");
  lineupSlots.innerHTML=suggestion?lineupSelectorHTML(suggestion):lineupHTML(state.currentLineup||state.initialLineup);
  if(suggestion)document.querySelectorAll("#lineupSlots select").forEach((select,index)=>{
   select.value=suggestion[index];
   select.onchange=()=>{
    if(!state.suggested)return;
    clearScoreDraft();
    const edited=[...state.suggested];edited[index]=select.value;state.suggested=edited;suggestionEdited=true;
    document.getElementById("lineupReason").textContent=`Round ${state.round} suggestion adjusted. Use this lineup to apply your selections.`;
   };
  });
  document.getElementById("lineupReason").textContent=suggestion?(suggestionEdited?`Round ${state.round} suggestion adjusted. Use this lineup to apply your selections.`:`Round ${state.round} suggestion generated. ${state.lastReason}`):state.lastReason||`No suggestion generated yet. Generate a lineup for R${state.round} after saving round results.`;
  document.getElementById("recalculate").textContent=suggestion?"Regenerate suggestion":"Generate next lineup";
 }
}
document.getElementById("editCurrentLineup").onclick=()=>{
 if(!state.currentLineup){document.getElementById("lineupReason").textContent="Save a lineup before editing it.";return}
 clearScoreDraft();
 state.suggested=[...state.currentLineup];generatedRankingCursor=null;suggestionEdited=true;
 renderLineup();
};
document.getElementById("saveInitial").onclick=()=>{
 const vals=[...document.querySelectorAll("#initialSlots select")].map(x=>x.value);
 if(vals.some(x=>!x)||new Set(vals).size!==5)return alert("Choose five different players, one for each position.");
 for(let i=0;i<5;i++){
  const selected=player(vals[i]);
  if(!selected||selected.present===false)return alert(`${cap(vals[i])} is not present today.`);
  if(!playerEligibility(selected).includes(i+1))return alert(`${cap(vals[i])} is not currently eligible for position ${i+1} under ${CRITERIA[selectedCriterion()].label} criteria.`);
 }
 if(!state.currentLineup||state.currentLineup.length!==vals.length||vals.some((name,index)=>name!==state.currentLineup[index]))clearScoreDraft();
 state.initialLineup=vals;state.currentLineup=vals;clearSuggestion();state.lastReason=`R${state.round} lineup saved. Enter scores when ready.`;setWorkflowStep("scores");persist();renderLineup();
};
function permutations(arr,k){if(k===0)return [[]];let out=[];arr.forEach((v,i)=>permutations(arr.filter((_,j)=>j!==i),k-1).forEach(t=>out.push([v,...t])));return out}
function makeSuggestion(previousSuggestion=null){
 const prev=state.currentLineup||state.initialLineup;if(!prev)return null;
 const last=state.dailyRounds[state.dailyRounds.length-1];
 const previousLineupIsValid=prev.length===5&&new Set(prev).size===5&&prev.every((name,i)=>player(name)?.present!==false&&playerEligibility(player(name)).includes(i+1));
 if(!last&&previousLineupIsValid)return {lineup:prev,reason:"No round results yet. Your valid user-selected opening five remain in place."};
 const winners=last?last.results.filter(r=>r.won&&player(r.name)?.present!==false).map(r=>r.name):[];
 const losers=last?last.results.filter(r=>!r.won).map(r=>r.name):[];
 const candidates=state.players.filter(p=>p.present!==false).map(p=>p.name);
 if(candidates.length<5)return {lineup:null,reason:`Only ${candidates.length} players are present; five are required to make a lineup. Mark more players present or review the roster.`};
 const all=permutations(candidates,5).filter(arr=>new Set([...arr,...winners]).size===arr.length&&winners.every(w=>arr.includes(w))&&losers.every(l=>!arr.includes(l))&&arr.every((n,i)=>playerEligibility(player(n)).includes(i+1)));
 if(!all.length)return {lineup:null,reason:last?"No valid lineup can retain all present winners, replace every non-winner, and meet current position eligibility. Review attendance or eligibility.":"No valid lineup can be formed from the players present and eligible for each position. Review attendance or eligibility."};
 function score(arr){
   let sc=0;
   arr.forEach((n,i)=>{
    const old=prev.indexOf(n);if(old===i)sc+=18;else if(old>=0)sc+=5;
    const ts=getStats(state.tournamentStats,n),ds=getStats(state.dayStats,n);
    sc+=ts.games?((ts.w/ts.games)*3):0;
    sc+=ds.games?((ds.w/ds.games)*2):0;
    const streak=state.dayStreaks[n];if(streak?.type==="W")sc+=Math.min(streak.count,4)*1.5;
   });
   return sc;
 }
 all.sort((a,b)=>score(b)-score(a));
 const replacementKey=arr=>arr.filter(n=>!winners.includes(n)).sort().join("|");
 const ranked=[],replacementSets=new Set();
 all.forEach(arr=>{const key=replacementKey(arr);if(!replacementSets.has(key)){replacementSets.add(key);ranked.push(arr)}});
 let index=0,previousIndex=-1;
 if(previousSuggestion)previousIndex=ranked.findIndex(arr=>replacementKey(arr)===replacementKey(previousSuggestion));
 if(previousIndex>=0)index=(previousIndex+1)%ranked.length;
 const chosen=ranked[index],replaced=prev.filter(n=>!winners.includes(n));
 const resultReason=`Retained winners: ${winners.map(cap).join(", ")||"none"}. Replaced non-winners: ${replaced.map(cap).join(", ")||"none"}. Eligibility checked for all five positions. Previous position continuity and current performance used as tie-breakers.`;
 return {lineup:chosen,onlyOption:ranked.length===1,wrapped:previousIndex===ranked.length-1&&ranked.length>1,hasNext:previousIndex>=0,reason:last?resultReason:`No round results yet. ${resultReason}`};
}
function lineupValidationError(lineup){
 if(!Array.isArray(lineup)||lineup.length!==ROLES.length||lineup.some(name=>!name))return "Choose one player for each position.";
 if(new Set(lineup).size!==ROLES.length)return "Choose five different players, one for each position.";
 for(let i=0;i<lineup.length;i++){
  const selected=player(lineup[i]);
  if(!selected)return `${cap(lineup[i])} is no longer on the roster. Generate a new lineup.`;
  if(selected.present===false)return `${cap(lineup[i])} is absent today. Choose a present player.`;
  if(!playerEligibility(selected).includes(i+1))return `${cap(lineup[i])} is not eligible for position ${i+1} under ${CRITERIA[selectedCriterion()].label} criteria. Choose another player.`;
 }
 return "";
}
document.getElementById("recalculate").onclick=()=>{
 clearScoreDraft();
 const previousSuggestion=generatedRankingCursor;
 const s=makeSuggestion(previousSuggestion);
 if(!s?.lineup){
  clearSuggestion();state.lastReason=s?.reason||"No lineup available. Check that an opening lineup is saved.";
  document.getElementById("lineupHeading").textContent=`R${state.round} · Current lineup`;
  document.getElementById("lineupSlots").innerHTML=lineupHTML(state.currentLineup||state.initialLineup);
  document.getElementById("lineupReason").textContent=state.lastReason;
  return;
 }
 const regenerationStatus=!previousSuggestion?"Top-ranked suggestion generated.":s.onlyOption?"Only one valid lineup is available; showing it again.":s.wrapped?"Reached the end of valid suggestions; starting again from the highest-ranked lineup.":s.hasNext?"Next-ranked suggestion generated.":"Suggestion refreshed from the highest-ranked lineup.";
 state.suggested=s.lineup;generatedRankingCursor=[...s.lineup];suggestionEdited=false;state.lastReason=`${regenerationStatus} ${s.reason}`;renderLineup();
};
document.getElementById("acceptLineup").onclick=()=>{
 if(!state.suggested){state.lastReason=`Generate a suggestion for R${state.round} before accepting a lineup.`;document.getElementById("lineupReason").textContent=state.lastReason;return}
 const validationError=lineupValidationError(state.suggested);
 if(validationError){state.lastReason=`Cannot use this lineup. ${validationError}`;document.getElementById("lineupReason").textContent=state.lastReason;return}
 state.currentLineup=state.suggested;clearSuggestion();clearScoreDraft(false);state.lastReason=`R${state.round} lineup accepted. Enter R${state.round} results to advance to the next round.`;setWorkflowStep("scores");persist();renderLineup();alert(`Lineup saved for R${state.round}.`);
};
function renderResults(){
 const lineup=state.currentLineup||state.initialLineup;const el=document.getElementById("resultEntries");if(!el)return;
 if(!lineup){el.innerHTML='<div class="empty">Set your first-five lineup before entering results.</div>';return}
 document.getElementById("resultRound").value=`R${state.round}`;
 const roles=criterionRoles();
 el.innerHTML=lineup.map((n,i)=>`<div class="card" style="padding:11px;margin:8px 0"><div class="row between"><b>Position ${i+1} · ${capHTML(n)}</b><span class="pill">${roles[i]} · ${CRITERIA[selectedCriterion()].label}</span></div><div class="scoregrid" style="margin-top:9px"><div class="field"><label>Points scored</label><input type="number" min="0" step="1" data-pf="${i}" placeholder="e.g. 4"></div><div class="field"><label>Points against</label><input type="number" min="0" step="1" data-pa="${i}" placeholder="e.g. 2"></div></div></div>`).join("");
 document.querySelectorAll("#resultEntries [data-pf]").forEach((input,index)=>{
  input.value=scoreDraft[index]?.pf??"";
  input.oninput=()=>{scoreDraft[index].pf=input.value};
 });
 document.querySelectorAll("#resultEntries [data-pa]").forEach((input,index)=>{
  input.value=scoreDraft[index]?.pa??"";
  input.oninput=()=>{scoreDraft[index].pa=input.value};
 });
}
document.getElementById("saveResults").onclick=()=>{
 if(workflowStep!=="scores")return alert("Choose a lineup and enter its scores before submitting.");
 const lineup=state.currentLineup||state.initialLineup;if(!lineup)return alert("Set your first five first.");
 const label=document.getElementById("resultRound").value.trim()||`R${state.round}`;
 const results=[];for(let i=0;i<lineup.length;i++){const n=lineup[i],pfInput=document.querySelector(`[data-pf="${i}"]`),paInput=document.querySelector(`[data-pa="${i}"]`);if(!pfInput||!paInput)return alert(`Enter both scores for ${cap(n)}.`);const pf=pfInput.value,pa=paInput.value,pfValue=Number(pf),paValue=Number(pa);if(pf===""||pa===""||!Number.isInteger(pfValue)||!Number.isInteger(paValue)||pfValue<0||paValue<0||pfValue===paValue)return alert(`Enter a valid non-tied score for ${cap(n)}.`);results.push({name:n,pf:pfValue,pa:paValue,won:pfValue>paValue})}
 if(state.dailyRounds.some(r=>r.label===label))return alert("That round label already exists today.");
 const round={day:state.day,label,lineup:[...lineup],results,date:new Date().toISOString()};
 results.forEach(r=>{updateRecord(state.tournamentStats,r.name,r.pf,r.pa);updateStreak(state.tournamentStreaks,r.name,r.won);updateRecord(state.dayStats,r.name,r.pf,r.pa);updateStreak(state.dayStreaks,r.name,r.won)});
 state.dailyRounds.push(round);state.rounds.push(round);state.history.push(round);state.lastSavedRound=label;state.round=Number(state.round)+1;clearSuggestion();clearScoreDraft(false);setWorkflowStep("lineup");state.lastReason=`${label} saved. Generate a lineup for R${state.round}.`;
 persist();alert(`${label} saved. ${results.filter(r=>r.won).length} wins and ${results.filter(r=>!r.won).length} losses recorded. Generate the next lineup using Winner-Stays.`);
 showPage("dashboard");
};
function renderStandings(){
 const rows=state.players.map(p=>{const s=getStats(state.tournamentStats,p.name),d=getStats(state.dayStats,p.name),st=state.tournamentStreaks[p.name];return {...p,s,d,st}}).sort((a,b)=>b.s.w-a.s.w||(b.s.w/Math.max(1,b.s.games)-a.s.w/Math.max(1,a.s.games))-(a.s.w/Math.max(1,a.s.games))||b.s.pf-b.s.pa);
 document.getElementById("standingsTable").innerHTML=`<table><thead><tr><th>Player</th><th>W-L</th><th>Games</th><th>Win%</th><th>Streak</th></tr></thead><tbody>${rows.map(x=>`<tr><td><b>${capHTML(x.name)}</b></td><td>${x.s.w}-${x.s.l}</td><td>${x.s.games}</td><td>${x.s.games?Math.round(x.s.w/x.s.games*100)+"%":"—"}</td><td>${streakText(x.st)}</td></tr>`).join("")}</tbody></table>`;
 document.getElementById("dailyTable").innerHTML=`<table><thead><tr><th>Player</th><th>W-L</th><th>Games</th><th>Streak today</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${capHTML(x.name)}</td><td>${x.d.w}-${x.d.l}</td><td>${x.d.games}</td><td>${streakText(state.dayStreaks[x.name])}</td></tr>`).join("")}</tbody></table>`;
}
function renderHistory(){const el=document.getElementById("historyList");if(!el)return;const arr=[...state.history].reverse();el.innerHTML=arr.length?arr.map(r=>`<div style="padding:10px 0;border-bottom:1px solid #edf1f5"><div class="row between"><b>Day ${r.day} · ${escapeHTML(r.label)}</b><span class="pill">${r.results.filter(x=>x.won).length}- ${r.results.filter(x=>!x.won).length}</span></div><div class="muted">${r.results.map(x=>`${capHTML(x.name)} ${x.pf}-${x.pa}`).join(" · ")}</div></div>`).join(""):'<div class="empty">No rounds recorded yet.</div>'}
document.getElementById("setDayBtn").onclick=()=>{
 const d=Math.max(1,Number(document.getElementById("dayInput").value)||1);if(d===state.day)return alert("You are already on this tournament day.");
 if(!confirm(`Switch to Day ${d}? This resets daily stats and daily streaks, but preserves tournament totals and history.`))return;
 state.day=d;state.round=1;state.dailyRounds=[];state.dayStats={};state.dayStreaks={};clearSuggestion();clearScoreDraft(false);setWorkflowStep("lineup");
 state.players.forEach(p=>{p.present=true});
 state.initialLineup=null;state.currentLineup=null;state.lastReason="New tournament day: choose a fresh opening five.";
 persist();showPage("dashboard");
};
document.getElementById("exportBtn").onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`river-bladers-day-${state.day}-backup.json`;a.click();URL.revokeObjectURL(a.href)};
document.getElementById("importBtn").onclick=()=>document.getElementById("importFile").click();
document.getElementById("importFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const x=JSON.parse(await f.text());if(!x.players||!x.history)throw Error();state=normalizeState(x);clearSuggestion();clearScoreDraft(false);setWorkflowStep("lineup");persist();alert("Backup restored.")}catch{alert("Invalid backup file.")}};
document.getElementById("resetAll").onclick=()=>{if(confirm("Permanently erase all local tournament data? Export a backup first if needed.")){state=fresh();clearSuggestion();clearScoreDraft(false);setWorkflowStep("lineup");persist();showPage("dashboard")}};
let serviceWorkerRegistration = null;
let updatePromptDismissed = false;
let updateReloadRequested = false;

function isInstalledApp() {
 return window.matchMedia?.("(display-mode: standalone)").matches===true||navigator.standalone===true;
}

function hideUpdatePrompt() {
 updatePromptDismissed=true;
 document.getElementById("updatePrompt").classList.add("hidden");
}

function showUpdatePrompt(registration) {
 if(!isInstalledApp()||updatePromptDismissed||!registration.waiting)return;
 document.getElementById("updatePrompt").classList.remove("hidden");
}

function observeInstallingWorker(registration,worker) {
 if(!worker)return;
 const offerReadyUpdate=()=>{
  if(worker.state==="installed"&&navigator.serviceWorker.controller)showUpdatePrompt(registration);
 };
 if(worker.state==="installed")offerReadyUpdate();
 else worker.addEventListener("statechange",offerReadyUpdate);
}

async function checkForAppUpdate() {
 if(!serviceWorkerRegistration||!navigator.onLine)return;
 try {
  await serviceWorkerRegistration.update();
 } catch(error) {
  console.warn("Unable to check for app updates.",error);
 }
}

async function registerServiceWorker() {
 try {
  serviceWorkerRegistration=await navigator.serviceWorker.register("./sw.js");
  serviceWorkerRegistration.addEventListener("updatefound",()=>observeInstallingWorker(serviceWorkerRegistration,serviceWorkerRegistration.installing));
  observeInstallingWorker(serviceWorkerRegistration,serviceWorkerRegistration.installing);
  showUpdatePrompt(serviceWorkerRegistration);
  await checkForAppUpdate();
 } catch(error) {
  console.warn("Unable to register the app service worker.",error);
 }
}

document.getElementById("updateLater")?.addEventListener?.("click",hideUpdatePrompt);
document.getElementById("updateNow")?.addEventListener?.("click",()=>{
 const waitingWorker=serviceWorkerRegistration?.waiting;
 if(!waitingWorker){
  hideUpdatePrompt();
  void checkForAppUpdate();
  return;
 }
 updateReloadRequested=true;
 try {
  waitingWorker.postMessage({type:"ACTIVATE_UPDATE"});
 } catch(error) {
  updateReloadRequested=false;
  console.error("Unable to activate the accepted app update.",error);
 }
});

if("serviceWorker" in navigator && location.protocol.startsWith("http")){
 navigator.serviceWorker.addEventListener("controllerchange",()=>{
  if(updateReloadRequested)window.location.reload();
 });
 window.addEventListener("load",()=>{void registerServiceWorker()});
 window.addEventListener("online",()=>{void checkForAppUpdate()});
 document.addEventListener("visibilitychange",()=>{
  if(!document.hidden)void checkForAppUpdate();
 });
 window.setInterval(()=>{
  if(!document.hidden)void checkForAppUpdate();
 },60*60*1000);
}
render();

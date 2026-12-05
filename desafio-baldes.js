(()=>{"use strict";
const $=id=>document.getElementById(id);
const jugSceneStyle=document.createElement("style");jugSceneStyle.id="jug-prehistoric-scene";jugSceneStyle.textContent=`
.jug-scene{position:relative!important;isolation:isolate;padding:18px 14px 20px!important;min-height:380px;border:2px solid #9bcbe5!important;border-radius:24px!important;background:linear-gradient(180deg,#eaf8ff 0%,#d7f0ff 58%,#c6e7f6 100%)!important;box-shadow:inset 0 2px 0 #fff,0 8px 18px #426b8422!important;overflow:hidden}
.jug-scene:before{content:"";position:absolute;left:0;right:0;bottom:0;height:30px;z-index:-1;background:linear-gradient(180deg,#a9d8a2,#7dbb83 55%,#6ba875);border-radius:0 0 20px 20px}
.jug-scene:after{content:"";position:absolute;left:8%;right:8%;bottom:30px;height:2px;background:#fff9;border-radius:50%;z-index:-1}
.jug-row{display:flex!important;align-items:flex-end!important;justify-content:space-evenly!important;gap:18px!important;margin:16px 0 12px!important;padding:8px 0 12px!important;border:0!important;background:transparent!important;box-shadow:none!important;overflow:visible!important}
.jug-card{flex:1 1 0!important;max-width:160px!important;padding:8px 4px 10px!important;border:1px solid #b8d8e8!important;border-radius:18px!important;background:linear-gradient(160deg,#fff,#edf8ff)!important;box-shadow:0 6px 12px #47738d22!important;text-align:center!important;cursor:grab}
.jug-card:before{content:none!important}
.jug-card.selected{outline:3px solid #f2bd54!important;outline-offset:2px!important;transform:translateY(-4px)!important;filter:drop-shadow(0 5px 5px #47738d33)!important}
.jug-card.dragging{opacity:.8!important;transform:none!important}
.jug-vessel{position:relative!important;width:116px!important;height:184px!important;margin:0 auto 7px!important;overflow:hidden!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important}
.jug-bucket-art{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;z-index:2!important;overflow:hidden!important;filter:drop-shadow(0 5px 4px #47677a33)!important;pointer-events:none!important}
.jug-vessel .jug-water{position:absolute!important;left:17%!important;right:17%!important;bottom:11%!important;height:0%;max-height:68%!important;clip-path:polygon(2% 0,98% 0,82% 100%,18% 100%)!important;border-radius:0!important;z-index:1!important;padding:12px 0 0!important;overflow:hidden!important}
.jug-vessel .jug-water:before{top:-4px!important}
.jug-amount{color:#315b75!important;font-size:13px!important;font-weight:1000!important;text-shadow:none!important}
.jug-name{color:#52768b!important;font-size:11px!important;font-weight:1000!important;letter-spacing:1px!important}
.jug-station{position:relative!important;z-index:2;display:flex!important;flex-direction:column!important;gap:4px!important;min-width:112px;min-height:68px;justify-content:center!important;align-items:center!important;margin:0 auto!important;padding:8px 13px!important;border:1px solid #a7ccdf!important;border-radius:16px!important;background:linear-gradient(180deg,#fff,#e5f5ff)!important;box-shadow:0 4px 0 #9dc4d9,0 6px 12px #47738d22!important;color:#28617e!important;font-size:12px!important;font-weight:1000!important;text-shadow:none!important;cursor:pointer;touch-action:manipulation}
.jug-station svg{width:28px;height:28px;display:block;stroke:#318db5;fill:none;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}
.jug-station span{font-size:10px!important;font-weight:1000;letter-spacing:.7px;color:#47758e!important;text-shadow:none!important}
.jug-station.drop-ready,.jug-card.drop-ready{outline:3px dashed #e6ad3f!important;outline-offset:4px!important}
.jug-drain{margin:8px auto 0!important}
.jug-water{background:linear-gradient(180deg,#a9efff 0%,#55c9ed 35%,#178bbf 100%)!important;transition:height .5s cubic-bezier(.2,.75,.25,1)!important}
@media(max-width:360px){.jug-vessel{width:98px!important;height:158px!important}.jug-row{gap:8px!important}.jug-scene{padding-left:8px!important;padding-right:8px!important}}
`;
if(!document.getElementById(jugSceneStyle.id))document.head.appendChild(jugSceneStyle);

const pairs=[[3,5],[4,7],[5,8],[6,11],[7,11],[5,9],[4,9],[6,11],[7,10],[8,13]];
const levels=Array.from({length:50},(_,i)=>{const pair=pairs[Math.floor(i/5)],target=(i%5)+1;return {a:pair[0],b:pair[1],target,difficulty:i<10?"FÁCIL":i<20?"FÁCIL":i<30?"MÉDIO":i<40?"DIFÍCIL":"DESAFIADOR"}});
let current=1,amount=[0,0],done=[],moves=0,selectedJug=null,draggingJug=null,draggingSource=null;
function readDone(){try{return JSON.parse(localStorage.getItem("jugs_done")||"[]")}catch(e){return[]}}
function show(id){document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));$(id).classList.add("active")}
function showJugPhases(){done=readDone();const list=$("jugPhaseList");list.innerHTML="";for(let i=1;i<=50;i++){const b=document.createElement("button");b.className="phase-btn"+(done.includes(i)?" done":"");b.textContent=String(i).padStart(2,"0");b.onclick=()=>startJug(i);list.appendChild(b)}$("levelPill").textContent="DESAFIO DOS BALDES";show("jugPhases")}
function startJug(n){current=Math.max(1,Math.min(50,n));const l=levels[current-1];amount=[l.a,0];moves=0;selectedJug=null;draggingJug=null;draggingSource=null;$("jugLevel").textContent="FASE "+current+" · DESAFIO DOS BALDES";$("jugDifficulty").textContent=l.difficulty;$("jugGoal").textContent="Obtenha exatamente "+l.target+" litro(s) em um dos baldes.";$("jugMoves").textContent="0";$("jugDone").textContent=readDone().length+"/50";$("jugFeedback").className="feedback";$("jugFeedback").textContent="";$("jugProgress").style.width=current*2+"%";draw();$("levelPill").textContent="FASE "+current;show("jugGame")}
function draw(){const l=levels[current-1];[0,1].forEach(i=>{const cap=i?l.b:l.a;$("jugAmount"+i).textContent=amount[i]+" / "+cap+" L";$("jugFill"+i).style.height=(amount[i]/cap*68)+"%";$("jugFill"+i).textContent=amount[i]?amount[i]+" L":"";const card=document.querySelector('.jug-card[data-jug="'+i+'"]');if(card)card.classList.toggle("selected",selectedJug===i)})}
function setupJugTouch(){if(window.__jugTouchReady)return;window.__jugTouchReady=true;
document.addEventListener("pointerdown",e=>{const card=e.target.closest(".jug-card[data-jug]");const station=e.target.closest("#jugSource");if(card){const id=Number(card.dataset.jug);draggingJug=selectedJug!==null&&selectedJug!==id?selectedJug:id;draggingSource=null;card.classList.add("dragging");e.preventDefault()}else if(station){draggingJug=null;draggingSource="fill";e.preventDefault()}},{passive:false});
document.addEventListener("pointerup",e=>{const el=document.elementFromPoint(e.clientX,e.clientY);const card=el&&el.closest(".jug-card[data-jug]");const source=el&&el.closest("#jugSource");const drain=el&&el.closest("#jugDrain");
document.querySelectorAll(".jug-card").forEach(c=>c.classList.remove("dragging","drop-ready"));
if(draggingSource==="fill"&&card){const to=Number(card.dataset.jug);selectedJug=null;act(to,"fill")}
else if(draggingJug!==null){const from=draggingJug;if(card){const to=Number(card.dataset.jug);if(to!==from){selectedJug=null;act(from,"pour")}else{selectedJug=selectedJug===from?null:from;draw();msg("good","Balde "+(from?"B":"A")+" selecionado. Toque ou arraste até o outro balde para despejar.")}}else if(source){selectedJug=null;act(from,"fill")}else if(drain){selectedJug=null;act(from,"empty")} }
draggingJug=null;draggingSource=null;
});
document.addEventListener("pointermove",e=>{if(draggingJug===null&&draggingSource===null)return;const el=document.elementFromPoint(e.clientX,e.clientY);document.querySelectorAll(".jug-card,.jug-station").forEach(c=>c.classList.remove("drop-ready"));const target=el&&(el.closest(".jug-card")||el.closest(".jug-station"));if(target)target.classList.add("drop-ready")});
["jugSource","jugDrain"].forEach(id=>{const el=$(id);if(el)el.addEventListener("click",()=>{if(selectedJug===null){msg("bad","Primeiro selecione um balde.");return}const i=selectedJug;selectedJug=null;act(i,id==="jugSource"?"fill":"empty")})});
}
function msg(type,t){$("jugFeedback").className="feedback show "+type;$("jugFeedback").textContent=t}
function act(i,op){const l=levels[current-1],cap=i?l.b:l.a,other=1-i,otherCap=other?l.b:l.a;let changed=false;if(op==="fill"&&amount[i]<cap){amount[i]=cap;changed=true}else if(op==="empty"&&amount[i]>0){amount[i]=0;changed=true}else if(op==="pour"&&amount[i]>0&&amount[other]<otherCap){const q=Math.min(amount[i],otherCap-amount[other]);amount[i]-=q;amount[other]+=q;changed=q>0}if(!changed){msg("bad","Essa ação não altera a quantidade de água. Tente outra.");return}moves++;$("jugMoves").textContent=moves;draw();const t=l.target;if(amount[0]===t||amount[1]===t){finish()}else msg("good","Continue! Você está com "+amount[0]+" L no balde A e "+amount[1]+" L no balde B.")}
function finish(){done=readDone();if(!done.includes(current)){done.push(current);localStorage.setItem("jugs_done",JSON.stringify(done))}$("jugDone").textContent=done.length+"/50";msg("good","Muito bem! Você conseguiu exatamente "+levels[current-1].target+" litro(s) em "+moves+" ações.");if(current<50){const b=document.createElement("button");b.className="btn primary start";b.textContent="PRÓXIMA FASE →";b.onclick=()=>startJug(current+1);$("jugFeedback").appendChild(b)}}
function resetJug(){startJug(current)}
window.showJugPhases=showJugPhases;window.startJug=startJug;window.resetJug=resetJug;window.jugAction=act;setupJugTouch();
})();
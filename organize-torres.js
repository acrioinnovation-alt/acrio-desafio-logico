(()=>{"use strict";
const $=id=>document.getElementById(id);
const levels=Array.from({length:50},(_,i)=>{const n=i<5?3:i<12?4:i<22?5:i<36?6:7;const target=i%2===0?2:1;return {disks:n,target,difficulty:i<5?"FÁCIL":i<12?"FÁCIL":i<22?"MÉDIO":i<36?"DIFÍCIL":"DESAFIADOR"};});
let current=1,stacks=[],selected=-1,moves=0,done=[],drag=null,skipClick=false;
const names=["A","B","C"];
const style=document.createElement("style");
style.id="physical-tower-style";
style.textContent=`
.tower-board{position:relative!important;isolation:isolate;display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px!important;padding:12px 7px 18px!important;min-height:290px!important;overflow:hidden;border:1px solid #9a7049!important;border-radius:18px!important;background:linear-gradient(155deg,#f4dfbd 0%,#d9b17d 48%,#b98753 100%)!important;box-shadow:inset 0 2px 5px #fff9,inset 0 -7px 12px #68401f55,0 7px 14px #593b2330!important;perspective:900px}
.tower-board:before{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;opacity:.2;background:repeating-linear-gradient(7deg,transparent 0 17px,#80532e 18px,#fff0 20px,transparent 34px)}
.tower-base{position:absolute;z-index:1;left:5%;right:5%;bottom:13px;height:17px;border-radius:5px;background:linear-gradient(180deg,#e6c18d 0%,#b9824c 45%,#80512d 100%);box-shadow:0 5px 7px #4c2e1c55,inset 0 2px 2px #fff9,inset 0 -2px 2px #603c25}
.tower-peg{position:relative!important;z-index:2;display:flex!important;flex-direction:column;justify-content:flex-end;align-items:center;min-width:0;min-height:255px!important;padding:0 1px 26px!important;border:0!important;border-radius:12px!important;background:transparent!important;box-shadow:none!important;touch-action:manipulation;cursor:pointer}
.tower-peg:focus-visible{outline:3px solid #fff8;outline-offset:-3px}
.tower-peg.selected{background:linear-gradient(180deg,#fff2,transparent 75%)!important}
.tower-peg.drop-target{background:#fff3!important}
.tower-rod{position:absolute!important;z-index:2;left:calc(50% - 6px);bottom:39px;width:12px!important;height:184px!important;border-radius:8px 8px 3px 3px!important;background:linear-gradient(90deg,#704322 0%,#bd8a54 24%,#f0d2a0 48%,#a36c3d 72%,#69401f 100%)!important;box-shadow:2px 2px 4px #4d2f1b66,inset 1px 0 2px #fff9!important}
.tower-rod:before{content:"";position:absolute;top:-5px;left:-3px;width:18px;height:9px;border-radius:50%;background:linear-gradient(180deg,#f3d5a4,#8c5b30);box-shadow:0 2px 3px #4d2f1b66}
.tower-pile{position:absolute!important;z-index:3;left:0;right:0;bottom:39px;height:163px;width:100%;display:flex!important;flex-direction:column-reverse!important;align-items:center;justify-content:flex-start;gap:1px!important;pointer-events:none}
.tower-disk{position:relative;z-index:3;flex:0 0 21px;height:21px!important;max-width:96%;min-width:38%;padding:0!important;border:1px solid #70451f!important;border-radius:7px 7px 5px 5px!important;background:linear-gradient(180deg,#f3d5a0 0%,#d3a064 25%,#b77b43 72%,#87532c 100%)!important;box-shadow:0 2px 3px #4a2c1966,inset 0 2px 2px #fff9,inset 0 -2px 2px #70431f88!important;cursor:grab;touch-action:none;pointer-events:auto}
.tower-disk:before{content:"";position:absolute;left:5px;right:5px;top:2px;height:3px;border-radius:50%;background:#fff8}
.tower-disk:after{content:"";position:absolute;left:50%;top:4px;transform:translateX(-50%);width:13px;height:8px;border-radius:50%;background:linear-gradient(180deg,#58371f,#a87847);box-shadow:inset 0 2px 2px #321d11aa,0 1px 0 #f4d3a0;pointer-events:none}
.tower-disk.top{cursor:grab}
.tower-disk.lifted{opacity:.28}
.tower-drag-ghost{position:fixed!important;z-index:99999!important;pointer-events:none!important;opacity:.96;transform:none!important;filter:drop-shadow(0 8px 5px #39231366)}
.tower-label{position:absolute;bottom:4px;left:0;right:0;text-align:center;color:#684322!important;font-size:10px!important;font-weight:900;letter-spacing:1.4px;text-shadow:0 1px #fff8}
.tower-peg.selected .tower-label{color:#3e2717!important}
@media(max-width:390px){.tower-board{min-height:265px!important;padding-left:3px!important;padding-right:3px!important}.tower-peg{min-height:235px!important}.tower-rod{height:166px!important}.tower-pile{height:147px!important;bottom:39px}.tower-disk{flex-basis:19px;height:19px!important}.tower-label{font-size:9px!important}}
`;
style.textContent += `
.tower-board{min-height:310px!important;padding:14px 7px 18px!important;border:1px solid #9a7049!important;border-radius:22px!important;background:linear-gradient(155deg,#f4dfbd 0%,#d9b17d 48%,#b98753 100%)!important;box-shadow:inset 0 2px 0 #fff9,inset 0 -7px 12px #68401f55,0 8px 18px #593b2330!important}
.tower-board:before{opacity:.2!important;background:repeating-linear-gradient(7deg,transparent 0 17px,#80532e22 18px,#fff0 20px,transparent 34px)!important}
.tower-base{left:4%!important;right:4%!important;bottom:13px!important;height:18px!important;border-radius:6px!important;background:linear-gradient(180deg,#e6c18d 0%,#b9824c 48%,#80512d 100%)!important;box-shadow:0 5px 8px #4c2e1c55,inset 0 2px 2px #fff9,inset 0 -2px 2px #603c25!important}
.tower-peg{min-height:270px!important;padding-bottom:27px!important;border:0!important;background:transparent!important;transform:none!important;transition:none!important}
.tower-peg.selected{background:linear-gradient(180deg,#fff3,transparent 78%)!important;outline:2px solid #a97948!important;outline-offset:-4px!important;transform:none!important}
.tower-peg.drop-target{background:#fff5!important}
.tower-rod{left:calc(50% - 6px)!important;bottom:40px!important;width:12px!important;height:196px!important;border-radius:8px 8px 3px 3px!important;background:linear-gradient(90deg,#704322 0%,#bd8a54 24%,#f0d2a0 48%,#a36c3d 72%,#69401f 100%)!important;box-shadow:2px 2px 4px #4d2f1b66,inset 1px 0 2px #fff9!important}
.tower-rod:before{background:linear-gradient(180deg,#f3d5a4,#8c5b30)!important}
.tower-pile{bottom:40px!important;height:174px!important;gap:2px!important}
.tower-disk{flex:0 0 21px!important;height:21px!important;max-width:96%;border:1px solid #70451f!important;border-radius:7px 7px 5px 5px!important;background:repeating-linear-gradient(0deg,transparent 0 4px,#8c542b18 4px 5px),linear-gradient(180deg,#f4d6a0 0%,#d9a064 22%,#bd8149 70%,#8b552e 100%)!important;box-shadow:0 3px 4px #4a2c1966,inset 0 2px 2px #fff9,inset 0 -2px 2px #70431f88!important;transform:none!important;transition:filter .15s ease,opacity .15s ease!important;animation:none!important}
.tower-disk:before{left:6px!important;right:6px!important;top:3px!important;height:3px!important;background:#fff9!important}
.tower-disk:after{width:13px!important;height:8px!important;background:linear-gradient(180deg,#58371f,#a87847)!important;box-shadow:inset 0 2px 2px #321d11aa,0 1px 0 #f4d3a0!important}
.tower-disk.lifted{opacity:.35!important;transform:none!important}
.tower-drag-ghost{filter:drop-shadow(0 8px 5px #39231366)!important;transform:none!important}
.tower-label{color:#684322!important;font-size:10px!important;letter-spacing:1.3px!important;text-shadow:0 1px #fff8!important}
@media(max-width:390px){.tower-board{min-height:280px!important;padding-left:3px!important;padding-right:3px!important}.tower-peg{min-height:245px!important}.tower-rod{height:174px!important}.tower-pile{height:154px!important}.tower-disk{flex-basis:19px!important;height:19px!important}.tower-label{font-size:9px!important}}
`;

style.textContent += `
/* Torre de Hanói — acabamento físico inspirado na referência de madeira */
.tower-board{
 min-height:326px!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;
 gap:4px!important;padding:12px 5px 18px!important;overflow:hidden!important;
 border:1px solid #b88b5c!important;border-radius:19px!important;
 background:linear-gradient(160deg,#fffaf0 0%,#f5e6cf 100%)!important;
 box-shadow:inset 0 2px 0 #fff,0 8px 18px #76502b1c!important
}
.tower-board:before{opacity:.10!important;background:repeating-linear-gradient(7deg,transparent 0 17px,#9a6a3c 18px,#fff0 20px,transparent 34px)!important}
.tower-base{
 left:4%!important;right:4%!important;bottom:13px!important;height:20px!important;
 border:1px solid #9c693c!important;border-radius:5px!important;
 background:repeating-linear-gradient(0deg,transparent 0 5px,#8c592d20 5px 6px),linear-gradient(180deg,#f1d4a6 0%,#d6a56d 42%,#a66d3c 100%)!important;
 box-shadow:0 6px 8px #57371f44,inset 0 2px 2px #fff9,inset 0 -2px 2px #704323!important
}
.tower-peg{min-height:286px!important;padding:0 1px 29px!important}
.tower-rod{
 bottom:43px!important;width:13px!important;height:207px!important;
 background:linear-gradient(90deg,#87542e 0%,#bd8b58 23%,#f3d8ad 48%,#b47c49 75%,#754522 100%)!important;
 box-shadow:2px 2px 4px #4d2f1b66,inset 1px 0 2px #fff9!important
}
.tower-rod:before{width:19px!important;height:9px!important;left:-3px!important;top:-5px!important;background:linear-gradient(180deg,#f7dfb8,#9b673b)!important}
.tower-pile{bottom:43px!important;height:183px!important;gap:1px!important}
.tower-disk{
 flex:0 0 21px!important;height:21px!important;max-width:96%!important;
 border:1px solid #996333!important;border-radius:8px 8px 5px 5px!important;
 background:repeating-linear-gradient(0deg,transparent 0 4px,#8a55251c 4px 5px),linear-gradient(180deg,#f8dfb4 0%,#e4bb85 24%,#c58c53 72%,#986033 100%)!important;
 box-shadow:0 3px 4px #57351f55,inset 0 2px 2px #fff9,inset 0 -2px 2px #70431f88!important
}
.tower-disk:before{left:7px!important;right:7px!important;top:3px!important;height:3px!important;background:#fff9!important}
.tower-disk:after{
 width:13px!important;height:8px!important;top:4px!important;
 background:linear-gradient(180deg,#59381f,#a87847)!important;
 box-shadow:inset 0 2px 2px #321d11aa,0 1px 0 #f4d3a0!important
}
.tower-disk.lifted{opacity:.25!important}
.tower-label{bottom:5px!important;color:#684322!important;font-size:10px!important;letter-spacing:1.3px!important}
.tower-peg.selected{outline:2px solid #c28b50!important;outline-offset:-4px!important;background:linear-gradient(180deg,#e9c99d55,transparent 78%)!important}
.tower-peg.drop-target{background:#d9b27a33!important}
@media(max-width:390px){
 .tower-board{min-height:294px!important;padding-left:3px!important;padding-right:3px!important}
 .tower-peg{min-height:255px!important}
 .tower-rod{height:180px!important;bottom:41px!important}
 .tower-pile{height:158px!important;bottom:41px!important}
 .tower-disk{flex-basis:19px!important;height:19px!important}
}
`;

style.textContent += `
/* Mantém cada disco com as mesmas dimensões em qualquer estado */
.tower-disk,
.tower-disk:hover,
.tower-disk:focus,
.tower-disk:active,
.tower-disk.top,
.tower-disk.lifted,
.tower-drag-ghost{
 box-sizing:border-box!important;
 flex-shrink:0!important;
 transform:none!important;
 animation:none!important;
}
.tower-disk:active,.tower-disk:focus,.tower-disk:hover{
 filter:none!important;
}
.tower-disk.lifted{
 opacity:.35!important;
}
.tower-drag-ghost{
 transform:none!important;
}
`;
if(!document.getElementById(style.id))document.head.appendChild(style);
function readDone(){try{return JSON.parse(localStorage.getItem("tower_done")||"[]")}catch(e){return[]}}
function show(id){document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));$(id).classList.add("active")}
function showTowerPhases(){done=readDone();const list=$("towerPhaseList");list.innerHTML="";for(let i=1;i<=50;i++){const b=document.createElement("button");b.className="phase-btn"+(done.includes(i)?" done":"");b.textContent=String(i).padStart(2,"0");b.onclick=()=>startTower(i);list.appendChild(b)}$("levelPill").textContent="ORGANIZE AS TORRES";show("towerPhases")}
function startTower(n){current=Math.max(1,Math.min(50,n));const l=levels[current-1];stacks=[Array.from({length:l.disks},(_,i)=>l.disks-i),[],[]];selected=-1;moves=0;drag=null;$("towerLevel").textContent="FASE "+current+" · ORGANIZE AS TORRES";$("towerDifficulty").textContent=l.difficulty;$("towerGoal").textContent="Mova os discos entre as três hastes. Arraste o disco do topo ou toque na haste de origem e depois na haste de destino. Nunca coloque um disco maior sobre um menor. Leve toda a torre para a haste "+names[l.target]+".";$("towerMoves").textContent="0";$("towerDone").textContent=readDone().length+"/50";$("towerFeedback").className="feedback";$("towerFeedback").textContent="";$("towerProgress").style.width=current*2+"%";draw();$("levelPill").textContent="FASE "+current;show("towerGame")}
function draw(){const board=$("towerBoard");board.innerHTML="";const base=document.createElement("div");base.className="tower-base";base.setAttribute("aria-hidden","true");board.appendChild(base);stacks.forEach((stack,p)=>{const col=document.createElement("button");col.type="button";col.className="tower-peg"+(selected===p?" selected":"");col.dataset.peg=String(p);col.setAttribute("aria-label","Haste "+names[p]+", "+stack.length+" discos");const rod=document.createElement("div");rod.className="tower-rod";rod.setAttribute("aria-hidden","true");const pile=document.createElement("div");pile.className="tower-pile";stack.forEach((size,index)=>{const d=document.createElement("div");d.className="tower-disk"+(index===stack.length-1?" top":"");d.dataset.size=String(size);d.dataset.peg=String(p);d.setAttribute("aria-label",index===stack.length-1?"Disco superior, tamanho "+size:"Disco tamanho "+size);d.style.width=(34+size*8.5)+"%";const diskColors=["#d96b4b","#e4a943","#4d9db5","#6caa70","#8874b9","#c66d91","#c5a84f"];const diskColor=diskColors[(size-1)%diskColors.length];d.style.setProperty("--disk-color",diskColor);d.style.borderColor="#563b2c";if(index===stack.length-1){d.addEventListener("pointerdown",e=>beginDiskDrag(e,p,size,d));d.addEventListener("click",e=>{e.stopPropagation();if(skipClick)skipClick=false})}pile.appendChild(d)});col.appendChild(rod);col.appendChild(pile);const label=document.createElement("span");label.className="tower-label";label.textContent="HASTE "+names[p];col.appendChild(label);col.addEventListener("click",()=>{if(skipClick){skipClick=false;return}tapPeg(p)});board.appendChild(col)})}
function msg(type,t){$("towerFeedback").className="feedback show "+type;$("towerFeedback").textContent=t}
function haptic(){try{if(navigator.vibrate)navigator.vibrate(12)}catch(e){}}
function legalMove(from,to){if(from===to||!stacks[from].length)return false;const disk=stacks[from][stacks[from].length-1];if(stacks[to].length&&stacks[to][stacks[to].length-1]<disk)return false;return true}
function moveDisk(from,to){if(!legalMove(from,to)){if(from!==to)msg("bad","Um disco maior não pode ficar sobre um menor. Escolha outra haste.");return false}stacks[to].push(stacks[from].pop());moves++;selected=-1;$("towerMoves").textContent=String(moves);draw();haptic();if(stacks[levels[current-1].target].length===levels[current-1].disks)finish();else msg("good","Disco encaixado! Continue montando a torre.");return true}
function tapPeg(p){if(drag)return;if(selected<0){if(!stacks[p].length){msg("bad","Escolha uma haste que tenha pelo menos um disco.");return}selected=p;draw();msg("good","Agora escolha a haste onde deseja encaixar o disco.");return}if(selected===p){selected=-1;draw();msg("good","Seleção cancelada.");return}const from=selected;moveDisk(from,p)}
function beginDiskDrag(e,peg,size,el){if(e.button!==undefined&&e.button!==0)return;if(drag||stacks[peg][stacks[peg].length-1]!==size)return;e.preventDefault();e.stopPropagation();const rect=el.getBoundingClientRect(),ghost=el.cloneNode(true);ghost.classList.add("tower-drag-ghost");ghost.style.width=rect.width+"px";ghost.style.height=rect.height+"px";ghost.style.left=rect.left+"px";ghost.style.top=rect.top+"px";document.body.appendChild(ghost);el.classList.add("lifted");drag={peg,size,el,ghost,startX:e.clientX,startY:e.clientY,x:e.clientX,y:e.clientY,moved:false};document.addEventListener("pointermove",moveDiskDrag,{passive:false});document.addEventListener("pointerup",endDiskDrag,{once:true});document.addEventListener("pointercancel",cancelDiskDrag,{once:true})}
function moveDiskDrag(e){if(!drag)return;if(e.cancelable)e.preventDefault();drag.x=e.clientX;drag.y=e.clientY;if(!drag.moved&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>6)drag.moved=true;if(drag.moved){drag.ghost.style.left=(e.clientX-drag.ghost.offsetWidth/2)+"px";drag.ghost.style.top=(e.clientY-drag.ghost.offsetHeight/2)+"px";const under=document.elementFromPoint(e.clientX,e.clientY),target=under&&under.closest(".tower-peg");document.querySelectorAll(".tower-peg.drop-target").forEach(v=>v.classList.remove("drop-target"));if(target&&Number(target.dataset.peg)!==drag.peg)target.classList.add("drop-target")}}
function clearDrag(){document.removeEventListener("pointermove",moveDiskDrag);document.removeEventListener("pointercancel",cancelDiskDrag);document.querySelectorAll(".tower-peg.drop-target").forEach(v=>v.classList.remove("drop-target"));if(drag){drag.el.classList.remove("lifted");drag.ghost.remove()}}
function endDiskDrag(e){if(!drag)return;const d=drag;if(e)moveDiskDrag(e);clearDrag();drag=null;if(!d.moved){skipClick=true;tapPeg(d.peg);setTimeout(()=>{skipClick=false},80);return}skipClick=true;const under=document.elementFromPoint(d.x,d.y),target=under&&under.closest(".tower-peg");if(target)moveDisk(d.peg,Number(target.dataset.peg));else msg("bad","Solte o disco sobre uma das três hastes.");setTimeout(()=>{skipClick=false},80)}
function cancelDiskDrag(){if(!drag)return;clearDrag();drag=null;skipClick=true;setTimeout(()=>{skipClick=false},80)}
function finish(){done=readDone();if(!done.includes(current)){done.push(current);done.sort((a,b)=>a-b);localStorage.setItem("tower_done",JSON.stringify(done))}$("towerDone").textContent=done.length+"/50";msg("good","Parabéns! Você completou a torre em "+moves+" movimentos.");if(current<50){const b=document.createElement("button");b.className="btn primary start";b.textContent="PRÓXIMA FASE →";b.onclick=()=>startTower(current+1);$("towerFeedback").appendChild(b)}}
function resetTower(){startTower(current)}
window.showTowerPhases=showTowerPhases;window.startTower=startTower;window.resetTower=resetTower;
})();
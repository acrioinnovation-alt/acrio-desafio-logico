(()=>{
"use strict";
const $=id=>document.getElementById(id);
const oneStrokeStyle=document.createElement("style");oneStrokeStyle.id="one-stroke-clean-drawing";oneStrokeStyle.textContent=`.one-stroke-board{padding:12px!important;border:1px solid #315a79!important;border-radius:20px!important;background:radial-gradient(ellipse at 50% 35%,#f7fbff,#dceaf5 78%,#c8dce9)!important;box-shadow:inset 0 2px 0 #fff,0 8px 18px #102d4722!important}.one-stroke-board svg{overflow:visible}.one-stroke-edge{stroke:#244c70!important;stroke-width:2.7!important;stroke-linecap:round!important;filter:drop-shadow(0 1px 1px #17334a55)}.one-stroke-edge.used{stroke:#13a9bd!important;stroke-width:3.5!important;filter:drop-shadow(0 0 2px #18c9dc88)}.one-stroke-node{display:none!important}`;
if(!document.getElementById(oneStrokeStyle.id))document.head.appendChild(oneStrokeStyle);

const base=[
{name:"Barco à vela",icon:"",p:[[50,8],[50,64],[18,64],[50,8],[82,64],[50,64],[12,64],[25,84],[75,84],[88,64],[50,64]]},
{name:"Casa",icon:"",p:[[50,10],[14,45],[86,45],[50,10],[86,45],[86,88],[14,88],[14,45],[50,45],[50,88],[14,88]]},
{name:"Envelope",icon:"",p:[[12,25],[88,25],[88,78],[12,78],[12,25],[50,53],[88,25],[50,53],[12,78]]},
{name:"Estrela",icon:"",p:[[50,8],[72,82],[12,36],[88,36],[28,82],[50,8]]},
{name:"Coração",icon:"",p:[[50,86],[15,53],[10,34],[20,18],[36,16],[50,31],[64,16],[80,18],[90,34],[85,53],[50,86]]},
{name:"Peixe",icon:"",p:[[12,50],[30,30],[62,30],[78,50],[62,70],[30,70],[12,50],[2,30],[2,70],[12,50],[45,30],[45,70],[62,30]]},
{name:"Guarda-chuva",icon:"",p:[[50,15],[24,28],[10,52],[30,44],[50,52],[70,44],[90,52],[76,28],[50,15],[50,52],[50,78],[62,88],[72,78]]},
{name:"Árvore",icon:"",p:[[50,8],[20,42],[38,42],[14,68],[42,68],[42,88],[58,88],[58,68],[86,68],[62,42],[80,42],[50,8],[50,42],[50,68]]},
{name:"Carro",icon:"",p:[[12,66],[20,44],[38,44],[48,25],[70,25],[82,44],[90,50],[90,70],[12,70],[12,66],[28,70],[28,82],[42,82],[42,70],[68,70],[68,82],[82,82],[82,70]]},
{name:"Foguete",icon:"",p:[[50,8],[72,36],[72,67],[86,82],[65,77],[50,92],[35,77],[14,82],[28,67],[28,36],[50,8],[50,36],[28,67],[50,67],[72,67],[50,36]]}
];;
function makePath(src,variant){
 // Mantém os desenhos-base limpos e reconhecíveis em todas as dificuldades.
 // A progressão ocorre pela escolha/ordem das figuras, não por rabiscos aleatórios.
 return src.map(([x,y])=>[x,y]);
}
const levels=[];
for(let i=0;i<50;i++){
 const motif=base[i%10],tier=Math.floor(i/10);
 levels.push({name:motif.name,icon:motif.icon,points:makePath(motif.p,tier),difficulty:tier===0?"FÁCIL":tier===1?"FÁCIL":tier===2?"MÉDIO":tier===3?"DIFÍCIL":"DESAFIADOR"});
}
let current=1,active=false,visited=new Set(),edges=[],nodes=[],adj={},moves=0,score=0;
const key=(a,b)=>a<b?a+"-"+b:b+"-"+a;
function buildGraph(level){
 const ids=new Map();
 nodes=[];
 level.points.forEach(([x,y])=>{
  const coord=x+","+y;
  if(!ids.has(coord)){const id=nodes.length;ids.set(coord,id);nodes.push({id,x,y});}
 });
 edges=[];adj={};const seen=new Set();
 for(let i=0;i<level.points.length-1;i++){
  const a=ids.get(level.points[i][0]+","+level.points[i][1]);
  const b=ids.get(level.points[i+1][0]+","+level.points[i+1][1]);
  const k=key(a,b);
  if(a===b||seen.has(k))continue;
  seen.add(k);edges.push({a,b,key:k});(adj[a]??=[]).push(b);(adj[b]??=[]).push(a);
 }
}
function showOneStrokePhases(){
 const list=$("oneStrokePhaseList");list.innerHTML="";
 let done=[];try{done=JSON.parse(localStorage.getItem("one_stroke_done")||"[]")}catch(e){}
 for(let i=1;i<=50;i++){
  const b=document.createElement("button");b.className="phase-btn"+(done.includes(i)?" done":"");b.textContent=String(i).padStart(2,"0");b.addEventListener("click",()=>startOneStroke(i));list.appendChild(b);
 }
 $("levelPill").textContent="UM SÓ TRAÇO";show("oneStrokePhases");
}
function startOneStroke(n){
 current=Math.max(1,Math.min(50,n));visited=new Set();moves=0;active=false;
 const level=levels[current-1];buildGraph(level);
 $("oneStrokeTag").textContent="FASE "+current+" · UM SÓ TRAÇO";
 $("oneStrokeName").textContent=level.icon+" "+level.name;
 $("oneStrokeDifficulty").textContent=level.difficulty;
 $("oneStrokeInstruction").textContent="Observe o desenho e percorra todos os seus traços em um único movimento, sem levantar o dedo nem repetir nenhum trecho.";
 $("oneStrokeFeedback").className="feedback";$("oneStrokeFeedback").textContent="";
 $("oneStrokeMoves").textContent="0";$("oneStrokeDone").textContent=doneCount()+"/50";
 $("oneStrokeBest").textContent=Number(localStorage.getItem("one_stroke_best")||0);
 $("oneStrokeBar").style.width=(current/50*100)+"%";
 draw();$("levelPill").textContent="FASE "+current+" · UM SÓ TRAÇO";show("oneStrokeGame");
}
function doneCount(){try{return JSON.parse(localStorage.getItem("one_stroke_done")||"[]").length}catch(e){return 0}}
let svgElement=null,lineElements=[],nodeElements=[];
function draw(){
 const box=$("oneStrokeBoard");box.innerHTML="";
 svgElement=document.createElementNS("http://www.w3.org/2000/svg","svg");svgElement.setAttribute("viewBox","0 0 100 100");svgElement.setAttribute("role","img");svgElement.setAttribute("aria-label","Figura formada por linhas conectadas");
 lineElements=[];nodeElements=[];
 edges.forEach(e=>{const l=document.createElementNS(svgElement.namespaceURI,"line");l.setAttribute("x1",nodes[e.a].x);l.setAttribute("y1",nodes[e.a].y);l.setAttribute("x2",nodes[e.b].x);l.setAttribute("y2",nodes[e.b].y);l.setAttribute("class","one-stroke-edge");svgElement.appendChild(l);lineElements.push(l)});
 /* Vértices invisíveis para validar conexões: sem bolinhas ou pontos no desenho. */
 box.appendChild(svgElement);svgElement.addEventListener("pointerdown",onDown);svgElement.addEventListener("pointermove",onMove);svgElement.addEventListener("pointerup",onUp);svgElement.addEventListener("pointercancel",onUp);updateDrawing();
}
function updateDrawing(){
 lineElements.forEach((el,i)=>el.setAttribute("class","one-stroke-edge"+(visited.has(edges[i].key)?" used":"")));
 // Os vértices não têm marcadores visuais; o jogador segue somente o desenho.
}
let activeNode=null,pointerId=null;
function nearestNode(evt){
 const svg=evt.currentTarget,rect=svg.getBoundingClientRect(),x=(evt.clientX-rect.left)/rect.width*100,y=(evt.clientY-rect.top)/rect.height*100;
 let best=-1,dist=Infinity;nodes.forEach(n=>{const d=Math.hypot(n.x-x,n.y-y);if(d<dist){dist=d;best=n.id}});
 return dist<10?best:-1;
}
function onDown(e){
 const n=nearestNode(e);if(n<0)return;
 e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);pointerId=e.pointerId;active=true;activeNode=n;updateDrawing();
}
function onMove(e){
 if(!active||e.pointerId!==pointerId)return;
 const n=nearestNode(e);if(n<0||n===activeNode)return;
 const edge=edges.find(v=>v.key===key(activeNode,n));
 if(!edge){feedback("bad","Esse ponto não está ligado ao atual. Continue por uma linha conectada.");return}
 if(visited.has(edge.key)){feedback("bad","Você já passou por esse trecho. Não pode repetir linhas.");return}
 visited.add(edge.key);activeNode=n;moves++;$("oneStrokeMoves").textContent=String(moves);
 updateDrawing();
 if(visited.size===edges.length){active=false;pointerId=null;finishOneStroke()}
}
function onUp(e){if(pointerId!==null&&e.pointerId===pointerId){active=false;pointerId=null;draw()}}
function feedback(type,msg){const f=$("oneStrokeFeedback");f.className="feedback show "+type;f.textContent=msg}
function finishOneStroke(){
 let done=[];try{done=JSON.parse(localStorage.getItem("one_stroke_done")||"[]")}catch(e){}
 if(!done.includes(current)){done.push(current);localStorage.setItem("one_stroke_done",JSON.stringify(done))}
 score=done.length;localStorage.setItem("one_stroke_best",String(Math.max(score,Number(localStorage.getItem("one_stroke_best")||0))));
 $("oneStrokeDone").textContent=done.length+"/50";$("oneStrokeBest").textContent=localStorage.getItem("one_stroke_best");
 feedback("good",current===50?"Parabéns! Você concluiu as 50 fases!":"Muito bem! Você percorreu todas as linhas sem repetir nenhum trecho.");
 if(current<50){const next=document.createElement("button");next.className="btn primary start";next.textContent="PRÓXIMA FASE →";next.addEventListener("click",()=>startOneStroke(current+1));$("oneStrokeFeedback").appendChild(next)}
}
function resetOneStroke(){startOneStroke(current)}
window.showOneStrokePhases=showOneStrokePhases;window.startOneStroke=startOneStroke;window.resetOneStroke=resetOneStroke;
})();
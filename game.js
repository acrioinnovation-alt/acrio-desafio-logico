// Navegação compartilhada entre as telas do Desafio Lógico.
function show(id){document.querySelectorAll(".screen").forEach(screen=>screen.classList.remove("active"));const target=document.getElementById(id);if(target)target.classList.add("active");}
function goHome(){show("home");const pill=document.getElementById("levelPill");if(pill)pill.textContent="MENU PRINCIPAL";}

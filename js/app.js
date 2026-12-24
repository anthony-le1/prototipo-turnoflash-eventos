(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var RM=window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── entrada (máx. 5 s) ── */
var sp=$("#splash"), spDone=false, mainEl=$("main"), homeEl=$("#v-h");
document.body.classList.add("lock");
try{mainEl.inert=true;homeEl.inert=true}catch(e){}
function endSplash(){
  if(spDone)return; spDone=true;
  sp.classList.add("out"); document.body.classList.remove("lock");
  try{mainEl.inert=false;homeEl.inert=false}catch(e){}
  homeEl.classList.add("go");
  setTimeout(function(){sp.remove()},900);
}
$("#spSkip").addEventListener("click",function(e){e.stopPropagation();endSplash()});
sp.addEventListener("click",endSplash);
document.addEventListener("keydown",function(e){if(!spDone&&(e.key==="Escape"||e.key==="Enter"))endSplash()});
setTimeout(endSplash,RM?1600:4100);

/* ── datos ficticios ── */
var SEC=[
 {n:"Calderón",x:214,y:26,w:9},{n:"Carcelén",x:150,y:36,w:12},{n:"La Carolina",x:138,y:84,w:20},
 {n:"Centro Histórico",x:104,y:116,w:11},{n:"Cumbayá",x:204,y:92,w:22},{n:"Tumbaco",x:268,y:108,w:14},
 {n:"Conocoto",x:190,y:152,w:10},{n:"Valle de los Chillos",x:250,y:164,w:13}
];
function sec(n){for(var i=0;i<SEC.length;i++)if(SEC[i].n===n)return SEC[i]}
var REQS=["Experiencia mínima 1 año","Uniforme negro","Camisa blanca","Zapatos negros","Movilización propia","Experiencia en bodas"];
var EVT=["Bodas","Cumpleaños","Corporativo","Cóctel"];
var VEN=[
 {id:"v1",n:"Quinta Los Arrayanes",tipo:"Quinta",sector:"Tumbaco",cap:250,desde:1800,r:4.7,ev:["Bodas","Corporativo","Cumpleaños"],img:"img/v-quinta.webp",mine:true,
  d:"Jardines abiertos con carpa blanca y zona de cóctel. Ideal para celebraciones al aire libre."},
 {id:"v2",n:"Salón La Nave",tipo:"Salón histórico",sector:"Centro Histórico",cap:300,desde:3200,r:4.8,ev:["Bodas","Corporativo","Cóctel"],img:"img/v-salon.webp",
  d:"Nave de techos altos con iluminación decorativa, escalinata y salas lounge."},
 {id:"v3",n:"Quinta Atardecer",tipo:"Quinta con piscina",sector:"Cumbayá",cap:220,desde:2100,r:4.6,ev:["Cumpleaños","Corporativo","Cóctel"],img:"img/v-atardecer.webp",
  d:"Terraza junto a la piscina y salón de cristal. Los mejores atardeceres para un cóctel."}
];
var LOCAL=VEN[0];
var DAY=86400000, T0=new Date(); T0.setHours(0,0,0,0);
function dOff(n){return new Date(T0.getTime()+n*DAY)}
function ymd(d){var m=d.getMonth()+1,dd=d.getDate();return d.getFullYear()+"-"+(m<10?"0":"")+m+"-"+(dd<10?"0":"")+dd}
function fmtDate(d){return d.toLocaleDateString("es-EC",{weekday:"short",day:"numeric",month:"short"})}
function dayDiff(d){return Math.round((d.getTime()-T0.getTime())/DAY)}
function money(n){return "$"+(Math.round(n*100)/100).toString().replace(/\.(\d)$/,".$10")}
function mil(n){return "$"+Math.round(n).toLocaleString("es-EC")}
var ME={nombre:"Andrés Quishpe",sector:"Cumbayá",disp:true,cv:null,cvUrl:null};
var ALERTAS=[
 {id:"a1",local:"Quinta Los Arrayanes",tipo:"Quinta de eventos",sector:"Tumbaco",fecha:dOff(3),hora:"18:00",n:6,tarifa:35,reqs:["Uniforme negro","Experiencia mínima 1 año"],mine:true,nuevo:false,applied:false},
 {id:"a2",local:"Quinta Atardecer",tipo:"Quinta con piscina",sector:"Cumbayá",fecha:dOff(0),hora:"20:00",n:4,tarifa:30,reqs:["Camisa blanca","Zapatos negros"],mine:false,nuevo:false,applied:false},
 {id:"a3",local:"Catering Sabores Andinos",tipo:"Catering",sector:"La Carolina",fecha:dOff(1),hora:"12:30",n:8,tarifa:28,reqs:["Uniforme negro"],mine:false,nuevo:false,applied:false},
 {id:"a4",local:"Salón La Nave",tipo:"Salón histórico",sector:"Centro Histórico",fecha:dOff(2),hora:"19:30",n:10,tarifa:40,reqs:["Experiencia en bodas","Movilización propia"],mine:false,nuevo:false,applied:false},
 {id:"a5",local:"Casa Eventos El Bosque",tipo:"Casa de eventos",sector:"Calderón",fecha:dOff(5),hora:"19:00",n:5,tarifa:32,reqs:["Uniforme negro","Experiencia mínima 1 año"],mine:false,nuevo:false,applied:false},
 {id:"a6",local:"Restaurante Terraza Quito",tipo:"Restaurante",sector:"Centro Histórico",fecha:dOff(0),hora:"21:00",n:3,tarifa:26,reqs:["Camisa blanca"],mine:false,nuevo:false,applied:false}
];
var POST={a1:[
 {id:"p1",n:"Luis Cevallos",exp:5,r:4.9,sector:"Cumbayá",tel:"593991110001",sel:false},
 {id:"p2",n:"María Toapanta",exp:3,r:4.7,sector:"Tumbaco",tel:"593991110002",sel:false},
 {id:"p3",n:"Joel Pilataxi",exp:2,r:4.4,sector:"Conocoto",tel:"593991110003",sel:false},
 {id:"p4",n:"Daniela Lema",exp:6,r:4.8,sector:"La Carolina",tel:"593991110004",sel:false}
]};
var F={zona:"",fecha:"todas"}, SF={sector:"",cap:0,ev:""}, SAVED={};
var cur="a1", n=6, selSec="Tumbaco", reqSel={"Uniforme negro":1,"Experiencia mínima 1 año":1}, regEv={}, regFoto=null;

/* ── utilidades ── */
var tt;
function toast(m){var t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(tt);tt=setTimeout(function(){t.classList.remove("on")},3200)}
function stars(el,r){
  var h="";for(var i=1;i<=5;i++){var on=r>=i-0.25;h+='<svg viewBox="0 0 24 24" style="fill:'+(on?"#C2410C":"none")+';stroke:#C2410C;stroke-width:1.6;stroke-linejoin:round" aria-hidden="true"><use href="#star" style="stroke:inherit"/></svg>'}
  el.innerHTML=h+'<b>'+r.toFixed(1)+'</b>';el.setAttribute("role","img");el.setAttribute("aria-label","Calificación "+r.toFixed(1)+" de 5");
}
function ini(n){return n.split(" ").map(function(w){return w[0]}).slice(0,2).join("").toUpperCase()}
function chips(el,list,isSel,onTap,keyAttr){
  el.innerHTML=list.map(function(x){return '<button type="button" class="chip" data-k="'+esc(x[0])+'" aria-pressed="'+isSel(x[0])+'">'+esc(x[1])+'</button>'}).join("");
  $$(".chip",el).forEach(function(b){b.addEventListener("click",function(){onTap(b.getAttribute("data-k"));$$(".chip",el).forEach(function(c){c.setAttribute("aria-pressed",isSel(c.getAttribute("data-k")))})})});
}

/* ── navegación ── */
function mode(m){
  ["h","s","l","c"].forEach(function(k){$("#v-"+k).classList.toggle("on",k===m)});
  ["s","l","c"].forEach(function(k){$("#tab-"+k).setAttribute("aria-selected",k===m)});
  window.scrollTo(0,0);
  if(m==="h")home(); if(m==="s")salones(); if(m==="l"){perfil();misProp();postulantes()} if(m==="c")feed();
}
["s","l","c"].forEach(function(k){$("#tab-"+k).addEventListener("click",function(){mode(k)})});
$("#brandHome").addEventListener("click",function(){mode("h")});
$$("[data-go]").forEach(function(b){b.addEventListener("click",function(){mode(b.getAttribute("data-go"))})});
$$(".subseg button").forEach(function(b){b.addEventListener("click",function(){
  var s=b.getAttribute("data-sub");$("#v-l").setAttribute("data-sub",s);
  $$(".subseg button").forEach(function(x){x.setAttribute("aria-pressed",x===b)});
})});
function subLocal(s){$("#v-l").setAttribute("data-sub",s);$$(".subseg button").forEach(function(x){x.setAttribute("aria-pressed",x.getAttribute("data-sub")===s)})}

/* ── inicio ── */
function home(){ $("#liveCount").textContent=ALERTAS.length }

/* ── buscar salón ── */
$("#sSector").innerHTML='<option value="">Todos los sectores</option>'+SEC.map(function(s){return '<option>'+esc(s.n)+'</option>'}).join("");
$("#sSector").addEventListener("change",function(e){SF.sector=e.target.value;salones()});
chips($("#sCap"),[["0","Cualquiera"],["100","100+"],["200","200+"],["250","250+"]],function(k){return String(SF.cap)===k},function(k){SF.cap=parseInt(k,10);salones()});
chips($("#sEv"),[["","Todos"]].concat(EVT.map(function(e){return [e,e]})),function(k){return SF.ev===k},function(k){SF.ev=k;salones()});
function vImg(v){return v.img?'<img src="'+esc(v.img)+'" alt="Foto de '+esc(v.n)+'" loading="lazy" onerror="this.parentNode.innerHTML=\'<div class=noimg>'+ini(v.n)+'</div>\'">':'<div class="noimg">'+ini(v.n)+'</div>'}
function salones(){
  var L=VEN.filter(function(v){return (!SF.sector||v.sector===SF.sector)&&v.cap>=SF.cap&&(!SF.ev||v.ev.indexOf(SF.ev)>-1)});
  $("#vSub").textContent=L.length+(L.length===1?" lugar disponible para consultar":" lugares para consultar");
  if(!L.length){$("#vg").innerHTML='<div class="empty" style="grid-column:1/-1">No hay salones con estos filtros. Prueba otro sector o capacidad.</div>';return}
  $("#vg").innerHTML=L.map(function(v){
    return '<button class="vc" data-v="'+v.id+'" aria-label="Ver '+esc(v.n)+'"><div class="im">'+vImg(v)+(v.mine?'<span class="mine-t">Tu local</span>':"")+'</div>'+
     '<div class="bd"><div><h3>'+esc(v.n)+'</h3><div class="facts" style="margin-top:2px"><span><svg class="ico"><use href="#i-pin"/></svg>'+esc(v.sector)+'</span><span><svg class="ico"><use href="#i-users"/></svg>hasta '+v.cap+'</span></div></div>'+
     '<div class="stars" data-r="'+v.r+'"></div><div class="pr"><span>desde</span><b>'+mil(v.desde)+'</b><span>por evento</span></div></div></button>';
  }).join("");
  $$("#vg .stars").forEach(function(el){stars(el,parseFloat(el.getAttribute("data-r")))});
  $$("#vg .vc").forEach(function(b){b.addEventListener("click",function(){abrir(b.getAttribute("data-v"))})});
}
var lastFocus=null;
function abrir(id){
  var v=VEN.filter(function(x){return x.id===id})[0]; lastFocus=document.activeElement;
  var msg=encodeURIComponent("Hola, vi "+v.n+" en TurnoFlash y quisiera consultar disponibilidad y precios.");
  $("#shIn").innerHTML='<div class="im">'+vImg(v)+'<button class="sheet-x" id="shX" aria-label="Cerrar"><svg class="ico"><use href="#i-close"/></svg></button></div>'+
   '<div class="bd"><div><h2 id="shT" style="font-size:1.375rem;font-weight:800;letter-spacing:-.01em">'+esc(v.n)+'</h2><p class="hint">'+esc(v.tipo)+' · '+esc(v.sector)+', Quito</p></div>'+
   '<div class="stars" id="shS"></div>'+
   '<div class="facts"><span><svg class="ico"><use href="#i-users"/></svg>Capacidad hasta '+v.cap+' personas</span><span><b style="color:var(--ink)">Desde '+mil(v.desde)+'</b> por evento (referencial)</span></div>'+
   '<p>'+esc(v.d||"Sin descripción.")+'</p>'+
   '<div class="tags">'+v.ev.map(function(e){return '<span class="tg">'+esc(e)+'</span>'}).join("")+'</div>'+
   '<div class="btns"><a class="btn btn-p" target="_blank" rel="noopener" href="https://wa.me/593990000000?text='+msg+'"><svg class="ico"><use href="#i-wa"/></svg>Consultar</a>'+
   '<button class="btn btn-o" id="shG" aria-pressed="'+!!SAVED[v.id]+'">'+(SAVED[v.id]?"Guardado":"Guardar")+'</button></div>'+
   '<div class="note"><svg class="ico" style="margin-top:2px"><use href="#i-info"/></svg><span>TurnoFlash solo te pone en contacto. La reserva y el pago se acuerdan directamente con el local.</span></div></div>';
  stars($("#shS"),v.r);
  $("#sheet").classList.add("on"); $("#shX").focus();
  $("#shX").addEventListener("click",cerrar);
  $("#shG").addEventListener("click",function(e){SAVED[v.id]=!SAVED[v.id];e.currentTarget.textContent=SAVED[v.id]?"Guardado":"Guardar";e.currentTarget.setAttribute("aria-pressed",!!SAVED[v.id]);toast(SAVED[v.id]?"Guardado en tu lista":"Quitado de tu lista")});
}
function cerrar(){$("#sheet").classList.remove("on");if(lastFocus&&lastFocus.focus)lastFocus.focus()}
$("#sheet").addEventListener("click",function(e){if(e.target.id==="sheet")cerrar()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&$("#sheet").classList.contains("on"))cerrar()});

/* ── local: propiedad ── */
function perfil(){
  $("#perfil").innerHTML='<div class="prof"><div class="logo-l" aria-hidden="true">'+ini(LOCAL.n)+'</div><div><h2>'+esc(LOCAL.n)+'</h2>'+
   '<div class="meta"><span><svg class="ico"><use href="#i-pin"/></svg>'+esc(LOCAL.sector)+', Quito</span><span><svg class="ico"><use href="#i-home"/></svg>'+esc(LOCAL.tipo)+' · hasta '+LOCAL.cap+' invitados</span></div></div></div>'+
   '<div class="row2" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));align-items:center"><div class="stars" id="starsL"></div>'+
   '<span class="badge"><svg class="ico" style="width:16px;height:16px"><use href="#i-shield"/></svg>Suscripción activa · vence 28 ene 2027</span></div>';
  stars($("#starsL"),LOCAL.r);
}
$("#rSec").innerHTML=SEC.map(function(s){return '<option>'+esc(s.n)+'</option>'}).join("");
chips($("#rEv"),EVT.map(function(e){return [e,e]}),function(k){return !!regEv[k]},function(k){regEv[k]=!regEv[k]});
$("#rFotoBtn").addEventListener("click",function(){$("#rFoto").click()});
$("#rFoto").addEventListener("change",function(e){
  var f=e.target.files[0]; if(!f)return;
  if(!/^image\//.test(f.type)){toast("Sube una imagen JPG, PNG o WebP");return}
  var rd=new FileReader(); rd.onload=function(){regFoto=rd.result;$("#rPrev").src=regFoto;$("#rPrev").style.display="block"}; rd.readAsDataURL(f);
});
$("#regForm").addEventListener("submit",function(e){
  e.preventDefault();
  var nom=$("#rNom").value.trim(), cap=parseInt($("#rCap").value,10), pre=parseFloat($("#rPre").value);
  if(nom.length<3){$("#rErr").textContent="Escribe el nombre de tu local.";$("#rNom").focus();return}
  if(!(cap>=10)){$("#rErr").textContent="La capacidad mínima es de 10 personas.";$("#rCap").focus();return}
  if(!(pre>=1)){$("#rErr").textContent="Ingresa un precio referencial desde $1.";$("#rPre").focus();return}
  $("#rErr").textContent="";
  var ev=EVT.filter(function(k){return regEv[k]}); if(!ev.length)ev=["Cumpleaños"];
  var v={id:"v"+(VEN.length+1),n:nom,tipo:$("#rTipo").value,sector:$("#rSec").value,cap:cap,desde:pre,r:4.5,ev:ev,img:regFoto,mine:true,d:$("#rDes").value.trim()||"Local registrado en TurnoFlash."};
  VEN.unshift(v); LOCAL=v; selSec=v.sector; mapa(); alcance();
  perfil(); misProp(); salones();
  toast("«"+nom+"» ya aparece en el buscador de salones");
  $("#regForm").reset(); regEv={}; regFoto=null; $("#rPrev").style.display="none";
  $$("#rEv .chip").forEach(function(c){c.setAttribute("aria-pressed","false")});
  $("#misProp").scrollIntoView({behavior:"smooth",block:"center"});
});
function misProp(){
  var L=VEN.filter(function(v){return v.mine});
  $("#misProp").innerHTML=L.map(function(v){
    return '<div class="mp"><div class="th">'+(v.img?'<img src="'+esc(v.img)+'" alt="">':'<div class="noimg" style="font-size:1rem">'+ini(v.n)+'</div>')+'</div>'+
     '<div style="min-width:0"><b>'+esc(v.n)+'</b><div class="hint">'+esc(v.sector)+' · hasta '+v.cap+' · desde '+mil(v.desde)+'</div></div>'+
     '<button class="btn btn-o btn-s" style="margin-left:auto" data-ver="'+v.id+'">Ver</button></div>';
  }).join("");
  $$("#misProp [data-ver]").forEach(function(b){b.addEventListener("click",function(){mode("s");abrir(b.getAttribute("data-ver"))})});
}

/* ── local: alertas ── */
$("#fFecha").value=ymd(dOff(4));$("#fFecha").min=ymd(dOff(0));
$("#nMenos").addEventListener("click",function(){n=Math.max(1,n-1);$("#nVal").textContent=n});
$("#nMas").addEventListener("click",function(){n=Math.min(40,n+1);$("#nVal").textContent=n});
chips($("#reqs"),REQS.map(function(r){return [r,r]}),function(k){return !!reqSel[k]},function(k){reqSel[k]=reqSel[k]?0:1});
function mapa(){
  var h='<svg viewBox="0 0 320 196" role="presentation"><rect width="320" height="196" fill="#EDEEE9"/>'+
   '<path d="M20 170C60 140 70 90 100 60S170 10 230 8s70 40 62 90-30 80-62 94-120 10-210-22z" fill="#E3E6DD"/>'+
   '<path d="M30 150C80 130 120 120 160 100s90-10 130 10" fill="none" stroke="#D2D7CB" stroke-width="10" stroke-linecap="round"/>'+
   '<path d="M110 20L130 190M180 14L190 188" fill="none" stroke="#D9DDD2" stroke-width="1.2"/>';
  SEC.forEach(function(s){h+='<g class="pin" role="radio" tabindex="0" aria-checked="'+(s.n===selSec)+'" aria-label="'+esc(s.n)+'" data-s="'+esc(s.n)+'"><circle cx="'+s.x+'" cy="'+s.y+'" r="'+(s.n===selSec?9:7)+'"/><text x="'+s.x+'" y="'+(s.y+22)+'" text-anchor="middle">'+esc(s.n)+'</text></g>'});
  $("#map").innerHTML=h+'</svg>';
  $$("#map .pin").forEach(function(p){
    function pick(){selSec=p.getAttribute("data-s");mapa();alcance()}
    p.addEventListener("click",pick);
    p.addEventListener("keydown",function(e){if(e.key===" "||e.key==="Enter"){e.preventDefault();pick();$("#map .pin[aria-checked='true']").focus()}});
  });
}
function cerca(s){var o=sec(selSec);return Math.hypot(s.x-o.x,s.y-o.y)<=92}
function alcance(){var z=SEC.filter(cerca),t=z.reduce(function(a,s){return a+s.w},0);
  $("#alcance").textContent="Sector elegido: "+selSec+". La alerta llegará a unos "+t+" camareros en "+z.length+" sectores cercanos.";return t}
$("#form").addEventListener("submit",function(e){
  e.preventDefault();
  var tar=parseFloat($("#fTarifa").value), f=$("#fFecha").value;
  if(!f||new Date(f+"T00:00:00")<T0){$("#eT").textContent="Elige una fecha de hoy en adelante.";$("#fFecha").focus();return}
  if(!(tar>=1)){$("#eT").textContent="Ingresa una tarifa de al menos $1 por turno.";$("#fTarifa").focus();return}
  $("#eT").textContent="";
  var rs=REQS.filter(function(r){return reqSel[r]}), ex=$("#fExtra").value.trim(); if(ex)rs.push(ex);
  var id="a"+(ALERTAS.length+1), d=new Date(f+"T00:00:00");
  ALERTAS.unshift({id:id,local:LOCAL.n,tipo:LOCAL.tipo,sector:selSec,fecha:d,hora:$("#fHora").value||"18:00",n:n,tarifa:tar,reqs:rs,mine:true,nuevo:true,applied:false});
  POST[id]=[];cur=id;
  var t=alcance(); toast("Alerta enviada a ~"+t+" camareros de la zona");
  postulantes(); $("#postulantes").scrollIntoView({behavior:"smooth",block:"center"});
  setTimeout(function(){
    POST[id]=(POST[id]||[]).concat([
      {id:"n1"+id,n:"Carlos Yánez",exp:4,r:4.8,sector:selSec,tel:"593991110011",sel:false},
      {id:"n2"+id,n:"Paola Guamán",exp:2,r:4.6,sector:"Cumbayá",tel:"593991110012",sel:false}]);
    toast("2 camareros postularon a tu alerta");
    if(cur===id&&$("#v-l").classList.contains("on"))postulantes();
  },2800);
});
function opcionesAlerta(){
  var mias=ALERTAS.filter(function(a){return a.mine});
  $("#selAl").innerHTML=mias.map(function(a){return '<option value="'+a.id+'"'+(a.id===cur?" selected":"")+'>'+esc(a.local)+" · "+fmtDate(a.fecha)+" · "+a.hora+'</option>'}).join("");
}
$("#selAl").addEventListener("change",function(e){cur=e.target.value;postulantes()});
function postulantes(){
  opcionesAlerta();
  var a=ALERTAS.filter(function(x){return x.id===cur})[0], L=POST[cur]||[];
  var sel=L.filter(function(p){return p.sel}).length;
  $("#pSub").textContent=L.length?L.length+" postulados · "+sel+" de "+a.n+" seleccionados":"Aún sin postulantes. Te avisamos cuando alguien responda.";
  if(!L.length){$("#postulantes").innerHTML='<div class="empty">Nadie ha postulado todavía a esta alerta.</div>';return}
  $("#postulantes").innerHTML=L.map(function(p){
    var msg=encodeURIComponent("Hola "+p.n.split(" ")[0]+", te escribo de "+a.local+" por el turno del "+fmtDate(a.fecha)+" a las "+a.hora+" ("+money(a.tarifa)+" por turno). ¿Sigues disponible?");
    return '<article class="pc'+(p.sel?" sel":"")+'"><div class="pc-h"><div class="av" aria-hidden="true">'+ini(p.n)+'</div><div><h3>'+esc(p.n)+(p.yo?" (tú)":"")+'</h3>'+
     '<div class="facts"><span><svg class="ico"><use href="#i-users"/></svg>'+p.exp+(p.exp===1?" año":" años")+'</span><span><svg class="ico"><use href="#i-pin"/></svg>'+esc(p.sector)+'</span></div>'+
     '<div class="stars" data-r="'+p.r+'" style="margin-top:4px"></div></div></div><p class="sel-note">Seleccionado para este turno</p>'+
     '<div class="pc-b"><a class="btn btn-o btn-s" target="_blank" rel="noopener" href="https://wa.me/'+p.tel+'?text='+msg+'"><svg class="ico"><use href="#i-wa"/></svg>WhatsApp</a>'+
     '<button class="btn btn-s '+(p.sel?"btn-o":"btn-d")+'" data-sel="'+p.id+'" aria-pressed="'+p.sel+'">'+(p.sel?"Quitar":"Seleccionar")+'</button></div></article>';
  }).join("");
  $$("#postulantes .stars").forEach(function(el){stars(el,parseFloat(el.getAttribute("data-r")))});
  $$("#postulantes [data-sel]").forEach(function(b){b.addEventListener("click",function(){
    var p=L.filter(function(x){return x.id===b.getAttribute("data-sel")})[0];
    if(!p.sel&&L.filter(function(x){return x.sel}).length>=a.n){toast("Ya completaste los "+a.n+" camareros de este turno");return}
    p.sel=!p.sel;
    if(L.filter(function(x){return x.sel}).length===a.n)toast("Cupo completo: "+a.n+" de "+a.n);
    postulantes();
  })});
}

/* ── camarero ── */
stars($("#starsC"),4.8);
function disp(){$("#swDisp").setAttribute("aria-checked",ME.disp);$("#dispTxt").textContent=ME.disp?"Los locales de tu zona pueden verte":"Estás oculto, no recibes alertas"}
$("#swDisp").addEventListener("click",function(){ME.disp=!ME.disp;disp();feed();toast(ME.disp?"Ahora estás disponible hoy":"Marcado como no disponible")});
$("#cvBtn").addEventListener("click",function(){$("#cvIn").click()});
$("#cvIn").addEventListener("change",function(e){
  var f=e.target.files[0]; if(!f)return;
  if(f.type!=="application/pdf"){toast("Sube tu hoja de vida en formato PDF");e.target.value="";return}
  if(ME.cvUrl)URL.revokeObjectURL(ME.cvUrl);
  ME.cv=f.name;ME.cvUrl=URL.createObjectURL(f);
  $("#cvTxt").textContent=f.name;$("#cvVer").href=ME.cvUrl;$("#cvVer").hidden=false;$("#cvBtn").textContent="Cambiar";toast("Hoja de vida cargada");
});
$("#fZona").innerHTML='<option value="">Todas las zonas</option>'+SEC.map(function(s){return '<option>'+esc(s.n)+'</option>'}).join("");
$("#fZona").addEventListener("change",function(e){F.zona=e.target.value;feed()});
chips($("#fechas"),[["todas","Todas"],["hoy","Hoy"],["manana","Mañana"],["semana","Esta semana"]],function(k){return F.fecha===k},function(k){F.fecha=k;feed()});
function pasa(a){
  if(F.zona&&a.sector!==F.zona)return false;
  var d=dayDiff(a.fecha);
  if(F.fecha==="hoy")return d===0; if(F.fecha==="manana")return d===1; if(F.fecha==="semana")return d>=0&&d<=6;
  return true;
}
function feed(){
  var L=ALERTAS.filter(pasa).sort(function(a,b){return a.fecha-b.fecha||(a.nuevo?-1:1)});
  $("#feedSub").textContent=ME.disp?L.length+(L.length===1?" alerta":" alertas")+" para ti":"Activa «Disponible hoy» para postular";
  if(!L.length){$("#feed").innerHTML='<div class="empty" style="grid-column:1/-1">No hay alertas con estos filtros. Prueba otra zona o fecha.</div>';return}
  $("#feed").innerHTML=L.map(function(a){
    var d=dayDiff(a.fecha),cuando=d===0?"Hoy":d===1?"Mañana":fmtDate(a.fecha);
    var near=Math.round(Math.hypot(sec(ME.sector).x-sec(a.sector).x,sec(ME.sector).y-sec(a.sector).y)/9);
    return '<article class="ac'+(a.nuevo?" new":"")+'"><div class="ac-h"><div><h3>'+esc(a.local)+'</h3><p class="hint">'+esc(a.tipo)+'</p></div>'+
     '<div class="rate"><b>'+money(a.tarifa)+'</b><span>por turno</span></div></div>'+
     '<div class="facts"><span><svg class="ico"><use href="#i-pin"/></svg>'+esc(a.sector)+' · ~'+near+' km</span><span><svg class="ico"><use href="#i-cal"/></svg>'+cuando+'</span>'+
     '<span><svg class="ico"><use href="#i-clock"/></svg>'+a.hora+'</span><span><svg class="ico"><use href="#i-users"/></svg>'+a.n+' camareros</span></div>'+
     '<div class="tags">'+(a.nuevo?'<span class="tg n">Nueva</span>':"")+a.reqs.map(function(r){return '<span class="tg">'+esc(r)+'</span>'}).join("")+'</div>'+
     '<button class="btn '+(a.applied?"btn-o":"btn-p")+' btn-w" data-ap="'+a.id+'" '+(!ME.disp&&!a.applied?"disabled":"")+'>'+
     (a.applied?'<svg class="ico"><use href="#i-check"/></svg>Postulado · tocar para retirar':'<svg class="ico"><use href="#i-bolt"/></svg>Postular en 1 clic')+'</button></article>';
  }).join("");
  $$("#feed [data-ap]").forEach(function(b){b.addEventListener("click",function(){
    var a=ALERTAS.filter(function(x){return x.id===b.getAttribute("data-ap")})[0];
    a.applied=!a.applied;
    if(a.mine){POST[a.id]=POST[a.id]||[];
      if(a.applied)POST[a.id].push({id:"yo",n:ME.nombre,exp:3,r:4.8,sector:ME.sector,tel:"593990000000",sel:false,yo:true});
      else POST[a.id]=POST[a.id].filter(function(p){return !p.yo})}
    toast(a.applied?"Postulación enviada a "+a.local:"Retiraste tu postulación");
    feed();
  })});
}

disp();mapa();alcance();perfil();misProp();postulantes();salones();feed();home();
})();

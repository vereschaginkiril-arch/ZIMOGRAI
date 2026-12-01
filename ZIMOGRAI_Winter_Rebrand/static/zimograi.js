
(()=>{
"use strict";
const $=id=>document.getElementById(id);
const safeJSON=(s,fallback)=>{try{return JSON.parse(s||"null")??fallback}catch{return fallback}};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const BOT_URL="https://t.me/ua_school_nmt_bot";
function openBot(){window.open(BOT_URL,"_blank","noopener,noreferrer");}
function injectHub(){
 const tiles=$("tiles"); if(!tiles)return;
 const game=document.createElement("button");game.className="tile zg-game-tile";game.innerHTML='<span class="ic" style="background:#dff7ff">🌐</span><h3>Новорічні ігри з друзями</h3><p>Створи кімнату, поділися кодом і грай разом із класом з різних пристроїв.</p><span class="meta"><span class="tag y">Мультиплеєр</span><span class="tag">4 режими</span></span>';
 game.addEventListener("click",openMulti);tiles.appendChild(game);
 const block=document.createElement("section");block.className="zg-projects zg-bot-card";block.innerHTML='<div class="zg-bot-orb">✦</div><div><span class="zg-eyebrow">ЗИМОГРАЙ · ЗВ’ЯЗОК</span><h2>Більше навчальних пригод — у Telegram</h2><p>Переходь до нашого бота, щоб отримувати новини, матеріали та корисні оновлення.</p><a class="zg-project zg-bot-link" href="https://t.me/ua_school_nmt_bot" target="_blank" rel="noopener"><b>🤖 Відкрити Telegram-бота</b><span>@ua_school_nmt_bot</span><span>Перейти ↗</span></a></div>';
 const labbar=tiles.nextElementSibling; if(labbar)labbar.insertAdjacentElement("beforebegin",block);else tiles.after(block);
 const title=document.querySelector(".top .logo .t1");if(title)title.innerHTML='ЗИМО<span>ГРАЙ</span>';
 const subt=$("subt");if(subt)subt.textContent="Велика новорічна пригода";
 const badge=document.querySelector(".top .badge");if(badge)badge.innerHTML='<b>❄</b><i></i><i></i>';
 const bLab=$("bLab");if(bLab){bLab.textContent="🤖 Наш Telegram";bLab.onclick=openBot;}
 const top=document.querySelector(".top");
 if(top&&!$("zgTopActions")){const wrap=document.createElement("div");wrap.id="zgTopActions";wrap.innerHTML='<button class="btn sm zg-topbtn" id="zgOpenMulti">🌐 Грати разом</button>';top.querySelector(".grow")?.after(wrap);$("zgOpenMulti").onclick=openMulti;}
}
function santaExtra(){
 const sec=$("s-santa");if(!sec)return;
 const fit=sec.querySelector(".fitin");if(!fit)return;
 const panel=document.createElement("div");panel.className="zg-santa-extra";panel.innerHTML=`
 <h2>🎁 Таємний Санта — окремий список учасників</h2>
 <p>Впиши імена, перемішай пари й передай кожному пристрій по черзі. Під час перегляду ім’я отримувача приховане — натисни й утримуй, щоб побачити.</p>
 <textarea id="zgSantaNames" rows="4" placeholder="Кожне ім’я з нового рядка"></textarea>
 <div class="zg-santa-actions"><button id="zgSantaGenerate">🎲 Згенерувати пари</button><button class="secondary" id="zgSantaShuffle">🔀 Перемішати ще раз</button><button class="secondary" id="zgSantaSave">💾 Зберегти результати</button><button class="secondary" id="zgSantaPrint">🖨 Друк конвертів</button></div>
 <div class="zg-santa-actions"><select id="zgSantaWho" aria-label="Учасник"><option value="">Обери учасника</option></select><button id="zgSantaReveal">👀 Показати таємно</button><button class="secondary" id="zgSantaHide">🙈 Сховати</button></div>
 <div class="zg-santa-result" id="zgSantaResult">Тут з’явиться особисте повідомлення. Інші учасники не повинні підглядати.</div><small id="zgSantaInfo"></small>`;
 fit.prepend(panel);
 const saved=safeJSON(localStorage.getItem("zimograi_santa_pairs"),null);
 if(saved?.names){$("zgSantaNames").value=saved.names.join("\n");fillSantaSelect(saved.names);}
 function getNames(){return [...new Set($("zgSantaNames").value.split(/\n|,/).map(x=>x.trim()).filter(Boolean))];}
 function fillSantaSelect(names){$("zgSantaWho").innerHTML='<option value="">Обери учасника</option>'+names.map(n=>`<option>${esc(n)}</option>`).join("");}
 function makeDerangement(names){
   if(names.length<2)throw Error("Потрібно щонайменше двоє учасників.");
   for(let tries=0;tries<1000;tries++){let recipients=names.slice();for(let i=recipients.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[recipients[i],recipients[j]]=[recipients[j],recipients[i]];}if(names.every((n,i)=>n!==recipients[i]))return Object.fromEntries(names.map((n,i)=>[n,recipients[i]]));}
   throw Error("Не вдалося перемішати. Спробуй ще раз.");
 }
 function generate(){try{const names=getNames();if(names.length<2)throw Error("Додай щонайменше два різні імені.");const pairs=makeDerangement(names);localStorage.setItem("zimograi_santa_pairs",JSON.stringify({names,pairs,updated:new Date().toISOString()}));fillSantaSelect(names);$("zgSantaResult").textContent="Пари створено й збережено. Передавай пристрій кожному учаснику окремо."; $("zgSantaInfo").textContent=`Учасників: ${names.length}. Самопризначень немає.`;}catch(e){$("zgSantaInfo").textContent=e.message;}}
 $("zgSantaGenerate").onclick=generate;$("zgSantaShuffle").onclick=generate;
 $("zgSantaSave").onclick=()=>{const x=localStorage.getItem("zimograi_santa_pairs");if(x){$("zgSantaInfo").textContent="Результати збережено на цьому пристрої."; }else generate();};
 $("zgSantaReveal").onclick=()=>{const data=safeJSON(localStorage.getItem("zimograi_santa_pairs"),null),who=$("zgSantaWho").value;if(!data?.pairs||!who){$("zgSantaInfo").textContent="Спочатку створи пари й обери учасника.";return;}$("zgSantaResult").innerHTML=`<b>${esc(who)}, ти даруєш подарунок:</b><div class="zg-secret" id="zgSantaSecret">${esc(data.pairs[who])}</div><small>Натисни й утримуй ім’я отримувача, щоб побачити його. Відпусти — воно сховається.</small>`;const secret=$("zgSantaSecret");secret.onpointerdown=()=>secret.classList.add("show");secret.onpointerup=secret.onpointerleave=()=>secret.classList.remove("show");};
 $("zgSantaHide").onclick=()=>$("zgSantaResult").textContent="Ім’я отримувача приховано.";
 $("zgSantaPrint").onclick=()=>{const data=safeJSON(localStorage.getItem("zimograi_santa_pairs"),null);if(!data?.pairs){generate();return;}const w=window.open("","_blank");if(!w)return;w.document.write(`<html lang="uk"><meta charset="utf-8"><title>Таємний Санта — конверти</title><style>body{font:18px Arial;padding:24px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.card{border:2px dashed #777;border-radius:14px;padding:22px;min-height:100px;break-inside:avoid}</style><h1>🎁 Таємний Санта</h1><div class="grid">${Object.entries(data.pairs).map(([a,b])=>`<div class="card"><b>Для ${esc(a)}</b><p>Ти даруєш подарунок: <b>${esc(b)}</b></p></div>`).join("")}</div><script>window.print()<\/script></html>`);w.document.close();};
}
function effects(){
 const saved=safeJSON(localStorage.getItem("zimograi_effects"),{});
 const root=document.documentElement;
 const opts={snow:true,gifts:true,aurora:true,lights:true,stars:true,motion:true,...saved};
 const apply=()=>{for(const [k,v] of Object.entries(opts)){root.classList.toggle("zg-no-"+(k==="motion"?"motion":k),!v);}};
 const snow=document.createElement("div");snow.id="zgSnow";const gifts=document.createElement("div");gifts.id="zgGifts";
 for(let i=0;i<48;i++){const f=document.createElement("i");f.className="zg-flake";f.textContent=["❄","✦","·"][i%3];f.style.left=Math.random()*100+"%";f.style.fontSize=(8+Math.random()*14)+"px";f.style.animationDuration=(7+Math.random()*13)+"s";f.style.animationDelay=(-Math.random()*18)+"s";f.style.setProperty("--drift",(Math.random()*100-50)+"px");snow.append(f);}
 for(let i=0;i<8;i++){const g=document.createElement("i");g.className="zg-gift";g.textContent=["🎁","⭐","🔔"][i%3];g.style.left=(i*13+Math.random()*8)+"%";g.style.fontSize=(20+Math.random()*15)+"px";g.style.animationDuration=(15+Math.random()*12)+"s";g.style.animationDelay=(-Math.random()*20)+"s";g.style.setProperty("--drift",(Math.random()*100-50)+"px");gifts.append(g);}
 document.body.append(snow,gifts);
 const aur=document.createElement("div");aur.id="zgAurora";document.body.append(aur);
 const gar=document.createElement("div");gar.id="zgGarland";for(let i=0;i<28;i++){const b=document.createElement("i");b.className="zg-bulb";gar.append(b);}document.body.append(gar);
 const stars=document.createElement("div");stars.id="zgStars";stars.innerHTML=Array.from({length:9},(_,i)=>`<i style="--i:${i}">✦</i>`).join("");document.body.append(stars);
 const btn=document.createElement("button");btn.className="zg-settings";btn.textContent="✨ Ефекти";
 const panel=document.createElement("div");panel.className="zg-settings-panel";panel.innerHTML="<b>Налаштування атмосфери</b>"+Object.entries({snow:"Снігопад",gifts:"Падаючі подарунки",aurora:"Північне сяйво",lights:"Гірлянди",stars:"Зорепад",motion:"Усі анімації"}).map(([k,v])=>`<label><input type="checkbox" data-effect="${k}" ${opts[k]?"checked":""}> ${v}</label>`).join("");
 document.body.append(btn,panel);btn.onclick=()=>panel.classList.toggle("open");panel.querySelectorAll("input").forEach(x=>x.onchange=()=>{opts[x.dataset.effect]=x.checked;localStorage.setItem("zimograi_effects",JSON.stringify(opts));apply();});apply();
}
const quizData=[
 ["Яка рослина традиційно прикрашає оселю на Різдво?","Ялинка",["Ялинка","Кактус","Папороть","Пшениця"]],
 ["У якій країні за легендою живе Санта-Клаус?","Фінляндія",["Іспанія","Фінляндія","Єгипет","Бразилія"]],
 ["Що утворюється з водяної пари на морозі?","Іній",["Пісок","Іній","Роса","Дим"]],
 ["Скільки променів має звичайна сніжинка?","Шість",["Чотири","П'ять","Шість","Вісім"]],
 ["Який місяць завершує рік?","Грудень",["Жовтень","Листопад","Грудень","Січень"]],
 ["Що кладуть під ялинку?","Подарунки",["Парасолі","Подарунки","Підручники","Камінці"]],
 ["Як називається північне сяйво?","Аврора",["Аврора","Мусон","Тайфун","Міраж"]],
 ["Яка тварина тягне сани Санти?","Олень",["Вовк","Лисиця","Олень","Заєць"]]
];
const melodies=[
 {name:"Jingle Bells",notes:[659,659,659,659,659,659,659,784,523,587,659]},
 {name:"We Wish You a Merry Christmas",notes:[523,698,698,784,698,659,587,587,587,784,784,880]},
 {name:"Deck the Halls",notes:[784,698,659,587,523,587,659,523,587,659,698,587]},
 {name:"Тиха ніч",notes:[392,440,392,330,392,440,392,330,587,587,494,523]}
];
const state={code:null,playerId:null,host:false,ws:null,room:null,game:null,selected:null,played:false,localName:"",reactionStart:0};
let apiBase=location.origin;
function ensureModal(){
 if($("zgMulti"))return;
 const modal=document.createElement("div");modal.className="zg-multi";modal.id="zgMulti";
 modal.innerHTML=`<div class="zg-multi-card"><div class="zg-multi-head"><div><h2>🌐 Новорічний мультиплеєр</h2><p>Створи кімнату або приєднайся за кодом із будь-якого пристрою.</p></div><button class="zg-close" id="zgClose">×</button></div>
 <div id="zgLobby"><div class="zg-multi-grid"><div class="zg-multi-panel"><h3>🎄 Створити кімнату</h3><input id="zgHostName" maxlength="24" placeholder="Твоє ім’я" value="Організатор"><div class="zg-multi-row"><button id="zgCreate">Створити кімнату</button></div></div>
 <div class="zg-multi-panel"><h3>🎟 Приєднатися</h3><input id="zgJoinName" maxlength="24" placeholder="Твоє ім’я"><input id="zgJoinCode" maxlength="6" placeholder="Код кімнати" style="margin-top:8px;text-transform:uppercase"><div class="zg-multi-row"><button id="zgJoin">Увійти за кодом</button></div></div></div><div class="zg-mini-note">Кожен учасник відкриває цей самий сайт на своєму телефоні або комп’ютері.</div></div>
 <div id="zgRoom" hidden><div class="zg-status" id="zgRoomStatus">Підключення…</div><div class="zg-code" id="zgRoomCode"></div><div class="zg-playerlist" id="zgPlayers"></div>
 <div class="zg-multi-grid"><div class="zg-multi-panel"><h3>🎮 Обери гру</h3><select id="zgGameType"><option value="quiz">🎄 Новорічна вікторина</option><option value="music">🎵 Вгадай мелодію</option><option value="reaction">⚡ Реакція</option><option value="snowball">❄️ Снігова битва</option></select><div class="zg-multi-row"><button id="zgStart">Почати гру</button><button class="secondary" id="zgLeave">Вийти з кімнати</button></div></div><div class="zg-multi-panel"><h3>🏆 Спільна таблиця</h3><div id="zgBoard"></div></div></div>
 <div class="zg-multi-panel" style="margin-top:12px"><div id="zgGameArea"><p>Очікуємо на організатора. Поділися кодом кімнати з друзями.</p></div><div class="zg-multi-row" id="zgGameControls"></div></div></div></div>`;
 document.body.append(modal);
 $("zgClose").onclick=closeMulti;$("zgCreate").onclick=createRoom;$("zgJoin").onclick=joinRoom;$("zgStart").onclick=startGame;$("zgLeave").onclick=leaveRoom;
 modal.addEventListener("click",e=>{if(e.target===modal)closeMulti();});
}
function openMulti(){ensureModal();$("zgMulti").classList.add("open");}
function closeMulti(){$("zgMulti")?.classList.remove("open");}
function setStatus(t){if($("zgRoomStatus"))$("zgRoomStatus").textContent=t;}
function randomId(){return crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2)+Date.now().toString(36);}
async function createRoom(){
 const name=$("zgHostName").value.trim()||"Організатор";
 try{const r=await fetch("/api/rooms",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name})});if(!r.ok)throw Error((await r.json()).detail||"Не вдалося створити кімнату");const data=await r.json();state.code=data.code;state.playerId=data.player_id;state.host=true;state.localName=name;enterRoom();}catch(e){alert(e.message);}
}
async function joinRoom(){
 const name=$("zgJoinName").value.trim(),code=$("zgJoinCode").value.trim().toUpperCase();
 if(!name||!code){alert("Введи ім’я та код кімнати.");return;}
 try{const r=await fetch(`/api/rooms/${encodeURIComponent(code)}/join`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name})});if(!r.ok)throw Error((await r.json()).detail||"Кімнату не знайдено");const data=await r.json();state.code=code;state.playerId=data.player_id;state.host=false;state.localName=name;enterRoom();}catch(e){alert(e.message);}
}
function enterRoom(){
 $("zgLobby").hidden=true;$("zgRoom").hidden=false;$("zgRoomCode").textContent=state.code;
 const proto=location.protocol==="https:"?"wss:":"ws:";
 const ws=new WebSocket(`${proto}//${location.host}/ws/${state.code}/${state.playerId}`);
 state.ws=ws;setStatus("Підключення до сервера…");
 ws.onopen=()=>{setStatus("Підключено до спільної кімнати ✓");ws.send(JSON.stringify({type:"hello",name:state.localName,host:state.host}));};
 ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return;}handleMessage(m);};
 ws.onclose=()=>setStatus("З’єднання перервано. Спробуй оновити сторінку або приєднатися знову.");
 ws.onerror=()=>setStatus("Не вдалося з’єднатися із сервером.");
 $("zgStart").disabled=!state.host;
}
function send(type,extra={}){if(state.ws?.readyState===WebSocket.OPEN)state.ws.send(JSON.stringify({type,...extra}));}
function handleMessage(m){
 if(m.type==="snapshot"){state.room=m.room;renderRoom();return;}
 if(m.type==="room"){state.room=m.room;renderRoom();return;}
 if(m.type==="round"){state.game=m;state.selected=null;state.played=false;renderGame();if(m.game_type==="music")playMelody(m.melody);return;}
 if(m.type==="reaction_wait"){state.game=m;renderGame();return;}
 if(m.type==="reaction_go"){state.game=m;state.reactionStart=performance.now();renderGame();return;}
 if(m.type==="snowball_start"){state.game=m;renderGame();return;}
 if(m.type==="score"){state.room=m.room;renderRoom();if(m.message)setStatus(m.message);return;}
 if(m.type==="game_over"){state.game=m;renderGame();state.room=m.room;renderRoom();return;}
 if(m.type==="error"){setStatus(m.message);return;}
 if(m.type==="event"){const el=$("zgEvents");if(el)el.textContent=m.message;}
}
function renderRoom(){
 if(!state.room)return;
 const players=state.room.players||[];
 $("zgPlayers").innerHTML=players.map(p=>`<span class="zg-player">${esc(p.name)}${p.id===state.playerId?" · ти":""}${p.host?" 👑":""}</span>`).join("");
 const scores=state.room.scores||{};
 const ranked=players.slice().sort((a,b)=>(scores[b.id]||0)-(scores[a.id]||0));
 $("zgBoard").innerHTML=`<table class="zg-board"><thead><tr><th>Гравець</th><th>Очки</th></tr></thead><tbody>${ranked.map(p=>`<tr><td>${esc(p.name)}</td><td>${scores[p.id]||0}</td></tr>`).join("")}</tbody></table>`;
 $("zgStart").disabled=!state.host||players.length<1;
}
function startGame(){send("start",{game_type:$("zgGameType").value});}
function renderGame(){
 const g=state.game;if(!g)return;const area=$("zgGameArea"),ctrl=$("zgGameControls");ctrl.innerHTML="";
 if(g.type==="game_over"){area.innerHTML=`<h3>🏆 Гру завершено!</h3><p>${esc(g.message||"Чудова гра!")}</p>`;if(state.host){const b=document.createElement("button");b.textContent="Наступна гра";b.onclick=()=>{state.game=null;area.innerHTML="<p>Обери гру вище й натисни «Почати гру».</p>";};ctrl.append(b);}return;}
 if(g.game_type==="quiz"||g.game_type==="music"){
  area.innerHTML=`<div class="zg-mini-note">Раунд ${g.index+1} / ${g.total}</div><div class="zg-question">${esc(g.prompt)}</div><div class="zg-answers">${g.options.map((x,i)=>`<button class="zg-answer ${state.selected===i?"selected":""}" data-answer="${i}" ${state.played?"disabled":""}>${esc(x)}</button>`).join("")}</div><p class="zg-mini-note">${g.game_type==="music"?"Прослухай мелодію та обери назву. Можна прослухати ще раз.":"Обери одну відповідь. За правильну — 100 очок."}</p>`;
  area.querySelectorAll("[data-answer]").forEach(b=>b.onclick=()=>{if(state.played)return;state.selected=+b.dataset.answer;state.played=true;send("answer",{answer:state.selected});renderGame();});
  if(g.game_type==="music"){const replay=document.createElement("button");replay.className="secondary";replay.textContent="🔊 Прослухати ще раз";replay.onclick=()=>playMelody(g.melody);ctrl.append(replay);}
  if(state.host){const next=document.createElement("button");next.textContent=g.index+1>=g.total?"Завершити гру":"Наступний раунд →";next.onclick=()=>send("next");ctrl.append(next);}
 }else if(g.game_type==="reaction"){
  if(g.type==="reaction_wait"){area.innerHTML='<div class="zg-reaction-pad">Не натискай! Чекай на зелений сигнал… 🟡</div>';}
  else if(g.type==="reaction_go"){area.innerHTML='<button class="zg-reaction-pad go" id="zgReact">🟢 ТИСНИ ЗАРАЗ!</button>';$("zgReact").onclick=()=>{if(state.played)return;state.played=true;send("react",{elapsed:Math.round(performance.now()-state.reactionStart)});$("zgReact").disabled=true;$("zgReact").textContent="Результат зараховано ✓";};}
  else{area.innerHTML=`<div class="zg-reaction-pad">${esc(g.prompt||"Готові до реакції?")}</div>`;}
 }else if(g.game_type==="snowball"){
  area.innerHTML=`<h3>❄️ Снігова битва!</h3><p>Натискай на сніжки, щоб набирати очки. Це весела гра без вибування та безпечних віртуальних сніжок.</p><div class="zg-snowfield">${Array.from({length:6},(_,i)=>`<button data-throw="${i}">❄️</button>`).join("")}</div><div class="zg-mini-note">Кидків: ${g.throws?.[state.playerId]||0} · Час: ${g.seconds_left??20} с</div>`;
  area.querySelectorAll("[data-throw]").forEach(b=>b.onclick=()=>send("throw"));
 }
}
function playMelody(notes){
 if(!notes||!notes.length)return;
 const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
 const ctx=playMelody.ctx||(playMelody.ctx=new Audio());
 ctx.resume?.();let t=ctx.currentTime+.05;
 notes.forEach((n,i)=>{const o=ctx.createOscillator(),gain=ctx.createGain();o.type="sine";o.frequency.value=n;o.connect(gain);gain.connect(ctx.destination);gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.12,t+.03);gain.gain.exponentialRampToValueAtTime(.0001,t+.22);o.start(t);o.stop(t+.24);t+=.27;});
}
function leaveRoom(){state.ws?.close();state.ws=null;state.room=null;state.game=null;state.code=null;state.playerId=null;state.host=false;$("zgRoom").hidden=true;$("zgLobby").hidden=false;}

function buttonSparkles(){document.addEventListener("click",e=>{const b=e.target.closest("button,a.zg-project");if(!b)return;const r=b.getBoundingClientRect();const x=e.clientX||r.left+r.width/2,y=e.clientY||r.top+r.height/2;for(let i=0;i<4;i++){const s=document.createElement("span");s.className="zg-tap-spark";s.textContent=["✦","❄","✨","✧"][i];s.style.left=(x+(Math.random()-.5)*32)+"px";s.style.top=(y+(Math.random()-.5)*22)+"px";document.body.append(s);setTimeout(()=>s.remove(),750);}} ,{passive:true});}

function init(){
 injectHub();santaExtra();effects();buttonSparkles();ensureModal();
 // Пасхалка: натисни на логотип 7 разів
 const logo=$("home");if(logo){let taps=0;logo.addEventListener("click",()=>{if(++taps===7){taps=0;alert("✨ Таємний код ЗИМОГРАЮ: нехай у класі завжди буде місце для дива! 🎄");}});}
 // Переписати рекламний підпис оригінального шаблону, не чіпаючи механіки
 document.querySelectorAll(".lbtx small").forEach(x=>x.textContent="Святкова майстерня");
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();

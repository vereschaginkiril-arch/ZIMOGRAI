
(()=>{
"use strict";
const $=id=>document.getElementById(id);
const safeJSON=(s,fallback)=>{try{return JSON.parse(s||"null")??fallback}catch{return fallback}};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const BOT_URL="https://t.me/ua_school_nmt_bot";
function openBot(){window.open(BOT_URL,"_blank","noopener,noreferrer");}
function injectHub(){
 const tiles=$("tiles"); if(!tiles)return;
 const challenge=document.createElement("button");challenge.className="tile zg-challenge-tile";challenge.innerHTML='<span class="ic" style="background:#e5f8ee">❄️</span><h3>Зимовий челендж</h3><p>Витягни випадкове веселе завдання для себе або всього класу.</p><span class="meta"><span class="tag y">12 завдань</span><span class="tag">Соло</span></span>';
 const tasks=["Назвіть по черзі 5 речей, які нагадують про зиму.","За 20 секунд придумайте найсмішнішу назву для сніговика.","Покажіть без слів зимову тварину, а клас нехай відгадає.","Складіть коротке побажання класу на новий рік.","Назвіть три зимові слова на літеру «С».","Придумайте нову назву для санчат.","Зобразіть, як пінгвін поспішає на свято.","Назвіть три добрі справи, які можна зробити взимку.","Придумайте риму до слова «сніжинка».","Уявіть, що ви ведучі зимового прогнозу погоди: скажіть його одним реченням.","Назвіть три речі, які варто взяти в зимову подорож.","Придумайте секретне привітання вашої команди."];
 let lastTask=-1;challenge.addEventListener("click",()=>{let i;do{i=Math.floor(Math.random()*tasks.length)}while(i===lastTask);lastTask=i;alert("❄️ ЗИМОВИЙ ЧЕЛЕНДЖ\n\n"+tasks[i]+"\n\nВиконано? Чудова робота! 🎁");});tiles.appendChild(challenge);
 const block=document.createElement("section");block.className="zg-projects zg-bot-card";block.innerHTML='<div class="zg-bot-orb">✦</div><div><span class="zg-eyebrow">ЗИМОГРАЙ · ЗВ’ЯЗОК</span><h2>Більше навчальних пригод — у Telegram</h2><p>Переходь до нашого бота, щоб отримувати новини, матеріали та корисні оновлення.</p><a class="zg-project zg-bot-link" href="https://t.me/ua_school_nmt_bot" target="_blank" rel="noopener"><b>🤖 Відкрити Telegram-бота</b><span>@ua_school_nmt_bot</span><span>Перейти ↗</span></a></div>';
 const labbar=tiles.nextElementSibling; if(labbar)labbar.insertAdjacentElement("beforebegin",block);else tiles.after(block);
 const title=document.querySelector(".top .logo .t1");if(title)title.innerHTML='ЗИМО<span>ГРАЙ</span>';
 const subt=$("subt");if(subt)subt.textContent="Велика новорічна пригода";
 const badge=document.querySelector(".top .badge");if(badge)badge.innerHTML='<b>❄</b><i></i><i></i>';
 const bLab=$("bLab");if(bLab){bLab.textContent="🤖 Наш Telegram";bLab.onclick=openBot;}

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
 const opts={snow:true,aurora:true,lights:true,stars:true,motion:true,...saved};
 const apply=()=>{for(const [k,v] of Object.entries(opts)){root.classList.toggle("zg-no-"+(k==="motion"?"motion":k),!v);}};
 const snow=document.createElement("div");snow.id="zgSnow";
 for(let i=0;i<48;i++){const f=document.createElement("i");f.className="zg-flake";f.textContent=["❄","✦","·"][i%3];f.style.left=Math.random()*100+"%";f.style.fontSize=(8+Math.random()*14)+"px";f.style.animationDuration=(7+Math.random()*13)+"s";f.style.animationDelay=(-Math.random()*18)+"s";f.style.setProperty("--drift",(Math.random()*100-50)+"px");snow.append(f);}
 document.body.append(snow);
 const aur=document.createElement("div");aur.id="zgAurora";document.body.append(aur);
 const gar=document.createElement("div");gar.id="zgGarland";for(let i=0;i<28;i++){const b=document.createElement("i");b.className="zg-bulb";gar.append(b);}document.body.append(gar);
 const stars=document.createElement("div");stars.id="zgStars";stars.innerHTML=Array.from({length:9},(_,i)=>`<i style="--i:${i}">✦</i>`).join("");document.body.append(stars);
 const btn=document.createElement("button");btn.className="zg-settings";btn.textContent="✨ Ефекти";
 const panel=document.createElement("div");panel.className="zg-settings-panel";panel.innerHTML="<b>Налаштування атмосфери</b>"+Object.entries({snow:"Снігопад",aurora:"Північне сяйво",lights:"Гірлянди",stars:"Зорепад",motion:"Усі анімації"}).map(([k,v])=>`<label><input type="checkbox" data-effect="${k}" ${opts[k]?"checked":""}> ${v}</label>`).join("");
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
function buttonSparkles(){document.addEventListener("click",e=>{const b=e.target.closest("button,a.zg-project");if(!b)return;const r=b.getBoundingClientRect();const x=e.clientX||r.left+r.width/2,y=e.clientY||r.top+r.height/2;for(let i=0;i<4;i++){const s=document.createElement("span");s.className="zg-tap-spark";s.textContent=["✦","❄","✨","✧"][i];s.style.left=(x+(Math.random()-.5)*32)+"px";s.style.top=(y+(Math.random()-.5)*22)+"px";document.body.append(s);setTimeout(()=>s.remove(),750);}} ,{passive:true});}

function init(){
 injectHub();santaExtra();effects();buttonSparkles();
 // Видаляємо стару промосму стороннього шаблону — у ЗИМОГРАЮ власний футер.
 document.querySelectorAll(".labbar").forEach(x=>x.remove());
 // Пасхалка: натисни на логотип 7 разів
 const logo=$("home");if(logo){let taps=0;logo.addEventListener("click",()=>{if(++taps===7){taps=0;alert("✨ Таємний код ЗИМОГРАЮ: нехай у класі завжди буде місце для дива! 🎄");}});}
 // Переписати рекламний підпис оригінального шаблону, не чіпаючи механіки
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();

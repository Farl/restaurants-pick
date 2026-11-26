{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>n.toLocaleString("zh-TW");
const STORE_KEY="xmas-pick";
const store={get(){try{return localStorage.getItem(STORE_KEY)}catch(e){return null}},set(v){try{v?localStorage.setItem(STORE_KEY,v):localStorage.removeItem(STORE_KEY)}catch(e){}}};
const priceTxt=r=>!r.pr[0]?"價位未查到":r.pr[1]?`$${fmt(r.pr[0])}–${fmt(r.pr[1])}`:`$${fmt(r.pr[0])} 以上`;
const q=(r,cfg)=>encodeURIComponent(`${r.name} ${cfg.venueQuery}`);
const links=(r,cfg)=>[
 ["Google 地圖相片",`https://www.google.com/maps/search/?api=1&query=${q(r,cfg)}`],
 ["YouTube 開箱",`https://www.youtube.com/results?search_query=${encodeURIComponent(r.name+" 大巨蛋")}`],
 ["IG",`https://www.instagram.com/explore/search/keyword/?q=${encodeURIComponent(r.name+" 大巨蛋")}`]];
const dishSvg=c=>`<svg class="dish" viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="40" rx="27" ry="12" fill="#000" opacity=".12"/><ellipse cx="32" cy="34" rx="28" ry="15" fill="#fff" stroke="#d9d2c2" stroke-width="2"/><ellipse cx="32" cy="33" rx="18" ry="9" fill="${c}"/><ellipse cx="27" cy="30" rx="6" ry="2.4" fill="#fff" opacity=".45"/></svg>`;
const imgSrc=(u,cfg)=>new URL(u).hostname===cfg.imgix.host?u+cfg.imgix.params:u;
const photoHtml=(r,cfg)=>r.photos?`<div class="gallery">${r.photos.urls.map((u,i)=>`<a class="media" href="${esc(r.photos.page)}" target="_blank" rel="noopener"><img loading="lazy" src="${esc(imgSrc(u,cfg))}" alt="${esc(r.name)} 照片 ${i+1}"></a>`).join("")}</div><div class="vlab">${r.photos.urls.length>1?`${r.photos.urls.length} 張，左右滑動・`:""}照片：${esc(r.photos.credit)}</div>`:`<a class="media none" href="https://www.google.com/maps/search/?api=1&query=${q(r,cfg)}" target="_blank" rel="noopener"><span>未找到店家提供的照片・點此看 Google 地圖相片</span></a>`;
const mapHtml=(r,cfg)=>`<details class="map"><summary>展開 Google 地圖（點進去看實景相片）</summary><iframe loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="${esc(r.name)} 地圖" data-src="https://maps.google.com/maps?q=${q(r,cfg)}&output=embed"></iframe></details>`;

async function main(){
 const [cfg,R]=await Promise.all(["data/config.json","data/restaurants.json"].map(u=>fetch(u).then(x=>x.json())));
 const MAXP=cfg.priceMax;
 let filt="all",pick=store.get();
 $("#intro").textContent=`遠東 Garden City（大巨蛋商場）B 區商場棟與 1 樓外圍 D 區，${cfg.types.join("、")}共 ${R.length} 間適合長輩與 12 歲孩子的餐廳。每間附實景影片與地圖；點「選這間」，最下方會產生可直接傳給家人的訊息。`;
 $("#facts").innerHTML=Object.values(cfg.event).map(t=>`<li>${esc(t)}</li>`).join("");
 const F=[["all","全部"],...Object.entries(cfg.zones).map(([k,v])=>["zone:"+k,v]),...cfg.types.map(t=>[t,t==="中式"?"中式・台菜":t]),["room","有包廂"],["cheap",`每人 ${fmt(cfg.cheapLimit)} 以內`]];
 $("#ctrl").innerHTML='<span>篩選</span>'+F.map(([k,l])=>`<button class="f" data-k="${esc(k)}" aria-pressed="${k==="all"}">${esc(l)}</button>`).join("");
 $("#excluded").innerHTML=cfg.excluded.map(x=>`<li><b>${esc(x.name)}</b>${esc(x.why)}</li>`).join("");
 $("#foot").textContent=`資料整理於 ${cfg.updated}：${cfg.sources}。`;
 const match=r=>filt==="all"||filt==="zone:"+r.zone||(filt==="room"&&r.room)||r.type===filt||(filt==="cheap"&&r.pr[1]&&r.pr[1]<=cfg.cheapLimit);
 function render(){
  $("#list").innerHTML=R.filter(match).sort((x,y)=>y.rec-x.rec).map(r=>{
   const a=r.pr[0]/MAXP*100,b=r.pr[0]?(r.pr[1]||MAXP)/MAXP*100:a;
   return `<article class="card${pick===r.id?" picked":""}">
    <div class="top">${dishSvg(r.color)}<div><h3>${esc(r.name)}${r.rec?'<span class="tag">推薦</span>':""}</h3><div class="sub">${esc(cfg.zones[r.zone])} ${esc(r.floor)}・${esc(r.type)}・${esc(r.cui)}</div></div></div>
    ${photoHtml(r,cfg)}
    <div class="price"><b>${priceTxt(r)}</b><span class="meter"><i style="left:${a}%;width:${b-a}%"></i></span></div>
    ${r.src?`<div class="note">價位依據：${esc(r.src)}</div>`:""}
    <dl><dt>座位</dt><dd>${esc(r.roomTxt)}</dd><dt>訂位</dt><dd>${esc(r.book)}・<span class="tel">${esc(r.tel)}</span></dd><dt>亮點</dt><dd>${esc(r.dish)}</dd></dl>
    <div class="fit"><div><b>長輩</b>${esc(r.elder)}</div><div><b>12 歲</b>${esc(r.kid)}</div></div>
    <div class="warn">注意：${esc(r.warn)}</div>
    ${mapHtml(r,cfg)}
    <div class="acts"><button class="pick" data-id="${esc(r.id)}" aria-pressed="${pick===r.id}">${pick===r.id?"已選這間":"選這間"}</button>
    ${links(r,cfg).map(([l,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a>`).join("")}</div>
   </article>`}).join("")||"<p>沒有符合條件的餐廳。</p>";
  const r=R.find(x=>x.id===pick);
  $("#msg").textContent=r?`12/25（五）聖誕晚餐訂這間好嗎？\n📍 ${r.name}（遠東 Garden City ${cfg.zones[r.zone]} ${r.floor}）\n🍽 ${r.cui}\n💰 ${r.pr[0]?"每人約 "+priceTxt(r)+"＋10% 服務費":"價位待電話確認"}\n🪑 ${r.roomTxt}\n👴 長輩：${r.elder}\n🧒 小孩：${r.kid}\n大家 OK 我就打電話訂 ${r.tel}`:"先在上方選一間餐廳。";
  const ask={dynasty:"想預訂琥珀脆皮烤鴨（全隻／半隻）",mingren:"想預訂片皮鴨或叉燒"}[r?.id]||"聖誕節當天有沒有特別菜單或用餐限時？";
  $("#script").textContent=r?`您好，想訂 12/25（週五）晚餐 18:00，8 位（含 1 位 12 歲孩子、長輩）。\n・有沒有 8 人包廂或圓桌？包廂低消多少？\n・需不需要訂金？取消規定？\n・${ask}\n・長輩行動需不需要靠近電梯的位置？\n→ ${r.name} ${r.tel}`:"選定餐廳後會顯示。";
  drawSeats(r);
 }
 function drawSeats(r){
  const c=r?r.color:"#c8332a",cx=280,cy=244;let s="",b="";
  for(let i=0;i<8;i++){
   const t=-Math.PI/2+i*Math.PI/4,x=cx+190*Math.cos(t),y=cy+176*Math.sin(t),bx=cx+118*Math.cos(t),by=cy+112*Math.sin(t);
   const lab=i===0?"長輩":i===4?"12歲":"";
   s+=`<g><ellipse cx="${x}" cy="${y+6}" rx="30" ry="22" fill="#000" opacity=".2"/><ellipse class="seat" cx="${x}" cy="${y}" rx="30" ry="22" fill="${lab?c:"#e8decb"}" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>${lab?`<text x="${x}" y="${y+6}" text-anchor="middle" font-size="16" font-weight="700" fill="#fff" font-family="Noto Sans TC,sans-serif">${lab}</text>`:""}</g>`;
   b+=`<circle cx="${bx}" cy="${by}" r="15" fill="#fff" stroke="#cfc4aa" stroke-width="2"/><circle cx="${bx}" cy="${by}" r="7" fill="${c}" opacity=".7"/>`;
  }
  $("#seats").innerHTML=s;$("#bowls").innerHTML=b;
 }
 $("#ctrl").addEventListener("click",e=>{const k=e.target.closest(".f");if(!k)return;filt=k.dataset.k;document.querySelectorAll(".f").forEach(x=>x.setAttribute("aria-pressed",x===k));render();});
 $("#list").addEventListener("click",e=>{
  const p=e.target.closest(".pick");if(!p)return;
  pick=pick===p.dataset.id?null:p.dataset.id;store.set(pick);render();
  if(pick)$("#msg").scrollIntoView({behavior:"smooth",block:"center"});
 });
 $("#list").addEventListener("toggle",e=>{const f=e.target.querySelector?.("iframe[data-src]");if(e.target.open&&f){f.src=f.dataset.src;f.removeAttribute("data-src");}},true);
 $("#copy").addEventListener("click",async()=>{const btn=$("#copy");try{await navigator.clipboard.writeText($("#msg").textContent);btn.textContent="已複製";}catch(e){btn.textContent="請手動選取複製";}setTimeout(()=>btn.textContent="複製訊息",1800);});
 render();
}
main().catch(e=>{$("#list").textContent="資料載入失敗："+e.message;});
}

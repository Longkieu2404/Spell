import {Sync} from './firebase-sync.js';
const D=window.DATA, $=s=>document.querySelector(s), app=$('#app');
const COL=['#ff8a00','#2ec4b6','#3a86ff','#ff5d8f','#8338ec','#e63946','#06a77d'];
const TN=['ngang','sắc','huyền','hỏi','ngã','nặng'];
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>[...a].sort(()=>Math.random()-.5);
const mascot=on=>D.mascots[on]?`<img src="img/${D.mascots[on][0]}.webp" alt="${D.mascots[on][1]}">`:'';
// ---- lưu trữ ----
let S=JSON.parse(localStorage.getItem('vanState')||'{"stars":0,"learned":{}}');
const save=()=>{S.updated=Date.now();localStorage.setItem('vanState',JSON.stringify(S));Sync.push(S);stars()};
const stars=()=>{$('#stars').textContent='⭐ '+S.stars};
const addStar=(n=1)=>{S.stars+=n;save()};
const learn=s=>{S.learned[s]=(S.learned[s]||0)+1;save()};
// ---- giọng đọc ----
let voice=null;
const pick=()=>{voice=speechSynthesis.getVoices().find(v=>/^vi/i.test(v.lang))||null};
if('speechSynthesis' in window){pick();speechSynthesis.onvoiceschanged=pick}
function say(t,rate=.7){
  if(!('speechSynthesis' in window)) return toast('Máy chưa hỗ trợ đọc tiếng');
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);
  u.lang='vi-VN';if(voice)u.voice=voice;u.rate=rate;u.pitch=1.15;speechSynthesis.speak(u);
  if(!voice) toast('Nếu không nghe tiếng, hãy cài giọng Tiếng Việt cho thiết bị');
}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('show'),2600)}
function confetti(){const e=['⭐','🎉','🌟','🎈','✨','🍭'];for(let i=0;i<14;i++){const s=document.createElement('span');s.className='fly';s.textContent=rnd(e);s.style.left=Math.random()*95+'vw';s.style.top=60+Math.random()*30+'vh';s.style.animationDelay=Math.random()*.4+'s';document.body.appendChild(s);setTimeout(()=>s.remove(),2200)}}
const all=()=>D.cons.flatMap(c=>c.rows.flatMap(r=>r.t.map((s,i)=>r.has[i]?{s,on:c.on,v:r.v,b:r.b,i}:null).filter(Boolean)));
function setTitle(t){$('#title').textContent=t}
// ---- màn hình ----
function home(){
  setTitle('Bé Tập Đánh Vần');
  app.innerHTML=`<div class="hero bounce"><img class="scene" src="img/scene0.webp" alt="">
  <p style="font-size:22px;margin:4px">Chào bé! Mình cùng học vần nhé 🎶</p></div>
  <div class="menu">
   <button class="big c1" data-a="learn"><img src="img/b.webp" alt=""><span>Học vần</span></button>
   <button class="big c2" data-a="build"><img src="img/house.webp" alt=""><span>Ghép vần</span></button>
   <button class="big c3" data-a="listen"><img src="img/t.webp" alt=""><span>Nghe &amp; chọn</span></button>
   <button class="big c4" data-a="rhyme"><img src="img/gau.webp" alt=""><span>Các vần</span></button>
  </div>
  <div class="parent">${Sync.enabled?`<button class="link" data-a="login">${Sync.user?'☁️ Đã đồng bộ: '+(Sync.user.displayName||'Phụ huynh'):'☁️ Đăng nhập để đồng bộ'}</button>`:''}
   ${Sync.user?'<button class="link" data-a="logout">Đăng xuất</button>':''}
   <button class="link" data-a="reset">Xóa tiến độ</button></div>
  <p class="center mini">Số tiếng đã luyện: ${Object.keys(S.learned).length}</p>`;
}
function learn_(){
  setTitle('Chọn chữ cái');
  app.innerHTML=`<div class="grid">${D.cons.map((c,i)=>`<button class="tile" style="--c:${COL[i%7]}" data-a="lesson" data-on="${c.on}"><b>${c.on}</b>${mascot(c.on)}<small>${D.mascots[c.on]?.[1]||''}</small></button>`).join('')}</div>`;
}
function lesson(on){
  const i=D.cons.findIndex(c=>c.on===on),c=D.cons[i],col=COL[i%7];
  setTitle('Chữ '+on);
  app.innerHTML=`<div class="card" style="--c:${col}"><div class="lesson-head bounce"><span class="on">${on}</span>${mascot(on)}</div>
  <p class="center mini">Bấm vào chữ để nghe đọc • ${D.mascots[on]?D.mascots[on][1]:''}</p>
  <div class="stage" id="stage">${on} + ? = ?</div></div>
  <div class="card rows" style="--c:${col}">${c.rows.map(r=>`<div class="row"><span class="vw">${r.v}</span>
   ${r.t.map((s,k)=>r.has[k]?`<button class="syl ${k?'sm':'base'} t${k}" data-a="syl" data-on="${on}" data-v="${r.v}" data-s="${s}" data-k="${k}">${s}</button>`:'').join('')}</div>`).join('')}</div>
  <div class="card center"><b>Các dấu thanh:</b> ${TN.map((t,k)=>`<span class="syl sm t${k}" style="display:inline-block;margin:3px">${t}</span>`).join('')}</div>`;
}
function showSyl(el){
  const {on,v,s,k}=el.dataset;
  $('#stage').innerHTML=`<span>${on}</span>+<span>${v}</span>=<span class="pop" style="color:${['#ff8a00','#e63946','#3a86ff','#8338ec','#2ec4b6','#444'][k]}">${s}</span>`;
  say(+k?s:`${on} ${v} ${s}`,.6);setTimeout(()=>say(s,.75),+k?0:1900);learn(s);
}
// ---- Ghép vần ----
let G=null;
function build(n=0,ok=0){
  setTitle('Ghép vần');
  const c=rnd(D.cons),r=rnd(c.rows),t={on:c.on,v:r.v,s:r.b};
  const on=shuf([...new Set([c.on,...shuf(D.cons.map(x=>x.on)).slice(0,4)])]).slice(0,4);
  if(!on.includes(c.on)) on[0]=c.on;
  const vs=shuf([...new Set([r.v,...shuf(['a','o','ô','ơ','e','ê','i','u','ư','y']).slice(0,4)])]).slice(0,4);
  if(!vs.includes(r.v)) vs[0]=r.v;
  G={t,n,ok,pickO:null,pickV:null,on:shuf(on),vs:shuf(vs)};
  drawBuild();setTimeout(()=>say(t.s),300);
}
function drawBuild(){
  const g=G;
  app.innerHTML=`<div class="card center">${prog(g.n)}<p style="font-size:22px;margin:0">Bé nghe và ghép thành tiếng nhé!</p>
  <button class="speak" data-a="again">🔊 Nghe lại</button>
  <div class="stage"><span class="slot ${g.pickO?'ok':''}" id="so">${g.pickO||'?'}</span>+<span class="slot ${g.pickV?'ok':''}" id="sv">${g.pickV||'?'}</span></div>
  <div class="opts">${g.on.map(o=>`<button class="opt ${g.pickO===o?'on':''}" data-a="po" data-x="${o}">${o}</button>`).join('')}</div>
  <div class="opts">${g.vs.map(o=>`<button class="opt ${g.pickV===o?'on':''}" style="background:var(--p)" data-a="pv" data-x="${o}">${o}</button>`).join('')}</div></div>`;
}
const prog=n=>`<div class="progress">${[0,1,2,3,4].map(i=>`<span class="dot ${i<n?'d':''}"></span>`).join('')}</div>`;
function checkBuild(){
  const g=G;if(!g.pickO||!g.pickV) return;
  if(g.pickO===g.t.on&&g.pickV===g.t.v){
    $('#so').classList.add('ok');say(`${g.t.on} ${g.t.v} ${g.t.s}`,.65);confetti();addStar();learn(g.t.s);
    app.querySelector('.stage').innerHTML=`<span class="pop" style="color:var(--g)">${g.t.s}</span>`;
    setTimeout(()=>g.n+1>=5?finish(g.ok+1):build(g.n+1,g.ok+1),1700);
  }else{
    app.querySelector('.stage').classList.add('shake');say('Chưa đúng, bé thử lại nhé');
    setTimeout(()=>{g.pickO=g.pickV=null;drawBuild()},700);
  }
}
function finish(ok){setTitle('Hoan hô!');confetti();
  app.innerHTML=`<div class="card center"><img src="img/scene1.webp" style="width:min(360px,90%);border-radius:24px"><h2>Hoan hô! Bé giỏi quá! 🎉</h2><p style="font-size:22px">Bé nhận được ⭐ ${ok}</p>
  <button class="big c2" style="margin:auto" data-a="build">Chơi tiếp</button></div>`;say('Hoan hô! Bé giỏi quá!',.9)}
// ---- Nghe & chọn ----
let L=null;
function listen(n=0,ok=0){
  setTitle('Nghe & chọn');
  const A=all(),t=rnd(A);
  const same=shuf(A.filter(x=>x.s!==t.s&&(x.on===t.on||x.v===t.v))).slice(0,3);
  const opts=shuf([t,...same]);L={t,n,ok,opts};
  app.innerHTML=`<div class="card center">${prog(n)}<p style="font-size:22px;margin:0">Bé nghe và chọn tiếng đúng nhé!</p>
  <button class="speak" data-a="again2">🔊 Nghe</button>
  <div class="opts" style="margin-top:18px">${opts.map(o=>`<button class="opt" data-a="ans" data-x="${o.s}">${o.s}</button>`).join('')}</div></div>`;
  setTimeout(()=>say(t.s,.8),300);
}
function answer(el){
  const x=el.dataset.x;
  if(x===L.t.s){el.classList.add('good');confetti();addStar();learn(x);say(x,.8);setTimeout(()=>L.n+1>=5?finish(L.ok+1):listen(L.n+1,L.ok+1),1500)}
  else{el.classList.add('bad','shake');say('Thử lại nhé')}
}
// ---- Các vần ----
function rhyme(r){
  setTitle('Các vần');r=r||D.rhymes[0].r;const R=D.rhymes.find(x=>x.r===r);
  app.innerHTML=`<div class="chips">${D.rhymes.map(x=>`<button class="chip ${x.r===r?'on':''}" data-a="rh" data-r="${x.r}">${x.r}</button>`).join('')}</div>
  <div class="card center"><div class="stage" style="min-height:80px;color:var(--v)">${r}</div><button class="speak" data-a="say" data-t="${r}">🔊 Đọc vần</button></div>
  <div class="grid">${R.w.map((w,i)=>`<button class="tile" style="--c:${COL[i%7]}" data-a="say" data-t="${w}"><b style="font-size:30px">${w}</b></button>`).join('')}</div>`;
  say(r);
}
// ---- sự kiện ----
const act={
  home,learn:learn_,lesson:e=>lesson(e.dataset.on),syl:showSyl,build:()=>build(),again:()=>say(G.t.s),
  po:e=>{G.pickO=e.dataset.x;say(G.pickO);drawBuild();checkBuild()},pv:e=>{G.pickV=e.dataset.x;say(G.pickV);drawBuild();checkBuild()},
  listen:()=>listen(),again2:()=>say(L.t.s,.8),ans:answer,rhyme:()=>rhyme(),rh:e=>rhyme(e.dataset.r),say:e=>say(e.dataset.t,.75),
  login:async()=>{try{await Sync.login(S,m=>{S=m;localStorage.setItem('vanState',JSON.stringify(S));stars();home()});toast('Đã đồng bộ ✔')}catch(e){toast('Không đăng nhập được')}},
  logout:async()=>{await Sync.logout();home()},
  reset:()=>{if(confirm('Xóa toàn bộ số sao và tiến độ?')){S={stars:0,learned:{}};save();home()}}
};
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(el&&act[el.dataset.a]) act[el.dataset.a](el)});
stars();
Sync.init(remote=>{if(remote&&remote.updated>(S.updated||0)){S=remote;localStorage.setItem('vanState',JSON.stringify(S));stars()}if(!$('#stage')) home()}).then(()=>{});
home();
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});

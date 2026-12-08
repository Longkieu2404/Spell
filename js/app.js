import {Sync} from './firebase-sync.js';
const X=window.EXTRA,D=window.DATA, $=s=>document.querySelector(s), app=$('#app');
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
// ---- âm thanh: ưu tiên file mp3 (audio/index.json), dự phòng giọng của thiết bị ----
let AUDIO={},cur=null,tok=0;const blobs={},nk=t=>t.normalize('NFC').toLowerCase().trim();
fetch('audio/index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).then(j=>AUDIO=j).catch(()=>{});
let voice=null;
const pick=()=>{voice=speechSynthesis.getVoices().find(v=>/^vi/i.test(v.lang))||null};
if('speechSynthesis' in window){pick();speechSynthesis.onvoiceschanged=pick}
async function clip(t){const f=AUDIO[nk(t)];if(!f) return null;
  if(!blobs[f]){try{const r=await fetch('audio/'+f);if(!r.ok) return null;blobs[f]=URL.createObjectURL(await r.blob())}catch(e){return null}}return blobs[f]}
const play=u=>new Promise(res=>{cur=new Audio(u);cur.onended=cur.onerror=()=>res();cur.play().catch(()=>res())});
const tts=(t,rate)=>new Promise(res=>{
  if(!('speechSynthesis' in window)){toast('Máy chưa hỗ trợ đọc tiếng');return res()}
  const u=new SpeechSynthesisUtterance(t);u.lang='vi-VN';if(voice)u.voice=voice;u.rate=rate;u.pitch=1.15;u.onend=u.onerror=()=>res();speechSynthesis.speak(u)});
async function say(t,rate=.7){
  const my=++tok;if(cur)cur.pause();if('speechSynthesis' in window)speechSynthesis.cancel();
  const parts=Array.isArray(t)?t:[t];
  for(let i=0;i<parts.length;i++){const p=parts[i];if(my!==tok) return;if(i) await new Promise(r=>setTimeout(r,320));
    const u=(await clip(p))||(ALT[p]?await clip(ALT[p]):null);if(my!==tok) return;
    dbg(`${u?'🔊':'⚠️'} “${p}” → ${AUDIO[nk(p)]||(ALT[p]&&AUDIO[nk(ALT[p])]?AUDIO[nk(ALT[p])]+' (dự phòng “'+ALT[p]+'”)':'KHÔNG CÓ FILE, dùng giọng máy')}`);
    if(u) await play(u);else await tts(p,rate)}
}
// nếu chưa có file riêng thì dùng file gần nhất (ví dụ chưa tạo "i ngắn" thì đọc "i")
const ALT={'i ngắn':'i'};
// thêm ?debug vào địa chỉ trang để xem app đang phát file âm thanh nào
const DEBUG=/[?&]debug/.test(location.search);
function dbg(m){if(!DEBUG) return;let d=$('#dbg');if(!d){d=document.createElement('div');d.id='dbg';document.body.appendChild(d)}d.innerHTML+=m+'<br>';d.scrollTop=d.scrollHeight}
const snd=on=>(X.sound&&X.sound[on])||on;
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('show'),2600)}
function confetti(){const e=['⭐','🎉','🌟','🎈','✨','🍭'];for(let i=0;i<14;i++){const s=document.createElement('span');s.className='fly';s.textContent=rnd(e);s.style.left=Math.random()*95+'vw';s.style.top=60+Math.random()*30+'vh';s.style.animationDelay=Math.random()*.4+'s';document.body.appendChild(s);setTimeout(()=>s.remove(),2200)}}
const all=()=>D.cons.flatMap(c=>c.rows.flatMap(r=>r.t.map((s,i)=>r.has[i]?{s,on:c.on,v:r.v,b:r.b,i}:null).filter(Boolean)));
function setTitle(t){if($('#title').textContent!==t)$('#scroll').scrollTop=0;$('#title').textContent=t;$('#subbar').innerHTML=''}
// ---- màn hình ----
const pic=x=>x.p?`<img class="lp" src="img/chucai/${x.p}.webp" alt="${x.w}">`:`<span class="emoji">${x.e}</span>`;
const colOf=(x,k)=>x.c||COL[k%7];
const wsay=x=>x.w.split(' / ');
const pairHTML=x=>x.u.length>1?x.l:`${x.u}<span class="gap"></span>${x.l}`;
function home(){
  setTitle('Bé Tập Đánh Vần');const n=Object.keys(S.learned).length;
  const M=[['c1','alpha','<span class="em">Aa</span>','Bảng chữ cái'],['c2','learn','<img src="img/b.webp" alt="">','Học vần'],['c3','build','<img src="img/house.webp" alt="">','Ghép vần'],['c4','listen','<img src="img/t.webp" alt="">','Nghe &amp; chọn'],['c5','findl','<span class="em">🔎</span>','Tìm chữ cái'],['c6','rhyme','<img src="img/gau.webp" alt="">','Các vần']];
  app.innerHTML=`<div class="home"><section class="card hero bounce"><img class="scene" src="img/scene0.webp" alt="">
   <h2>Chào bé! Mình cùng học vần nhé 🎶</h2>
   <div class="stats"><div><b>⭐ ${S.stars}</b><span>Sao thưởng</span></div><div><b>🔤 ${n}</b><span>Tiếng đã luyện</span></div></div>
   <div class="parent">${Sync.enabled?`<button class="link" data-a="login">${Sync.user?'☁️ Đã đồng bộ: '+(Sync.user.displayName||'Phụ huynh'):'☁️ Đăng nhập để đồng bộ'}</button>`:''}${Sync.user?'<button class="link" data-a="logout">Đăng xuất</button>':''}<button class="link" data-a="reset">Xóa tiến độ</button></div></section>
   <section class="menu">${M.map(m=>`<button class="big ${m[0]}" data-a="${m[1]}">${m[2]}<span>${m[3]}</span></button>`).join('')}</section></div>`;
}
let AI=0;
function alpha(tab='l',i){
  setTitle('Bảng chữ cái');if(i!=null)AI=i;
  const A=[...X.letters,...X.digraphs],s=A[AI];
  const tabs=[['l','Chữ cái'],['v','Nguyên âm'],['t','Dấu thanh']].map(t=>`<button class="chip ${t[0]===tab?'on':''}" data-a="tab" data-t="${t[0]}">${t[1]}</button>`).join('');
  let body='';
  if(tab==='l'){
    const g=(arr,o)=>arr.map((x,k)=>`<button class="tile ltr ${o+k===AI?'sel':''}" style="--c:${colOf(x,o+k)}" data-a="al" data-i="${o+k}"><b>${pairHTML(x)}</b>${x.p?pic(x):`<span style="font-size:26px">${x.e}</span>`}</button>`).join('');
    body=`<div class="split"><aside class="card center side" style="--c:${colOf(s,AI)}"><div class="bigL">${s.u} ${s.l}</div><div class="emo pop">${pic(s)}</div><div class="wd">${s.w}</div><div class="mini">Đọc là: “${s.n}”</div><button class="speak" data-a="al" data-i="${AI}">🔊 Nghe</button></aside>
    <div><h3>29 chữ cái</h3><div class="grid lt">${g(X.letters,0)}</div><h3>Các chữ ghép</h3><div class="grid">${g(X.digraphs,29)}</div></div></div>`;
  }else if(tab==='v'){
    body=`<div class="card"><h3 class="center">10 nguyên âm có dấu thanh</h3><div class="scrollx"><table class="vt"><tr><th></th>${X.tones.map(t=>`<th>${t.n}</th>`).join('')}</tr>
    ${X.v10.map((v,c)=>`<tr><th>${v}</th>${X.vt.map((r,k)=>`<td><button class="syl sm t${k}" data-a="say" data-t="${r[c]}">${r[c]}</button></td>`).join('')}</tr>`).join('')}</table></div></div>`;
  }else{
    body=`<div class="grid tg">${X.tones.map((t,k)=>`<button class="card tone t${k}b" data-a="say" data-t="${t.ex}"><div class="ts">${t.s}</div><b>${t.n}</b><div class="te">${t.ex}</div><small>${t.h}</small></button>`).join('')}</div>`;
  }
  $('#subbar').innerHTML=`<div class="chips" style="margin:0">${tabs}</div>`;app.innerHTML=body;
  if(i!=null&&tab==='l') say([s.n,...wsay(s)],.7);
}
function learn_(){
  setTitle('Chọn chữ cái');
  app.innerHTML=`<div class="grid">${D.cons.map((c,i)=>`<button class="tile" style="--c:${COL[i%7]}" data-a="lesson" data-on="${c.on}"><b>${c.on}</b>${mascot(c.on)}<small>${D.mascots[c.on]?.[1]||''}</small></button>`).join('')}</div>`;
}
function lesson(on){
  const i=D.cons.findIndex(c=>c.on===on),c=D.cons[i],col=COL[i%7];
  setTitle('Chữ '+on);
  app.innerHTML=`<div class="split"><aside class="card side" style="--c:${col}"><div class="lesson-head bounce"><span class="on">${on}</span>${mascot(on)}</div>
  <p class="center mini">Bấm vào chữ để nghe đọc • ${D.mascots[on]?D.mascots[on][1]:''}</p>
  <div class="stage" id="stage">${on} + ? = ?</div></aside>
  <div><div class="card rows" style="--c:${col}">${c.rows.map(r=>`<div class="row"><span class="vw">${r.v}</span>
   ${r.t.map((s,k)=>r.has[k]?`<button class="syl ${k?'sm':'base'} t${k}" data-a="syl" data-on="${on}" data-v="${r.v}" data-s="${s}" data-k="${k}">${s}</button>`:'').join('')}</div>`).join('')}</div>
  <div class="card center"><b>Các dấu thanh:</b> ${TN.map((t,k)=>`<span class="syl sm t${k}" style="display:inline-block;margin:3px">${t}</span>`).join('')}</div></div></div>`;
}
function showSyl(el){
  const {on,v,s,k}=el.dataset;
  $('#stage').innerHTML=`<span>${on}</span>+<span>${v}</span>=<span class="pop" style="color:${['#ff8a00','#e63946','#3a86ff','#8338ec','#2ec4b6','#444'][k]}">${s}</span>`;
  say(+k?s:[snd(on),v,s],.7);learn(s);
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
// đọc xong hẳn (tối thiểu 2,5 giây) rồi nghỉ thêm 1 giây mới sang câu mới; bấm Home thì hủy
function afterSpeech(parts,stillHere,next){
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  Promise.race([Promise.all([say(parts,.7),wait(2500)]),wait(12000)]).then(()=>wait(1000)).then(()=>{if(stillHere()) next()});
}
function checkBuild(){
  const g=G;if(g.locked||!g.pickO||!g.pickV) return;
  if(g.pickO===g.t.on&&g.pickV===g.t.v){
    g.locked=true;$('#so').classList.add('ok');confetti();addStar();learn(g.t.s);
    app.querySelector('.stage').innerHTML=`<span class="pop" style="color:var(--g)">${g.t.s}</span>`;
    afterSpeech([snd(g.t.on),g.t.v,g.t.s],()=>G===g&&$('#title').textContent==='Ghép vần',()=>g.n+1>=5?finish(g.ok+1):build(g.n+1,g.ok+1));
  }else{
    app.querySelector('.stage').classList.add('shake');say('Chưa đúng, bé thử lại nhé');
    setTimeout(()=>{g.pickO=g.pickV=null;drawBuild()},700);
  }
}
function finish(ok){setTitle('Hoan hô!');confetti();
  app.innerHTML=`<div class="card center"><img src="img/scene1.webp" style="width:min(360px,90%);border-radius:24px"><h2>Hoan hô! Bé giỏi quá! 🎉</h2><p style="font-size:22px">Bé nhận được ⭐ ${ok}</p>
  <button class="big c2" style="margin:auto" data-a="build">Chơi tiếp</button></div>`;say('Hoan hô! Bé giỏi quá!',.9)}
// ---- Nghe & chọn / Tìm chữ ----
let L=null;
function listen(n=0,ok=0,mode='syl'){
  setTitle(mode==='letter'?'Tìm chữ cái':'Nghe & chọn');let t,opts;
  if(mode==='letter'){const A=[...X.letters,...X.digraphs];const c=rnd(A);t={key:c.l,say:[c.n,...wsay(c)],item:c};opts=shuf([c,...shuf(A.filter(x=>x!==c)).slice(0,3)]).map(x=>({k:x.l,s:pairHTML(x)}))}
  else{const A=all(),c=rnd(A);t={key:c.s,say:c.s};opts=shuf([c,...shuf(A.filter(x=>x.s!==c.s&&(x.on===c.on||x.v===c.v))).slice(0,3)]).map(x=>({k:x.s,s:x.s}))}
  L={t,n,ok,mode};
  app.innerHTML=`<div class="card center">${prog(n)}<p style="font-size:22px;margin:0">${mode==='letter'?'Bé nghe và tìm chữ cái nhé!':'Bé nghe và chọn tiếng đúng nhé!'}</p>
  <button class="speak" data-a="again2">🔊 Nghe</button><div class="opts" style="margin-top:18px">${opts.map(o=>`<button class="opt" data-a="ans" data-x="${o.k}">${o.s}</button>`).join('')}</div></div>`;
  setTimeout(()=>say(t.say,.8),300);
}
function answer(el){
  if(L.locked) return;const x=el.dataset.x;
  if(x===L.t.key){el.classList.add('good');confetti();addStar();learn(x);const q=L;q.locked=true;if(q.t.item){const c=q.t.item;app.querySelector('.opts').innerHTML=`<div class="reveal pop"><span class="rl">${pairHTML(c)}</span><span class="re">${pic(c)}</span><span class="rw">${c.w}</span></div>`}afterSpeech(q.t.say,()=>L===q&&['Nghe & chọn','Tìm chữ cái'].includes($('#title').textContent),()=>q.n+1>=5?finish(q.ok+1):listen(q.n+1,q.ok+1,q.mode))}
  else{el.classList.add('bad','shake');say('Thử lại nhé')}
}
// ---- Các vần ----
const GR=[['Vần có âm cuối n, m','(n|m)$'],['Vần có âm cuối t, p','(t|p)$'],['Vần có âm cuối c, ch','(c|ch)$'],['Vần có âm cuối ng, nh','(ng|nh)$'],['Vần đôi và vần mở','[^a-z]$|[aeiouy]$']];
function rhyme(r){
  setTitle('Các vần');r=r||D.rhymes[0].r;const R=D.rhymes.find(x=>x.r===r);
  const grp=D.rhymes.reduce((m,x)=>{const k=/(ch|ng|nh)$/.test(x.r)?(/(ng|nh)$/.test(x.r)?3:2):/[nm]$/.test(x.r)?0:/[tp]$/.test(x.r)?1:/c$/.test(x.r)?2:4;(m[k]=m[k]||[]).push(x);return m},{});
  app.innerHTML=`<div class="split"><aside class="card side" style="--c:var(--v)"><div class="bigL" style="color:var(--v)">${r}</div><button class="speak" data-a="say" data-t="${r}">🔊 Đọc vần</button><div class="grid" style="margin-top:12px">${R.w.map((w,i)=>`<button class="tile" style="--c:${COL[i%7]}" data-a="say" data-t="${w}"><b style="font-size:28px">${w}</b></button>`).join('')}</div></aside>
  <div>${GR.map((g,k)=>grp[k]?`<h3>${g[0]}</h3><div class="chips" style="justify-content:flex-start">${grp[k].map(x=>`<button class="chip ${x.r===r?'on':''}" data-a="rh" data-r="${x.r}">${x.r}</button>`).join('')}</div>`:'').join('')}</div></div>`;
  say(r);
}
// ---- sự kiện ----
const act={
  home,learn:learn_,lesson:e=>lesson(e.dataset.on),syl:showSyl,build:()=>build(),again:()=>say(G.t.s),
  po:e=>{if(G.locked)return;G.pickO=e.dataset.x;say(snd(G.pickO));drawBuild();checkBuild()},pv:e=>{if(G.locked)return;G.pickV=e.dataset.x;say(G.pickV);drawBuild();checkBuild()},
  alpha:()=>alpha(),tab:e=>{alpha(e.dataset.t);$('#scroll').scrollTop=0},al:e=>alpha('l',+e.dataset.i),findl:()=>listen(0,0,'letter'),listen:()=>listen(),again2:()=>say(L.t.say,.8),ans:answer,rhyme:()=>rhyme(),rh:e=>rhyme(e.dataset.r),say:e=>say(e.dataset.t,.75),
  login:async()=>{try{await Sync.login(S,m=>{S=m;localStorage.setItem('vanState',JSON.stringify(S));stars();home()});toast('Đã đồng bộ ✔')}catch(e){toast('Không đăng nhập được')}},
  logout:async()=>{await Sync.logout();home()},
  reset:()=>{if(confirm('Xóa toàn bộ số sao và tiến độ?')){S={stars:0,learned:{}};save();home()}}
};
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(el&&act[el.dataset.a]) act[el.dataset.a](el)});
stars();
Sync.init(remote=>{if(remote&&remote.updated>(S.updated||0)){S=remote;localStorage.setItem('vanState',JSON.stringify(S));stars()}if(!$('#stage')) home()}).then(()=>{});
home();
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});

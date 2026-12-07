import {firebaseConfig as cfg} from './firebase-config.js';
const V='10.12.2', B=`https://www.gstatic.com/firebasejs/${V}/`;
const merge=(a,b)=>{const l={...(a.learned||{})};for(const k in (b.learned||{}))l[k]=Math.max(l[k]||0,b.learned[k]);
  return {stars:Math.max(a.stars||0,b.stars||0),learned:l,updated:Date.now()}};
export const Sync={
  enabled:cfg.apiKey&&!cfg.apiKey.startsWith('YOUR'),user:null,_m:null,_cb:null,
  async _load(){ if(this._m) return this._m;
    const [app,auth,fs]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-auth.js'),import(B+'firebase-firestore.js')]);
    const a=app.initializeApp(cfg);this._m={auth,fs,a:auth.getAuth(a),db:fs.getFirestore(a)};return this._m},
  async init(cb){ if(!this.enabled) return; this._cb=cb;
    try{const m=await this._load();m.auth.onAuthStateChanged(m.a,async u=>{this.user=u;if(u){await this._pull(cb)}});}catch(e){console.warn('Firebase lỗi',e)}},
  async _pull(cb){const {fs,db}=this._m;const snap=await fs.getDoc(fs.doc(db,'users',this.user.uid));if(snap.exists()) cb(snap.data())},
  async login(local,onMerged){const m=await this._load();
    const r=await m.auth.signInWithPopup(m.a,new m.auth.GoogleAuthProvider());this.user=r.user;
    const snap=await m.fs.getDoc(m.fs.doc(m.db,'users',r.user.uid));
    const merged=snap.exists()?merge(local,snap.data()):local;
    await m.fs.setDoc(m.fs.doc(m.db,'users',r.user.uid),merged);onMerged(merged)},
  async logout(){const m=await this._load();await m.auth.signOut(m.a);this.user=null},
  push(state){ if(!this.user||!this._m) return; clearTimeout(this._t);
    this._t=setTimeout(()=>{const {fs,db}=this._m;fs.setDoc(fs.doc(db,'users',this.user.uid),state).catch(()=>{})},1200)}
};

// 위례한빛고 특강 — 파이어베이스 저장(반·번호·닉네임만, 실명 받지 않음)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInAnonymously, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const cfg={apiKey:"AIzaSyALYOUWO0I9s60z7cLZ-cFnpHgavYsFLvU",authDomain:"wirye-hanbit-subject.firebaseapp.com",projectId:"wirye-hanbit-subject",storageBucket:"wirye-hanbit-subject.firebasestorage.app",messagingSenderId:"762671459168",appId:"1:762671459168:web:2e5c8c47de387a4ebdcc05"};
const app=initializeApp(cfg), auth=getAuth(app), db=getFirestore(app);
const ME_KEY='wirye_me';
let uid=null, timer=null, pending={}, listeners=[];
let ready=new Promise(res=>{onAuthStateChanged(auth,u=>{if(u){uid=u.uid;res(u);}});signInAnonymously(auth).catch(e=>{console.warn('익명 로그인 실패',e);emit('error');});});
async function newSession(){clearTimeout(timer);pending={};uid=null;try{await signOut(auth);}catch(e){} ready=signInAnonymously(auth).then(c=>{uid=c.user.uid;return c.user;}).catch(e=>{emit('error');}); return ready;}
function emit(s){listeners.forEach(f=>{try{f(s)}catch(e){}});}
function me(){try{return JSON.parse(localStorage.getItem(ME_KEY)||'{}')||{};}catch(e){return {};}}
function setMe(m){try{localStorage.setItem(ME_KEY,JSON.stringify(m));}catch(e){} save({cls:m.cls||'',num:m.num||'',nick:m.nick||''});}
function clip(v,n){return String(v==null?'':v).slice(0,n);}
function save(fields){
  Object.assign(pending,fields); clearTimeout(timer); emit('saving');
  timer=setTimeout(async()=>{
    const m=me(); if(!m.cls||!m.num){emit('needme');return;}
    const data={cls:clip(m.cls,10),num:clip(m.num,4),nick:clip(m.nick,20),updatedAt:serverTimestamp()};
    for(const k of ['want','near','kw','subj','major','plan1','plan2','plan3','memo']) if(k in pending) data[k]=clip(pending[k],1500);
    pending={};
    try{await ready; if(!uid) await ready; await setDoc(doc(db,'cards',uid),data,{merge:true}); emit('saved');}catch(e){console.warn(e);emit('error');}
  },700);
}
async function load(){try{await ready;const s=await getDoc(doc(db,'cards',uid));return s.exists()?s.data():null;}catch(e){return null;}}
window.WFB={get ready(){return ready},save,load,me,setMe,newSession,on:f=>listeners.push(f)};
window.dispatchEvent(new Event('wfb-ready'));

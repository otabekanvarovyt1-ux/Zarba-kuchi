/* Zarba Kuchi — PROFIL: reyting, do'stlar, klan, yutuqlar (onlayn server kerak) */
(function(){
const TK='zk-token',NK='zk-nick';
const S={me:null,tab:'prof',lb:null,fl:null,cl:null,ci:null,found:undefined,sel:null};
const ACH={
  first:['BIRINCHI G\'ALABA','Onlayn jangda 1 marta yuting',20],
  w10:['10 TA G\'ALABA','10 marta yuting',50],
  w50:['50 TA G\'ALABA','50 marta yuting',150],
  w100:['100 TA G\'ALABA','100 marta yuting',300],
  g25:['TAJRIBALI','25 ta onlayn o\'yin o\'ynang',40],
  st3:['SERIYA 3','Ketma-ket 3 marta yuting',40],
  st5:['SERIYA 5','Ketma-ket 5 marta yuting',100],
  r1200:['OLTIN LIGA','Reyting 1200 ga yetsin',80],
  r1400:['PLATINA LIGA','Reyting 1400 ga yetsin',150],
  r1600:['ALMAZ LIGA','Reyting 1600 ga yetsin',300],
  friend:['BIRINCHI DO\'ST','Bitta do\'st orttiring',20],
  clan:['KLAN A\'ZOSI','Klanga qo\'shiling yoki yarating',30]
};
const NOTE={nofind:'TOPILMADI',already:'ALLAQACHON DO\'ST',sent:'SO\'ROV YUBORILDI',req:'DO\'ST BO\'LISH SO\'ROVI KELDI',ok:'TAYYOR',inclan:'SIZ KLANDA TURIBSIZ',badclan:'NOM (3+) VA TEG (2-4) KIRITING',taken:'BU TEG BAND',cfull:'KLAN TO\'LA',invsent:'CHAQIRUV YUBORILDI',offline:'DO\'ST HOZIR ONLAYN EMAS'};
const rankOf=r=>r>=1600?['ALMAZ','#7df0ff']:r>=1400?['PLATINA','#b9f2c9']:r>=1200?['OLTIN','#ffd23c']:r>=1000?['KUMUSH','#d4d8e8']:['BRONZA','#e29a5a'];
const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const T=s=>typeof tr==='function'?tr(s):s;

const css=document.createElement('style');
css.textContent=`
#s-profile .panel{width:1160px;padding:18px 26px 16px;max-height:700px;display:flex;flex-direction:column}
#s-profile h2{margin:0 0 10px}
.pf-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}
.pf-tabs .btn{font-size:11px;padding:10px 12px;box-shadow:3px 3px 0 #000}
.pf-tabs .btn.on{background:var(--sun);color:var(--ink-dark)}
#pf-body{flex:1;overflow:auto;min-height:420px;max-height:520px;padding-right:6px}
.pf-row{display:flex;align-items:center;gap:12px;padding:6px 10px;background:var(--panel-2);margin-bottom:6px;border:3px solid transparent;font:400 12px var(--font-px)}
.pf-row.me{border-color:var(--sun)}
.pf-row .n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pf-row small{display:block;margin-top:5px;font-size:9px;color:var(--ink-dim)}
.pf-row .r{color:var(--sun);min-width:90px;text-align:right}
.pf-av{width:44px;height:44px;flex:none;image-rendering:pixelated;background:#0b0a14;border:2px solid var(--line);object-fit:cover}
.pf-av.big{width:120px;height:120px;border-width:4px}
.pf-in{font:400 14px var(--font-px);padding:10px 12px;background:#0b0a14;color:var(--sun);border:4px solid var(--ink);outline:none;min-width:0}
.pf-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.pf-card{background:var(--panel-2);padding:10px;font:400 10px/1.5 var(--font-px);border:3px solid transparent}
.pf-card b{display:block;font-weight:400;font-size:11px;color:var(--sun);margin-bottom:6px}
.pf-card.lock{opacity:.4}.pf-card.got{border-color:var(--leaf)}
.pf-pres{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}
.pf-pres canvas{width:40px;height:40px;image-rendering:pixelated;background:#0b0a14;border:3px solid var(--line);cursor:pointer}
.pf-pres canvas.on{border-color:var(--sun)}
.pf-top{display:flex;gap:22px;align-items:flex-start;flex-wrap:wrap}
.pf-st{display:grid;grid-template-columns:repeat(3,minmax(140px,1fr));gap:8px;flex:1;min-width:360px}
.pf-st div{background:var(--panel-2);padding:10px;font:400 9px var(--font-px);color:var(--ink-dim)}
.pf-st b{display:block;margin-top:7px;font:400 17px var(--font-px);color:var(--ink)}
.pf-h{font:400 11px var(--font-px);color:var(--ink-dim);margin:14px 0 8px}
.pf-btns{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.pf-btns .btn,.pf-row .btn{font-size:10px;padding:8px 10px;box-shadow:3px 3px 0 #000}
.pf-dot{width:10px;height:10px;border-radius:50%;background:#555;flex:none}.pf-dot.on{background:var(--leaf)}
#pf-inv{position:absolute;left:50%;top:70px;transform:translateX(-50%);z-index:50;display:none;gap:14px;align-items:center;background:var(--panel);border:4px solid var(--sun);padding:12px 18px;box-shadow:6px 6px 0 #000;font:400 12px var(--font-px)}
#pf-res{position:absolute;left:50%;bottom:26px;transform:translateX(-50%);z-index:50;display:none;background:var(--panel);border:4px solid var(--leaf);padding:12px 20px;box-shadow:6px 6px 0 #000;font:400 12px/1.8 var(--font-px);text-align:center;white-space:nowrap}
`;
document.head.appendChild(css);

const host=$('s-online').parentNode;
const sec=el('section','screen dim');sec.id='s-profile';
sec.innerHTML='<div class="panel"><h2>PROFIL</h2><div class="pf-tabs" id="pf-tabs"></div><div id="pf-body"></div><div class="pf-btns" style="margin-top:12px"><button class="btn" id="pf-back" type="button">ORQAGA</button><span id="pf-msg" style="font:400 10px var(--font-px);color:var(--sun)"></span></div></div>';
host.appendChild(sec);
const inv=el('div');inv.id='pf-inv';host.appendChild(inv);
const resb=el('div');resb.id='pf-res';host.appendChild(resb);

const send=m=>Net.send(m);
const note=s=>{try{toast(T(s))}catch(e){}const m=$('pf-msg');if(m){m.textContent=T(s);setTimeout(()=>{if(m.textContent===T(s))m.textContent=''},3000)}};

/* ---- avatar ---- */
function avEl(av,cls){
  if(typeof av==='string'&&av.startsWith('data:')){const i=el('img','pf-av '+(cls||''));i.src=av;i.alt='';return i}
  const n=((parseInt(String(av||'p:0').slice(2),10)||0)%CHARS.length+CHARS.length)%CHARS.length;
  const c=el('canvas','pf-av '+(cls||''));c.width=c.height=48;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  try{g.drawImage(spriteCv(CHARS[n],0),0,0,48,48)}catch(e){}
  return c;
}
function resizeImg(file,cb){
  const fr=new FileReader();
  fr.onload=()=>{const im=new Image();im.onload=()=>{
    const c=document.createElement('canvas');c.width=c.height=72;const g=c.getContext('2d');
    const s=Math.min(im.width,im.height),sx=(im.width-s)/2,sy=(im.height-s)/2;
    g.drawImage(im,sx,sy,s,s,0,0,72,72);cb(c.toDataURL('image/jpeg',.72))};im.onerror=()=>note('RASM OCHILMADI');im.src=fr.result};
  fr.readAsDataURL(file);
}

/* ---- ma'lumot kelishi ---- */
function onMsg(m){
  switch(m.t){
    case'me':if(m.token){try{localStorage.setItem(TK,m.token)}catch(e){}}S.me=m.me;try{localStorage.setItem(NK,m.me.nick)}catch(e){}if(screen==='profile')draw();break;
    case'lb':S.lb=m;if(screen==='profile')draw();break;
    case'found':S.found=m.p;if(screen==='profile')draw();break;
    case'fl':S.fl=m;if(screen==='profile')draw();break;
    case'cl':S.cl=m;if(screen==='profile')draw();break;
    case'ci':S.ci=m.c;if(screen==='profile')draw();break;
    case'note':note(NOTE[m.k]||m.k);if(m.k==='req'&&screen==='profile'&&S.tab==='fr')send({t:'flist'});
      if(['ok','sent'].includes(m.k)&&screen==='profile'){if(S.tab==='fr')send({t:'flist'});if(S.tab==='cl')send({t:'clist'})}break;
    case'inv':showInv(m);break;
    case'res':showRes(m);break;
  }
}
function showInv(m){
  inv.innerHTML='';inv.style.display='flex';
  const t=el('span','',m.from.nick+' '+T('SIZNI O\'YINGA CHAQIRYAPTI'));
  const y=el('button','btn',T('QO\'SHILISH'));y.type='button';y.onclick=()=>{inv.style.display='none';Net.open(m.code)};
  const n=el('button','btn','✕');n.type='button';n.onclick=()=>inv.style.display='none';
  inv.append(t,y,n);setTimeout(()=>{inv.style.display='none'},15000);
}
function showRes(m){
  S.me=m.me;
  const [rn,rc]=rankOf(m.rating);
  resb.innerHTML='';
  const l1=el('div','',(m.win?'G\'ALABA! ':'MAG\'LUBIYAT ')+(m.d>=0?'+':'')+m.d+' REYTING → '+m.rating);
  l1.style.color=m.win?'#7dff9a':'#ff8a96';
  const l2=el('div','','+'+m.coins+' TANGA · '+rn);l2.style.color=rc;
  resb.append(l1,l2);
  (m.got||[]).forEach(k=>{const a=el('div','','🏆 '+(ACH[k]?ACH[k][0]:k)+' +'+(ACH[k]?ACH[k][2]:0));a.style.color='#ffd23c';resb.appendChild(a)});
  resb.style.display='block';setTimeout(()=>{resb.style.display='none'},9000);
}
Net.extra=onMsg;
Net.onOpen=()=>{S.ws=Net.ws;let t='',n='';try{t=localStorage.getItem(TK)||'';n=localStorage.getItem(NK)||''}catch(e){}Net.send({t:'auth',token:t,nick:n})};
/* natija oynasi ko'rinsa, mukofot qutisini yuqorida ushlab turamiz */

/* ---- chizish ---- */
const TABS=[['prof','PROFIL'],['lb','REYTING'],['fr','DO\'STLAR'],['cl','KLAN'],['ach','YUTUQLAR']];
function tabs(){
  const h=$('pf-tabs');h.innerHTML='';
  TABS.forEach(([k,l])=>{const b=el('button','btn'+(S.tab===k?' on':''),T(l));b.type='button';b.onclick=()=>setTab(k);h.appendChild(b)});
}
function setTab(k){
  S.tab=k;S.ci=null;
  if(k==='lb')send({t:'lb'});else if(k==='fr'){send({t:'flist'})}else if(k==='cl')send({t:'clist'});
  draw();
}
function row(p,right,sub){
  const r=el('div','pf-row'+(S.me&&p.id===S.me.id?' me':''));
  r.appendChild(avEl(p.av));
  const n=el('div','n');n.appendChild(document.createTextNode((p.clan?'['+p.clan+'] ':'')+p.nick));
  const s=el('small','',(sub||('ID '+p.id))+'');n.appendChild(s);r.appendChild(n);
  if(right)r.appendChild(right);return r;
}
const body=()=>$('pf-body');
function draw(){
  tabs();const b=body();b.innerHTML='';
  if(!S.me){b.appendChild(el('p','note','ULANMOQDA...'));return}
  const me=S.me;
  if(S.tab==='prof'){
    const top=el('div','pf-top');
    const left=el('div');left.style.cssText='display:grid;gap:10px;justify-items:start';
    left.appendChild(avEl(me.av,'big'));
    const up=el('button','btn',T('RASM YUKLASH'));up.type='button';
    const fi=el('input');fi.type='file';fi.accept='image/*';fi.hidden=true;
    up.onclick=()=>fi.click();fi.onchange=()=>{if(fi.files[0])resizeImg(fi.files[0],d=>send({t:'prof',av:d}))};
    left.append(up,fi);top.appendChild(left);
    const mid=el('div');mid.style.cssText='flex:1;min-width:300px';
    const nr=el('div','pf-btns');
    const ni=el('input','pf-in');ni.maxLength=14;ni.value=me.nick;ni.style.width='260px';ni.placeholder='NIK';
    const sv=el('button','btn',T('SAQLASH'));sv.type='button';sv.onclick=()=>{const v=ni.value.trim();if(v.length<3){note('NIK KAMIDA 3 BELGI');return}send({t:'prof',nick:v});note('SAQLANDI')};
    nr.append(ni,sv);mid.appendChild(nr);
    const idl=el('div','pf-h','SIZNING ID RAQAMINGIZ (DO\'STLAR SHU BILAN QO\'SHADI)');mid.appendChild(idl);
    const idr=el('div','pf-btns');const idb=el('b','',String(me.id));idb.style.cssText='font:400 30px var(--font-px);color:var(--sun);letter-spacing:4px';
    const cp=el('button','btn',T('NUSXALASH'));cp.type='button';cp.onclick=()=>{try{navigator.clipboard.writeText(String(me.id));note('NUSXALANDI')}catch(e){}};
    idr.append(idb,cp);mid.appendChild(idr);
    mid.appendChild(el('div','pf-h','RASM TANLASH (YOKI O\'ZINGIZNING RASMINGIZ)'));
    const pr=el('div','pf-pres');
    for(let i=0;i<Math.min(16,CHARS.length);i++){const c=avEl('p:'+i);c.className='';c.onclick=()=>send({t:'prof',av:'p:'+i});if(me.av==='p:'+i)c.classList.add('on');pr.appendChild(c)}
    mid.appendChild(pr);top.appendChild(mid);b.appendChild(top);
    const [rn,rc]=rankOf(me.rating);const g=me.w+me.l;
    const st=el('div','pf-st');
    [['REYTING',me.rating+' ★'],['LIGA',rn],['G\'ALABA / MAG\'LUBIYAT',me.w+' / '+me.l],['G\'ALABA FOIZI',g?Math.round(me.w/g*100)+'%':'—'],['SERIYA (ENG YAXSHI)',me.streak+' ('+me.best+')'],['TANGALAR',me.coins+' ●'],['KLAN',me.clan||'—'],['DO\'STLAR',String(me.friends)],['YUTUQLAR',me.ach.length+' / '+Object.keys(ACH).length]]
      .forEach(([k,v])=>{const d=el('div','',T(k));const bb=el('b','',v);if(k==='LIGA')bb.style.color=rc;d.appendChild(bb);st.appendChild(d)});
    b.appendChild(el('div','pf-h','STATISTIKA'));b.appendChild(st);
    b.appendChild(el('p','note','Reyting va yutuqlar faqat ONLAYN xonada haqiqiy o\'yinchilar bilan o\'ynalgan jangda hisoblanadi.'));
  }else if(S.tab==='lb'){
    if(!S.lb){b.appendChild(el('p','note','YUKLANMOQDA...'));return}
    b.appendChild(el('div','pf-h','ENG YAXSHI JANGCHILAR · SIZNING O\'RNINGIZ: '+(S.lb.rank?'#'+S.lb.rank:'—')));
    if(!S.lb.list.length)b.appendChild(el('p','note','HALI HECH KIM O\'YNAMAGAN. BIRINCHI BO\'LING!'));
    S.lb.list.forEach((p,i)=>{
      const r=el('div','r',p.rating+' ★');const rr=row(p,r,rankOf(p.rating)[0]+' · '+p.w+' G / '+p.l+' M');
      const no=el('b','', '#'+(i+1));no.style.cssText='font:400 13px var(--font-px);min-width:44px;color:'+(i<3?'#ffd23c':'#9d95c9');rr.insertBefore(no,rr.firstChild);b.appendChild(rr)});
  }else if(S.tab==='fr'){
    const ar=el('div','pf-btns');
    const ii=el('input','pf-in');ii.placeholder='DO\'ST ID';ii.inputMode='numeric';ii.maxLength=8;ii.style.width='200px';
    const sb=el('button','btn',T('QIDIRISH'));sb.type='button';sb.onclick=()=>{const v=parseInt(ii.value,10);if(v>0){S.found=undefined;send({t:'find',id:v})}};
    ar.append(ii,sb);b.appendChild(ar);
    if(S.found===null)b.appendChild(el('p','note','BUNDAY ID TOPILMADI'));
    else if(S.found){const f=S.found;const bt=el('button','btn',T('QO\'SHISH'));bt.type='button';bt.onclick=()=>send({t:'fadd',id:f.id});b.appendChild(row(f,bt,'ID '+f.id+' · '+f.rating+' ★'))}
    const fl=S.fl;
    if(!fl){b.appendChild(el('p','note','YUKLANMOQDA...'));return}
    if(fl.reqs.length){b.appendChild(el('div','pf-h','SO\'ROVLAR'));
      fl.reqs.forEach(p=>{const w=el('div','pf-btns');const y=el('button','btn','✓');y.type='button';y.onclick=()=>send({t:'fans',id:p.id,ok:true});const n=el('button','btn','✕');n.type='button';n.onclick=()=>send({t:'fans',id:p.id,ok:false});w.append(y,n);b.appendChild(row(p,w))})}
    b.appendChild(el('div','pf-h','DO\'STLARIM ('+fl.friends.length+')'));
    if(!fl.friends.length)b.appendChild(el('p','note','HALI DO\'ST YO\'Q. ID ORQALI QO\'SHING.'));
    fl.friends.forEach(p=>{const w=el('div','pf-btns');
      const iv=el('button','btn',T('CHAQIRISH'));iv.type='button';iv.onclick=()=>inviteFriend(p.id);
      const dl=el('button','btn','✕');dl.type='button';dl.onclick=()=>{send({t:'fdel',id:p.id});setTimeout(()=>send({t:'flist'}),150)};
      w.append(iv,dl);const r=row(p,w,'ID '+p.id+' · '+p.rating+' ★ · '+(p.on?'ONLAYN':'OFLAYN'));
      const dot=el('i','pf-dot'+(p.on?' on':''));r.insertBefore(dot,r.firstChild);b.appendChild(r)});
  }else if(S.tab==='cl'){
    drawClan(b);
  }else{
    const c=el('p','note','TANGALAR: '+me.coins+' ●  ·  YUTUQLAR: '+me.ach.length+' / '+Object.keys(ACH).length);b.appendChild(c);
    const g=el('div','pf-grid');
    Object.keys(ACH).forEach(k=>{const has=me.ach.includes(k);const d=el('div','pf-card '+(has?'got':'lock'));d.appendChild(el('b','',(has?'✔ ':'')+ACH[k][0]));d.appendChild(el('div','',ACH[k][1]));d.appendChild(el('div','','+'+ACH[k][2]+' ●'));g.appendChild(d)});
    b.appendChild(g);
    b.appendChild(el('div','pf-h','HAR BIR G\'ALABA: +25 TANGA (SERIYA BONUSI +50 GACHA) · MAG\'LUBIYAT: +5 TANGA'));
  }
}
function drawClan(b){
  const me=S.me;
  if(S.ci){
    const c=S.ci;
    const bk=el('button','btn',T('ORQAGA'));bk.type='button';bk.onclick=()=>{S.ci=null;draw()};b.appendChild(bk);
    b.appendChild(el('div','pf-h','['+c.tag+'] '+c.name+' · DARAJA '+c.lvl+' · '+c.pts+' BALL · '+c.n+' A\'ZO'));
    c.members.forEach(p=>b.appendChild(row(p,el('div','r',p.rating+' ★'),(p.id===c.owner?'★ BOSHLIQ · ':'')+'ID '+p.id)));
    return;
  }
  if(me.clan){
    const my=S.cl&&S.cl.mine;
    b.appendChild(el('p','note','SIZ ['+me.clan+'] KLANIDASIZ'+(my?' · '+my.name+' · '+my.pts+' BALL · '+my.n+' A\'ZO':'')));
    const w=el('div','pf-btns');
    const o=el('button','btn',T('KLAN A\'ZOLARI'));o.type='button';o.onclick=()=>send({t:'cinfo',tag:me.clan});
    const lv=el('button','btn',T('KLANDAN CHIQISH'));lv.type='button';lv.onclick=()=>{send({t:'cleave'});setTimeout(()=>send({t:'clist'}),200)};
    w.append(o,lv);b.appendChild(w);
    b.appendChild(el('p','note','Klanning har bir a\'zosi g\'alaba qozonsa, klanga +10 ball qo\'shiladi.'));
  }else{
    const w=el('div','pf-btns');
    const nm=el('input','pf-in');nm.placeholder='KLAN NOMI';nm.maxLength=16;nm.style.width='260px';
    const tg=el('input','pf-in');tg.placeholder='TEG';tg.maxLength=4;tg.style.cssText='width:120px;text-transform:uppercase';
    const cr=el('button','btn',T('KLAN YARATISH'));cr.type='button';cr.onclick=()=>send({t:'ccreate',name:nm.value,tag:tg.value});
    w.append(nm,tg,cr);b.appendChild(w);
  }
  b.appendChild(el('div','pf-h','ENG KUCHLI KLANLAR'));
  const cl=S.cl;if(!cl){b.appendChild(el('p','note','YUKLANMOQDA...'));return}
  if(!cl.list.length)b.appendChild(el('p','note','HALI KLAN YO\'Q. BIRINCHI BO\'LIB YARATING!'));
  cl.list.forEach((c,i)=>{
    const r=el('div','pf-row');r.appendChild(el('b','','#'+(i+1)));
    const n=el('div','n','['+c.tag+'] '+c.name);n.appendChild(el('small','',c.n+' A\'ZO · '+c.pts+' BALL'));r.appendChild(n);
    const v=el('button','btn',T('KO\'RISH'));v.type='button';v.onclick=()=>send({t:'cinfo',tag:c.tag});r.appendChild(v);
    if(!me.clan){const j=el('button','btn',T('QO\'SHILISH'));j.type='button';j.onclick=()=>send({t:'cjoin',tag:c.tag});r.appendChild(j)}
    b.appendChild(r);
  });
}
function inviteFriend(id){
  if(Net.room){send({t:'invite',id});return}
  Net.open();const cb=$('on-create');if(cb)cb.click();
  let n=0;const iv=setInterval(()=>{if(Net.room){clearInterval(iv);send({t:'invite',id})}else if(++n>40)clearInterval(iv)},150);
}

$('pf-back').onclick=()=>Social.close();
window.Social={
  open(){
    show('profile');S.tab='prof';draw();
    Net.connect(ok=>{
      if(!ok){note('SERVERGA ULANIB BO\'LMADI');return}
      if(S.ws!==Net.ws)Net.onOpen();   /* bu ulanishda hali kirilmagan bo'lsa */
    });
  },
  close(){Snd.play('back');show('title')}
};
})();

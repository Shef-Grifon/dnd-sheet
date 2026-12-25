/* ===== Круг 13: значки вместо эмодзи и вывод многострочных текстов справочника ===== */
function catIC(n){ return typeof ic==='function'?ic(n):''; }
function catPhb(n){ const M=window.CATPHB||{}; n=String(n||'').trim(); if(M[n]) return M[n]; const nl=n.toLowerCase(), ka=Object.keys(M).find(k=>(M[k].a||[]).some(a=>a.toLowerCase()===nl)); if(ka) return M[ka]; const b=n.replace(/\s*\(происхождение\)$/,''); if(M[b]) return M[b]; if(M[b+' (происхождение)']) return M[b+' (происхождение)']; const l=b.toLowerCase(); const k=Object.keys(M).find(k=>k.toLowerCase()===l||k.toLowerCase().replace(/\s*\(происхождение\)$/,'')===l||(M[k].a||[]).some(a=>a.toLowerCase()===l)||String(M[k].dsu||'').toLowerCase()===l); return k?M[k]:null; }
/* предыстория PHB: строки + что даёт её черта */
/* круг 18: запись предыстории (у Р2 предыстория может называться как черта — «Мастеровой»): сначала ищем запись с «Предыстория.», в т. ч. по старым именам NAME_REV */
function catPhbBgRec(n){ const M=window.CATPHB||{}; n=String(n||'').trim(); const C=[n].concat((typeof NAME_REV!=='undefined'&&NAME_REV[n])||[]); for(const c of C){ const r=M[c]; if(r&&/^Предыстори/.test(r.h||r.d||'')) return r; } for(const c of C){ const cl=c.toLowerCase(); const k=Object.keys(M).find(k=>/^Предыстори/.test(M[k].h||M[k].d||'')&&(k.toLowerCase()===cl||(M[k].a||[]).some(a=>a.toLowerCase()===cl))); if(k) return M[k]; } return null; }
function catPhbBg(n,feat){ const x=catPhbBgRec(n)||catPhb(n); if(!x) return null; const nm=(x.f.find(f=>f[0]==='Черта')||[])[1]||feat||''; const nm2=String(nm).replace(/[«».]/g,'').trim(); const fk=(/\(/.test(nm2)?null:catPhb(nm2+' (происхождение)'))||catPhb(nm2); let t=x.d; if(fk&&fk!==x) t+='\nЧто даёт черта '+(fk._k?'«'+fk._k.replace(/\s*\(происхождение\)$/,'')+'»':String(nm).replace(/\.$/,''))+': '+fk.f.map(f=>f[0]+(/[.!?]$/.test(f[0])?'':'.')+' '+f[1]).join(' '); return t+'\nИсточник текста: '+x.src+'.'; }
/* «Название. Текст» по строкам → абзацы с жирным названием (тексты cat/r4.json, построчно) */
function catFmt(d){ const e=typeof esc==='function'?esc:(x=>String(x)); const L=String(d||'').split('\n').filter(x=>x.trim());
  return L.map((l,i)=>{ const m=l.match(/^([^.!?:]{1,70}?[.!?])\s(.*)$/); return '<p style="margin:0 0 6px">'+(m&&i>0?'<b>'+e(m[1])+'</b> '+e(m[2]):i===0&&L.length>1?'<span class="muted">'+e(l)+'</span>':e(l))+'</p>'; }).join(''); }
/* Полный каталог next.dnd.su (заполняется ночным агентом-каталогизатором): cat/*.json — название, цифры, своё короткое описание, путь на dnd.su. Подключение к справочнику — в этом файле.
   cat/items.json — магические предметы, cat/gear.json — снаряжение: {n, en, p (путь), k (вид), r (редкость; несколько — через запятую), a («настройка …» или ""), c (цена, зм), cs (цена строкой, если их несколько), w (вес, фнт), d (наше описание)}.
   Записи, которых ещё нет в приложении, добавляются: магические — в MAGIC_ITEMS (раздел «Магические предметы», поиск, «Добавить себе»), снаряжение — в ITEMS. Существующие не дублируются (сравнение по нормализованному названию и по пути на dnd.su). */
const CATX={items:[],gear:[],byName:{},added:{items:0,gear:0},skipped:[],done:false,p:null};
/* Р7, V1-51: названия книг по-русски (как srcRu в наборе заклинаний) */
const BOOK_RU=[[/^Player.s Handbook 2024$/,'Книга игрока 2024'],[/^Monster Manual 2024$/,'Бестиарий 2024 (Monster Manual)'],[/^(Eberron: )?Forge of the Artificer$/,'Эберрон: Кузница изобретателя'],[/^(Forgotten Realms: )?Heroes of Faer[uû]n$/,'Герои Забытых королевств']];
function bookRu(t){ const m=BOOK_RU.find(x=>x[0].test(t)); return m?m[1]:t; }
function bookRuAll(o){ (function w(x){ if(!x||typeof x!=='object') return; if(typeof x.src==='string') x.src=bookRu(x.src); Object.values(x).forEach(v=>{ if(v&&typeof v==='object') w(v); }); })(o); return o; }
(function(){
  const N=s=>typeof dsuN==='function'?dsuN(s):String(s||'').toLowerCase().replace(/ё/g,'е').replace(/\(.*?\)|\[.*?\]/g,' ').replace(/[«»"'’]/g,'').replace(/\s+/g,' ').trim();
  const N2=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[«»"'’]/g,'').replace(/[()\[\]]/g,' ').replace(/\s+/g,' ').trim(); /* с уточнением в скобках: «Камень Айун (защита)» ≠ «Камень Айун» */
  const RAW=s=>String(s||'').toLowerCase().replace(/ё/g,'е').trim();
  const RAR_X=['Обычный','Необычный','Редкий','Очень редкий','Легендарный','Артефакт'];
  const capR=r=>({'обычный':'Обычный','необычный':'Необычный','редкий':'Редкий','очень редкий':'Очень редкий','легендарный':'Легендарный','артефакт':'Артефакт'})[r]||'';
  /* вид предмета → тип в MAGIC_ITEMS (как в ref.js) */
  const KIND={'зелье':'зелье','свиток':'свиток','оружие':'оружие','доспех':'доспех','щит':'щит','кольцо':'кольцо','жезл':'жезл','волшебная палочка':'волшебная палочка','палочка':'волшебная палочка','посох':'посох','чудесный предмет':'чудесный предмет'};
  const TY={'зелье':'Зелья','свиток':'Свитки','оружие':'Оружие','доспех':'Доспехи','щит':'Щиты','кольцо':'Кольца','жезл':'Жезлы','волшебная палочка':'Палочки','посох':'Посохи','фокусировка':'Фокусировки','чудесный предмет':'Чудесные предметы'};
  const rarList=x=>{ const L=String(x.r||'').split(/\s*[,–—]\s*|\s+или\s+/).map(s=>capR(s.trim().toLowerCase())).filter(Boolean); return [...new Set(L)].sort((a,b)=>RAR_X.indexOf(a)-RAR_X.indexOf(b)); };
  const rarTxt=x=>{ const L=rarList(x); if(!L.length) return 'Редкость варьируется'; return L.length>1?L[0]+'–'+L[L.length-1].toLowerCase():L[0]; };
  const money=c=>c==null?'':(typeof costTxt==='function'?costTxt(c):c+' зм');
  const wt=w=>w==null||w===0?'':' Вес '+String(w).replace('.',',')+' фнт.';
  function pathOf(names){ try{ const u=typeof dsuFind==='function'&&dsuFind(names); return u?String(u).replace(/^https?:\/\/next\.dnd\.su/,'').replace(/\/$/,''):''; }catch(e){ return ''; } }
  const P=p=>String(p||'').replace(/\/$/,'');
  function setLink(name,p){ if(typeof DSU_RAW==='undefined'||!p) return; const k=RAW(name); const cur=DSU_RAW[k]; const curIsOther=cur&&CATX.items.concat(CATX.gear).some(y=>P(y.p)===P(cur)&&RAW(y.n)!==k); /* общая страница вместо точной — уточнить */
    if((!cur&&P(pathOf([name]))!==P(p))||curIsOther) DSU_RAW[k]=p; }
  function merge(items,gear){
    CATX.items=items; CATX.gear=gear; items.forEach(x=>{ CATX.byName[x.n]=x; }); gear.forEach(x=>{ if(!CATX.byName[x.n]) CATX.byName[x.n]=x; });
    /* --- магические предметы --- */
    const app=MAGIC_ITEMS.slice(), appP=new Map(app.map(m=>[P(pathOf([m[0]])),m]).filter(e=>e[0]));
    const haveN=new Set(app.map(m=>N2(m[0]))), looseN=new Set(app.map(m=>N(m[0]))), haveP=new Set(appP.keys());
    items.forEach(x=>{
      const nn=N2(x.n), dup=haveN.has(nn)||(!/[(]/.test(x.n)&&looseN.has(N(x.n)))||haveP.has(P(x.p));
      if(dup){ /* уже есть в приложении — дополнить ценой и ссылкой */
        const m=app.find(y=>N2(y[0])===nn)||app.find(y=>N(y[0])===N(x.n))||appP.get(P(x.p));
        if(m){ if(typeof MI_PRICE!=='undefined'&&!MI_PRICE[m[0]]&&x.c!=null) MI_PRICE[m[0]]=money(x.c); if(!CATX.byName[m[0]]) CATX.byName[m[0]]=Object.assign({},x,{n:m[0],old:1}); }
        CATX.skipped.push(x.n); return; }
      haveN.add(nn);
      const k=KIND[x.k]||'чудесный предмет';
      const sub=rarTxt(x)+(x.a?', '+x.a:'');
      MAGIC_ITEMS.push([x.n,sub,k,String(x.d||'')+wt(x.w)]);
      if(typeof MI_PRICE!=='undefined'&&!MI_PRICE[x.n]&&(x.c!=null||x.cs)) MI_PRICE[x.n]=x.c!=null?money(x.c):x.cs;
      setLink(x.n,x.p); CATX.added.items++; });
    /* --- снаряжение --- */
    const GRP={'Предмет снаряжения':'Снаряжение','Набор снаряжения':'Наборы снаряжения','Заклинательная фокусировка':'Фокусировки','Боеприпас':'Боеприпасы'};
    const names=[].concat(Object.values(ITEMS).flat().map(x=>x[0]),typeof WEAPONS!=='undefined'?WEAPONS.map(w=>w[0]):[],typeof ARMOR!=='undefined'?Object.values(ARMOR).map(a=>a[0]):[],typeof TOOLS!=='undefined'?TOOLS.map(t=>t[0]):[],
      typeof TOOL_ALIAS!=='undefined'?Object.keys(TOOL_ALIAS):[],typeof WEAPON_ALIAS!=='undefined'?Object.keys(WEAPON_ALIAS):[],['Щит'],MAGIC_ITEMS.map(m=>m[0]));
    const gN=new Set(names.map(N2)), gL=new Set(names.map(N).concat(names.map(n=>(String(n).match(/\(([^)]+)\)/)||[])[1]).filter(Boolean).map(N))), gP=new Set(names.map(n=>P(pathOf([n]))).filter(Boolean));
    gear.forEach(x=>{ const nn=N2(x.n); if(gN.has(nn)||gL.has(N(x.n))||gP.has(P(x.p))){ CATX.skipped.push(x.n); return; }
      if(/оружие|доспех|щит/.test(x.k)||x.c==null&&/203-ammunition/.test(x.p)||/285-sprig-of-mistletoe/.test(x.p)){ CATX.skipped.push(x.n); return; } /* оружие и доспехи — в своих разделах */
      gN.add(nn); gL.add(N(x.n)); gP.add(P(x.p)); const g=x.k==='инструмент'?'Инструменты':GRP[x.g]||'Снаряжение';
      ITEMS[g]=ITEMS[g]||[]; ITEMS[g].push([x.n,String(x.d||'')+wt(x.w),x.c==null?'':x.c]); setLink(x.n,x.p); CATX.added.gear++; });
    if(typeof REF_IDX!=='undefined') REF_IDX=null;
    if(typeof INFO_CACHE!=='undefined') for(const k in INFO_CACHE) delete INFO_CACHE[k];
    /* F5-7: у одноимённых записей в byName — вариант с ценой; у общих записей на несколько редкостей — цена по каждой редкости */
    try{ const priced={}; CATX.items.forEach(x=>{ if(x.c!=null) priced[RAW(x.n)]=x; });
      Object.keys(CATX.byName).forEach(k=>{ const x=CATX.byName[k], q=priced[RAW(k)]; if(x&&x.c==null&&q&&q!==x){ CATX.byName[k]={...q,old:x.old}; } });
      CATX.items=CATX.items.filter(x=>!(x.c==null&&priced[RAW(x.n)]&&priced[RAW(x.n)]!==x));
      const RP=typeof MI_RAR_PRICE!=='undefined'?MI_RAR_PRICE:{};
      CATX.items.forEach(x=>{ const r=rarList(x); if(x.c==null&&!x.cs&&r.length>1&&!MI_PRICE[x.n]&&r.every(z=>RP[z])) MI_PRICE[x.n]=r.map((z,i)=>(i?z.toLowerCase():z)+' — '+RP[z]).join(', ')+' (по редкости варианта)'; });
    }catch(e){ console.warn('catalog prices',e); }
    CATX.done=true; }
  function waitDsu(ms){ return new Promise(res=>{ const t0=Date.now(); (function f(){ if((typeof DSU!=='undefined'&&DSU)||Date.now()-t0>ms) res(); else setTimeout(f,100); })(); }); }
  function load(){ if(CATX.p) return CATX.p;
    CATX.p=Promise.all([fetch('cat/items.json').then(r=>r.json()).catch(()=>[]),fetch('cat/gear.json').then(r=>r.json()).catch(()=>[]),waitDsu(4000)])
      .then(([a,b])=>{ try{ (a||[]).forEach(x=>{ ['d','t'].forEach(k=>{ if(typeof x[k]==='string') x[k]=x[k].replace(/(^|[\s(—|:\/])-(\d)/g,'$1−$2'); }); }); /* Р4, V4-10: минус вместо дефиса */ merge(a||[],b||[]); }catch(e){ console.warn('catalog',e); CATX.done=true; } }); return CATX.p; }
  window.catxLoad=load;
  /* разделы справочника ждут загрузки каталога */
  const wrap=name=>{ const f=window[name]; if(typeof f!=='function') return; window[name]=function(){ const a=arguments; if(CATX.done) return f.apply(this,a); load().then(()=>window[name].apply(this,a)); }; };
  ['openMagicItems','openGearRef'].forEach(wrap);
  /* список «Магические предметы»: редкость «Артефакт», щиты, англ. названия, сортировка по расширенной шкале */
  if(typeof refView==='function'){ const _rv=refView; refView=function(cfg){
    if(cfg&&/Магические предметы/.test(cfg.title||'')&&Array.isArray(cfg.items)){
      cfg.items.forEach(it=>{ const x=CATX.byName[it.n]; if(!x) return; if(x.en) it.en=x.en; const r=rarList(x); if(r.length&&!x.old) it.t.r=r; else if(r.includes('Артефакт')) it.t.r=r;
        if(!x.old&&TY[KIND[x.k]||x.k]) it.t.ty=TY[KIND[x.k]||x.k]; });
      (cfg.filters||[]).forEach(f=>{ if(f.key==='r') f.values=RAR_X.slice(); if(f.key==='ty'){ const s=new Set(f.values); cfg.items.forEach(it=>it.t.ty&&s.add(it.t.ty)); f.values=[...s]; } });
      (cfg.sorts||[]).forEach((s,i)=>{ if(s[0]==='rar') cfg.sorts[i]=['rar','по редкости',(a,b)=>((RAR_X.indexOf(a.t.r[0])+1||99)-(RAR_X.indexOf(b.t.r[0])+1||99)),it=>it.t.r[0]||'Редкость варьируется']; }); }
    return _rv.apply(this,[cfg].concat(Array.prototype.slice.call(arguments,1))); }; }
  /* общий поиск: английские названия как синонимы */
  if(typeof refIdxBuild==='function'){ const _ib=refIdxBuild; refIdxBuild=function(){ const L=_ib.apply(this,arguments); try{ (L||[]).forEach(e=>{ if((e.k==='magic'||e.k==='gear')&&CATX.byName[e.t]?.en){ e.a=(e.a||[]).concat([CATX.byName[e.t].en]); } }); }catch(e){} return L; }; }
  /* «Добавить себе»: цена из каталога в «Предметы и сокровища» */
  if(typeof addCatItem==='function'){ const _ac=addCatItem; addCatItem=function(n){ const r=_ac.apply(this,arguments); try{ const x=CATX.byName[n]; const e=(C.ui.loot||[]).find(y=>y.n===n); if(x&&e&&(e.price===''||e.price==null)&&x.c!=null){ e.price=String(x.c); save(); renderItems(); applyCollapse(); } }catch(e){} return r; }; }
  /* ленивая загрузка: после старта, когда браузер свободен, или при первом поиске */
  const idle=window.requestIdleCallback||(f=>setTimeout(f,1500)); idle(()=>load(),{timeout:4000});
})();
/* ===== Круг 2: бестиарий next.dnd.su (cat/best.json) — существа, которых нет в creatures.json ===== */
(function(){
  if(typeof CR==='undefined'||typeof statBlock!=='function') return;
  const BX={added:0,skipped:[],done:false,p:null,f:{type:'',size:'',cr:'',src:''}}; window.CATB=BX;
  const SZ=['Крошечный','Маленький','Средний','Большой','Огромный','Громадный'];
  const low=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[«»"]/g,'').replace(/\s+/g,' ').trim();
  const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
  const url=p=>'https://next.dnd.su'+String(p||'').replace(/\/$/,'')+'/';
  function toCr(x){ return {id:'nd-'+String(x.p).split('/').pop(),n:x.n,en:x.en,type:x.type,size:x.size,cr:x.cr,ac:x.ac,hp:x.hp,hd:x.hd||'',spd:x.sp&&Object.keys(x.sp).length?x.sp:{walk:0},hover:!!x.hov,
    ab:x.st&&x.st.length===6?x.st:[10,10,10,10,10,10],sk:x.sk||{},pp:x.pp||10,dv:x.dv||0,bs:x.bs||0,ts:x.ts||0,tr:x.tr||[],act:x.act||[],special:false,cat:x}; }
  function mergeB(arr){
    const byEn=new Map(), byN=new Map(); CR.forEach(c=>{ if(c.en) byEn.set(low(c.en),c); byN.set(low(c.n),c); });
    arr.forEach(x=>{ const old=byEn.get(low(x.en))||byN.get(low(x.n));
      if(old){ if(!old.cat){ old.catp=x.p; if(!old.sizeX) old.sizeX=x.size; if(x.om) old.catom=x; } BX.skipped.push(x.n); return; }
      const c=toCr(x); CR.push(c); byEn.set(low(x.en),c); byN.set(low(x.n),c); BX.added++; });
    if(typeof REF_IDX!=='undefined') REF_IDX=null; BX.done=true;
    try{ if(typeof C!=='undefined'&&C){ renderFeats(); renderFight(); wildBanner(); applyCollapse(); } }catch(e){} }
  const waitCr=ms=>new Promise(res=>{ const t0=Date.now(); (function w(){ if(CR.length||Date.now()-t0>ms) return res(); setTimeout(w,150); })(); });
  function loadB(){ if(BX.p) return BX.p;
    BX.p=Promise.all([fetch('cat/best.json').then(r=>r.json()).then(bookRuAll).catch(()=>[]),waitCr(10000)]).then(([a])=>{ try{ mergeB(a||[]); }catch(e){ console.warn('catalog best',e); BX.done=true; } }); return BX.p; }
  window.catbLoad=loadB;
  /* фильтры по типу, размеру и ПО в окне бестиария */
  const crKey=c=>CRS(c.cr);
  const sizesOf=c=>String(c.cat?.size||c.sizeX||c.size||'').split(/\s+или\s+/).map(cap);
  const typeOf=c=>low(c.type).replace(/\s*\(.*$/,'');
  const okF=c=>(!BX.f.type||typeOf(c)===BX.f.type)&&(!BX.f.size||sizesOf(c).includes(BX.f.size))&&(!BX.f.cr||crKey(c)===BX.f.cr)&&(!BX.f.src||(BX.f.src==='World of Warcraft')===isWow(c));
  const _ob=window.openBest; window.openBest=function(mode){ const r=_ob.apply(this,arguments);
    try{ const bl=document.getElementById('blist'); if(bl&&!document.getElementById('bxf')){
      const pool=CR.filter(c=>(mode||'view')!=='wild'||c.type==='зверь');
      const types=[...new Set(pool.map(typeOf))].filter(Boolean).sort((a,b)=>a.localeCompare(b,'ru'));
      const sizes=SZ.filter(s=>pool.some(c=>sizesOf(c).includes(s)));
      const crs=[...new Set(pool.map(c=>c.cr))].sort((a,b)=>a-b).map(CRS);
      ['type','size','cr'].forEach(k=>{ const v=BX.f[k]; if(v&&!(k==='type'?types:k==='size'?sizes:crs).includes(v)) BX.f[k]=''; }); const srcs=['Официальные D&D','World of Warcraft'];
      const sel=(k,lbl,vals,show)=>'<select data-bxf="'+k+'" style="flex:1 1 calc(50% - 6px);min-width:0" onchange="CATB.f.'+k+'=this.value;bestList()"><option value="">'+lbl+'</option>'+vals.map(v=>'<option value="'+esc(v)+'"'+(BX.f[k]===v?' selected':'')+'>'+esc(show?show(v):v)+'</option>').join('')+'</select>';
      bl.insertAdjacentHTML('beforebegin','<div id="bxf" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">'+sel('type','Тип',types,cap)+sel('size','Размер',sizes)+sel('cr','ПО',crs,v=>'ПО '+v)+sel('src','Источник',srcs)+'</div><div id="bxn" class="muted" style="font-size:0.70588rem;margin-top:4px"></div>'); bestList(); } }catch(e){ console.warn(e); }
    return r; };
  /* существа из World of Warcraft: пометка источника; в Диком облике — не «Подходят», а ⚠ (выбрать вручную можно) */
  const isWow=c=>!!(c&&c.cat&&c.cat.wow);
  const markWow=()=>{ document.querySelectorAll('#blist .pkrow').forEach(r=>{ const b=r.querySelector('.pkbody'); const m=/BQ\.open\['([^']+)'\]/.exec(b?.getAttribute('onclick')||''); const c=m&&crById(m[1]); if(!isWow(c)) return;
    const bb=b.querySelector('b'), sm=b.querySelector('small'); if(BQ.mode==='wild'&&bb&&!/⚠/.test(bb.textContent)) bb.textContent+=' ⚠'; if(sm&&!/Warcraft/.test(sm.textContent)) sm.textContent+=' · Warcraft'; }); };
  const _bl=window.bestList; window.bestList=function(){ const all=CR; const on=BX.f.type||BX.f.size||BX.f.cr||BX.f.src; let L=on?all.filter(okF):all; if(BQ.f==='ok') L=L.filter(c=>!isWow(c)); if(L!==all) CR=L;
    try{ return _bl.apply(this,arguments); } finally{ CR=all; try{ markWow(); }catch(e){} const n=document.getElementById('bxn'); if(n){ const k=document.querySelectorAll('#blist .pkrow').length; { const all0=all.filter(c=>BQ.mode!=='wild'||c.type==='зверь').length; n.textContent='Найдено: '+k+(k<all0?' из '+all0:''); } } } };
  /* карточка: наше описание, доп. строки и ссылка на dnd.su */
  const _sb=window.statBlock; window.statBlock=function(c){ let h; try{ h=(c&&c.catom)?_sb.call(this,Object.assign({},c,{tr:c.catom.tr||[],act:c.catom.act||[]})):_sb.apply(this,arguments); }catch(e){ h=_sb.apply(this,arguments); }
    /* круг 13: без сокращений в карточке */
    try{ const x=c&&c.cat;
    if(x){ const row=(l,v)=>v?'<div><b>'+l+'</b> '+esc(v)+'</div>':'';
      const ext=(x.d?'<p class="muted" style="margin:4px 0">'+esc(x.d)+'</p>':'')+row('Мировоззрение',x.al)+(x.npc?row('Роль','именной неигровой персонаж (НИП)'):'')+row('Спасброски',x.sv)+row('Уязвимости',x.vul)+row('Сопротивления',x.res)+row('Иммунитеты',x.imm)+row('Языки',x.lang)+row('Источник',x.src?(x.wow?'World of Warcraft (не официальная D&D — решение о составе за пользователем)':x.src):'')+
        '<div><b>Опыт</b> '+(x.xp||0)+' · <b>Бонус владения</b> +'+(x.pb||2)+(x.leg?' · <b>Легендарных действий</b> '+x.leg:'')+'</div>';
      h=h.replace(/(<div class="sbab">[\s\S]*?<\/div>)/,'$1'+ext);
      if(x.tsv&&!/истинное зрение/.test(h)) h=h.replace('пасс. Восприятие','истинное зрение '+x.tsv+' футов, пасс. Восприятие');
      if(x.size&&x.size!==c.size) h=h.replace('<div class="muted">'+c.size+' ','<div class="muted">'+esc(x.size)+' ');
      h=h.replace(/<div class="muted" style="font-size:0.64706rem">SRD 5\.2, CC-BY-4\.0<\/div>/,'<div class="muted" style="font-size:0.64706rem">'+(x.om?'Текст особенностей и действий: SRD 5.2.1 (CC BY 4.0), перевод OmnisGM (термины приведены к единым); числа по next.dnd.su. ':'Числа по next.dnd.su; особенности — кратким пересказом, полный текст по ссылке. ')+'<a class="btn dsulink" data-exact="1" href="'+url(x.p)+'" target="_blank" rel="noopener">Подробнее на dnd.su '+catIC('right')+'</a></div>'); }
    else if(c&&c.catp&&!/dnd\.su/.test(h)) h=(c.catom?h.replace('SRD 5.2, CC-BY-4.0','SRD 5.2.1, CC BY 4.0; текст действий — перевод OmnisGM'):h).replace(/<\/div>$/,'<div style="font-size:0.64706rem"><a class="btn dsulink" data-exact="1" href="'+url(c.catp)+'" target="_blank" rel="noopener">Подробнее на dnd.su '+catIC('right')+'</a></div></div>'); }catch(e){}
    /* круг 13: без сокращений в карточке */
    try{ h=h.replace(/пасс\. Восприятие/g,'пассивное Восприятие').replace(/(\d+) фт\.?(?![а-яё])/g,'$1 футов').replace(/(\d+)d(\d+)/g,'$1к$2').replace(/<b>БВ<\/b>/g,'<b>Бонус владения</b>'); }catch(e){}
    return h; };
  /* окна бестиария и превращения ждут загрузки */
  ['openBest','wildPick','crShow'].forEach(name=>{ const f=window[name]; if(typeof f!=='function') return;
    window[name]=function(){ const a=arguments; if(BX.done) return f.apply(this,a); loadB().then(()=>f.apply(this,a)); }; });
  const idle=window.requestIdleCallback||(f=>setTimeout(f,1500)); idle(()=>loadB(),{timeout:5000});
})();
/* ===== Круг 3: заклинания next.dnd.su, которых нет в spells.json / spells-phb.json (cat/spells.json, формат LSS) ===== */
(function(){
  if(typeof CAT==='undefined') return;
  const SX={added:0,done:false,p:null}; window.CATS=SX;
  const waitCat=ms=>new Promise(res=>{ const t0=Date.now(); (function w(){ if(Object.keys(CAT).length||Date.now()-t0>ms) return res(); setTimeout(w,150); })(); });
  function loadS(){ if(SX.p) return SX.p;
    SX.p=Promise.all([fetch('cat/spells.json').then(r=>r.json()).catch(()=>({})),waitCat(12000)]).then(([o])=>{ try{
      Object.entries(o||{}).forEach(([id,x])=>{ if(!CAT[id]){ CAT[id]=x; SX.added++; } });
      if(typeof EN2ID!=='undefined') EN2ID=null; SX.done=true;
      if(typeof C!=='undefined'&&C&&typeof render==='function'&&((C.lss?.spells?.prepared||[]).concat(C.lss?.spells?.book||[]).some(id=>String(id).startsWith('nd:')))) render();
    }catch(e){ console.warn('catalog spells',e); SX.done=true; } }); return SX.p; }
  window.catsLoad=loadS;
  const idle=window.requestIdleCallback||(f=>setTimeout(f,1500)); idle(()=>loadS(),{timeout:5000});
})();
/* ===== F5-6: ссылки next.dnd.su для терминов глоссария без точной страницы ===== */
(function(){ const add=()=>{ if(typeof DSU_RAW==='undefined') return false;
  const M={'сл':'/glossary/difficulty-class/','мод.':'/glossary/ability-score-and-modifier/','сил, лов, тел, инт, мдр, хар':'/glossary/ability-score-and-modifier/','ко / до':'/glossary/short-rest/',
    'фт':'/glossary/speed/','круг':'/mechanics/spellcasting#level','в, с, м':'/mechanics/spellcasting#components','компетентность (экспертность)':'/glossary/expertise/','экспертиза (компетентность, экспертность)':'/glossary/expertise/','экспертиза':'/glossary/expertise/','к20':'/glossary/d20-test/',
    /* неверные или пустые ссылки у черт, стилей и предысторий приложения */
    'сокрушитель':'/feats/326-crusher','артист':'/backgrounds/895-entertainer','дворянин':'/backgrounds/901-noble','странник':'/backgrounds/906-wayfarer',
    'слепой бой':'/feats/364-blind-fighting','бой большим оружием':'/feats/367-great-weapon-fighting','метательное оружие':'/feats/370-thrown-weapon-fighting','бой двумя оружиями':'/feats/371-two-weapon-fighting','бой без оружия':'/feats/372-unarmed-fighting'};
  const FORCE=['сокрушитель','артист','дворянин'];
  if(typeof GLOSS2!=='undefined') GLOSS2.forEach(g=>{ if(/^Мастерство: /.test(g[0])) M[g[0].toLowerCase().replace(/ё/g,'е')]='/glossary/weapon/'; });
  Object.entries(M).forEach(([k,v])=>{ if(!DSU_RAW[k]||FORCE.includes(k)) DSU_RAW[k]=v; }); return true; };
  if(!add()){ let n=0; const t=setInterval(()=>{ if(add()||++n>40) clearInterval(t); },250); } })();
/* ===== Круг 4: черты, предыстории, виды и термины глоссария next.dnd.su (cat/r4.json) — в поиск и справочник ===== */
(function(){
  const RX={d:null,p:null,done:false}; window.CATR=RX;
  const U=p=>'https://next.dnd.su'+String(p||'').replace(/\/$/,'')+(String(p).includes('#')?'':'/');
  const low=s=>String(s||'').toLowerCase().replace(/ё/g,'е').trim();
  function loadR(){ if(RX.p) return RX.p; RX.p=Promise.all([fetch('cat/r4.json').then(r=>r.json()).then(bookRuAll).catch(()=>null),fetch('cat/phb.json').then(r=>r.json()).catch(()=>null)]).then(([d,ph])=>{ RX.phb=(ph&&ph.items)||{}; Object.keys(RX.phb).forEach(k=>{ try{ Object.defineProperty(RX.phb[k],'_k',{value:k,enumerable:false}); }catch(e){} }); window.CATPHB=RX.phb; RX.d=d||{feats:[],bgs:[],species:[],gloss:[]}; RX.done=true; if(typeof REF_IDX!=='undefined') REF_IDX=null; }); return RX.p; }
  window.catrLoad=loadR;
  const KIND={feats:'Черта',bgs:'Предыстория',species:'Вид',gloss:'Глоссарий',gl2:'Глоссарий'};
  const subOf=(k,x)=>k==='feats'?(x.cat||'Черта'):KIND[k];
  const srcTxt=x=>x.src?(x.wow?'World of Warcraft (не официальная D&D)':x.src):'';
  /* поиск */
  if(typeof refIdxBuild==='function'){ const _ib=refIdxBuild; refIdxBuild=function(){ const L=_ib.apply(this,arguments); try{ if(RX.d){ const have=new Set((L||[]).map(e=>low(e.t))); const IK0=typeof INFO_KINDS!=='undefined'?INFO_KINDS:['feat']; const IKS=new Set((L||[]).filter(e=>IK0.includes(e.k)).map(e=>low(e.t)));
    try{ const addO=(n,sb,t,url,al)=>{ if(!n) return; const ln=low(n); if(IKS.has(ln)) return; IKS.add(ln); have.add(ln); refIdxAdd(L,n,sb,t,()=>refCard(n,sb,t,url||null),{k:'feat',a:al||[]}); }; if(typeof BG!=='undefined') Object.values(BG).forEach(b=>{ const x=catPhbBgRec(b[0]); const k=x&&x._k; let url=null; try{ const p=k&&window.CATU&&CATU.find(k,['bgs']); if(p) url='https://next.dnd.su'+p+'/'; }catch(e){} const nm=IKS.has(low(b[0]))?b[0]+' (предыстория)':b[0]; addO(nm,'Предыстория',catPhbBg(b[0],b[2])||'',url,[k,nm!==b[0]?b[0]:''].filter(z=>z&&z!==nm)); }); if(typeof STYLES!=='undefined') STYLES.forEach(st=>{ const x=catPhb(st[0]); addO(x&&x._k||st[0],'Боевой стиль',x?x.d+'\nИсточник текста: '+x.src+'.':st[1]); }); }catch(e2){ console.warn('catalog bg idx',e2); }
    try{ if(typeof CLS==='object'){ const REV={}; const addRev=(o,n)=>{ if(!o||!n||o===n||o==='Контрзаклинание') return; (REV[n]=REV[n]||[]).includes(o)||(REV[n]=REV[n]||[]).push(o); }; if(typeof R14_REN!=='undefined') Object.keys(R14_REN).forEach(o=>addRev(o,R14_REN[o])); if(typeof NAME_REV!=='undefined') Object.keys(NAME_REV).forEach(n=>(NAME_REV[n]||[]).forEach(o=>addRev(o,n))); const CF={}; const RU={barbarian:'Варвар',bard:'Бард',cleric:'Жрец',druid:'Друид',fighter:'Воин',monk:'Монах',paladin:'Паладин',ranger:'Следопыт',rogue:'Плут',sorcerer:'Чародей',warlock:'Колдун',wizard:'Волшебник'}; Object.keys(RU).forEach(k=>{ const c=CLS[k]; if(!c||!c.f) return; Object.keys(c.f).forEach(l=>(c.f[l]||[]).forEach(f=>{ const n=f&&f[0]; if(!n||/^Увеличение характеристик|^Подкласс|^Эпический дар/.test(n)) return; const e=CF[n]=CF[n]||{n,t:f[1]||'',w:[],k}; e.w.push(RU[k]+', '+l+' уровень'); })); }); Object.keys(RU).forEach(k=>{ const S=CLS[k]&&CLS[k].subs||{}; Object.keys(S).forEach(id=>{ const sc=S[id]; if(!sc||!sc.f) return; Object.keys(sc.f).forEach(l=>(sc.f[l]||[]).forEach(f=>{ const n=f&&f[0]; if(!n) return; const e=CF[n]=CF[n]||{n,t:f[1]||'',w:[],k}; e.w.push(sc.n+' ('+RU[k]+'), '+l+' уровень'); })); }); }); if(typeof SPEC==='object') Object.values(SPEC).forEach(sp=>(sp.tr||[]).forEach(f=>{ const n=Array.isArray(f)?f[0]:null; if(!n) return; const e=CF[n]=CF[n]||{n,t:f[1]||'',w:[],k:null,sp:1,spn:sp.n}; e.w.push('вид '+sp.n); })); const SPU=n=>{ try{ const u=typeof dsuFind==='function'&&dsuFind([n]); if(u&&/\/species\//.test(u)) return u; }catch(er){} return 'https://next.dnd.su/species/'; }; Object.values(CF).forEach(e=>{ const ln=low(e.n); if(IKS.has(ln)) return; IKS.add(ln); const sb=(e.sp?'Черта вида: ':'Умение: ')+e.w.join('; '); refIdxAdd(L,e.n,sb,e.t,()=>{ refCard(e.n,sb,e.t,e.k?'https://next.dnd.su/class/'+e.k+'/':SPU(e.spn)); const a=document.querySelector('#sheet a[href*="dnd.su"]'); if(a) a.dataset.exact='1'; },{k:'feat',a:REV[e.n]||[]}); }); } }catch(e3){ console.warn('catalog class feats idx',e3); }
    (RX.d.subs||[]).forEach(x=>refIdxAdd(L,x.n,'Подкласс: '+x.c+' · '+subSrc(x),x.d+' Умения: '+x.f.map(f=>f[0]+' — '+f[1]).join('; '),()=>openSubclassRef(x.c+'|'+x.n),{k:'feat',a:[x.s]}));
    let BB=null; ['feats','bgs','species','gloss','gl2'].forEach(k=>(RX.d[k]||[]).forEach(x=>{ if(have.has(low(x.n))&&k!=='species'){ if(k==='gl2'&&x.al){ if(!BB){ BB=new Map(); L.forEach(e=>{ const b=low(e.t).replace(/\s*\(.*$/,''); (BB.get(b)||BB.set(b,[]).get(b)).push(e); }); } (BB.get(low(x.n))||[]).forEach(e=>{ e.a=(e.a||[]).concat(x.al.split(' ')); }); } return; } if(k==='gl2') have.add(low(x.n)); const s=subOf(k,x);
      refIdxAdd(L,x.n,s+(x.wow?' · Warcraft':''),x.d,()=>refCard(x.n,s+(srcTxt(x)?' · '+srcTxt(x):''),x.d,U(x.p)),{k:(k==='gloss'||k==='gl2')?'gloss':'feat',a:(x.en?[x.en]:[]).concat(x.al?x.al.split(' '):[])}); })); } }catch(e){ console.warn('catalog r4',e); } return L; }; }
  /* список в справочнике: всё вместе с фильтрами */
  window.openOriginsRef=function(){ if(!RX.done){ loadR().then(()=>openOriginsRef()); return; }
    const items=[]; const SEC={'Черта':'/feats/','Предыстория':'/backgrounds/','Вид':'/species/'};
    /* адрес только из своего раздела сайта (черта «Мастеровой», прежде «Ремесленник», ≠ предыстория «Ремесленник») */
    const P=(n,kind,en)=>{ if(typeof dsuFind!=='function') return null; const pre=SEC[kind]||'/'; const c=[n,(kind==='Черта'?'черта ':'')+n,n+' (происхождение)',en].filter(Boolean);
      for(const x of c){ const u=dsuFind([x]); if(u&&new URL(u).pathname.startsWith(pre)) return u; } return 'https://next.dnd.su'+pre; };
    /* круг 13: полные тексты PHB (cat/phb.json): SRD — перевод LSS/OmnisGM, остальное — пересказ */
    const PHT=n=>{ const x=catPhb(n); if(!x) return null; return x.d+(x.dsu?'\nНа dnd.su называется «'+x.dsu+'».':'')+'\nИсточник текста: '+x.src+'.'; };
    const NM=n=>{ const x=catPhb(n); return x&&x._k?x._k.replace(/\s*\(происхождение\)$/,''):String(n).replace(/\s*\(происхождение\)$/,''); };
    const PHA=(n,en)=>{ const x=catPhb(n); return [en||'',x&&x.en||'',x&&x.dsu||''].concat(x&&x.a||[]).filter(Boolean).join(' '); };
    const push=(n,kind,cat,src,d,url,en)=>items.push({n,en:en||'',sub:cat+(src?' · '+src:''),t:{k:[kind],c:kind==='Черта'?[cat]:[],s:[src||'Книга игрока 2024']},h:(/\n/.test(d)?catFmt(d):'<p>'+esc(d)+'</p>')+(url?'<p><a href="'+url+'"'+(/dnd\.su\/[a-z]+\/[^/?#]/.test(url)?' data-exact="1"':'')+' target="_blank" rel="noopener">Подробнее на dnd.su '+catIC('right')+'</a></p>':'')});
    if(typeof FEATS!=='undefined') FEATS.forEach(f=>{ const n=f[0].replace(' (происхождение)',''); push(NM(f[0]),'Черта',/происхождение/.test(f[0])?'Черта происхождения':'Универсальная черта','',PHT(f[0])||f[2],P(n,'Черта'),PHA(f[0])); });
    if(typeof BOONS!=='undefined') BOONS.forEach(b=>push(NM(b[0]),'Черта','Эпический дар','',PHT(b[0])||b[1],P(b[0],'Черта'),PHA(b[0])));
    if(typeof STYLES!=='undefined') STYLES.forEach(s=>push(NM(s[0]),'Черта','Боевой стиль','',PHT(s[0])||s[1],P(s[0],'Черта'),PHA(s[0])));
    if(typeof BG!=='undefined') Object.values(BG).forEach(b=>push(NM(b[0]),'Предыстория','Предыстория','',catPhbBg(b[0],b[2])||('Черта: '+b[2]+'. Инструмент: '+b[4]+'. Снаряжение: '+b[5]+'.'),P(b[0],'Предыстория'),PHA(b[0])));
    if(typeof SPEC!=='undefined') Object.values(SPEC).forEach(s=>push(NM(s.n),'Вид','Вид','',PHT(s.n)||'Размер: '+(s.size||'')+'; скорость '+(s.spd||30)+' футов'+(s.dv?'; тёмное зрение '+s.dv+' футов':'')+'. '+(s.tr||[]).map(t=>t[0]).join(', ')+'.',P(s.n,'Вид'),PHA(s.n)));
    ['feats','bgs','species'].forEach(k=>(RX.d[k]||[]).forEach(x=>push(x.n,KIND[k],subOf(k,x),x.wow?'World of Warcraft':x.src,x.d,U(x.p),x.en)));
    const vals=f=>[...new Set(items.flatMap(i=>i.t[f]))];
    refView({title:catIC('dna')+' Черты, предыстории, виды',filters:[{key:'k',label:'Раздел',values:vals('k')},{key:'c',label:'Категория черты',values:vals('c')},{key:'s',label:'Источник',values:vals('s')}],
      sorts:[['name','по названию',(a,b)=>a.n.localeCompare(b.n,'ru'),it=>it.n[0].toUpperCase()]],items}); };
  /* классы и подклассы next.dnd.su (круг 7) */
  const subSrc=x=>x.wow?'World of Warcraft (не официальная D&D)':x.src==='Homebrew'?'Homebrew dnd.su (не официальный)':x.src==='The Pugilist Class'?'The Pugilist Class (сторонний класс)':x.src==='Dungeons of Drakkenheim'?'Dungeons of Drakkenheim (сторонняя книга)':x.src;
  const featRows=byL=>Object.keys(byL).sort((a,b)=>a-b).map(l=>'<tr><td style="white-space:nowrap;vertical-align:top;padding:4px 8px 4px 0"><b>'+l+' уровень</b></td><td style="padding:4px 0">'+byL[l].map(f=>'<div style="margin-bottom:6px"><b>'+esc(f[1])+'</b>'+(f[3]?'<div class="sbd" style="font-size:0.76471rem">'+esc(f[3]).replace(/\n+/g,'<br>')+'</div>':f[2]?' <span class="muted" style="font-size:0.70588rem">('+esc(f[2])+')</span>':'')+'</div>').join('')+'</td></tr>').join('');
  const CLRU={barbarian:'Варвар',bard:'Бард',cleric:'Жрец',druid:'Друид',fighter:'Воин',monk:'Монах',paladin:'Паладин',ranger:'Следопыт',rogue:'Плут',sorcerer:'Чародей',warlock:'Колдун',wizard:'Волшебник'};
  const baseItems=()=>{ const L=[]; try{ if(typeof CLS==='object') Object.keys(CLRU).forEach(k=>{ const c=CLS[k]; if(!c||!c.f) return; const byL={}; Object.keys(c.f).forEach(l=>(c.f[l]||[]).forEach(f=>(byL[l]=byL[l]||[]).push([+l,f[0],'',f[1]]))); L.push({c:CLRU[k],src:"Player's Handbook 2024",p:'/class/'+k,app:1,byL,hd:c.hd}); }); }catch(e){}
    (RX.d.base||[]).forEach(b=>{ const byL={}; b.f.forEach(f=>(byL[f[0]]=byL[f[0]]||[]).push([f[0],f[1],'',f[2]])); L.push({c:b.c,src:b.src,p:b.p,app:0,byL}); });
    return L.map(b=>({n:'Класс: '+b.c,en:'базовый класс умения класса '+b.c,sub:b.c+' · базовый класс · '+b.src,t:{c:[b.c],s:[b.src],a:[b.app?'Есть в приложении':'Только справочно']},
      h:(b.hd?'<p>Кость хитов: к'+b.hd+'. Подкласс выбирается на 3 уровне.</p>':'')+'<table style="width:100%;font-size:0.76471rem;border-collapse:collapse">'+featRows(b.byL)+'</table><p class="muted" style="font-size:0.70588rem">'+(b.app?'Класс есть в приложении: умения добавляются при повышении уровня.':'Класса в приложении нет — только справочно.')+' Источник: '+esc(b.src)+'.</p><p><a href="'+U(b.p)+'" target="_blank" rel="noopener">Подробнее на dnd.su '+catIC('right')+'</a></p>'})); };
  window.openSubclassRef=function(open){ if(!RX.done){ loadR().then(()=>openSubclassRef(open)); return; }
    const items=baseItems().concat((RX.d.subs||[]).map(x=>{ const byL={}; x.f.forEach(f=>(byL[f[0]]=byL[f[0]]||[]).push(f));
      const rows=featRows(byL);
      const st=x.app?'Есть в приложении: выбирается при повышении уровня до 3.':(x.c==='Артефактор'||x.c==='Кулачник'||x.c==='Рыцарь смерти')?'Класса «'+x.c+'» в приложении нет — только справочно.':'В приложении пока нет — только справочно (умения можно добавить вручную в «Умения»).';
      return {n:x.n,en:x.s+' '+x.c,sub:x.c+' · '+subSrc(x),t:{c:[x.c],s:[subSrc(x)],a:[x.app?'Есть в приложении':'Только справочно']},
        h:'<p>'+esc(x.d)+'</p><table style="width:100%;font-size:0.76471rem;border-collapse:collapse">'+rows+'</table><p class="muted" style="font-size:0.70588rem">'+st+' Источник: '+esc(subSrc(x))+'. '+(x.tx?'Текст умений: '+esc(x.tx)+'.':'Под каждым умением — пересказ механики своими словами; оригинал по ссылке.')+'</p><p><a href="'+U(x.s?String(x.p).replace(/\/$/,'')+'/'+x.s:x.p)+'"'+(x.s?' data-exact="1"':'')+' target="_blank" rel="noopener">Подробнее на dnd.su '+catIC('right')+'</a></p>'}; }));
    const vals=f=>[...new Set(items.flatMap(i=>i.t[f]))];
    if(open&&typeof RV!=='undefined'&&RV){ RV.q=''; } refView({title:catIC('shield')+' Классы и подклассы',filters:[{key:'c',label:'Класс',values:vals('c')},{key:'s',label:'Источник',values:vals('s')},{key:'a',label:'В приложении',values:vals('a')}],
      sorts:[['cls','по классу',(a,b)=>a.sub.localeCompare(b.sub,'ru')||a.n.localeCompare(b.n,'ru'),it=>it.t.c[0]],['name','по названию',(a,b)=>a.n.localeCompare(b.n,'ru'),it=>it.n[0].toUpperCase()]],items});
    if(open){ const n=String(open).split('|')[1]; RV.q=n; RV.open[n]=true; if(typeof refList2==='function') refList2(); const q=document.getElementById('rvq'); if(q) q.value=n; } };
  /* пункт меню справочника */
  if(typeof openRef==='function'){ const _or=openRef; openRef=function(){ const r=_or.apply(this,arguments); try{ const m=document.getElementById('refmenu'); if(m&&!m.querySelector('[data-origins]')) m.insertAdjacentHTML('beforeend','<div class="opt" data-origins="1"><button class="ob" onclick="REF_Q=\'\';openOriginsRef()"><b>'+catIC('dna')+' Черты, предыстории, виды</b><small>Все черты, эпические дары, боевые стили, предыстории и виды с next.dnd.su</small></button></div>'); if(m&&!m.querySelector('[data-subs]')) m.insertAdjacentHTML('beforeend','<div class="opt" data-subs="1"><button class="ob" onclick="REF_Q=\'\';openSubclassRef()"><b>'+catIC('shield')+' Классы и подклассы</b><small>Все подклассы всех классов с next.dnd.su: умения по уровням, источник</small></button></div>'); }catch(e){} return r; }; }
  /* глоссарий: недостающие термины */
  if(typeof refView==='function'){ const _rv=refView; refView=function(cfg){ try{ if(cfg&&/Глоссарий/.test(cfg.title||'')&&RX.d&&Array.isArray(cfg.items)){ const have=new Set(cfg.items.map(i=>low(i.n)));
      (RX.d.gloss||[]).concat(RX.d.gl2||[]).forEach(g=>{ if(!have.has(low(g.n))){ have.add(low(g.n)); cfg.items.push({n:g.n,en:g.en,al:g.al||'',sub:'',t:{},h:String(g.d).split('\n').filter(l=>l.trim()).map(l=>'<p style="margin:0 0 6px">'+esc(l)+'</p>').join('')+(g.src?'<p class="muted" style="font-size:0.70588rem">Источник текста: '+esc(g.src)+'.</p>':'')+'<p><a class="btn dsulink" href="'+U(g.p)+'" target="_blank" rel="noopener">Подробнее на dnd.su '+catIC('right')+'</a></p>'}); } else if(g.al){ const it=cfg.items.find(i=>low(i.n)===low(g.n)); if(it) it.al=((it.al||'')+' '+g.al).trim(); } }); } }catch(e){} return _rv.apply(this,[cfg].concat(Array.prototype.slice.call(arguments,1))); }; }
  /* поиск в списках справочника по словоформам: «обворожена» находит «Очарованный», «захвата» — «Захват» */
  if(typeof refList2==='function'){ const _rl=refList2; const st=w=>(window.CATL&&CATL.stem)?CATL.stem(w):low(w); const tk=x=>low(x).match(/[a-zа-я0-9]+/g)||[];
    refList2=function(){ try{ const c=RV.cfg, q=low(RV.q); if(c&&Array.isArray(c.items)){ const qs=tk(q).map(st).filter(x=>x.length>=3);
        c.items.forEach(it=>{ if(it._en0===undefined) it._en0=it.en||''; it.en=it._en0; if(!qs.length||(it.n+' '+it.en).toLowerCase().includes(q)) return;
          if(!it._st) it._st=tk(it.n+' '+(it.al||'')+' '+it._en0).map(st); if(qs.every(a=>it._st.some(b=>b.startsWith(a)||(b.length>=4&&a.startsWith(b))))) it.en=it._en0+' '+q+' '+String(RV.q).trim().toLowerCase(); }); } }catch(e){} return _rl.apply(this,arguments); }; }
  if(typeof openGloss==='function'){ const _og=openGloss; openGloss=function(){ const a=arguments; if(RX.done) return _og.apply(this,a); loadR().then(()=>_og.apply(this,a)); }; }
  const idle=window.requestIdleCallback||(f=>setTimeout(f,1500)); idle(()=>loadR(),{timeout:5000});
})();
/* ===== Круг 5: перекрёстные ссылки в текстах справочника и листа (как на dnd.su) ===== */
(function(){
  const LK={map:null,sig:'',on:true}; window.CATL=LK;
  const END=['ами','ями','ью','ыми','ими','ого','его','ому','ему','ая','яя','ое','ее','ые','ие','ый','ий','ой','ей','ых','их','ую','юю','ом','ем','ам','ям','ах','ях','ов','ев','ою','ею','ым','им','а','я','о','е','у','ю','ы','и','ь','й'];
  const stem=(w,mn)=>{ let s=String(w).toLowerCase().replace(/ё/g,'е'); if(s.length<4) return s; for(const e of END){ if(s.length-e.length>=(e.length>1?(mn||3):3)&&s.endsWith(e)){ s=s.slice(0,-e.length); break; } } if(/[^аеиоуыяю]и$/.test(s)&&s.length>=5) s=s.slice(0,-1); if(/нн$/.test(s)) s=s.slice(0,-1); return s; };
  const WR=/[A-Za-zА-Яа-яЁё0-9]+/g;
  const toks=s=>(String(s).match(WR)||[]);
  const clean=t=>String(t).replace(/\s*\([^)]*\)/g,'').replace(/^Мастерство:\s*/,'').trim();
  /* термины и режимы: any — в любом регистре; cap — с большой буквы и не в начале предложения; q — только в «кавычках» */
  const ANY=['Преимущество','Помеха','Спасбросок','Спасброски от смерти','Сл','Укрытие','Тёмное зрение','Истинное зрение','Слепое зрение','Чувство вибрации','Окровавленный','Окровавлен','Истощение','Концентрация','Временные хиты','Критическое попадание','Труднопроходимая местность','Героическое вдохновение','Провоцированные атаки','Атака по возможности','Бонусное действие','Тест к20','Бонус владения','Сопротивление','Уязвимость','Иммунитет','Эманация','Конус','Куб','Цилиндр','Тусклый свет','Яркий свет','Сильное заслонение','Слабое заслонение','Безоружный удар','Импровизированное оружие','Незанятое пространство','Телепортация','Парение','Короткий отдых','Долгий отдых','Ритуал','Типы урона','Реакция','Магический эффект','Проклятие','Проклят','Союзник','Перевоплощение','Перевоплощается','Перевоплощаются','Перевоплотиться','Перевоплощены','Перевоплощаетесь','Гореть','Загорается','Загораются','Телепатия','Телепатически','Телепатическая связь','Прыгает','Прыгнуть','Прыгать','Недоедание','Одержимость','Одержим','Обезвоживание','Округление вниз','Нокаутирование','Порог урона','КЗ','Опрокидывается','Опрокидываются','Опрокидывает','Телепортируется','Телепортироваться','Телепортируетесь','Телепортирует','Проверок характеристик','Оглушён','Глохнет','Окаменевает','Скорость полёта','Скорость плавания','Скорость лазания','Скорость копания','Задыхается','Задерживать дыхание','Тяжёлые доспехи','Средние доспехи','Лёгкие доспехи','Укрытие наполовину','Досягаемость','Пересечённая местность','Провоцируя атаки','Провоцирует атаки','Провоцируют атаки','Провоцирующие атаки','Полное укрытие','Половинное укрытие','Укрытие на половину','Укрытие на три четверти','Трудная местность','Сложная местность','Провоцированная атака','Сбит с ног','Сбивает с ног','Сбивают с ног','Лежащий ничком','Проверка характеристики','Бросок атаки','Броски атаки','Кость хитов','Кости хитов','Заговор','Класс защиты'];
  const CAP=['Засада','Затаивание','Помощь','Рывок','Отход','Уклонение','Поиск','Изучение','Влияние','Подготовка','Захват','Толчок','Магия','Сфера','Линия','Инициатива','Хиты','Скорость','Темнота','Испуг','Обворожение','Очарование','Ослепление','Отравление','Паралич','Окаменение','Глухота'];
  const CAPSS=new Set(['Хиты','Скорость','Инициатива','Темнота']);
  const CAPAL={'Испуг':'Испуганный','Обворожение':'Очарованный','Очарование':'Очарованный','Ослепление':'Ослеплённый','Отравление':'Отравленный','Паралич':'Парализованный','Окаменение':'Окаменевший','Глухота':'Оглохший'};
  const ALIAS={'Проклятие':'Проклятия','Проклят':'Проклятия','Перевоплощается':'Перевоплощение','Перевоплощаются':'Перевоплощение','Перевоплотиться':'Перевоплощение','Перевоплощены':'Перевоплощение','Перевоплощаетесь':'Перевоплощение','Гореть':'Горение','Загорается':'Горение','Загораются':'Горение','Телепатически':'Телепатия','Телепатическая связь':'Телепатия','Прыгает':'Прыжки','Прыгнуть':'Прыжки','Прыгать':'Прыжки','Одержим':'Одержимость','Нокаутирование':'Нокаутирование существа','КЗ':'Класс Защиты','Опрокидывается':'Опрокинутый','Опрокидываются':'Опрокинутый','Опрокидывает':'Опрокинутый','Телепортируется':'Телепортация','Телепортироваться':'Телепортация','Телепортируетесь':'Телепортация','Телепортирует':'Телепортация','Проверок характеристик':'Проверка характеристики','Оглушён':'Оглохший','Глохнет':'Оглохший','Окаменевает':'Окаменевший','Задыхается':'Удушение','Задерживать дыхание':'Удушение','Тяжёлые доспехи':'Тренированность с доспехами','Средние доспехи':'Тренированность с доспехами','Лёгкие доспехи':'Тренированность с доспехами','Укрытие наполовину':'Укрытие','Ничком':'Опрокинутый','Пересечённая местность':'Труднопроходимая местность','Провоцируя атаки':'Атака по возможности','Провоцирует атаки':'Атака по возможности','Провоцируют атаки':'Атака по возможности','Провоцирующие атаки':'Атака по возможности','Полное укрытие':'Укрытие','Половинное укрытие':'Укрытие','Укрытие на половину':'Укрытие','Укрытие на три четверти':'Укрытие','Трудная местность':'Труднопроходимая местность','Сложная местность':'Труднопроходимая местность','Провоцированная атака':'Атака по возможности','Сбит с ног':'Опрокинутый','Сбивает с ног':'Опрокинутый','Сбивают с ног':'Опрокинутый','Лежащий ничком':'Опрокинутый','Броски атаки':'Бросок атаки','Кость хитов':'Кости хитов','Класс защиты':'Класс Защиты','Обворожённый':'Очарованный','Обворожён':'Очарованный','Очарован':'Очарованный','Ослеплён':'Ослеплённый','Испуган':'Испуганный','Невидим':'Невидимый','Схвачен':'Схваченный','Опутан':'Опутанный','Опрокинут':'Опрокинутый','Отравлен':'Отравленный','Парализован':'Парализованный','Ошеломлён':'Ошеломлённый','Окаменел':'Окаменевший','Оглох':'Оглохший','Недееспособен':'Недееспособный','Без сознания':'Бессознательный','Выведенный из строя':'Недееспособный','Выведен из строя':'Недееспособный','Выведено из строя':'Недееспособный','Засада':'Затаивание (Hide)','Затаивание':'Затаивание (Hide)','Провоцированные атаки':'Атака по возможности','Окровавленный':'Окровавлен (Bloodied)','Окровавлен':'Окровавлен (Bloodied)','Сопротивление':'Сопротивление / уязвимость','Уязвимость':'Сопротивление / уязвимость'};
  let DMG=null; const DMGW='огонь огнём огненный огненного холод холодом холода кислота кислотой кислотный кислотного яд ядом ядовитый ядовитого электричество электричеством электрический звук звуком звуковой звукового некротический некротического некротическим излучение излучением излучения силовой силового силовым психический психического психическим дробящий дробящего колющий колющего рубящий рубящего'.split(' ');
  function keyOf(name){ const t=toks(name).map(w=>stem(w)); const out=[t.join(' ')]; const t2=toks(name).map(w=>stem(w,4)); if(t.length<=4){ let C=[[]]; t.forEach((x,i)=>{ const v=x===t2[i]?[x]:[x,t2[i]]; C=C.flatMap(c=>v.map(y=>c.concat(y))); }); C.forEach(c=>{ const k=c.join(' '); if(!out.includes(k)) out.push(k); }); } const l=t[t.length-1]; if(l&&/[^аеиоуыэюя]ок$/.test(l)) out.push(t.slice(0,-1).concat(l.slice(0,-2)+'к').join(' ')); if(l&&/ец$/.test(l)) out.push(t.slice(0,-1).concat(l.slice(0,-2)+'ц').join(' ')); return out; }
  function build(){ if(typeof REF_IDX==='undefined') return; if(!REF_IDX) refIdxBuild(); const ncat=typeof CAT!=='undefined'?Object.keys(CAT).length:0; const sig=REF_IDX.length+'|'+ncat; if(LK.map&&LK.sig===sig) return; LK.sig=sig;
    const M=new Map(); const rank={cond:1,gloss:2,rule:3,skill:4,inv:5,weapon:6,armor:6,shield:6,spell:7,magic:8,feat:9,species:9};
    const put=(name,e,mode)=>{ if(!name||!e) return; keyOf(clean(name)).forEach(k=>{ if(!k) return; const n=k.split(' ').length; if(n>5) return; const cur=M.get(k); if(!cur||(rank[e.k]||9)<(rank[cur.e.k]||9)) M.set(k,{e,mode,n}); }); };
    const byT=new Map(); REF_IDX.forEach(e=>{ String(e.t).split(/\s*\/\s*/).forEach(p=>{ const k=keyOf(clean(p))[0]; if(!byT.has(k)||(rank[e.k]||9)<(rank[byT.get(k).k]||9)) byT.set(k,e); }); { const c=byT.get('#'+e.t); if(!c||(rank[e.k]||9)<(rank[c.k]||9)) byT.set('#'+e.t,e); } });
    const find=n=>{ const a=ALIAS[n]; if(a&&byT.get('#'+a)) return byT.get('#'+a); return byT.get(keyOf(clean(a||n))[0]); };
    REF_IDX.forEach(e=>{ if(e.k==='cond') put(e.t,e,'any'); });
    Object.keys(ALIAS).forEach(n=>{ const e=find(n); if(e) put(n,e,'any'); });
    ANY.forEach(n=>put(n,find(n),'any')); CAP.forEach(n=>put(n,CAPAL[n]?byT.get('#'+CAPAL[n]):find(n),'cap'));
    REF_IDX.forEach(e=>{ const t=clean(e.t);
      if(e.k==='skill') put(t,e,'cap');
      else if(e.k==='inv'&&/Свойства оружия/.test(e.s)) put(t,e,'cap');
      else if(e.k==='weapon'||e.k==='armor') put(t,e,'cap');
      else if(e.k==='magic') put(t,e,toks(t).length>1?'cap':'q');
      else if(e.k==='feat'||e.k==='species') put(t,e,'q'); });
    if(ncat&&typeof fromLss==='function') Object.values(CAT).forEach(o=>{ const s=fromLss(o); if(!s.n) return; const e={t:s.n,s:'Заклинание'+(s.l===0?' (заговор)':' ('+s.l+' круг)'),sh:[s.sch,s.t,s.r,s.d].filter(Boolean).join(' · ')+'. '+String(s.html||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim(),k:'spell',spell:s.id};
      put(s.n,e,toks(s.n).length>1?'cap':'q'); });
    const dt=find('Типы урона'); LK.dt=dt||null; LK.map=M; }
  const SKIP_TAG=/^(A|SELECT|OPTION|TEXTAREA|INPUT|SCRIPT|STYLE|H1|H2|H3|H4|SUMMARY|B|STRONG|LABEL|SMALL|CODE)$/;
  function okNode(t,root){ for(let p=t.parentElement;p&&p!==root.parentElement;p=p.parentElement){ if(SKIP_TAG.test(p.tagName)||p.classList.contains('lk')||p.id==='lkpop'||p.isContentEditable||p.dataset.nolink!=null) return false;
      if(p.tagName==='BUTTON'){ return false; } if(p.classList.contains('muted')&&p.parentElement&&p.parentElement.classList.contains('why')) return false; if(p.classList.contains('pkdesc')||p.classList.contains('sb')||p.classList.contains('textcard')) return true; } return true; }
  function ctxTitle(el){ let t=''; const d=el.closest('details'); const sm=d&&d.querySelector(':scope>summary'); if(sm) t=(sm.querySelector('b')||sm).textContent; if(!t){ const c=el.closest('.attack,.blk,.pkrow,.card'); const h=c&&c.querySelector(':scope>.name b, :scope>.head .ttl b, .pkbody>b, :scope>h3, :scope>h4, :scope>b'); if(h) t=[...h.childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue).join('').trim()||h.textContent; } if(!t){ const h=document.querySelector('#sheet.show h3'); t=h?(h.querySelector('span')?.firstChild?.textContent||h.firstChild?.textContent||''):''; } return keyOf(clean(String(t).replace(/[⚠✔]/g,'')))[0]; }
  const seen=new WeakSet();
  function linkText(t,self){ const s=t.nodeValue; if(!s||s.length<2||!/[А-Яа-яA-Za-z]/.test(s)) return; const M=LK.map; const W=[]; let m; WR.lastIndex=0; while((m=WR.exec(s))) W.push({w:m[0],i:m.index,j:m.index+m[0].length,st:stem(m[0]),st2:stem(m[0],4)});
    if(!W.length) return; const R=[]; const ps=t.previousSibling; const prev=ps&&ps.nodeName!=='BR'&&ps.nodeName!=='P'&&ps.nodeName!=='DIV'?String(ps.textContent||'').trim():'';
    for(let a=0;a<W.length;a++){ let hit=null;
      for(let n=Math.min(5,W.length-a);n>=1&&!hit;n--){ const k1=W.slice(a,a+n).map(x=>x.st).join(' '), k2=W.slice(a,a+n).map(x=>x.st2).join(' '); const k=M.has(k1)?k1:k2; const v=M.get(k); if(!v||v.n!==n) continue;
        const first=W[a], last=W[a+n-1]; if(self&&keyOf(clean(v.e.t))[0]===self) continue; if(n===1&&v.e.k==='cond'&&/(ни[еяюий]|нием)$/i.test(first.w)&&!/^[А-ЯЁ]/.test(first.w)) continue;
        const cap=/^[A-ZА-ЯЁ]/.test(first.w); const before=s.slice(0,first.i).replace(/\s+$/,''); const sentStart=before?/[.!?:;—–(]$/.test(before):(!prev||/[.!?:;—–(]\s*$/.test(prev));
        const quoted=/«\s*$/.test(s.slice(0,first.i))&&/^\s*»/.test(s.slice(last.j));
        if(v.mode==='cap'&&!(quoted||(cap&&(!sentStart||CAPSS.has(v.e.t))&&n>=1))&&!(cap&&n>1)) continue;
        if(v.mode==='q'&&!quoted&&!(n>1&&cap)) continue;
        hit={i:first.i,j:last.j,e:v.e,n,key:k}; }
      if(!hit&&W[a].st==='коротк'&&W[a+2]&&/^(или|либо|и)$/i.test(W[a+1].w)&&W[a+2].st==='долг'){ const v=M.get('коротк отдых'); if(v) hit={i:W[a].i,j:W[a].j,e:v.e,n:1,key:'коротк отдых'}; }
      if(!DMG) DMG=new Set(DMGW.map(stem)); if(!hit&&LK.dt&&DMG.has(W[a].st)){ const near=W.slice(Math.max(0,a-2),a+3).some(x=>x.st.startsWith('урон')); if(near) hit={i:W[a].i,j:W[a].j,e:LK.dt,n:1,key:'#dt'}; }
      if(hit){ R.push(hit); a+=hit.n-1; } }
    if(!R.length) return; const f=document.createDocumentFragment(); let p=0;
    R.forEach(h=>{ if(h.i>p) f.appendChild(document.createTextNode(s.slice(p,h.i))); const sp=document.createElement('span'); sp.className='lk'; sp.textContent=s.slice(h.i,h.j); sp._lk=h.e; sp.dataset.k=h.key; f.appendChild(sp); p=h.j; });
    if(p<s.length) f.appendChild(document.createTextNode(s.slice(p))); f.childNodes.forEach(n=>{ if(n.nodeType===3) seen.add(n); }); t.parentNode.replaceChild(f,t); }
  function sweep(root){ if(!LK.on||!root) return; try{ build(); if(!LK.map) return; const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT); const L=[]; let n; while((n=tw.nextNode())){ if(seen.has(n)) continue; const pe=n.parentElement; const cd=pe&&pe.closest('details:not([open])'); if(cd&&!pe.closest('summary')) continue; L.push(n); }
      const cache=new Map(); L.forEach(t=>{ seen.add(t); if(!t.parentElement||!okNode(t,root)) return; const host=t.parentElement; let self=cache.get(host); if(self===undefined){ self=ctxTitle(host); cache.set(host,self); } linkText(t,self); }); }catch(e){ console.warn('linkify',e); } }
  LK.sweep=sweep; LK.stem=stem;
  window.linkify=function(html){ const d=document.createElement('div'); d.innerHTML=html; sweep(d); return d.innerHTML; };
  /* плашка */
  const css=document.createElement('style'); css.textContent='.lk{border-bottom:1px dotted var(--link,var(--accent));cursor:pointer}#lkpop{position:fixed;z-index:10000;background:var(--panel2,var(--panel));color:var(--text);border:1px solid var(--line);border-radius:10px;padding:10px 12px;box-shadow:0 6px 24px rgba(0,0,0,.35);font-size:0.76471rem;line-height:1.35;max-height:45vh;overflow:auto}#lkpop b{display:block;margin-bottom:2px}#lkpop .muted{font-size:0.64706rem;margin-bottom:6px}#lkpop .btn{margin-top:8px;width:100%}';
  document.head.appendChild(css);
  function closePop(){ const p=document.getElementById('lkpop'); if(p) p.remove(); }
  function openEntry(e){ closePop(); try{ if(e.k==='spell'){ const r=refSearch(e.t,20).find(x=>x.t===e.t&&/^Заклинание/.test(x.s)); if(r) return r.go(); } if(typeof e.go==='function') return e.go(); const r=refSearch(e.t,10).find(x=>x.t===e.t); if(r) r.go(); }catch(err){ console.warn(err); } }
  function showPop(el){ closePop(); build(); const e=el._lk||(el.dataset.k==='#dt'?LK.dt:(LK.map&&LK.map.get(el.dataset.k)||{}).e); if(!e) return; const p=document.createElement('div'); p.id='lkpop'; const sh=String(e.sh||'').replace(/\s+/g,' ').trim();
    p.innerHTML='<b>'+esc(e.t)+'</b><div class="muted">'+esc(e.s||'')+'</div><div>'+esc(sh.length>320?sh.slice(0,320)+'…':sh)+'</div><button class="btn pri">Открыть в справочнике</button>';
    document.body.appendChild(p); const vw=window.innerWidth, vh=window.innerHeight, w=Math.min(320,vw-16); p.style.width=w+'px'; const r=el.getBoundingClientRect();
    let x=Math.min(Math.max(8,r.left+r.width/2-w/2),vw-w-8); let y=r.bottom+6; const ph=p.offsetHeight; if(y+ph>vh-8) y=r.top-ph-6; y=Math.min(Math.max(8,y),Math.max(8,vh-ph-8)); p.style.left=x+'px'; p.style.top=y+'px';
    p.querySelector('button').addEventListener('click',ev=>{ ev.stopPropagation(); openEntry(e); }); LK.cur=el; }
  document.addEventListener('click',ev=>{ const el=ev.target.closest&&ev.target.closest('.lk'); if(el){ ev.stopPropagation(); ev.preventDefault(); if(LK.cur===el&&document.getElementById('lkpop')){ closePop(); LK.cur=null; } else showPop(el); return; }
    if(!(ev.target.closest&&ev.target.closest('#lkpop'))){ closePop(); LK.cur=null; } },true);
  document.addEventListener('keydown',ev=>{ if(ev.key==='Escape') closePop(); });
  let lkW=window.innerWidth; window.addEventListener('resize',()=>{ if(window.innerWidth!==lkW){ lkW=window.innerWidth; closePop(); } }); document.addEventListener('scroll',ev=>{ if(!(ev.target.closest&&ev.target.closest('#lkpop'))) closePop(); },true);
  /* наблюдение: окно справочника целиком; на листе — только блоки с текстами */
  const LIST_SEL='.textcard, .desc, .sb, .pkdesc, details > div, .why, .wildb, .blk > .body';
  /* источник у заклинаний каталога в окне выбора заклинаний (у PHB уже есть «Книга игрока») */
  const BOOK={WoW:'World of Warcraft',AU:'Arcana Unleashed',FRHoF:'Герои Забытых королевств',EFA:'Эберрон: Кузница изобретателя'};
  function markSrc(root){ try{ root.querySelectorAll('.pkbody[onclick*="pkOpen(\'nd:"]').forEach(b=>{ if(b._srcm) return; b._srcm=1; const m=/pkOpen\('([^']+)'\)/.exec(b.getAttribute('onclick')||''); const o=m&&typeof CAT!=='undefined'&&CAT[m[1]]; const bk=o&&o.system&&o.system.source&&o.system.source.book; const sm=b.querySelector(':scope>small'); if(sm&&BOOK[bk]) sm.insertBefore(document.createTextNode(' · '+BOOK[bk]),sm.querySelector('br')); }); }catch(e){} }
  let q=new Set(), tm=null; const flush=()=>{ tm=null; const L=[...q]; q.clear(); L.forEach(r=>{ if(r.isConnected){ if(r.id==='sheet') markSrc(r); sweep(r); } }); };
  const enqueue=r=>{ q.add(r); if(!tm) tm=setTimeout(flush,120); };
  const sh=document.getElementById('sheet'); if(sh) new MutationObserver(()=>enqueue(sh)).observe(sh,{childList:true,subtree:true,characterData:false,attributes:true,attributeFilter:['open']});
  ['tab-char','tab-feats','tab-fight','tab-items','tab-magic','tab-skills'].forEach(id=>{ const el=document.getElementById(id); if(!el) return;
    const go=()=>el.querySelectorAll(LIST_SEL).forEach(enqueue); new MutationObserver(go).observe(el,{childList:true,subtree:true,attributes:true,attributeFilter:['open']}); go(); });
  /* словарь пересобирается после загрузки каталогов */
  const rb=()=>{ LK.map=null; }; ['catxLoad','catbLoad','catsLoad','catrLoad'].forEach(f=>{ try{ window[f]&&window[f]().then(rb); }catch(e){} });
})();

/* ===== Круг 10: «именные» заклинания — поиск и по именному (dnd.su, PHB 2024), и по SRD-названию ===== */
(function(){
  /* SRD-название (англ.) → [именное рус., именное англ.] */
  const NAMED={'arcane hand':['Длань Бигби',"Bigby's Hand"],'instant summons':['Мгновенный вызов Дромиджа',"Drawmij's Instant Summons"],'black tentacles':['Чёрные щупальца Эварда',"Evard's Black Tentacles"],
    'secret chest':['Потайной сундук Леомунда',"Leomund's Secret Chest"],'tiny hut':['Хижина Леомунда',"Leomund's Tiny Hut"],'acid arrow':['Кислотная стрела Мельфа',"Melf's Acid Arrow"],
    'faithful hound':['Верный пёс Морденкайнена',"Mordenkainen's Faithful Hound"],'magnificent mansion':['Великолепный особняк Морденкайнена',"Mordenkainen's Magnificent Mansion"],
    'private sanctum':['Кабинет Морденкайнена',"Mordenkainen's Private Sanctum"],'arcane sword':['Меч Морденкайнена',"Mordenkainen's Sword"],"arcanist's magic aura":['Волшебная аура Нистула',"Nystul's Magic Aura"],
    'freezing sphere':['Ледяной шар Отилюка',"Otiluke's Freezing Sphere"],'resilient sphere':['Упругий шар Отилюка',"Otiluke's Resilient Sphere"],'irresistible dance':['Неудержимая пляска Отто',"Otto's Irresistible Dance"],
    'telepathic bond':['Ментальная связь Рэри',"Rary's Telepathic Bond"],'hideous laughter':['Жуткий смех Таши',"Tasha's Hideous Laughter"],'floating disk':['Парящий диск Тензера',"Tenser's Floating Disk"]};
  const RUS={'гневная кара':['Wrathful Smite'],'магическая рука':['Волшебная рука'],
    /* круг 21 (F31-14): имена эффектов листа и dnd.su → синонимы заклинаний LSS */
    'наставление':['Указание'],'сопротивляемость':['Сопротивление'],'увеличение/уменьшение':['Увеличение','Уменьшение'],
    'расплывчатость':['Размытость','Размытый образ'],'паучьи лапы':['Паучье лазание','Паучье лазанье','Паук'],'дубовая кожа':['Дубовая кора'],
    'защита от зла и от добра':['Защита от зла и добра','Защита от добра и зла'],'милость божества':['Божественное благоволение']};
  const enOf=s=>{ const m=String(s||'').match(/\[([^\]]+)\]/); return (m?m[1]:String(s||'')).toLowerCase().replace(/[’`]/g,"'").trim(); };
  const extra=(n,en)=>{ const k=enOf(en||n); if(NAMED[k]) return NAMED[k]; const r=String(n||'').replace(/\s*\[.*$/,'').toLowerCase().trim(); return RUS[r]||null; };
  window.CAT_NAMED=NAMED;
  /* общий поиск справочника */
  if(typeof refScore==='function'){ const _rs=refScore; refScore=function(e,q,qs){ try{ if(e&&e.k==='spell'&&!e._nm){ e._nm=1; const x=extra(e.t,e.x&&e.x.en); if(x){ e.a=(e.a||[]).concat(x); } if(e.x&&Array.isArray(e.x.a)) e.a=(e.a||[]).concat(e.x.a.filter(z=>!(e.a||[]).includes(z))); } }catch(er){} return _rs.apply(this,arguments); }; }
  /* списки справочника (фильтр по названию) */
  if(typeof refView==='function'){ const _rv=refView; refView=function(cfg){ try{ if(cfg&&Array.isArray(cfg.items)) cfg.items.forEach(it=>{ if(it&&!it._nm){ const x=extra(it.n,it.en); if(x){ it._nm=1; it.en=(it.en||'')+' '+x.join(' '); } } }); }catch(er){} return _rv.apply(this,arguments); }; }
})();

/* ===== Круг 11: точные ссылки «Подробнее на dnd.su» для всех записей cat/* (тип записи ↔ раздел сайта), с пометкой data-exact ===== */
(function(){
  const N=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[«»"'’`]/g,'').replace(/\s+/g,' ').trim();
  const PATH=h=>{ try{ return new URL(h,'https://next.dnd.su').pathname.replace(/\/+$/,''); }catch(e){ return ''; } };
  const FULL=p=>'https://next.dnd.su'+String(p).replace(/\/+$/,'')+'/';
  const PFX={items:'/items/',gear:'/equipment/',best:'/bestiary/',spells:'/spells/',feats:'/feats/',bgs:'/backgrounds/',species:'/species/',gloss:'/glossary/',gl2:'/glossary/',subs:'/class/',base:'/class/'};
  const X={map:{},all:new Set(),bad:[],n:0,ready:null}; window.CATU=X;
  const add=(type,names,p)=>{ if(!p) return; p=String(p).replace(/\/+$/,''); X.n++; if(!p.startsWith(PFX[type])) X.bad.push(type+': '+names[0]+' → '+p); X.all.add(p); const m=X.map[type]=X.map[type]||{};
    names.filter(Boolean).forEach(n=>{ const k=N(n); if(k&&!m[k]) m[k]=p; const k2=N(String(n).replace(/\s*\((wow|warcraft)\)\s*$/i,'').replace(/\s*\[.*?\]\s*/g,' ')); if(k2&&!m[k2]&&!(k2!==k&&/\/wow\//.test(p))) m[k2]=p; }); };
  const J=u=>fetch(u).then(r=>r.json()).catch(()=>null);
  X.ready=Promise.all(['cat/items.json','cat/gear.json','cat/best.json','cat/spells.json','cat/r4.json'].map(J)).then(([it,ge,be,sp,r4])=>{
    (it||[]).forEach(x=>add('items',[x.n,x.en],x.p)); (ge||[]).forEach(x=>add('gear',[x.n,x.en],x.p)); (be||[]).forEach(x=>add('best',[x.n,x.en],x.p));
    Object.values(sp||{}).forEach(x=>{ const m=String(x.name||'').match(/\[([^\]]+)\]/); add('spells',[x.name,String(x.name||'').replace(/\s*\[.*$/,''),m&&m[1]],x.p); });
    if(r4){ ['feats','bgs','species','gloss','gl2'].forEach(t=>(r4[t]||[]).forEach(x=>add(t,[x.n,x.en].concat(t==='gl2'&&x.al?[]:[]),x.p)));
      (r4.subs||[]).forEach(x=>add('subs',[x.n,x.c+'|'+x.n],x.p)); (r4.base||[]).forEach(x=>add('base',['Класс: '+x.c],x.p));  const RU={barbarian:'Варвар',bard:'Бард',cleric:'Жрец',druid:'Друид',fighter:'Воин',monk:'Монах',paladin:'Паладин',ranger:'Следопыт',rogue:'Плут',sorcerer:'Чародей',warlock:'Колдун',wizard:'Волшебник'}; Object.keys(RU).forEach(k=>add('base',['Класс: '+RU[k]],'/class/'+k)); }
    return X; });
  /* порядок поиска типа по заголовку окна */
  const ORDER=h=>{ h=String(h||''); const all=['items','gear','best','spells','feats','bgs','species','gloss','gl2','subs','base'];
    const first=/Магические предметы/.test(h)?['items']:/Снаряжение|Инвентарь/.test(h)?['gear','items']:/Оружие|Доспехи/.test(h)?['gear']:/Бестиарий/.test(h)?['best']:/Глоссарий/.test(h)?['gloss','gl2']:/Классы и подклассы/.test(h)?['base','subs']:/Черты, предыстории/.test(h)?['feats','bgs','species']:/^Заклинани|Подкласс/.test(h)?[]:[];
    return first; };
  const sub=s=>{ s=String(s||''); return /^Черта|Боевой стиль|Эпический дар/.test(s)?['feats']:/^Предыстори/.test(s)?['bgs']:/^Вид/.test(s)?['species']:/^Глоссари|^Термин/.test(s)?['gloss','gl2']:/^Подкласс/.test(s)?['subs']:/^Заклинани/.test(s)?['spells']:null; };
  const SECF={feats:['/feats/',n=>[n,'черта '+n,n+' (происхождение)']],bgs:['/backgrounds/',n=>[n]],species:['/species/',n=>[n]],items:['/items/',n=>[n]],gear:['/equipment/',n=>[n]]};
  X.find=function(title,types){ const k=N(title); for(const t of types){ const p=X.map[t]&&X.map[t][k]; if(p) return p; }
    /* записи приложения (не cat/*): адрес из dsu.json, но только из своего раздела сайта */
    if(typeof dsuFind==='function') for(const t of types){ const f=SECF[t]; if(!f) continue; for(const n of f[1](String(title).trim())){ const u=dsuFind([n]); if(u){ const p=PATH(u); if(p.startsWith(f[0])) return p; } } }
    return null; };
  /* SRD-названия «именных» заклинаний → страница dnd.su по именному англ. названию из dsu.json */
  const named=t=>{ try{ const m=String(t||'').match(/\[([^\]]+)\]/); let en0=m?m[1]:''; if(!en0&&typeof CAT!=='undefined'&&typeof fromLss==='function'){ const o=Object.values(CAT).map(fromLss).find(o=>o.n===String(t).trim()); en0=o&&o.en||''; } const en=en0.toLowerCase().replace(/[’`]/g,"'"); const nm=window.CAT_NAMED&&window.CAT_NAMED[en]; if(nm&&typeof DSU!=='undefined'&&DSU&&typeof dsuN==='function'){ const v=DSU['en:'+dsuN(nm[1])]||DSU[dsuN(nm[0])]; if(v&&String(v).startsWith('/spells/')) return v; } }catch(e){} return null; };
  /* круг 18: заголовок шторки Р2 (h3.shd > .shd-t, значок .icw, кнопки .shd-btns) — берём название без значка и кнопок */
  const head=()=>{ const h0=document.querySelector('#sheet h3'); if(!h0) return ['','']; const h=h0.cloneNode(true); h.querySelectorAll('.icw,svg,button,.shd-btns').forEach(x=>x.remove()); const r=h.querySelector('.shd-t')||h;
    const fn=[...r.childNodes].find(n=>n.nodeType===1||String(n.textContent).trim()); let t='',s='';
    if(fn&&fn.nodeType===1&&fn.tagName==='SPAN'&&!fn.classList.contains('muted')){ t=(fn.firstChild?.textContent||''); s=fn.querySelector('span')?.textContent||''; }
    else { t=fn?fn.textContent:''; s=r.querySelector('span.muted')?.textContent||''; }
    return [String(t).trim(),s,h.textContent]; };
  X.resolve=function(a){ const d=a.closest('details'); const [ht,hs,hall]=head();
    if(d){ const b=d.querySelector(':scope>summary b')||d.querySelector(':scope>summary'); const t=(b?.textContent||'').replace(/\s+/g,' ').trim(); return X.find(t,ORDER(hall))||(/Классы и подклассы/.test(hall)?null:null); }
    const isSp=/\/spells\//.test(a.getAttribute('href')||''); const types=isSp?['spells']:(sub(hs)||ORDER(hall)); if(!types.length){ const u=dsuFB(a,ht); X._fbu=u; return u?PATH(u):null; } let p=X.find(ht,types); if(!p&&(isSp||/^Заклинани/.test(hs))) p=named(ht); if(!p&&/Бестиарий/.test(hall)){ const b=a.closest('#sheet')?.querySelector('.sb b, .statblock b, h4'); if(b) p=X.find(b.textContent,['best']); }
    if(!p){ const u=dsuFB(a,ht); if(u){ p=PATH(u); X._fbu=u; } } return p; };
  /* круг 18: запасной путь — точная страница из базы dsu.js по названию карточки и разделу ссылки */
  function dsuFB(a,ht){ if(!ht||typeof dsuFind!=='function') return null; /* только там, где dsu.js не может прочитать название: h3.shd > .shd-t > span (карточки поиска) */ const hh=(a.closest('#sheet')||document).querySelector('h3'); const f=hh&&hh.querySelector('.shd-t'); const fe=f&&[...f.childNodes].find(n=>n.nodeType===1&&!n.classList.contains('icw')||n.nodeType===3&&n.textContent.trim()); if(!(fe&&fe.nodeType===1&&fe.tagName==='SPAN')) return null; try{ const sec=a.dataset.sec||(typeof dsuSecOf==='function'?dsuSecOf(a.getAttribute('href')):''); if(!sec||sec==='search') return null; const u=dsuFind([ht],sec); if(u&&(typeof dsuExact!=='function'||dsuExact(u))) return u; }catch(e){} return null; }
  /* до обработчика dsu.js (тот висит на document, этот — на window, срабатывает раньше) */
  X.mark=function(a){ if(!a||a.dataset.exact) return; const cur=PATH(a.getAttribute('href')); if(X.all.has(cur)){ if(cur.split('/').filter(Boolean).length<2){ const u=dsuFB(a,head()[0]); if(u) a.href=String(u).replace(/\/+$/,''); } a.dataset.exact='1'; return; } X._fbu=null; const p=X.resolve(a); if(p){ a.href=X._fbu?String(X._fbu).replace(/\/+$/,''):FULL(p); a.dataset.exact='1'; } };
  window.addEventListener('click',e=>{ const a=e.target.closest&&e.target.closest('a[href*="dnd.su"]'); if(a) X.mark(a); },true);
  /* автопроверка: тип ↔ префикс (X.bad) и 10 видов PHB → /species/<id> без /wow/ */
  X.check=function(){ const sp=[]; try{ if(typeof SPEC!=='undefined') Object.values(SPEC).forEach(s=>{ const p=X.find(s.n,['species']); if(!p||/\/wow\//.test(p)||!/^\/species\/[^/]+$/.test(p)) sp.push(s.n+' → '+p); }); }catch(e){ sp.push('ERR '+e.message); } return {records:X.n,prefixBad:X.bad.slice(),phbSpeciesBad:sp}; };
  /* раскрытие записи: своя точная ссылка вместо поиска по названию */
  if(typeof dsuFix==='function'){ const _df=dsuFix; dsuFix=function(d){ try{ if(d&&d.open&&!d.dataset.dsu){ const body=d.querySelector(':scope>div'); const sm=d.querySelector(':scope>summary'); const t=((sm?.querySelector('b')||sm)?.textContent||'').replace(/\s+/g,' ').trim();
      let ty=ORDER(head()[2]); if(ty.includes('feats')){ const st=sm?.textContent||''; ty=/Предыстори/.test(st)?['bgs']:/Вид/.test(st)?['species']:/Черт|стиль|дар/i.test(st)?['feats']:ty; } const a0=body&&body.querySelector('a[href*="dnd.su"]'); const c0=a0&&PATH(a0.getAttribute('href'));
      if(a0&&a0.dataset.exact&&/\/class\/[^/]+\/[^/]+/.test(c0||'')){ d.dataset.dsu='1'; return; }
      if(a0&&c0&&(X.all.has(c0)||ty.length===1&&c0.split('/').length>2)&&(!ty.length||ty.some(t=>c0.startsWith(PFX[t])))){ d.dataset.dsu='1'; a0.dataset.exact='1'; return; }
      const p=t&&ty.length&&X.find(t,ty); if(body&&p){ d.dataset.dsu='1'; const a=a0; if(a){ a.href=FULL(p); a.dataset.exact='1'; } else body.insertAdjacentHTML('beforeend','<p><a class="btn dsulink" data-exact="1" href="'+FULL(p)+'" target="_blank" rel="noopener">Подробнее на dnd.su '+catIC('right')+'</a></p>'); return; }
      if(body){ const a=body.querySelector('a[href*="dnd.su"]'); if(a&&!a.dataset.exact&&X.all.has(PATH(a.getAttribute('href')))) a.dataset.exact='1'; } } }catch(e){} return _df.apply(this,arguments); }; }
  /* уже открытые карточки (refCard, статблок, заклинание): пометить ссылку сразу */
  const sh=document.getElementById('sheet'); if(sh) new MutationObserver(()=>{ if(!X.n) return; sh.querySelectorAll('a[href*="dnd.su"]:not([data-exact])').forEach(a=>{ if(!a.closest('details')) X.mark(a); }); }).observe(sh,{childList:true,subtree:true});
})();

/* ===== Круг 13: карточка поиска (refCard) — многострочный текст абзацами ===== */
(function(){ if(typeof refCard!=='function') return; const _rc=refCard; refCard=function(t,s,txt,url){ const r=_rc.apply(this,arguments); try{ let T=String(txt||''); if(!/\n/.test(T)&&/Черт|Предыстори|Вид|стиль|дар/i.test(String(s||''))){ const x=catPhb(t); if(x) T=(/Предыстори/i.test(String(s||''))?catPhbBg(t):null)||(x.d+(x.dsu?'\nНа dnd.su называется «'+x.dsu+'».':'')+'\nИсточник текста: '+x.src+'.'); } if(/\n/.test(T)){ const d=document.querySelector('#sheet .textcard>div'); if(d) d.innerHTML=catFmt(T); } }catch(e){} return r; }; })();

/* ===== Круг 13: полные тексты магических предметов из SRD 5.2.1 (перевод OmnisGM) ===== */
(function(){
  const MIA='Текст: SRD 5.2.1 (CC BY 4.0), перевод OmnisGM (термины приведены к единым).';
  window.catMI=function(n){ try{ const x=typeof CATX!=='undefined'&&CATX.byName&&CATX.byName[n]; return x&&x.t?x:null; }catch(e){ return null; } };
  const full=x=>'<p class="muted" style="margin:0 0 6px">'+esc(x.ts||'')+'</p>'+String(x.t).split('\n').filter(l=>l.trim()).map(l=>'<p style="margin:0 0 6px">'+esc(l)+'</p>').join('')+'<p class="muted" style="font-size:0.70588rem">'+MIA+'</p>';
  if(typeof refView==='function'){ const _rv=refView; refView=function(cfg){ try{ if(cfg&&/Магические предметы/.test(cfg.title||'')&&Array.isArray(cfg.items)) cfg.items.forEach(it=>{ const x=catMI(it.n); if(x&&!it._mi){ it._mi=1; it.h=it.h.replace(/<p>[\s\S]*?<\/p>(?=<button)/,full(x)); } }); }catch(e){} return _rv.apply(this,arguments); }; }
  if(typeof refList==='function'){ const _rl=refList; refList=function(title,rows){ try{ if(/Магические предметы/.test(title||'')&&Array.isArray(rows)) rows=rows.map(r=>{ const x=catMI(r[0]); return x?[r[0],r[1],full(x)]:r; }); }catch(e){} const A=Array.prototype.slice.call(arguments); A[1]=rows; return _rl.apply(this,A); }; }
  /* снаряжение и инструменты: полный текст SRD вместо короткой строки */
  const gearOf=n=>{ try{ const G=(typeof CATX!=='undefined'&&CATX.gear)||[]; let x=G.find(g=>g.n===n&&g.t); if(!x&&typeof dsuFind==='function'){ const u=dsuFind([n]); const p=u?String(u).replace(/^https?:\/\/[^/]+/,'').replace(/\/$/,''):''; const id=(p.match(/\/(\d+)-/)||[])[1]; if(id) x=G.find(g=>g.t&&(String(g.p).match(/\/(\d+)-/)||[])[1]===id); } return x||null; }catch(e){ return null; } };
  window.catGear=gearOf;
  if(typeof refView==='function'){ const _rv3=refView; refView=function(cfg){ try{ if(cfg&&/Снаряжение/.test(cfg.title||'')&&Array.isArray(cfg.items)) cfg.items.forEach(it=>{ const x=gearOf(it.n); if(x&&!it._gt&&typeof it.h==='string'){ it._gt=1; it.h=it.h.replace(/<p>[\s\S]*?<\/p>/,String(x.t).split('\n').filter(l=>l.trim()).map(l=>'<p style="margin:0 0 6px">'+esc(l)+'</p>').join('')+'<p class="muted" style="font-size:0.70588rem">'+MIA+'</p>'); } }); }catch(e){} return _rv3.apply(this,arguments); }; }
  if(typeof refList==='function'){ const _rl2=refList; refList=function(title,rows){ try{ if(/Снаряжение/.test(title||'')&&Array.isArray(rows)) rows=rows.map(r=>{ const x=gearOf(r[0]); return x?[r[0],r[1],String(r[2]).replace(/^<p>[\s\S]*?<\/p>/,String(x.t).split('\n').filter(l=>l.trim()).map(l=>'<p style="margin:0 0 6px">'+esc(l)+'</p>').join('')+'<p class="muted" style="font-size:0.70588rem">'+MIA+'</p>')]:r; }); }catch(e){} return _rl2.apply(this,(A2=>{A2[1]=rows;return A2;})(Array.prototype.slice.call(arguments))); }; }
})();

/* ===== Круг 13: синонимы для поиска (названия dnd.su и прежние названия) ===== */
(function(){
  const SYN={'Парирующий дуэлянт':['Защитный дуэлянт','Defensive Duelist']};
  if(typeof refIdxBuild==='function'){ const _ib=refIdxBuild; refIdxBuild=function(){ const L=_ib.apply(this,arguments); try{
    const C=window.CATPHB, P=Array.isArray(C)?C:(C&&Array.isArray(C.items)?C.items:(C&&typeof C==='object'?Object.values(C):[])); if(C&&typeof C==='object'&&!Array.isArray(C)) Object.keys(C).forEach(k=>{ const r=C[k]; if(!r) return; const al=[].concat(r.dsu||[],r.a||[]); if(!al.length) return; [k,k.replace(/\s*\(происхождение\)$/,'')].concat(r.a||[]).forEach(nm=>{ const S=SYN[nm]=SYN[nm]||[]; al.concat(k.replace(/\s*\(происхождение\)$/,'')).forEach(z=>{ if(z!==nm&&!S.includes(z)) S.push(z); }); }); });
    (L||[]).forEach(e=>{ const a=SYN[e.t]; if(a){ e.a=(e.a||[]).concat(a.filter(z=>!(e.a||[]).includes(z))); } });
  }catch(er){ console.warn('catalog syn',er); } return L; }; }
})();

/* Круг 13: многострочные описания особенностей существ (списки заклинаний, подпункты) */
(function(){ if(typeof window.statBlock!=='function') return; const _sb4=window.statBlock;
  window.statBlock=function(){ let h=_sb4.apply(this,arguments); try{ if(typeof h==='string') h=h.replace(/(<\/i>|<\/b> )([^<]*\n[^<]*)/g,(m,a,b)=>a+b.replace(/\n/g,'<br>')); }catch(e){} return h; }; })();

/* Круг 13: оружие и доспехи — полный текст свойств (SRD 5.2.1, перевод OmnisGM) */
(function(){
  const MIA='Текст: SRD 5.2.1 (CC BY 4.0), перевод OmnisGM (термины приведены к единым).';
  const isWA=t=>/(^|\s)(Оружие|Доспехи)$/.test(String(t||'').trim());
  const body=x=>String(x.t).split('\n').filter(l=>l.trim()).map(l=>'<p style="margin:0 0 6px'+(/^•/.test(l)?';padding-left:10px':'')+'">'+esc(l)+'</p>').join('')+'<p class="muted" style="font-size:0.70588rem">'+MIA+'</p>';
  const swap=(h,x)=>String(h).replace(/^(?:\s*<p[^>]*>[\s\S]*?<\/p>)+/,body(x));
  const G=n=>{ try{ return typeof catGear==='function'?catGear(n):null; }catch(e){ return null; } };
  const subFix=s=>String(s||'').replace(/ \+ Лов \(макс\. 2\)/,' + Ловкость (не больше +2)').replace(/ \+ Лов$/,' + Ловкость').replace(/^\+2 КЗ$/,'+2 к КЗ').replace(/(\d*)d(\d+)/g,'$1к$2');
  if(typeof refView==='function'){ const _rv5=refView; refView=function(cfg){ try{ if(cfg&&isWA(cfg.title)&&Array.isArray(cfg.items)) cfg.items.forEach(it=>{ if(it._wa) return; it._wa=1; it.sub=subFix(it.sub); const x=G(it.n); if(x&&x.t&&typeof it.h==='string') it.h=swap(it.h,x); }); }catch(e){} return _rv5.apply(this,arguments); }; }
  if(typeof refList==='function'){ const _rl5=refList; refList=function(title,rows){ try{ if(isWA(title)&&Array.isArray(rows)) rows=rows.map(r=>{ const x=G(r[0]); return x&&x.t?[r[0],subFix(r[1]),swap(r[2],x)].concat(r.slice(3)):r; }); }catch(e){} const A=Array.prototype.slice.call(arguments); A[1]=rows; return _rl5.apply(this,A); }; }
})();

/* ===== Круг 18: липкая шапка шторки (заголовок + поиск) полностью закрывает содержимое; поиск сдвигается под заголовок в 2 строки ===== */
(function(){
  try{ const st=document.createElement('style'); st.id='k18css'; st.textContent=
    '.sheet .grabbar{z-index:7!important}'+
    '.sheet h3{z-index:6!important;box-shadow:0 -6px 0 var(--panel),0 6px 0 var(--panel),-16px 0 0 var(--panel),16px 0 0 var(--panel),-16px 6px 0 var(--panel),16px 6px 0 var(--panel),-16px -6px 0 var(--panel),16px -6px 0 var(--panel)!important}'+
    '.sheet .srch{z-index:6!important}'+
    '#sheetBody>input.srch{box-shadow:0 -6px 0 var(--panel),-16px 0 0 var(--panel),16px 0 0 var(--panel),-16px -6px 0 var(--panel),16px -6px 0 var(--panel)!important}';
    document.head.appendChild(st); }catch(e){}
  const st2=()=>{ try{ if(typeof srchTop==='function') srchTop(); }catch(e){} };
  const RO=window.ResizeObserver?new ResizeObserver(es=>{ let ch=false; es.forEach(e=>{ const h=e.target, v=h.offsetHeight; if(v&&v!==h._k18h){ h._k18h=v; ch=true; } }); if(ch) st2(); }):null;
  function watch(){ const b=document.getElementById('sheetBody'); const h=b&&b.querySelector('h3'); if(!h||h._k18w) return; h._k18w=1; if(RO) RO.observe(h); [300,1000].forEach(ms=>setTimeout(()=>{ if(h.isConnected&&h.offsetHeight&&h.offsetHeight!==h._k18h){ h._k18h=h.offsetHeight; st2(); } },ms)); }
  const sb=document.getElementById('sheetBody'); if(sb) new MutationObserver(()=>{ try{ watch(); }catch(e){} }).observe(sb,{childList:true});
  window.catSheetWatch=watch;
})();

/* ===== Круг 19 (F27-2/F27-3): поиск справочника — точное совпадение первым, совпадение с начала слова, подстрока только если нет совпадений с начала слова ===== */
(function(){
  if(typeof refScore!=='function'||typeof refSearch!=='function'||typeof refNorm!=='function') return;
  const _prev=refScore; /* предыдущая обёртка добавляет синонимы заклинаний (e.a) */
  const END=/(ого|его|ому|ему|ыми|ими|ыми|ая|яя|ое|ее|ые|ие|ый|ий|ой|ую|юю|ов|ев|ам|ям|ах|ях|ом|ем|ами|ями|а|я|ы|и|у|ю|е|о|ь|s)$/;
  const stem=w=>{ const m=w.match(END); if(m&&w.length-m[0].length>=3) return w.slice(0,w.length-m[0].length); return w; };
  let QC={q:null};
  const prep=q=>{ if(QC.q===q) return QC; const ws=q.split(' ').filter(Boolean); QC={q,ws,st:ws.map(stem)}; return QC; };
  const words=e=>{ if(e._tw&&e._twa===(e.a||[]).length) return e._tw; const al=(e.a||[]).map(refNorm); const tw=(e.nt||'').split(' ').concat(...al.map(a=>a.split(' '))).filter(Boolean); e._al=al; e._tw=tw; e._twa=(e.a||[]).length; return tw; };
  const pre=(tw,P)=>P.st.every((s,i)=>tw.some(w=>w.startsWith(s)||w.startsWith(P.ws[i])));
  refScore=function(e,q,qs){ /* синонимы заклинаний — через старую обёртку */
    try{ if(e&&e.k==='spell'&&!e._nm){ _prev.call(this,e,q,qs); } }catch(x){}
    const t=e.nt||''; const tw=words(e); const al=e._al||[]; const P=prep(q);
    let sc=0;
    if(t===q) sc=100; else if(al.includes(q)) sc=99;
    else if(t.startsWith(q)) sc=80; else if(al.some(a=>a.startsWith(q))) sc=78;
    else if(pre(tw,P)) sc=60+((t.split(' ')[0]||'').startsWith(P.st[0])?5:0);
    else if(q.length>=4&&(t.includes(q)||al.some(a=>a.includes(q)))) sc=30; /* часть длинного слова — ниже, и только если нет совпадений с начала слова */
    else if(q.length>=3&&e.sh){ const sw=(e._shw||(e._shw=refNorm(e.sh).split(' '))); if(pre(sw,P)) sc=20; }
    e._sc=sc; return sc; };
  /* refSearch заново (логика ref.js), но записи заклинаний и существ строятся один раз и кешируются:
     объекты одни и те же между вызовами (поиск по листу сравнивает объекты), а вызов ~в 5 раз быстрее */
  let SPC=null, SPK=null, CRC=null, CRK=null;
  const spells=()=>{ if(typeof CAT==='undefined'||!CAT) return []; const n=Object.keys(CAT).length; if(SPC&&SPK===CAT&&SPC.n===n) return SPC.L;
    const L=Object.values(CAT).map(o=>{ const s=fromLss(o); return {t:s.n,nt:refNorm(s.n),a:s.en?[s.en]:[],s:'Заклинание'+(s.l===0?' (заговор)':s.l?' ('+s.l+' круг)':''),sh:s.txt||'',go:()=>{ openSheet('<h3>'+esc(s.n)+' <button class="done" onclick="openRef()">Назад</button></h3>'+spellInfo(s)+'<a class="btn" style="display:block;text-align:center;margin-top:10px" href="https://next.dnd.su/spells/?search='+encodeURIComponent(s.en||s.n)+'" target="_blank" rel="noopener">Подробнее на dnd.su →</a>'); },k:'spell',x:s}; });
    SPC={n,L}; SPK=CAT; return L; };
  const creatures=()=>{ const C=(typeof CR!=='undefined'&&CR)||[]; if(CRC&&CRK===C&&CRC.n===C.length) return CRC.L;
    const L=C.map(c=>({t:c.n,nt:refNorm(c.n),a:c.en?[c.en]:[],s:'Бестиарий',sh:(c.type||'')+(c.cr!=null?' · ПО '+CRS(c.cr):''),go:()=>{ crShow(c.id); refSearchBackBtn(); },k:'creature',x:c}));
    CRC={n:C.length,L}; CRK=C; return L; };
  refSearch=function(q0,lim){ if(!REF_IDX) refIdxBuild(); const q=refNorm(q0); if(q.length<2) return []; const qs=q.split(' ').map(refStem); const out=[];
    REF_IDX.forEach(e=>{ const sc=refScore(e,q,qs); if(sc) out.push([sc,e]); });
    creatures().forEach(e=>{ const sc=refScore(e,q,qs); if(sc) out.push([sc-1,e]); });
    if(q.length>=3) spells().forEach(e=>{ const sc=refScore(e,q,qs); if(sc) out.push([sc-2,e]); });
    const strong=out.some(x=>x[0]>=58); const R=strong?out.filter(x=>x[1]._sc!==30):out; /* подстрока — только если нет совпадений с начала слова */
    R.sort((a,b)=>b[0]-a[0]||a[1].t.length-b[1].t.length); return R.slice(0,lim||50).map(x=>x[1]); };
  window.catRefScore=refScore;
})();

/* ===== Круг 20 (F30-10): «Кинжал +1», «Длинный меч +2»… — те же свойства, что у базового оружия.
   wCat ищет по имени через WEAPON_ALIAS: добавляем «<оружие> +N» → «<оружие>» (N = 1–3), в т. ч. для старых имён. ===== */
(function(){ try{ if(typeof WEAPONS==='undefined'||typeof WEAPON_ALIAS==='undefined') return;
  const add=(k,v)=>{ for(const N of [1,2,3]) for(const sp of [' +',' + ','+']){ const kk=k+sp+N; if(!(kk in WEAPON_ALIAS)) WEAPON_ALIAS[kk]=v; } };
  WEAPONS.forEach(x=>{ if(x&&x[0]&&x[0]!=='Безоружный удар') add(x[0],x[0]); });
  Object.keys(WEAPON_ALIAS).filter(k=>!/\+\d$/.test(k)).forEach(k=>add(k,WEAPON_ALIAS[k]));
}catch(e){ console.warn('catalog k20',e); } })();
/* ===== Круг 26: поправки данных заклинаний по PHB 2024 (spells.json / spells-phb.json не трогаем — правим CAT после загрузки) ===== */
(function(){ try{ if(typeof CAT==='undefined') return;
  const sv=(a,d,t,up)=>y=>{ y.actionType='save'; y.save=Object.assign({},y.save,{ability:a}); if(d) y.damage={parts:[[d,t]]}; if(up) y.scaling={mode:'level',formula:up}; };
  const P={
    'Phantasmal Killer':y=>{ y.save=Object.assign({},y.save,{ability:'wis'}); },
    'Grasping Vine':y=>{ y.actionType='msak'; y.save={ability:''};
      y.description={value:'<p>В незанятом пространстве в пределах дистанции вырастает лоза и существует, пока действует заклинание. Совершите рукопашную атаку заклинанием по существу в пределах 30 футов от лозы. При попадании цель получает 4к8 дробящего урона и притягивается к лозе на расстояние до 30 футов; существо Огромного размера или меньше также получает состояние Схваченный (Сл высвобождения — Сл ваших заклинаний). Лоза держит одновременно одно существо и отпускает его по вашему желанию. В следующих ходах бонусным действием можно повторить атаку по существу в пределах 30 футов от лозы.</p><p><strong>Ячейка выше 4 круга.</strong> Лоза может держать на одно существо больше за каждый круг выше 4-го.</p><p><i>Кратко, своими словами. Полный текст — <a href="https://next.dnd.su/spells/?search=Grasping+Vine" target="_blank">на dnd.su</a>.</i></p>'}; },
    'Produce Flame':y=>{ y.actionType='rsak'; y.damage={parts:[['1d8','fire']]}; y.scaling={mode:'cantrip',formula:'1d8'}; },
    'Arcane Hand':y=>{ y.actionType='msak'; y.damage={parts:[['5d8','force']]}; y.save={ability:''}; y.scaling={mode:'level',formula:'2d8'}; },
    'Arcane Sword':y=>{ y.actionType='msak'; y.damage={parts:[['4d12 + @mod','force']]}; },
    'Crown of Stars':y=>{ y.source={book:'XGE',rules:'2014'}; const d=y.description||{}; if(!/Нет в Книге игрока 2024/.test(d.value||'')) y.description={value:'<p><strong>Нет в Книге игрока 2024</strong> — заклинание из «Руководства Занатара обо всём» (правила 2014). Используйте с согласия Мастера.</p>'+(d.value||'')}; },
    'Dream of the Blue Veil':y=>{ y.source={book:'TCE',rules:'2014'}; const d=y.description||{}; if(!/Нет в Книге игрока 2024/.test(d.value||'')) y.description={value:'<p><strong>Нет в Книге игрока 2024</strong> — заклинание из «Котла Таши со всякой всячиной» (правила 2014). Используйте с согласия Мастера.</p>'+(d.value||'')}; },
    'Freezing Sphere':y=>{ const p=(y.damage&&y.damage.parts)||[]; if(p[0]) p[0][1]='cold'; else y.damage={parts:[['10d6','cold']]}; },
    /* круг 34, К6: урон и спасбросок, которых нет в данных */
    'Flaming Sphere':sv('dex','2d6','fire','1d6'),
    'Heat Metal':sv('con','2d8','fire','1d8'),
    'Delayed Blast Fireball':sv('dex','12d6','fire','1d6'),
    'Conjure Animals':sv('dex','3d10','slashing','1d10'),
    'Conjure Celestial':sv('dex','6d12','radiant','1d12'),
    'Conjure Elemental':sv('dex','8d8','lightning','1d8'),
    'Prismatic Wall':sv('dex','12d6','fire'),
    'Symbol':sv('con','10d10','necrotic'),
    'Glyph of Warding':sv('dex','5d8','','1d8'),
    'Dragon\'s Breath':sv('dex','3d6','','1d6'),
    'Guardian of Faith':sv('dex','20','radiant'),
    'Forbiddance':y=>{ y.damage={parts:[['5d10','radiant']]}; },
    'Lightning Arrow':y=>{ y.scaling={mode:'level',formula:'1d8'}; },
    'Power Word Stun':sv('con'),'Holy Aura':sv('con'),'Sanctuary':sv('wis'),'Antipathy/Sympathy':sv('wis'),'Forcecage':sv('cha'),'Magic Jar':sv('cha'),'Wall of Stone':sv('dex')
  };
  const fix=()=>{ let n=0; Object.values(CAT).forEach(o=>{ const m=String(o&&o.name||'').match(/\[(.*)\]\s*$/); const f=m&&P[m[1]]; if(f&&!o._k26){ o.system=o.system||{}; f(o.system); o._k26=1; n++; } }); return n; };
  const t0=Date.now(); (function w(){ if(Object.keys(CAT).length){ const n=fix(); window._K26n=n; if(n&&typeof C!=='undefined'&&C&&typeof render==='function') try{ render(); }catch(e){} return; } if(Date.now()-t0<15000) setTimeout(w,150); })();
}catch(e){ console.warn('catalog k26',e); } })();
/* ===== Круг 53 (ПГ6-2): что даёт ячейка выше круга заклинания — сверено с SRD 5.2.1 и карточками next.dnd.su. В данных LSS прибавка стояла и там, где с кругом растёт длительность (Метка охотника, Сглаз, Гейс) или ничего не растёт ===== */
const UP_FIX={"Hunter's Mark":'','Hex':'','Geas':'','Web':'','Spike Growth':'','Meld into Stone':'','Wind Wall':'','Control Water':'','Harm':'','Sunbeam':'','Blade Barrier':'','Fire Storm':'','Finger of Death':'','Prismatic Spray':'','Regenerate':'','Sunburst':'','Tsunami':'','Storm of Vengeance':'','Weird':'','Meteor Swarm':'','Power Word Kill':'',
  'Conjure Minor Elementals':'1d8','Conjure Fey':'1d12','Armor of Agathys':'5','Arms of Hadar':'1d6','Hail of Thorns':'1d10','Witch Bolt':'1d12','Cloud of Daggers':'2d4','Blinding Smite':'1d8','Conjure Barrage':'1d8','Hunger of Hadar':'1d6','Staggering Smite':'1d6',"Jallarzi's Storm of Radiance":'1d10'};
/* растёт не весь урон — подпись к прибавке */
const UP_LBL={'Ice Knife':'Урон холодом','Ice Storm':'Дробящий урон','Acid Arrow':'Урон при попадании и в конце хода цели','Vitriolic Sphere':'Начальный урон','Flame Strike':'Урон огнём и урон излучением','Wall of Thorns':'Колющий и рубящий урон','Wall of Ice':'Урон при появлении стены (холодный воздух: +1к6)','Arcane Hand':'Урон кулака (хватка: +2к6)','Glyph of Warding':'Урон взрывной руны','Conjure Celestial':'Лечение и урон','Aid':'Хиты каждой цели','Armor of Agathys':'Временные хиты и урон холодом','Witch Bolt':'Урон первой атаки','Hunger of Hadar':'Урон холодом или кислотой (на выбор)',"Jallarzi's Storm of Radiance":'Урон излучением и урон звуком','Lightning Arrow':'Урон обоих эффектов'};
(function(){ const fix=()=>{ let n=0; Object.values(CAT).forEach(o=>{ const m=String(o&&o.name||'').match(/\[(.*)\]\s*$/), en=m&&m[1]; if(!en||!Object.hasOwn(UP_FIX,en)||!o.system) return; o.system.scaling=UP_FIX[en]?{mode:'level',formula:UP_FIX[en]}:{mode:'',formula:''}; n++; }); return n; };
  const t0=Date.now(); (function w(){ if(Object.keys(CAT).length){ window._K53n=fix(); if(C) try{ render(); }catch(e){} return; } if(Date.now()-t0<15000) setTimeout(w,150); })(); })();
/* ===== Круг 28 (ПВ2-8): заклинания с несколькими дротиками и лучами — плитка показывает число снарядов ===== */
(function(){ try{
  const G=(0,eval), has=n=>{ try{ return G('typeof '+n+'!=="undefined"'); }catch(e){ return false; } };
  const lv=()=>{ try{ return G('lvl')(); }catch(e){ return 1; } };
  if(has('SPELL_TILE')){ const T=G('SPELL_TILE'); if(!T['Magic Missile']) T['Magic Missile']=['3 × (1к4 + 1)','силовое поле, попадают всегда; +1 дротик за круг выше 1-го',0]; }
  if(has('DT_FIX')){ const D=G('DT_FIX');
    if(!Object.getOwnPropertyDescriptor(D,'Eldritch Blast')) Object.defineProperty(D,'Eldritch Blast',{enumerable:true,configurable:true,get(){ const L=lv(), n=L>=17?4:L>=11?3:L>=5?2:1; return 'силовое поле · '+(n===1?'1 луч':n+' луча')+', каждый — отдельная атака'; }});
    if(!D['Scorching Ray']) D['Scorching Ray']='огонь · 3 луча, каждый — отдельная атака; +1 луч за круг выше 2-го';
  }
  /* «Потусторонний разряд» растёт числом лучей, а не костями: плитка не должна писать «2к10» на 5 уровне */
  const fix=()=>{ let n=0; Object.values(G('CAT')).forEach(o=>{ const m=String(o&&o.name||'').match(/\[(.*)\]\s*$/); if(!m) return; const y=o.system||{};
      if(m[1]==='Eldritch Blast'&&y.scaling&&y.scaling.mode==='cantrip'){ y.scaling={mode:'',formula:''}; n++; }
      if(m[1]==='Scorching Ray'&&y.scaling&&y.scaling.mode==='level'&&!y.scaling.formula){ y.scaling={mode:'',formula:''}; n++; } }); return n; };
  const t0=Date.now(); (function w(){ let ok=false; try{ ok=Object.keys(G('CAT')).length>0; }catch(e){} if(ok){ window._K28n=fix(); return; } if(Date.now()-t0<15000) setTimeout(w,150); })();
}catch(e){ console.warn('catalog k28',e); } })();

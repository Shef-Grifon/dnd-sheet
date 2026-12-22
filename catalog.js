/* Полный каталог next.dnd.su (заполняется ночным агентом-каталогизатором): cat/*.json — название, цифры, своё короткое описание, путь на dnd.su. Подключение к справочнику — в этом файле.
   cat/items.json — магические предметы, cat/gear.json — снаряжение: {n, en, p (путь), k (вид), r (редкость; несколько — через запятую), a («настройка …» или ""), c (цена, зм), cs (цена строкой, если их несколько), w (вес, фнт), d (наше описание)}.
   Записи, которых ещё нет в приложении, добавляются: магические — в MAGIC_ITEMS (раздел «Магические предметы», поиск, «Добавить себе»), снаряжение — в ITEMS. Существующие не дублируются (сравнение по нормализованному названию и по пути на dnd.su). */
const CATX={items:[],gear:[],byName:{},added:{items:0,gear:0},skipped:[],done:false,p:null};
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
    CATX.done=true; }
  function waitDsu(ms){ return new Promise(res=>{ const t0=Date.now(); (function f(){ if((typeof DSU!=='undefined'&&DSU)||Date.now()-t0>ms) res(); else setTimeout(f,100); })(); }); }
  function load(){ if(CATX.p) return CATX.p;
    CATX.p=Promise.all([fetch('cat/items.json').then(r=>r.json()).catch(()=>[]),fetch('cat/gear.json').then(r=>r.json()).catch(()=>[]),waitDsu(4000)])
      .then(([a,b])=>{ try{ merge(a||[],b||[]); }catch(e){ console.warn('catalog',e); CATX.done=true; } }); return CATX.p; }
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
    return _rv(cfg); }; }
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
  const BX={added:0,skipped:[],done:false,p:null,f:{type:'',size:'',cr:''}}; window.CATB=BX;
  const SZ=['Крошечный','Маленький','Средний','Большой','Огромный','Громадный'];
  const low=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[«»"]/g,'').replace(/\s+/g,' ').trim();
  const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
  const url=p=>'https://next.dnd.su'+String(p||'').replace(/\/$/,'')+'/';
  function toCr(x){ return {id:'nd-'+String(x.p).split('/').pop(),n:x.n,en:x.en,type:x.type,size:x.size,cr:x.cr,ac:x.ac,hp:x.hp,hd:x.hd||'',spd:x.sp&&Object.keys(x.sp).length?x.sp:{walk:0},hover:!!x.hov,
    ab:x.st&&x.st.length===6?x.st:[10,10,10,10,10,10],sk:x.sk||{},pp:x.pp||10,dv:x.dv||0,bs:x.bs||0,ts:x.ts||0,tr:x.tr||[],act:x.act||[],special:false,cat:x}; }
  function mergeB(arr){
    const byEn=new Map(), byN=new Map(); CR.forEach(c=>{ if(c.en) byEn.set(low(c.en),c); byN.set(low(c.n),c); });
    arr.forEach(x=>{ const old=byEn.get(low(x.en))||byN.get(low(x.n));
      if(old){ if(!old.cat){ old.catp=x.p; if(!old.sizeX) old.sizeX=x.size; } BX.skipped.push(x.n); return; }
      const c=toCr(x); CR.push(c); byEn.set(low(x.en),c); byN.set(low(x.n),c); BX.added++; });
    if(typeof REF_IDX!=='undefined') REF_IDX=null; BX.done=true;
    try{ if(typeof C!=='undefined'&&C){ renderFeats(); renderFight(); wildBanner(); applyCollapse(); } }catch(e){} }
  const waitCr=ms=>new Promise(res=>{ const t0=Date.now(); (function w(){ if(CR.length||Date.now()-t0>ms) return res(); setTimeout(w,150); })(); });
  function loadB(){ if(BX.p) return BX.p;
    BX.p=Promise.all([fetch('cat/best.json').then(r=>r.json()).catch(()=>[]),waitCr(10000)]).then(([a])=>{ try{ mergeB(a||[]); }catch(e){ console.warn('catalog best',e); BX.done=true; } }); return BX.p; }
  window.catbLoad=loadB;
  /* фильтры по типу, размеру и ПО в окне бестиария */
  const crKey=c=>CRS(c.cr);
  const sizesOf=c=>String(c.cat?.size||c.sizeX||c.size||'').split(/\s+или\s+/).map(cap);
  const typeOf=c=>low(c.type).replace(/\s*\(.*$/,'');
  const okF=c=>(!BX.f.type||typeOf(c)===BX.f.type)&&(!BX.f.size||sizesOf(c).includes(BX.f.size))&&(!BX.f.cr||crKey(c)===BX.f.cr);
  const _ob=window.openBest; window.openBest=function(mode){ const r=_ob.apply(this,arguments);
    try{ const bl=document.getElementById('blist'); if(bl&&!document.getElementById('bxf')){
      const pool=CR.filter(c=>(mode||'view')!=='wild'||c.type==='зверь');
      const types=[...new Set(pool.map(typeOf))].filter(Boolean).sort((a,b)=>a.localeCompare(b,'ru'));
      const sizes=SZ.filter(s=>pool.some(c=>sizesOf(c).includes(s)));
      const crs=[...new Set(pool.map(c=>c.cr))].sort((a,b)=>a-b).map(CRS);
      ['type','size','cr'].forEach(k=>{ const v=BX.f[k]; if(v&&!(k==='type'?types:k==='size'?sizes:crs).includes(v)) BX.f[k]=''; });
      const sel=(k,lbl,vals,show)=>'<select data-bxf="'+k+'" style="flex:1;min-width:0" onchange="CATB.f.'+k+'=this.value;bestList()"><option value="">'+lbl+'</option>'+vals.map(v=>'<option value="'+esc(v)+'"'+(BX.f[k]===v?' selected':'')+'>'+esc(show?show(v):v)+'</option>').join('')+'</select>';
      bl.insertAdjacentHTML('beforebegin','<div id="bxf" style="display:flex;gap:6px;margin-top:8px">'+sel('type','Тип: все',types,cap)+sel('size','Размер: все',sizes)+sel('cr','ПО: все',crs,v=>'ПО '+v)+'</div><div id="bxn" class="muted" style="font-size:12px;margin-top:4px"></div>'); bestList(); } }catch(e){ console.warn(e); }
    return r; };
  const _bl=window.bestList; window.bestList=function(){ const all=CR; const on=BX.f.type||BX.f.size||BX.f.cr; if(on) CR=all.filter(okF);
    try{ return _bl.apply(this,arguments); } finally{ CR=all; const n=document.getElementById('bxn'); if(n){ const k=document.querySelectorAll('#blist .pkrow').length; n.textContent='Показано: '+k+(on?' (фильтр)':'')+' из '+all.filter(c=>BQ.mode!=='wild'||c.type==='зверь').length; } } };
  /* карточка: наше описание, доп. строки и ссылка на dnd.su */
  const _sb=window.statBlock; window.statBlock=function(c){ let h=_sb.apply(this,arguments); try{ const x=c&&c.cat;
    if(x){ const row=(l,v)=>v?'<div><b>'+l+'</b> '+esc(v)+'</div>':'';
      const ext=(x.d?'<p class="muted" style="margin:4px 0">'+esc(x.d)+'</p>':'')+row('Мировоззрение',x.al)+row('Спасброски',x.sv)+row('Уязвимости',x.vul)+row('Сопротивления',x.res)+row('Иммунитеты',x.imm)+row('Языки',x.lang)+
        '<div><b>Опыт</b> '+(x.xp||0)+' · <b>БВ</b> +'+(x.pb||2)+(x.leg?' · <b>Легендарных действий</b> '+x.leg:'')+'</div>';
      h=h.replace(/(<div class="sbab">[\s\S]*?<\/div>)/,'$1'+ext);
      if(x.size&&x.size!==c.size) h=h.replace('<div class="muted">'+c.size+' ','<div class="muted">'+esc(x.size)+' ');
      h=h.replace(/<div class="muted" style="font-size:11px">SRD 5\.2, CC-BY-4\.0<\/div>/,'<div class="muted" style="font-size:11px">Числа по next.dnd.su; особенности — кратко, полный текст по ссылке. <a href="'+url(x.p)+'" target="_blank" rel="noopener">Подробнее на dnd.su →</a></div>'); }
    else if(c&&c.catp&&!/dnd\.su/.test(h)) h=h.replace(/<\/div>$/,'<div style="font-size:11px"><a href="'+url(c.catp)+'" target="_blank" rel="noopener">Подробнее на dnd.su →</a></div></div>'); }catch(e){} return h; };
  /* окна бестиария и превращения ждут загрузки */
  ['openBest','wildPick','crShow'].forEach(name=>{ const f=window[name]; if(typeof f!=='function') return;
    window[name]=function(){ const a=arguments; if(BX.done) return f.apply(this,a); loadB().then(()=>f.apply(this,a)); }; });
  const idle=window.requestIdleCallback||(f=>setTimeout(f,1500)); idle(()=>loadB(),{timeout:5000});
})();

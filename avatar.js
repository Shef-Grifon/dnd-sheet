/* Заглушки портретов: своя картинка на каждое сочетание вида и класса (10 видов PHB 2024 × 12 классов).
   Стиль «Б2 + В2 с белыми акцентами»: тёмная фигура, светящийся контур цвета класса, белые приметы вида и класса.
   Картинка собирается из частей: голова — по виду, одежда и предмет — по классу. Используется, когда своей картинки нет. */
(function(){
const AVA_COL={wizard:'#8b7cf6',paladin:'#f0a35a',barbarian:'#e5604f',rogue:'#8f97a6',ranger:'#5bb57a',cleric:'#e9d36b',warlock:'#b45ad6',fighter:'#5d9be0',bard:'#e57fb0',druid:'#7fbf4a',monk:'#4fc1c1',sorcerer:'#e0784f'};
/* класс w — белая заливка (примета), wl — белая линия, e — белые глаза и т. п. */
const EYES='<circle cx="54" cy="46" r="1.8" class="e"/><circle cx="66" cy="46" r="1.8" class="e"/>';
const HEAD={
 human:'<ellipse cx="60" cy="46" rx="15" ry="18"/>'+EYES,
 elf:'<ellipse cx="60" cy="46" rx="15" ry="18"/><path d="M46 42 L34 32 L47 50Z M74 42 L86 32 L73 50Z"/><circle cx="44" cy="52" r="1.6" class="w"/>'+EYES,
 dwarf:'<ellipse cx="60" cy="46" rx="15" ry="18"/><path d="M46 52 Q48 78 60 80 Q72 78 74 52 Q66 60 60 58 Q54 60 46 52Z"/><circle cx="56" cy="72" r="1.6" class="w"/><circle cx="64" cy="72" r="1.6" class="w"/>'+EYES,
 halfling:'<ellipse cx="60" cy="48" rx="14" ry="16"/><path d="M45 42 q2 -12 10 -10 q4 -8 10 -2 q8 -4 10 8 q-6 -6 -15 -4 q-9 -2 -15 8Z"/><path d="M47 47 l-4 -3 l3 6Z M73 47 l4 -3 l-3 6Z"/>'+EYES.replace(/cy="46"/g,'cy="48"'),
 gnome:'<ellipse cx="60" cy="48" rx="14" ry="16"/><path d="M47 44 L32 38 L47 52Z M73 44 L88 38 L73 52Z"/><path d="M58 50 q2 6 4 0" fill="none"/><path d="M50 33 q10 -10 20 0" fill="none" class="wl"/>'+EYES.replace(/cy="46"/g,'cy="47"'),
 orc:'<ellipse cx="60" cy="46" rx="15" ry="18"/><path d="M46 44 L40 39 L46 49Z M74 44 L80 39 L74 49Z"/><path d="M53 61 l-1.5 -8 l4.5 1Z M67 61 l1.5 -8 l-4.5 1Z" class="w"/>'+EYES,
 goliath:'<ellipse cx="60" cy="46" rx="16" ry="19"/><path d="M50 40 l4 3 M66 43 l4 -3 M56 56 l3 2" fill="none" class="wl"/>'+EYES,
 tiefling:'<ellipse cx="60" cy="46" rx="15" ry="18"/><path d="M51 32 Q42 20 48 11 Q50 22 57 29Z M69 32 Q78 20 72 11 Q70 22 63 29Z"/><path d="M48 11 q-1 5 1 8 l2 -2Z M72 11 q1 5 -1 8 l-2 -2Z" class="w"/>'+EYES,
 dragonborn:'<path d="M44 52 Q44 30 60 28 Q78 30 80 46 L84 54 Q80 60 72 60 L70 66 Q60 70 50 64 Q44 60 44 52Z"/><path d="M50 30 L44 20 M58 28 L56 16 M66 29 L70 18" fill="none"/><circle cx="44" cy="20" r="1.6" class="w"/><circle cx="56" cy="16" r="1.6" class="w"/><circle cx="70" cy="18" r="1.6" class="w"/><path d="M68 51 h6" fill="none"/><circle cx="62" cy="42" r="1.8" class="e"/>',
 aasimar:'<ellipse cx="60" cy="46" rx="15" ry="18"/><ellipse cx="60" cy="24" rx="13" ry="3.5" fill="none" class="wl"/>'+EYES.replace(/class="e"/g,'class="w"'),
};
const BODY='<path d="M22 120 Q24 84 44 76 Q60 84 76 76 Q96 84 98 120Z"/>';
const CLS={
 wizard:'<path d="M42 34 L60 3 L78 34Z"/><path d="M60 14 l1.5 3.5 l3.5 0.5 l-2.6 2.4 l0.7 3.6 l-3.1 -1.8 l-3.1 1.8 l0.7 -3.6 l-2.6 -2.4 l3.5 -0.5Z" class="w"/><path d="M34 34 h52" fill="none"/><path d="M99 120 V40" fill="none"/><circle cx="99" cy="36" r="5" class="e"/>',
 paladin:'<path d="M44 76 L60 98 L76 76" fill="none"/><path d="M84 92 h22 v14 q-11 12 -22 0Z"/><path d="M95 95 v11 M89 99 h12" fill="none" class="wl"/>',
 barbarian:'<path d="M30 86 L90 112" fill="none"/><path d="M98 38 L101 116" fill="none"/><path d="M92 38 q16 0 18 13 q-13 -3 -18 4Z"/><path d="M108 46 q2 3 2 5" fill="none" class="wl"/>',
 rogue:'<path d="M38 62 Q36 22 60 20 Q84 22 82 62 Q76 40 60 38 Q44 40 38 62Z"/><path d="M91 97 L105 83" fill="none" class="wl"/><path d="M88 93 l6 6" fill="none"/>',
 ranger:'<path d="M40 58 Q38 24 60 22 Q82 24 80 58 Q74 38 60 36 Q46 38 40 58Z"/><path d="M100 46 Q86 80 100 114" fill="none"/><path d="M100 46 V114" fill="none" class="wl"/>',
 cleric:'<path d="M55 84 h10 v24 h-10Z M48 90 h24 v8 h-24Z" class="e"/>',
 warlock:'<path d="M38 62 Q36 20 60 18 Q84 20 82 62 Q76 40 60 38 Q44 40 38 62Z"/><circle cx="99" cy="90" r="8"/><circle cx="99" cy="90" r="3.2" class="w"/><path d="M99 82 v-7" fill="none"/>',
 fighter:'<path d="M42 40 Q42 21 60 21 Q78 21 78 40 L78 50 H72 V40 H48 V50 H42Z"/><path d="M101 40 V100" fill="none" class="wl"/><path d="M101 100 V116" fill="none"/><path d="M94 100 h14" fill="none"/>',
 bard:'<path d="M43 35 Q44 21 62 21 Q81 23 80 35 Q62 30 43 35Z"/><path d="M76 25 q8 -10 16 -15 q-4 11 -14 18Z" class="w"/><path d="M96 92 L106 60 L111 62 L101 94Z"/><path d="M104 56 h9 v6 h-9Z"/><path d="M84 92 q-2 -12 10 -12 q10 -2 14 8 q4 14 -10 20 q-14 4 -14 -16Z"/><circle cx="97" cy="96" r="3.2" class="w"/><path d="M98 95 L108 61 M101 96 L110 62" fill="none" class="wl" stroke-width="1"/>',
 druid:'<path d="M44 34 Q40 22 46 16 M44 26 l-6 -4 M76 34 Q80 22 74 16 M76 26 l6 -4" fill="none"/><path d="M52 30 q-4 -6 0 -10 q4 4 0 10Z M68 30 q4 -6 0 -10 q-4 4 0 10Z M60 28 q-3 -7 0 -11 q3 4 0 11Z" class="w"/><path d="M100 120 V44 q-6 -6 0 -12 q6 6 0 12" fill="none"/>',
 monk:'<path d="M44 76 L60 92 L76 76 M60 92 L50 120 M60 92 L70 120" fill="none"/><path d="M45 38 h30" fill="none" class="wl"/><path d="M75 38 l8 4 l-2 4 M75 38 l7 -1" fill="none" class="wl"/>',
 sorcerer:'<path d="M44 76 Q60 90 76 76" fill="none"/><path d="M100 104 q-8 -6 -4 -14 q2 6 6 4 q-2 -8 4 -14 q2 10 6 12 q4 8 -4 14Z"/><circle cx="96" cy="78" r="1.6" class="w"/><circle cx="108" cy="80" r="1.4" class="w"/><circle cx="103" cy="70" r="1.2" class="w"/><path d="M102 102 q-3 -4 0 -8 q3 4 0 8Z" class="w"/>',
};
const SPEC_RX=[['aasimar',/аасимар|aasimar/i],['dragonborn',/драконорожд|dragonborn/i],['dwarf',/дварф|дворф|dwarf/i],['elf',/эльф|дроу|elf|drow/i],['gnome',/гном|gnome/i],['goliath',/голиаф|goliath/i],['halfling',/полурослик|halfling/i],['orc',/орк|\borc/i],['tiefling',/тифлинг|tiefling/i],['human',/человек|human/i]];
function avaSpec(c){ const r=c?.d?.info?.race||{}; const s=(r.id||'')+' '+(r.value||''); for(const [k,rx] of SPEC_RX) if(rx.test(s)) return k; return 'human'; }
function avaCls(c){ const k=c?.d?.info?.charClass?.id||''; if(AVA_COL[k]) return k; const v=(c?.d?.info?.charClass?.value||'')+' '+(c?.d?.info?.charSubclass?.value||''); const M={'волшеб':'wizard','паладин':'paladin','варвар':'barbarian','плут':'rogue','следопыт':'ranger','жрец':'cleric','колдун':'warlock','воин':'fighter','бард':'bard','друид':'druid','монах':'monk','чародей':'sorcerer','wizard':'wizard','paladin':'paladin','barbarian':'barbarian','rogue':'rogue','ranger':'ranger','cleric':'cleric','warlock':'warlock','fighter':'fighter','bard':'bard','druid':'druid','monk':'monk','sorcerer':'sorcerer','мистический рыцарь':'fighter','мистический ловкач':'rogue','чемпион':'fighter','мастер боевых искусств':'fighter','вор':'rogue','убийца':'rogue','воплотитель':'wizard','прорицатель':'wizard','оградитель':'wizard','иллюзионист':'wizard','берсерк':'barbarian'}; /* F33-6: английские названия и подкласс без класса */ const lv=v.toLowerCase(); let best='', at=1e9; for(const t in M){ const i=lv.indexOf(t); if(i>=0&&i<at){ at=i; best=M[t]; } } return best; } /* мультикласс текстом — первый класс */
let AVA_N=0;
window.avaSvg=function(sp,cl){ const c=AVA_COL[cl]||'#9aa0ad', id='av'+(++AVA_N);
  const art=BODY+(HEAD[sp]||HEAD.human)+(CLS[cl]||'');
  const fx=art.replace(/class="wl"/g,'stroke="#fff"').replace(/class="w"/g,'fill="#fff" stroke="#fff" stroke-width="1"').replace(/class="e"/g,'fill="#fff" stroke="#fff"');
  return '<svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true" style="display:block"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+c+'" stop-opacity=".6"/><stop offset="1" stop-color="#1b1e26"/></linearGradient></defs><rect width="120" height="120" fill="url(#'+id+')"/><g fill="#0f1116" fill-opacity=".85" stroke="'+c+'" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" style="filter:drop-shadow(0 0 4px '+c+')">'+fx+'</g></svg>'; };
window.avaFor=c=>avaSvg(avaSpec(c),avaCls(c));
/* подменяем вывод аватарки: своя картинка — как раньше, иначе — портрет по виду и классу (инициалы остаются для подсказки) */
if(typeof avaSet==='function'){ const _s=avaSet; window.avaSet=avaSet=function(el,c){ _s(el,c); if(el&&!c.ui?.avatar){ el.innerHTML=avaFor(c); el.title=(typeof initials==='function'?initials(c):''); el.classList.add('avsvg'); } else if(el) el.classList.remove('avsvg'); }; }
if(typeof avaHtml==='function'){ const _h=avaHtml; window.avaHtml=avaHtml=function(c,big){ if(c.ui?.avatar) return _h(c,big); return '<div class="avatar avsvg'+(big?' big':'')+'">'+avaFor(c)+'</div>'; }; }
const st=document.createElement('style'); st.textContent='.avatar.avsvg{padding:0;background:#1b1e26}.avatar.avsvg svg{width:100%;height:100%}'; document.head.appendChild(st);
if(typeof C!=='undefined'&&C&&document.getElementById('avatar')) try{ avaSet(document.getElementById('avatar'),C); }catch(e){}
})();
/* V1-41: тост шага мастера исчезает при переходе на другой шаг (если показан не только что) */
(function(){ const hide=()=>{ const t=document.getElementById('toast'); if(t&&t.style.display!=='none'&&Date.now()-(t._ts||0)>400){ t.style.display='none'; } };
  ['crRender','luRender'].forEach(f=>{ const o=window[f]; if(typeof o!=='function') return; window[f]=function(){ hide(); return o.apply(this,arguments); }; }); })();
/* Р3, Ф-12 / fuzz: единые обозначения сразу после отрисовки (не ждать наблюдателя): 1к6, «футов», минус «−» перед числом */
(function(){ const MINUS_RX=/(^|[\s(\/:;,=«])-(?=\d)/g;
  const minusFix=root=>{ if(!root) return; const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>/(^|[\s(\/:;,=«])-\d/.test(n.nodeValue)&&!n.parentElement?.closest('textarea,input,script,style,svg,[contenteditable],code,pre')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}); const L=[]; while(tw.nextNode()) L.push(tw.currentNode); L.forEach(t=>{ t.nodeValue=t.nodeValue.replace(MINUS_RX,'$1−'); }); };
  const SKIP='textarea,input,script,style,svg,option,select,[contenteditable],code,pre,header,nav,.noic,summary,h3,h4';
  const sweep=el=>{ try{ if(!el||typeof R13_UNIT_RX==='undefined') return; const UR=new RegExp(R13_UNIT_RX.source,'g'), Q=/\dd|(^|[^A-Za-z0-9])d(4|6|8|10|12|20|100)|фт|-\d/;
    const tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>Q.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}); const L=[]; while(tw.nextNode()) L.push(tw.currentNode);
    L.forEach(t=>{ const p=t.parentElement; if(!p||p.closest(SKIP)) return; let v=t.nodeValue; if(R13_UNIT_RX.test(v)) v=v.replace(UR,(m,dn,ds,ft)=>{ if(ds) return dn+'к'+ds; const last=String(ft).match(/(\d+)$/)[1]; return ft.replace(/\s/g,'')+'\u00a0'+ftWord(last); }); v=v.replace(MINUS_RX,'$1−'); if(v!==t.nodeValue) t.nodeValue=v; }); }catch(e){} };
  window.r3Sweep=sweep;
  if(typeof openSheet==='function'){ const _o=openSheet; openSheet=function(){ const x=_o.apply(this,arguments); sweep($('sheet')); return x; }; }
  new MutationObserver(ms=>{ for(const m of ms) m.addedNodes.forEach(n=>{ const el=n.nodeType===1?n:n.parentElement; if(el&&el.closest&&el.closest('main,#sheet,.toast')) minusFix(el); }); }).observe(document.body,{childList:true,subtree:true});
})();
/* Р3, F38-1/2, F39-1..4: временное состояние окон привязано к персонажу — при смене персонажа сбрасывается */
(function(){ let lastId=null;
  window.r3ResetState=function(){ try{ MCS=null; }catch(e){} try{ SRX={arc:{},nat:{},sp:0}; }catch(e){} try{ SR={n:1,roll:''}; }catch(e){} try{ STEED={L:2,t:'celestial'}; }catch(e){} try{ SM={k:'beast',v:'land',L:2}; }catch(e){} try{ ARC=null; }catch(e){}
    try{ PK.q=''; PK.l='all'; PK.all=false; PK.cls='mine'; delete PK.open; }catch(e){} };
  if(typeof render==='function'){ const _r=render; render=function(){ const id=C&&C.id; if(id!==lastId){ if(lastId!==null) r3ResetState(); lastId=id; } return _r.apply(this,arguments); }; }
  if(typeof luApply==='function'){ const _a=luApply; luApply=function(){ if(typeof LV!=='undefined'&&LV&&LV.cid&&C&&LV.cid!==C.id){ LV=null; try{ closeSheet(); }catch(e){} toast('Повышение готовилось для другого персонажа — откройте его заново'); return; } return _a.apply(this,arguments); }; }
  if(typeof mcApply==='function'){ const _m=mcApply; mcApply=function(){ if(typeof MCS!=='undefined'&&MCS&&MCS.k&&MCS.k===cls()){ toast('Это основной класс — выберите другой'); return; } return _m.apply(this,arguments); }; }
})();
/* Р3: то же для частичной отрисовки вкладок (renderMagic, renderFight, renderItems…) */
(function(){ const T={renderMagic:'tab-magic',renderFight:'tab-fight',renderItems:'tab-items',renderSkills:'tab-skills',renderChar:'tab-char',renderFeats:'tab-feats',renderNotes:'tab-notes'}; Object.keys(T).forEach(n=>{ try{ const f=window[n]; if(typeof f!=='function') return; window[n]=function(){ const x=f.apply(this,arguments); try{ r3Sweep(document.getElementById(T[n])); }catch(e){} return x; }; }catch(e){} }); })();
/* Р3, ПВ2-12: повторное добавление из окна «Состояния и эффекты» не снимает эффект — тост «уже действует» с кнопкой «Снять» (повторное нажатие в коде/списке по-прежнему снимает, F31-2) */
(function(){ if(typeof addFx!=='function') return; const _a=addFx; addFx=function(n){ const pick=window._fxPick; window._fxPick=0;
  try{ if(pick&&C){ const F=C.ui.fx||[]; const on=F.some(f=>f[0]===n)||((typeof FX_CHOOSE!=='undefined'&&FX_CHOOSE.includes(n))&&F.some(f=>String(f[0]).startsWith(n+' ('))); if(on){ toast('«'+esc(n)+'» уже действует<br><button class="btn" style="margin-top:6px" onclick="addFx(\''+String(n).replace(/[\\']/g,'\\$&').replace(/"/g,'&quot;')+'\')">Снять</button>'+(typeof concIs==='function'&&concIs(n)&&!F.some(f=>f[0]===n+' (от союзника)')?' <button class="btn" style="margin-top:6px" onclick="addFx(\''+String(n).replace(/[\\']/g,'\\$&').replace(/"/g,'&quot;')+'\',\'\',\'buff\',\'ally\')">Ещё и от союзника</button>':''),6000); return; } } }catch(e){}
  return _a.apply(this,arguments); }; })();
/* Р3, ПВ2-11: один счётчик боеприпасов — «−» на «Бою» меняет количество стрел/болтов в «Вещах» (снаряжение или сокровища) */
(function(){ if(typeof ammoStep!=='function') return; const ammoItem=w=>{ const nm=(w.name?.value||'').toLowerCase().replace(/ё/g,'е'), want=/(^|[^а-я])лук/.test(nm)?/^стрел/:/арбалет/.test(nm)?/^болт/:/праща/.test(nm)?/^(пул|снаряд)/:/трубк/.test(nm)?/^игл/:null; if(!want) return null;
    const L=(C.ui.gear||[]).flatMap(g=>g.items||[]).concat(C.ui.loot||[]); const nn=x=>String(x.n||'').toLowerCase().replace(/ё/g,'е'), G=L.filter(x=>x&&x.qty!=null&&x.qty!==''&&want.test(nn(x))); return G.length?G.filter(x=>nn(x)===nn(G[0])):null; }; /* ПГ2-2: одинаковые записи из двух наборов — вместе */
  window.ammoItem=ammoItem;
  const _o=ammoOf; ammoOf=function(w){ try{ C.ui.ammo=C.ui.ammo||{}; if(C.ui.ammo[w.id]==null){ const it=ammoItem(w); if(it) return it.reduce((a,x)=>a+(+x.qty||0),0); } }catch(e){} return _o.apply(this,arguments); };
  const _s=ammoStep; ammoStep=function(id,d){ try{ const w=(C.d.weaponsList||[]).find(x=>x.id===id); C.ui.ammo=C.ui.ammo||{}; const G=w&&C.ui.ammo[id]==null&&ammoItem(w); if(G){ const it=(d<0&&G.find(x=>+x.qty>0))||G[0]; it.qty=Math.max(0,(+it.qty||0)+d); save(); renderFight(); if(typeof renderItems==='function') renderItems(); applyCollapse(); return; } }catch(e){} return _s.apply(this,arguments); }; })();

/* Умения и способности: подсказки из справочника при ручном добавлении, спойлер + ресурс одной строкой (как в LSS). */
/* ---- подсказки ---- */
let ABIL_SUG=null;
function abilSug(){ if(ABIL_SUG) return ABIL_SUG; const m=new Map(), add=(n,d,s)=>{ if(n&&!m.has(n)) m.set(n,{n,d:d||'',s}); };
  try{ Object.entries(CLS).forEach(([k,c])=>{ const cn=(typeof CLASS_RU!=='undefined'&&CLASS_RU[k])||k; Object.values(c.f||{}).forEach(L=>L.forEach(f=>add(f[0],f[1],cn)));
    Object.values(c.subs||{}).forEach(sb=>Object.values(sb.f||{}).forEach(L=>L.forEach(f=>add(f[0],f[1],sb.n)))); }); }catch(e){}
  try{ Object.values(PHB_SUBS).forEach(o=>Object.values(o).forEach(sb=>Object.values(sb[1]||{}).forEach(L=>L.forEach(f=>add(f[0],f[1],sb[0]))))); }catch(e){}
  try{ FEATS.forEach(f=>add(f[0],f[2],'Черта')); ORIGIN_FEATS.forEach(f=>add(f[0],f[1],'Черта происхождения')); BOONS.forEach(f=>add(f[0],f[1],'Эпический дар')); }catch(e){}
  try{ STYLES.forEach(f=>add('Боевой стиль: '+f[0],f[1],'Боевой стиль')); Object.values(STYLES_ALT).forEach(f=>add('Боевой стиль: '+f[0],f[1],'Боевой стиль')); }catch(e){}
  try{ INV.forEach(f=>add(f[0],f[2],'Воззвание')); META.forEach(f=>add(f[0],f[1],'Метамагия')); }catch(e){}
  try{ Object.values(SPEC).forEach(sp=>(sp.tr||[]).forEach(f=>add(f[0],f[1],sp.n))); Object.values(SPECIES).forEach(o=>Object.values(o).forEach(L=>(L||[]).forEach(f=>add(f[0],f[1],'Вид')))); }catch(e){}
  return ABIL_SUG=[...m.values()]; }
function abilPick(v){ const e=abilSug().find(x=>x.n===v); if(!e) return; const d=$('bd'); if(d&&!d.value.trim()) d.value=e.d; const h=$('bsrc'); if(h) h.textContent='Из справочника: '+e.s; }
/* ---- ресурс, привязанный к блоку (по названию) ---- */
const resNorm=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/^(заряды|ресурс|черта|боевой стиль)\s*:\s*/,'').replace(/[«»"().,:!—–\-]/g,' ').replace(/\s+/g,' ').trim();
function resFor(title){ const t=resNorm(title); if(t.length<3) return null; const L=Object.values(C.d.resources||{}).filter(r=>r&&!r.isDeleted); /* точное название — первым: у «Ярости богов» свой счётчик, а не «Ярости» */ return L.find(r=>resNorm(r.name)===t)||L.find(r=>{ const n=resNorm(r.name); return n.length>5&&t.length>5&&(t.startsWith(n)?!resOther(t):n.startsWith(t)&&!resOther(n)); })||null; }
/* круг 51: начало совпало, но это название другого умения («Ярость стихий» друида — не «Ярость») */
let RES_KN=null; function resOther(t){ if(!RES_KN){ RES_KN=new Set(); Object.values(CLS).forEach(c=>[c.f,...Object.values(c.subs).map(s=>s.f)].forEach(f=>Object.values(f).forEach(a=>a.forEach(x=>RES_KN.add(resNorm(x[0])))))); } return RES_KN.has(t); }
function resInline(r){ const one=r.srOne||+r.shortRestRegain; return '<span class="rinl" onclick="event.stopPropagation()" title="'+(one?'+1 за короткий, все за долгий':(r.isShortRest?'короткий':'долгий')+' отдых')+'"><span class="rest">'+(one?'☀1':r.isShortRest?'☀':'☾')+'</span><span class="pm s" onclick="resStep(\''+jsq(resK(r))+'\',-1)">−</span><b>'+(r.current??rmax(r))+'/'+rmax(r)+'</b><span class="pm s" onclick="resStep(\''+jsq(resK(r))+'\',1)">+</span></span>'; }
/* короткие «что нужно» из описания: кубики, спасбросок, дистанция, действие */
/* F60-2: «Сл 8 + модификатор …» — это формула, а не «Сл 8»: считаем число персонажа. Из двух характеристик («Силы или Ловкости») — большая; незнакомую формулу не показываем */
const DC_AB={сил:'str',лов:'dex',тел:'con',инт:'int',муд:'wis',хар:'cha'};
function dcText(t){ const m=String(t||'').match(/Сл\s*(?:=|:|равна)?\s*(\d+)((?:\s*(?:\+|плюс)\s*(?:(?:ваш\S*|модификатор\S*|бонус\S*|владени\S*|мастерств\S*|(?:Сил|Ловкост|Телосложени|Интеллект|Мудрост|Харизм)[а-яё]*|или|и)(?![а-яё])\s*)+)*)/i); if(!m) return ''; let n=+m[1]; const f=m[2]||'';
  if(!f.trim()) return /^\s*(\+|плюс)/.test(String(t).slice(m.index+m[0].length))?'':'Сл '+n; if(typeof C==='undefined'||!C) return '';
  for(const p of f.split(/\+|плюс/i).slice(1)){ const a=[...p.matchAll(/(?:^|[^а-яё])(сил|лов|тел|инт|муд|хар)/gi)].map(x=>mod(DC_AB[x[1].toLowerCase()])); const pb=/владени|мастерств/i.test(p); if(!a.length&&!pb) return ''; if(a.length) n+=Math.max(...a); if(pb) n+=prof(); }
  return 'Сл '+n; }
function abilChips(txt){ const t=String(txt||''); const out=[]; const ab={Силы:'Сил',Ловкости:'Лов',Телосложения:'Тел',Интеллекта:'Инт',Мудрости:'Мдр',Харизмы:'Хар'};
  (t.match(/\b\d*[кd]\d+(\s*[+\-]\s*\d+)?/g)||[]).slice(0,2).forEach(x=>out.push(x.replace(/\s/g,'').replace('d','к')));
  const sv=t.match(/спасбросок?\w*\s+(Силы|Ловкости|Телосложения|Интеллекта|Мудрости|Харизмы)/i); if(sv) out.push('спасбросок '+sv[1][0].toUpperCase()+sv[1].slice(1).toLowerCase());
  const dc=dcText(t); if(dc) out.push(dc);
  const rg=t.match(/(\d+)\s*(?:фт|фут)/); if(rg) out.push(ftN(rg[1]));
  const ac=t.match(/(бонусным действием|реакцией|действием)/i); if(ac) out.push(ac[1].toLowerCase()==='действием'?'действие':ac[1].toLowerCase()==='реакцией'?'реакция':'бонусное'); else { const n=t.match(BA_NOM); if(n) out.push(/^р/i.test(n[2])?'реакция':'бонусное'); }
  return [...new Set(out)].slice(0,4); }
/* F1-7: кубики, растущие с уровнем класса, — метка по текущему уровню, а не из текста умения */
const psiDie=L=>L>=17?12:L>=11?10:L>=5?8:6;
/* круг 49 (F60-1, F60-2, F60-6): чьё это умение. Подпись «Плут, 3 ур.» / «Клинок души (Плут), 3 ур.» / название подкласса — точный ответ; без подписи — класс персонажа, у которого такое умение есть (основной первым). Своё умение с похожим названием ничьё: у него остаётся только то, что написано в тексте */
const abTtl=t=>{ let s=String(t||'').replace(/^(?:Черта|Умение)\s*:\s*/,'').replace(/\s*\([^()]*\)\s*$/,'').trim(); const a=s.indexOf(': '); if(a>0) s=s.slice(0,a).trim(); return typeof luNameShow==='function'?luNameShow(s):s; };
const abLow=s=>String(s||'').toLowerCase().replace(/ё/g,'е');
function abHas(k,ttl){ const L=lvOf(k); if(!L||!CLS[k]) return false; const n=abLow(abTtl(ttl)), s=subOf(k), F=[CLS[k].f,s&&CLS[k].subs?.[s]?.f].filter(Boolean); return F.some(f=>Object.values(f).some(a=>a.some(x=>abLow(abTtl(x[0]))===n))); }
function abOwn(ttl,lab){ if(!C) return ''; const K=[cls()].concat((C.ui.mc||[]).map(m=>m.k)).filter((k,i,a)=>k&&a.indexOf(k)===i), l=abLow(lab);
  if(l){ const x=K.find(k=>CLASS_RU[k]&&new RegExp('(^|[^а-я])'+abLow(CLASS_RU[k])+'([^а-я]|$)').test(l))||K.find(k=>{ const s=CLS[k]?.subs?.[subOf(k)]; return s&&l.startsWith(abLow(s.n)); }); if(x) return abHas(x,ttl)||AB_EN.some(e=>e[0]===x&&e[1].test(ttl))?x:''; }
  return K.find(k=>abHas(k,ttl))||(AB_EN.find(e=>lvOf(e[0])&&e[1].test(ttl))||[])[0]||''; }
/* названия из старых файлов и английские */
const AB_TL='(?:\\s*[:(].*|\\s+\\d.*|\\s+О)?$'; /* F61-6: дальше — только уточнение (число, скобка, двоеточие); «Отражение атак мечом» — своё умение */
const AB_EN=[['rogue','(?:Коварная|Скрытая) атака|Sneak Attack'],['monk','Боевые искусства|Martial Arts'],['monk','Ошеломляющий удар|Stunning Strike'],['monk','Отражение (?:атак|снарядов|энергии)|Deflect Attacks'],['bard','(?:Бардовское вдохновение|Вдохновение барда)|Bardic Inspiration']].map(x=>[x[0],new RegExp('^(?:'+x[1]+')'+AB_TL,'i')]);
/* [класс, название, кость по уровню этого класса, подкласс, какая кость должна быть в тексте]. Возврат '' — кости у умения сейчас нет */
const abPot=k=>ttl=>{ const m=String(ttl||'').match(/:\s*(.+)$/); const p=m?luNameShow(m[1].trim()):SPK[k==='cleric'?'bsc':'bsd']?.got?.()||''; return p==='Могущественные заклинания'||p==='Сильные заговоры'?'p':p?'s':''; };
const SCALE_DIE=[['rogue',/^(Коварная|Скрытая) атака|Sneak Attack/i,L=>Math.ceil(L/2)+'к6'],['monk',/^Боевые искусства|Martial Arts/i,L=>'1к'+(L>=17?12:L>=11?10:L>=5?8:6)],['monk',/^Кость боевых искусств/,L=>'1к'+(L>=17?12:L>=11?10:L>=5?8:6)],['bard',/^(?:Бардовское вдохновение|Вдохновение барда)|Bardic Inspiration/i,L=>'1к'+(L>=15?12:L>=10?10:L>=5?8:6)],
 ['cleric',/^Проведение божественности/,L=>(L>=18?4:L>=13?3:L>=7?2:1)+'к8',null,/^\d*к8/],['cleric',/^(Улучшенные б|Б)лагослов[а-яё]+ удары/,(L,t)=>abPot('cleric')(t)==='s'?(L>=14?2:1)+'к8':''],['druid',/^(Улучшенная я|Я)рость стихий/,(L,t)=>abPot('druid')(t)==='s'?(L>=15?2:1)+'к8':''],['druid',/^Помощь земли/i,L=>(L>=14?4:L>=10?3:2)+'к6','land'],['druid',/^Звёздный облик/,L=>(L>=10?2:1)+'к8','stars'],['druid',/^Мерцающие созвездия/,()=>'2к8','stars'],['barbarian',/^Жестокий удар/,L=>(L>=17?2:1)+'к10'],['ranger',/^Ужасающие удары/,L=>L>=11?'1к6':'1к4','feywanderer'],['ranger',/^Угроза из засады/,L=>L>=11?'2к8':'2к6','gloomstalker'],['ranger',/^Добыча охотника/,()=>C.ui.subPick?.prey==='Разрушитель орды'?'':'1к8','hunter'],['fighter',/^Боевое превосходство/,L=>'к'+(L>=18?12:L>=10?10:8),'battlemaster'],['fighter',/^Псионическая сила/,L=>'к'+psiDie(L),'psiwarrior'],['rogue',/^Псионическая сила/,L=>'к'+psiDie(L),'soulknife']];
function abilScale(ttl,chips,lab){ const isD=c=>/^\d*к\d+/.test(c), k=abOwn(ttl,lab), L=k?lvOf(k):0;
  /* ПВ-25: метамагия «Отдалённое» — «5 футов» из описания не дистанция */ if(/^(Отдалённое|Удалённое|Дальнее)( заклинание)?$|Distant Spell/i.test(ttl)) chips=chips.filter(c=>!/фут/.test(c));
  if(!k) return chips; const s=subOf(k);
  /* ПВ-19: Сл монаха и число Отражения атак — в старых текстах Сл записана короче */
  if(k==='monk'){ const dc='Сл '+(8+mod('wis')+prof()); if(/^Ошеломляющий удар|Stunning Strike/i.test(ttl)) return [dc].concat(chips.filter(c=>!/^Сл /.test(c))).slice(0,4);
    if(/^Отражение (атак|снарядов|энергии)|Deflect Attacks/i.test(ttl)){ const n=mod('dex')+L; return ['1к10'+(n<0?'−'+(-n):'+'+n)].concat(chips.filter(c=>!isD(c)).map(c=>/^Сл /.test(c)?dc:c)).slice(0,4); }
    if(/^(Перемещение без доспеха|Движение без доспехов)/.test(ttl)) chips=chips.map(c=>/фут/.test(c)?'+'+ftN(MONK_SPD(L)):c); }
  if(k==='paladin'&&/^Аура защиты/.test(ttl)&&L>=18) chips=chips.map(c=>/фут/.test(c)?ftN(30):c);
  if(k==='ranger'&&/^Добыча охотника/.test(ttl)&&s==='hunter'&&C.ui.subPick?.prey==='Убийца колоссов') chips=chips.filter(c=>!/фут/.test(c)); /* 5 футов — у «Разрушителя орды» */
  if(k==='druid'&&/^Улучшенная ярость стихий/.test(ttl)&&abPot(k)(ttl)==='s') chips=chips.filter(c=>!/фут/.test(c)); /* 300 футов — у заговоров */
  const N=abTtl(ttl), S=SCALE_DIE.find(x=>x[0]===k&&(x[1].test(ttl)||x[1].test(N))&&(!x[3]||s===x[3])&&(!x[4]||chips.some(c=>x[4].test(c)))); if(!S) return chips;
  const die=S[2](L,ttl), i=chips.findIndex(isD), rest=chips.filter(c=>!isD(c)); if(!die) return rest; rest.splice(i<0?0:Math.min(i,rest.length),0,die); return rest.slice(0,4); }
/* блок-спойлер: со встроенным счётчиком ресурса и подсказками */
blk=function(n,key,i){ const sum=n.content?.find(c=>c.type==='spoilerSummary'), con=n.content?.find(c=>c.type==='spoilerContent'); const body=(con?.content||[]).map(node).join(''); const lab=n.attrs?.sourceLabel; const ttl=plainInl(sum||{});
  const r=resFor(ttl)||(typeof luNameShow==='function'?resFor(luNameShow(ttl)):null); let chips=abilScale(ttl,abilChips(plain(con||{})),lab);
  /* круг 15: заголовок по новым именам (LSS → dnd.su); числа, которые есть в подписях, из заголовка убираются (F23-7) */
  let dt=typeof luNameShow==='function'&&!(key!=='feats'&&ttl.trim()==='Умелый')?luNameShow(ttl):ttl; /* ПГ4-7: особенность человека, а не черта */ chips.forEach(c=>{ const k=dt.replace(c,' ').replace(/\s{2,}/g,' ').trim(); if(k.length>=3) dt=k; });
  if(/^Оружие дыхания/i.test(dt)) chips=chips.filter(c=>!/^\d+ фут/.test(c)).concat(['конус 15 футов или линия 30 футов']);
  return '<div class="card blk"><button class="head" onclick="this.parentElement.classList.toggle(\'open\')"><span class="arrow">›</span><span class="ttl"><b>'+esc(dt)+'</b>'+(x=>x?'<span style="font-weight:600">'+esc(x)+'</span>':'')(blkSfx(ttl,body))+''+(chips.length?'<small class="achips">'+chips.map(c=>'<i>'+esc(c)+'</i>').join('')+'</small>':'')+'</span>'+(r?resInline(r):'')+(typeof infoHas==='function'&&infoHas(ttl,true)?'<span class="ib" role="button" title="В справочнике" data-q="'+esc(ttl)+'" onclick="event.stopPropagation();refGo(this.dataset.q)">📖</span>':'')+(lab&&!r?'<span class="tag '+tagOf(n.attrs)+'">'+esc(lab)+'</span>':'')+'</button><div class="body">'+(body||'<p class="muted">Описания нет</p>')+blkExtra(ttl,n)+(key?'<button class="pen" onclick="blkEdit(\''+key+'\','+i+')">✎ Изменить</button>':'')+'</div></div>'; };
/* документ: ресурс, совпавший по названию со спойлером этого же раздела, показывается внутри спойлера (в экспорте LSS оба узла остаются) */
const _docA0=doc; doc=function(t,key){ const d=t?.value?.data; if(!key||!d?.content?.length) return _docA0(t,key);
  const merged=new Set(); d.content.forEach(n=>{ if(n.type==='spoiler'){ const r=resFor(plainInl(n.content?.find(c=>c.type==='spoilerSummary')||{})); if(r) merged.add(r.id); } });
  if(!merged.size) return _docA0(t,key);
  const vis={type:'doc',content:[]}, idx=[]; d.content.forEach((n,i)=>{ if(n.type==='resource'&&merged.has(n.attrs?.id)) return; vis.content.push(n); idx.push(i); });
  const html=_docA0({value:{data:vis}},key); // индексы блоков сдвинуты — восстанавливаем для «Изменить»
  return html.replace(/blkEdit\('([a-z]+)',(\d+)\)/g,(m,k,j)=>"blkEdit('"+k+"',"+(idx[+j]??j)+")"); };
/* редактор блока: подсказки + «Это ресурс» */
const _blkEditA0=blkEdit; blkEdit=function(key,i){ _blkEditA0(key,i); const d=docData(key), n=i>=0?d.content[i]:null, r=n?resFor(plainInl(n.content?.find(c=>c.type==='spoilerSummary')||{})):null;
  const bt=$('bt'); if(bt){ bt.setAttribute('list','abilList'); bt.setAttribute('oninput','abilPick(this.value)'); bt.insertAdjacentHTML('afterend','<datalist id="abilList">'+abilSug().map(e=>'<option value="'+esc(e.n)+'">'+esc(e.s)+'</option>').join('')+'</datalist><div class="muted" id="bsrc" style="font-size:0.70588rem;margin-top:4px">Начните вводить — подскажу умения, черты, воззвания из справочника.</div>'); }
  const rest=r?(r.srOne||+r.shortRestRegain?'one':r.isShortRest?'short':'long'):'long';
  $('bd')?.insertAdjacentHTML('afterend','<label class="chk" style="display:block;margin-top:10px"><input type="checkbox" id="bres" '+(r?'checked':'')+' onchange="$(\'bresw\').style.display=this.checked?\'\':\'none\'"> Это ресурс (счётчик − / +)</label><div id="bresw" style="'+(r?'':'display:none')+'"><div class="grid2" style="margin-top:6px"><input id="bmax" value="'+esc(r?(r.maxExpr||r.max||''):'1')+'" placeholder="макс.: 3 или [PROF] или max(1,[WIS])"><select id="brest"><option value="long"'+(rest==='long'?' selected':'')+'>☾ долгий отдых</option><option value="short"'+(rest==='short'?' selected':'')+'>☀ короткий отдых</option><option value="one"'+(rest==='one'?' selected':'')+'>☀1 +1 за короткий</option></select></div><div class="note">Максимум — число или формула: [PROF] бонус владения, [LVL] уровень, [WIS] и т. п. модификаторы.</div></div>'); };
const _blkSaveA0=blkSave; blkSave=function(key,i){ const t=$('bt').value.trim(), wantR=$('bres')?.checked, mx=($('bmax')?.value||'').trim(), rs=$('brest')?.value||'long';
  const d=docData(key), old=i>=0?d.content[i]:null, r0=old?resFor(plainInl(old.content?.find(c=>c.type==='spoilerSummary')||{})):null;
  _blkSaveA0(key,i); if(!t) return; { const o=old?featKnown(plainInl(old.content?.find(c=>c.type==='spoilerSummary')||{})):'', k=featKnown(t); if(r0&&/^resource:(feat|spell-fixed):/.test(r0.id)&&(!resOf(r0.id)||k&&k!==o)) return; } /* круг 48: черту сменили — её ресурс не переименовывать */
  C.d.resources=C.d.resources||{};
  if(wantR){ const fl=rs==='one'?{isShortRest:true,srOne:true,shortRestRegain:'1',icon:'short-rest'}:{isShortRest:rs==='short',srOne:false,shortRestRegain:undefined,icon:rs==='short'?'short-rest':'long-rest'};
    const num=/^\d+$/.test(mx), r=r0||{id:'resource:custom:'+Date.now(),location:key,isLongRest:true,isDeleted:false};
    if(String(r.maxExpr??r.max??'')!==mx){ RFM.delete(r); if(C.ui.resCap) delete C.ui.resCap[resK(r)]; } Object.assign(r,{name:t},fl); if(num){ r.max=+mx; delete r.maxExpr; } else { r.max=null; r.maxExpr=mx||'1'; } if(r.current==null||r.current>rmax(r)) r.current=rmax(r);
    const rk=resK(r); C.d.resources[rk]=r; if(!d.content.some(n=>n.type==='resource'&&[rk,r.id].includes(n.attrs?.id))){ const at=i>=0?i+1:d.content.length; d.content.splice(at,0,{type:'resource',attrs:{id:rk}}); } }
  else if(r0&&String(r0.id).startsWith('resource:custom:')){ r0.isDeleted=true; d.content=d.content.filter(n=>!(n.type==='resource'&&n.attrs?.id!=null&&[resK(r0),r0.id].includes(n.attrs.id))); }
  save(); render(); };
if(typeof C!=='undefined'&&C){ try{ render(); }catch(e){ console.warn(e); } }
/* повышение уровня: если предел ресурса вырос, неистраченный остаток растёт на ту же величину (было 5/5 → стало 10/10) */
(function(){ const _ap=luApply; luApply=function(){ const R0={}; Object.values(C.d.resources||{}).forEach(r=>{ if(!r.isDeleted) R0[resK(r)]={max:rmax(r),cur:r.current}; });
  const out=_ap.apply(this,arguments);
  try{ Object.values(C.d.resources||{}).forEach(r=>{ const o=R0[resK(r)]; if(!o) return; const dm=rmax(r)-o.max; if(dm>0){ r.current=(o.cur==null||o.cur==='')?rmax(r):Math.min(rmax(r),+o.cur+dm); } /* F2-1: от остатка ДО повышения (luResAdd уже прибавлял к r.current) */ }); save(); render(); }catch(e){}
  return out; }; })();

/* Бой → Ресурсы: нажатие на ресурс показывает, что он делает (текст умения из листа, иначе из справочника) */
function resDesc(r){ const t=resNorm(r.name).replace(/\s*\[.*$/,''); if(!t) return '<p class="muted">У этого счётчика в файле нет названия, поэтому описания нет.</p>';
  let best=null; const T=C.d.text||{};
  const walk=n=>{ if(!n) return; if(n.type==='spoiler'){ const sum=n.content?.find(c=>c.type==='spoilerSummary'), con=n.content?.find(c=>c.type==='spoilerContent'); const s=resNorm(plainInl(sum||{})); if(s&&(s===t||s.startsWith(t)||t.startsWith(s)&&s.length>5)&&!best) best=(con?.content||[]).map(node).join(''); } (n.content||[]).forEach(walk); };
  Object.values(T).forEach(x=>walk(x?.value?.data)); if(best) return best;
  const sug=abilSug().find(x=>resNorm(x.n)===t||resNorm(x.n).startsWith(t)); if(sug) return '<p>'+esc(sug.d)+'</p><p class="muted" style="font-size:0.70588rem">Из справочника: '+esc(sug.s)+'</p>';
  const nm=String(r.name).replace(/\s*\[.*$/,''); const sp=typeof CAT!=='undefined'&&Object.values(CAT).map(fromLss).find(s=>s.n===nm||String(r.name).includes('['+s.en+']'));
  if(sp) return '<p>Бесплатное сотворение заклинания «'+esc(sp.n)+'» без ячейки; восстанавливается после отдыха.</p><p class="muted" style="font-size:0.70588rem">'+esc([sp.t,sp.r,sp.d].filter(Boolean).join(' · '))+'</p>'+(sp.html||'');
  return '<p class="muted">Описание не найдено. Его можно добавить во вкладке «Умения» — блок с тем же названием покажется здесь.</p>'; }
function resInfo(id){ const r=resOf(id); if(!r) return; const nm=String(r.name||'').replace(/\s*\[.*$/,''), one=r.srOne||+r.shortRestRegain;
  openSheet('<h3><span>'+esc(resNm(r.name))+'</span><button class="done" onclick="closeSheet()">Готово</button></h3><div class="card res" style="margin-bottom:10px"><div class="t"><b>Осталось '+(r.current??rmax(r))+' из '+rmax(r)+'</b><small>'+(one?'+1 за короткий отдых, все за долгий':r.isShortRest?'восстанавливается после короткого отдыха':'восстанавливается после долгого отдыха')+'</small></div><button class="pm" onclick="resStep(\''+jsq(id)+'\',-1);resInfo(\''+jsq(id)+'\')">−</button><button class="pm" onclick="resStep(\''+jsq(id)+'\',1);resInfo(\''+jsq(id)+'\')">+</button></div><div class="card textcard">'+resDesc(r)+'</div>'+(typeof infoHas==='function'&&nm&&infoHas(nm,true)?'<button class="btn" style="width:100%;margin-top:10px" onclick="refGo(\''+jsq(nm).replace(/'/g,"\\'")+'\')">В справочнике</button>':'')); }
/* цена и вес оружия и доспехов (PHB 2024, сверено с next.dnd.su) */
const W_COST={"Боевой посох": [0.2, 4], "Булава": [5, 4], "Дубинка": [0.1, 4], "Кинжал": [2, 1], "Копьё": [1, 3], "Лёгкий молот": [2, 2], "Метательное копьё": [0.5, 2], "Палица": [0.2, 10], "Одноручный топор": [5, 2], "Серп": [1, 2], "Дротик": [0.05, 0], "Короткий лук": [25, 2], "Лёгкий арбалет": [25, 5], "Праща": [0.1, 0], "Алебарда": [20, 6], "Клевец": [5, 2], "Боевой молот": [15, 5], "Боевой топор": [10, 4], "Глефа": [20, 6], "Двуручный меч": [50, 6], "Длинный меч": [15, 3], "Кнут": [2, 3], "Короткий меч": [10, 2], "Молот": [10, 10], "Моргенштерн": [15, 4], "Пика": [5, 18], "Рапира": [25, 2], "Секира": [30, 7], "Скимитар": [25, 3], "Трезубец": [5, 4], "Цеп": [10, 2], "Кавалерийское копьё": [10, 6], "Духовая трубка": [10, 1], "Длинный лук": [50, 2], "Одноручный арбалет": [75, 3], "Тяжёлый арбалет": [50, 18], "Мушкет": [500, 10], "Пистоль": [250, 3], "Стёганый доспех": [5, 8], "Кожаный доспех": [10, 10], "Проклёпанный кожаный доспех": [45, 13], "Шкурный доспех": [10, 12], "Кольчужная рубаха": [50, 20], "Чешуйчатый доспех": [50, 45], "Кираса": [400, 20], "Полулаты": [750, 40], "Колечный доспех": [30, 40], "Кольчужный доспех": [75, 55], "Пластинчатый доспех": [200, 60], "Латный доспех": [1500, 65], "Щит": [10, 6]};
function costTxt(gp){ if(gp==null) return '—'; if(gp>=1) return gp.toLocaleString('ru')+' зм'; if(gp>=0.1) return Math.round(gp*10)+' см'; return Math.round(gp*100)+' мм'; }
function wtTxt(w){ return !w?'—':(w===0.25?'¼':String(w).replace('.',','))+' фунт.'; }
function wCostLine(n){ const c=W_COST[n]; return c?'<p class="muted">Цена: <b>'+costTxt(c[0])+'</b> · Вес: <b>'+wtTxt(c[1])+'</b></p>':''; }
/* справочник: «Добавить себе» у оружия и доспехов (оружие — сразу в «Оружие» с атакой и уроном; доспех — в вещи, с кнопкой «Надеть») */
function refAddWeapon(n){ const x=weaponFromCat(n); if(!x) return; x.id+=Math.random().toString(36).slice(2,10); C.d.weaponsList=C.d.weaponsList||[]; C.d.weaponsList.push(x); save(); render(); toast('Добавлено в «Оружие»: '+n+(typeof wProfOk==='function'&&!wProfOk(x)?' — ⚠ нет владения':'')); }
function refAddArmor(n){ const k=n==='Щит'?'shield':Object.keys(ARMOR).find(k=>ARMOR[k][0]===n); C.ui.loot=C.ui.loot||[]; C.ui.loot.push({n,qty:1,price:W_COST[n]?W_COST[n][0]:'',ptype:'unit',note:n==='Щит'?'+2 к КЗ':'Доспех'}); save(); renderItems(); applyCollapse(); toast('Добавлено в вещи: '+n); }
function refWear(n){ if(n==='Щит'){ if(!shieldOn()) setShield(); else toast('Щит уже надет'); closeSheet(); return; } const k=Object.keys(ARMOR).find(k=>ARMOR[k][0]===n); if(k){ setArmor(k); } }
document.addEventListener('toggle',e=>{ const d=e.target; if(!(d instanceof HTMLDetailsElement)||!d.open||d.dataset.add||typeof RV==='undefined'||!RV||!RV.cfg||!d.closest('#sheet')) return; const body=d.querySelector(':scope>div'); const n=(d.querySelector('summary b')?.textContent||'').trim(); if(!body||!n) return; d.dataset.add='1'; const q=esc(n).replace(/'/g,"\\'");
  if(W_COST[n]&&/Оружие|Доспехи/.test(RV.cfg.title)) body.insertAdjacentHTML('beforeend',wCostLine(n));
  if(/Оружие/.test(RV.cfg.title)&&WEAPONS.some(w=>w[0]===n)) body.insertAdjacentHTML('beforeend','<button class="btn" onclick="refAddWeapon(\''+q+'\')">+ добавить себе в «Оружие»</button>');
  else if(/Доспехи/.test(RV.cfg.title)&&(n==='Щит'||Object.values(ARMOR).some(a=>a[0]===n))) body.insertAdjacentHTML('beforeend','<div class="grid2"><button class="btn" onclick="refAddArmor(\''+q+'\')">+ добавить в вещи</button><button class="btn pri" onclick="refAddArmor(\''+q+'\');refWear(\''+q+'\')">Добавить и надеть</button></div>'); },true);
/* рекомендованная стоимость магических предметов (dnd.su, ДМГ 2024) */
const MI_PRICE={"Зелье лечения":"50 зм","Зелье большого лечения":"200 зм","Зелье отличного лечения":"2000 зм","Зелье превосходного лечения":"20 000 зм","Сумка хранения":"400 зм","Плащ защиты":"400 зм","Кольцо защиты":"4 000 зм","Очки ночного зрения":"400 зм","Перчатки силы огра":"400 зм","Амулет здоровья":"4 000 зм","Головной обруч интеллекта":"400 зм","Сапоги скорости":"4 000 зм","Кольцо невидимости":"200 000 зм","Кольцо хождения по воде":"400 зм","Кольцо плавания":"400 зм","Посох лечения":"4 000 зм","Верёвка лазания":"400 зм","Камень удачи":"400 зм","Мешок фокусов":"400 зм","Сапоги левитации":"4 000 зм","Ковёр-самолёт":"40 000 зм","Пылающий меч (Огненный язык)":"4 000 зм","Морозный клинок":"40 000 зм","Святой мститель":"200 000 зм","Колчан Эхлонны":"400 зм","Зелье невидимости":"2000 зм","Зелье полёта":"20 000 зм","Зелье сопротивления":"200 зм","Наручи защиты":"4 000 зм","Плащ шарлатана":"4 000 зм","Крылатые сапоги":"400 зм","Жемчужина силы":"400 зм","Ожерелье огненных шаров":"4 000 зм","Жезл хранителя договора +1, +2, +3":"+1 — 400 зм, +2 — 4 000 зм, +3 — 40 000 зм","Неподвижный жезл":"400 зм","Камни послания":"400 зм","Шляпа маскировки":"400 зм","Адамантиновый доспех":"400 зм","Метательное копьё молний":"400 зм","Солнечный клинок":"4 000 зм","Танцующий меч":"40 000 зм","Щит стража":"400 зм","Зелье лазания":"50 зм"};
const MI_RAR_PRICE={'Обычный':'50 зм','Необычный':'400 зм','Редкий':'4 000 зм','Очень редкий':'40 000 зм','Легендарный':'200 000 зм'};
document.addEventListener('toggle',e=>{ const d=e.target; if(!(d instanceof HTMLDetailsElement)||!d.open||d.dataset.mp||typeof RV==='undefined'||!/Магические/.test(RV?.cfg?.title||'')) return; const body=d.querySelector(':scope>div'); const n=(d.querySelector('summary b')?.textContent||'').trim(); if(!body||!n) return; d.dataset.mp='1';
  const p=MI_PRICE[n]||(()=>{ const m=MAGIC_ITEMS.find(x=>x[0]===n); const r=m&&rarOf(m[1]); return r&&r.length===1?MI_RAR_PRICE[r[0]]+' (по редкости)':r&&r.length>1?MI_RAR_PRICE[r[0]]+' – '+MI_RAR_PRICE[r[r.length-1]]+' (по редкости)':''; })();
  if(p) (body.querySelector('button')||body.lastChild).insertAdjacentHTML('beforebegin','<p class="muted" style="font-size:0.70588rem">Рекомендованная стоимость: <b>'+esc(p)+'</b></p>'); },true);
/* повышение уровня: умения «одно из двух» — отдельный шаг выбора; общие строки «Увеличение характеристик»/«Эпический дар» не дублируются в «Умениях» */
const LU_OPT={cleric:{7:['Благословенные удары',[['Божественный удар','Раз в ход при попадании оружием — +1к8 урона излучением или некротической энергией.'],['Могущественные заклинания','К урону заговоров жреца добавляете модификатор Мудрости.']]]},
  druid:{7:['Ярость стихий',[['Могущественные заклинания','К урону заговоров друида добавляете модификатор Мудрости.'],['Природный удар','Раз в ход при попадании оружием или атакой зверя в Диком облике — +1к8 урона холодом, огнём или электричеством.']]]}};
LU_T.opt='Выбор умения';
(function(){ const _ch=luChoices; luChoices=function(L){ const ch=_ch(L); if(LU_OPT[cls()]?.[L]) ch.push('opt'); return ch; };
  const _st=luStep; luStep=function(s){ if(s!=='opt') return _st(s); const o=LU_OPT[cls()][LV.L]; return '<div class="muted" style="margin-bottom:8px"><b>'+esc(o[0])+'</b>: выберите один вариант.</div><div class="pick">'+o[1].map(b=>'<button class="'+(LV.opt===b[0]?'on':'')+'" onclick="LV.opt=\''+b[0]+'\';luRender()"><b>'+(LV.opt===b[0]?'✔ ':'')+esc(b[0])+'</b><small>'+esc(b[1])+'</small></button>').join('')+'</div>'; };
  const _ck=luCheck; luCheck=function(s){ if(s==='opt'&&!LV.opt) return 'Выберите вариант'; return _ck(s); };
  const _f=luFeatures; luFeatures=function(L,sub){ let r=_f(L,sub); const o=LU_OPT[cls()]?.[L]; if(o&&LV.opt){ const b=o[1].find(x=>x[0]===LV.opt); r=r.map(f=>f[0]===o[0]?[o[0]+': '+b[0],b[1],f[2]]:f); }
    const ch=luChoices(L); return r.filter(f=>!((f[0]==='Увеличение характеристик'&&ch.includes('asi'))||(f[0]==='Эпический дар'&&ch.includes('boon')))); }; })();

/* ---------- F5-2: «Добавить себе» для «Оружие/Доспех/Щит +N» — сразу в «Оружие» / надеть с бонусом ---------- */
let MAGW=null;
function magPlusOf(n){ /* ПА-11: Топор берсерка — оружие +1 (топор на выбор) */ if(/^Топор берсерка/i.test(String(n))) return {kind:'Оружие',N:1,gen:false,label:'Топор берсерка',axe:1}; { const st=/^Посох леса/i.test(String(n))?['Посох леса',2]:/^Посох эгиды духов/i.test(String(n))?['Посох эгиды духов',3]:null; if(st) return {kind:'Оружие',N:st[1],gen:false,label:st[0],staff:1}; } /* Р7, К22-2 */ const m=String(n).match(/^(Оружие|Доспех|Щит)\s*,?\s*\+(\d)(?!\s*,)/); if(m) return {kind:m[1],N:+m[2],gen:false}; const g=String(n).match(/^(Оружие|Доспех|Щит)\s*\+1,\s*\+2/); return g?{kind:g[1],N:1,gen:true}:magPlusCat(n); }
function magPick(n){ const p=magPlusOf(n); if(!p) return; MAGW={n,...p,sel:''}; magRender(); }
function magRender(){ const P=MAGW; const Ns=P.gen?'<div class="lvl-h">Бонус</div><div class="seg3">'+[1,2,3].map(x=>'<button class="'+(P.N===x?'on':'')+'" onclick="MAGW.N='+x+';magRender()">+'+x+'</button>').join('')+'</div>':'';
  let body='';
  if(P.kind==='Оружие') body='<div class="lvl-h">Какое оружие</div><select id="magw" style="width:100%">'+['simple','martial'].map(g=>'<optgroup label="'+(g==='simple'?'Простое':'Воинское')+'">'+WEAPONS.filter(x=>x[5]===g&&x[0]!=='Безоружный удар'&&(!P.axe||['Боевой топор','Секира','Алебарда'].includes(x[0]))&&(!P.staff||/^Боевой посох/i.test(x[0]))&&(!P.only||P.only.includes(x[0]))).map(x=>'<option'+(P.axe&&x[0]==='Секира'?' selected':'')+'>'+x[0]+'</option>').join('')+'</optgroup>').join('')+'</select>';
  if(P.kind==='Доспех') body='<div class="lvl-h">Какой доспех</div><select id="magw" style="width:100%">'+Object.entries(ARMOR).filter(([k,a])=>a[4]&&(!P.only||P.only.includes(k))).map(([k,a])=>'<option value="'+k+'">'+a[0]+'</option>').join('')+'</select>';
  openSheet('<h3 data-ic="chest">'+esc(P.n)+' <button class="done alt shd-ok" onclick="closeSheet()">Позже</button></h3><div class="muted">Предмет уже в «Предметах и сокровищах». Сделать его оружием / надеть сейчас?</div>'+Ns+body+
   '<button class="btn pri" style="width:100%;margin-top:12px" onclick="magApply()">'+(P.kind==='Оружие'?'В «Оружие»'+(P.N?' (+'+P.N+' к атаке и урону)':''):P.kind==='Щит'?'Надеть щит (+2 и +'+P.N+' к КЗ)':'Надеть (+'+P.N+' к КЗ)')+'</button>'); }
function magApply(){ const P=MAGW, N=P.N; if(P.kind==='Оружие'){ const base=$('magw').value, x=weaponFromCat(base); if(!x) return; x.id+=Math.random().toString(36).slice(2,10); x.name={value:N?base+' +'+N:P.label+' ('+base.toLowerCase()+')'}; if(N) x.dmg={value:String(x.dmg.value)+'+'+N}; x.notes={value:(x.notes?.value?x.notes.value+'. ':'')+(P.label?P.label+'. ':'')+(N?'Магическое +'+N+(P.txt?'. ':''):'')+(P.txt||'')};
    C.d.weaponsList=C.d.weaponsList||[]; C.d.weaponsList.push(x); C.ui.wAtk=C.ui.wAtk||{}; if(N) C.ui.wAtk[x.id]=N; toast('В «Оружии»: '+esc(x.name.value)); }
  else { C.ui.armor=armMig(Object.assign({id:'none',shield:shieldOn(),bonus:0},C.ui.armor||{})); const A=C.ui.armor;
    if(P.kind==='Щит'){ A.shield=true; A.shieldBonus=N; toast('Щит +'+N+' надет'); } else { const k=$('magw').value; A.id=k; A.bonusBy[k]=N; toast(ARMOR[k][0]+' +'+N+' надет'); } }
  MAGW=null; save(); render(); closeSheet(); }
(function(){ if(typeof addCatItem!=='function') return; const _a=addCatItem; addCatItem=function(n){ const r=_a.apply(this,arguments); try{ if(magPlusOf(n)) setTimeout(()=>magPick(n),50); }catch(e){} return r; }; })();

/* ---------- F5-7: настройка предмета, требующего класс, — предупреждение (не запрет) ---------- */
const ATT_CLS={'бард':'bard','жрец':'cleric','друид':'druid','волшебн':'wizard','колдун':'warlock','чароде':'sorcerer','паладин':'paladin','следопыт':'ranger','плут':'rogue','воин':'fighter','монах':'monk','варвар':'barbarian'};
function attReq(n){ let t=''; try{ const m=(typeof MAGIC_ITEMS!=='undefined'?MAGIC_ITEMS:[]).find(x=>x[0]===n); if(m) t+=' '+m[1]; const c=typeof CATX!=='undefined'&&CATX.byName?.[n]; if(c&&c.a) t+=' '+c.a; }catch(e){} t=t.toLowerCase();
  const ks=Object.entries(ATT_CLS).filter(([w])=>new RegExp(w).test(t)).map(([,k])=>k); const caster=/заклинател/.test(t); return {ks:[...new Set(ks)],caster}; }
function attOk(n){ const r=attReq(n); if(!r.ks.length&&!r.caster) return ''; const mine=[cls(),...((C.ui.mc||[]).map(m=>m.k))];
  if(r.ks.length&&!r.ks.some(k=>mine.includes(k))) return 'настраиваться может только '+r.ks.map(k=>CLASS_RU[k]).join(', ');
  if(!r.ks.length&&r.caster&&!spellAb()&&!mine.some(k=>LU_CASTER[k])) return 'настраиваться может только заклинатель'; return ''; }
(function(){ const _t=attTog; attTog=function(i){ const a=C.d.attunementsList[i]; const was=a.checked; _t.apply(this,arguments); if(!was){ const w=attOk(a.value); if(w) toast('⚠ «'+esc(a.value)+'»: '+w+' — по правилам настройка не получится (отметка оставлена)'); } }; })();

/* ---------- F6-4: вес снаряжения и грузоподъёмность (PHB 2024: Сила × 15 фунтов; Крошечный ×½, Большой ×2; голиаф — как на размер больше) ---------- */
function itemWt(n){ const k=String(n||'').trim(); if(W_COST[k]) return +W_COST[k][1]||0; const nf=typeof nomFix==='function'?nomFix(k):k; if(W_COST[nf]) return +W_COST[nf][1]||0;
  const c=typeof CATX!=='undefined'&&(CATX.byName[k]||CATX.byName[nf]); if(c&&c.w!=null) return +c.w||0;
  if(IW_CACHE.has(k)) return IW_CACHE.get(k); let fw=null; if(typeof itemMatch==='function'){ const m=itemMatch(k); if(m&&m.score>=.65&&!m.alts.length){ const w=m.best.w!=null?m.best.w:(W_COST[m.best.n]?W_COST[m.best.n][1]:(typeof CATX!=='undefined'&&CATX.byName[m.best.n]?.w)); if(w!=null) fw=+w||0; } } if(IW_CACHE.size>2000) IW_CACHE.clear(); IW_CACHE.set(k,fw); return fw; }
const IW_CACHE=new Map();
/* ПВ2-5/ПА3-1: боеприпасы в каталоге — вес связки (PHB 2024: 20 стрел 1 фнт, 20 болтов 1,5, 20 пуль для пращи 1,5, 10 пуль 2, 50 игл 1); «Стрелы ×20» — вес за штуку */
const AMMO_PACK=[[/^стрел/i,20,1],[/^болт/i,20,1.5],[/^(пули|снаряды) для пращи|^пули для пращ|^снаряд\w* для пращ/i,20,1.5],[/^игл/i,50,1],[/^пул/i,10,2]];
function ammoUnitWt(n){ const k=String(n||'').trim(); if(/\(\s*\d+\s*шт/i.test(k)) return null; const a=AMMO_PACK.find(x=>x[0].test(k)); return a?a[2]/a[1]:null; }
function carryInfo(){ let tot=0, unk=0; const add=(n,q)=>{ const au=q!=null&&+q>1?ammoUnitWt(n):null; const w=au!=null?au:itemWt(n); if(w==null){ unk++; return; } tot+=w*(q==null?1:+q||1); };
  (C.d.weaponsList||[]).forEach(w=>{ const n=String(w.name?.value||'').replace(/\s*\+\d$/,''); if(/^(Безоружный удар|Оружие дыхания)/.test(n)) return; add(n,1); });
  const A=C.ui.armor; if(A&&A.id&&A.id!=='none') add(ARMOR[A.id][0],1); if(A&&A.shield) add('Щит',1);
  const wn=new Set((C.d.weaponsList||[]).map(w=>String(w.name?.value||'').replace(/\s*\+\d$/,''))); let shDup=0;
  (C.ui.gear||[]).forEach(g=>(g.items||[]).forEach(x=>{ if(/^\d+\s*(зм|см|мм|эм|пм)$/.test(x.n)) return; if(wn.has(x.n)&&x.qty==null) return; if(A&&A.id&&ARMOR[A.id]&&x.n.toLowerCase()===ARMOR[A.id][0].toLowerCase()) return; if(A&&A.shield&&/^щит$/i.test(x.n)&&!shDup++) return; /* ПВ2-5: надетый щит не считать дважды */ add(x.n,x.qty); }));
  (C.ui.loot||[]).forEach(x=>{ if(x.w!=null&&x.w!==''){ tot+=(+x.w||0)*(x.qty==null?1:+x.qty||1); } else add(x.n,x.qty); });
  const co=C.d.coins||{}; const coins=COIN_ORDER.reduce((a,k)=>a+(+co[k]?.value||0),0); tot+=coins/50;
  const size=String(C.d.subInfo?.size?.value||'Средний'); let si=/крошечн/i.test(size)?0:/маленьк/i.test(size)?1:/громадн/i.test(size)?5:/огромн/i.test(size)?4:/большой/i.test(size)?3:2; /* F32-16: Увеличение/Уменьшение — на категорию; грузоподъёмность 2024: Крошечный ×½, Маленький/Средний ×1, Большой ×2, Огромный ×4, Громадный ×8 */ if(typeof fxOn==='function'){ if(fxOn('Увеличение')||fxOn('Большая форма')) si=Math.min(5,si+1); if(fxOn('Уменьшение')) si=Math.max(0,si-1); } let mul=[0.5,1,1,2,4,8][si]; if(luSpecies&&luSpecies()==='goliath') mul*=2;
  const cap=score('str')*15*mul; return {tot:Math.round(tot*10)/10,unk,cap,drag:cap*2,coins}; }
function carryBlock(){ try{ const I=carryInfo(); const over=I.tot>I.cap;
  return '<div class="card textcard'+(over?' over':'')+'"><b>Вес ≈ '+String(I.tot).replace('.',',')+' '+(typeof ftWordLb==='function'?ftWordLb(I.tot):'фунта')+'</b> из '+I.cap+' (Сила '+score('str')+' × 15'+(I.cap!==score('str')*15?' × размер':'')+')'+(I.coins?'<br><span class="muted">монеты: '+I.coins+' шт. (50 шт. = 1 фунт)</span>':'')+(I.unk?'<br><span class="muted">без известного веса: '+I.unk+' предм.</span>':'')+(over?'<br><span style="color:var(--dmgt)">⚠ Перегруз: больше грузоподъёмности — скорость не выше 5 футов (тащить/толкать/поднимать — до '+I.drag+' фунт.)</span>':'')+'</div>'; }catch(e){ return ''; } }
(function(){ const _r=renderItems; renderItems=function(){ _r.apply(this,arguments); try{ const el=$('tab-items'); if(el&&C) el.insertAdjacentHTML('beforeend',sec('Вес и грузоподъёмность',carryBlock())); }catch(e){} }; })();

/* ---------- F6-7: Магическое восстановление волшебника — выбор ячеек (сумма кругов ≤ ⌈ур/2⌉, не выше 5 круга) ---------- */
let ARC=null;
function arcOpen(){ ARC={pick:{}}; arcRender(); }
function arcRender(){ const L=lvOf('wizard')||clsLvl(), lim=Math.ceil(L/2), sl=slots(), used=C.ui.slotsUsed||{}; const sum=Object.entries(ARC.pick).reduce((a,[l,n])=>a+l*n,0);
  const rows=Object.keys(sl).filter(l=>+l<=5&&(+used[l]||0)>0).map(l=>{ const n=ARC.pick[l]||0; return '<div class="row" style="margin:6px 0"><span style="flex:1">'+l+' круг · потрачено '+used[l]+'</span><button class="pm" onclick="ARC.pick['+l+']=Math.max(0,(ARC.pick['+l+']||0)-1);arcRender()">−</button><span class="count">'+n+'</span><button class="pm" onclick="if(('+sum+')+'+l+'<='+lim+'&&(ARC.pick['+l+']||0)<'+(+used[l])+'){ARC.pick['+l+']=(ARC.pick['+l+']||0)+1;arcRender()}">+</button></div>'; }).join('');
  openSheet('<h3>Магическое восстановление <button class="done" onclick="arcApply()">Готово</button></h3><div class="muted">После короткого отдыха, раз в день: ячейки с суммой кругов до <b>'+lim+'</b> (½ уровня волшебника, вверх), не выше 5 круга. Выбрано: <b>'+sum+'</b>.</div>'+(rows||'<div class="empty">Потраченных ячеек 1–5 круга нет</div>')); }
function arcApply(){ const used=C.ui.slotsUsed=C.ui.slotsUsed||{}; let n=0; Object.entries(ARC.pick).forEach(([l,k])=>{ if(k){ used[l]=Math.max(0,(+used[l]||0)-k); n+=k; } });
  if(n){ const r=Object.values(C.d.resources||{}).find(r=>!r.isDeleted&&/Магическое восстановление/i.test(r.name||'')); if(r){ const c=r.current==null||r.current===''?rmax(r):+r.current; r.current=Math.max(0,c-1); } }
  ARC=null; save(); render(); closeSheet(); toast(n?'Восстановлено ячеек: '+n:'Ничего не выбрано'); }
(function(){ const _b=blkExtra; blkExtra=function(t){ let h=_b.apply(this,arguments)||''; if(/^Магическое восстановление/i.test(t)&&lvOf('wizard')>0) h+='<button class="btn" style="margin:6px 0" onclick="event.stopPropagation();arcOpen()">↺ Вернуть ячейки</button>'; return h; }; })();

/* ---------- F6-6: «Призыв скакуна» (2024) — статблок Потустороннего скакуна по кругу ---------- */
let STEED={L:2,t:'celestial'};
const STEED_T={celestial:['Небожитель','излучением','Исцеляющее касание: бонусным действием 2к8 + круг хитов существу в 5 футов (раз в долгий отдых)'],fey:['Фея','психической энергией','Шаг фей: бонусным действием телепорт на 60 футов с всадником (раз в долгий отдых)'],fiend:['Исчадие','некротической энергией','Ужасающий взгляд: бонусным действием существо в 60 футов — спасбросок Мудрости или Испуган до конца следующего хода (раз в долгий отдых)']};
function steedOpen(l){ STEED.L=Math.max(2,l||STEED.L); steedRender(); }
function steedRender(){ const L=STEED.L, T=STEED_T[STEED.t];
  openSheet('<h3>Потусторонний скакун <button class="done alt" onclick="closeSheet()">Закрыть</button></h3><div class="lvl-h">Круг ячейки</div><div class="chipw">'+[2,3,4,5,6,7,8,9].map(x=>'<button class="'+(L===x?'on':'')+'" onclick="STEED.L='+x+';steedRender()">'+x+'</button>').join('')+'</div><div class="lvl-h">Тип</div><div class="seg3">'+Object.entries(STEED_T).map(([k,v])=>'<button class="'+(STEED.t===k?'on':'')+'" onclick="STEED.t=\''+k+'\';steedRender()">'+v[0]+'</button>').join('')+'</div>'+
   '<div class="card textcard"><b>Большой '+T[0].toLowerCase()+'</b><br>КЗ <b>'+(10+L)+'</b> · Хиты <b>'+(5+10*L)+'</b> · Скорость 60 футов'+(L>=4?', полёт 60 футов':'')+'<br>Сила 18 · Ловкость 12 · Телосложение 14 · Интеллект 6 · Мудрость 12 · Харизма 8<br><b>Связь жизни</b>: когда вы восстанавливаете хиты заклинанием 1+ круга, скакун (в 5 футов) восстанавливает столько же.<br><b>Потусторонний удар</b>: рукопашная атака заклинанием '+sg(spNumsEn('Find Steed').at)+', 1к8 + '+L+' урона '+T[1]+'.<br>'+T[2]+'.</div><div class="note">Ходит в ваш ход, действует по вашим командам (бонусным действием). Полёт — с 4 круга.</div><button class="btn" style="width:100%;margin-top:8px" onclick="gsteedOpen()">Высший скакун (XGE 2014, нет в PHB 2024)</button>'); }
(function(){ const _s=spellCreatureBtn; spellCreatureBtn=function(s){ const en=(s.en||'').toLowerCase(); if(en==='find steed') return '<button class="btn pri" style="margin-top:6px" onclick="event.stopPropagation();steedOpen('+(s.l||2)+')">🐴 Статблок скакуна</button>'; if(en==='find greater steed') return '<button class="btn pri" style="margin-top:6px" onclick="event.stopPropagation();gsteedOpen()">🐴 Выбрать высшего скакуна</button>'; if(en==='find familiar') return '<button class="btn pri" style="margin-top:6px" onclick="event.stopPropagation();openBest(\'fam\')">🐾 Выбрать форму фамильяра</button>'; return _s.apply(this,arguments); }; })();

/* ---------- Ввод вещей: столбиком и через запятую; нечёткое распознавание названий (сокращения, падежи, порядок слов, опечатки) ---------- */
let IX=null, IX_KEY='';
function ixNorm(s){ return String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,' ').trim(); }
const IX_STOP=new Set(['и','с','со','для','на','в','из','of','the']);
function ixTok(s){ return ixNorm(s).split(' ').filter(w=>w&&!IX_STOP.has(w)); }
function ixMoney(v){ if(v==null||v==='') return ''; if(typeof v==='number') return String(v); const m=String(v).replace(',','.').match(/([\d.]+)\s*(пм|зм|эм|см|мм)/i); if(!m) return ''; return String(+(+m[1]*({пм:10,зм:1,эм:.5,см:.1,мм:.01}[m[2].toLowerCase()])).toFixed(2)); }
function ixBuild(){ const key=(typeof CATX!=='undefined'?CATX.items.length+'/'+CATX.gear.length:'0')+'/'+Object.values(ITEMS).flat().length; if(IX&&IX_KEY===key) return IX; IX_KEY=key; const M=new Map();
  const add=(n,price,w)=>{ if(!n) return; n=String(n).trim(); const k=ixNorm(n); if(!k) return; const e=M.get(k); if(e){ if(!e.price&&price) e.price=price; if(e.w==null&&w!=null) e.w=w; return; } M.set(k,{n,price:price||'',w:w??null,t:ixTok(n)}); };
  Object.values(ITEMS).flat().forEach(x=>add(x[0],x[2]===''||x[2]==null?'':String(x[2])));
  Object.entries(W_COST).forEach(([n,v])=>add(n,v[0]!=null?String(v[0]):'',v[1]));
  if(typeof WEAPONS!=='undefined') WEAPONS.forEach(w=>add(w[0]));
  Object.values(ARMOR).forEach(a=>a&&a[0]&&add(a[0])); add('Щит','10',6);
  if(typeof TOOLS!=='undefined') TOOLS.forEach(t=>add(t[0],ixMoney(t[3])));
  if(typeof MI_PRICE!=='undefined') Object.entries(MI_PRICE).forEach(([n,p])=>add(n,ixMoney(p)));
  if(typeof CATX!=='undefined') [...CATX.gear,...CATX.items].forEach(x=>{ if(!/[,]/.test(x.n)) add(x.n,x.c!=null?String(x.c):'',x.w); });
  const AL={'латы':'Латный доспех','кольчуга':'Кольчужный доспех','кожанка':'Кожаный доспех','полулаты':'Полулаты','спальный мешок':'Спальник','хилка':'Зелье лечения'};
  Object.entries(AL).forEach(([a,n])=>{ const e=M.get(ixNorm(n)); if(e&&!M.has(a)) M.set(a,{n:e.n,price:e.price,w:e.w,t:ixTok(a),alias:1}); });
  IX=[...M.values()]; return IX; }
function ixLev(a,b){ if(a===b) return 0; const m=a.length,n=b.length; if(Math.abs(m-n)>2) return 9; let p=Array.from({length:n+1},(_,j)=>j); for(let i=1;i<=m;i++){ const c=[i]; for(let j=1;j<=n;j++) c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); p=c; } return p[n]; }
function ixTokScore(q,n){ if(q===n) return 1; if(/^\d+$/.test(q)||/^\d+$/.test(n)) return 0;
  if(q.length>=3&&n.startsWith(q)) return .9; let cp=0; while(cp<q.length&&cp<n.length&&q[cp]===n[cp]) cp++;
  if(cp>=3&&cp>=Math.min(q.length,n.length)-2) return .85;
  const L=q.length, tol=L>=7?2:L>=4?1:0; if(tol&&ixLev(q,n)<=tol) return .7; if(L>=4&&ixLev(q,n.slice(0,L))<=1) return .6; return 0; }
function itemMatch(raw){ const q=ixTok(raw); if(!q.length) return null; const qn=ixNorm(raw); const out=[];
  for(const e of ixBuild()){ if(ixNorm(e.n)===qn||(e.alias&&e.t.join(' ')===q.join(' '))){ out.push({e,s:10}); continue; } if(e.alias) continue; if(e.t.length<q.length) continue; const used=new Set(); let sum=0, ok=true;
    for(const w of q){ let best=0,bi=-1; e.t.forEach((t,i)=>{ if(used.has(i)) return; const s=ixTokScore(w,t); if(s>best){ best=s; bi=i; } }); if(!best){ ok=false; break; } used.add(bi); sum+=best; }
    if(ok) out.push({e,s:sum/q.length-.15*(e.t.length-q.length)}); }
  if(!out.length) return null; out.sort((a,b)=>b.s-a.s||a.e.n.length-b.e.n.length); const top=out[0];
  return {best:top.e,score:top.s,alts:out.slice(1).filter(x=>x.s>=top.s-.35).slice(0,6).map(x=>x.e)}; }
let BK_CH={}, BK_FZ=false;
(function(){ const _si=splitItems; splitItems=function(t){ const R=_si.apply(this,arguments); if(!BK_FZ) return R; return R.map(x=>{ if(!x||x.coin) return x; const raw=x.n; const ch=BK_CH[ixNorm(raw)]; const m=itemMatch(raw); if(!m) return x;
  const pick=ch==='__own'?null:ch?([m.best,...m.alts].find(e=>e.n===ch)||m.best):m.best; if(!pick) return Object.assign(x,{raw,alts:[m.best,...m.alts].map(e=>e.n),own:1});
  return Object.assign(x,{raw,n:pick.n,price:x.price||pick.price||'',alts:[m.best,...m.alts].map(e=>e.n),fz:ixNorm(raw)!==ixNorm(pick.n)}); }); }; })();
function bulkPreview(){ BK_FZ=true; let L; try{ L=splitItems($('bk').value); } finally{ BK_FZ=false; } const it=L.filter(x=>!x.coin), co=L.filter(x=>x.coin);
  $('bkp').style.textAlign=L.length?'left':''; $('bkp').innerHTML=L.length?(it.length?'<div>Предметы:</div>'+it.map(x=>'<div class="row" style="gap:6px;margin:3px 0;align-items:center"><span style="flex:1;min-width:0">'+(x.alts&&x.alts.length>1?'<select style="width:100%" onchange="BK_CH[\''+esc(ixNorm(x.raw))+'\']=this.value;bulkPreview()">'+x.alts.map(a=>'<option'+(a===x.n?' selected':'')+'>'+esc(a)+'</option>').join('')+'<option value="__own"'+(x.own?' selected':'')+'>свой: «'+esc(x.raw)+'»</option></select>':'<b>'+esc(x.n)+'</b>'+(x.fz?' <span class="muted">← «'+esc(x.raw)+'»</span>':''))+'</span><span class="muted" style="white-space:nowrap">'+(x.qty!=null?'×'+x.qty+' ':'')+(x.price?x.price+' зм'+(x.ptype==='total'?' за всё':''):'')+'</span></div>').join(''):'')+(co.length?'<div>В кошелёк: '+co.map(x=>'<b>+'+x.amount+' '+COIN[x.coin][0]+'</b>').join(', ')+'</div>':''):BULK_HELP; }
(function(){ const _ob=openBulk; openBulk=function(){ BK_CH={}; _ob.apply(this,arguments); const t=$('bk'); if(!t) return; t.rows=7; t.placeholder='Каждый предмет с новой строки или через запятую:\n2 зелья лечения\nверёвка\nфакел ×10\nзел леч\nрубин 100 зм\n40 золотых'; t.oninput=bulkPreview; }; })();
(function(){ const _bs=bulkSave; bulkSave=function(){ BK_FZ=true; try{ return _bs.apply(this,arguments); } finally{ BK_FZ=false; } }; })();

/* F7-1: перегруз — скорость не выше 5 футов (PHB 2024), пометка в шапке; кэш на короткое время */
let CO_T=0, CO_V=false, CO_C=null;
function carryOver(){ if(!C) return false; const t=performance.now(); if(CO_C===C&&t-CO_T<300) return CO_V; CO_C=C; CO_T=t; try{ const I=carryInfo(); CO_V=I.tot>I.cap; }catch(e){ CO_V=false; } return CO_V; }

/* ---------- Р, круг 4: необязательные способности короткого отдыха — приложение ПРЕДЛАГАЕТ, а не применяет молча ----------
   PHB 2024: Магическое восстановление (волшебник 1+), Естественное восстановление (друид Круга земли 6+): раз в долгий отдых, по окончании
   короткого отдыха — потраченные ячейки суммой кругов ≤ ⌈ур./2⌉, ни одной 6+ круга; Чародейское восстановление (чародей 5+): очки чародейства
   ≤ ⌊ур./2⌋, раз в долгий отдых. Выбор делается в окне короткого отдыха; «Не использовать» — ничего не тратится. */
let SRX={arc:{},nat:{},sp:0};
function srxRes(rx){ return Object.values(C.d.resources||{}).find(r=>!r.isDeleted&&rx.test(String(r.id||'')+' '+String(r.name||''))); }
function srxLeft(r){ return r?(r.current==null||r.current===''?rmax(r):+r.current):0; }
function srxOffers(){ const O=[]; const sl=slots(), used=C.ui.slotsUsed||{}; const spent=Object.keys(sl).filter(l=>+l<=5&&(+used[l]||0)>0);
  const wl=lvOf('wizard'); if(wl){ const r=srxRes(/arcane-recovery|Магическое восстановление/i); O.push({k:'arc',t:'Магическое восстановление',lim:Math.ceil(wl/2),avail:!r||srxLeft(r)>0,spent,why:'½ уровня волшебника ('+wl+'), вверх'}); }
  const dl=lvOf('druid'), land=dl>=6&&(cls()==='druid'?(typeof luSubKey==='function'&&luSubKey()==='land'):((C.ui.mc||[]).find(m=>m.k==='druid')?.sub==='land'));
  if(land) O.push({k:'nat',t:'Естественное восстановление',lim:Math.ceil(dl/2),avail:!C.ui.natRecUsed,spent,why:'½ уровня друида ('+dl+'), вверх'});
  const sl5=lvOf('sorcerer'); if(sl5>=5){ const r=srxRes(/sorcerous-restoration|Чародейское восстановление/i), pts=srxRes(/sorcery-points|Очки чародейства/i); const miss=pts?Math.max(0,rmax(pts)-srxLeft(pts)):0; O.push({k:'sp',t:'Чародейское восстановление',lim:Math.min(Math.floor(sl5/2),miss),avail:!r||srxLeft(r)>0,miss,why:'до ½ уровня чародея ('+Math.floor(sl5/2)+')'}); }
  return O; }
function srxSum(p){ return Object.entries(p).reduce((a,[l,n])=>a+l*n,0); }
function srxStep(k,l,d){ const O=srxOffers().find(o=>o.k===k); if(!O) return; const p=SRX[k]; const used=C.ui.slotsUsed||{}; const n=(p[l]||0)+d; if(n<0||n>(+used[l]||0)) return; if(d>0&&srxSum(p)+(+l)>O.lim){ toast((O.t?'«'+esc(O.t)+'»: ':'')+'сумма кругов восстанавливаемых ячеек — не больше '+O.lim); return; } p[l]=n; srxRefresh(); }
function srxSp(d){ const O=srxOffers().find(o=>o.k==='sp'); if(!O) return; SRX.sp=Math.max(0,Math.min(O.lim,(SRX.sp||0)+d)); srxRefresh(); }
function srxNone(k){ if(k==='sp') SRX.sp=0; else SRX[k]={}; srxRefresh(); }
function srxHtml(){ const O=srxOffers(); if(!O.length) return ''; const used=C.ui.slotsUsed||{};
  return '<div id="srx"><div class="lvl-h">Способности по окончании отдыха (по желанию)</div>'+O.map(o=>{
    if(!o.avail) return '<div class="card textcard" style="font-size:0.76471rem"><b>'+o.t+'</b> — использовано, вернётся после долгого отдыха.</div>';
    if(o.k==='sp') return '<div class="card textcard" style="font-size:0.76471rem"><b>Использовать «'+o.t+'»?</b> Вернуть очки чародейства ('+o.why+(o.miss<Math.floor(lvOf('sorcerer')/2)?', потрачено '+o.miss:'')+').'+(o.lim?'<div class="row" style="gap:8px;align-items:center;margin-top:6px"><span style="flex:1">Очки</span><button class="pm" onclick="srxSp(-1)">−</button><span class="count">'+(SRX.sp||0)+'</span><button class="pm" onclick="srxSp(1)">+</button></div>':'<div class="muted">Потраченных очков нет.</div>')+'<button class="btn" style="width:100%;margin-top:6px" onclick="srxNone(\'sp\')">Не использовать</button></div>';
    const p=SRX[o.k], s=srxSum(p);
    return '<div class="card textcard" style="font-size:0.76471rem"><b>Использовать «'+o.t+'»?</b> Выберите потраченные ячейки: сумма кругов до <b>'+o.lim+'</b> ('+o.why+'), не выше 5 круга. Выбрано: <b>'+s+'</b>.'+(o.k==='nat'?' Плюс одно заклинание круга без ячейки до долгого отдыха.':'')+
      (o.spent.length?o.spent.map(l=>'<div class="row" style="gap:8px;align-items:center;margin-top:6px"><span style="flex:1">'+l+' круг · потрачено '+used[l]+'</span><button class="pm" onclick="srxStep(\''+o.k+'\','+l+',-1)">−</button><span class="count">'+(p[l]||0)+'</span><button class="pm" onclick="srxStep(\''+o.k+'\','+l+',1)">+</button></div>').join(''):'<div class="muted">Потраченных ячеек 1–5 круга нет.</div>')+
      '<button class="btn" style="width:100%;margin-top:6px" onclick="srxNone(\''+o.k+'\')">Не использовать</button></div>'; }).join('')+'</div>'; }
function srxRefresh(){ const b=$('srx'); if(b) b.outerHTML=srxHtml(); }
function srxApply(){ const msg=[]; const used=C.ui.slotsUsed=C.ui.slotsUsed||{}; const O=srxOffers();
  ['arc','nat'].forEach(k=>{ const o=O.find(x=>x.k===k), p=SRX[k]; if(!o||!o.avail||!srxSum(p)) return; let n=0; Object.entries(p).forEach(([l,c])=>{ c=Math.min(+c||0,+used[l]||0); if(c>0){ used[l]=(+used[l]||0)-c; n+=c; } }); if(!n) return; /* F39-1: ячейки уже вернулись — ничего не тратим */
    if(k==='arc'){ const r=srxRes(/arcane-recovery|Магическое восстановление/i); if(r) r.current=Math.max(0,srxLeft(r)-1); } else C.ui.natRecUsed=1; msg.push(o.t+': ячеек '+n); });
  const o=O.find(x=>x.k==='sp'); if(o&&o.avail&&SRX.sp){ const pts=srxRes(/sorcery-points|Очки чародейства/i), r=srxRes(/sorcerous-restoration|Чародейское восстановление/i); if(pts) pts.current=Math.min(rmax(pts),srxLeft(pts)+SRX.sp); if(r) r.current=Math.max(0,srxLeft(r)-1); msg.push(o.t+': +'+SRX.sp+' очк.'); }
  SRX={arc:{},nat:{},sp:0}; return msg; }
(function(){ const _sr=shortRest; shortRest=function(){ SRX={arc:{},nat:{},sp:0}; /* F39-1: выбор живёт только пока открыто окно */ const O=C?srxOffers():[];
  if(O.length&&(hp()>=hpMax()||hdLeft()<=0)){ openSheet('<h3>Короткий отдых <button class="done alt" onclick="openRest()">Назад</button></h3><div class="muted">'+(hp()>=hpMax()?'Хиты полные — кости тратить не нужно.':'Костей хитов не осталось.')+'</div>'+srxHtml()+'<button class="big t" style="width:100%;margin-top:10px" onclick="rest(\'s\')">☀ Отдохнуть</button>'); return; }
  _sr.apply(this,arguments); if(O.length&&$('srprev')&&!$('srx')) $('srprev').insertAdjacentHTML('afterend',srxHtml()); }; })();
(function(){ const _r=rest; rest=function(k){ let m=[]; if(k==='s'&&C) m=srxApply(); if(k==='l'&&C){ C.ui.natRecUsed=0; delete C.ui.relentUsed; SRX={arc:{},nat:{},sp:0}; } const r=_r.apply(this,arguments); if(m.length) setTimeout(()=>toast(m.join('<br>')),900); return r; }; })();
(function(){ const _a=arcOpen; arcOpen=function(){ const r=srxRes(/arcane-recovery|Магическое восстановление/i); if(r&&srxLeft(r)<=0){ toast('Магическое восстановление уже использовано — вернётся после долгого отдыха'); return; } return _a.apply(this,arguments); }; })();

/* F8-1: одинаковые строки быстрого ввода складываются в одну позицию (кол-во без числа = 1) */
(function(){ const _si=splitItems; splitItems=function(t){ const R=_si.apply(this,arguments); if(!BK_FZ) return R; const out=[], by={};
  R.forEach(x=>{ if(!x||x.coin||x.own){ out.push(x); return; } const k=String(x.n).toLowerCase()+'|'+(x.ptype||'unit'); const e=by[k]; if(e){ e.qty=(e.qty==null?1:e.qty)+(x.qty==null?1:x.qty); e.merged=(e.merged||1)+1; } else { by[k]=x; out.push(x); } }); return out; }; })();
/* Ф-5: полная перерисовка считает перегруз заново — шапка не берёт устаревший кэш */
(function(){ const _r=render; render=function(){ CO_T=-1e9; return _r.apply(this,arguments); }; })();
/* F8-2: «ПЕРЕГРУЖЕН» в шапке — сразу после изменения вещей (±, удаление, правка): сброс кэша carryOver и перерисовка шапки */
(function(){ const _ls=lootStep; lootStep=function(){ const r=_ls.apply(this,arguments); try{ CO_T=0; if(C) renderHeader(); }catch(e){} return r; }; })();
(function(){ for(const f of ['saveLoot','delLoot','lootDel']) if(typeof window[f]==='function'){ const _o=window[f]; window[f]=function(){ const r=_o.apply(this,arguments); try{ CO_T=0; if(C) renderHeader(); }catch(e){} return r; }; } })();

/* ---------- F9-2: «Сопротивления и иммунитеты» — собираются из вида/родословной, умений классов/подклассов, надетых предметов; плюс ручные строки.
   Хранится только ручное (C.ui.resMan); остальное считается на лету, поэтому исчезает вместе с источником. В LSS-экспорт не идёт. ---------- */
const RS_DRAG={black:'кислота',blue:'электричество',brass:'огонь',bronze:'электричество',copper:'кислота',gold:'огонь',green:'яд',red:'огонь',silver:'холод',white:'холод'};
const RS_DRAG_RU={'чёрн':'black','черн':'black','син':'blue','латун':'brass','бронз':'bronze','медн':'copper','золот':'gold','зелён':'green','зелен':'green','красн':'red','серебр':'silver','бел':'white'};
const RS_TYPES=['кислота','дробящий','холод','огонь','силовое поле','электричество','некротическая энергия','колющий','яд','психическая энергия','излучение','рубящий','звук'];
function rsAuto(){ const R=[], add=(t,k,src,note)=>R.push({t,k,src,note:note||''}); if(!C) return R;
  const sp=typeof luSpecies==='function'?luSpecies():'', lin=typeof luLineage==='function'?luLineage():'', race=C.d.info?.race?.value||'вид';
  if(sp==='dwarf') add('яд','res',race);
  if(sp==='aasimar'){ add('некротическая энергия','res',race); add('излучение','res',race); }
  if(sp==='tiefling'){ const m={abyssal:'яд',chthonic:'некротическая энергия',infernal:'огонь'}[lin]; if(m) add(m,'res',race+(C.d.info?.subrace?.value?' ('+C.d.info.subrace.value+')':'')); }
  if(sp==='dragonborn'){ let id=C.d.info?.subrace?.id; const v=String(C.d.info?.subrace?.value||'').toLowerCase(); if(!RS_DRAG[id]){ const k=Object.keys(RS_DRAG_RU).find(k=>v.includes(k)); id=k?RS_DRAG_RU[k]:''; } if(RS_DRAG[id]) add(RS_DRAG[id],'res',race+' (драконий предок)'); else add('тип по драконьему предку','res',race,'укажите предка'); }
  const lv=k=>typeof lvOf==='function'?lvOf(k):(cls()===k?clsLvl():0), subOf=k=>cls()===k?(typeof luSubKey==='function'?luSubKey():''):((C.ui.mc||[]).find(m=>m.k===k)?.sub||'');
  if(lv('barbarian')>=1){ /* ПВ-5: в тяжёлом доспехе — «сейчас не действует» */ const rN=(typeof fxOn==='function'&&fxOn('Ярость'))?(typeof rageHeavy==='function'&&rageHeavy()?'сейчас не действует: тяжёлый доспех':'Ярость активна'):'пока активна Ярость'; add('дробящий','res','Ярость (варвар)',rN); add('колющий','res','Ярость (варвар)',rN); add('рубящий','res','Ярость (варвар)',rN);
    if(subOf('barbarian')==='wildheart'&&lv('barbarian')>=3) { const bear=fxOn('Ярость дикой природы (Медведь)'); if(bear||!fxList().some(x=>/^Ярость дикой природы \(/.test(x))) add('всё, кроме силового поля, некротической и психической энергии, излучения','res','Ярость дикой природы: Медведь',bear?(rN==='Ярость активна'?'Медведь выбран':rN):'если выбран Медведь, пока активна Ярость'); } }
  if(lv('paladin')>=10) add('Испуганный','imm','Аура отваги (паладин 10)','вы и союзники в ауре');
  if(lv('druid')>=10&&subOf('druid')==='land'){ const t={arid:'огонь',polar:'холод',temperate:'электричество',tropical:'яд'}[C.ui.landType]; add(t||'по типу земли','res','Защита природы (Круг земли 10)'); add('Отравленный','imm','Защита природы (Круг земли 10)'); }
  if(lv('sorcerer')>=6&&subOf('sorcerer')==='draconic') add(C.ui.subPick?.elem||'тип, выбранный для «Родства со стихией»','res','Родство со стихией (чародей 6)');
  if(lv('warlock')>=10&&subOf('warlock')==='fiend') add(C.ui.subPick?.fiend||'тип на выбор (после отдыха)','res','Устойчивость исчадия (колдун 10)');
  /* F14-3: постоянные сопротивления/иммунитеты подклассов PHB 2024 */
  if(lv('sorcerer')>=6&&subOf('sorcerer')==='aberrant'){ add('психическая энергия','res','Психическая защита (Аберрантное чародейство 6)'); add('спасброски от Очарованного и Испуганного — с преимуществом','info','Психическая защита (Аберрантное чародейство 6)'); }
  if(lv('warlock')>=6&&subOf('warlock')==='celestial') add('излучение','res','Сияющая душа (Небожитель 6)');
  if(lv('warlock')>=10&&subOf('warlock')==='greatoldone') add('психическая энергия','res','Ментальный щит (Великий древний 10)');
  if(lv('warlock')>=10&&subOf('warlock')==='archfey') add('Очарованный','imm','Чарующая защита (Архифея 10)');
  if(lv('cleric')>=17&&subOf('cleric')==='war'){ add('дробящий','res','Аватар битвы (Домен войны 17)'); add('колющий','res','Аватар битвы (Домен войны 17)'); add('рубящий','res','Аватар битвы (Домен войны 17)'); }
  if(lv('wizard')>=14&&subOf('wizard')==='abjurer'){ add('урон от заклинаний','res','Сопротивление заклинаниям (Оградитель 14)'); add('спасброски от заклинаний — с преимуществом','info','Сопротивление заклинаниям (Оградитель 14)'); }
  if(lv('paladin')>=7&&subOf('paladin')==='devotion') add('Очарованный','imm','Аура преданности (Клятва преданности 7)','вы и союзники в ауре');
  if(lv('paladin')>=7&&subOf('paladin')==='ancients'){ ['некротическая энергия','психическая энергия','излучение'].forEach(t=>add(t,'res','Аура опеки (Клятва древних 7)','вы и союзники в ауре')); }
  if(lv('barbarian')>=6&&subOf('barbarian')==='berserker'){ add('Очарованный','imm','Бездумная ярость (Берсерк 6)','пока активна Ярость'); add('Испуганный','imm','Бездумная ярость (Берсерк 6)','пока активна Ярость'); }
  if(lv('fighter')>=10&&subOf('fighter')==='psiwarrior') add('психическая энергия','res','Защищённый разум (Воин-псионик 10)'); /* F16-3 */
  if(typeof cndOn==='function'&&cndOn('Окаменевший')){ add('весь урон','res','Состояние «Окаменевший»'); add('Отравленный','imm','Состояние «Окаменевший»'); }
  /* круг 20: эффекты из «Состояний и эффектов» */
  if(typeof fxOn==='function'){ if(fxOn('Защита от яда')){ add('яд','res','Защита от яда'); add('спасброски от отравления — с преимуществом','info','Защита от яда'); }
    (C.ui.fx||[]).forEach(f=>{ const m=String(f[0]).match(/^(Зелье сопротивления|Сопротивляемость) \((.+)\)$/); if(!m) return; m[2]=m[2].charAt(0).toLowerCase()+m[2].slice(1); /* ПБ2-10 */ if(m[1]==='Сопротивляемость') add(m[2]+': урон −1к4 (раз за ход)','info','Сопротивляемость'); else add(m[2],'res','Зелье сопротивления','1 час'); });
    if(fxList().includes('Зелье сопротивления')) add('вид урона по зелью','res','Зелье сопротивления','1 час');
    if(mixHas(/брошь-щит|брошь щит|брошь защиты|brooch of shielding/i).length){ const bn=(mixHas(/брошь-щит|брошь щит|брошь защиты|brooch of shielding/i)[0]||{}).value||'Брошь защиты'; add('силовое поле','res',bn); add('«Волшебная стрела»','imm',bn); } /* круг 23, F30-9 */ if(fxOn('Героизм')) add('Испуганный','imm','Героизм');
    if(fxOn('Защита от зла и от добра')) add('очарование, испуг и вселение от аберраций, исчадий, небожителей, фей, элементалей, нежити','imm','Защита от зла и от добра'); }
  (C.d.attunementsList||[]).filter(a=>attAct(a)).forEach(a=>{ const n=String(a.value); if(/сопротивлени/i.test(n)&&!/зелье|заклинаниям/i.test(n)){ /* F32-9: Мантия сопротивления заклинаниям — не сопротивление урону */ const t=rsType(n); add(t||'тип предмета','res',n,t?'':'тип укажите в названии предмета'); } });
  const arm=typeof armName==='function'?armName():String(C.ui.armor?.n||C.ui.armor?.name||''); if(/сопротивлени/i.test(arm)){ const t=rsType(arm); add(t||'тип доспеха','res',arm); }
  return R; }
function rsType(n){ n=String(n).toLowerCase(); const M=[[/кислот/,'кислота'],[/дробящ/,'дробящий'],[/холод|мороз|льд/,'холод'],[/огн|огон|пламен/,'огонь'],[/силов/,'силовое поле'],[/электр|молни/,'электричество'],[/некрот/,'некротическая энергия'],[/колющ/,'колющий'],[/яд/,'яд'],[/психи/,'психическая энергия'],[/излуч|свет/,'излучение'],[/рубящ/,'рубящий'],[/звук|гром/,'звук']]; const f=M.find(([r])=>r.test(n)); return f?f[1]:''; }
const RS_K={res:'Сопротивление',imm:'Иммунитет',vul:'Уязвимость',info:'Прочее'};
/* F36-5: одна строка на вид — источники через запятую */
function rsMerge(A){ const M=new Map(); A.forEach(x=>{ const k=x.k+'|'+x.t; const y=M.get(k); if(!y) M.set(k,{...x}); else { if(!String(y.src).split(', ').includes(String(x.src))) y.src=y.src+', '+x.src; if(!y._m){ y._m=1; if(y.note) y.note=y.src.split(', ')[0]+': '+y.note; } if(x.note&&!String(y.note).includes(x.note)) y.note=(y.note?y.note+'; ':'')+x.src+': '+x.note; } }); return [...M.values()]; }
function rsBlock(){ const A=rsMerge(rsAuto()), M=C.ui.resMan||[]; const row=(x,i)=>'<div class="row" style="gap:6px;align-items:flex-start;margin:4px 0"><span style="flex:1"><b>'+esc(RS_K[x.k]||x.k)+':</b> '+esc(x.t)+(x.note?' <span class="muted">('+esc(x.note)+')</span>':'')+'<br><small class="muted">'+(i==null?'источник: '+esc(x.src):'добавлено вручную')+'</small></span>'+(i==null?'':'<button class="pm" title="Убрать" onclick="rsDel('+i+')">×</button>')+'</div>';
  return '<div id="rsblk">'+(A.length||M.length?A.map(x=>row(x)).join('')+M.map((x,i)=>row(x,i)).join(''):'<div class="empty">Нет. Вид, умения и предметы добавят сюда строки сами.</div>')+
   '<div class="row" style="gap:6px;margin-top:8px"><select id="rsk" style="flex:0 0 auto">'+['res','imm','vul'].map(k=>'<option value="'+k+'">'+RS_K[k]+'</option>').join('')+'</select><input id="rst" list="rsl" placeholder="огонь, Очарованный…" style="flex:1;min-width:0"><datalist id="rsl">'+RS_TYPES.concat(['Испуганный','Очарованный','Отравленный','Ослеплённый','Оглохший','Парализованный','Окаменевший','Схваченный','Опутанный','Ошеломлённый','Недееспособный','Бессознательный','Сбитый с ног','Невидимый','Истощение']).map(t=>'<option value="'+t+'">').join('')+'</datalist><button class="btn" onclick="rsAdd()">+</button></div></div>'; }
function rsAdd(){ const t=($('rst').value||'').trim(); if(!t) return; (C.ui.resMan=C.ui.resMan||[]).push({t,k:$('rsk').value}); save(); rsRefresh(); }
function rsDel(i){ (C.ui.resMan||[]).splice(i,1); save(); rsRefresh(); }
function rsRefresh(){ const b=$('rsblk'); if(b) b.outerHTML=rsBlock(); }
(function(){ const _rs=renderSkills; renderSkills=function(){ const r=_rs.apply(this,arguments); try{ const t=$('tab-skills'); const h=[...t.querySelectorAll('h2[data-k]')].find(x=>x.dataset.k==='Владения и языки'); const html=sec('Сопротивления и иммунитеты',rsBlock()); if(h) h.insertAdjacentHTML('beforebegin',html); else t.insertAdjacentHTML('beforeend',html); }catch(e){} return r; }; })();

/* ---------- F10-3: «Бой» → «Бонусные действия и реакции»: из известных умений/черт/вида и подготовленных заклинаний, ресурс рядом ---------- */
/* круг 50 (F61-2): вид действия — в данных, а не по фразе: [чьё, названия через |, b — бонусное действие / r — реакция, строка, ресурс].
   Чьё: класс, класс:подкласс, feat (черта, дар, стиль), sp (вид), pick (воззвание, метамагия). Строка '' — сейчас не показывать. Ресурс не указан — тот, что назван как умение.
   Новое умение с бонусным действием или реакцией — добавить сюда же; IT50 сверяет таблицу с текстами CLS, черт, видов и выборов. */
const BA_FOC=/сосредоточ|Очки ци|Ци\b|Фокус/, BA_CD=/божественност/i, BA_RAGE=/^Ярость(?!\s+(?:богов|дикой))/, BA_BI=/^(?:вдохновение барда|бардовское вдохновение)|^(?!ореол).*вдохновени/i, BA_WS=/^Дикий облик/, BA_SP=/Очки чародейства/, BA_PSI=/псионическ/i, BA_GIFT=/Дар великанов|Наследие великанов/;
const ADR_RX=/Выброс адреналина|Прилив адреналина/;
const BA_TAB=[
 ['barbarian','Ярость','b',()=>'Сопротивление дробящему, колющему и рубящему урону, +урон Силой, преимущество на проверки и спасброски Силы; нельзя творить заклинания и сохранять концентрацию; только без тяжёлого доспеха, длится до конца следующего хода (продлевается атакой, спасброском или бонусным действием)'+(lvOf('barbarian')>=7?'. При входе — перемещение до половины скорости':''),BA_RAGE],
 ['barbarian:berserker','Устрашающее присутствие','b','Испугать существ в 30 футах (спасбросок Мудрости). Ещё раз до отдыха — за Ярость'],
 ['barbarian:berserker','Ответный удар','r','Атака по существу в 5 футах, которое нанесло вам урон'],
 ['barbarian:wildheart','Ярость дикой природы','b',()=>fxOn('Ярость дикой природы (Орёл)')?'Орёл: Рывок и Отход бонусным действием (пока в Ярости)':'В Ярости: Медведь — сопротивление почти всему урону; Орёл — Рывок и Отход бонусным действием; Волк — союзники с преимуществом атакуют врагов рядом с вами',null],
 ['barbarian:worldtree','Путешествие по Древу','b','В Ярости: телепорт до 60 футов (раз за Ярость — до 150 и с союзниками)',null],
 ['barbarian:worldtree','Ветви древа','r','В Ярости: существо в 30 футах начинает ход — перенести его к себе (спасбросок Силы)'],
 ['barbarian:zealot','Воин богов','b','Лечение себя костями к12 из запаса'],
 ['barbarian:zealot','Фанатичное присутствие','b','До десяти существ в 60 футах — преимущество на атаки и спасброски. Ещё раз до отдыха — за Ярость'],
 ['barbarian:zealot','Ярость богов','r','В божественном облике: у существа в 30 футах 0 хитов — за использование Ярости у него столько хитов, каков ваш уровень варвара'],
 ['bard','Вдохновение барда|Бардовское вдохновение','b','Дать союзнику кость вдохновения',BA_BI],
 ['bard','Контрочарование|Контрзаклинание','r','Кто-то в 30 футах провалил спасбросок от Очарования или Испуга — переброс с преимуществом'],
 ['bard:lore','Острое словцо|Острое слово','r','Вычесть кость вдохновения из броска врага',BA_BI],
 ['bard:dance','Вдохновляющие движения','r','Враг закончил ход в 5 футах: за кость вдохновения вы (и союзник) перемещаетесь на половину скорости',BA_BI],
 ['bard:glamour','Ореол вдохновения','b','За кость вдохновения: существам в 60 футах временные хиты — удвоенный результат кости',BA_BI],
 ['bard:glamour','Ореол величия','b','«Приказ» без ячейки сейчас и каждый ход в течение 1 минуты (концентрация)'],
 ['bard:glamour','Несокрушимое величие','b','1 минута: попавший по вам делает спасбросок Харизмы, провал — промах'],
 ['bard:valor','Боевая магия','b','Атака оружием сразу после заклинания, наложенного действием'],
 ['cleric:light','Ограждающая вспышка','r',()=>'Помеха атаке существа в 30 футах'+(lvOf('cleric')>=6?'; защищённому — временные хиты 2к6'+sg(mod('wis')):'')],
 ['cleric:trickery','Двуличность','b','Проведение божественности: иллюзия на 1 минуту; потом — передвинуть её до 30 футов',BA_CD],
 ['cleric:trickery','Рокировка','b','Создавая или двигая иллюзию «Двуличности», поменяться с ней местами',null],
 ['cleric:war','Боевой священник','b','Одна атака оружием или безоружный удар'],
 ['cleric:war','Направленный удар','r','Проведение божественности: +10 к промаху союзника в 30 футах (своему броску — без реакции)',BA_CD],
 ['druid','Дикий облик','b','Принять облик зверя',BA_WS],
 ['druid:land','Природное убежище','b','Передвинуть куб убежища до 60 футов',null],
 ['druid:moon','Шаг в лунный свет','b','Телепорт до 30 футов, следующая атака в этом ходу — с преимуществом'],
 ['druid:sea','Гнев морей','b','За Дикий облик: эманация на 10 минут; сразу и каждый ход — урон холодом существу в ней (спасбросок Телосложения)',BA_WS],
 ['druid:stars','Звёздный облик','b',()=>'За Дикий облик на 10 минут: Лучник, Кубок или Дракон. Лучник — каждый ход выстрел, '+(lvOf('druid')>=10?2:1)+'к8'+sg(mod('wis'))+' излучением',BA_WS],
 ['druid:stars','Космическое знамение','r','±1к6 (благо или беда) к броску к20 существа в 30 футах'],
 ['fighter','Второе дыхание','b',()=>'Лечение 1к10 + уровень воина'+(lvOf('fighter')>=5?' и перемещение на половину скорости без атак по возможности':''),/Второе дыхание/],
 ['fighter:battlemaster','Боевое превосходство|Превосходство в бою','r',()=>typeof manGot==='function'&&manGot().length?'':'Приёмы-реакции (Парирование, Ответный удар), если выучены',/превосходств/i],
 ['fighter:battlemaster','Познай своего врага','b','Узнать сопротивления, иммунитеты и уязвимости существа в 30 футах. Ещё раз до отдыха — за кость превосходства'],
 ['fighter:eldritchknight','Связь с оружием','b','Призвать связанное оружие в руку'],
 ['fighter:psiwarrior','Псионическая сила','r','Защитное поле: вы или видимое существо в 30 футах получает урон — потратьте кость, урон меньше на результат + модификатор Интеллекта (минимум на 1)',BA_PSI],
 ['fighter:psiwarrior','Адепт-телекинетик','b','Псионический прыжок: до конца хода полёт с удвоенной скоростью. Ещё раз — за кость'],
 ['fighter:psiwarrior','Оплот силы','b','1 минута: укрытие на половину вам и существам в 30 футах. Ещё раз — за кость'],
 ['fighter:psiwarrior','Мастер телекинеза','b','Пока держите «Телекинез» — атака оружием каждый ход'],
 ['monk','Боевые искусства','b',()=>maOn()?'Безоружный удар бонусным действием — атаковать перед ним не обязательно':'Не действует: надет доспех или щит',null],
 ['monk:openhand','Целостность тела','b',()=>'Лечение: 1'+maDie().slice(1).replace('d','к')+sg(mod('wis'))+' (минимум 1 хит)'],
 ['monk','Шквал ударов','b',()=>(lvOf('monk')>=10?'Три безоружных удара':'Два безоружных удара')+' (1 очко)',BA_FOC],
 ['monk','Терпеливая оборона|Терпеливая защита','b','Отход (бесплатно) или Отход + Уклонение (1 очко)',BA_FOC],
 ['monk','Поступь ветра','b','Рывок (бесплатно) или Рывок + Отход, прыжок ×2 (1 очко)',BA_FOC],
 ['monk','Монашеская сосредоточенность|Фокус монаха','b',()=>lvOf('monk')>=10?'За 1 очко: Шквал ударов (3 удара), Терпеливая защита (Отход + Уклонение и 2'+maDie().slice(1).replace('d','к')+' временных хитов) или Поступь ветра (Рывок + Отход, прыжок ×2, можно взять согласное существо рядом). Без очков: Отход или Рывок':'За 1 очко: Шквал ударов (2 удара), Терпеливая защита (Отход + Уклонение) или Поступь ветра (Рывок + Отход, прыжок ×2). Без очков: Отход или Рывок',BA_FOC],
 ['monk','Отражение атак|Отражение снарядов','r',()=>'Урон от атаки −(1к10 + Ловкость + уровень монаха) = 1к10'+sg(mod('dex')+lvOf('monk'))+(lvOf('monk')>=13?'':'; только если в уроне есть дробящий, колющий или рубящий')+'. Урон стал 0 — за 1 очко перенаправьте удар: цель в 5 футах (атака была дальнобойной — в 60), спасбросок Ловкости, Сл '+(8+mod('wis')+prof())+', или 2'+maDie().slice(1).replace('d','к')+sg(mod('dex'))+' урона',null],
 ['monk','Медленное падение','r','Урон от падения −5 × уровень монаха'],
 ['monk:shadow','Шаг в тень','b','Из темноты в темноту: телепорт до 60 футов, следующая рукопашная атака — с преимуществом',null],
 ['monk:shadow','Улучшенный шаг в тень','b','Шаг в тень за 1 очко — при любом свете и с безоружным ударом',BA_FOC],
 ['monk:shadow','Покров теней','b','За 3 очка на 1 минуту, из темноты: Невидимость, Шквал ударов без очков',BA_FOC],
 ['paladin','Наложение рук|Возложение рук','b','Лечение из запаса или снятие Отравления (5 из запаса)',/Возложение|Наложение рук/],
 ['paladin','Проведение божественности|Божественное чувство','b','Божественное чувство: 10 минут знаете, где в 60 футах исчадия, небожители и нежить',BA_CD],
 ['paladin:devotion','Святой нимб','b','10 минут: ваша аура жжёт врагов излучением. Ещё раз — за ячейку 5 круга'],
 ['paladin:ancients','Древний чемпион','b','1 минута: +10 хитов в начале хода, заклинания паладина бонусным действием. Ещё раз — за ячейку 5 круга'],
 ['paladin:glory','Несравненный атлет','b','Проведение божественности на 1 час: преимущество на Атлетику и Акробатику, прыжки +10 футов',BA_CD],
 ['paladin:glory','Блестящая оборона','r',()=>'Попали по вам или существу в 10 футах: КЗ +'+Math.max(1,mod('cha'))+'; промах — можно ударить нападавшего в ответ'],
 ['paladin:glory','Живая легенда','b','10 минут: преимущество на проверки Харизмы, раз в ваш ход промах — попадание. Ещё раз — за ячейку 5 круга'],
 ['paladin:glory','Живая легенда','r','Пока действует: перебросить проваленный спасбросок',null],
 ['paladin:vengeance','Ангел отмщения','b','10 минут: полёт 60 футов, аура пугает врагов. Ещё раз — за ячейку 5 круга'],
 ['paladin:vengeance','Душа мести','r','Цель «Обета вражды» атаковала — рукопашная атака по ней'],
 ['paladin:vengeance','Неумолимый мститель','r','Попали атакой по возможности: скорость цели 0, и той же реакцией — перемещение на половину скорости'],
 ['ranger','Покров природы|Завеса природы','b','Невидимость до конца следующего хода'],
 ['ranger:hunter','Защита превосходного охотника','r','Получили урон — сопротивление ему и этому виду урона до конца хода'],
 ['ranger:beastmaster','Первичный спутник','b',()=>{ const L=lvOf('ranger'); return 'Приказать спутнику нанести «Удар зверя»'+(L>=11?' дважды':'')+(L>=7?'; заодно он может Рывок, Отход, Уклонение или Помощь':'')+'. Либо без бонусного действия: приказ вместо одной своей атаки в действии «Атака»'; },null],
 ['ranger:feywanderer','Заманивающий трюк','r','Кто-то в 120 футах устоял перед Очарованием или Испугом — другой делает спасбросок Мудрости или Очарован либо Испуган'],
 ['ranger:gloomstalker','Теневое уклонение','r','Помеха атаке по вам, затем телепорт до 30 футов'],
 ['rogue','Хитрое действие','b','Рывок, Отход или Затаивание'],
 ['rogue','Твёрдый прицел|Точное прицеливание|Стальной глаз','b','Преимущество на следующую атаку, если не двигались (скорость 0 до конца хода)'],
 ['rogue','Невероятное уклонение','r','Половина урона от видимой атаки'],
 ['rogue:thief','Быстрые руки','b','Ловкость рук, воровские инструменты или «Использовать предмет»'],
 ['rogue:arcanetrickster','Ловкость волшебной руки','b','Наложить «Магическую руку» или управлять ею: Ловкость рук на расстоянии'],
 ['rogue:arcanetrickster','Вор заклинаний','r','Заклинание по вам: спасбросок Интеллекта, провал — не действует, и вы его крадёте на 8 часов'],
 ['rogue:soulknife','Психические клинки','b','Вторая атака психическим клинком 1к4',null],
 ['rogue:soulknife','Клинки души','b',()=>'Психическая телепортация: кость к'+psiDie(lvOf('rogue'))+' × 10 футов',BA_PSI],
 ['sorcerer','Врождённое чародейство','b',()=>'1 минута: Сл заклинаний +1, преимущество на атаки заклинаниями чародея'+(lvOf('sorcerer')>=7?'. Нет использований — за 2 очка чародейства':''),/Врождённое чародейство/],
 ['sorcerer','Источник магии|Гибкое сотворение|Сотворение ячеек','b','Очки чародейства → ячейка (бонусное действие)',BA_SP],
 ['sorcerer:draconic','Крылья дракона','b','1 час: полёт 60 футов. Ещё раз — за 3 очка чародейства'],
 ['sorcerer:aberrant','Телепатическая речь','b','Мысленная связь с существом в 30 футах',null],
 ['sorcerer:aberrant','Откровение во плоти','b','10 минут, за каждое очко одно: видеть невидимых, полёт, плавание, протискиваться в щели',BA_SP],
 ['sorcerer:clockwork','Восстановление баланса|Восстановление равновесия','r','Отменить преимущество/помеху броска',/Восстановление (баланса|равновесия)/],
 ['sorcerer:clockwork','Транс упорядоченности','b','1 минута: 9 и меньше на своих к20 — это 10, атаки по вам без преимущества. Ещё раз — за 5 очков чародейства'],
 ['sorcerer:wildmagic','Искривление удачи|Подчинение удачи','r','К чужому броску к20 +1к4 или −1к4 (1 очко)',BA_SP],
 ['warlock:archfey','Шаг феи|Шаги фей','b','«Туманный шаг» без ячейки',/Шаг феи|Шаги фей/],
 ['warlock:archfey','Туманное исчезновение','r','Получили урон — «Туманный шаг»',/Шаг феи|Шаги фей/],
 ['warlock:archfey','Чарующая защита','r','Попали по вам: урон вдвое меньше, атакующему столько же (спасбросок Мудрости). Ещё раз — за ячейку договора'],
 ['warlock:celestial','Лечащий свет|Исцеляющий свет','b','Лечение костями к6 из запаса',/Лечащий свет|Исцеляющий свет/],
 ['warlock:greatoldone','Пробуждённый разум','b','Мысленная связь с существом в 30 футах',null],
 ['wizard:abjurer','Волшебный щит','b','Вернуть щиту хиты: ячейка, 2 × её круг'],
 ['wizard:abjurer','Проецированный щит|Проецируемая защита','r','Волшебный щит принимает урон существа в 30 футах',/^Волшебный щит/],
 ['wizard:abjurer','Разрушитель заклинаний','b',()=>'«Рассеивание магии» бонусным действием, +'+prof()+' к проверке'],
 ['wizard:diviner','Третий глаз','b','До отдыха: тёмное зрение 120 футов, чтение любых языков или «Видение невидимого»'],
 ['wizard:illusionist','Улучшенные иллюзии','b','«Малая иллюзия» бонусным действием'],
 ['wizard:illusionist','Собственная иллюзорность','r','Попали по вам — промах. Ещё раз — за ячейку 2 круга и выше'],
 ['wizard:illusionist','Иллюзорная реальность','b','Сделать предмет из вашей иллюзии настоящим на 1 минуту'],
 ['pick','Ускоренное|Ускоренное заклинание','b','Заклинание «действием» — бонусным действием (2 очка)',BA_SP],
 ['pick','Взор двух умов','b','Коснуться существа: видите и слышите его чувствами; продлевать каждый ход'],
 ['pick','Договор клинка','b','Создать пактовое оружие или связать магическое'],
 ['pick','Облачение хозяина цепи','b','Приказать фамильяру атаковать'],
 ['pick','Облачение хозяина цепи','r','Фамильяр получает урон — сопротивление ему'],
 ['sp','Знание камня','b','10 минут чувствуете вибрации в 60 футах, пока стоите на каменной поверхности или касаетесь её (Дварф)',/Знание камня/],
 ['sp','Облачный|Облачный великан','b','Облачный прыжок: телепорт на 30 футов (Голиаф)',BA_GIFT],['sp','Облачный прыжок|Облачная прогулка','b','Телепорт на 30 футов (Голиаф)',/Облачный прыжок|Дар великанов|Наследие великанов/],
 ['sp','Каменный|Каменный великан','r','Каменная выносливость: урон −(1к12 + модификатор Телосложения) (Голиаф)',BA_GIFT],['sp','Каменная выносливость|Каменная стойкость|Выносливость камня','r','Уменьшить урон на 1к12 + модификатор Телосложения (Голиаф)',/Каменная (?:выносливость|стойкость)|Дар великанов|Наследие великанов/],
 ['sp','Грозовой|Штормовой|Грозовой великан|Штормовой великан','r','Гром бури: 1к8 звуком атакующему (Голиаф)',BA_GIFT],['sp','Гром бури|Штормовой гром','r','Урон звуком атакующему (Голиаф)',/Гром бури|Штормовой гром|Дар великанов|Наследие великанов/],
 ['sp','Большая форма','b','Становитесь Большим на 10 минут: преимущество на проверки Силы, скорость +10 футов (Голиаф)',/Большая форма/],
 ['sp','Небесное откровение','b','Превращение на 1 минуту (Аасимар)',/Небесное откровение/],
 ['sp','Драконий полёт','b','Крылья на 10 минут: скорость полёта равна вашей скорости (Драконорождённый)',/Драконий пол[её]т/],
 ['sp','Выброс адреналина|Прилив адреналина','b',()=>'Рывок и временные хиты: '+prof()+' (бонус владения)',ADR_RX,()=>adrRes()?'<button class="btn" style="flex:0 0 auto;min-height:40px" onclick="adrGo()">+'+prof()+' врем.</button>':''],
 ['sp','Скальный гном|Скальный|Создать маленький механизм','b','Включить касанием своё механическое устройство (Гном)',null],
 ['feat','Мастер тяжёлого оружия|Мастер двуручного оружия|Мастер большого оружия','b','Атака после крита или убийства в ближнем бою'],
 ['feat','Мастер древкового оружия','b','Атака тупым концом 1к4'],['feat','Мастер древкового оружия','r','Атака по входящему в досягаемость этого оружия'],
 ['feat','Стойкий','b','Потратить кость хитов и вылечиться на результат'],['feat','Шеф-повар','b',()=>'Съесть угощение: временные хиты, '+prof(),/Угощени/],['feat','Острый ум','b','Действие Изучение'],['feat','Внимательный','b','Действие Поиск'],['feat','Отравитель','b','Нанести яд на оружие или боеприпас'],['feat','Телекинетик','b','Толкнуть или притянуть существо в 30 футах на 5 футов (спасбросок Силы)'],
 ['feat','Дар восстановления','b','Лечение костями к10 из запаса',/Восстановление жизненных сил/],['feat','Дар скорости','b','Отход и освобождение от захвата'],['feat','Дар ночного духа','b','В темноте или тусклом свете: Невидимость до вашего действия, бонусного действия или реакции'],['feat','Дар сопротивления энергии','r','Получили урон выбранного вида — урон того же вида существу в 60 футах (спасбросок Ловкости)'],
 ['feat','Защита','r','Помеха атаке по союзнику рядом (нужен щит)'],['feat','Перехват','r','Уменьшить урон союзнику на 1к10 + бонус владения'],
 ['feat','Страж|Часовой','r','Атака по существу, атакующему союзника; остановить движение'],['feat','Парирующий дуэлянт|Оборонительный дуэлянт|Защитный дуэлянт','r','+ бонус владения к КЗ против атаки (оружие фехтовальное)'],['feat','Боевой заклинатель','r','Заклинание вместо атаки по возможности'],['feat','Мастер щита','r','Щит: спасбросок Ловкости удался — урона нет']];
/* название без приставки, уточнения в скобках и хвоста LSS («Выброс адреналина 2», «Оружие дыхания 1к10 Сл 13», «Исцеляющее слово О») */
const baLow=t=>abLow(t).replace(/[«»]/g,'').replace(/\s*\([^()]*\)\s*$/,'').replace(/\s+(?:(?:сл\s+)?\d.*|о)$/,'').trim();
const BA_IX=(()=>{ const M=new Map(); BA_TAB.forEach((x,i)=>x[1].split('|').forEach(n=>{ const k=baLow(n); M.set(k,(M.get(k)||[]).concat(i)); })); return M; })();
function baTitles(){ const T=C.d.text||{}, out=[]; ['traits','feats','features'].forEach(k=>(T[k]?.value?.data?.content||[]).forEach(x=>{ if(x?.type!=='spoiler') return; const t0=plainInl(x.content?.find(c=>c.type==='spoilerSummary')||{}).trim(), t=t0.replace(/^(?:Черта|Боевой стиль|Стиль боя)\s*:\s*/i,'').trim(); if(t) out.push({t,f:t!==t0,k,lab:x.attrs?.sourceLabel||'',x}); })); return out; }
/* круг 53: «Выброс адреналина» одной кнопкой — тратит использование и даёт временные хиты (не складываются: остаётся большее) */
function adrRes(){ return Object.values(C?.d.resources||{}).find(r=>!r.isDeleted&&ADR_RX.test(String(r.name||''))); }
function adrGo(f){ const r=adrRes(); if(!r) return; if(isDead()||(hpMax()>0&&hp()===0)){ toast('При 0 хитов бонусного действия нет'); return; } const c=+(r.current??rmax(r))||0; if(c<=0&&!f){ askThen('Использования «Выброса адреналина» кончились (вернутся после отдыха). Всё равно дать временные хиты?',()=>adrGo(1),{yes:'Дать'}); return; }
  const v=C.d.vitality=C.d.vitality||{}, was=+v['hp-temp']?.value||0, n=prof(); r.current=Math.max(0,c-1); if(n>was) v['hp-temp']={...(v['hp-temp']||{}),value:n}; save(); softRender(); toast('<b>Выброс адреналина</b>: Рывок, временные хиты '+(n>was?n:'— остаются прежние '+was+' (не складываются)')+' · осталось '+r.current+'/'+rmax(r)); }
function baTag(r){ if(!r) return ''; const m=rmax(r), c=r.current==null||r.current===''?m:+r.current; return ' <span class="tag" title="'+esc(resNm(r.name))+'">'+c+'/'+m+'</span>'; }
function baRes(rx){ return rx?baTag(Object.values(C.d.resources||{}).find(r=>!r.isDeleted&&rx.test(String(r.name||'')))):''; }
/* F62-1: часть после двоеточия — название умения только в этих формах записи; что она может значить — второй столбец. «Черта: …» и «Боевой стиль: …» снимает baTitles (тогда это только черта).
   В остальных случаях («Первозданный порядок: Страж», «Клятва: Стойкий») после двоеточия — выбор или уточнение, а не название */
const BA_FORM=[[/^(?:(?:таинственн(?:ое|ые) |мистическ(?:ое|ие) )?воззвани[ея](?: колдуна)?|метамагия|(?:дар|предмет) договора)$/,'pick'],[/^проведение божественности$|^(?:классовое умение|умение (?:под)?класса)$/,'cls'],[/^(?:наследие|дар|предки) великан(?:ов|а)$|^велика(?:нье|нья) (?:происхождение|родословная|наследие)$|^предк?[ио]?к?-великан[ы]?$|^(?:видовая черта|(?:черта|умение|особенность) вида)$/,'sp'],
 /* F63-1: «Эпический дар: …», «Черта боевого стиля: …», «Общая черта: …» — только черта */ [/^(?:эпический )?дар$|^эпические дары$|^черты$|^(?:общая|начальная|дополнительная|бонусная) черта$|^черта (?:боевого стиля|происхождения|предыстории|вида)$|^боевые стили$|^уроки древних$/,'feat'],[/^гномь[ея] (?:родословная|происхождение)$/,'sp']];
const baKind=o=>['feat','sp','pick'].includes(o)?o:'cls';
let BA_FEATS=null;
function baFeat(t){ if(!BA_FEATS) BA_FEATS=new Set(Object.values(CLS).flatMap(c=>[c,...Object.values(c.subs||{})]).flatMap(o=>Object.values(o.f||{}).flat()).map(f=>baLow(String(f&&f[0]||'')))); return BA_FEATS.has(baLow(t)); }
/* → [[название, каким записям подходит]] */
function baNames(t){ const L=[[t,''],[luNameShow(t),'']], a=t.indexOf(':'); if(a>0){ const h=baLow(t.slice(0,a)), f=BA_FORM.find(x=>x[0].test(h)); if(!(f&&f[1]==='cls'&&baFeat(t.slice(a+1)))) /* F64-4: после двоеточия — известное умение подкласса: описание общего блока ему не подходит */ L.push([t.slice(0,a),'head']); if(f) L.push([t.slice(a+1),f[1]]); } const S=new Set(); return L.map(([n,w])=>[baLow(n),w]).filter(([n,w])=>n&&!S.has(n)&&S.add(n)); }
/* строки таблицы для блока. Черта — полное название («Страж», «Черта: Страж»), после «Черта:» — только черта; короткие имена даров великанов и гномов — только у своего вида */
const BA_SHORT=/^(?:облачный|каменный|грозовой|штормовой|скальный)$/;
function baHit(q){ const R=new Set(); baNames(q.t).forEach(([n,w])=>(BA_IX.get(n)||[]).forEach(i=>{ const o=BA_TAB[i][0], k=baKind(o); if(q.f&&k!=='feat') return; if(w==='head'?k==='feat'&&q.k!=='feats'&&!/^дар /.test(n):w&&w!==k) return; /* F63-1: до двоеточия — полное имя умения класса, вида или выбора; имена черт («Страж», «Защита») вне «Черт» многозначны */ if(k==='feat'&&ftSpec(q.k,q.x)) return; if(k==='sp'&&(!w||w==='head')&&BA_SHORT.test(n)&&!['goliath','gnome'].includes(luSpecies())) return; if(baMine(o,q)) R.add(i); })); return [...R]; }
function baMine(o,q){ if(!/^[a-z]+(:|$)/.test(o)||['feat','sp','pick'].includes(o)) return true; const [k,s]=o.split(':'); if(!lvOf(k)||(s&&subOf(k)!==s)) return false; const w=abOwn(q.t,q.lab); return !w||w===k; }
/* известное приложению умение без строки в таблице не требует ни бонусного действия, ни реакции — угадывать нечего */
let BA_KN=null; function baKnown(q){ if(!BA_KN){ BA_KN=new Set(); Object.values(SPEC).forEach(s=>{ (s.tr||[]).forEach(x=>BA_KN.add(baLow(x[0]))); (s.lin||[]).forEach(x=>BA_KN.add(baLow(String(x[1]).split(' — ')[0]))); }); INV.concat(META).forEach(x=>BA_KN.add(baLow(x[0]))); } return !!(abOwn(q.t,q.lab)||featKnown(q.t)||baNames(q.t).some(([n])=>BA_KN.has(n))); }
/* F62-2: вид действия назван именем: «Бонусное действие: удар щитом», «(реакция) …», «Стоимость — бонусное действие», «Герой тратит реакцию» */
const BA_NOM=/(^|[.!?;\n(\[]\s*)(бонусное действие|реакция)(?!\s*[:.,—–-]\s*(?:нет(?=\s*(?:[.,;:!?)\]]|$))|не\s+(?:нужн|треб)))(?=\s*(?:[:.,;)\]—–]|-\s|$))/i;
const BA_NEED={b:/(?:^|[^а-яё])(?:треб[а-яё]+|нужн[а-яё]+|сто[ия]т[а-яё]*|стоимость|цена|активаци[а-яё]+|применение|время|трат[а-яё]+|расход[а-яё]+)[\s:—–-]+(?:одн[оа][а-яё]*\s+|сво[а-яё]+\s+|ваш[а-яё]*\s+)?бонусно(?:е|го) действи[ея]/i,r:/(?:^|[^а-яё])(?:треб[а-яё]+|нужн[а-яё]+|сто[ия]т[а-яё]*|стоимость|цена|активаци[а-яё]+|применение|время|трат[а-яё]+|расход[а-яё]+)[\s:—–-]+(?:одн[уа][а-яё]*\s+|сво[а-яё]+\s+|ваш[а-яё]*\s+)?реакци[юияй]/i};
/* F63-2: чужое действие — подлежащее в начале фразы; отрицание сразу после «Реакция:» */
const BA_SUBJ=/^\s*(?:(?:мой|моя|моё|мое|наш|наша|наше)\s+(?:маг|воин|жрец|паладин|друид|бард|плут|следопыт|варвар|монах|колдун|чародей|волшебник|компаньон|товарищ|напарник|друг|конь|скакун|лошадь|медведь|сова|ворон|кот|кошка|собака|пёс|змея|паук|ястреб|пантера)(?![а-яё])|(?:(?:мой|моя|моё|мое|наш|наша|наше|ваш|ваша|ваше|этот|эта|это|любой|любая|любое|каждый|каждая|каждое|другой|другая|другое)\s+)?(?:союзник|существо|цель|враг|противник|зверь|фамильяр|спутник|атакующий|нападающий|чудовище|монстр|гоблин|волк|скелет|зомби|дракон|орк|голем|слуга|питомец)(?![а-яё]))/i;
const BA_NO=/^(?:нет(?=\s*(?:[.,;:!?)\]]|$))|отсутству|не\s+(?:нужн|треб|трат|расход|использ))/i;
/* F63-3: перед видом действия — маркер списка, «1», «Тип:»; после — и обычный дефис с пробелом */
const BA_PRE='(?:[(\\[•*·▪–—-]\\s*|(?:тип|вид|время|активация)(?: действия| применения| накладывания)?\\s*[:—–-]\\s*)*(?:1\\s+|одн[ао]\\s+)?', BA_END='\\s*([:.,;)\\]—–]|-(?=\\s)|$)', BA_KIND='(бонусное действие|реакция)';
const BA_H1=new RegExp('^'+BA_PRE+BA_KIND+BA_END,'i'), BA_H2=new RegExp('[(\\[]\\s*(?:1\\s+)?'+BA_KIND+BA_END,'i'), /* F64-3: «Цельтесь: бонусное действие, …» */ BA_H4=new RegExp('^(?!(?:не|без|нет|кроме|цель)(?![а-яё]))[^:.!?;]{2,50}[:—–]\\s*'+BA_KIND+'\\s*(?:[,.;]|$)','i'), BA_H3=new RegExp(',\\s*'+BA_KIND+'\\s*(?:[:—–]|-(?=\\s))\\s*[а-яё]','i');
const BA_ALIEN=/(^|[^а-яё])(?:союзник|существ|цел[ьи]|враг|противник|звер[ья]|фамильяр|спутник|он|она|они|не|нельзя|без)[а-яё]*(?![а-яё])[^,:]*$/i;
function baNomGuess(tx,R){ const cut=d=>d.length>140?d.slice(0,140).replace(/\s+\S*$/,'')+'…':d, T=String(tx||'').replace(/[ \t]+/g,' ').trim(), S=T.match(/[^.!?;\n]+[.!?;]*/g)||[]; S.forEach((s0,i)=>{ const s=s0.trim(), h=s.match(BA_H1)||s.match(BA_H2)||s.match(BA_H3)||(BA_SUBJ.test(s)?null:s.match(BA_H4));
    ['b','r'].forEach(k=>{ if(R[k]) return; const own=h&&/^р/i.test(h[1])===(k==='r'), m=own?h:s.match(BA_NEED[k]); if(!m||!own&&(BA_ALIEN.test(s.slice(0,m.index))||BA_SUBJ.test(s.slice(0,m.index)))||own&&BA_NO.test(s.slice(h.index+h[0].length).replace(/^[\s:.,;)\]—–-]+/,'')||(h.index===0?String(S[i+1]||'').trim():''))) return; let d=s.replace(/[.;]$/,''); if(own&&h.index===0){ const z=s.slice(h[0].length).replace(/^[\s:.,;)\]—–-]+/,'').replace(/[.;]$/,'').trim(); d=z||String(S[i+1]||'').trim().replace(/[.;]$/,'')||d; } R[k]=cut(d.charAt(0).toUpperCase()+d.slice(1)); }); }); return R; }
/* угадывание — только для своих умений и незнакомых из LSS: фраза, где бонусное действие или реакцию тратите вы, а не союзник, цель или зверь */
function baGuess(tx){ const R={}, you=/(^|[^а-яё])(вы|[а-яё]{2,}[ёеи]те(сь)?)(?![а-яё])/gi, last=(s,rx)=>{ let i=-1; for(const m of s.matchAll(rx)) i=m.index; return i; };
  (String(tx||'').replace(/\s+/g,' ').match(/[^.!?;]+[.!?;]*/g)||[]).forEach(s=>[['b',/бонусным действием|(?:как|за|качестве|использ[а-яё]*|потрат[а-яё]*|соверш[а-яё]*)\s+(?:сво[а-яё]+\s+|ваш[а-яё]*\s+)?бонусно(?:е|го) действи[ея]/i],['r',/реакцией|(?:как|за|качестве|использ[а-яё]*|потрат[а-яё]*|соверш[а-яё]*|примен[а-яё]*)\s+(?:сво[а-яё]+\s+|ваш[а-яё]*\s+)?реакци[юи]/i]].forEach(([k,rx])=>{ if(R[k]) return; const m=s.match(rx); if(!m) return; const i=m.index, pre=s.slice(0,i), post=s.slice(i+m[0].length), a=Math.max(...[',',':','—','('].map(c=>pre.lastIndexOf(c)))+1, z=post.search(/[,:—()]/), cl=pre.slice(a)+m[0]+(z<0?post:post.slice(0,z));
    if(/(^|[^а-яё])(?:не|нельзя|без|кроме|когда|если)(?![а-яё])[^,]*$/i.test(pre.slice(a))) return; if(/заставля|вынужда|принужда/i.test(pre.slice(a))&&/^потрат/i.test(m[0])) return; if(!cl.match(you)){ if(BA_SUBJ.test(pre.slice(a))) return; if(/(^|[^а-яё])с?(?:может|могут)(?![а-яё])/i.test(cl)) return; if(last(pre,/(^|[^а-яё])с?(?:может|могут)(?![а-яё])/gi)>last(pre,you)) return; if(/^\s*(?:союзник|существо|цель|враг|противник|зверь|фамильяр|спутник|он|она|оно|они)(?![а-яё])/i.test(post)&&!post.match(you)) return; }
    const d=s.trim().replace(/[.;]$/,''); R[k]=d.length>140?d.slice(0,140).replace(/\s+\S*$/,'')+'…':d; }));
  return R; }
/* больше 8 строк в столбце — первые 7 на виду, остальные под строкой с их названиями (как у эффектов) */
function baFold(L,k,row){ if(L.length<=8) return L.map(row).join(''); const r=L.slice(7); return L.slice(0,7).map(row).join('')+'<details class="fxmore"'+(window.BAMORE?.[k]?' open':'')+' ontoggle="(window.BAMORE=window.BAMORE||{}).'+k+'=this.open"><summary><i>▸</i><b>Ещё '+r.length+'</b><span>'+esc(r.map(x=>x.n).join(', '))+'</span></summary>'+r.map(row).join('')+'</details>'; }
function baRows(){ const T=baTitles().filter(q=>{ const m=q.t.match(/\((\d+)\s*ур\.\)\s*$/); return !m||lvl()>=+m[1]; }), /* ПГ2-3: «… (3 ур.)» до этого уровня ещё не действует */ seen=new Set(), R={b:[],r:[]}, H=[], G=[], nm=q=>luNameShow(q.t).replace(/\s*\(.*$/,'').replace(/\s+(?:\d+|О)$/,'');
  T.forEach(q=>{ const I=baHit(q); if(I.length){ I.forEach(i=>{ if(!seen.has(i)){ seen.add(i); H.push([i,q]); } }); return; } const u=baLow(q.t); if(seen.has(u)||baKnown(q)) return; const gt=plain({content:(q.x.content||[]).filter(c=>c.type!=='spoilerSummary')}), g=baNomGuess(gt,baGuess(gt)); if(g.b||g.r){ seen.add(u); G.push([q,g]); } });
  H.sort((a,b)=>a[0]-b[0]).forEach(([i,q])=>{ const [,,k,d,res,btn]=BA_TAB[i], tx=typeof d==='function'?d():d; if(tx) R[k].push({n:nm(q),d:tx,btn:btn?btn():'',res:res?baRes(res):res===null?'':baTag(resFor(q.t)||resFor(luNameShow(q.t)))}); });
  /* F62-3: приём мастера боя, записанный и своим блоком, — одна строка, с остатком костей */ let mn=[]; try{ if(manOn()) mn=manGot().flatMap(n=>[n,...MAN.find(x=>x[0]===n)[6]]).map(baLow); }catch(e){}
  G.filter(([q])=>{ const b=q.t.replace(/^(?:мастер боя|(?:боев(?:ой|ые)\s+)?(?:при[её]м|ман[её]вр)[^:—–-]*)\s*[:—–-]\s*/i,''); /* F63-5: «Манёвр: …», «Боевой приём: …», «Ответный удар: моё» */ return ![q.t,luNameShow(q.t),b,b.split(':')[0]].some(n=>mn.includes(baLow(n))); }).forEach(([q,g])=>['b','r'].forEach(k=>{ if(g[k]) R[k].push({n:nm(q),d:g[k],res:baTag(resFor(q.t))}); }));
  try{ if(manOn()) manGot().forEach(n=>{ const m=MAN.find(x=>x[0]===n), k={'бонусное действие':'b','реакция':'r'}[m[2]]; if(k) R[k].push({n,d:m[4],res:baRes(/^Кости превосходства/i)}); }); }catch(e){} /* Р43-3 */
  R.r.unshift({n:'Атака по возможности',d:'Рукопашная атака по врагу, покидающему досягаемость'});
  try{ const st=spellState(); const ids=[...new Set([...(st.cantrips||[]),...(st.leveled||[])].map(s=>s.id||s))]; ids.map(id=>typeof id==='string'?spell(id):id).forEach(s=>{ if(!s||!s.t) return; if(/Бонус/i.test(s.t)) R.b.push({n:s.n,d:(s.l?s.l+' круг':'заговор')+' · заклинание',sp:s.id}); else if(/Реакц/i.test(s.t)) R.r.push({n:s.n,d:(s.l?s.l+' круг':'заговор')+' · заклинание',sp:s.id}); }); }catch(e){}
  const row=x=>'<div class="row" style="gap:6px;align-items:flex-start;margin:5px 0"><span style="flex:1"><b>'+esc(x.n)+'</b>'+(x.res||'')+'<br><small class="muted">'+esc(x.d)+'</small></span>'+(x.btn||'')+'</div>';
  return '<div class="lvl-h">Бонусные действия</div>'+(R.b.length?baFold(R.b,'b',row):'<div class="empty">Нет. Бонусным действием можно совершить только то, что даёт умение, заклинание или предмет.</div>')+'<div class="lvl-h">Реакции</div>'+baFold(R.r,'r',row)+'<div class="note">1 бонусное действие в ход и 1 реакция за раунд. Список собирается из умений, черт, вида и подготовленных заклинаний.</div>'; }
(function(){ const _rf=renderFight; renderFight=function(){ const r=_rf.apply(this,arguments); try{ const t=$('tab-fight'); if(t&&!t.querySelector('h2[data-k="Бонусные действия и реакции"]')){ const h=[...t.querySelectorAll('h2[data-k]')].find(x=>x.dataset.k==='Оружие'); const s=h&&h.nextElementSibling; const html=sec('Бонусные действия и реакции',baRows()); if(s) s.insertAdjacentHTML('afterend',html); else t.insertAdjacentHTML('beforeend',html); } }catch(e){ console.warn('baRows',e); } return r; }; })();

/* F11-1/F11-2: у оружия — «Сражение большим оружием», «Божественный удар» (жрец 7+), атака второй рукой (свойство «Лёгкое», мастерство «Быстрое» = Nick) */
(function(){ const _w=wCalc; wCalc=function(w){ const R=_w.apply(this,arguments); try{ const c=wCat(w), props=c?String(c[3]):'', ranged=!!c&&/боеприпас/i.test(props);
  if(c&&!ranged&&/двуручн|универсальн/i.test(props)&&hasStyle('Сражение большим оружием')) R.extra.push('Сражение большим оружием: 1 и 2 на костях урона считаются как 3 (двумя руками)');
  const cl=typeof lvOf==='function'?lvOf('cleric'):0; if(cl>=7&&typeof luHasFeat==='function'&&['Божественный удар','Благословенные удары: Божественный удар','Благословенные удары: Божественный удар'].some(n=>luHasFeat(n))) R.extra.push('Божественный удар: +'+(cl>=14?'2к8':'1к8')+' некротического или излучением, раз в ход');
  if(c&&/лёгк/i.test(props)){ const other=(C.d.weaponsList||[]).some(x=>x!==w&&(x.id==null||x.id!==w.id)&&/лёгк/i.test(String(wCat(x)?.[3]||''))); if(other){ const st=hasStyle('Сражение двумя оружиями'); R.extra.push('Вторая рука: бонусным действием атака другим лёгким оружием — урон '+(st?'с модификатором (стиль «Сражение двумя оружиями»)':'без модификатора характеристики')+(c[6]==='Быстрое'?'; с мастерством «Быстрое» (если оно у вас есть) эта атака — частью действия «Атака», а не бонусным действием (раз в ход)':'')); } }
 }catch(e){} return R; }; })();
/* F12-5: кнопки «✎ Изменить» во вкладке «Персонаж» — под содержимым блока (DOM переносится после отрисовки) */
(function(){ const _rc=renderChar; renderChar=function(){ const r=_rc.apply(this,arguments); try{ document.querySelectorAll('.sec > .pen.top').forEach(b=>{ b.parentElement.appendChild(b); }); }catch(e){} return r; }; })();

/* ---------- F13-4: магпредметы в «Настройке» (названия cat/items.json + старые/другие названия) ----------
   Предмет с настройкой действует, если отмечен; без настройки (по каталогу) — если просто есть в списке. */
function mixNeedsAtt(n){ try{ const x=typeof CATX!=='undefined'&&CATX.byName?CATX.byName[n]:null; if(x) return /настройк/i.test(String(x.a||'')); }catch(e){} return true; }
function mixHas(rx,k,s){ return (C?.d?.attunementsList||[]).filter(a=>a.value&&rx.test(a.value)&&attAct(a)&&!(k&&itOff(a.value,k,s))); }
const MIX_AB=[[/камень айун \(проворство\)|ioun stone \(agility\)/i,'dex'],[/камень айун \(стойкость\)|ioun stone \(fortitude\)/i,'con'],[/камень айун \(сила\)|ioun stone \(strength\)/i,'str'],[/камень айун \(рассудок\)|ioun stone \(intellect\)/i,'int'],[/камень айун \(проницательность\)|ioun stone \(insight\)/i,'wis'],[/камень айун \(лидерство\)|ioun stone \(leadership\)/i,'cha'],[/пояс дварфов|belt of dwarvenkind/i,'con']];
function mixAb(a){ return MIX_AB.filter(([rx,ab])=>ab===a&&mixHas(rx,'stat').length).length*2; }
function mixPB(){ return C&&mixHas(/камень айун \(искусность\)|ioun stone \(mastery\)/i,'pb').length?1:0; }
function mixSave(a){ return C&&mixHas(/посох силы|staff of power/i,'save',a).length?2:0; }
function mixSkill(k){ return k==='sleight of hand'&&C&&mixHas(/перчатки воровства|gloves of thievery/i,'skill').length?5:0; }
function mixAc(){ if(!C) return 0; return (mixHas(/камень айун \(защита\)|ioun stone \(protection\)/i,'ac').length?1:0)+(mixHas(/посох силы|staff of power/i,'ac').length?2:0); }
function mixSpell(kind){ if(!C) return 0; let v=0; if(mixHas(/мантия архимага|robe of the archmagi/i,kind).length) v+=2; if(kind==='atk'){ if(mixHas(/посох силы|staff of power/i,kind).length) v+=2; if(mixHas(/посох магов|staff of the magi/i,kind).length) v+=2; } return v; }
(function(){ const _s=score; score=function(a){ const s=_s.apply(this,arguments); const add=C?mixAb(a):0; return add&&s<20?Math.min(20,s+add):s; }; })();
(function(){ const _a=ac; ac=function(){ let v=_a.apply(this,arguments)+mixAc(); if(C&&mixHas(/мантия архимага|robe of the archmagi/i).length&&!(typeof wornArmor==='function'&&wornArmor())){ const base=15+mod('dex')+(C.d.vitality?.shield?.value&&hasProf('shield')?2:0)+protItems('ac')+bsum('ac')+mixAc()+(fxOn('Ускорение')?2:0)+(fxOn('Щит веры')?2:0); v=Math.max(v,base); } return v; }; })();
(function(){ const _f=focusB; focusB=function(kind){ const r=_f.apply(this,arguments); if(kind==='why'){ const w=[r,...mixHas(/мантия архимага|посох силы|посох магов|robe of the archmagi|staff of (power|the magi)/i,'atk').map(a=>a.value)].filter(Boolean); return w.join(', '); } return r+mixSpell(kind); }; })();
/* Наручи стрельбы из лука: +2 к урону луками; F13-5: Улучшенный/Превосходный критический Чемпиона — диапазон крита у оружия */
(function(){ const _w=wCalc; wCalc=function(w){ const R=_w.apply(this,arguments); try{ const c=wCat(w), nm=((c?c[0]:'')+' '+(w.name?.value||'')).toLowerCase();
  if(/\bлук|длинный лук|короткий лук/.test(nm)&&!/арбалет/.test(nm)&&mixHas(/наручи стрельбы из лука|bracers of archery/i,'wdmg').length){ R.dmg+='+2'; R.extra.push('Наручи стрельбы из лука: +2 к урону'); }
  const fl=typeof lvOf==='function'?lvOf('fighter'):0, champ=fl>=3&&(cls()==='fighter'?(typeof luSubKey==='function'&&luSubKey()==='champion'):((C.ui.mc||[]).find(m=>m.k==='fighter')?.sub==='champion'));
  if(champ){ R.crit=fl>=15?18:19; R.extra.push((fl>=15?'Превосходный':'Улучшенный')+' критический: крит на '+R.crit+'–20'); }
 }catch(e){} return R; }; })();

/* круг 6: «Поиск высшего скакуна» (Find Greater Steed) — XGE 2014, в PHB 2024 нет. Формы — статблоки из бестиария */
const GSTEED=['Griffon','Pegasus','Peryton','Dire Wolf','Rhinoceros','Saber-Toothed Tiger'];
let GST={t:'celestial'};
function gsteedOpen(){ const T={celestial:'Небожитель',fey:'Фея',fiend:'Исчадие'}; const L=GSTEED.map(e=>CR.find(c=>c.en===e)).filter(Boolean);
  openSheet('<h3>Высший скакун <button class="done alt" onclick="closeSheet()">Закрыть</button></h3><div class="note" style="margin-top:0"><b>Нет в Книге игрока 2024</b> — заклинание 4 круга паладина из «Руководства Занатара обо всём» (2014). Используйте с согласия Мастера.</div><div class="lvl-h">Тип скакуна</div><div class="seg3">'+Object.entries(T).map(([k,v])=>'<button class="'+(GST.t===k?'on':'')+'" onclick="GST.t=\''+k+'\';gsteedOpen()">'+v+'</button>').join('')+'</div>'+
   '<div class="lvl-h">Форма</div>'+L.map(c=>'<div class="card textcard" style="margin:6px 0"><b>'+esc(c.n)+'</b> <span class="muted">('+esc(c.en)+')</span><br>КЗ <b>'+esc(String(c.ac))+'</b> · Хиты <b>'+esc(String(c.hp))+'</b> · '+esc(gsteedSpd(c.spd))+'<br><button class="btn" style="margin-top:6px" onclick="gsteedShow(\''+jsq(c.id)+'\')">Статблок</button> <button class="btn pri" style="margin-top:6px" onclick="gsteedPet(\''+jsq(c.id)+'\')">В спутники</button></div>').join('')+
   '<div class="note">Скакун использует статблок формы, но его тип — '+T[GST.t].toLowerCase()+'; Интеллект не ниже 6, понимает один ваш язык. Телепатическая связь до 1 мили. Заклинание, которое вы накладываете только на себя, может подействовать и на скакуна в пределах 5 футов. При 0 хитов исчезает.</div>'); }
function gsteedNote(){ const T={celestial:'небожитель',fey:'фея',fiend:'исчадие'}; return '<div class="note">Высший скакун: тип — '+T[GST.t]+', Интеллект не ниже 6, телепатия до 1 мили, ваши заклинания «на себя» действуют и на него (в 5 футов).</div>'; }
function gsteedShow(id){ const c=crById(id); if(!c) return; openSheet('<h3>'+esc(c.n)+' — высший скакун <button class="done alt" onclick="gsteedOpen()">Назад</button></h3>'+gsteedNote()+statBlock(c)); }
function gsteedPet(id){ const c=crById(id); if(!c||!C) return; const T={celestial:'небожитель',fey:'фея',fiend:'исчадие'}; (C.ui.pets=C.ui.pets||[]).push({id:'p'+Date.now(),cid:id,name:'Высший скакун: '+c.n+' ('+T[GST.t]+')',hp:c.hp}); save(); render(); closeSheet(); toast(esc(c.n)+' — добавлен в спутники как высший скакун'); }
/* F8-2 (круг 6): кэш веса сбрасывается при любом сохранении, шапка (ПЕРЕГРУЖЕН/скорость) перерисовывается при любой перерисовке вещей — «−» в «Снаряжении», удаление, покупка и т. д. */
(function(){ const _s=save; save=function(){ CO_T=0; return _s.apply(this,arguments); }; const _ri=renderItems; renderItems=function(){ const r=_ri.apply(this,arguments); try{ CO_T=0; if(!RI_IN_RENDER) renderHeader(); }catch(e){} return r; }; const _r=render; render=function(){ RI_IN_RENDER=true; const g0=C?JSON.stringify(C.ui.gear||null)+'|'+JSON.stringify(C.ui.armor||null):''; try{ return _r.apply(this,arguments); } finally{ RI_IN_RENDER=false; /* dom.hSpeed: снаряжение переносится в C.ui.gear во время отрисовки — шапку пересчитать после */ try{ if(C&&g0!==JSON.stringify(C.ui.gear||null)+'|'+JSON.stringify(C.ui.armor||null)){ CO_T=0; renderHeader(); } }catch(e){} } }; })();
var RI_IN_RENDER=false;
/* F14-4: инициатива — преимущество у Невидимого, помеха у Недееспособного и состояний, включающих его (PHB 2024) */
const INIT_DIS=['Недееспособный','Парализованный','Окаменевший','Ошеломлённый','Бессознательный'];
function initTag(){ if(!C||typeof cndOn!=='function') return null; const adv=(cndOn('Невидимый')?['Невидимый']:[]).concat(typeof luHasFeat==='function'&&luHasFeat('Выдающийся атлет')?['Выдающийся атлет (Чемпион)']:[]), dis=INIT_DIS.filter(cndOn); if(!adv.length&&!dis.length) return null; return {adv,dis,t:adv.length&&dis.length?'обычно':adv.length?'преим.':'помеха'}; }
(function(){ const _h=renderHeader; renderHeader=function(){ const r=_h.apply(this,arguments); try{ const e=$('hInit'), g=initTag(); if(e&&g){ e.innerHTML=esc(sg(init()))+'<small style="display:block;font-size:0.58824rem;line-height:1;color:'+(g.t==='помеха'?'var(--dmgt)':g.t==='преим.'?'var(--heal)':'inherit')+'">'+g.t+'</small>'; e.title=(g.adv.length?'Преимущество: '+g.adv.join(', '):'')+(g.adv.length&&g.dis.length?' · ':'')+(g.dis.length?'Помеха: '+g.dis.join(', '):''); } else if(e) e.title=''; }catch(x){} return r; }; })();

/* F16-6: скорость формы — объект {walk, fly, …} → «скорость 60 футов, полёт 90 футов» */
function gsteedSpd(v){ if(v==null) return ''; if(typeof v!=='object') return 'скорость '+(/фт|фут/.test(String(v))?v:ftN(v)); const R={walk:'скорость',fly:'полёт',swim:'плавание',climb:'лазание',burrow:'копание'}; return Object.entries(v).filter(([k,x])=>x&&R[k]).map(([k,x])=>R[k]+' '+ftN(x)).join(', '); }

/* ---------- F19-3 (круг 10): фокусы с ограничением по классу при мультиклассе ---------- */
const FOC_AB={wizard:'int',cleric:'wis',druid:'wis',ranger:'wis',paladin:'cha',bard:'cha',sorcerer:'cha',warlock:'cha'};
const FOC_GEN={warlock:'колдуна',cleric:'жреца',paladin:'паладина',wizard:'волшебника',druid:'друида',ranger:'следопыта',bard:'барда',sorcerer:'чародея'};
/* бонус фокуса к заклинаниям класса k: [N, название предмета] (без учёта основного класса) */
function focusFor(k,kind,all){ let best=0, why=''; if(!C) return [0,'']; (C.d.attunementsList||[]).forEach(a=>{ if(!attAct(a)||itOff(a.value,kind)) return; const f=FOCI.find(x=>x[0].test(a.value)); if(!f||(f[1]?!f[1].includes(k):!all)) return; if(kind==='dc'&&!f[2]) return; const n=+(String(a.value).match(/\+\s*(\d)/)||[0,1])[1]; if(n>best){ best=n; why=a.value; } }); return [best,why]; }
/* F51-3: строка на каждый класс-заклинатель, чьи числа отличаются от плиток */
function mcFocusHtml(){ if(!C) return ''; const P=spPrim(), H=spNums(P,P?spKAb(P):spellAb()); const L=spKs().filter(k=>k!==P).map(k=>{ const n=spNums(k,spKAb(k)); if(n.ab===H.ab&&n.dc===H.dc&&n.at===H.at) return '';
    const it=String(n.fw).replace(/\s*\+\s*\d.*$/,'').toLowerCase().split(' ')[0];
    return 'Сл/атака заклинаний '+SP_GEN[k]+': Сл <b>'+n.dc+'</b>, атака <b>'+sg(n.at)+'</b> ('+AB_RU[n.ab]+' '+sg(mod(n.ab))+(it?', +'+(n.fa||n.fd)+' '+esc(it):'')+')'; }).filter(Boolean);
  return L.length?'<div class="note mcfoc" style="margin-top:8px">'+(P?'Плитки — заклинания '+SP_GEN[P]+'.<br>':'')+L.join('<br>')+'</div>':''; }
/* F51-2: плашка облика — при любой перерисовке «Боя» */
(function(){ const _r=renderFight; renderFight=function(){ const r=_r.apply(this,arguments); try{ if(C.ui.wild?.form) wildBanner(); }catch(e){ console.warn('wildb',e); } return r; }; })();
[['renderMagic','#tab-magic'],['renderFight','#tab-fight']].forEach(([f,t])=>{ const _r=window[f]; window[f]=function(){ const r=_r.apply(this,arguments); try{ const h=mcFocusHtml(); const sh=document.querySelector(t+' .spellhead'); if(h&&sh) sh.insertAdjacentHTML('afterend',h); }catch(e){ console.warn('mcfoc',e); } return r; }; });
/* выбор +1/+2/+3 при добавлении фокуса «… +1, +2, +3» из справочника */
let FOCW=null;
function focPlusOf(n){ return /\+1,\s*\+2/.test(String(n))&&FOCI.some(f=>f[1]&&f[0].test(n)); }
function focPick(n){ FOCW={n,N:1}; focRender(); }
function focRender(){ const P=FOCW; const base=P.n.replace(/\s*\+1,\s*\+2.*$/,'');
  openSheet('<h3 data-ic="chest">'+esc(base)+' <button class="done alt shd-ok" onclick="closeSheet()">Позже</button></h3><div class="muted">Предмет уже в «Предметах и сокровищах». Какой бонус у вашего предмета?</div><div class="lvl-h">Бонус</div><div class="seg3">'+[1,2,3].map(x=>'<button class="'+(P.N===x?'on':'')+'" onclick="FOCW.N='+x+';focRender()">+'+x+'</button>').join('')+'</div><button class="btn pri" style="width:100%;margin-top:12px" onclick="focApply()">Сохранить как «'+esc(base)+' +'+P.N+'»</button>'); }
function focApply(){ const P=FOCW; if(!P||!C) return closeSheet(); const nm=P.n.replace(/\s*\+1,\s*\+2.*$/,'')+' +'+P.N;
  const L=C.ui.loot||[], e=L.find(y=>y.n===P.n); if(e){ const ex=L.find(y=>y.n===nm); if(ex&&ex!==e){ ex.qty=(+ex.qty||1)+(+e.qty||1); C.ui.loot=L.filter(y=>y!==e); } else e.n=nm; }
  (C.d.attunementsList||[]).forEach(a=>{ if(a.value===P.n) a.value=nm; });
  FOCW=null; save(); render(); closeSheet(); toast('Сохранено: '+esc(nm)); }
(function(){ if(typeof addCatItem!=='function') return; const _a=addCatItem; addCatItem=function(n){ const r=_a.apply(this,arguments); try{ if(focPlusOf(n)) setTimeout(()=>focPick(n),50); }catch(e){} return r; }; })();

/* ---------- круг 11, п.3–4: «Скорость» и «Настройки персонажа» — любое значение можно задать вручную (C.ui.ovr), ничего не блокируется ---------- */
(function(){ const _ac=ac; ac=function(){ return ovr('ac',_ac.apply(this,arguments)); }; })();
(function(){ const _s=slots; slots=function(){ const r=_s.apply(this,arguments); if(C&&C.ui&&C.ui.ovr) for(let i=1;i<=9;i++){ const k='slot.'+i; if(OVR_OFF!==k&&ovrHas(k)){ const n=Math.max(0,Math.round(+C.ui.ovr[k])); if(n) r[i]=n; else delete r[i]; } } return r; }; })();
(function(){ const _c=carryInfo; carryInfo=function(){ const r=_c.apply(this,arguments); if(ovrHas('carry')&&OVR_OFF!=='carry'){ r.cap=+C.ui.ovr.carry; r.drag=r.cap*2; } return r; }; })();
function ovrAuto(k,fn){ const was=OVR_OFF; OVR_OFF=k; const o=C.ui.ovr, vt=C.d.vitality; let acv; const acSw=k==='ac'&&o&&('_acPrev' in o)&&vt&&vt.ac; if(acSw){ acv=vt.ac.value; vt.ac.value=o._acPrev; } const hpSw=k==='hpMax'&&o&&('_hpPrev' in o)&&vt&&vt['hp-max']; let hpv; if(hpSw){ hpv=vt['hp-max'].value; vt['hp-max'].value=o._hpPrev; } try{ CO_T=0; return fn(); }catch(e){ return ''; } finally{ OVR_OFF=was; CO_T=0; if(acSw) vt.ac.value=acv; if(hpSw) vt['hp-max'].value=hpv; } }
function ovrSet(k,v){ const o=C.ui.ovr=C.ui.ovr||{}; if(v===''||v==null||isNaN(+v)){ delete o[k]; } else o[k]=+v;
  if(k==='ac'){ const vt=C.d.vitality=C.d.vitality||{}; if(o.ac!=null){ if(!('_acPrev' in o)) o._acPrev=vt.ac?.value??null; vt.ac={...(vt.ac||{}),value:o.ac}; } else if('_acPrev' in o){ vt.ac={...(vt.ac||{}),value:o._acPrev}; if(o._acPrev==null) delete vt.ac.value; delete o._acPrev; } }
  if(k==='hpMax'){ const vt=C.d.vitality=C.d.vitality||{}; /* F21-4: ручной максимум хитов пишется и в LSS vitality.hp-max; при сбросе — прежнее значение (с учётом изменений за это время) */
    if(o.hpMax!=null){ if(!('_hpPrev' in o)) o._hpPrev=vt['hp-max']?.value??null; vt['hp-max']={...(vt['hp-max']||{}),value:o.hpMax}; o._hpW=o.hpMax; }
    else if('_hpPrev' in o){ const cur=+vt['hp-max']?.value, w=+o._hpW; let pv=o._hpPrev; if(pv!=null&&!isNaN(cur)&&!isNaN(w)&&cur!==w) pv=+pv+(cur-w); vt['hp-max']={...(vt['hp-max']||{}),value:pv}; if(pv==null) delete vt['hp-max'].value; delete o._hpPrev; delete o._hpW; } }
  if(!Object.keys(o).filter(x=>x[0]!=='_').length&&!('_acPrev' in o)&&!('_hpPrev' in o)) delete C.ui.ovr; }
function ovrMark(){ return '<span class="ovm" title="задано вручную">'+(typeof ic==='function'?ic('pen','11px'):'*')+'</span>'; }
/* окно «Скорость»: всё, что её меняет, с переключателем «учитывать» */
/* ПБ-19: прибавки класса и черт записаны в бонус вида (luSpeedAdd) — в окне показываем базу вида и прибавки отдельно */
function spdSetLab(b){ const v=+(b.value??NaN), base=b.source?.kind==='origin'&&typeof spdSpecies==='function'?spdSpecies():null; if(base==null||isNaN(v)||v===base) return ' — базовая '+ftN(b.value??'?');
  const n=[]; if(lvOf('barbarian')>=5) n.push('Быстрое передвижение'); if(lvOf('ranger')>=6) n.push('Скитание'); if(lvOf('monk')>=2) n.push('Движение без доспехов'); try{ if(luHasFeat('Быстрый')) n.push('Быстрый'); if(luHasFeat('Дар скорости')) n.push('Дар скорости'); }catch(e){}
  return ' — базовая '+ftN(base)+'; '+(n.length?n.join(', '):'прибавки класса и черт')+' '+sg(v-base)+' → '+ftN(v); }
function spdFactors(){ const L=[]; const tog=(k,lab,act,eff)=>L.push({k,lab,act,eff}); const A=C.ui.armor, id=A?(A.id||'none'):'', a=id?ARMOR[id]:null;
  B0spd().forEach(b=>tog(bSpdKey(b),(b.source?.label||b.source?.refId||'бонус')+(b.mode==='set'?spdSetLab(b):' '+sg(+(b.value??0))+' '+ftWord(b.value??0)),true,b.target.replace('speed.','')==='walk'?'ходьба':b.target.replace('speed.','')));
  tog('feat','Умения класса, которые не действуют в доспехе/со щитом (варвар, следопыт, монах)',(lvOf('barbarian')>=5||lvOf('ranger')>=6||lvOf('monk')>0)&&!!id&&id!=='none'||(lvOf('monk')>0&&shieldOn()),'');
  { const z=strideIt(); if(z) tog('stride',z.value+': не меньше 30 футов, без вычетов за вес и тяжёлый доспех',true,''); }
  tog('armor','Тяжёлый доспех без нужной Силы: −10 футов',!stride()&&!!(a&&a[4]==='heavy'&&a[5]&&score('str')<a[5]),'');
  tog('carry','Перегруз по весу: не выше 5 футов',(()=>{ const was=C.ui.spdOff?.carry; try{ return !stride()&&carryInfo().tot>carryInfo().cap; }catch(e){ return false; } })(),'');
  tog('cond','Состояния со скоростью 0 (схвачен, опутан, без сознания…)',typeof cndSpd0==='function'&&CND_SPD0.some(cndOn),'');
  tog('exh','Истощение: −5 футов за уровень',(C.ui.exh||0)>0,'');
  tog('haste','«Ускорение»: скорость ×2',typeof fxOn==='function'&&fxOn('Ускорение'),'');
  return L; }
function B0spd(){ return (C.d.bonuses||[]).filter(b=>!b.disabled&&String(b.target).startsWith('speed.')&&!(typeof featGone==='function'&&featGone(b))).map(b=>({...b,value:bNum(b)})); }
function openSpeed(){ if(!C) return; const off=C.ui.spdOff||{}; const auto=ovrAuto('speed',speed), cur=speed(), F=spdFactors();
  openSheet('<h3>Скорость <button class="done" onclick="closeSheet()">Готово</button></h3><div class="bignum" style="margin:6px 0">'+ftN(cur)+(ovrHas('speed')?' '+ovrMark():'')+'</div>'+(ovrHas('speed')?'<div class="note">Задано вручную. Без ручного значения было бы '+ftN(auto)+'.</div>':'')+
   '<div class="lvl-h">Что меняет скорость — снимите галочку, чтобы не учитывать</div><div class="pick">'+F.map(f=>{ const on=!off[f.k]; return '<button class="'+(on?'on':'')+'" onclick="spdTog(\''+jsq(f.k)+'\')"><b>'+ic(on?'check':'x','14px')+' '+esc(f.lab)+'</b><small>'+(on?'включено':'выключено')+(f.act===false?' · сейчас не влияет':f.act===true&&!f.k.startsWith('b:')?' · сейчас влияет':'')+(f.eff?' · '+esc(f.eff):'')+'</small></button>'; }).join('')+'</div>'+
   '<div class="lvl-h">Своё значение (ходьба), в футах</div><div class="row"><input id="spdOv" class="num" type="number" inputmode="numeric" style="margin:0;flex:1" placeholder="авто: '+auto+'" value="'+(ovrHas('speed')?C.ui.ovr.speed:'')+'"><button class="btn pri" onclick="ovrSet(\'speed\',$(\'spdOv\').value);save();render();openSpeed()">Сохранить</button><button class="btn" onclick="ovrSet(\'speed\',\'\');C.ui.spdOff&&delete C.ui.spdOff;save();render();openSpeed()">'+ic('reset','14px')+' Сбросить</button></div>'+
   '<div class="note">Ничего не запрещается: отключённые пункты просто не участвуют в расчёте. «Сбросить» убирает своё значение и возвращает все галочки.</div>'); }
function spdTog(k){ const o=C.ui.spdOff=C.ui.spdOff||{}; if(o[k]) delete o[k]; else o[k]=1; if(!Object.keys(o).length) delete C.ui.spdOff; CO_T=0; save(); render(); const y=$('sheet').scrollTop; openSpeed(); $('sheet').scrollTop=y; }
/* окно «Настройки персонажа» */
function ovrDefs(){ const D=[], g=(grp,k,lab,fn,o)=>D.push(Object.assign({grp,k,lab,fn},o||{}));
  /* круг 15: вручную — только то, что меняют предметы и особые правила; остальное (бонус владения, Сл и атака заклинаний, ячейки, пассивные чувства, спасброски, навыки, кости хитов, тёмное зрение, грузоподъёмность) считается автоматически */
  g('Основное','ac','Класс защиты (КЗ)',()=>ac()); g('Основное','init','Инициатива',()=>init(),{sg:1}); g('Основное','speed','Скорость (ходьба), в футах',()=>speed()); g('Основное','hpMax','Макс. хиты',()=>hpMax());
  return D; }
function ovrVal(d){ if(d.sp){ const v=C.ui.spellOv?.[d.sp]; return v==null?'':v; } return ovrHas(d.k)?C.ui.ovr[d.k]:''; }
function ovrAutoV(d){ if(d.sp){ const ov=C.ui.spellOv||{}, was=ov[d.sp]; delete ov[d.sp]; try{ return d.fn(); } finally{ if(was!=null) ov[d.sp]=was; } } return ovrAuto(d.k,d.fn); }
function openOvr(){ if(!C) return; const D=ovrDefs(), vt=C.d.vitality||{}; let grp='', h='';
  D.forEach((d,i)=>{ if(d.grp!==grp){ grp=d.grp; h+='<div class="lvl-h">'+esc(grp)+'</div>'; } const v=ovrVal(d), a=ovrAutoV(d); if(d.k.startsWith('slot.')&&!a&&v==='') { h+='<div class="ovr-r hidden" data-slot="1">'; } else h+='<div class="ovr-r">';
    h+='<span class="ovr-l">'+esc(d.lab)+(v!==''?' '+ovrMark():'')+'<small>авто: '+(d.sg?sg(a):a)+'</small></span><input class="num" id="ov'+i+'" type="number" inputmode="numeric" placeholder="'+(d.sg?sg(a):a)+'" value="'+v+'"><button class="pm" title="Сбросить" aria-label="Сбросить" onclick="$(\'ov'+i+'\').value=\'\'">'+ic('reset','16px')+'</button></div>'; });
  openSheet('<h3>Настройки персонажа</h3><div class="note">Здесь можно задать вручную КЗ, инициативу, скорость и максимум хитов — например, из-за предмета или особого правила. Пустое поле — считается автоматически. Ручные значения помечены '+ovrMark()+'. Всё остальное считается само: основные характеристики меняются кнопкой «Изменить характеристики, спасброски и навыки» на вкладке «Навыки».</div>'+h+
   '<div class="grid2" style="margin-top:10px"><button class="btn" onclick="openSpeed()">Что влияет на скорость</button><button class="btn" onclick="askThen(\'Сбросить все ручные значения?\',()=>{ ovrResetAll(); },{yes:\'Сбросить\',danger:1})">'+ic('reset','14px')+' Сбросить всё</button></div><button class="btn pri" style="width:100%;margin-top:10px" onclick="ovrSave()">Сохранить</button>'); window._ovrD=D; }
function ovrSave(){ const D=window._ovrD||ovrDefs(); D.forEach((d,i)=>{ const e=$('ov'+i); if(!e) return; const v=e.value.trim(); if(d.sp){ const o=C.ui.spellOv=C.ui.spellOv||{}; if(v===''||isNaN(+v)) delete o[d.sp]; else o[d.sp]=+v; if(!Object.keys(o).length) delete C.ui.spellOv; } else ovrSet(d.k,v); });
  CO_T=0; save(); render(); closeSheet(); toast('Настройки сохранены'); }
function ovrResetAll(){ ovrSet('ac',''); ovrSet('hpMax',''); delete C.ui.ovr; delete C.ui.spdOff; delete C.ui.spellOv; CO_T=0; save(); render(); openOvr(); }
/* пометки ручных значений и вход в окна */
(function(){ const _h=renderHeader; renderHeader=function(){ const r=_h.apply(this,arguments); try{ [['hAc','ac'],['hInit','init'],['hSpeed','speed'],['hHp','hpMax']].forEach(([id,k])=>{ const e=$(id); if(e) e.classList.toggle('ovmk',ovrHas(k)); });
    const sp=$('hSpeed')?.parentElement; if(sp&&!sp.dataset.ov){ sp.dataset.ov='1'; sp.style.cursor='pointer'; sp.title='Скорость: что на неё влияет'; sp.addEventListener('click',()=>openSpeed()); } }catch(e){} return r; }; })();
(function(){ const _rc=renderChar; renderChar=function(){ const r=_rc.apply(this,arguments); try{ const t=$('tab-char'); if(t&&!t.querySelector('.ovrbtn')){ const g=t.querySelector('.grid2'); const html='<button class="btn ovrbtn" style="width:100%;margin-top:8px" onclick="openOvr()">'+ic('gear','16px')+' Настройки персонажа: КЗ, инициатива, скорость, максимум хитов</button>'; if(g) g.insertAdjacentHTML('afterend',html); else t.insertAdjacentHTML('afterbegin',html); } }catch(e){} return r; }; })();
(function(){ const _oa=openAvatar; openAvatar=function(){ const r=_oa.apply(this,arguments); try{ const b=$('sheetBody'); if(b&&!b.querySelector('.ovrbtn')) b.insertAdjacentHTML('beforeend','<button class="btn ovrbtn" style="width:100%;margin-top:12px" onclick="openOvr()">'+ic('gear','16px')+' Настройки персонажа</button>'); }catch(e){} return r; }; })();
(function(){ const _rs=renderSkills; renderSkills=function(){ const r=_rs.apply(this,arguments); try{ if(C.ui.ovr) document.querySelectorAll('#tab-skills .skill').forEach(el=>{ const nm=el.querySelector('span')?.textContent.trim(); const k=Object.keys(SKILLS).find(x=>nm&&nm.startsWith(SKILLS[x][0])); if(k&&ovrHas('skill.'+k)) el.querySelector('b')?.classList.add('ovmk'); }); }catch(e){} return r; }; })();
/* круг 12, п.A: сокращения КЗ, Сл, ПО в тексте — нажимаемые, с расшифровкой */
const ABBR_TXT={'КЗ':'Класс защиты (КЗ) — насколько трудно по вам попасть. Атака попадает, если её итог не меньше КЗ цели.','Сл':'Сложность (Сл) — число, которое нужно набрать на проверке или спасброске (к20 + модификаторы), чтобы преуспеть.','ПО':'Показатель опасности (ПО) — сила существа. Группа из четырёх персонажей такого уровня обычно справляется с ним.'};
const ABBR_RX=/(^|[^А-Яа-яёЁA-Za-z])(КЗ|Сл|ПО)(?![А-Яа-яёЁA-Za-z])/;
function abbrSweep(root){ if(!root||root.nodeType!==1) return; const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>ABBR_RX.test(n.nodeValue)&&!n.parentElement?.closest('textarea,input,select,option,title,script,style,svg,button,a,[onclick],[contenteditable],.abbr,.noic,nav,header')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
  const L=[]; while(tw.nextNode()) L.push(tw.currentNode);
  L.forEach(t=>{ const parts=t.nodeValue.split(new RegExp(ABBR_RX.source,'g')); if(parts.length<2) return; const f=document.createDocumentFragment();
    for(let i=0;i<parts.length;i++){ const p=parts[i]; if(i%3===2){ const s=document.createElement('span'); s.className='abbr'; s.textContent=p; s.setAttribute('role','button'); s.title=ABBR_TXT[p]; f.appendChild(s); } else if(p) f.appendChild(document.createTextNode(p)); }
    t.parentNode.replaceChild(f,t); }); }
document.addEventListener('click',e=>{ const a=e.target.closest&&e.target.closest('.abbr'); if(!a) return; e.stopPropagation(); e.preventDefault(); toast('<b>'+a.textContent+'</b>'+ABBR_TXT[a.textContent]); },true);
(function(){ let q=new Set(), tm=0; const run=()=>{ tm=0; const s=q; q=new Set(); s.forEach(n=>{ if(n.isConnected) abbrSweep(n); }); };
  new MutationObserver(ms=>{ for(const m of ms) m.addedNodes.forEach(n=>{ const el=n.nodeType===1?n:n.parentElement; if(el&&!el.closest('.abbr')) q.add(el); }); if(q.size&&!tm) tm=setTimeout(run,30); }).observe(document.body,{childList:true,subtree:true});
  abbrSweep(document.body); })();

/* ---------- круг 15: старые ручные значения убранных пунктов очищаются при открытии персонажа (экспорт в LSS не затрагивается: C.ui — только приложение) ---------- */
function ovrClean(c){ if(!c||!c.ui) return false; let ch=false; const o=c.ui.ovr; if(o){ Object.keys(o).forEach(k=>{ if(k[0]!=='_'&&!OVR_KEEP.has(k)){ delete o[k]; ch=true; } }); if(!Object.keys(o).length){ delete c.ui.ovr; ch=true; } }
  if(c.ui.spellOv){ delete c.ui.spellOv; ch=true; } return ch; }
(function(){ const seen=new WeakSet(); const _r=render; render=function(){ try{ if(C&&C.ui&&!seen.has(C.ui)){ seen.add(C.ui); if(ovrClean(C)) save(); } }catch(e){} return _r.apply(this,arguments); }; })();

/* ---------- круг 15: «Инициатива» в шапке → из чего она складывается ---------- */
/* ПГ8-5: что возвращается, когда вы бросаете инициативу (SRD 5.2.1): [класс, уровень, счётчик, название, до скольких, когда, пояснение, раз в долгий отдых] */
const INI_USE=[['bard',18,'bardic-inspiration','Превосходное вдохновение',()=>2,c=>c<2,'до двух использований'],['druid',20,'wild-shape','Архидруид',()=>1,c=>c<1,'одно использование, если не осталось ни одного'],['monk',15,'focus','Совершенный фокус',()=>4,c=>c<=3,'до 4 очков, если осталось 3 или меньше и вы не применяете «Сверхъестественный метаболизм»']];
const iniRow=x=>{ if(lvOf(x[0])<x[1]) return null; const r=resBy(x[2]); if(!r) return null; const c=resCur(r), m=rmax(r), to=Math.min(m,x[4]()); return {x,r,c,m,to,can:x[5](c)&&to>c}; };
const iniUse=()=>{ const L=INI_USE.map(iniRow).filter(Boolean); return L.length?'<div class="lvl-h">При броске инициативы</div>'+L.map(o=>'<div class="ovr-r"><span class="ovr-l">'+esc(o.x[3])+'<small>'+esc(resNm(o.r.name))+' '+o.c+'/'+o.m+' — '+o.x[6]+'</small></span><button class="btn pri" style="min-height:40px"'+(o.can?'':' disabled')+' onclick="iniGo(\''+o.x[2]+'\')">Вернуть до '+o.to+'</button><span></span></div>').join(''):''; };
function iniGo(k){ const o=INI_USE.filter(x=>x[2]===k).map(iniRow).find(Boolean); if(!o||!o.can) return; o.r.current=o.to; save(); render(); openInit(); toast('<b>'+esc(resNm(o.r.name))+'</b>: '+o.to+'/'+o.m); }
function openInit(){ if(!C) return; const sm=v=>(v<0?'−'+(-v):'+'+v), rows=[], add=(l,v,note)=>rows.push('<div class="ovr-r"><span class="ovr-l">'+esc(l)+(note?'<small>'+esc(note)+'</small>':'')+'</span><b>'+sm(v)+'</b><span></span></div>');
  add('Модификатор Ловкости',mod('dex'),'Ловкость '+score('dex'));
  B().filter(b=>b.target==='initiative'&&b.mode==='add'&&bCondOk(b)).forEach(b=>{ const v=+(b.value??evalX(bExpr(b))); const KR={background:'от предыстории',species:'от вида',race:'от вида',class:'от класса',subclass:'от подкласса',feat:'черта'}; const sl=b.source?.label||b.source?.refId||'бонус', bl=b.label&&b.label!==sl?b.label:''; const src=bl?(/^(background|species|race)$/.test(b.source?.kind||'')?'Черта «'+bl+'» ('+KR[b.source.kind]+' «'+sl+'»)':bl+' ('+sl+')'):sl; add(typeof luNameShow==='function'&&!(b.source?.kind==='background'&&!bl)?luNameShow(src):src,v,/PROF/.test(String(b.value??bExpr(b)))?'бонус владения':''); });
  if(luckStone('init')) add('Камень удачи',1,'проверки характеристик');
  if(exhP()) add('Истощение',-exhP(),'уровень '+(C.ui.exh||0)+': −2 за уровень');
  const auto=ovrAuto('init',init), g=initTag();
  const adv=g?'<div class="lvl-h">Преимущество и помеха</div>'+(g.adv.length?'<div class="note">Преимущество: '+esc(g.adv.join(', '))+'</div>':'')+(g.dis.length?'<div class="note">Помеха: '+esc(g.dis.join(', '))+'</div>':'')+(g.adv.length&&g.dis.length?'<div class="note">Есть и то и другое — бросок обычный.</div>':''):'';
  openSheet('<h3>Инициатива <button class="done" onclick="closeSheet()">Готово</button></h3><div class="bignum" style="margin:6px 0">'+sm(init())+(ovrHas('init')?' '+ovrMark():'')+'</div><div class="note">Инициатива — проверка Ловкости: к20 + модификатор Ловкости + бонусы.</div><div class="lvl-h">Из чего складывается</div>'+rows.join('')+'<div class="ovr-r"><span class="ovr-l"><b>Итого</b></span><b>'+sm(auto)+'</b><span></span></div>'+adv+
   (ovrHas('init')?'<div class="note">Задано вручную: '+sm(init())+'. Без ручного значения было бы '+sm(auto)+'.</div>':'')+
   iniUse()+'<div class="lvl-h">Своё значение (например, от предмета)</div><div class="row"><input id="iniOv" class="num" type="number" inputmode="numeric" style="margin:0;flex:1" placeholder="авто: '+auto+'" value="'+(ovrHas('init')?C.ui.ovr.init:'')+'"><button class="btn pri" onclick="ovrSet(\'init\',$(\'iniOv\').value);save();render();openInit()">Сохранить</button><button class="btn" onclick="ovrSet(\'init\',\'\');save();render();openInit()">'+ic('reset','14px')+' Сбросить</button></div>'); }
(function(){ const _h=renderHeader; renderHeader=function(){ const r=_h.apply(this,arguments); try{ const st=$('hInit')?.parentElement; if(st&&!st.dataset.ini){ st.dataset.ini='1'; st.style.cursor='pointer'; st.setAttribute('role','button'); st.title='Инициатива: из чего складывается'; st.addEventListener('click',()=>openInit()); } }catch(e){} return r; }; })();

/* ---------- круг 15: «Чувства» — тёмное, слепое, истинное зрение считаются автоматически (вид, умения, предметы, эффекты); значение LSS vitality.darkvision — как база ---------- */
function senses(){ const R=[], dvSrc=[]; if(!C) return R; const inf=C.d.info||{}, rid=inf.race?.id||Object.keys(SPEC).find(k=>SPEC[k].n===inf.race?.value)||'';
  let dv=0; const sp=SPEC[rid]; if(sp&&sp.dv){ dv=sp.dv; if(rid==='elf'&&/drow|дроу/i.test((inf.subrace?.value||'')+' '+(inf.subrace?.id||''))) dv=120; dvSrc.push([sp.n+(dv!==sp.dv?' (дроу)':''),'вид: '+ftN(dv)]); }
  const lss=+C.d.vitality?.darkvision?.value||0; if(lss>dv){ dvSrc.push(['Лист (LSS)','указано '+ftN(lss)]); dv=lss; }
  const plus=lab=>{ if(dv>0){ dv+=60; dvSrc.push([lab,'+60 футов к тёмному зрению']); } else { dv=60; dvSrc.push([lab,'тёмное зрение 60 футов']); } };
  const has=n=>typeof luHasFeat==='function'&&luHasFeat(n);
  if(has('Теневой взор')) plus('Теневой взор (Сумрачный охотник)');
  if(has('Тёмные искусства')) plus('Тёмные искусства (Воин тени)');
  if(typeof mixHas==='function'&&mixHas(/очки ночного (зрения|видения)|ночные очки|goggles of night/i).length) plus('Ночные очки');
  if(typeof fxOn==='function'&&(fxOn('Тёмное зрение')||fxOn('Ночное зрение'))&&dv<150){ dv=150; dvSrc.push(['Заклинание «Тёмное зрение»','150 футов, пока действует']); }
  R.push({k:'dv',n:'Тёмное зрение',v:dv,src:dvSrc});
  if(has('Дьявольское зрение')) R.push({k:'devil',n:'Зрение в магической тьме',v:120,src:[['Дьявольское зрение (воззвание колдуна)','обычная и магическая тьма, 120 футов']]});
  const bs=[]; let b=0; if(has('Сражение вслепую')){ b=Math.max(b,10); bs.push(['Сражение вслепую (боевой стиль)','10 футов']); } if(has('Дикие чувства')){ b=Math.max(b,30); bs.push(['Дикие чувства (следопыт 18)','30 футов']); } if(b) R.push({k:'bs',n:'Слепое зрение',v:b,src:bs});
  const ts=[]; let t=0; if(has('Дар истинного зрения')){ t=Math.max(t,60); ts.push(['Дар истинного зрения','60 футов']); } if(has('Ведьмачий взор')){ t=Math.max(t,30); ts.push(['Ведьмачий взор (воззвание колдуна)','30 футов']); } if(t) R.push({k:'ts',n:'Истинное зрение',v:t,src:ts});
  return R; }
function sensesLine(){ return senses().map(x=>x.n+' '+(x.v?ftN(x.v):'нет')).join(' · '); }
function sensesHtml(){ return '<div class="grid2 sensg">'+senses().map(x=>'<button class="chk" onclick="openSenses()">'+esc(x.n)+' '+(x.v?'<b>'+ftN(x.v)+'</b>':'<span class="muted" style="font-weight:400">нет</span>')+'</button>').join('')+'</div>'; }
function openSenses(){ const S=senses(); openSheet('<h3>Чувства <button class="done" onclick="closeSheet()">Готово</button></h3><div class="note">Считается автоматически: вид, умения класса и подкласса, черты, предметы и действующие заклинания.</div>'+S.map(x=>'<div class="lvl-h">'+esc(x.n)+': '+(x.v?ftN(x.v):'нет')+'</div>'+(x.src.length?x.src.map(([a,b])=>'<div class="ovr-r"><span class="ovr-l">'+esc(a)+'<small>'+esc(b)+'</small></span><span></span><span></span></div>').join(''):'<div class="muted">Источников нет. Тёмное зрение дают, например, вид (эльф, дварф, гном, орк, тифлинг, аасимар, драконорождённый), умения подкласса, очки ночного зрения, заклинание «Тёмное зрение».</div>')).join('')); }
(function(){ const _rc=renderChar; renderChar=function(){ const r=_rc.apply(this,arguments); try{ const t=$('tab-char'); if(t&&!t.querySelector('.sensrow')){ const b=t.querySelector('.ovrbtn'); const html='<button class="card sensrow" style="display:block;width:100%;text-align:left;margin-top:8px;padding:10px 12px;border:1px solid var(--line);border-radius:var(--r,8px);color:inherit;font:inherit;box-sizing:border-box" onclick="openSenses()"><small class="muted">Чувства</small><div>'+esc(sensesLine())+'</div></button>'; if(b) b.insertAdjacentHTML('beforebegin',html); else t.insertAdjacentHTML('beforeend',html); } }catch(e){} return r; }; })();
/* круг 16, F24-2: «Выдающийся атлет» (Чемпион, PHB 2024) — преимущество на инициативу и проверки Силы (Атлетика) */
(function(){ const _d=skDis; skDis=function(k){ const r=_d.apply(this,arguments); try{ if(SKILLS[k]?.[1]==='str'&&((typeof luHasFeat==='function'&&luHasFeat('Выдающийся атлет'))||fxOn('Ярость')&&!rageHeavy())) return r?r.replace('>помеха<','>обычно (преим. и помеха)<'):' <small style="color:var(--heal)" title="'+(fxOn('Ярость')?'Ярость':'Выдающийся атлет (Чемпион)')+'">преим.</small>'; }catch(e){} return r; }; })();

/* круг 17: подсказка броска — две строки: «Бросок: к20 + 9» и «Откуда +9: …», чтобы «=» не читалось как результат броска */
function tipSg(v){ return (v<0?'−':'+')+Math.abs(v); }
function tipRoll(v){ return 'Бросок: к20 '+(v<0?'− ':'+ ')+Math.abs(v); }
function tipWhy(total,parts){ const sum=parts.reduce((s,p)=>s+p[1],0); if(total!==sum) parts.push(['бонусы предметов и эффектов',total-sum]); return 'Откуда '+tipSg(total)+': '+parts.map(p=>p[0]+' '+tipSg(p[1])+(p[2]?' ('+p[2]+')':'')).join(', '); }
function profParts(p,parts){ const pb=prof(); if(p===2) parts.push(['экспертиза',2*pb,'бонус владения '+tipSg(pb)+' × 2']); else if(p===1) parts.push(['бонус владения',pb]); }
skTip=function(k){ const a=SKILLS[k][1], p=skillP(k), v=skillV(k), parts=[[AB_RU[a],mod(a)]]; profParts(p,parts); if(!p&&jack()) parts.push(['половина бонуса владения',jack(),'Мастер на все руки']); if(exhP()) parts.push(['истощение',-exhP()]);
  toast('<b>'+SKILLS[k][0]+' '+tipSg(v)+'</b>'+tipRoll(v)+'<br>'+(ovrHas('skill.'+k)?'Задано вручную.':tipWhy(v,parts))+(skDis(k)?'<br>С помехой.':'')+(relOn(k)?'<br>Надёжный талант: выпало от 1 до 9 — считайте 10, итог не меньше '+(10+v)+'.':'')); };
svTip=function(a){ const p=saveP(a), v=saveV(a), parts=[[AB_RU[a],mod(a)]]; if(p) parts.push(['бонус владения',prof()]); if(exhP()) parts.push(['истощение',-exhP()]);
  toast('<b>Спасбросок: '+AB_RU[a]+' '+tipSg(v)+'</b>'+tipRoll(v)+'<br>'+(ovrHas('save.'+a)?'Задано вручную.':tipWhy(v,parts))+(fxOn('Благословение')?'<br>Благословение: +1к4 (бросается отдельно)':'')+(typeof fxSave==='function'&&/преим/.test(fxSave(a))?'<br>С преимуществом ('+(a==='str'?'Ярость':'Ускорение')+').':'')+(typeof cndSaveTag==='function'&&/авто-провал/.test(cndSaveTag(a))?'<br>Автоматический провал.':'')); };
/* круг 17: окно характеристики (шестерёнка у каждой карточки в «Навыки → По характеристикам»), как в LSS:
   сводка; базовое значение и источники бонусов; спасбросок Нет/Владение; навыки Нет/Владение/Экспертиза; пассивные — только чтение */
const ABW_PASS={wis:['perception','insight'],int:['investigation']};
function abwSeg(cur,opts,fn){ return '<span class="abwseg">'+opts.map((o,i)=>'<button class="'+(cur===i?(i?'on':'on no'):'')+'" onclick="'+(fn.includes('(')?fn.replace(/\)$/,','+i+')'):fn+'('+i+')')+'">'+o+'</button>').join('')+'</span>'; }
function abwSvRow(a,all){ const own=!!C.d.saves?.[a]?.isProf, p=saveP(a), pd='<span class="pd p'+(p?1:0)+'"></span>', lock=p&&!own; return '<div class="card res abwrow"><div class="t"><b>'+pd+' '+tipSg(saveV(a))+' '+(all?AB_RU[a]:'Спасбросок')+'</b><small>'+(all?(lock?'ставится автоматически':'модификатор '+tipSg(mod(a))+(p?', бонус владения '+tipSg(prof()):'')):esc(AB_RU[a])+' '+tipSg(mod(a))+(p?', бонус владения '+tipSg(prof()):''))+'</small></div>'+(lock?'<span class="abwseg abwlock"><button class="on" disabled>Владение ('+esc(abwProfSrc('prof.save.'+a))+')</button>'+abwUndoSv(a,all)+'</span>'+(all?'':'<div class="note" style="flex-basis:100%;margin:0">Владение даёт '+esc(abwProfSrc('prof.save.'+a,1))+' — оно ставится автоматически, снять его здесь нельзя.</div>'):abwSeg(own?1:0,['Нет','Владение'],all?"stSv('"+a+"')":'abwSave'))+'</div>'; } /* круг 19, F27-5 */
/* круг 20: владение/экспертиза не от персонажа — включено и заблокировано, с источником */
function abwSkRow(k,all){ const v=C.d.skills?.[k]?.isProf, own=+(v===true?1:v||0), p=skillP(k), fn=(all?'stSk':'abwSk')+"('"+jsq(k)+"'"; return '<div class="card res abwrow sk"><div class="t"><b><span class="pd p'+p+'"></span> '+tipSg(skillV(k))+' '+SKILLS[k][0]+'</b>'+(p>own?'<small>ставится автоматически</small>':all?'<small>'+AB_RU[SKILLS[k][1]]+'</small>':'')+'</div>'+(p>own?'<span class="abwseg abwlock"><button class="on" disabled>'+(p===2?'Экспертиза':'Владение')+' ('+esc(abwProfSrc('prof.skill.'+k))+')</button>'+(p===1?'<button onclick="'+fn+',2)">Экспертиза</button>':'')+abwUndo(k,all)+'</span>':abwSeg(own,['Нет','Владение','Экспертиза'],fn+')'))+'</div>'; }
const abwLeg=()=>'<div class="abwleg">'+[[0,'нет владения'],[1,'владение: + бонус владения ('+tipSg(prof())+')'],[2,'экспертиза: бонус владения × 2 ('+tipSg(2*prof())+')']].map(x=>'<div><span class="pd p'+x[0]+'"></span><span>'+x[1]+'</span></div>').join('')+'</div>'; /* круг 20: легенда столбиком, кружки фиксированного размера */
function abilWin(a){ if(!C) return; window._abw=a; const sk=Object.keys(SKILLS).filter(k=>SKILLS[k][1]===a), base=+(C.d.stats?.[a]?.score||10), why=typeof scoreWhy==='function'?scoreWhy(a):[];
  let h='<h3><span>'+AB_RU[a]+'</span><button class="done" onclick="closeSheet()">Готово</button></h3>'+
    '<div class="card abwtop"><div><div>Значение <b>'+score(a)+'</b></div><div>Модификатор <b>'+tipSg(mod(a))+'</b></div><div>Спасбросок <b>'+tipSg(saveV(a))+'</b></div></div><div class="abwbig">'+tipSg(mod(a))+'</div></div>'+
    '<div class="lvl-h">Значение</div><div class="card res abwrow"><div class="t"><b>Базовое значение</b><small>без бонусов</small></div><button class="pm" onclick="abwBase(-1)">−</button><span class="count">'+base+'</span><button class="pm" onclick="abwBase(1)">+</button><small class="abwfull">Модификатор: (значение − 10) ÷ 2, с округлением вниз</small></div>'+
    (why.length?why.map(w=>'<div class="abwl"><span>'+esc(w[0])+'</span><b>'+esc(w[1])+'</b></div>').join('')+'<div class="abwl"><span><b>Итого</b></span><b>'+score(a)+'</b></div>':'<div class="note">Бонусов к значению нет.</div>')+
    '<div class="lvl-h">Спасбросок</div>'+abwSvRow(a);
  if(sk.length) h+='<div class="lvl-h">Навыки</div>'+sk.map(k=>abwSkRow(k)).join('')+abwLeg();
  (ABW_PASS[a]||[]).forEach(k=>{ h+='<div class="abwl"><span>Пассивное '+(k==='perception'?'Восприятие':k==='insight'?'Проницательность':'Анализ')+'<small>10 + '+SKILLS[k][0]+' '+tipSg(skillV(k))+'</small></span><b>'+passV(k)+'</b></div>'; });
  const y=$('sheet')?.classList.contains('show')?$('sheet').scrollTop:0; openSheet(h); if(y) $('sheet').scrollTop=y;
  } /* круг 21, F28-7: ключ навыка передаётся параметром (у «sleight of hand» и др. пробелы в ключе) */
function abwBase(dl){ const a=window._abw, s=C.d.stats[a]=C.d.stats[a]||{name:a,score:10}; s.score=Math.max(1,Math.min(30,(+s.score||10)+dl)); save(); render(); applyCollapse(); abilWin(a); }
function abwSave(i){ const a=window._abw, s=C.d.saves[a]=C.d.saves[a]||{name:a}; abwSet(s,'isProf',!!i,'sv.'+a); save(); render(); applyCollapse(); abilWin(a); }
/* круг 19, F27-6: возврат к исходному значению восстанавливает исходную запись (нет ключа — ключ удаляется), экспорт байт-в-байт */
const ABW_ORIG=new WeakMap();
function abwSet(obj,key,v,id){ let m=ABW_ORIG.get(C.d); if(!m){ m={}; ABW_ORIG.set(C.d,m); } if(!(id in m)) m[id]={has:key in obj,v:obj[key]}; const o=m[id]; const same=o.has?(o.v===v||(o.v===true&&v===1)||((o.v===false||o.v==null||o.v===0||o.v==='')&&!v)):(!v); /* круг 21: 1 и 2 — разные значения (экспертиза) */ if(same){ if(o.has) obj[key]=o.v; else delete obj[key]; } else obj[key]=v; }
/* круг 19, F27-5: откуда владение (класс, черта и т. п.) */
function abwProfSrc(t,full){ const b=B().find(x=>x.target===t&&x.mode==='upgrade'); const s0=b?.source||{}, lb=s0.label||b?.label||''; const src=Object.assign({},s0,{kind:s0.kind==='classFeature'?'class':s0.kind==='subclassFeature'?'subclass':s0.kind||(typeof CLASS_RU!=='undefined'&&Object.values(CLASS_RU).includes(lb)?'class':'')}); const KR={class:'класс',subclass:'подкласс',feat:'черта',background:'предыстория',species:'вид',race:'вид'}; if(!full){ const G={class:'класса',subclass:'подкласса',feat:'черты',background:'предыстории',species:'вида',race:'вида'}; return G[src.kind]?'от '+G[src.kind]+(src.kind!=='class'&&lb?' «'+lb+'»':''):(lb?'от «'+lb+'»':'автоматически'); } const l=src.label||b?.label||''; return (KR[src.kind]?KR[src.kind]+' ':'')+(l?'«'+l+'»':'').trim()||'класс'; }
(function(){ const st=document.createElement('style'); st.textContent='.ab14h{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:min(0.76471rem,3.4vw)}.ab14h>*:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis}.sv3>.svn{font-size:min(0.64706rem,3vw)}main h2[data-k]>*:not(.chev){min-width:0;overflow-wrap:anywhere}.ab14g2{flex:none;width:28px;height:28px;display:grid;place-items:center;border-radius:8px;color:var(--muted)}.abwtop{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px}.abwtop>div:first-child{display:grid;gap:2px;font-size:0.76471rem;color:var(--muted)}.abwtop b{color:var(--hi);margin-left:4px}.abwbig{font:700 2rem Georgia,"Times New Roman",serif;color:var(--hi);flex:none}.abwrow{flex-wrap:wrap;row-gap:6px}.card.res.abwrow>.t{flex:1000 1 9.2rem}.card.res.abwrow:has(>.pm)>.t{flex:1 1 0}.card.res.abwrow>.abwseg:not(.abwlock){flex:1 0 6.4rem}.card.res.abwrow.sk>.abwseg:not(.abwlock){flex-basis:9.9rem}.abwrow>.abwseg:not(.abwlock) button{flex:1 1 auto;padding:6px 4px;font-size:0.64706rem;min-width:2rem;text-align:center}.abwrow .abwlock{flex:1 1 100%}.abwrow .abwfull{flex:1 1 100%;color:var(--muted);font-size:0.70588rem}.abwlock button{flex:1;white-space:normal;text-align:center}.abwleg{display:grid;gap:8px;margin:10px 12px 4px 16px;font-size:0.70588rem;color:var(--muted)}.abwleg>div{display:flex;align-items:center;gap:8px}.abwleg .pd{flex:none;width:12px;height:12px;min-width:12px;box-sizing:border-box;margin:3px}.abwrow .t b .pd{flex:none;width:12px;height:12px;min-width:12px;box-sizing:border-box}.abwseg button.on.no{background:none;color:var(--text);box-shadow:inset 0 0 0 1px var(--muted);border-radius:7px 0 0 7px}.abwseg button:disabled{opacity:1;cursor:default}.abwl{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:0.76471rem;padding:7px 12px;border-top:1px solid color-mix(in srgb,var(--line) 50%,transparent)}.abwl small{display:block;color:var(--muted);font-size:0.64706rem}.abwl b{flex:none;color:var(--hi)}.abwrow .t b{display:flex;align-items:center;gap:6px}.abwseg{display:inline-flex;flex:none;border:1px solid var(--line);border-radius:8px;overflow:hidden;margin-left:auto}.abwseg button{padding:6px 9px;min-height:40px;font-size:0.70588rem;color:var(--muted);white-space:nowrap}.abwseg button+button{border-left:1px solid var(--line)}.abwseg button.on{background:var(--accent);color:var(--bg,#111);font-weight:700}'; document.head.appendChild(st); })();
/* круг 17, F26-2/F26-4/F26-5: концентрация и Ярость; повторное нажатие в списке снимает эффект */
const CONC_FX=['Благословение','Ускорение','Щит веры','Увеличение','Героизм','Расплывчатость','Защита от зла и от добра','Невидимость','Полёт','Паучьи лапы','Сопротивляемость','Наставление','Уменьшение']; /* круг 23, F30-3: Увеличение/Уменьшение — одно заклинание. круг 20: + свои заклинания с концентрацией (Порча, Сглаз, Проклятие, Замедление — концентрация у заклинателя-врага) */
const concIs=n=>CONC_FX.includes(n)||CONC_FX.includes(String(n).replace(/ \(.*\)$/,''));
(function(){ const _a=addFx; addFx=function(n,t,k){ C.ui.fx=C.ui.fx||[]; const F=C.ui.fx, has=x=>F.some(f=>f[0]===x), rm=x=>{ const i=F.findIndex(f=>f[0]===x); if(i>=0) F.splice(i,1); };
  if(has(n)){ rm(n); if(concIs(n)){ const c=F.find(f=>f[0]==='Концентрация'); if(c&&String(c[1]).includes('«'+n+'»')) rm('Концентрация'); } save(); fxRender(); openFx(); toast('Снято: «'+esc(n)+'»'); return; }
  const msg=[];
  if(n==='Ярость'&&has('Концентрация')){ const cn=fxBreakConc(); msg.push('Ярость прерывает вашу концентрацию'+(cn?' — «'+cn+'» снято':'')+'; заклинания союзников остаются'); } /* круг 23, F30-1 */
  if((concIs(n)&&window._fxWho!=='ally')||n==='Концентрация'){ if(has('Ярость')) msg.push('Внимание: в Ярости нельзя творить заклинания и концентрироваться'); }
  if(concIs(n)&&window._fxWho!=='ally'){ const old=F.find(f=>f[0]==='Концентрация'); const om=old&&String(old[1]).match(/«([^»]+)»/); if(old){ rm('Концентрация'); if(om&&om[1]!==n){ rm(om[1]); msg.push('Новая концентрация: «'+n+'» вместо «'+om[1]+'»'); } else if(!om) msg.push('Концентрация теперь на «'+n+'»'); } else msg.push('Включена концентрация на «'+n+'»');
    F.push(['Концентрация','Заклинание «'+n+'» · при уроне — спасбросок Телосложения, Сл 10 или половина урона (не меньше), иначе эффект пропадает','buff']); }
  const r=_a.call(this,n,t,k); if(msg.length) toast(msg.map(esc).join('<br>')); return r; };
  })();
/* мелочь F26: Ослеплённый/Оглохший — в подсказке навыка */
(function(){ const _t=skTip; skTip=function(k){ const r=_t.apply(this,arguments); const n=[]; if(fxOn('Ослеплённый')) n.push('Ослеплённый: проверки, требующие зрения, автоматически проваливаются.'); if(fxOn('Оглохший')) n.push('Оглохший: проверки, требующие слуха, автоматически проваливаются.'); if(n.length) toast($('toast').innerHTML+'<br>'+n.join('<br>'),6000); return r; }; })();
/* ---------- круг 20: механика эффектов (Порча, Сглаз, Проклятие, Замедление, Увеличение/Уменьшение, Героизм, Скороход, Дубовая кожа, Полёт, Паучьи лапы, Наставление, Сопротивляемость, Священное оружие и зелья) ---------- */
const FX_CHOOSE=['Сглаз','Проклятие','Сопротивляемость','Наставление','Зелье сопротивления'];
const FX_DMG=['Кислота','Дробящий','Холод','Огонь','Силовое поле','Электричество','Некротическая энергия','Колющий','Яд','Психическая энергия','Излучение','Рубящий','Звук'];
const FX_ABN={'Сила':'str','Ловкость':'dex','Телосложение':'con','Интеллект':'int','Мудрость':'wis','Харизма':'cha'};
function fxList(){ return (C&&C.ui.fx||[]).map(f=>f[0]); }
function fxAbOf(pref){ return fxList().map(n=>{ const m=String(n).match(new RegExp('^'+pref+' \\((.+)\\)$')); return m&&FX_ABN[m[1]]; }).filter(Boolean); }
/* adv/dis/кость к броску: kind = 'save' | 'check' | 'atk', a = характеристика */
function fxRollMods(kind,a){ const r={adv:[],dis:[],dice:''}; if(!C) return r; const tg=(t,c)=>' <small style="color:var('+c+')" title="'+esc(t[1])+'">'+t[0]+'</small>';
  if(kind==='save'){ if(fxOn('Порча')) r.dice+=tg(['−1к4','Порча'],'--dmg'); }
  if((kind==='save'||kind==='check')&&a==='str'){ if(fxOn('Увеличение')) r.adv.push('Увеличение'); if(fxOn('Уменьшение')) r.dis.push('Уменьшение'); }
  if(kind==='check'&&fxAbOf('Сглаз').includes(a)) r.dis.push('Сглаз');
  if((kind==='save'||kind==='check')&&fxAbOf('Проклятие').includes(a)) r.dis.push('Проклятие');
  return r; }
const FX_NUM={'Замедление':[['ac',-2],['save.dex',-2]],'Священное оружие':[['attack.weapon',()=>Math.max(1,mod('cha'))]]};
function fxNumNames(){ return C?Object.keys(FX_NUM).filter(fxOn).join(', '):''; }
(function(){ const _b=bsum; bsum=function(t){ let v=_b.apply(this,arguments); try{ if(C) for(const n in FX_NUM) if(fxOn(n)) FX_NUM[n].forEach(x=>{ if(x[0]===t) v+=typeof x[1]==='function'?x[1]():x[1]; }); }catch(e){} return v; }; })();
(function(){ const _a=ac; ac=function(){ let v=_a.apply(this,arguments); if(C&&fxOn('Дубовая кожа')) v=Math.max(v,17); return v; }; })();
function fxSpdAdd(){ return C&&fxOn('Скороход')?10:0; }
function fxSpdMul(){ return C&&fxOn('Замедление')?0.5:1; }
/* полёт и лазание от эффектов: [вид, футы, источник] */
function fxSpeeds(){ if(!C) return []; const w=speed(), L=[]; { const f=[['Полёт',60],['Крылья полёта',60],['Крылатые сапоги',30]].find(x=>fxOn(x[0])); if(f) L.push(['полёт',w===0?0:f[1],f[0]]); } if(fxOn('Зелье полёта')) L.push(['полёт',w,'Зелье полёта, парение']); if(fxOn('Паучьи лапы')) L.push(['лазание',w,'Паучьи лапы']); const rov=lvOf('ranger')>=6&&!(()=>{ try{ const a=ARMOR[wornArmor()]; return a&&a[4]==='heavy'; }catch(e){ return false; } })(); if(rov&&!L.some(x=>x[0]==='лазание')){ L.push(['лазание',w,'Скитание (следопыт 6)']); } if(rov) L.push(['плавание',w,'Скитание (следопыт 6)']); /* ПБ-19 */ return L; }
(function(){ const _f=spdFactors; spdFactors=function(){ const L=_f.apply(this,arguments); const on=[fxOn('Скороход')&&'«Скороход» +10 футов',fxOn('Замедление')&&'«Замедление»: скорость вдвое меньше'].filter(Boolean); L.push({k:'fxspd',lab:on.length?on.join(', '):'Эффекты «Скороход» (+10) и «Замедление» (вдвое меньше)',act:on.length>0,eff:''}); return L; };
  const _o=openSpeed; openSpeed=function(){ const r=_o.apply(this,arguments); try{ const S=fxSpeeds(); if(S.length){ const bn=$('sheetBody').querySelector('.bignum'); bn&&bn.insertAdjacentHTML('afterend','<div class="note">'+S.map(x=>'Скорость '+x[0]+'а: <b>'+ftN(x[1])+'</b> ('+esc(x[2])+')').join('<br>').replace(/лазаниеа/g,'лазания').replace(/плаваниеа/g,'плавания')+'</div>'); } }catch(e){} return r; }; })();
(function(){ const _c=cndAtk; cndAtk=function(){ const r=_c.apply(this,arguments); try{ if(fxList().includes('Проклятие (атаки)')) r.dis.push('Проклятие (по наложившему)'); }catch(e){} return r; }; })();
(function(){ const _f=fxAtk; fxAtk=function(){ let r=_f.apply(this,arguments); try{ const T=(t,c,w)=>' <small style="color:var('+c+')" title="'+w+'">'+t+'</small>'; if(fxOn('Порча')) r+=T('−1к4','--dmg','Порча: −1к4 к броску атаки'); if(fxOn('Милость божества')) r+=T('+1к4 изл.','--accent','Милость божества: +1к4 урона излучением при попадании оружием'); if(fxOn('Увеличение')) r+=T('+1к4 урона','--accent','Увеличение: +1к4 к урону оружием'); if(fxOn('Уменьшение')) r+=T('−1к4 урона','--dmg','Уменьшение: −1к4 к урону оружием (не меньше 1)'); }catch(e){} return r; }; })();
/* проверки навыков: помеха/преимущество от эффектов (passV считает −5/+5 по той же метке) */
(function(){ const _d=skDis; skDis=function(k){ const r=_d.apply(this,arguments); try{ const m=fxRollMods('check',SKILLS[k]?.[1],k); if(!m.adv.length&&!m.dis.length) return r; const adv=m.adv.slice(), dis=m.dis.slice(); const t=(r.match(/title="([^"]*)"/)||[])[1]||'';
    if(/обычно/.test(r)) return r; if(/преим/.test(r)) adv.push(t); else if(/помеха/.test(r)) dis.push(t);
    if(adv.length&&dis.length) return ' <small style="color:var(--muted)" title="Преимущество: '+esc(adv.join(', '))+'; помеха: '+esc(dis.join(', '))+'">обычно (преим. и помеха)</small>';
    return adv.length?' <small style="color:var(--heal)" title="'+esc(adv.join(', '))+'">преим.</small>':' <small style="color:var(--dmgt)" title="'+esc(dis.join(', '))+'">помеха</small>'; }catch(e){} return r; }; })();
(function(){ const _i=initTag; initTag=function(){ let r=_i.apply(this,arguments); try{ const m=fxRollMods('check','dex'); if(m.adv.length||m.dis.length){ const adv=(r?r.adv:[]).concat(m.adv), dis=(r?r.dis:[]).concat(m.dis); r={adv,dis,t:adv.length&&dis.length?'обычно':adv.length?'преим.':'помеха'}; } }catch(e){} return r; }; })();
/* ПБ-7: «Наставление (навык)» — отметка +1к4 у навыка */
(function(){ const _d=skDis; skDis=function(k){ let r=_d.apply(this,arguments); try{ if(fxList().includes('Наставление ('+SKILLS[k]?.[0]+')')) r=(r||'')+' <small style="color:var(--heal)" title="Наставление: +1к4 к проверке">+1к4</small>'; }catch(e){} return r; }; })();
(function(){ const _t=skTip; skTip=function(k){ const r=_t.apply(this,arguments); try{ const n=[]; if(fxList().includes('Наставление ('+SKILLS[k]?.[0]+')')) n.push('Наставление: +1к4 к этой проверке (бросается отдельно).'); const m=fxRollMods('check',SKILLS[k]?.[1],k); m.dis.forEach(x=>n.push(x+': помеха на эту проверку.')); m.adv.forEach(x=>n.push(x+': преимущество на эту проверку.')); if(n.length) toast($('toast').innerHTML+'<br>'+n.join('<br>'),6000); }catch(e){} return r; }; })();
/* выбор характеристики для «Сглаза» и варианта «Проклятия»; побочные эффекты некоторых эффектов */
(function(){ const _a=addFx; addFx=function(n,t,k){ if(!C) return; C.ui.fx=C.ui.fx||[]; const F=C.ui.fx, has=x=>F.some(f=>f[0]===x), rm=x=>{ const i=F.findIndex(f=>f[0]===x); if(i>=0) F.splice(i,1); };
  if(FX_CHOOSE.includes(n)){ const on=F.filter(f=>String(f[0]).startsWith(n+' (')); if(on.length){ on.forEach(f=>rm(f[0])); if(concIs(n)){ const c=F.find(f=>f[0]==='Концентрация'); if(c&&String(c[1]).includes('«'+n+' (')) rm('Концентрация'); } save(); fxRender(); openFx(); toast('Снято: «'+esc(n)+'»'); return; }
    if(n!=='Сглаз'&&n!=='Проклятие'){ const b=(lab,txt)=>'<button onclick="addFx(\''+jsq(n+' ('+lab+')')+'\',\''+jsq(txt)+'\',\'buff\')"><b>'+esc(lab)+'</b><small>'+esc(txt)+'</small></button>';
      const L=n==='Наставление'?Object.keys(SKILLS).map(k=>b(SKILLS[k][0],'+1к4 к проверкам навыка «'+SKILLS[k][0]+'»')).join(''):(n==='Защита от энергии'?['Кислота','Холод','Огонь','Электричество','Звук']:FX_DMG).map(t=>b(t,n==='Сопротивляемость'?'Урон этого вида уменьшается на 1к4 (раз за ход)':'Сопротивление урону этого вида'+(n==='Защита от энергии'?' · концентрация, 1 час':', 1 час'))).join('');
      openSheet('<h3>'+esc(n)+' <button class="done" onclick="closeSheet()">Готово</button></h3><div class="pick"><h4>'+(n==='Наставление'?'Какой навык':'Какой вид урона')+'</h4>'+L+'</div>'); return; }
    const b=(lab,txt)=>'<button onclick="addFx(\''+jsq(n+' ('+lab+')')+'\',\''+jsq(txt)+'\',\'buff\')"><b>'+esc(lab)+'</b><small>'+esc(txt)+'</small></button>';
    const ab=Object.keys(FX_ABN).map(x=>b(x,n==='Сглаз'?'Помеха на проверки характеристики «'+x+'»':'Помеха на проверки и спасброски характеристики «'+x+'»')).join('');
    openSheet('<h3>'+esc(n)+' <button class="done" onclick="closeSheet()">Готово</button></h3><div class="pick">'+(n==='Сглаз'?'<h4>Какая характеристика</h4>'+ab:'<h4>Помеха по характеристике</h4>'+ab+'<h4>Другие варианты</h4>'+b('атаки','Помеха на броски атаки по наложившему проклятие')+b('ход','В начале хода спасбросок Мудрости; при провале — ход потерян')+b('урон','Наложивший наносит вам +1к8 некротического урона при попадании'))+'</div>'); return; }
  const was=has(n), msg=[];
  if(!was){ if(n==='Увеличение') rm('Уменьшение'); if(n==='Уменьшение') rm('Увеличение');
    if(n==='Героизм'&&has('Испуганный')){ rm('Испуганный'); msg.push('Героизм: состояние «Испуганный» снято'); }
    if(n==='Защита от яда'&&has('Отравленный')){ rm('Отравленный'); msg.push('Защита от яда: состояние «Отравленный» снято'); }
    if(n==='Зелье героизма'){ const v=C.d.vitality, tmp=+(v['hp-temp']?.value||0); if(tmp<10){ v['hp-temp']={value:10}; msg.push('Временные хиты: 10'); } }
    if(n==='Испуганный'&&has('Героизм')) msg.push('Внимание: при «Героизме» иммунитет к испугу'); }
  const r=_a.call(this,n,t,k); if(msg.length) setTimeout(()=>toast(msg.map(esc).join('<br>')),30); return r; }; })();
(function(){ const _o=openAc; openAc=function(){ const r=_o.apply(this,arguments); try{ const w=[fxOn('Замедление')&&'«Замедление» −2',fxOn('Дубовая кожа')&&'«Дубовая кожа» — не ниже 17'].filter(Boolean); if(w.length){ const h=$('sheetBody').querySelector('h3'); h&&h.insertAdjacentHTML('afterend','<div class="note">Эффекты: '+w.join(', ')+' — уже в итоговом КЗ ('+ac()+').</div>'); } }catch(e){} return r; }; })();
function abwSk(k,i){ if(!C||!SKILLS[k]) return; const a=window._abw; const s=C.d.skills[k]=C.d.skills[k]||{name:k,baseStat:SKILLS[k][1]}; abwSet(s,'isProf',i,'sk.'+k); save(); render(); applyCollapse(); abilWin(a||SKILLS[k][1]); }
/* круг 21: Порча — в подсказке спасброска; конец «Ускорения»/«Зелья скорости» — летаргия; Ярость — умение варвара (предупреждение, не запрет) */
(function(){ const _s=svTip; svTip=function(a){ const r=_s.apply(this,arguments); try{ if(fxOn('Порча')) toast($('toast').innerHTML+'<br>Порча: −1к4 к спасброску (бросается отдельно).',6000); }catch(e){} return r; }; })();
(function(){ const _a=addFx; addFx=function(n,t,k){ const was=C&&(C.ui.fx||[]).some(f=>f[0]===n); const r=_a.apply(this,arguments); try{ if(was&&(n==='Ускорение'||n==='Зелье скорости')&&!(C.ui.fx||[]).some(f=>f[0]===n)) setTimeout(()=>toast('Действие '+(n==='Ускорение'?'«Ускорения»':'«Зелья скорости»')+' закончилось: летаргия — до конца вашего следующего хода нельзя перемещаться и совершать действия.',6000),40);
    if(!was&&n==='Безрассудная атака'&&typeof lvOf==='function'&&!lvOf('barbarian')) setTimeout(()=>toast('Внимание: Безрассудная атака — умение варвара; у этого персонажа нет уровней варвара.',6000),40);
    if(!was&&n==='Ярость'&&typeof lvOf==='function'&&!lvOf('barbarian')) setTimeout(()=>toast('Внимание: Ярость — умение варвара; у этого персонажа нет уровней варвара.',6000),40); }catch(e){} return r; };
  const _o=openFx; openFx=function(){ const r=_o.apply(this,arguments); try{ if(typeof lvOf==='function'&&!lvOf('barbarian')){ const b=$('sheetBody').querySelector('button[onclick*="addFx(\'Ярость\'"]'); if(b){ b.querySelector('small')?.insertAdjacentHTML('beforeend',' · <span style="color:var(--dmgt)">только у варвара</span>'); b.style.opacity='.55'; } } }catch(e){} return r; }; })();
/* круг 22, F29-2: владение есть и в листе, и от источника — после «Нет» плашка заблокирована; кнопка возвращает исходную запись листа (экспорт снова байт в байт) */
/* F64-5: то же для спасброска, отмеченного и в файле, и классом */
function abwUndoSv(a,all){ const o=ABW_ORIG.get(C.d)?.['sv.'+a]; if(!o||!o.has||!o.v||C.d.saves?.[a]?.isProf===o.v) return ''; return '<button onclick="'+(all?"stSv('"+a+"',1)":'abwSave(1)')+'" title="Вернуть, как было записано в листе">↺ как в листе</button>'; }
function abwUndo(k,all){ try{ const m=ABW_ORIG.get(C.d), o=m&&m['sk.'+k]; if(!o) return ''; const cur=C.d.skills?.[k]; const same=o.has?(cur&&cur.isProf===o.v):!(cur&&'isProf' in cur); if(same) return ''; const v=o.has?(o.v===true?1:+o.v||0):0; return '<button onclick="'+(all?'stSk':'abwSk')+'(\''+k+'\','+v+')" title="Вернуть, как было записано в листе">↺ как в листе</button>'; }catch(e){ return ''; } }
/* круг 22: кто наложил заклинание с концентрацией — «я сам» (ваша концентрация, прежняя снимается) или «другой» (без вашей концентрации, метка «от союзника»).
   По умолчанию выделен «другой», если заклинания нет в списке персонажа. Вариант того же заклинания заменяет прежний (не складывается). */
function fxCanCast(base){ try{ const S=C.lss.spells||{}, nn=x=>String(x||'').toLowerCase().replace(/ё/g,'е').trim(); const ids=[...(S.prepared||[]),...(S.book||[]),...(S.granted||[]).map(g=>g&&typeof g==='object'?g.id:g)]; /* ПБ-11: всегда подготовленные (клятва, домен) */ const names=ids.map(id=>{ try{ return spell(id)?.n; }catch(e){ return ''; } }); return names.some(x=>nn(x)===nn(base)); }catch(e){ return false; } }
(function(){ const _a=addFx; addFx=function(n,t,k,who){ if(!C) return; const F=C.ui.fx=C.ui.fx||[]; const base=String(n).replace(/ \(.*\)$/,'');
  const has=F.some(f=>f[0]===n);
  if(!has&&concIs(n)&&!who&&!(n===base&&FX_CHOOSE.includes(base))){ const can=fxCanCast(base), q=jsq;
    const b=(w,lab,sm,pri)=>'<button class="'+(pri?'on':'')+'" onclick="addFx(\''+q(n)+'\',\''+q(t||'')+'\',\''+q(k||'buff')+'\',\''+w+'\')"><b>'+lab+'</b><small>'+sm+'</small></button>';
    openSheet('<h3>'+esc(n)+' <button class="done" onclick="closeSheet()">Готово</button></h3><div class="pick"><h4>Кто наложил заклинание</h4>'+b('self','Я сам','Ваша концентрация'+(F.some(f=>f[0]==='Концентрация')?' — прежняя будет снята':'')+(can?'':' · этого заклинания нет в вашем списке'),can)+b('ally','Другой (союзник)','Концентрацию держит он, ваша не меняется',!can)+'</div>'); return; }
  if(!has&&FX_CHOOSE.includes(base)&&base!=='Проклятие'){ F.filter(f=>String(f[0]).startsWith(base+' (')&&f[0]!==n).forEach(f=>{ F.splice(F.indexOf(f),1); const c=F.findIndex(x=>x[0]==='Концентрация'&&String(x[1]).includes('«'+f[0]+'»')); if(c>=0) F.splice(c,1); }); }
  window._fxWho=who||''; try{ const r=_a.call(this,n,(who==='ally'&&!has?'от союзника'+(t?' · ':''):'')+(t||''),k); return r; } finally{ window._fxWho=''; } }; })();

/* ================= круг 23 (findings_30) ================= */
/* F30-2/F30-1/F30-3: прервать СВОЮ концентрацию — снимается и её заклинание; союзные остаются. Концентрация без эффекта убирается. */
function fxBreakConc(){ if(!C) return null; const F=C.ui.fx=C.ui.fx||[]; const i=F.findIndex(f=>f[0]==='Концентрация'); if(i<0) return null; const m=String(F[i][1]).match(/«([^»]+)»/); F.splice(i,1); if(m){ const j=F.findIndex(f=>f[0]===m[1]&&!/^от союзника/.test(String(f[1]))); if(j>=0){ F.splice(j,1); return m[1]; } } return ''; }
function fxConcClean(){ if(!C) return; const F=C.ui.fx||[]; const i=F.findIndex(f=>f[0]==='Концентрация'); if(i<0) return; const m=String(F[i][1]).match(/«([^»]+)»/); if(m&&!F.some(f=>f[0]===m[1]&&!/^от союзника/.test(String(f[1])))) F.splice(i,1); }
(function(){ const _r=fxRender; fxRender=function(){ try{ fxConcClean(); }catch(e){} return _r.apply(this,arguments); }; })();
/* ПВ-20: Ускорение снято (крестик, конец концентрации) — напоминание о летаргии. Состояние запоминается при каждой отрисовке, тост — только при снятии через окно эффектов */
window._hasteSt=null; (function(){ const st=()=>C?{id:C.id,on:(C.ui.fx||[]).some(f=>f[0]==='Ускорение'&&!/^от союзника/.test(String(f[1])))||(C.ui.fx||[]).some(f=>f[0]==='Ускорение')}:null;
  const _rd=render; render=function(){ const r=_rd.apply(this,arguments); try{ window._hasteSt=st(); }catch(e){} return r; };
  const _r=fxRender; fxRender=function(){ const p=window._hasteSt; const r=_r.apply(this,arguments); try{ const n=st(); if(p&&n&&p.id===n.id&&p.on&&!n.on) setTimeout(()=>toast('<b>Ускорение закончилось</b>Летаргия: до конца вашего следующего хода вы не можете перемещаться и совершать действия.',6000),80); }catch(e){} return r; }; })();
const FX_INCAP=['Бессознательный','Недееспособный','Парализованный','Ошеломлённый','Окаменевший'];
(function(){ const _a=addFx; addFx=function(n,t,k,who){ const was=C&&(C.ui.fx||[]).some(f=>f[0]===n); const r=_a.apply(this,arguments); try{ if(!was&&FX_INCAP.includes(n)&&(C.ui.fx||[]).some(f=>f[0]===n)){ const ri=C.ui.fx.findIndex(f=>f[0]==='Ярость'); if(ri>=0){ C.ui.fx.splice(ri,1); setTimeout(()=>toast('«'+esc(n)+'»: Ярость окончена'),60); } const cn=fxBreakConc(); if(cn!=null){ save(); fxRender(); setTimeout(()=>toast('«'+esc(n)+'»: концентрация прервана'+(cn?' — «'+esc(cn)+'» снято':'')),40); } } }catch(e){} return r; }; })();
/* F30-12: иммунитет к состоянию — состояние не действует (показывается зачёркнутым) */
function fxImm(n){ if(!C) return ''; const lv=k=>typeof lvOf==='function'?lvOf(k):0, sub=k=>(C.ui.mc||[]).find(m=>m.k===k)?.sub||C.d.info?.subclass?.value||'';
  if(n==='Испуганный'){ if(fxHas('Героизм')) return 'Героизм'; if(lv('paladin')>=10&&!fxHas('Недееспособный')) return 'Аура отваги'; /* Ф-2, ПБ-21 */ if(lv('barbarian')>=6&&/берсерк|berserk/i.test(JSON.stringify(C.d.info?.subclass||'')+' '+sub('barbarian'))&&fxHas('Ярость')) return 'Бездумная ярость'; }
  if(n==='Отравленный'&&fxHas('Окаменевший')) return 'Окаменевший';
  return ''; }
(function(){ const _f=fxRows; fxRows=function(){ let h=_f.apply(this,arguments); try{ (C.ui.fx||[]).forEach(f=>{ const s=fxImm(f[0]); if(!s) return; h=h.replace('<b>'+esc(f[0])+'</b><small>','<b style="text-decoration:line-through;opacity:.6">'+esc(f[0])+'</b><small><span style="color:var(--heal)">не действует: иммунитет ('+esc(s)+')</span> · '); }); }catch(e){} return h; }; })();
/* F30-6: доспех/щит без владения — помеха на все к20 Силы и Ловкости, колдовать нельзя */
function armNoProf(){ if(!C||typeof wornArmor!=='function') return ''; const id=wornArmor(), a=id&&ARMOR[id]; const L=[]; if(a&&a[4]&&!hasProf('armor-'+a[4])) L.push(a[0]); /* круг 24, F31-4: щит без владения только не даёт +2 к КЗ */ return L.join(', '); }
(function(){ const _m=fxRollMods; fxRollMods=function(kind,a){ const r=_m.apply(this,arguments); try{ const np=armNoProf(); if(np&&(a==='str'||a==='dex')) r.dis.push(np+' без владения');
    if(kind==='save'&&a==='dex'){ if(fxOn('Уклонение')) r.adv.push('Уклонение'); if(lvOf('barbarian')>=2&&!fxOn('Недееспособный')) r.adv.push('Чувство опасности (варвар)'); }
    if(kind==='save'&&['int','wis','cha'].includes(a)&&/gnome|гном/i.test((C.d.info?.race?.id||'')+' '+(C.d.info?.race?.value||''))) r.adv.push('Гномья хитрость');
    if(kind==='check'&&fxOn('Помощь союзника')) r.adv.push('Помощь союзника (на один бросок)'); }catch(e){} return r; }; })();
(function(){ const _c=cndAtk; cndAtk=function(){ const r=_c.apply(this,arguments); try{ const np=armNoProf(); if(np) r.dis.push(np+' без владения'); if(fxOn('Помощь союзника')) r.adv.push('Помощь союзника (на один бросок)'); if(fxOn('Безрассудная атака')&&(!window._curW||window._curW.a==='str')) r.adv.push('Безрассудная атака');
    const W=window._inWR&&window._curW; if(W&&W.heavy) r.dis.push(W.heavy); }catch(e){} return r; }; })();
/* F30-7: тяжёлое оружие при Силе (рукопашное) / Ловкости (дальнобойное) ниже 13 — помеха к атаке */
(function(){ const _w=wCalc; wCalc=function(w){ const R=_w.apply(this,arguments); try{ const c=wCat(w); if(c&&/тяж[её]л/i.test(c[3]||'')){ const st=c[4]==='dex'?'dex':'str'; if(score(st)<13){ R.heavy='Тяжёлое оружие: '+(st==='dex'?'Ловкость':'Сила')+' '+score(st)+' < 13'; R.extra.push(R.heavy+' — помеха к атаке'); } } window._curW={a:R.a,heavy:R.heavy||''}; }catch(e){} return R; }; })();
(function(){ const _r=weaponRows; weaponRows=function(){ window._inWR=true; try{ return _r.apply(this,arguments); } finally{ window._inWR=false; window._curW=null; } }; })();
(function(){ const _r=renderMagic; renderMagic=function(){ const r=_r.apply(this,arguments); try{ const np=armNoProf(), el=$('tab-magic'); if(np&&el&&!el.querySelector('.armnp')) el.insertAdjacentHTML('afterbegin','<div class="card armnp" style="border-color:var(--dmg);padding:10px 12px;margin-bottom:10px;color:var(--dmgt)"><b>Колдовать нельзя:</b> '+esc(np)+' без владения. Снимите доспех/щит или получите владение.</div>'); if(fxOn('Ярость')&&el&&!el.querySelector('.rgnp')) el.insertAdjacentHTML('afterbegin','<div class="card rgnp" style="padding:10px 12px;margin-bottom:10px;color:var(--muted)">В Ярости нельзя творить заклинания и концентрироваться.</div>'); }catch(e){} return r; }; })();
/* F30-5: инициатива — помеха от Отравленного/Испуганного */
(function(){ const _i=initTag; initTag=function(){ let r=_i.apply(this,arguments); try{ const add=['Отравленный','Испуганный'].filter(fxOn).filter(n=>!(r&&r.dis.includes(n))); if(add.length){ const adv=r?r.adv:[], dis=(r?r.dis:[]).concat(add); r={adv,dis,t:adv.length&&dis.length?'обычно':adv.length?'преим.':'помеха'}; } }catch(e){} return r; }; })();
/* F30-13: скорость 0 — и полёт/лазание 0; Зелье лазания; F30-9: Сапоги скорости ×2 */
(function(){ const _s=fxSpeeds; fxSpeeds=function(){ const L=_s.apply(this,arguments); try{ if(fxOn('Зелье лазания')&&!L.some(x=>x[0]==='лазание')) L.push(['лазание',speed(),'Зелье лазания']); if(speed()===0) return L.map(x=>[x[0],0,x[2]+'; скорость 0 — не действует']); }catch(e){} return L; }; })();
(function(){ const _m=fxSpdMul; fxSpdMul=function(){ return _m.apply(this,arguments)*(C&&fxOn('Сапоги скорости')?2:1); }; })();
(function(){ const _f=spdFactors; spdFactors=function(){ const L=_f.apply(this,arguments); try{ const x=L.find(f=>f.k==='fxspd'); if(x&&fxOn('Сапоги скорости')){ x.lab+=(x.act?', ':'')+'«Сапоги скорости» ×2'; x.act=true; } }catch(e){} return L; }; })();
/* F30-9: Мифрил — без помехи Скрытности и требования Силы; Плащ/Сапоги эльфов — преим. Скрытности */
function armName(){ const n=String(C?.ui?.armor?.n||C?.ui?.armor?.name||''); if(n) return n; try{ if(!wornArmor()) return ''; const a=(C.d.attunementsList||[]).find(x=>x.value&&/доспех(и)? сопротивлени/i.test(x.value)&&attAct(x)); if(a) return a.value; }catch(e){} return ''; } /* круг 24, F31-5: материал — из окна КЗ. Ф54-1: мифрил и адамантин, которые просто лежат в «Вещах», на надетый доспех не действуют — вместо этого вопрос в «Незавершённых выборах»; настроенный «Доспех сопротивления» — надет */
function armThing(){ try{ const a=ARMOR[wornArmor()]; if(!a||!/medium|heavy/.test(a[4])||a===ARMOR.hide||C.ui.armor?.n) return ''; const re=/мифрил|адамантин|mithral|adamantine/i, no=/оружи|боеприпас|weapon|ammunition/i; return [...(C.d.attunementsList||[]).map(x=>x?.value),...(C.ui.loot||[]).map(x=>x?.n)].find(n=>n&&re.test(n)&&!no.test(n))||''; }catch(e){ return ''; } }
function armMatYes(n){ n=/мифрил|mithral/i.test(n)?'Мифриловый доспех':'Адамантиновый доспех'; if(!C.ui.armor) C.ui.armor={id:wornArmor()||'none',shield:shieldOn(),bonus:0}; C.ui.armor.n=n; save(); render(); toast('<b>'+n+'</b>'+(/^Миф/.test(n)?'Доспех не мешает Скрытности и не требует Силы':'Критические попадания по вам — обычные')+'. Изменить — в окне «Класс защиты».'); }
if(typeof TODO_DYN!=='undefined') TODO_DYN.push(()=>{ const n=armThing(); return n?[{id:'armmat:'+n,t:'«'+n+'» лежит в «Вещах», а надет «'+ARMOR[wornArmor()][0]+'». Если это один и тот же доспех, отметьте — до этого свойства материала не действуют.',b:'<button class="btn pri" style="margin:6px 6px 0 0" data-n="'+esc(n)+'" onclick="event.stopPropagation();armMatYes(this.dataset.n)">Это он</button>'}]:[]; });
const armMithral=()=>/мифрил|mithral/i.test(armName());
(function(){ const _d=skDis; skDis=function(k){ let r=_d.apply(this,arguments); try{ if(k==='stealth'){ if(armMithral()&&/помеха/.test(r)){ const id=wornArmor(), a=id&&ARMOR[id]; if(a&&r.includes('title="'+esc(a[0])+'"')) r=''; }
      const el=[]; if(mixHas(/плащ эльфов|эльфийский плащ|cloak of elvenkind/i).length) el.push('Плащ эльфов'); if(mixHas(/сапоги эльфов|эльфийские сапоги|boots of elvenkind/i).length) el.push('Сапоги эльфов (звук шагов)');
      if(el.length){ if(/помеха/.test(r)&&!/обычно/.test(r)) r=' <small style="color:var(--muted)" title="Преимущество: '+esc(el.join(', '))+'; помеха — взаимно гасятся">обычно (преим. и помеха)</small>'; else if(!/преим|обычно/.test(r)) r=' <small style="color:var(--heal)" title="'+esc(el.join(', '))+'">преим.</small>'; } } }catch(e){} return r; }; })();
(function(){ const _a=speedAdj; speedAdj=function(){ const r=_a.apply(this,arguments); try{ if(armMithral()){ const i=r.why.findIndex(w=>/нужна Сила/.test(w)); if(i>=0){ r.why.splice(i,1); r.d+=10; } } }catch(e){} return r; }; })();
/* F30-14: атаки по вам; F30-9: Адамантин */
function atkVsYou(){ const adv=[], dis=[]; if(!C) return {adv,dis}; ['Ослеплённый','Опутанный','Ошеломлённый','Окаменевший'].forEach(n=>{ if(fxOn(n)) adv.push(n); });
  if(fxOn('Парализованный')) adv.push('Парализованный (вблизи — критическое попадание)'); if(fxOn('Бессознательный')) adv.push('Бессознательный (вблизи — критическое попадание)');
  if(fxOn('Опрокинутый')){ adv.push('Опрокинутый — атакующий в пределах 5 футов'); dis.push('Опрокинутый — атакующий дальше 5 футов'); }
  if(fxOn('Безрассудная атака')) adv.push('Безрассудная атака'); if(fxOn('Невидимый')) dis.push('Невидимый (если атакующий вас не видит)'); if(fxOn('Уклонение')) dis.push('Уклонение (если вы видите атакующего)');
  if(fxOn('Расплывчатость')) dis.push('Расплывчатость'); if(fxOn('Защита от зла и от добра')) dis.push('Защита от зла и от добра — аберрации, исчадия, небожители, феи, элементали, нежить'); return {adv,dis}; }
(function(){ const _o=openAc; openAc=function(){ const r=_o.apply(this,arguments); try{ const A=atkVsYou(), h=$('sheetBody').querySelector('h3'); const L=[]; if(A.adv.length) L.push('<b style="color:var(--dmgt)">с преимуществом:</b> '+esc(A.adv.join('; '))); if(A.dis.length) L.push('<b style="color:var(--heal)">с помехой:</b> '+esc(A.dis.join('; '))); if(/адамантин|adamantine/i.test(armName())) L.push('Адамантиновый доспех: критическое попадание по вам становится обычным'); if(L.length&&h) h.insertAdjacentHTML('afterend','<div class="note"><b>Атаки по вам</b><br>'+L.join('<br>')+'</div>'); }catch(e){} return r; }; })();
/* F30-15: условные преимущества вида и класса — в подсказке спасброска */
function saveCondAdv(a){ if(!C) return []; const rs=((C.d.info?.race?.id||'')+' '+(C.d.info?.race?.value||'')).toLowerCase(), L=[];
  if(/dwarf|дварф/.test(rs)) L.push('Дварфийская устойчивость: преимущество против отравления');
  if(/halfling|полурослик/.test(rs)) L.push('Храбрый: преимущество против испуга');
  if(/elf|эльф/.test(rs)&&!/half|полу/.test(rs)) L.push('Наследие фей: преимущество против очарования');
  if(/gnome|гном/.test(rs)&&['int','wis','cha'].includes(a)) L.push('Гномья хитрость: преимущество (Инт, Мдр, Хар)');
  if(a==='dex'&&lvOf('barbarian')>=2) L.push('Чувство опасности: преимущество (если вы не Недееспособны)');
  if(fxOn('Защита от яда')) L.push('Защита от яда: преимущество против отравления'); return L; }
(function(){ const _s=svTip; svTip=function(a){ const r=_s.apply(this,arguments); try{ const L=saveCondAdv(a); if(L.length) toast($('toast').innerHTML+'<br>'+L.map(esc).join('<br>'),6000); }catch(e){} return r; }; })();
/* F30-11: отдых снимает закончившиеся эффекты */
const FX_DUR={'Магический доспех':480,'Сглаз':60,'Скороход':60,'Дубовая кожа':60,'Защита от яда':60,'Невидимость':60,'Паучьи лапы':60,'Защита от зла и от добра':10,'Полёт':10,'Щит веры':10,'Священное оружие':10,'Ярость':10,'Сапоги скорости':10,'Крылья полёта':60,'Крылатые сапоги':60};
function fxDur(f){ let b=String(f[0]).replace(/ \(.*\)$/,''); if(b==='Концентрация'){ const m=String(f[1]).match(/«([^»]+)»/); if(m) b=m[1].replace(/ \(.*\)$/,''); else return 1; } /* круг 24, F31-3 */ if(FX_DUR[b]!=null) return FX_DUR[b]; if(/^Зелье /.test(b)) return /скорост/.test(b)?1:60; return 1; }
(function(){ const _r=rest; rest=function(k){ const r=_r.apply(this,arguments); try{ if(!C) return r; const F=C.ui.fx=C.ui.fx||[];
    if(k==='l'){ const gone=F.filter(f=>f[2]!=='cond'), left=F.filter(f=>f[2]==='cond'); if(gone.length){ C.ui.fx=left; save(); fxRender(); } const msg=[]; if(gone.length) msg.push('Закончились: '+gone.map(f=>f[0]).join(', ')); if(left.length) msg.push('Осталось после отдыха: '+left.map(f=>f[0]).join(', ')); if(msg.length) setTimeout(()=>toast('<b>Долгий отдых</b><br>'+esc(msg.join('\n')).replace(/\n/g,'<br>'),7000),60); }
    else { const L=F.map((f,i)=>[f,i]).filter(([f])=>f[2]!=='cond'); if(L.length) setTimeout(()=>{ openSheet('<h3>Прошёл час <button class="done" onclick="closeSheet()">Готово</button></h3><div class="note">Короткий отдых длится 1 час. Отметьте закончившиеся эффекты — отмечены те, что длятся не дольше часа.</div><div class="pick">'+L.map(([f,i])=>'<label class="card res" style="display:flex;gap:10px;align-items:center;padding:10px 12px"><input type="checkbox" class="srfx" data-n="'+esc(f[0])+'"'+(fxDur(f)<=60?' checked':'')+'><span><b>'+esc(f[0])+'</b><small style="display:block;color:var(--muted)">'+(fxDur(f)>=60?'до '+Math.round(fxDur(f)/60)+' ч':'до '+fxDur(f)+' мин')+'</small></span></label>').join('')+'</div><button class="btn pri" style="width:100%;margin-top:10px" onclick="fxEndChecked()">Снять отмеченные</button>'); },80); } }catch(e){} return r; }; })();
function fxEndChecked(){ const N=[...$('sheetBody').querySelectorAll('.srfx:checked')].map(x=>x.dataset.n); if(N.includes('Концентрация')){ const c=(C.ui.fx||[]).find(f=>f[0]==='Концентрация'), m=c&&String(c[1]).match(/«([^»]+)»/); if(m&&!N.includes(m[1])&&(C.ui.fx||[]).some(f=>f[0]===m[1]&&!/^от союзника/.test(String(f[1])))) N.push(m[1]); } C.ui.fx=(C.ui.fx||[]).filter(f=>!N.includes(f[0])); save(); fxRender(); closeSheet(); if(N.length) toast('Снято: '+N.map(esc).join(', ')); }
/* F30-16: настройка — не больше 3 предметов (порядок отметки), класс из поля «a» каталога — предупреждение */
(function(){ const _t=attTog; attTog=function(i){ const a=C.d.attunementsList[i]; const was=!!a.checked; const r=_t.apply(this,arguments); try{ const O=C.ui.attOrder=(C.ui.attOrder||[]).filter(id=>id!==a.id); if(a.checked){ O.push(a.id);
      const n=(C.d.attunementsList||[]).filter(x=>x.value&&x.checked&&attNeed(x)).length; const w=[]; if(attNeed(a)&&n>3) w.push('Настроено '+n+' из 3: действуют первые три по порядку отметки, «'+a.value+'» — сверх лимита');
      /* ограничение по классу предупреждает прежняя обёртка attTog (attOk/attReq) */
      if(w.length) toast(w.map(esc).join('<br>'),6000); } save(); renderItems(); applyCollapse(); }catch(e){} return r; }; })();
/* F30-17: потратили ячейку — предложить наложить эффект своего заклинания на себя */
(function(){ const _s=slotTap; slotTap=function(k,i){ const u0=C.ui.slotsUsed?.[k]||0; const r=_s.apply(this,arguments); try{ const u1=C.ui.slotsUsed?.[k]||0; if(u1>u0){ const S=C.lss.spells||{}; const names=[...new Set([...(S.prepared||[]),...(S.book||[])].map(id=>{ try{ return spell(id); }catch(e){ return null; } }).filter(s=>s&&s.l>0&&s.l<=+k).map(s=>s.n))].flatMap(n=>fxOfSpell(n)).filter((n,i,a)=>a.indexOf(n)===i&&BUFFS.some(b=>b[0]===n)); /* круг 24, F31-14: синонимы */
      if(names.length) openSheet('<h3>Ячейка '+k+' круга <button class="done" onclick="closeSheet()">Готово</button></h3><div class="pick"><h4>Наложить эффект на себя?</h4>'+names.map(n=>{ const b=BUFFS.find(x=>x[0]===n); return '<button onclick="closeSheet();addFx(\''+jsq(n)+'\',\''+jsq(b[1])+'\',\'buff\',\'self\')"><b>'+esc(n)+'</b><small>'+esc(b[1])+(concIs(n)?' · ваша концентрация':'')+'</small></button>'; }).join('')+'<button onclick="closeSheet()"><b>Нет, другое заклинание</b></button></div>'); } }catch(e){} return r; }; })();
/* круг 23 (коорд.): любое изменение, влияющее на числа (настройка, предметы, доспехи, эффекты, характеристики), перерисовывает все вкладки.
   Общий способ: после save() сравнивается «отпечаток» чисел листа; если он изменился, а полный render() не прошёл — перерисовка всех вкладок (позиция прокрутки сохраняется). */
let NUM_SIG='', NUM_T=null, IN_RENDER=0, NUM_DIRTY=0; /* круг 53, ПГ6-1: NUM_DIRTY — данные сохранены после последней полной отрисовки: другие вкладки могли устареть, даже если числа те же */
/* раскрытые строки и блоки при такой перерисовке остаются раскрытыми */
const OPEN_Q='.attack.open,.card.blk.open,details[open]', openKey=e=>e.tagName+'|'+nbFixText(String((e.querySelector('b')||e.querySelector('summary')||e).textContent||'')).replace(/\s+/g,' ').trim(); /* F65-4: заголовок сравнивается в исправленном виде (TXT_FIX) */
/* F66-10: одинаковые названия различаются по счёту */
function openNum(m){ const N={}; return [...m.querySelectorAll('.attack,.card.blk,details')].map(e=>{ const k=openKey(e); N[k]=(N[k]||0)+1; return [e,k+'|'+N[k]]; }); }
function openKeep(){ return [...document.querySelectorAll('main')].map(m=>[m,openNum(m).filter(([e])=>e.matches(OPEN_Q)).map(x=>x[1])]).filter(x=>x[1].length); }
function openBack(L){ L.forEach(([m,K])=>openNum(m).forEach(([e,k])=>{ if(!K.includes(k)) return; if(e.tagName==='DETAILS') e.open=true; else e.classList.add('open'); })); }
function numSig(){ try{ if(!C) return ''; const o=[ac(),speed(),init(),JSON.stringify(initTag())]; AB.forEach(a=>o.push(score(a),saveV(a),fxSave(a))); Object.keys(SKILLS).forEach(k=>o.push(skillV(k),skDis(k))); try{ o.push(spellDC(),spellAtk(),mcFocusHtml()); }catch(e){} try{ o.push(JSON.stringify(fxSpeeds()),JSON.stringify(cndAtk())); }catch(e){} try{ o.push((C.ui.weapons||C.d.weaponsList||[]).length); }catch(e){} return JSON.stringify(o); }catch(e){ return ''; } }
/* F65-3: раскрытое сохраняет любая отрисовка того же персонажа — и вся (render), и одной вкладки */
let OPEN_C=null;
function openWrap(f){ return function(){ const K=!IN_RENDER&&C&&OPEN_C===C?openKeep():null; IN_RENDER++; try{ return f.apply(this,arguments); } finally{ IN_RENDER--; if(!IN_RENDER) OPEN_C=C; if(K&&K.length) try{ openBack(K); }catch(e){} } }; }
['renderFight','renderMagic','renderFeats','renderSkills','renderItems','renderChar','renderNotes'].forEach(n=>{ if(typeof window[n]==='function') window[n]=openWrap(window[n]); });
/* F65-5: недописанное в полях листа переживает обновление, вызванное другим действием. Кнопка, которая сама берёт поле («+» у сопротивлений), рисует через render() — там поле очищается */
const valEl=()=>[...document.querySelectorAll('main input[id],main select[id],main textarea[id]')].filter(e=>!/^(checkbox|radio|file|hidden|button)$/.test(e.type)), valDef=e=>e.tagName==='SELECT'?((e.querySelector('option[selected]')||e.options[0])?.value??''):e.defaultValue;
function valKeep(){ return valEl().filter(e=>e.value!==valDef(e)).map(e=>[e.id,e.value,valDef(e)]); }
function valBack(L){ L.forEach(([id,v,d])=>{ const e=$(id); if(e&&e.closest('main')&&valDef(e)===d&&e.value===d) e.value=v; }); }
function softRender(){ const V=OPEN_C===C?valKeep():[]; render(); valBack(V); }
(function(){ const _r=openWrap(render); render=function(){ const r=_r.apply(this,arguments); if(!IN_RENDER){ NUM_SIG=numSig(); NUM_DIRTY=0; } return r; }; })();
function numRefresh(){ NUM_T=null; if(!C) return; const ae=document.activeElement; if(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)&&!ae.closest('#sheet')){ NUM_T=setTimeout(numRefresh,400); return; } if(!NUM_DIRTY&&numSig()===NUM_SIG) return; const y=scrollY; softRender(); if(scrollY!==y) scrollTo(0,y); }
(function(){ const _s=save; save=function(){ const r=_s.apply(this,arguments); try{ if(C&&!IN_RENDER){ NUM_DIRTY=1; if(!NUM_T) NUM_T=setTimeout(numRefresh,0); } }catch(e){} return r; }; })();
/* «Вещи»: статус строки настройки по полю «a» каталога */
(function(){ const _a=attRows; attRows=function(){ let h=_a.apply(this,arguments); try{ (C.d.attunementsList||[]).forEach((a,i)=>{ if(!a.value) return; const id='onclick="attEdit('+i+')"><b>'+esc(a.value)+'</b><small>'; let st=''; if(!attNeed(a)) st='настройка не нужна — работает'; else if(a.checked&&!attAct(a)) st='не настроено — сверх лимита (действуют первые 3)'; if(st) h=h.replace(new RegExp(id.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'[^<]*'),id+st); }); }catch(e){} return h; }; })();
/* «Справочник предметов» ищет и магические предметы (каталог dnd.su) */
function magCatList(){ try{ if(typeof CATX!=='undefined'&&CATX.items&&CATX.items.length) return CATX.items; }catch(e){} return (typeof MAGIC_ITEMS!=='undefined'?MAGIC_ITEMS:[]).map(m=>({n:m[0],r:m[1],k:m[2],a:/настройк/i.test(m[3]||'')?'настройка':''})); }
(function(){ const _i=itemCat; itemCat=function(){ const r=_i.apply(this,arguments); try{ const q=($('iq')?.value||'').toLowerCase().trim(), el=$('ilist'); if(!el||q.length<2) return r; const f=magCatList().filter(x=>String(x.n).toLowerCase().includes(q)).slice(0,40); if(!f.length) return r; const h='<h4>Магические предметы</h4>'+f.map(x=>'<button onclick="addMagCat(\''+jsq(x.n).replace(/'/g,'\\\'')+'\')"><b>'+esc(x.n)+'</b><small>магический · '+esc(x.r||'')+(x.k?' · '+esc(x.k):'')+(/настройк/i.test(x.a||'')?' · нужна '+esc(x.a):' · без настройки')+'</small></button>').join(''); if(el.querySelector('.empty')) el.innerHTML=h; else el.insertAdjacentHTML('beforeend',h); }catch(e){} return r; }; })();
function addMagCat(n){ const x=magCatList().find(y=>y.n===n)||{n}; const cons=/зелье|свиток/i.test(x.k||'');
  if(cons){ C.ui.loot=C.ui.loot||[]; const e=C.ui.loot.find(y=>y.n===n); if(e) e.qty=(+e.qty||1)+1; else C.ui.loot.push({n,qty:1,price:x.c!=null?String(x.c):'',ptype:'unit',note:'Магический предмет'+(x.r?' · '+x.r:'')}); save(); renderItems(); applyCollapse(); toast('Добавлено в «Предметы и сокровища»: '+esc(n)); return; }
  const L=C.d.attunementsList=C.d.attunementsList||[]; if(L.some(a=>a.value===n)){ toast('«'+esc(n)+'» уже есть в «Магических предметах»'); return; } const need=/настройк/i.test(x.a||''); L.push({id:'attunement-'+Date.now(),value:n,checked:false}); save(); renderItems(); applyCollapse();
  toast('Добавлено в «Магические предметы»: '+esc(n)+(need?'<br>Нужна '+esc(x.a)+' — отметьте ✔, когда настроитесь':'<br>Настройка не нужна — свойства уже действуют'),6000); }
/* ================= круг 24 (findings_31) ================= */
/* F31-10: не удалось сохранить — окно не закрываем, чтобы ввод не пропал */
(function(){ const _c=closeSheet; closeSheet=function(){ if(window._saveFail&&Date.now()-(window._saveWarnT||0)<600) return; return _c.apply(this,arguments); }; })();
/* F31-14: имена эффектов ↔ названия заклинаний каталога — один словарь синонимов */
const FX_SYN={'Увеличение':['Увеличение/уменьшение'],'Уменьшение':['Увеличение/уменьшение']}; /* круг 24: эффекты названы по LSS (К, круг 21); Увеличение и Уменьшение — два режима одного заклинания */
const FX_OLD={'Указание':'Наставление','Сопротивление':'Сопротивляемость','Размытость':'Расплывчатость','Паук':'Паучьи лапы','Дубовая кора':'Дубовая кожа','Защита от зла и добра':'Защита от зла и от добра','Божественное благоволение':'Милость божества'};
const fxNorm=x=>String(x||'').toLowerCase().replace(/ё/g,'е').trim();
function fxSpellNames(eff){ const b=String(eff).replace(/ \(.*\)$/,''); return [b,...(FX_SYN[b]||[])]; }
function fxOfSpell(sp){ const n=fxNorm(sp), L=[]; if(BUFFS.some(b=>fxNorm(b[0])===n)) L.push(BUFFS.find(b=>fxNorm(b[0])===n)[0]); Object.entries(FX_SYN).forEach(([e,a])=>{ if(a.some(x=>fxNorm(x)===n)&&!L.includes(e)) L.push(e); }); return L; }
(function(){ const _f=fxCanCast; fxCanCast=function(base){ if(_f.apply(this,arguments)) return true; return (FX_SYN[String(base).replace(/ \(.*\)$/,'')]||[]).some(x=>_f.call(this,x)); }; })();
/* F31-2: ручное снятие «Концентрации» снимает и её заклинание; F31-12: «Помощь союзника» — кнопка «Использовано» */
function fxConcX(){ const cn=fxBreakConc(); save(); fxRender(); toast('Концентрация закончилась'+(cn?' — «'+esc(cn)+'» снято':'')); }
function fxUse(n){ C.ui.fx=(C.ui.fx||[]).filter(f=>f[0]!==n); save(); fxRender(); toast('«'+esc(n)+'» использовано'); }
(function(){ const _f=fxRows; fxRows=function(){ let h=_f.apply(this,arguments); try{ (C.ui.fx||[]).forEach((f,i)=>{ const x='<button class="x" onclick="C.ui.fx.splice('+i+',1);save();fxRender()">✕</button>';
      if(f[0]==='Концентрация') h=h.replace(x,'<button class="x" onclick="fxConcX()">✕</button>');
      if(f[0]==='Помощь союзника') h=h.replace(x,'<button class="btn" style="flex:0 0 auto;padding:6px 10px" onclick="fxUse(\'Помощь союзника\')">Использовано</button>'+x); }); }catch(e){} return h; }; })();
/* F31-17: долгий отдых при 0 хитах — предупреждение, не запрет: отдых проходит, тост напоминает правило */
(function(){ const _r=rest; rest=function(k){ if(isDead()){ closeSheet(); deadToast('отдых его не вернёт'); return; } let z=false; try{ z=k==='l'&&C&&hpMax()>0&&hp()===0; /* ПБ-6: пустое значение = полные хиты */ if(z) C.ui.fx=(C.ui.fx||[]).filter(f=>f[0]!=='Бессознательный'); /* Ф-6: хиты восстановлены — сознание тоже */ }catch(e){} const r=_r.apply(this,arguments); if(z) setTimeout(()=>toast('⚠ По правилам долгий отдых можно начать, только если есть хотя бы 1 хит (было 0). Отдых всё равно отмечен — если это ошибка, поправьте хиты вручную.',8000),120); return r; }; })();
/* F31-1: у предметов настройки всегда есть id (как в LSS: attunement-…); порядок отметки — по id */
function attIds(){ (C?.d?.attunementsList||[]).forEach((x,i)=>{ if(x&&x.value&&!x.id) x.id='attunement-'+(Date.now()+i); }); }
(function(){ const _r=attRank; attRank=function(a){ attIds(); return _r.apply(this,arguments); }; const _t=attTog; attTog=function(i){ attIds(); return _t.apply(this,arguments); }; })();
/* настройка предмета по каталогу и для названий с уточнением: «Кольцо сопротивления огню» → «Кольцо сопротивления» */
let ATT_PFX=null;
(function(){ const _n=attNeed; attNeed=function(a){ try{ if(typeof CATX!=='undefined'&&CATX.byName&&!CATX.byName[a.value]&&CATX.items&&CATX.items.length){ if(!ATT_PFX||ATT_PFX.n!==CATX.items.length) ATT_PFX={n:CATX.items.length,L:CATX.items.map(x=>[fxNorm(x.n),x]).sort((p,q)=>q[0].length-p[0].length)}; const v=fxNorm(a.value).replace(/\s*\+\s*\d$/,''); const m=ATT_PFX.L.find(([n])=>n.length>=5&&(v===n||v.startsWith(n+' ')||v.startsWith(n+' ('))); if(m) return /настройк/i.test(String(m[1].a||'')); } }catch(e){} return _n.apply(this,arguments); }; })();
/* F31-5: материал и свойства доспеха — в окне КЗ (хранится в C.ui.armor.n, в экспорт LSS не идёт) */
const ARM_MAT=[['','обычный'],['Мифриловый доспех','мифрил'],['Адамантиновый доспех','адамантин']];
function armMatSet(n){ if(!C.ui.armor) C.ui.armor=Object.assign({id:wornArmor()||'none',shield:shieldOn(),bonus:0}); if(n) C.ui.armor.n=n; else delete C.ui.armor.n; save(); render(); openAc(); }
(function(){ const _o=openAc; openAc=function(){ const r=_o.apply(this,arguments); try{ const id=wornArmor(); if(!id) return r; const cur=String(C.ui.armor?.n||''), b=$('sheetBody').querySelector('button[onclick="acInfo()"]'); if(!b) return r;
    const btn=(n,l)=>'<button class="btn'+(cur===n?' pri':'')+'" style="flex:1 1 30%" onclick="armMatSet(\''+jsq(n)+'\')">'+l+'</button>';
    const rs=/сопротивлени/i.test(cur)?rsType(cur):'';
    const h='<div class="lvl-h">Материал и свойства доспеха</div><div class="row" style="gap:6px;flex-wrap:wrap">'+ARM_MAT.map(([n,l])=>btn(n,l)).join('')+'</div><div class="row" style="gap:6px;margin-top:6px"><span class="muted" style="flex:1">Доспех сопротивления</span><select onchange="armMatSet(this.value?\'Доспех сопротивления (\'+this.value+\')\':\'\')"><option value="">нет</option>'+['кислота','дробящий','холод','огонь','силовое поле','электричество','некротическая энергия','колющий','яд','психическая энергия','излучение','рубящий','звук'].map(t=>'<option'+(rs===t?' selected':'')+'>'+t+'</option>').join('')+'</select></div><div class="note">Мифрил — без помехи Скрытности и без требования Силы; адамантин — критическое попадание по вам становится обычным; сопротивление — к выбранному виду урона (нужна настройка — достаточно отметить здесь). '+(cur?'Сейчас: <b>'+esc(cur)+'</b>.':(armName()?'Распознано по «Вещам»: <b>'+esc(armName())+'</b>.':armThing()?'В «Вещах» есть <b>'+esc(armThing())+'</b>: если он и надет, отметьте материал.':''))+'</div>';
    b.insertAdjacentHTML('beforebegin',h); }catch(e){} return r; }; })();
/* F31-6: сопротивление и уязвимость одного вида гасят друг друга */
(function(){ const _b=rsBlock; rsBlock=function(){ let h=_b.apply(this,arguments); try{ const A=rsAuto().concat(C.ui.resMan||[]); const R=new Set(A.filter(x=>x.k==='res').map(x=>fxNorm(x.t))), V=A.filter(x=>x.k==='vul').map(x=>fxNorm(x.t)).filter(t=>R.has(t)); const I=A.filter(x=>x.k==='imm').map(x=>fxNorm(x.t));
    const L=[...new Set(V)].filter(t=>!I.includes(t)); if(L.length){ const row='<div class="row" style="gap:6px;margin:4px 0"><span style="flex:1"><b>Итог:</b> '+L.map(esc).join(', ')+' — обычный урон <span class="muted">(сопротивление и уязвимость гасят друг друга)</span></span></div>'; const k='<div class="row" style="gap:6px;margin-top:8px"><select id="rsk"'; h=h.includes(k)?h.replace(k,row+k):h+row; } }catch(e){} return h; }; })();
/* F31-7/13/16: «туда-обратно» не меняет экспорт — ключи, которых не было в исходном файле и которые пусты, не пишутся */
function lssEmpty(v){ if(v==null||v===false||v===0||v==='') return true; if(Array.isArray(v)) return !v.length; if(typeof v==='object') return Object.entries(v).every(([k,x])=>k==='name'||k==='baseStat'||lssEmpty(x)); return false; }
function lssTrim(d,o){ if(!d||!o||typeof d!=='object'||typeof o!=='object'||Array.isArray(d)||Array.isArray(o)) return; Object.keys(d).forEach(k=>{ if(!(k in o)){ if(lssEmpty(d[k])) delete d[k]; } else lssTrim(d[k],o[k]); }); }
(function(){ const _l=lssData; lssData=function(){ const d=_l.apply(this,arguments); try{ const raw=C?.lss?.data; if(raw&&typeof raw==='string'){ const o=JSON.parse(raw); if(d.appSheet&&!o.appSheet&&lssEmpty(d.appSheet.ui)) delete d.appSheet; lssTrim(d,o); if(d.appSheet?.ui&&!Object.keys(d.appSheet.ui).length) delete d.appSheet; /* к41: опустевший раздел не пишется */ } }catch(e){ console.warn('lssTrim',e); } return d; }; })();
/* F31-11: изменения в другой вкладке — подхватить, не затирая */
addEventListener('storage',e=>{ try{ if(e.key!=='dnd.chars'||!e.newValue) return; const N=JSON.parse(e.newValue); if(!Array.isArray(N)) return; const id=C?.id, j=N.findIndex(c=>c.id===id), same=j>=0&&JSON.stringify(N[j])===JSON.stringify(C); if(same) N[j]=C; /* ПА-10: открытый персонаж не менялся — окно остаётся; мастер создания от листа не зависит */ chars=N; C=chars.find(c=>c.id===id)||chars[0]||null; if(!C){ start(); return; } const sh=$('sheet')?.classList.contains('show'), open=sh&&!same&&!$('sheetBody').querySelector('h3 [onclick="crClose()"]'); if(open) closeSheet(); if(sh&&same){ render(); return; } const y=scrollY; render(); if(scrollY!==y) scrollTo(0,y); toast('Данные изменены в другой вкладке — загружены свежие'+(open?'; открытое окно закрыто':'')); }catch(err){ console.warn('storage',err); } });
/* F31-15: «Сохранить» без правок в окне оружия ничего не меняет */
const wFormSig=()=>[...($('sheetBody')?.querySelectorAll('input,select,textarea')||[])].map(x=>x.type==='checkbox'?x.checked:x.value).join('\u0001');
(function(){ const _e=editWeapon; editWeapon=function(i){ const r=_e.apply(this,arguments); try{ window._wForm0=i>=0?wFormSig():null; }catch(e){} return r; }; const _s=saveWeapon; saveWeapon=function(i){ try{ if(i>=0&&window._wForm0!=null&&wFormSig()===window._wForm0){ window._wForm0=null; closeSheet(); return; } }catch(e){} return _s.apply(this,arguments); }; })();
/* одна и та же причина помехи не повторяется в подсказке */
(function(){ const _d=skDis; skDis=function(){ const r=_d.apply(this,arguments); return typeof r==='string'?r.replace(/title="([^"]*)"/,(m,x)=>'title="'+[...new Set(x.split(', '))].join(', ')+'"'):r; }; })();
/* круг 24 (К, круг 21): миграция старых имён эффектов в C.ui.fx */
function fxMigrate(c){ const F=c?.ui?.fx; if(!Array.isArray(F)) return; F.forEach(f=>{ const m=String(f[0]).match(/^(.+?)( \(.+\))?$/); if(m&&FX_OLD[m[1]]) f[0]=FX_OLD[m[1]]+(m[2]||''); if(f[0]==='Концентрация') f[1]=String(f[1]).replace(/«([^»(]+?)( \([^»]*\))?»/g,(x,a,b)=>FX_OLD[a]?'«'+FX_OLD[a]+(b||'')+'»':x); }); }
(function(){ const _r=render; render=function(){ try{ fxMigrate(C); }catch(e){} return _r.apply(this,arguments); }; try{ (chars||[]).forEach(fxMigrate); }catch(e){} })();
(function(){ const _a=addFx; addFx=function(n){ const m=String(n).match(/^(.+?)( \(.+\))?$/); if(m&&FX_OLD[m[1]]) arguments[0]=FX_OLD[m[1]]+(m[2]||''); return _a.apply(this,arguments); }; })();
/* круг 24, F32-2: лист не «умирает» от плохих данных — ошибка отрисовки показывается сообщением */
window._renderErrs=[];
(function(){ const _r=render; render=function(){ try{ return _r.apply(this,arguments); }catch(e){ if(window._renderStrict) throw e; console.error('render',e); window._renderErrs.push(String(e&&e.message||e)); try{ toast('⚠ Часть листа не отрисовалась: '+esc(e&&e.message||e)+'. Данные не изменены — сообщите разработчику или переимпортируйте файл.',8000); }catch(x){} } }; })();
/* F32-15: без персонажей — нет кнопки заметок; заметки без персонажа не открываются */
(function(){ const _o=openNotes; openNotes=function(){ if(!C){ toast('Сначала создайте или импортируйте персонажа'); return; } return _o.apply(this,arguments); }; const _s=start; start=function(){ const r=_s.apply(this,arguments); try{ if(!C&&$('fab')) $('fab').style.display='none'; }catch(e){} return r; }; })();
/* ================= Р3, круг 26 (findings_32/33, таблица К в k_requests.md) ================= */
/* F32-8: механика магпредметов по точным названиям каталога (старые/английские имена — синонимы). Предмет с настройкой действует при отметке, без настройки — пока он в списке (attAct). */
const MIX2=[
 {rx:/^мантия звёзд|robe of stars/i,save:1},
 {rx:/^доспех уязвимости|armor of vulnerability/i,vulArm:1}, /* ПА-11 */
 {rx:/^топор берсерка|berserker axe/i,hpLvl:1,info:'Проклятие: при уроне от врага — спасбросок Мудрости Сл 15, при провале — боевое безумие: каждый ход атакуете ближайшее существо, пока рядом есть кого атаковать'}, /* ПА-11 */
 {rx:/^скарабей защиты|scarab of protection/i,ac:1,info:'спасброски от заклинаний — с преимуществом'},
 {rx:/^мантия сопротивления заклинаниям|robe of spell resistance/i,info:'спасброски от заклинаний — с преимуществом'},
 {rx:/^кольцо искренности|ring of (?:truth telling|candor)/i,skill:{insight:5}},
 {rx:/^очи обмана|eyes of deceit/i,skill:{deception:5}}, /* ГЛ-2 */
 /* круг 52: сверка каталога — постоянное и условное */
 {rx:/^молот грома|hammer of thunderbolts/i,gs:1,info:'с «Поясом силы великана» или «Рукавицами силы огра»: Сила от них на 4 больше, до 30 (считается само)'},
 {rx:/^сапоги ходьбы и прыжков|boots of striding/i,info:'Скорость не меньше 30 футов, вес и тяжёлый доспех её не снижают; раз в ход прыжок до 30 футов за 10 футов перемещения'},
 {rx:/^театральная программка|thespian.s playbill/i,info:'к проверкам Интеллекта действием «Изучение» прибавляйте модификатор Харизмы (не меньше +1)'},
 {rx:/^защитник$|^defender$/i,info:'в свой ход при первой атаке часть бонуса +3 можно перенести в КЗ — до начала следующего хода'},
 {rx:/^жезл величественной мощи|rod of lordly might/i,info:'в форме тарана: +10 к проверкам Силы (Атлетика), чтобы ломать двери и преграды'},
 {rx:/^медальон затягивающихся ран|periapt of wound closure/i,info:'лечение костями хитов удваивается'},
 {rx:/^книга превозносимых деяний|book of exalted deeds/i,info:'после 80 часов чтения Мудрость +2, не выше 24, — один раз; впишите в базовое значение сами'},
 {rx:/^мантия тэйского мага/i,atk:1,dc:1},
 {rx:/^талисман чистого добра|talisman of pure good/i,atk:2},
 {rx:/^талисман абсолютного зла|talisman of ultimate evil/i,atk:2},
 {rx:/^посох леса|staff of the woodlands/i,atk:2},
 {rx:/^мантия глаз|robe of eyes/i,dv:120,ts:120,info:'преимущество на проверки Мудрости (Восприятие), полагающиеся на зрение'},
 {rx:/^заполярные сапоги|boots of the winterlands/i,res:['холод']},
 {rx:/^посох огня|staff of fire/i,res:['огонь']},
 {rx:/^посох мороза|staff of frost/i,res:['холод']},
 {rx:/^плащ паука|cloak of the arachnida/i,res:['яд'],climb:'w'},
 {rx:/^посох эгиды духов/i,res:['некротическая энергия']},
 {rx:/^кольцо плавания|ring of swimming/i,swim:40},
 {rx:/^туфли паука|slippers of spider climbing/i,climb:'w'},
 {rx:/^перчатки плавания и лазания|gloves of swimming and climbing/i,climb:'w',swim:'w',info:'+5 к Атлетике при лазании и плавании'},
 {rx:/^кольцо командования элементалями \(огонь\)|ring of fire elemental command/i,imm:['огонь']},
 {rx:/^кольцо командования элементалями \(воздух\)|ring of air elemental command/i,res:['электричество'],fly:'w'},
 {rx:/^кольцо командования элементалями \(земля\)|ring of earth elemental command/i,res:['кислота']},
 {rx:/^кольцо командования элементалями \(вода\)|ring of water elemental command/i,swim:60,info:'дыхание под водой'},
 /* Р8 к36, К24-2 (DMG 2024). init — преимущество на инициативу, chk — преимущество на проверки характеристики, sk — навыка, fist — бонус безоружного удара, drag — вид дракона в названии */
 {rx:/^доспех неуязвимости|armor of invulnerability/i,res:['дробящий','колющий','рубящий'],info:'раз в сутки действием «Магия» на 10 минут — вместо сопротивления иммунитет к дробящему, колющему и рубящему урону'},
 {rx:/^кольчуга ифритов|efreeti chain/i,imm:['огонь']},
 {rx:/^доспех из драконьей чешуи|dragon scale mail/i,drag:1,info:'спасброски от дыхания драконов — с преимуществом'},
 {rx:/^доспех моряка|mariner.s armor/i,swim:'w'},
 {rx:/^демонический доспех|demon armor/i,info:'проклятие: помеха на атаки по демонам и на спасброски от их заклинаний и умений'},
 {rx:/^жезл бдительности|rod of alertness/i,init:1,info:'преимущество на проверки Мудрости (Восприятие); раз в сутки воткнуть в землю — на 10 минут в ярком свете вам и союзникам +1 к КЗ и спасброскам'},
 {rx:/^камень айун \(осведомлённость\)|ioun stone \(awareness\)/i,init:1,info:'преимущество на проверки Мудрости (Восприятие)'},
 {rx:/^кольцо отражения заклинаний|ring of spell turning/i,info:'спасброски от заклинаний — с преимуществом'},
 {rx:/^щит ограждения от заклятий|spellguard shield/i,info:'спасброски от заклинаний и магии — с преимуществом; атаки заклинаниями по вам — с помехой'},
 {rx:/^щит притягивания снарядов|shield of missile attraction/i,info:'сопротивление урону от атак дальнобойным оружием'},
 {rx:/^ловящий стрелы щит|arrow-catching shield/i,info:'+2 к КЗ против дальнобойных атак (сверх щита)'},
 {rx:/^клинок удачи|luck blade/i,save:1},
 {rx:/^святой мститель|holy avenger/i,info:'клинок в руке: вам и союзникам в 10 футах — преимущество на спасброски от заклинаний и магии (с 17 уровня паладина — 30 футов)'},
 {rx:/^алмазный посох|diamond staff/i,sk:['arcana']},
 {rx:/^чёрный клинок|blackrazor/i,imm:['Испуганный','Очарованный'],bs:30}, /* К24-2: сверено с next.dnd.su */
 {rx:/^медальон защиты от яда|periapt of proof against poison/i,imm:['яд','Отравленный']},
 {rx:/^медальон здоровья|periapt of health/i,info:'спасброски от отравления — с преимуществом'},
 {rx:/^ожерелье адаптации|necklace of adaptation/i,info:'спасброски от отравления — с преимуществом'},
 {rx:/^плащ ската|cloak of the manta ray/i,swim:60,info:'дыхание под водой'},
 {rx:/^плащ летучей мыши|cloak of the bat/i,info:'преимущество на проверки Ловкости (Скрытность); в тусклом свете и темноте — полёт 40 футов'},
 {rx:/^очки детального зрения|eyes of minute seeing/i,info:'вблизи (1 фут): преимущество на проверки Интеллекта (Расследование)'},
 {rx:/^обмотки безоружной мощи|wraps of unarmed power/i,fist:1},
 /* к38, К24-2: постоянное и то, о чём легко забыть в бою */
 {rx:/^щит часового|sentinel shield/i,init:1,shield:1,info:'пока щит в руке: преимущество на инициативу и проверки Мудрости (Восприятие)'} /* Р43-1 */,
 {rx:/^шлем осведомлённости|helm of awareness/i,init:1},
 {rx:/^оружие предупреждения|weapon of warning/i,init:1,info:'вы и союзники в 30 футах просыпаетесь в начале боя (кроме магического сна)'},
 {rx:/^морозный клинок|frost brand/i,res:['огонь']},
 {rx:/^шлем блеска|helm of brilliance/i,res:['огонь']},
 {rx:/^волшебная палочка оркуса|wand of orcus/i,ac:3},
 {rx:/^посох акробата|quarterstaff of the acrobat/i,info:'в руках — преимущество на проверки Ловкости (Акробатика); в форме боевого посоха реакцией +5 к КЗ против попавшей атаки, раз до короткого или долгого отдыха'},
 {rx:/^живой щит|animated shield/i,info:'бонусным действием на 1 минуту щит летает рядом: +2 к КЗ без рук'},
 {rx:/^помело полёта|broom of flying/i,info:'верхом на помеле: скорость полёта 50 футов (с грузом больше 200 фунтов — 30)'},
 {rx:/^крылатые сапоги|winged boots/i,info:'за 1 заряд — скорость полёта 30 футов на 1 час: эффект «Крылатые сапоги» в «Состояниях»'},
 /* Р12 к40, К24-2 */
 {rx:/^крылья полёта|wings of flying/i,info:'действием «Магия» плащ на 1 час становится крыльями: скорость полёта 60 футов (эффект «Крылья полёта» в «Состояниях»); снова — через 1к12 часов'},
 {rx:/^волна$|^wave$/i,init:1,info:'под водой можно дышать'},
 {rx:/^меч каса|sword of kas/i,info:'к броску инициативы добавляйте 1к10; преимущество не даёт'},
 {rx:/^чёрная погибель|ebonbane/i,info:'пока меч в руке, спасброски от заклинаний и магии — с преимуществом'},
 {rx:/^эльфийская кольчуга|elven chain/i,info:'владение этой кольчугой есть всегда'},
 {rx:/^доспех трамонтаны/i,info:'снег, лёд и камни не замедляют'},
 {rx:/^камень айун \(поглощение\)|ioun stone \(absorption\)/i,info:'реакцией отменить нацеленное только на вас заклинание 4 круга или ниже; всего поглощает 20 кругов — счёт ведите сами'},
 {rx:/^камень айун \(большое поглощение\)|ioun stone \(greater absorption\)/i,info:'реакцией отменить нацеленное только на вас заклинание 8 круга или ниже; всего поглощает 50 кругов — счёт ведите сами'},
 {rx:/^камень айун \(регенерация\)|ioun stone \(regeneration\)/i,info:'15 хитов в конце каждого часа, если есть хотя бы 1 хит, — добавляйте лечением'},
 {rx:/^камень айун \(резерв\)|ioun stone \(reserve\)/i,info:'хранит заклинания, всего до 4 кругов; что внутри — записывайте в примечании предмета'},
 {rx:/^камень айун \(питание\)|ioun stone \(sustenance\)/i,info:'еда и питьё не нужны'}];
const MIX2_C=new Map(); /* название → строки таблицы */
function mix2(){ if(!C) return []; const L=[]; (C.d.attunementsList||[]).forEach(a=>{ if(!a.value||!attAct(a)) return; const v=String(a.value).trim(); let M=MIX2_C.get(v); if(!M){ M=MIX2.filter(m=>m.rx.test(v)); MIX2_C.set(v,M); } M.forEach(m=>{ if(!L.some(x=>x.m===m)) L.push({m,n:v}); }); }); return L; }
/* круг 52, «Молот грома»: +4 к Силе, которую дают пояс или рукавицы (до 30) */
const GS_RX=/пояс силы .*великана|(?:перчатки|рукавицы) силы огра/i, gsBelt=()=>(C?.d.attunementsList||[]).filter(x=>x.value&&GS_RX.test(x.value)&&attAct(x)).map(x=>SET_ITEMS.find(y=>y[0].test(x.value))).filter(Boolean).map(f=>f[2]);
function gsHam(){ return mix2().find(x=>x.m.gs&&!itOff(x.n,'stat'))||null; }
(function(){ const _i=itemSet; itemSet=function(a){ const v=_i.apply(this,arguments); if(a!=='str'||!C) return v; const b=gsBelt(); return b.length&&gsHam()?Math.max(v,Math.min(30,Math.max(...b)+4)):v; };
  const _w=scoreWhy; scoreWhy=function(a){ const r=_w.apply(this,arguments); if(a==='str'){ const b=gsBelt(), h=b.length&&gsHam(); if(h) r.push([h.n+' — предмет','становится '+Math.min(30,Math.max(...b)+4)]); } return r; }; })();
(function(){ const _s=mixSave; mixSave=function(a){ return _s.apply(this,arguments)+mix2().reduce((t,x)=>t+(itOff(x.n,'save',a)?0:x.m.save||0),0); }; })();
(function(){ const _a=mixAc; mixAc=function(){ return _a.apply(this,arguments)+mix2().reduce((t,x)=>t+(itOff(x.n,'ac')?0:x.m.ac||0),0); }; })();
(function(){ const _k=mixSkill; mixSkill=function(k){ return _k.apply(this,arguments)+mix2().reduce((t,x)=>t+(itOff(x.n,'skill')?0:(x.m.skill||{})[k]||0),0); }; })();
(function(){ const _f=focusB; focusB=function(kind){ const r=_f.apply(this,arguments); try{ const L=mix2().filter(x=>(x.m.atk&&!itOff(x.n,'atk'))||(x.m.dc&&!itOff(x.n,'dc'))); if(!L.length) return r; if(kind==='why') return [r,...L.map(x=>x.n)].filter(Boolean).join(', '); return r+L.reduce((t,x)=>t+(itOff(x.n,kind)?0:kind==='atk'?(x.m.atk||0):kind==='dc'?(x.m.dc||0):0),0); }catch(e){ return r; } }; })();
(function(){ const _r=rsAuto; rsAuto=function(){ const R=_r.apply(this,arguments); try{ const add=(t,k,src,note)=>{ if(!R.some(x=>x.t===t&&x.k===k&&x.src===src)) R.push({t,k,src,note:note||''}); };
  mix2().forEach(x=>{ if(x.m.vulArm){ const t=rsType(x.n), P=['дробящий','колющий','рубящий']; if(P.includes(t)){ add(t,'res',x.n); P.filter(y=>y!==t).forEach(y=>add(y,'vul',x.n,'проклятие')); } else { add('один вид: дробящий, колющий или рубящий','res',x.n,'укажите вид в названии, например «Доспех уязвимости (рубящий)»'); add('два других вида из дробящего, колющего, рубящего','vul',x.n,'проклятие'); } }
    (x.m.res||[]).forEach(t=>add(t,'res',x.n)); (x.m.imm||[]).forEach(t=>add(t,'imm',x.n)); if(x.m.info) add(x.m.info,'info',x.n); });
  /* F34-3: «Доспех сопротивления (огонь)» из настройки и из доспеха — одна строка */
  const seen=new Set(); for(let i=R.length-1;i>=0;i--){ const k=R[i].t+'|'+R[i].k+'|'+String(R[i].src).replace(/\s*\(.*\)$/,'').toLowerCase(); if(seen.has(k)) R.splice(i,1); else seen.add(k); } }catch(e){} return R; }; })();
(function(){ const _s=senses; senses=function(){ const R=_s.apply(this,arguments); try{ mix2().forEach(x=>{ if(x.m.dv){ const d=R.find(r=>r.k==='dv'); if(d&&d.v<x.m.dv){ d.v=x.m.dv; d.src.push([x.n,'тёмное зрение '+ftN(x.m.dv)]); } }
  if(x.m.bs){ let b=R.find(r=>r.k==='bs'); if(!b){ b={k:'bs',n:'Слепое зрение',v:0,src:[]}; R.push(b); } if(b.v<x.m.bs) b.v=x.m.bs; b.src.push([x.n,ftN(x.m.bs)]); }
  if(x.m.ts){ let t=R.find(r=>r.k==='ts'); if(!t){ t={k:'ts',n:'Истинное зрение',v:0,src:[]}; R.push(t); } if(t.v<x.m.ts) t.v=x.m.ts; t.src.push([x.n,ftN(x.m.ts)]); } }); }catch(e){} return R; }; })();
(function(){ const _s=fxSpeeds; fxSpeeds=function(){ const L=_s.apply(this,arguments); try{ const w=speed(); const nm={climb:'лазание',swim:'плавание',fly:'полёт'};
  mix2().forEach(x=>['climb','swim','fly'].forEach(k=>{ if(!x.m[k]) return; const v=x.m[k]==='w'?w:(w===0?0:x.m[k]); const e=L.find(y=>y[0]===nm[k]); if(e){ if(v>e[1]){ e[1]=v; e[2]=x.n; } } else L.push([nm[k],v,x.n+(k==='fly'?', парение':'')+(w===0?'; скорость 0 — не действует':'')]); })); }catch(e){} return L; }; })();
(function(){ const _o=openSpeed; openSpeed=function(){ const r=_o.apply(this,arguments); try{ const n=$('sheetBody').querySelector('.bignum+.note'); if(n) n.innerHTML=n.innerHTML.replace(/плаваниеа/g,'плавания'); }catch(e){} return r; }; })();
/* F32-11/12: заряды магпредмета — один путь для обоих справочников; восстановление «на рассвете» по формуле предмета, а не полным долгим отдыхом */
function magText(n){ let d=''; try{ const x=typeof CATX!=='undefined'&&CATX.byName?CATX.byName[n]:null; if(x) d=(x.d||'')+'\n'+(x.t||''); }catch(e){} if(!d){ const m=(typeof MAGIC_ITEMS!=='undefined'?MAGIC_ITEMS:[]).find(y=>y[0]===n); if(m) d=m[3]||''; } return d; }
function magCharges(n){ const d=magText(n); const ch=d.match(/(\d+)\s*заряд/i); if(!ch) return null; const dw=d.match(/\(\s*(\d*к\d+(?:\s*[+−-]\s*\d+)?)\s*(?:заряд\w*\s*)?на рассвете\s*\)|восстанавливает\s+(?:ежедневно\s+)?(\d*к\d+(?:\s*[+−-]\s*\d+)?|\d+)\s+(?:израсходованн\w+\s+)?заряд\w*[^.]*?рассвет|(\d*к\d+(?:\s*[+−-]\s*\d+)?)\s+(?:израсходованн\w+\s+)?заряд\w*[^.]{0,40}рассвет/i);
  return {max:+ch[1],dawn:dw?(dw[1]||dw[2]||dw[3]).replace(/\s+/g,''):(/рассвет/i.test(d)?'?':'')}; }
const magResId=n=>'resource:item:'+String(n).toLowerCase().replace(/[^a-zа-яё0-9]+/gi,'-');
function magChargesAdd(n){ const c=magCharges(n); if(!c) return ''; const id=magResId(n); C.d.resources=C.d.resources||{}; const k=resKey(C.d,id); if(C.d.resources[k]&&!C.d.resources[k].isDeleted) return ''; C.d.resources[k]={id,name:'Заряды: '+n,max:c.max,current:c.max,isShortRest:false,isLongRest:false,icon:'long-rest',location:'equipment',isDeleted:false}; return ' · заряды в «Ресурсах»'+(c.dawn?' (на рассвете: '+c.dawn+')':''); }
function magChargesDel(n){ const R=C.d.resources||{}; const id=resKey(C.d,magResId(n)); if(R[id]){ delete R[id]; return true; } return false; }
const MAG_CONS=x=>/зелье|свиток|боеприпас/i.test((x&&x.k)||'')||/^(зелье|свиток)/i.test((x&&x.n)||'');
(function(){ const _m=addMagCat; addMagCat=function(n){ const x=magCatList().find(y=>y.n===n)||{n}; if(MAG_CONS(x)) return _m.apply(this,arguments);
  const L=C.d.attunementsList=C.d.attunementsList||[]; if(L.some(a=>a.value===n)){ toast('«'+esc(n)+'» уже есть в «Магических предметах»'); return; } const need=/настройк/i.test(x.a||'');
  L.push({id:'attunement-'+Date.now(),value:n,checked:false}); const ex=magChargesAdd(n);
  try{ C.ui.loot=C.ui.loot||[]; if(!C.ui.loot.some(y=>y.n===n)){ const m=(typeof MAGIC_ITEMS!=='undefined'?MAGIC_ITEMS:[]).find(y=>y[0]===n); C.ui.loot.push({n,qty:1,price:x.c!=null?String(x.c):'',ptype:'unit',note:m?m[1]+' · '+m[2]+'. '+m[3]:'Магический предмет'+(x.r?' · '+x.r:'')}); } }catch(e){} /* предмет лежит в «Сокровищах» и настраивается в «Магических предметах»; убрать из сокровищ — lootMagGone */ save(); renderItems(); if(typeof renderFight==='function') renderFight(); applyCollapse();
  try{ if(typeof magPlusOf==='function'&&magPlusOf(n)) setTimeout(()=>magPick(n),50); else if(typeof focPlusOf==='function'&&focPlusOf(n)) setTimeout(()=>focPick(n),50); }catch(e){}
  toast('Добавлено в «Магические предметы»: '+esc(n)+ex+(need?'<br>Нужна '+esc(x.a)+' — отметьте ✔, когда настроитесь':/^(мифри|адамантиновый доспех)/i.test(n)?'<br>Настройка не нужна. Если он надет, отметьте материал в окне «Класс защиты»':'<br>Настройка не нужна — свойства уже действуют'),6000); }; })();
/* справочник предметов (ref.js) для магпредмета — тот же путь, что и справочник магпредметов */
(function(){ const _a=addCatItem; addCatItem=function(n){ try{ if(!Object.values(ITEMS).flat().some(y=>y[0]===n)){ const x=magCatList().find(y=>y.n===n)||((typeof MAGIC_ITEMS!=='undefined'?MAGIC_ITEMS:[]).find(y=>y[0]===n)?{n,k:(MAGIC_ITEMS.find(y=>y[0]===n)||[])[2]||''}:null); if(x&&!MAG_CONS(x)) return addMagCat(n); } }catch(e){} return _a.apply(this,arguments); }; })();
/* F32-10: «Сокровища» → 0 или продано, а предмет ещё в «Магических предметах» — спросить */
function lootMagGone(n){ const L=C.d.attunementsList||[]; const i=L.findIndex(a=>a.value===n); if(i<0) return; const u=UNDO1&&UNDO1.id===C.id&&Date.now()-UNDO1.t<200?UNDO1:null; /* «Вернуть» возвращает и сокровище, и предмет */ askThen('«'+n+'» больше нет в «Предметах и сокровищах». Убрать его и из «Магических предметов» (и заряды)?',()=>attGone(L.find(a=>a.value===n),u),{yes:'Убрать',no:'Оставить'}); }
(function(){ const _l=lootStep; lootStep=function(i,d){ const x=(C.ui.loot||[])[i]; const n=x&&x.n; const r=_l.apply(this,arguments); try{ if(n&&!(C.ui.loot||[]).some(y=>y.n===n)) lootMagGone(n); }catch(e){} return r; };
  const _s=doSell; doSell=function(){ const S=window._sell, x=(C.ui.loot||[])[S&&S.i]; const n=x&&x.n; const r=_s.apply(this,arguments); try{ if(n&&!(C.ui.loot||[]).some(y=>y.n===n)) lootMagGone(n); }catch(e){} return r; }; })();
/* F32-11: долгий отдых не наполняет заряды предметов (старые ресурсы с isLongRest переводятся); после отдыха — окно «Рассвет» */
(function(){ const _r=rest; rest=function(k){ const D=[]; try{ if(k==='l'&&C){ Object.values(C.d.resources||{}).forEach(x=>{ if(!x||x.isDeleted||!/^resource:item:/.test(x.id||'')) return; const n=String(x.name||'').replace(/^Заряды:\s*/,''); const c=magCharges(n); if(c&&c.dawn){ x.isLongRest=false; D.push({x,n,f:c.dawn,cur:x.current}); } }); } }catch(e){}
  const r=_r.apply(this,arguments); try{ D.forEach(d=>{ d.x.current=d.cur; }); if(D.length) save(); const need=D.filter(d=>(+d.x.current||0)<(+d.x.max||0)); if(need.length) setTimeout(()=>toast('<b>Рассвет</b>Заряды предметов восстанавливаются по своим правилам: '+need.map(d=>esc(d.n)+' — '+esc(d.f==='?'?'см. описание':d.f)).join('; ')+'<br><button class="btn" style="margin-top:6px" onclick="dawnSheet()">Восстановить</button>',9000),300); }catch(e){} return r; }; })();
function dawnSheet(){ const L=Object.values(C.d.resources||{}).filter(x=>x&&!x.isDeleted&&/^resource:item:/.test(x.id||'')); openSheet('<h3>Рассвет: заряды предметов</h3>'+(L.length?L.map(x=>{ const n=String(x.name||'').replace(/^Заряды:\s*/,''); const c=magCharges(n)||{}; return '<div class="card res"><div class="t"><b>'+esc(n)+'</b><small>'+(+x.current||0)+' / '+(+x.max||0)+(c.dawn&&c.dawn!=='?'?' · на рассвете '+esc(c.dawn):'')+'</small></div>'+(c.dawn&&c.dawn!=='?'?'<button class="btn" onclick="dawnRoll(\''+jsq(resK(x))+'\')">Бросить</button>':'')+'</div>'; }).join(''):'<div class="empty">Предметов с зарядами нет.</div>')+'<div class="note">Можно и вручную: «+» у ресурса на вкладке «Бой».</div>'); }
function dawnRoll(id){ const x=resOf(id); if(!x) return; const n=String(x.name||'').replace(/^Заряды:\s*/,''); const f=(magCharges(n)||{}).dawn||''; const m=f.match(/^(\d*)к(\d+)(?:([+−-])(\d+))?$/); let v=+f||0; if(m){ v=0; for(let i=0;i<(+m[1]||1);i++) v+=1+Math.floor(Math.random()*+m[2]); if(m[3]) v+=(m[3]==='+'?1:-1)*+m[4]; }
  const was=+x.current||0; x.current=Math.min(+x.max||0,was+Math.max(0,v)); save(); renderFight&&renderFight(); applyCollapse(); dawnSheet(); toast(esc(n)+': '+f+' = '+v+' → '+x.current+' / '+esc(x.max)); }
/* F33-5: удаление без подтверждения (заклинание из списка, своё сопротивление, предмет «−» до 0) — тост «Вернуть» */
let UNDO1=null;
function undoSnap(){ if(!C) return; UNDO1={id:C.id,d:JSON.stringify(C.d),ui:JSON.stringify(C.ui),sp:JSON.stringify(C.lss&&C.lss.spells||{}),t:Date.now()}; }
function undoDo(){ const u=UNDO1; UNDO1=null; if(!u||!C||C.id!==u.id) return toast('Вернуть уже нельзя'); C.d=JSON.parse(u.d); C.ui=JSON.parse(u.ui); if(C.lss) C.lss.spells=JSON.parse(u.sp); save(); render(); try{ if($('sheet').classList.contains('show')&&/Набор заклинаний/.test(sheetTitle())) openSpellEdit(); }catch(e){} toast('Возвращено'); }
const undoBtn=()=>'<br><button class="btn" style="margin-top:6px" onclick="undoDo()">Вернуть</button>';
(function(){ const _r=removeSpell; removeSpell=function(id){ undoSnap(); const n=(()=>{ try{ return spell(id).n; }catch(e){ return ''; } })(); const r=_r.apply(this,arguments); toast('Убрано из списка: «'+esc(n)+'»'+undoBtn(),6000); return r; };
  const _s=rsDel; rsDel=function(i){ const x=(C.ui.resMan||[])[i]; undoSnap(); const r=_s.apply(this,arguments); toast('Удалено: '+esc(x&&(x.t||x.n)||'запись')+undoBtn(),6000); return r; };
  const _g=gearQty; gearQty=function(gi,i,d){ const x=C.ui.gear[gi]?.items?.[i]; const last=x&&(+x.qty||0)+d<=0; if(last) undoSnap(); const r=_g.apply(this,arguments); if(last) toast('«'+esc(x.n)+'» — закончилось, убрано'+undoBtn(),6000); return r; };
  const _l=lootStep; lootStep=function(i,d){ const x=(C.ui.loot||[])[i]; const last=x&&x.qty!=null&&(+x.qty||1)+d<=0; if(last) undoSnap(); const r=_l.apply(this,arguments); if(last&&!(C.ui.loot||[]).includes(x)) toast('«'+esc(x.n)+'» закончились — убрано'+undoBtn(),6000); /* F33-5: «Вернуть» и из окна */ return r; }; })();
/* F31-2 (F34): повторное нажатие «Концентрации» в окне эффектов — как ✕: снимает и её заклинание */
(function(){ const _a=addFx; addFx=function(n){ try{ if(n==='Концентрация'&&(C.ui.fx||[]).some(f=>f[0]==='Концентрация')){ fxConcX(); if($('sheet').classList.contains('show')&&/Состояния и эффекты/.test(sheetTitle())) openFx(); return; } }catch(e){} return _a.apply(this,arguments); }; })();
/* F31-12: «Помощь союзника» — на одну проверку или атаку, не на инициативу */
(function(){ const _i=initTag; initTag=function(){ let r=_i.apply(this,arguments); try{ if(r&&r.adv.some(x=>/^Помощь союзника/.test(x))){ const adv=r.adv.filter(x=>!/^Помощь союзника/.test(x)); if(!adv.length&&!r.dis.length) return null; r={adv,dis:r.dis,t:adv.length&&r.dis.length?'обычно':adv.length?'преим.':'помеха'}; } }catch(e){} return r; }; })();
/* Р3, ПБ3-3: подкласс любого класса персонажа (основного или второго); преимущество на инициативу — Дикий инстинкт (варвар 7+) и Убийца (плут 3+) */
function subOf(k){ if(!C) return ''; if(cls()===k) return typeof luSubKey==='function'?luSubKey():''; return ((C.ui.mc||[]).find(m=>m.k===k)||{}).sub||''; }
(function(){ const _i=initTag; initTag=function(){ let r=_i.apply(this,arguments); try{ const add=[]; if(lvOf('barbarian')>=7) add.push('Дикий инстинкт (варвар)'); if(lvOf('rogue')>=3&&subOf('rogue')==='assassin') add.push('Убийца'); const nw=add.filter(x=>!(r&&r.adv.includes(x))); if(nw.length){ const adv=(r?r.adv:[]).concat(nw), dis=r?r.dis:[]; r={adv,dis,t:adv.length&&dis.length?'обычно':adv.length?'преим.':'помеха'}; } }catch(e){} return r; }; })();
/* Р3, ПВ2-10: атака второй рукой лёгким оружием (PHB 2024, свойство «Лёгкое») */
(function(){ const _b=baRows; baRows=function(){ let h=_b.apply(this,arguments); try{ const W=(C.d.weaponsList||[]).filter(w=>{ const c=typeof wCat==='function'?wCat(w):null; return c?/лёгк/i.test(c[3]||''):/лёгк/i.test(w.notes?.value||''); }); const nk=typeof luHasFeat==='function'&&luHasFeat('Мастер боя двумя оружиями');
    /* Р4: нужно второе оружие — два лёгких (или 2+ одинаковых в снаряжении); с «Мастером боя двумя оружиями» второе — любое одноручное рукопашное */
    const wn=w=>String(w.name?.value||'').replace(/\s*\+\d+$/,'').trim().toLowerCase(); const gq=n=>{ let q=0; (C.ui.gear||[]).forEach(g=>(g.items||[]).forEach(x=>{ if(String(x.n||'').trim().toLowerCase()===n) q+=x.qty==null?1:(+x.qty||0); })); return q; };
    const two=W.length>=2||W.some(w=>gq(wn(w))>=2)||(nk&&W.length>=1&&(C.d.weaponsList||[]).some(w=>{ if(W.includes(w)) return false; const c=typeof wCat==='function'?wCat(w):null; return !!c&&!/боеприпас|двуручн/i.test(String(c[3]||'')); }));
    if(W.length&&two&&!(typeof wildForm==='function'&&wildForm())){ /* ПГ6-10: в Диком облике оружия в руках нет */ const tw=typeof luHasFeat==='function'&&(luHasFeat('Сражение двумя оружиями')||luHasFeat('Боевой стиль: Сражение двумя оружиями'));
    const row='<div class="row" style="gap:6px;align-items:flex-start;margin:5px 0"><span style="flex:1"><b>Атака второй рукой</b><br><small class="muted">'+esc('После действия «Атака» лёгким оружием ('+W.map(w=>w.name?.value||'оружие').slice(0,3).join(', ')+') — атака другим лёгким оружием в другой руке. '+(tw?'Модификатор характеристики к урону добавляется (боевой стиль).':'Модификатор характеристики к урону не добавляется, если он не отрицательный.')+(nk?' Мастер боя двумя оружиями: второе оружие может быть не лёгким.':'')+((C.d.weaponsList||[]).some(w=>{ const c=typeof wCat==='function'&&wCat(w); return c&&c[6]==='Быстрое'&&wmHas(c); })?' Мастерство «Быстрое» позволяет сделать это частью действия «Атака».':''))+'</small></span></div>';
    h=h.replace('<div class="lvl-h">Бонусные действия</div>','<div class="lvl-h">Бонусные действия</div>'+row); if(h.indexOf(row)>=0) h=h.replace(/(<div class="lvl-h">Бонусные действия<\/div>[\s\S]*?)<div class="empty">Нет\.[^<]*<\/div>/,'$1'); } }catch(e){} return h; }; })();
/* Р43-2, F55-1: предел ресурса зависит от характеристики и изменился — потраченное остаётся потраченным: показано max(0, предел − потрачено).
   Прежний предел помнится у самого объекта ресурса (RHB, в памяти: откат, импорт и загрузка дают новые объекты — сравнивать там нечего).
   C.ui.resHold хранит только то, что не помещается в показанное: {o} — потрачено сверх нынешнего предела; {c,now} — скрытый запас c−now: у пулов «хитов» (Магическая защита) и у записей v67.
   Пока предел не изменился, остаток не меняется никогда. */
const RHB=new WeakMap(), rhAb=x=>/\[(STR|DEX|CON|INT|WIS|CHA)\]/.test(String(x.maxExpr||''))&&(x.max==null||x.max==='');
function resHoldSync(){ if(!C) return 0; let ch=0; const R=C.d.resources||{}, H=C.ui.resHold||{}; const put=(id,v)=>{ if(v) H[id]=v; else if(Object.hasOwn(H,id)) delete H[id]; else return; ch=1; };
  Object.keys(H).forEach(id=>{ const r=resOf(id); if(!r||r.isDeleted||!rhAb(r)) put(id,null); });
  Object.values(R).forEach(x=>{ if(!x||typeof x!=='object'||x.isDeleted||rmaxQ(x)==null) return; const m=rmax(x); if(!isFinite(m)||m<0) return; const e=String(x.maxExpr||''), P=RHB.get(x), was=rhAb(x)&&P&&P.e===e&&P.m!==m?P.m:null; RHB.set(x,{e,m}); if(x.current==null||x.current===''||isNaN(+x.current)) return;
    const cur=+x.current, xk=resK(x), h=Object.hasOwn(H,xk)?H[xk]:null, set=v=>{ if(v!==cur){ if(!P) fcPut(x,'current',v); else x.current=v; ch=1; } }; /* круг 48: в файле остаток больше предела — на листе предел, а в выгрузке, пока ресурс не трогали, прежнее число */
    if(was==null){ if(cur>m){ set(m); if(rhAb(x)&&!h) put(xk,{c:cur,now:m}); } return; }
    if(h&&h.o==null||/\[LVL\]/.test(e)){ const all=cur+(h?Math.max(0,h.c-h.now):0), v=Math.min(m,all); set(v); put(xk,all>v?{c:all,now:v}:null); return; }
    const s=Math.max(0,was-cur)+(h?h.o:0); set(Math.max(0,m-s)); put(xk,s>m?{o:s-m}:null); });
  if(Object.keys(H).length) C.ui.resHold=H; else delete C.ui.resHold; return ch; }
/* отдых возвращает ресурс целиком — потраченное сверх сниженного предела тоже забыто */
(function(){ const _r=rest; rest=function(k){ try{ const H=C?.ui?.resHold; if(H) Object.keys(H).forEach(id=>{ const r=resOf(id); if(H[id]?.o!=null&&r&&(k==='l'||r.isShortRest&&!(+r.shortRestRegain||r.srOne))) delete H[id]; }); }catch(e){} return _r.apply(this,arguments); }; })();
(function(){ if(typeof abwBase!=='function') return; const _b=abwBase; abwBase=function(){ const r=_b.apply(this,arguments); try{ if(resHoldSync()){ save(); render(); applyCollapse(); } }catch(e){} return r; }; })();
/* Р4, ПВ2-13: скорость полёта/плавания/лазания из эффектов и предметов — в шапке под скоростью */
(function(){ const _h=renderHeader; renderHeader=function(){ const r=_h.apply(this,arguments); try{ const hs=$('hSpeed'), st=hs&&hs.parentElement; if(!st) return r; let e=$('hSpd2'); const S=(typeof fxSpeeds==='function'?fxSpeeds():[]).filter(x=>x[1]>0); const fl=S.find(x=>x[0]==='полёт')||S[0];
  if(!fl){ if(e) e.remove(); return r; } if(!e){ e=document.createElement('small'); e.id='hSpd2'; e.className='spd2'; st.appendChild(e); } e.textContent=fl[0]+' '+fl[1]; e.title=S.map(x=>'Скорость '+x[0]+': '+x[1]+' футов ('+x[2]+')').join('\n'); }catch(e){} return r; }; })();
/* Р4, ПБ3-6: после повышения уровня ресурсы с формулой (бонус владения, уровень…) получают прирост максимума, как классовые */
(function(){ if(typeof luApply!=='function') return; const _a=luApply; luApply=function(){ const id=C&&C.id, B={}; try{ Object.values(C.d.resources||{}).forEach(r=>{ if(r&&!r.isDeleted&&r.maxExpr&&r.current!=null&&r.current!=='') B[resK(r)]=[rmax(r),+r.current]; }); }catch(e){}
  const res=_a.apply(this,arguments); try{ if(C&&C.id===id){ let ch=0; Object.entries(B).forEach(([k,[m0,c0]])=>{ const r=resOf(k); if(!r||r.isDeleted||r.current==null||r.current===''||+r.current!==c0) return; const m1=rmax(r); if(m1>m0){ r.current=Math.min(m1,c0+(m1-m0)); ch=1; } }); if(ch){ save(); render(); } } }catch(e){} return res; }; })();
/* Р4, F41-1: ресурс не выше максимума после любого снижения характеристики/уровня (данные и показ) */
(function(){ const _r=render; render=function(){ try{ if(resHoldSync()) save(); }catch(e){} return _r.apply(this,arguments); }; })();
/* Р4, К26: Дар сопротивления энергии (2 вида на выбор), Круг моря 10 «Рождённый бурей» — в «Сопротивлениях» */
const BOON_RES_T=['кислота','холод','огонь','электричество','некротическая энергия','яд','психическая энергия','излучение','звук'];
function boonResPick(){ if(!C) return; const a=C.ui.boonRes||[]; openSheet('<h3>Дар сопротивления энергии</h3><div class="note">Выберите 2 вида урона — к ним у вас сопротивление. Можно поменять после долгого отдыха.</div><div class="pick">'+BOON_RES_T.map(t=>'<button class="'+(a.includes(t)?'on':'')+'" onclick="boonResTog(\''+t+'\')"><b>'+(a.includes(t)?ic('check','14px')+' ':'')+esc(t)+'</b></button>').join('')+'</div>'); }
function boonResTog(t){ const a=C.ui.boonRes=C.ui.boonRes||[]; const i=a.indexOf(t); if(i>=0) a.splice(i,1); else { if(a.length>=2) a.shift(); a.push(t); } if(!a.length) delete C.ui.boonRes; save(); render(); const y=$('sheet').scrollTop; boonResPick(); $('sheet').scrollTop=y; }
(function(){ const _r=rsAuto; rsAuto=function(){ const R=_r.apply(this,arguments); try{ const add=(t,k,src,note)=>{ if(!R.some(x=>x.t===t&&x.k===k&&x.src===src)) R.push({t,k,src,note:note||''}); };
  if(typeof luHasFeat==='function'&&luHasFeat('Дар сопротивления энергии')){ const a=C.ui.boonRes||[]; a.forEach(t=>add(t,'res','Дар сопротивления энергии')); if(a.length<2) add('выберите '+(2-a.length)+' '+(a.length?'вид':'вида')+' урона — кнопка ниже','info','Дар сопротивления энергии'); }
  if(typeof lvOf==='function'&&lvOf('druid')>=10&&typeof luSubKey==='function'&&(luSubKey()==='sea'||(C.ui.mc||[]).some(m=>m.k==='druid'&&m.sub==='sea'))) ['холод','электричество','звук'].forEach(t=>add(t,'res','Рождённый бурей (Круг моря 10)','пока активен «Гнев морей»'));
 }catch(e){} return R; }; })();
(function(){ if(typeof rsBlock!=='function') return; const _b=rsBlock; rsBlock=function(){ let h=_b.apply(this,arguments); try{ if(typeof luHasFeat==='function'&&luHasFeat('Дар сопротивления энергии')) h+='<button class="btn" style="width:100%;margin-top:6px" onclick="boonResPick()">Дар сопротивления энергии: '+((C.ui.boonRes||[]).length?esc(C.ui.boonRes.join(', '))+' — изменить':'выбрать 2 вида')+'</button>'; }catch(e){} return h; }; })();
(function(){ if(typeof luApply!=='function') return; const _a=luApply; luApply=function(){ const b=typeof LV!=='undefined'&&LV?LV.boon:''; const r=_a.apply(this,arguments); try{ if(b==='Дар сопротивления энергии'&&!(C.ui.boonRes||[]).length) setTimeout(boonResPick,700); }catch(e){} return r; }; })();
/* Р4, К26: «Посвящённый в магию», взятый второй раз — общий счётчик «без ячейки» на каждую черту без выбранного заклинания 1 круга */
function miGenSync(){ try{ const r=resOf(MI_RES); if(!r) return; const l1=g=>spell(g.id)?.l===1, M=miMap(), need=Math.max(0,M.B.filter(x=>!x.g.some(l1)).length-M.doubt.filter(l1).length); if(!M.B.length) return; if(!need){ r.isDeleted=true; return; }
  const was=r.isDeleted?0:(+r.max||1); if(r.isDeleted||+r.max!==need){ r.current=Math.min(need,(r.isDeleted?0:r.current==null||r.current===''?was:+r.current)+Math.max(0,need-was)); r.max=need; r.isDeleted=false; } }catch(e){ console.warn('miGen',e); } }
(function(){ if(typeof luFeatEffects!=='function') return; const _f=luFeatEffects; luFeatEffects=function(d,name){ const r=_f.apply(this,arguments); try{ if(/^Посвящённый в магию/.test(String(name))&&C&&C.d===d) miGenSync(); }catch(e){} return r; }; })();
/* Р4, К25 (K6): заклинания-эффекты на себя — имена = LSS; механика через FX_NUM (bsum), FX_ALIAS, rsAuto, fxRollMods */
(function(){ try{
  const NB=[['Щит','+5 к КЗ до начала вашего следующего хода (в том числе против вызвавшей атаки); «Волшебная стрела» не причиняет урона'],
    ['Защитные узы','+1 к КЗ и спасброскам, сопротивление всему урону; урон, который вы получаете, получает и заклинатель · 1 час'],
    ['Помощь','Заклинание «Помощь» [Aid], на dnd.su — «Подмога»: максимум и текущие хиты +5; ячейкой выше 2 круга — ещё +5 за каждый круг · 8 часов'],
    ['Защита от энергии','Сопротивление выбранному виду урона: кислота, холод, огонь, электричество или звук · концентрация, 1 час'],
    ['Каменная кожа','Сопротивление дробящему, колющему и рубящему урону · концентрация, 1 час'],
    ['Огненный щит (тёплый)','Сопротивление холоду; существо, попавшее по вам рукопашной атакой в 5 футах, получает 2к8 урона огнём · 10 минут'],
    ['Огненный щит (холодный)','Сопротивление огню; существо, попавшее по вам рукопашной атакой в 5 футах, получает 2к8 урона холодом · 10 минут'],
    ['Высшая невидимость','Состояние «Невидимый»; не заканчивается при атаке или заклинании · концентрация, 1 минута'],
    ['Светоч надежды','Преимущество на спасброски Мудрости и спасброски от смерти; лечение восстанавливает максимум хитов · концентрация, 1 минута'],
    ['Предвидение','Преимущество на броски атаки, проверки и спасброски; атаки по вам с помехой · 8 часов'],
    ['Защита от оружия','Атакующий вычитает 1к4 из броска атаки по вам · концентрация, 1 минута'],
    ['Сокрытие разума','Иммунитет к психическому урону и состоянию «Очарованный»; мысли не читаются, прорицание не находит · 24 часа'],
    ['Ночное зрение','Тёмное зрение 150 футов · 8 часов'],
    ['Волшебное оружие','Одно немагическое оружие: +1 к атаке и урону (+2 с ячейкой 4–5 круга, +3 — 6+) · 1 час'],
    ['Стихийное оружие','Одно немагическое оружие: +1 к атаке и +1к4 урона выбранного вида · концентрация, 1 час']];
  NB.forEach(b=>{ if(!BUFFS.some(x=>x[0]===b[0])) BUFFS.push(b); });
  ['Защита от энергии','Каменная кожа','Высшая невидимость','Светоч надежды','Защита от оружия','Стихийное оружие'].forEach(n=>{ if(typeof CONC_FX!=='undefined'&&!CONC_FX.includes(n)) CONC_FX.push(n); });
  if(typeof FX_DUR!=='undefined') Object.assign(FX_DUR,{'Защитные узы':60,'Помощь':480,'Защита от энергии':60,'Каменная кожа':60,'Огненный щит':10,'Высшая невидимость':1,'Светоч надежды':1,'Предвидение':480,'Защита от оружия':1,'Сокрытие разума':1440,'Ночное зрение':480,'Волшебное оружие':60,'Стихийное оружие':60});
  if(!FX_CHOOSE.includes('Защита от энергии')) FX_CHOOSE.push('Защита от энергии');
  FX_ALIAS['Высшая невидимость']=['Невидимый'];
  Object.assign(FX_NUM,{'Щит':[['ac',5]],'Защитные узы':[['ac',1],...['str','dex','con','int','wis','cha'].map(a=>['save.'+a,1])]});
}catch(e){ console.warn('Р4 buffs',e); } })();
(function(){ const _r=rsAuto; rsAuto=function(){ const R=_r.apply(this,arguments); try{ if(!C||typeof fxOn!=='function') return R; const add=(t,k,src,note)=>{ if(!R.some(x=>x.t===t&&x.k===k&&x.src===src)) R.push({t,k,src,note:note||''}); };
  if(fxOn('Защитные узы')) add('весь урон','res','Защитные узы');
  if(fxOn('Каменная кожа')) ['дробящий','колющий','рубящий'].forEach(t=>add(t,'res','Каменная кожа'));
  if(fxOn('Огненный щит (тёплый)')) add('холод','res','Огненный щит (тёплый)'); if(fxOn('Огненный щит (холодный)')) add('огонь','res','Огненный щит (холодный)');
  if(fxOn('Сокрытие разума')){ add('психическая энергия','imm','Сокрытие разума'); add('Очарованный','imm','Сокрытие разума'); }
  (C.ui.fx||[]).forEach(f=>{ const m=String(f[0]).match(/^Защита от энергии \((.+)\)$/); if(m) add(m[1].toLowerCase(),'res','Защита от энергии','концентрация'); });
 }catch(e){} return R; }; })();
(function(){ const _m=fxRollMods; fxRollMods=function(kind,a){ const r=_m.apply(this,arguments); try{ if(!C) return r; if(fxOn('Предвидение')&&(kind==='save'||kind==='check'||kind==='atk')) r.adv.push('Предвидение'); if(fxOn('Светоч надежды')&&kind==='save'&&a==='wis') r.adv.push('Светоч надежды'); }catch(e){} return r; }; })();
/* Р4, V4-11: «32,4 фунта», «1 фунт», «5 фунтов» */
function ftWordLb(x){ x=+x; if(x!==Math.floor(x)) return 'фунта'; const a=x%10, b=x%100; return a===1&&b!==11?'фунт':a>=2&&a<=4&&!(b>=12&&b<=14)?'фунта':'фунтов'; }
/* Р4, F37-2: своё заклинание и такое же «от союзника» — раздельные эффекты; ни своё, ни концентрация не снимаются */
(function(){ try{ BUFFS.forEach(b=>{ if(!FX_ALIAS[b[0]+' (от союзника)']) FX_ALIAS[b[0]+' (от союзника)']=[b[0]].concat(FX_ALIAS[b[0]]||[]); }); }catch(e){}
  const _a=addFx; addFx=function(n,t,k,who){ try{ if(C&&(who==='ally'||who==='self')&&!/ \(от союзника\)$/.test(n)){ const F=C.ui.fx=C.ui.fx||[]; const al=f=>/^от союзника/.test(String(f[1]||'')); const ex=F.find(f=>f[0]===n); const n2=n+' (от союзника)';
    if(!FX_ALIAS[n2]) FX_ALIAS[n2]=[n].concat(FX_ALIAS[n]||[]);
    if(who==='ally'&&ex&&!al(ex)){ if(F.some(f=>f[0]===n2)){ toast('«'+esc(n)+'» от союзника уже действует'); return; } F.push([n2,'от союзника'+(t?' · '+t:''),k||'buff']); save(); if(typeof fxRender==='function') fxRender(); render(); closeSheet(); toast('Добавлено: «'+esc(n)+'» от союзника — ваше заклинание и концентрация остаются'); return; }
    if(who==='ally'&&!ex&&F.some(f=>f[0]===n2)){ F.splice(F.findIndex(f=>f[0]===n2),1); save(); if(typeof fxRender==='function') fxRender(); render(); closeSheet(); toast('Снято: «'+esc(n)+'» от союзника'); return; }
    if(who==='self'&&ex&&al(ex)){ ex[0]=n2; } } }catch(e){} return _a.apply(this,arguments); }; })();
/* Р4, ПВ3-2: Вдохновение барда при взятии барда вторым классом */
(function(){ if(typeof mcApply!=='function') return; const _m=mcApply; mcApply=function(){ const k=typeof MCS!=='undefined'&&MCS?MCS.k:''; const id=C&&C.id; const r=_m.apply(this,arguments); try{ if(C&&C.id===id&&k==='bard'){ const R=C.d.resources=C.d.resources||{}, rid='resource:class:bardic-inspiration', rk=resKey(C.d,rid); if(!R[rk]||R[rk].isDeleted){ R[rk]={id:rid,name:'Вдохновение барда (к6)',maxExpr:'max(1,[CHA])',current:Math.max(1,mod('cha')),isShortRest:false,isLongRest:true,isDeleted:false}; save(); render(); } } }catch(e){} return r; }; })();
/* Р4, ПВ3-3: отложенный подкласс второго класса — в «Незавершённых выборах»; Коллегия знаний — 3 навыка */
(function(){ if(typeof todoBtn!=='function') return; const _b=todoBtn; todoBtn=function(x){ if(x&&x.k==='mcsub') return '<button class="btn pri" style="margin:6px 6px 0 0" onclick="event.stopPropagation();mcSubOpen(\''+jsq(x.cls)+'\')">Выбрать подкласс</button>'; return _b.apply(this,arguments); };
  const _o=luMultiOpts; luMultiOpts=function(kind){ if(kind==='skill') return LU_ALL_SKILLS.filter(k=>!skillP(k)).map(k=>['s:'+k,SKILLS[k][0]]); return _o.apply(this,arguments); };
  const _m=mcApply; mcApply=function(){ const k=typeof MCS!=='undefined'&&MCS?MCS.k:''; const r=_m.apply(this,arguments); try{ const e=(C.ui.mc||[]).find(m=>m.k===k); if(e&&!e.sub&&+e.L>=CLS[k].sub&&!todoList().some(x=>x.k==='mcsub'&&x.cls===k)){ todoAdd({k:'mcsub',cls:k,t:'Подкласс второго класса: '+CLASS_RU[k],L:lvl()}); save(); } }catch(x){} return r; };
  const _s=mcSubSet; mcSubSet=function(k,sub){ const e=(C.ui.mc||[]).find(m=>m.k===k); const had=!!(e&&e.sub); const r=_s.apply(this,arguments); try{ if(e&&e.sub&&!had){ C.ui.todo=todoList().filter(x=>!(x.k==='mcsub'&&x.cls===k)); if(k==='bard'&&sub==='lore') todoAdd({k:'multi',kind:'skill',n:'Дополнительные навыки (Коллегия знаний)',need:3,t:'Коллегия знаний: 3 навыка на выбор',L:lvl(),fk:'Дополнительные навыки'}); save(); render(); } }catch(x){} return r; }; })();
/* Р4, ПВ3-1: дух заклинания призыва держится концентрацией — исчезает с её концом, долгим отдыхом и при 0 хитов */
(function(){ if(typeof summonAdd!=='function') return; const _a=summonAdd; summonAdd=function(){ const s=typeof SUMMONS!=='undefined'&&typeof SM!=='undefined'&&SM.k!=='steed' /* скакун — без концентрации */?SUMMONS[SM.k]:null; const n0=(C&&C.ui.pets||[]).length; const r=_a.apply(this,arguments); try{ if(s&&C&&(C.ui.pets||[]).length>n0){ const p=C.ui.pets[C.ui.pets.length-1]; p.sp=s.n; const F=C.ui.fx=C.ui.fx||[];
    if(!F.some(f=>f[0]===s.n)){ if(typeof fxBreakConc==='function') fxBreakConc(); F.push([s.n,'дух в «Существах» · концентрация, до 1 часа','buff']); F.push(['Концентрация','«'+s.n+'»','buff']); }
    save(); render(); applyCollapse(); toast('Дух добавлен в «Существа». Он исчезнет, когда закончится концентрация на «'+esc(s.n)+'» или его хиты упадут до 0'); } }catch(e){} return r; }; })();
function petGone(){ if(!C||!(C.ui.pets||[]).length) return; const F=C.ui.fx||[]; const g=C.ui.pets.filter(p=>p.sp&&!F.some(f=>f[0]===p.sp&&!/^от союзника/.test(String(f[1]||'')))); if(!g.length) return; C.ui.pets=C.ui.pets.filter(p=>!g.includes(p)); save(); setTimeout(()=>toast('Исчез: '+g.map(p=>esc(p.name)).join(', ')+' — заклинание призыва закончилось'),50); }
(function(){ const _r=render; render=function(){ try{ petGone(); }catch(e){} return _r.apply(this,arguments); }; })();
/* F65-7: дух убран — заклинание и концентрация на нём кончаются */
function spiritEnd(p){ if(!p?.sp) return; const F=C.ui.fx||[], j=F.findIndex(f=>f[0]===p.sp&&!/^от союзника/.test(String(f[1]||''))); if(j>=0) F.splice(j,1); const c=F.findIndex(f=>f[0]==='Концентрация'&&String(f[1]).includes('«'+p.sp+'»')); if(c>=0) F.splice(c,1); }
(function(){ if(typeof petHp!=='function') return; const _h=petHp; petHp=function(i,d){ const p=C&&C.ui.pets?.[i]; const r=_h.apply(this,arguments); try{ if(p&&p.sp&&+p.hp<=0){ C.ui.pets=C.ui.pets.filter(x=>x!==p); spiritEnd(p); save(); softRender(); applyCollapse(); toast(esc(p.name)+': 0 хитов — дух исчезает, заклинание заканчивается'); } }catch(e){} return r; }; })();

/* ================= Р4 круг 29: свитки «Прочитать» (F37-4, ПБ2-11, ПА2-9) — DMG 2024 «Свиток заклинания» ================= */
const SCROLL_T=[[13,5],[13,5],[13,5],[15,7],[15,7],[17,9],[17,9],[18,10],[18,10],[19,11]];
function scrollLv(n){ if(/заговор/i.test(n)) return 0; const m=String(n).match(/(\d)\s*круг/); return m?+m[1]:null; }
function scrollOpen(i){ const x=(C.ui.loot||[])[i]; if(!x) return; const L=scrollLv(x.n), t=SCROLL_T[L==null?1:L]; const sp=String(x.note||'').match(/«([^»]+)»/)?.[1]||'';
  openSheet('<h3>Прочитать свиток</h3><div class="muted">'+esc(x.n)+'</div><label class="lbl">Какое заклинание в свитке</label><input id="scrSp" value="'+esc(sp)+'" placeholder="например, Щит веры" autocomplete="off"><div class="note">Чтение свитка — действие «Магия»; материальные компоненты не нужны. Сл спасброска '+t[0]+', бонус атаки +'+t[1]+(L==null?' (круг не указан — как для 1–2 круга)':'')+'. Если заклинания нет в списке вашего класса, сначала проверка Интеллекта (Магия) Сл '+(10+(L||0))+'; провал — свиток рассыпается без эффекта. Свиток расходуется в любом случае.</div><div class="grid2" style="margin-top:10px"><button class="btn pri" onclick="scrollRead('+i+',1)">Прочитать</button><button class="btn" onclick="scrollRead('+i+',0)">Провал проверки</button></div>'); }
function scrollRead(i,ok){ const x=(C.ui.loot||[])[i]; if(!x) return; const sp=(($('scrSp')||{}).value||'').trim(); let msg='Свиток прочитан'+(sp?': «'+esc(sp)+'»':'');
  if(!ok) msg='Проверка провалена — свиток рассыпался';
  else if(sp){ const b=(typeof BUFFS!=='undefined'?BUFFS:[]).find(f=>f[0].toLowerCase()===sp.toLowerCase()); if(b){ if(x.qty!=null){ x.qty=(+x.qty||1)-1; if(x.qty<=0) C.ui.loot.splice(i,1); } else C.ui.loot.splice(i,1); save(); closeSheet(); render(); addFx(b[0],'','buff','self'); return toast(msg+' — эффект в «Состояниях»'); } }
  if(x.qty!=null){ x.qty=(+x.qty||1)-1; if(x.qty<=0) C.ui.loot.splice(i,1); } else C.ui.loot.splice(i,1);
  save(); closeSheet(); render(); toast(msg); }

/* ================= Р4 круг 30: мультикласс — ПА4-2/F32-7/ПБ2-13 (увеличение характеристик доп. класса), ПА3-4/ПБ2-12 (плут/бард/следопыт: навык, инструменты, экспертиза) ================= */
FEAT_PICK_K.rsk={what:'Навык плута',need:()=>1,opts:()=>['acrobatics','athletics','deception','insight','intimidation','investigation','perception','persuasion','sleight of hand','stealth'].filter(k=>SKILLS[k]&&!skillP(k)).map(k=>['s:'+k,SKILLS[k][0]])};
FEAT_PICK_K.rgsk={what:'Навык следопыта',need:()=>1,opts:()=>['animal handling','athletics','insight','investigation','nature','perception','stealth','survival'].filter(k=>SKILLS[k]&&!skillP(k)).map(k=>['s:'+k,SKILLS[k][0]])};
FEAT_PICK_K.exp={what:'Экспертиза — навыки с владением',need:()=>2,opts:()=>Object.keys(SKILLS).filter(k=>(+skillP(k)||0)===1).map(k=>['x:'+k,SKILLS[k][0]])};
(function(){ const _s=todoMultiSave; todoMultiSave=function(){ try{ const x=todoList().find(t=>t.id===TDM?.id); if(x&&TDM){ const X=TDM.sel.filter(v=>v.startsWith('x:')); if(X.length){ const d=C.d; X.forEach(v=>{ const k=v.slice(2); d.skills[k]={...(d.skills[k]||{name:k}),isProf:2}; }); x.need-=X.length; TDM.sel=TDM.sel.filter(v=>!v.startsWith('x:')); if(x.need<=0&&!TDM.sel.length){ C.ui.todo=todoList().filter(t=>t.id!==x.id); TDM=null; save(); closeSheet(); render(); return toast('Экспертиза: '+X.map(v=>SKILLS[v.slice(2)][0]).join(', ')); } } } }catch(e){} return _s.apply(this,arguments); }; })();
(function(){ const _b=todoBtn; todoBtn=function(x){ if(x&&x.k==='mcasi') return '<button class="btn pri" style="margin:6px 6px 0 0" onclick="event.stopPropagation();mcAsiOpen(\''+jsq(x.id)+'\')">Распределить</button>'; return _b.apply(this,arguments); }; })();
let MCA=null;
function mcAsiOpen(id){ const x=todoList().find(t=>t.id===id); if(!x) return; MCA=MCA&&MCA.id===id?MCA:{id,asi:{}}; const u=Object.values(MCA.asi).reduce((a,b)=>a+b,0);
  openSheet('<h3>'+esc(x.t)+' <button class="done alt" onclick="closeSheet()">Закрыть</button></h3><div class="muted" style="margin:6px 0">+2 к одной характеристике или +1 к двум, не выше 20. Осталось очков: <b>'+(2-u)+'</b></div>'+AB.map(a=>{ const v=MCA.asi[a]||0, sc=+(C.d.stats?.[a]?.score||10); return '<div class="card res"><div class="t"><b>'+AB_RU[a]+'</b><small>'+sc+(v?' → '+(sc+v):'')+'</small></div><button class="pm" onclick="mcAsiStep(\''+a+'\',-1)">−</button><span class="count">'+v+'</span><button class="pm" onclick="mcAsiStep(\''+a+'\',1)">+</button></div>'; }).join('')+
   '<button class="btn pri" style="width:100%;margin-top:10px" onclick="mcAsiSave()">✔ Применить</button><div class="note">Вместо увеличения можно взять черту (PHB 2024): добавьте её в «Умения» вручную и нажмите «Готово» у напоминания.</div>'); }
function mcAsiStep(a,dl){ const v=(MCA.asi[a]||0)+dl, tot=Object.values(MCA.asi).reduce((x,y)=>x+y,0)+dl, sc=+(C.d.stats?.[a]?.score||10); if(v<0||v>2||tot>2||sc+v>20) return; MCA.asi[a]=v; const y=$('sheet').scrollTop; mcAsiOpen(MCA.id); $('sheet').scrollTop=y; }
function mcAsiSave(){ const x=todoList().find(t=>t.id===MCA?.id); if(!x) return closeSheet(); const E=Object.entries(MCA.asi).filter(e=>e[1]); if(!E.length) return toast('Не распределено ни одного очка'); E.forEach(([a,v])=>{ C.d.stats[a].score=(+C.d.stats[a].score||10)+v; }); C.ui.todo=todoList().filter(t=>t.id!==x.id); MCA=null; save(); closeSheet(); render(); toast('Характеристики: '+E.map(([a,v])=>AB_RU[a]+' +'+v).join(', ')); }
(function(){ const _m=mcApply; mcApply=function(){ const k=typeof MCS!=='undefined'&&MCS?MCS.k:''; const e0=(C.ui.mc||[]).find(m=>m.k===k), L0=e0?+e0.L:0; const r=_m.apply(this,arguments);
  try{ const e=(C.ui.mc||[]).find(m=>m.k===k); if(!e||+e.L!==L0+1) return r; const n=+e.L, TL=lvl(), nm=CLASS_RU[k];
    if(luAsiLv(k).includes(n)) todoAdd({k:'mcasi',cls:k,t:'Увеличение характеристик: '+nm+' '+n+' ур.',L:TL});
    if(n===1){ if(k==='rogue'){ todoAdd({k:'multi',kind:'rsk',n:'Плут (мультикласс)',need:1,t:'Плут (мультикласс): 1 навык плута',L:TL}); if(typeof toolProfHas==='function'&&!toolProfHas('Воровские инструменты')) toolProfAdd('Воровские инструменты'); todoAdd({k:'multi',kind:'exp',n:'Экспертиза (плут)',need:2,t:'Экспертиза плута: 2 навыка с владением',L:TL}); }
      if(k==='bard'){ todoAdd({k:'multi',kind:'skill',n:'Бард (мультикласс)',need:1,t:'Бард (мультикласс): 1 навык',L:TL}); todoAdd({k:'multi',kind:'mus',n:'Бард (мультикласс)',need:1,t:'Бард (мультикласс): 1 музыкальный инструмент',L:TL}); }
      if(k==='ranger') todoAdd({k:'multi',kind:'rgsk',n:'Следопыт (мультикласс)',need:1,t:'Следопыт (мультикласс): 1 навык следопыта',L:TL}); }
    if(k==='bard'&&n===2) todoAdd({k:'multi',kind:'exp',n:'Экспертиза (бард)',need:2,t:'Экспертиза барда: 2 навыка с владением',L:TL});
    if(k==='ranger'&&n===2) todoAdd({k:'multi',kind:'exp',n:'Искусный исследователь (следопыт)',need:1,t:'Искусный исследователь: экспертиза в 1 навыке',L:TL});
    save(); render(); }catch(x){ console.warn('mc todo',x); } return r; }; })();

/* ================= Р4 круг 30: Дикий облик (PHB 2024) — ПВ-9/11 (Сил/Лов/Тел формы), ПВ-10/30 (общий счётчик с ресурсом, долгий отдых), ПВ-12 (заклинания), ПВ-13 (Недееспособный), ПВ-15 (Круг луны: 3 × уровень) ================= */
function wildForm(){ const id=C&&C.ui.wild?.form; return id&&typeof crById==='function'?crById(id):null; }
(function(){ const _s=score; score=function(a){ const i=['str','dex','con'].indexOf(a); if(i>=0&&!window._noWild){ const c=wildForm(); if(c&&Array.isArray(c.ab)&&+c.ab[i]) return +c.ab[i]; } return _s.apply(this,arguments); }; })();
/* F43-1: в Диком облике хиты и их максимум — свои (PHB 2024): Телосложение формы на максимум не влияет */
(function(){ const _b=bsum; bsum=function(t){ if(t!=='hp.max') return _b.apply(this,arguments); const o=window._noWild; window._noWild=1; try{ return _b.apply(this,arguments); } finally{ window._noWild=o; } }; })();
function wildRes(){ const R=C?.d?.resources||{}; return Object.values(R).find(r=>r&&!r.isDeleted&&/wild-shape$/.test(String(r.id||'')))||null; }
function wildSync(){ const W=C&&C.ui.wild; if(!W) return; const r=wildRes(); if(!r) return; const mx=+rmax(r)||0; const cur=r.current==null||r.current===''?mx:+r.current;
  if(W._u!=null&&W._u!==(W.used||0)){ r.current=Math.max(0,Math.min(mx,mx-(W.used||0))); } else W.used=Math.max(0,mx-cur); W._u=W.used||0; }
(function(){ const _o=wildOn; wildOn=function(id){ const no=wildNo(); if(no){ closeSheet(); toast(no+' Использование не потрачено.',6000); return; } C.ui.wild=wildFix(); wildSync(); /* сразу после выбора форм счётчик ещё не сведён с ресурсом — первое превращение не списывалось */ const r=wildRes(), W=C.ui.wild; let warn=''; if(r){ const mx=+rmax(r)||0, cur=r.current==null||r.current===''?mx:+r.current; if(cur<=0) warn='Использований «Дикого облика» не осталось — превращение по решению мастера. '; }
  const res=_o.apply(this,arguments);
  try{ if(r){ const mx=+rmax(r)||0; r.current=Math.max(0,mx-(W.used||0)); W.used=mx-r.current; W._u=W.used; }
    if((typeof luSubKey==='function'&&luSubKey()==='moon')||(C.ui.mc||[]).some(m=>m.k==='druid'&&m.sub==='moon')){ const dl=lvOf('druid'), v=C.d.vitality; v['hp-temp']={value:Math.max(+v['hp-temp']?.value||0,3*dl)}; }
    save(); render(); if(warn) toast(warn); }catch(e){ console.warn('wild',e); } return res; }; })();
(function(){ const _r=rest; rest=function(k){ const res=_r.apply(this,arguments); try{ if((k==='l'||k==='long')&&C.ui.wild&&!wildRes()){ C.ui.wild.used=0; save(); render(); } }catch(e){} return res; }; })();
/* ПГ2-6: облик кончается, если персонаж Недееспособен (в том числе при 0 хитов) или погиб — SRD 5.2.1 */
function wildEnd(){ const W=C&&C.ui.wild; if(!W||!W.form) return false; const z=hpMax()>0&&hp()===0; const ex=(+C.ui.exh||0)>=6; /* F51-7 */ if(!z&&!ex&&!isDead()&&!(C.ui.fx||[]).some(f=>FX_INCAP.includes(f[0]))) return false; const n=wildForm()?.n||'', dead=isDead()||ex; W.form=null; if(ex) return true; /* сообщение — в exhSet */ const s=(dead?'Персонаж погиб':z?'0 хитов':'Недееспособны')+' — Дикий облик окончен'+(n?' («'+esc(n)+'»)':''); setTimeout(()=>{ const t=$('toast'); toast((t&&t.style.display!=='none'&&t.innerHTML?t.innerHTML+'<br>':'')+s,6000); },50); return true; }
(function(){ const _s=save; save=function(){ let e=false; try{ e=wildEnd(); }catch(x){ console.warn('wildEnd',x); } const r=_s.apply(this,arguments); if(e) render(); return r; }; })();
/* ПГ2-7: заклинания в облике — нельзя; Круг луны может творить заклинания круга; с 18 уровня друида — любые, кроме требующих дорогой или расходуемый материальный компонент */
function wildSpTxt(){ const L=lvOf('druid'), o='нужен материальный компонент с указанной ценой или который расходуется'; if(L>=18) return 'В облике можно творить заклинания, кроме тех, для которых '+o+(subOf('druid')==='moon'?' (на заклинания Круга луны это не распространяется)':'')+'.'; if(subOf('druid')==='moon'){ const N=Object.entries(GRANT['sub:moon']||{}).filter(([l])=>+l<=L).flatMap(([,a])=>a).map(en=>{ const id=spellByEn(en); return id?spell(id).n:en; }); return 'В облике можно творить только заклинания Круга луны: '+N.join(', ')+'.'; } return 'В облике нельзя творить заклинания.'; }
(function(){ const _r=render; render=function(){ try{ wildSync(); if(wildEnd()) save(); }catch(e){} return _r.apply(this,arguments); }; })();
(function(){ const _b=wildBanner; wildBanner=function(){ const r=_b.apply(this,arguments); try{ const el=document.querySelector('#tab-fight .wildb .muted'); if(el&&!el.dataset.w){ el.dataset.w=1; el.insertAdjacentHTML('beforeend','<br>'+esc(wildSpTxt())+' Концентрация при превращении не прерывается. Облик кончается, если вы Недееспособны (в том числе при 0 хитов) или погибли.'+(subOf('druid')==='moon'?' Круг луны: временные хиты = 3 × уровень друида.':'')); } }catch(e){} return r; }; })();

/* ================= Р4 круг 30: спутники — ПБ2-1 (хиты Первичного спутника растут с уровнем следопыта), ПБ2-2 (долгий отдых), ПБ2-3 (скакун в «Существа») ================= */
function pcKind(p){ if(p.pc) return p.pc; return {'Зверь земли':'land','Зверь моря':'sea','Зверь неба':'sky'}[p.name]||''; }
function pcSync(){ if(!C) return; const L=lvOf('ranger'); if(!L) return; const w=mod('wis'); (C.ui.pets||[]).forEach(p=>{ const k=pcKind(p); if(!k) return; const mx=k==='sky'?4+4*L:5+5*L; const old=+p.max||mx; if(old!==mx){ p.hp=p.hp!=null&&p.hp!==''&&!(+p.hp>0)?0:Math.max(0,Math.min(mx,(+p.hp||0)+(mx-old))); /* F65-6: павший не оживает от роста максимума */ p.max=mx; } p.ac=13+w; p.pc=k; }); }
(function(){ const _r=render; render=function(){ try{ pcSync(); }catch(e){} return _r.apply(this,arguments); }; })();
(function(){ const _r=rest; rest=function(k){ const res=_r.apply(this,arguments); try{ if((k==='l'||k==='long')){ let n=0; (C.ui.pets||[]).forEach(p=>{ const m=petMax(p); if((p.max||p.cid)&&+p.hp<m&&(+p.hp>0||pcKind(p))){ /* F65-6: погибшего отдых не возвращает; первичный спутник — новый */ p.hp=m; n++; } }); if(n){ save(); render(); } } }catch(e){} return res; }; })();
(function(){ const _s=steedRender; steedRender=function(){ const r=_s.apply(this,arguments); try{ const L=STEED.L, T=STEED_T[STEED.t]; const b=document.querySelector('#sheet .card.textcard'); if(b&&C&&!document.getElementById('steedAdd')) b.insertAdjacentHTML('afterend','<button id="steedAdd" class="btn pri" style="width:100%;margin-top:10px" onclick="steedAdd()">+ добавить в «Существа» (следить за хитами)</button>'); }catch(e){} return r; }; })();
function steedAdd(){ const L=STEED.L, T=STEED_T[STEED.t]; (C.ui.pets=C.ui.pets||[]).push({id:'p'+Date.now(),cid:'',name:'Потусторонний скакун ('+T[0].toLowerCase()+', '+L+' круг)',hp:5+10*L,max:5+10*L,ac:10+L}); save(); render(); closeSheet(); toast('Скакун добавлен в «Существа»'); }

/* ================= Р4 круг 30: ПБ-25 — Сияющие удары (паладин 11, PHB 2024): +1к8 излучением при попадании рукопашным оружием или безоружным ударом ================= */
(function(){ const _r=weaponRows; weaponRows=function(){ const h=_r.apply(this,arguments); try{ if(!C||lvOf('paladin')<11) return h; const W=C.d.weaponsList||[]; if(!W.length) return h; const t=document.createElement('template'); t.innerHTML=h; const A=[...t.content.children].filter(e=>e.classList&&e.classList.contains('attack'));
    W.forEach((w,i)=>{ const el=A[i]; if(!el) return; const c=wCat(w); if(!c) return; if(/Боеприпас/i.test(c[3])||c[0]==='Дротик'||/^Оружие дыхания/i.test(w.name?.value||'')) return; const dm=el.querySelector('.val.dmg'); if(dm) dm.insertAdjacentHTML('beforeend','<small style="display:block;color:var(--link)">+1к8 излучением</small>'); const why=el.querySelector('.why'); if(why) why.insertAdjacentHTML('beforeend','<div><b>Сияющие удары</b> (паладин 11): при попадании +1к8 урона излучением.</div>'); });
    return t.innerHTML; }catch(e){ return h; } }; })();
/* ПА2-10: «Выпить» — героизм (10 временных хитов + Благословение без концентрации, DMG 2024), сопротивление (выбор вида урона), яд (4к6 урона ядом, «Отравленный») */
(function(){ const _p=potDrink; potDrink=function(i){ const x=C&&C.ui.loot&&C.ui.loot[i]; if(!x) return; const n=String(x.n||''); const use=()=>{ if(x.qty!=null){ x.qty=(+x.qty||1)-1; if(x.qty<=0) C.ui.loot.splice(i,1); } else C.ui.loot.splice(i,1); }; C.ui.fx=C.ui.fx||[]; const F=C.ui.fx;
  try{
    if(/^Зелье героизма/i.test(n)){ const v=C.d.vitality; v['hp-temp']={...(v['hp-temp']||{}),value:Math.max(+v['hp-temp']?.value||0,10)}; if(!F.some(f=>f[0]==='Благословение')) F.push(['Благословение','Зелье героизма: +1к4 к броскам атаки и спасброскам, 1 час, без концентрации','buff']); use(); save(); render(); toast('Выпито: '+esc(n)+' — <b>10 временных хитов</b> и «Благословение» на 1 час<br>Зелье — бонусным действием.'); return; }
    if(/^Зелье сопротивления/i.test(n)){ const t=(n.match(/\(([^)]+)\)/)||[])[1]; use(); save(); render(); if(t){ const nm='Зелье сопротивления ('+t+')'; if(!F.some(f=>f[0]===nm)) F.push([nm,'Сопротивление урону этого вида, 1 час','buff']); save(); render(); toast('Выпито: '+esc(n)+' — сопротивление: '+esc(t)+', 1 час'); } else { addFx('Зелье сопротивления','','buff'); toast('Выпито: '+esc(n)+' — выберите вид урона'); } return; }
    if(/^Зелье яда/i.test(n)){ const R=rollF('4d6'); const c=CONDS.find(z=>z[0]==='Отравленный'); if(c&&!F.some(f=>f[0]===c[0])) F.push([c[0],c[1]+' (Зелье яда, 1 час)','cond']); use(); save(); render(); toast('<b>Зелье яда!</b> Урон ядом 4к6 = <b>'+R.t+'</b> ['+R.r.join('+')+'] — внесите в окне хитов (сопротивление учтите сами).<br>Спасбросок Телосложения Сл 13: при провале — «Отравленный» на 1 час (наложено; при успехе снимите).',9000); return; }
  }catch(e){ console.warn('potDrink',e); }
  return _p.apply(this,arguments); }; })();

/* ПА-11: Топор берсерка — +1 хит за уровень, пока настроен; проклятые предметы — предупреждение при настройке */
(function(){ const _b=bsum; bsum=function(t){ let r=_b.apply(this,arguments); if(t==='hp.max'){ try{ if(mix2().some(x=>x.m.hpLvl&&!itOff(x.n,'hp'))) r+=lvl(); }catch(e){} } return r; }; })();
(function(){ const _t=attTog; attTog=function(i){ const a=C.d.attunementsList[i]; const was=a&&a.checked; const r=_t.apply(this,arguments); try{ if(a&&!was&&a.checked&&/проклят/i.test(magText(a.value))) setTimeout(()=>toast('<b>⚠ «'+esc(a.value)+'» проклят</b>Настроившись, вы не можете снять настройку и избавиться от предмета, пока проклятие не снимут (например, заклинанием «Снятие проклятия»). Подробности — в описании предмета.',8000),120); }catch(e){} return r; }; })();
/* ПА3-2: сопротивления, иммунитеты и уязвимости к урону — в окне хитов (урон вносится уже с учётом: сопротивление — вдвое меньше, уязвимость — вдвое больше) */
function hpRsNote(){ try{ const A=rsAuto().concat((C.ui.resMan||[]).map(x=>({t:x.t,k:x.k,src:'вручную',note:''}))); const isD=t=>RS_TYPES.some(y=>String(t).toLowerCase().includes(y))||/урон|весь/i.test(t)||/один вид|два других/.test(t);
  const g=k=>[...new Set(A.filter(x=>x.k===k&&isD(x.t)&&!/не действует/.test(x.note||'')).map(x=>x.t+(x.note&&/пока|если/.test(x.note)?' ('+x.note+')':'')))]; const r=g('res'), im=g('imm'), vu=g('vul'); if(!r.length&&!im.length&&!vu.length) return '';
  return '<div class="note">'+(r.length?'<b>Сопротивление</b> (урон вдвое меньше): '+esc(r.join(', '))+'<br>':'')+(im.length?'<b>Иммунитет</b> (урона нет): '+esc(im.join(', '))+'<br>':'')+(vu.length?'<b>Уязвимость</b> (урон вдвое больше): '+esc(vu.join(', '))+'<br>':'')+'<span class="muted">Вносите урон уже с учётом этого.</span></div>'; }catch(e){ return ''; } }
(function(){ const _o=openHp; openHp=function(){ const r=_o.apply(this,arguments); try{ const n=hpRsNote(); if(n){ const g=$('sheetBody').querySelector('.grid3'); if(g) g.insertAdjacentHTML('beforebegin',n); } }catch(e){} return r; }; })();
/* ПА3-3: Странник фей 3 — «Потустороннее очарование»: + модификатор Мудрости (мин. +1) к проверкам Харизмы; владение одним из навыков (выбор в «Незавершённых выборах») */
FEAT_PICK_K.feysk={what:'Навык (Потустороннее очарование)',need:()=>1,opts:()=>['deception','performance','persuasion'].filter(k=>!skillP(k)).map(k=>['s:'+k,SKILLS[k][0]])};
(function(){ const _b=bsum; bsum=function(t){ let r=_b.apply(this,arguments); try{ const m=/^skill\.(.+)$/.exec(t); if(m&&SKILLS[m[1]]&&SKILLS[m[1]][1]==='cha'&&lvOf('ranger')>=3&&subOf('ranger')==='feywanderer') r+=Math.max(1,mod('wis')); }catch(e){} return r; }; })();
(function(){ const _s=mcSubSet; mcSubSet=function(k,sub){ const e=(C.ui.mc||[]).find(m=>m.k===k); const had=!!(e&&e.sub); const r=_s.apply(this,arguments); try{ if(k==='ranger'&&sub==='feywanderer'&&!had&&!todoList().some(x=>x.kind==='feysk')) { todoAdd({k:'multi',kind:'feysk',n:'Потустороннее очарование',need:1,t:'Потустороннее очарование (Странник фей): владение Обманом, Выступлением или Убеждением'}); save(); render(); } }catch(x){} return r; }; })();

/* ПВ-24: временные превращения от траты ресурса — эффект в «Состояниях»: Большая форма (голиаф 5), Небесное откровение (аасимар 3, выбор облика), Врождённое чародейство (чародей 1) */
const TRANS_FX=[[/^Большая форма/i,'Большая форма','10 минут: вы Большой, преимущество на проверки Силы, скорость +10 футов'],[/^Врождённое чародейство/i,'Врождённое чародейство','1 минута: Сл ваших заклинаний чародея +1, преимущество на броски атаки заклинаниями чародея']];
const CEL_REV=[['Небесные крылья','скорость полёта равна скорости ходьбы'],['Внутреннее сияние','яркий свет 10 футов; в конце хода — урон излучением = бонусу владения существам в 10 футах'],['Некротический покров','существа в 10 футах — спасбросок Харизмы или Испуганы до конца вашего следующего хода']];
function celRevPick(i){ const c=CEL_REV[i]; if(!c) return; C.ui.fx=(C.ui.fx||[]).filter(f=>!/^Небесное откровение/.test(f[0])); C.ui.fx.push(['Небесное откровение ('+c[0]+')','1 минута: '+c[1]+'; раз в ход + бонус владения ('+prof()+') к урону атаки или заклинания (излучение или некротическая энергия)','buff']); save(); closeSheet(); fxRender(); toast('«Небесное откровение»: '+esc(c[0])); }
(function(){ const _r=resStep; resStep=function(id,d){ const r=C&&resOf(id); const was=r?+(r.current??rmax(r)):0; const res=_r.apply(this,arguments); try{ if(r&&d<0&&+r.current<was){ const nm=resNm(r.name);
    const T=TRANS_FX.find(x=>x[0].test(nm)); if(T&&!fxOn(T[1])){ C.ui.fx=C.ui.fx||[]; C.ui.fx.push([T[1],T[2],'buff']); save(); fxRender(); toast('<b>'+esc(T[1])+'</b> — эффект в «Состояниях»'); }
    if(/^Небесное откровение/i.test(nm)&&!fxList().some(n=>/^Небесное откровение/.test(n))) openSheet('<h3>Небесное откровение <button class="done" onclick="closeSheet()">Готово</button></h3><div class="pick"><h4>Какой облик</h4>'+CEL_REV.map((c,i)=>'<button onclick="celRevPick('+i+')"><b>'+esc(c[0])+'</b><small>'+esc(c[1])+'</small></button>').join('')+'</div>'); } }catch(e){ console.warn('trans',e); } return res; }; })();
(function(){ const _a=fxSpdAdd; fxSpdAdd=function(){ return _a.apply(this,arguments)+(C&&fxOn('Большая форма')?10:0); }; })();
(function(){ const _m=fxRollMods; fxRollMods=function(kind,a){ const r=_m.apply(this,arguments); try{ if(kind==='check'&&a==='str'&&fxOn('Большая форма')) r.adv.push('Большая форма'); }catch(e){} return r; }; })();
(function(){ const _s=fxSpeeds; fxSpeeds=function(){ const L=_s.apply(this,arguments); try{ if(fxOn('Небесное откровение (Небесные крылья)')&&!L.some(x=>x[0]==='полёт')) L.push(['полёт',speed(),'Небесные крылья']); }catch(e){} return L; }; })();
(function(){ const _f=focusB; focusB=function(kind){ const r=_f.apply(this,arguments); try{ if(!C||!fxOn('Врождённое чародейство')||(FOC_K||spPrim()||cls())!=='sorcerer') return r; /* F51-3: Сл растёт только у заклинаний чародея */ if(kind==='dc') return (+r||0)+1; if(kind==='why') return [r,'Врождённое чародейство'].filter(Boolean).join(', '); }catch(e){} return r; }; })();

/* ПВ2-1: Путь дикого сердца 3 — при входе в Ярость выбор зверя (Медведь / Орёл / Волк); с концом Ярости выбор снимается */
/* круг 34, ПВ2-1: Аспект дикой природы (6) — постоянный выбор, меняется после долгого отдыха; Сила дикой природы (14) — на каждую Ярость */
const WA_OPT={owl:['Сова','тёмное зрение 60 футов; если оно уже есть — на 60 футов дальше'],panther:['Пантера','скорость лазания равна вашей скорости'],salmon:['Лосось','скорость плавания равна вашей скорости']};
const RP_OPT=[['Сокол','скорость полёта равна вашей скорости, пока на вас нет доспеха'],['Лев','враги в 5 футах от вас атакуют с помехой всех, кроме вас и других варваров с этой силой'],['Баран','попав рукопашной атакой, можете сбить цель с ног (Опрокинутый), если она Большая или меньше']];
function wildHeart(n){ return !!C&&lvOf('barbarian')>=n&&subOf('barbarian')==='wildheart'; }
function waOpen(){ openSheet('<h3>Аспект дикой природы <button class="done" onclick="closeSheet()">Готово</button></h3><div class="pick"><h4>Действует всегда; сменить можно после долгого отдыха</h4>'+Object.entries(WA_OPT).map(([k,o])=>'<button class="'+(C.ui.wAspect===k?'on':'')+'" onclick="waPick(\''+k+'\')"><b>'+(C.ui.wAspect===k?'✔ ':'')+o[0]+'</b><small>'+esc(o[1])+'</small></button>').join('')+'</div>'); }
function waPick(k){ C.ui.wAspect=k; save(); closeSheet(); fxRender(); toast('Аспект дикой природы: <b>'+WA_OPT[k][0]+'</b> — '+WA_OPT[k][1]); }
if(typeof TODO_DYN!=='undefined') TODO_DYN.push(()=>wildHeart(6)&&!WA_OPT[C.ui.wAspect]?[{id:'wAspect',t:'Аспект дикой природы (Путь дикого сердца): сова, пантера или лосось',b:'<button class="btn pri" style="margin:6px 6px 0 0" onclick="event.stopPropagation();waOpen()">Выбрать</button>'}]:[]);
(function(){ const _b=blkExtra; blkExtra=function(t){ let h=_b.apply(this,arguments)||''; try{ if(/^Аспект дикой природы/.test(t)&&wildHeart(6)){ const o=WA_OPT[C.ui.wAspect]; h+='<p>'+(o?'Сейчас: <b>'+o[0]+'</b> — '+esc(o[1])+'.':'Зверь не выбран.')+'</p><button class="btn" style="margin:6px 0" onclick="event.stopPropagation();waOpen()">'+(o?'Сменить зверя':'Выбрать зверя')+'</button>'; }
  if(/^Сила дикой природы/.test(t)&&wildHeart(14)&&fxOn('Ярость')) h+='<button class="btn" style="margin:6px 0" onclick="event.stopPropagation();rpOpen()">Выбрать зверя на эту Ярость</button>'; }catch(e){} return h; }; })();
(function(){ const _s=senses; senses=function(){ const R=_s.apply(this,arguments); try{ if(wildHeart(6)&&C.ui.wAspect==='owl'){ const d=R.find(r=>r.k==='dv'); if(d){ const had=d.v>0; d.v+=60; d.src.push(['Аспект дикой природы: Сова',had?'+60 футов к тёмному зрению':'тёмное зрение 60 футов']); } } }catch(e){} return R; }; })();
(function(){ const _s=fxSpeeds; fxSpeeds=function(){ const L=_s.apply(this,arguments); try{ const w=speed(), add=(n,src)=>{ const e=L.find(x=>x[0]===n); if(e){ if(w>e[1]){ e[1]=w; e[2]=src; } } else L.push([n,w,src+(w===0?'; скорость 0 — не действует':'')]); };
  if(wildHeart(6)&&C.ui.wAspect==='panther') add('лазание','Аспект дикой природы: Пантера'); if(wildHeart(6)&&C.ui.wAspect==='salmon') add('плавание','Аспект дикой природы: Лосось');
  if(fxOn('Сила дикой природы (Сокол)')&&fxOn('Ярость')&&!wornArmor()) add('полёт','Сила дикой природы: Сокол'); }catch(e){} return L; }; })();
function rpOpen(){ openSheet('<h3>Сила дикой природы <button class="done" onclick="closeSheet()">Готово</button></h3><div class="pick"><h4>Какой зверь на эту Ярость</h4>'+RP_OPT.map((o,i)=>'<button onclick="rpPick('+i+')"><b>'+o[0]+'</b><small>'+esc(o[1])+'</small></button>').join('')+'</div>'); }
function rpPick(i){ const o=RP_OPT[i]; if(!o) return; C.ui.fx=(C.ui.fx||[]).filter(f=>!/^Сила дикой природы \(/.test(f[0])); C.ui.fx.push(['Сила дикой природы ('+o[0]+')',o[1]+' (пока длится Ярость)','buff']); save(); closeSheet(); fxRender(); if(i===0&&wornArmor()) toast('⚠ Сокол: в доспехе полёт не действует'); }
const RW_OPT=[['Медведь','сопротивление всему урону, кроме силового поля, некротической и психической энергии, излучения'],['Орёл','Рывок и Отход бонусным действием; при входе в Ярость — Рывок и Отход сразу'],['Волк','союзники совершают с преимуществом атаки по врагам в 5 футах от вас']];
function rwPick(i){ const o=RW_OPT[i]; if(!o) return; C.ui.fx=(C.ui.fx||[]).filter(f=>!/^Ярость дикой природы \(/.test(f[0])); C.ui.fx.push(['Ярость дикой природы ('+o[0]+')',o[1]+' (пока длится Ярость)','buff']); save(); closeSheet(); fxRender(); if(wildHeart(14)&&!(C.ui.fx||[]).some(f=>/^Сила дикой природы \(/.test(f[0]))) rpOpen(); }
(function(){ const _r=fxRender; fxRender=function(){ const res=_r.apply(this,arguments); try{ if(!C) return res; const wh=lvOf('barbarian')>=3&&subOf('barbarian')==='wildheart', rw=(C.ui.fx||[]).some(f=>/^Ярость дикой природы \(/.test(f[0])), rp=(C.ui.fx||[]).some(f=>/^Сила дикой природы \(/.test(f[0]));
    if(!fxOn('Ярость')&&(rw||rp)){ C.ui.fx=C.ui.fx.filter(f=>!/^(Ярость|Сила) дикой природы \(/.test(f[0])); save(); _r.apply(this,arguments); }
    else if(wh&&fxOn('Ярость')&&!rw&&window._rwAsk!==C.id+'|'+(C.ui.fx.findIndex(f=>f[0]==='Ярость'))){ window._rwAsk=C.id+'|'+(C.ui.fx.findIndex(f=>f[0]==='Ярость')); setTimeout(()=>openSheet('<h3>Ярость дикой природы <button class="done" onclick="closeSheet()">Готово</button></h3><div class="pick"><h4>Какой зверь на эту Ярость</h4>'+RW_OPT.map((o,i)=>'<button onclick="rwPick('+i+')"><b>'+o[0]+'</b><small>'+esc(o[1])+'</small></button>').join('')+'</div>'),120); }
    if(!fxOn('Ярость')) window._rwAsk=null; }catch(e){ console.warn('rw',e); } return res; }; })();
/* ПА-23, F45-2…6, F45-12: «Помощь» [Aid] (dnd.su — «Подмога») — один эффект: максимум и текущие хиты +5 (+5 за круг выше 2-го); круг хранится в C.ui.aidLv (1 = 2 круг) */
(function(){ const _b=bsum; bsum=function(t){ let r=_b.apply(this,arguments); if(t==='hp.max'){ try{ if(C&&fxOn('Помощь')) r+=5*Math.max(1,+C.ui.aidLv||1); }catch(e){} } return r; }; })();
(function(){ const _a=addFx; addFx=function(n){ if(n==='Подмога'){ n='Помощь'; arguments[0]=n; } if(n!=='Помощь'||!C||fxOn('Помощь')) return _a.apply(this,arguments); const args=arguments, v=C.d.vitality=C.d.vitality||{};
  if(isDead()){ deadToast('«Помощь» на мёртвого не действует'); return; }
  const go=raw=>{ const x=parseInt(raw,10), lv=Math.max(2,Math.min(9,x||2)), k=lv-1, cur=v['hp-current']?.value, had=cur!=null&&cur!=='', h0=had?hp():null; C.ui.aidLv=k; _a.apply(this,args); if(!fxOn('Помощь')) return;
    if(had){ hpRaise(h0+5*k,{was:h0}); } save(); render(); applyCollapse(); toast((String(raw).trim()!==String(lv)?'Круг ячейки — от 2 до 9, взят '+lv+'-й.<br>':'')+'«Помощь»: максимум и текущие хиты +'+(5*k)+(h0===0?'. Вы снова в сознании':'')); };
  if(window.prompt!==NATIVE_PR){ go(2); return; } askText('«Помощь»: круг ячейки (2–9)','2',{num:1,min:2,max:9}).then(r=>{ if(r!=null) go(r); }); }; })();
/* эффект закончился (✕, отдых, время) — текущие хиты не выше максимума и в данных; старое имя «Подмога» → «Помощь» */
(function(){ const _r=render; render=function(){ try{ if(C){ const F=C.ui.fx||[]; if(F.some(f=>f&&/^Подмога( |$)/.test(f[0]))){ const has=F.some(f=>/^Помощь( |$)/.test(f[0])&&!/союзника$/.test(f[0].replace(' (от союзника)',''))); C.ui.fx=F.filter(f=>!(has&&/^Подмога( |$)/.test(f[0]))).map(f=>/^Подмога( |$)/.test(f[0])?[f[0].replace('Подмога','Помощь'),...f.slice(1)]:f); }
  if(C.ui.aidLv!=null&&!fxOn('Помощь')){ delete C.ui.aidLv; const v=C.d.vitality||{}, c=v['hp-current']?.value, m=hpMax(); if(c!=null&&c!==''&&m>0&&+c>m) v['hp-current']={...v['hp-current'],value:m}; save(); } } }catch(e){} return _r.apply(this,arguments); }; })();
/* Р5 к33, ПА-24: «Опрокинутый» в полёте — подсказка о падении */
(function(){ const _a=addFx; addFx=function(n){ const r=_a.apply(this,arguments); try{ const fly=fxHas('Полёт')||(typeof fxSpeeds==='function'&&/полёт/i.test(JSON.stringify(fxSpeeds()||''))); if((n==='Опрокинутый'&&fly)||(n==='Полёт'&&fxHas('Опрокинутый'))) toast('<b>Опрокинутый в полёте</b> — существо падает, если не умеет парить (урон от падения 1к6 за каждые 10 футов)'); }catch(e){} return r; }; })();
/* Р5 к33, ПА-4: «Мастерство оружия» (PHB 2024) — свойство мастерства только у выбранных видов оружия.
   Варвар 2 (4 ур. 3, 10 ур. 4), воин 3 (4/10/16 ур. — 4/5/6), паладин, следопыт, плут — 2. Выбор — C.ui.wm (пока не выбран — показано у всего оружия, как раньше). */
function wmMax(){ if(!C) return 0; const t={barbarian:[[1,2],[4,3],[10,4]],fighter:[[1,3],[4,4],[10,5],[16,6]],paladin:[[1,2]],ranger:[[1,2]],rogue:[[1,2]]}; let r=0;
  Object.entries(t).forEach(([k,st])=>{ const L=typeof lvOf==='function'?lvOf(k):0; if(!L) return; let c=0; st.forEach(([l,n])=>{ if(L>=l) c=n; }); r+=c; }); return r; } /* Р7, F45-14: виды от разных классов складываются — в исключениях мультикласса (SRD 5.2.1) мастерства нет */
/* F45-8: черта «Мастер оружия» — мастерство одного вида сверх классового; вид записан в тексте черты */
function wmFeatNode(){ try{ const b=(docData('feats').content||[]).find(x=>/^Мастер оружия(?! и)/.test(plainInl(x.content?.find(c=>c.type==='spoilerSummary')||{}).trim())); if(!b) return null; let t=null; (function w(n){ if(n.type==='text'&&/^Мастерство оружия: /.test(n.text||'')) t=n; (n.content||[]).forEach(w); })(b); return {b,t}; }catch(e){ return null; } }
function wmFeat(){ if(!C) return ''; const x=C.d.text?.feats&&wmFeatNode(); const m=x&&x.t&&x.t.text.match(/^Мастерство оружия: ([^(]+?)\s*(?:\(|\.?$)/); return m?m[1]:''; }
function wmFeatOpen(){ const cur=wmFeat(); openSheet('<h3>Мастер оружия: вид оружия <button class="done" onclick="closeSheet()">Готово</button></h3><div class="note">Черта даёт свойство мастерства одного вида простого или воинского оружия, которым вы владеете. Вид можно сменить после долгого отдыха.</div><div class="pick">'+WEAPONS.filter(w=>w[6]&&wProfOk({name:{value:w[0]},isProf:false})).map(w=>'<button class="'+(w[0]===cur?'on':'')+'" onclick="wmFeatSet(\''+jsq(w[0])+'\')"><b>'+(w[0]===cur?'✔ ':'')+esc(w[0])+'</b><small>'+esc(w[6])+'</small></button>').join('')+'</div>'); }
function wmFeatSet(n){ const x=wmFeatNode(); if(!x) return closeSheet(); const w=WEAPONS.find(y=>y[0]===n), tx='Мастерство оружия: '+n+(w&&w[6]?' (свойство «'+w[6]+'»)':'')+'.'; if(x.t) x.t.text=tx; else featNote('Мастер оружия',null,tx); C.ui.todo=todoList().filter(z=>!(z.k==='multi'&&z.n==='Мастер оружия')); save(); closeSheet(); render(); applyCollapse(); }
(function(){ const _b=blkExtra; blkExtra=function(t){ let h=_b.apply(this,arguments)||''; if(/^Мастер оружия(?! и)/.test(t)) h+='<button class="btn" style="margin:6px 0" onclick="event.stopPropagation();wmFeatOpen()">'+(wmFeat()?'Сменить вид оружия':'Выбрать вид оружия')+'</button>'; return h; }; })();
function wmHas(c){ if(!c||!c[6]) return false; if(wmFeat()===c[0]) return true; const M=wmMax(); if(!M) return false; const L=C.ui.wm; return !Array.isArray(L)||L.includes(c[0]); }
/* F67-1, SRD 5.2.1: варвар и воин меняют после долгого отдыха один вид, паладин, следопыт и плут — весь выбор */
const WM_ALL=['barbarian','fighter','paladin','ranger','rogue'], WM_GEN={barbarian:'варвара',fighter:'воина',paladin:'паладина',ranger:'следопыта',rogue:'плута'};
function wmSwap(ks){ const a=ks.filter(k=>k==='barbarian'||k==='fighter'), b=ks.filter(k=>!a.includes(k)), g=x=>x.map(k=>WM_GEN[k]).join(' и ');
  if(!b.length) return 'После долгого отдыха можно сменить '+(a.length>1?'по одному виду от '+g(a):'один вид')+'.'; if(!a.length) return 'После долгого отдыха можно выбрать другие виды.';
  return 'После долгого отдыха из видов от '+g(a)+' можно сменить '+(a.length>1?'по одному':'один')+', от '+g(b)+' — все.'; }
function wmPick(){ const M=wmMax(); if(!M) return; const L=Array.isArray(C.ui.wm)?C.ui.wm:[]; const onlyBarb=lvOf('barbarian')>0&&!['fighter','paladin','ranger','rogue'].some(k=>lvOf(k)>0); /* F45-13: варвар — только рукопашное */ const ws=WEAPONS.filter(w=>w[6]&&wProfOk({name:{value:w[0]},isProf:false})&&!(onlyBarb&&(/боеприпас/i.test(w[3])||w[0]==='Дротик')&&!L.includes(w[0])));
  openSheet('<h3>Мастерство оружия <button class="done" onclick="closeSheet()">Готово</button></h3><div class="note">Выберите '+M+' вид'+(M<5?'а':'ов')+' оружия, которым владеете: свойство мастерства действует только у них. '+wmSwap(WM_ALL.filter(k=>lvOf(k)>0))+' Выбрано: <b>'+L.length+' / '+M+'</b>.</div><div class="pick">'+ws.map(w=>{ const on=L.includes(w[0]); return '<button class="'+(on?'on':'')+'" onclick="wmTog(\''+jsq(w[0])+'\')"><b>'+(on?'✔ ':'')+esc(w[0])+'</b><small>'+esc(w[6])+'</small></button>'; }).join('')+'</div>'); }
if(typeof TODO_DYN!=='undefined') TODO_DYN.push(()=>{ const M=wmMax(), n=Array.isArray(C.ui.wm)?C.ui.wm.length:0; return n<M?[{id:'wm:'+M,t:'Мастерство оружия: выбрано '+n+' из '+M,b:'<button class="btn pri" style="margin:6px 6px 0 0" onclick="event.stopPropagation();wmPick()">Выбрать</button>'}]:[]; });
function wmTog(n){ const M=wmMax(); const L=Array.isArray(C.ui.wm)?C.ui.wm:(C.ui.wm=[]); const i=L.indexOf(n); if(i>=0) L.splice(i,1); else if(L.length>=M){ toast('Мастерство оружия: уже выбрано '+M+' — снимите один, чтобы выбрать другой'); return; } else L.push(n); save(); render(); const y=$('sheet').scrollTop; wmPick(); $('sheet').scrollTop=y; }
(function(){ const _w=weaponRows; weaponRows=function(){ if(!C) return _w.apply(this,arguments); const W=C.d.weaponsList||[], st=[]; try{ W.forEach(w=>{ const c=wCat(w); if(c&&c[6]&&!wmHas(c)){ st.push([c,c[6],w,w.notes?.value]); c[6]=''; if(w.notes&&typeof w.notes.value==='string') w.notes.value=w.notes.value.replace(/\.?\s*Мастерство:\s*[^.]*\.?/,'').trim(); } }); var r=_w.apply(this,arguments); }
    finally{ st.forEach(([c,m,w,nv])=>{ c[6]=m; if(w.notes&&nv!==undefined) w.notes.value=nv; }); }
    const M=wmMax(); if(M&&W.length){ const n=Array.isArray(C.ui.wm)?C.ui.wm.length:0; r+='<button class="btn" style="width:100%;margin-top:8px" onclick="wmPick()">Мастерство оружия: '+(Array.isArray(C.ui.wm)?'выбрано '+n+' из '+M:'выберите '+M)+'</button>'; } return r; }; })();

/* круг 34, ПА2-6: воззвания колдуна и метамагия — это умения класса: на вкладке «Умения» показываем их в «Умениях и способностях» (в данных остаются на месте) */
(function(){ const _r=renderFeats; renderFeats=function(){ const r=_r.apply(this,arguments); try{ const t=$('tab-feats'), S=k=>t.querySelector('h2[data-k="'+k+'"]')?.nextElementSibling, a=S('Умения и способности'), b=S('Дополнительные способности'); if(!a||!b||!a.classList.contains('sec')||!b.classList.contains('sec')) return r;
  [...b.querySelectorAll('.blk')].forEach(x=>{ if(/^(Воззвание|Метамагия)$/i.test(x.querySelector('.head .tag')?.textContent.trim()||'')){ a.querySelector(':scope>.empty')?.remove(); const ab=a.querySelector(':scope>.addbtn'); if(ab) a.insertBefore(x,ab); else a.appendChild(x); } }); if(!b.children.length) b.innerHTML='<div class="empty">Пусто</div>'; }catch(e){ console.warn('inv',e); } return r; }; })();
/* круг 34, ПБ2-5: пустая «Магия» при невыбранных заклинаниях черты — кнопка выбора */
(function(){ const _r=renderMagic; renderMagic=function(){ const r=_r.apply(this,arguments); try{ const e=$('tab-magic').querySelector(':scope>.empty'), t=e&&miPending(); if(t) e.insertAdjacentHTML('beforeend','<br><br>Черта «'+esc(miFind(t)?.t||t)+'»: не выбрано — '+esc(miMissing(t))+'.<br><button class="btn pri" style="margin-top:8px" data-t="'+esc(t)+'" onclick="miPick(this.dataset.t)">Выбрать заклинания черты</button>'); }catch(e){} return r; }; })();
/* Р7, V3-7: больше 6 эффектов — первые 5 на виду, остальные под строкой с их названиями */
(function(){ const _f=fxRows; fxRows=function(){ const h=_f.apply(this,arguments); try{ const F=C.ui.fx||[]; if(F.length<=6) return h; const b=document.createElement('div'); b.innerHTML=h; const L=[...b.querySelectorAll(':scope>.card.fx')]; if(L.length!==F.length) return h; const rest=L.slice(5); const d=document.createElement('details'); d.className='fxmore'; if(window.FXMORE) d.setAttribute('open',''); d.setAttribute('ontoggle','window.FXMORE=this.open'); d.innerHTML='<summary><i>▸</i><b>Ещё '+rest.length+'</b><span>'+esc(F.slice(5).map(f=>f[0]).join(', '))+'</span></summary>'; rest[0].before(d); rest.forEach(x=>d.appendChild(x)); return b.innerHTML; }catch(e){ return h; } }; })();

/* ================= Р8 круг 36: второй класс получает то же, что основной (ПГ-3, ПГ-5, ПГ-6; PHB 2024 «Мультикласс») =================
   e = запись C.ui.mc {k,L,sub,fx}; fx — по какой уровень класса уже начислено. Всё начисление — через mcFxRun(e); учёт — см. mcGot ниже. */
/* одинаковые id у двух классов (Проведение божественности, псионическая энергия) — отдельные запасы */
function resSubCls(id){ const m=String(id).match(/-(barbarian|bard|cleric|druid|fighter|monk|paladin|ranger|rogue|sorcerer|warlock|wizard)$/); if(m) return m[1]; const has=k=>Object.keys(CLS[k]?.subs||{}).some(s=>(LU_RES_SUB[s]||[]).some(e=>e[0]===id)); const mine=C?[cls(),...(C.ui.mc||[]).map(m=>m.k)]:[]; return mine.find(has)||''; }
function mcResList(list,k,all){ const before=[cls()]; for(const m of (C.ui.mc||[])){ if(m.k===k) break; before.push(m.k); }
  return (list||[]).map(x=>before.some(b=>all(b).some(y=>y[0]===x[0]))?[x[0]+'-'+k,x[1]+' ('+CLASS_RU[k].toLowerCase()+')',...x.slice(2)]:x); }
const mcClsRes=b=>[...(LU_RES[b]||[]),...(LU_RES2[b]||[])], mcSubRes=b=>{ const s=b===cls()?luSubKey():(C.ui.mc||[]).find(m=>m.k===b)?.sub; return s?LU_RES_SUB[s]||[]:[]; };
function mcProf(t,label){ if(!hasProf(t.slice(5))) (C.d.bonuses=C.d.bonuses||[]).push({target:t,mode:'upgrade',value:1,source:{kind:'classFeature',refId:'multiclass',label}}); }
function langProfAdd(n){ const s=pfState(); if(s.langs.includes(n)) return; pfWriteText(s.tools,s.langs.concat(n)); }
const ORDER_OPT={cleric:[['Защитник','Владение воинским оружием и тяжёлыми доспехами.'],['Чудотворец','Ещё один заговор жреца и + модификатор Мудрости (минимум +1) к проверкам Магии и Религии.']],druid:[['Ведун','Ещё один заговор друида и + модификатор Мудрости (минимум +1) к проверкам Магии и Природы.'],['Страж','Владение воинским оружием и средними доспехами.']]};
const ORDER_T={cleric:'Божественный орден: ',druid:'Первозданный порядок: '};
function orderHas(k){ const T=ORDER_T[k]; return ['traits','features','feats'].some(z=>(C.d.text?.[z]?.value?.data?.content||[]).some(n=>String(n.content?.[0]?.content?.[0]?.text||'').startsWith(T))); }
function orderSet(k,n){ const d=C.d; d.bonuses=d.bonuses||[]; luSpoiler('traits',ORDER_T[k]+n,(ORDER_OPT[k].find(x=>x[0]===n)||[])[1]||'',CLASS_RU[k]);
  if(n==='Защитник'){ mcProf('prof.armor-heavy',n); mcProf('prof.weapon-martial',n); } else if(n==='Страж'){ mcProf('prof.armor-medium',n); mcProf('prof.weapon-martial',n); }
  else { ['arcana',n==='Чудотворец'?'religion':'nature'].forEach(x=>d.bonuses.push({target:'skill.'+x,mode:'add',expr:'max(1,[WIS])',source:{kind:'classFeature',refId:'classFeature',label:n}})); C.ui.extraCantrips=(+C.ui.extraCantrips||0)+1; } }
/* сколько раз взяты метамагия или воззвание n: точное имя, приставка и уточнение в скобках допустимы (F49-1) */
const mcDocN=n=>['features','traits','feats'].flatMap(k=>C.d.text?.[k]?.value?.data?.content||[]).filter(x=>{ const t=String(x.content?.[0]?.content?.[0]?.text||'').trim(); return luNameNew(t)===n||luTtlIs(t.replace(/^(?:Метамагия|(?:Таинственное )?воззвание)\s*[:—–]\s*/i,''),n); }).length, mcDocHas=n=>mcDocN(n)>0;
const INV_MANY=['Мучительный взрыв','Мистическое копьё','Отталкивающий заряд','Уроки древних']; /* PHB 2024: можно брать несколько раз */
const WIZ_SCH=['arcana','history','investigation','medicine','nature','religion'];
Object.assign(FEAT_PICK_K,{
  ordcleric:{what:'Божественный орден',need:()=>1,opts:()=>ORDER_OPT.cleric.map(o=>['ordc:'+o[0],o[0],o[1]])},
  orddruid:{what:'Первозданный порядок',need:()=>1,opts:()=>ORDER_OPT.druid.map(o=>['ordd:'+o[0],o[0],o[1]])},
  meta:{what:'Метамагия',need:()=>2,opts:()=>META.filter(m=>!mcDocHas(m[0])).map(m=>['mt:'+m[0],m[0],m[1]])},
  inv:{what:'Таинственные воззвания',need:()=>1,opts:()=>INV.filter(x=>x[1]<=lvOf('warlock')&&(!mcDocHas(x[0])||INV_MANY.includes(x[0]))).map(x=>{ let q=''; try{ q=invReqMiss(x); }catch(e){} return ['inv:'+x[0],x[0],x[2]+(q?' ⚠ Нужно: '+q:'')]; })},
  lang:{what:'Языки',need:()=>1,opts:()=>{ const h=pfState().langs; return LANGS.concat(LANGS_RARE.filter(l=>!/только/.test(l[1]))).filter(l=>!h.includes(l[0])).map(l=>['lang:'+l[0],l[0]]); }},
  bsk:{what:'Навык варвара',need:()=>1,opts:()=>CLS.barbarian.skills.filter(k=>SKILLS[k]&&!skillP(k)).map(k=>['s:'+k,SKILLS[k][0]])},
  wexp:{what:'Экспертиза — навык учёного с владением',need:()=>1,opts:()=>WIZ_SCH.filter(k=>(+skillP(k)||0)===1).map(k=>['x:'+k,SKILLS[k][0]])}
});
['fighter','paladin','ranger'].forEach(k=>{ FEAT_PICK_K['style'+k]={what:'Боевой стиль',need:()=>1,opts:()=>STYLES.concat(STYLES_ALT[k]?[STYLES_ALT[k]]:[]).filter(s=>!styleHas(s[0])).map(s=>['sty:'+s[0],s[0],s[1]])}; });
Object.assign(TODO_APPLY,{ ordc:n=>orderSet('cleric',n), ordd:n=>orderSet('druid',n), lang:n=>langProfAdd(n),
  sty:n=>{ C.d.bonuses=C.d.bonuses||[]; luStyleAdd(C.d,n,(kind,label)=>({kind,refId:'multiclass',label})); },
  mt:n=>luSpoiler('features',n,'Метамагия: '+META.find(y=>y[0]===n)[1],'Метамагия'), inv:n=>luSpoiler('features',n,'Воззвание: '+INV.find(y=>y[0]===n)[2],'Воззвание') });
/* выборы уровня n класса k: [вид, сколько, название] */
function mcPicks(k,n){ const P=[], R=CLASS_RU[k]; const a=(kind,need,t)=>P.push([kind,need,t]);
  if(n===1&&(k==='cleric'||k==='druid')) a('ord'+k,1,ORDER_T[k].slice(0,-2));
  if((k==='fighter'&&n===1)||((k==='paladin'||k==='ranger')&&n===2)) a('style'+k,1,'Боевой стиль');
  if(k==='ranger'&&n===2) a('lang',2,'Языки (Искусный исследователь)'); if(k==='rogue'&&n===1) a('lang',1,'Язык (Воровской жаргон)');
  if(k==='sorcerer'&&[2,10,17].includes(n)) a('meta',2,'Метамагия');
  if(k==='warlock'){ const dl=LU_INV[n-1]-(LU_INV[n-2]||0); if(dl>0) a('inv',dl,'Таинственные воззвания'); }
  if(k==='wizard'&&n===2) a('wexp',1,'Экспертиза (Учёный)'); if(k==='barbarian'&&n===3) a('bsk',1,'Первобытное знание');
  const ex={rogue:{6:2},bard:{9:2},ranger:{9:2}}[k]?.[n]; if(ex) a('exp',ex,'Экспертиза');
  return P.map(([kind,need,t])=>({k:'multi',kind,need,n:t+' ('+R.toLowerCase()+', мультикласс)',t:t+' — '+R+' '+n+' ур.: выбрать '+need,L:lvl(),mc:k})); }
/* всё, что даёт класс k на уровне n (кроме текста умений — его пишет mcApply) */
function mcClsFx(k,n,old){ const d=C.d, R=CLASS_RU[k], src=(kind,label)=>({kind,refId:'multiclass:'+k+':'+n,label}); d.bonuses=d.bonuses||[]; d.saves=d.saves||{}; d.resources=d.resources||{};
  const add=(id,o)=>{ const rid='resource:class:'+id, rk=resKey(d,rid); if(!d.resources[rk]||d.resources[rk].isDeleted) d.resources[rk]={id:rid,isShortRest:false,isLongRest:true,isDeleted:false,...o}; };
  if(n===1&&k==='sorcerer') add('innate-sorcery',{name:'Врождённое чародейство',max:2,current:2});
  if(n===1&&k==='paladin') add('lay-on-hands',{name:'Наложение рук',maxExpr:'5*[LVL]',current:5*Math.max(1,lvOf('paladin'))});
  if(n===1&&k==='druid') langProfAdd('Друидический'); if(n===1&&k==='rogue') langProfAdd('Воровской жаргон');
  luClassFx(d,k,n,src);
  (GRANT['cls:'+k]?.[n]||[]).forEach(en=>{ const id=spellByEn(en); if(id) luGrantId(id,R); });
  (LU_FREE['cls:'+k]?.[n]||[]).forEach(x=>{ const [en,ex]=Array.isArray(x)?x:[x]; spellFixedRes(d,en,{maxExpr:ex}); });
  mcPicks(k,n).forEach(x=>{ if(/^ord/.test(x.kind)&&orderHas(k)) return; if(mcTodos(k).some(t=>t.kind===x.kind&&t.n===x.n&&mcTodoLv(k,t)===n)) return;
    if(old){ const c=mcOwn(x.kind); if(c) x.need=Math.min(x.need,c.exp-c.have-c.pend); if(x.need<=0) return; x.t=x.t.replace(/выбрать \d+$/,'выбрать '+x.need); } todoAdd(x); }); }
/* напоминания второго класса k и уровень, за который они даны (у начатых уровня в тексте нет — берётся единственный возможный) */
const mcTodos=k=>todoList().filter(t=>t.k==='multi'&&t.mc===k);
function mcTodoLv(k,t){ const m=String(t.t||'').match(/ (\d+) ур\.: выбрать/); if(m) return +m[1]; const A=[]; for(let n=1;n<=lvOf(k);n++) if(mcPicks(k,n).some(p=>p.kind===t.kind&&p.n===t.n)) A.push(n); return A.length===1?A[0]:0; }
/* сколько стилей / метамагии / воззваний положено по уровням всех классов, уже взято и ждёт выбора */
function mcOwn(kind){ const st=/^style/.test(kind); if(!st&&kind!=='meta'&&kind!=='inv') return null; const same=x=>st?/^style/.test(x):x===kind; let exp=0;
  [[cls(),clsLvl(),luSubKey()],...(C.ui.mc||[]).map(m=>[m.k,+m.L,m.sub])].forEach(([c,L,s])=>{ for(let n=1;n<=L;n++) mcPicks(c,n).forEach(p=>{ if(same(p.kind)) exp+=p.need; }); if(st&&c==='fighter'&&s==='champion'&&L>=7) exp++; });
  const have=st?STYLES.concat(Object.values(STYLES_ALT)).filter(x=>styleHas(x[0])).length:(kind==='meta'?META:INV).reduce((r,x)=>{ const c=mcDocN(x[0]); return r+(INV_MANY.includes(x[0])?c:Math.min(1,c)); },0);
  return {exp,have,pend:todoList().filter(t=>t.k==='multi'&&same(t.kind)).reduce((r,t)=>r+(+t.need||0),0)}; }
/* числа подкласса: [уровень, есть ли уже (null — по листу не видно), начислить] */
const mcAcBase=()=>/^\s*10\s*\+\s*\[DEX\]\s*$/.test(String(C.d.vitality?.ac?.value||'10+[DEX]'));
const mcAcCha=()=>{ const v=C.d.vitality; v.ac={...(v.ac||{}),value:'10+[DEX]+[CHA]'}; };
const VALOR_PR=['armor-medium','armor-label','weapon-martial'];
const MC_SUB_FX={
  gloomstalker:[[3,()=>(C.d.bonuses||[]).some(b=>b.target==='initiative'&&/засад/i.test(String(b.source?.label||''))),()=>C.d.bonuses.push({target:'initiative',mode:'add',expr:'[WIS]',source:{kind:'subclass',refId:'gloomstalker',label:'Угроза из засады'}})]],
  valor:[[3,()=>VALOR_PR.every(hasProf),()=>VALOR_PR.forEach(p=>mcProf('prof.'+p,'Коллегия доблести'))]],
  light:[[6,()=>{ const w=resOf('resource:subclass:warding-flare'); return !w||!!w.isShortRest; },()=>{ const w=resOf('resource:subclass:warding-flare'); w.isShortRest=true; w.icon='short-rest'; }]],
  champion:[[7,null,k=>todoAdd({k:'multi',kind:'stylefighter',need:1,n:'Дополнительный боевой стиль (воин, мультикласс)',t:'Дополнительный боевой стиль — Воин 7 ур.: выбрать 1',L:lvl(),mc:k})]],
  draconic:[[3,()=>!mcAcBase(),mcAcCha]], dance:[[3,()=>!mcAcBase(),mcAcCha]],
  illusionist:[[3,null,()=>{ const id=spellByEn('Minor Illusion'); if(id&&(C.lss.spells?.prepared||[]).includes(id)) C.ui.extraCantrips=(+C.ui.extraCantrips||0)+1; }]] };
function mcSubList(k,sub){ const R=(MC_SUB_FX[sub]||[]).slice(); if(MC_THIRD[k]===sub) R.push([3,()=>!!spellAb(),()=>{ C.d.spellsInfo={...(C.d.spellsInfo||{}),base:{code:'int'}}; }]);
  if(sub==='land'&&C.ui.landType) Object.entries(GRANT['sub:land:'+C.ui.landType]||{}).forEach(([n,L])=>{ const ids=L.map(spellByEn).filter(Boolean); R.push([+n,()=>ids.every(id=>(C.lss.spells?.granted||[]).some(g=>g.id===id)),()=>ids.forEach(id=>luGrantId(id,'Круг земли: '+LAND_RU[C.ui.landType]))]); });
  return R; }
function mcSubFx(k,sub,n){ C.d.bonuses=C.d.bonuses||[]; mcSubList(k,sub).forEach(([l,has,go])=>{ if(l===n&&!(has&&has())) go(k); }); }
/* ресурсы класса и подкласса по текущему уровню; неистраченный остаток растёт вместе с максимумом */
function mcResSync(e){ const d=C.d; d.resources=d.resources||{};
  /* F49-9: v59 записала запас под общим id, а первому классу он по уровню ещё не положен — это запас второго класса */
  [[LU_RES[e.k],mcClsRes,'class'],[LU_RES2[e.k],mcClsRes,'class'],[e.sub?LU_RES_SUB[e.sub]:null,mcSubRes,'subclass']].forEach(([L,all,kd])=>mcResList(L,e.k,all).forEach((y,i)=>{ const x=L[i], o='resource:'+kd+':'+x[0], n='resource:'+kd+':'+y[0]; if(o===n||!d.resources[o]||d.resources[o].isDeleted||d.resources[n]) return; const B=[]; for(const k of [cls(),...(C.ui.mc||[]).map(m=>m.k)]){ if(k===e.k) break; B.push(k); } if(B.some(k=>all(k).some(z=>z[0]===x[0]&&lvOf(k)>=z[3]))) return; d.resources[n]={...d.resources[o],id:n,name:y[1]}; delete d.resources[o]; }));
  const had=new Set(Object.keys(d.resources));
  luResAdd(d,mcResList(LU_RES[e.k],e.k,mcClsRes),+e.L,'class'); luResAdd(d,mcResList(LU_RES2[e.k],e.k,mcClsRes),+e.L,'class'); if(e.sub) luResAdd(d,mcResList(LU_RES_SUB[e.sub],e.k,mcSubRes),+e.L,'subclass');
  Object.entries(d.resources).forEach(([k,r])=>{ if(!had.has(k)) r.current=rmax(r); }); }
/* круг 37, F48-1. Начисленное хранится раздельно для класса и подкласса: fx / sfx — «всё по уровень N», skip / sskip — отдельные уровни сверх этого.
   Уровень, уже отмеченный, второй раз не начисляется, поэтому порядок «кнопка → уровень» и «уровень → кнопка» даёт один итог. v:2 — запись проверена этой версией;
   записи v60 без неё восстанавливаются по снимкам повышений (mcEv60) и по самому листу. lost — уровни подкласса, потерянные v60; dup — удвоенное v60. */
const mcGot=(e,n,s)=>n<=(+e[s?'sfx':'fx']||0)||(e[s?'sskip':'skip']||[]).includes(n);
function mcFxRun(e,old){ mcResSync(e); for(let n=1;n<=+e.L;n++) if(!mcGot(e,n)) mcClsFx(e.k,n,old); e.fx=+e.L; delete e.skip; if(e.sub) mcSubRun(e); }
function mcSubRun(e){ mcResSync(e); for(let n=1;n<=+e.L;n++) if(!mcGot(e,n,1)) mcSubFx(e.k,e.sub,n); e.sfx=+e.L; delete e.sskip; }
/* уровни, взятые в v60 до нажатия «Добавить недостающее»: снимок v:2, где у класса ещё нет fx */
const MC_SNAP=new WeakMap();
function mcSnap(u,k){ let x=MC_SNAP.get(u); if(!x) MC_SNAP.set(u,x={}); if(!(k in x)){ try{ x[k]=JSON.parse(u[k]||'{}'); }catch(e){ x[k]={}; } } return x[k]; }
function mcEv60(e){ const U=C.ui.lvlUndo||[], my=L=>(Array.isArray(L)?L:[]).find(m=>m.k===e.k); return U.flatMap((u,i)=>{ if(u.v!==2) return []; const m=my(mcSnap(u,'ui').mc); if(!m||m.v||m.fx!=null||!(+m.L>0)) return []; const nx=i+1<U.length?my(mcSnap(U[i+1],'ui').mc):e; return nx&&+nx.L===+m.L+1?[{n:+m.L+1,TL:+u.from+1,sub:!!m.sub,u}]:[]; }); }
function mcLost(e,ev){ if(!e.sub||e.sfx==null) return []; return [...new Set(mcSubList(e.k,e.sub).filter(([n,has])=>n<=+e.L&&(has?!has():ev.some(x=>x.n===n&&!x.sub))).map(x=>x[0]))]; }
/* записанная в лист скорость и сколько в ней от классов и черт */
const mcSpdRec=d=>{ const b=(d.bonuses||[]).filter(x=>x.target==='speed.walk'&&x.mode==='set').pop(); return +(b?b.value:d.vitality?.speed?.value)||30; };
function mcSpdDue(d,mc,got){ const sum=(k,L,f)=>{ let r=0; for(let n=1;n<=L;n++) if(!f||f(n)) r+=luSpdAt(k,n); return r; }; const M=(mc||[]).filter(m=>CLS[m.k]), ml=(+d.info?.level?.value||1)-M.reduce((r,m)=>r+(+m.L||0),0), has=n=>luHasFeat(n,d);
  return sum(d.info?.charClass?.id||cls(),ml)+M.reduce((r,m)=>r+sum(m.k,+m.L,n=>got(m,n)),0)+(has('Быстрый')?10:0)+(has('Дар скорости')?30:0); }
/* F50-4: доказано, только если вся записанная скорость сходится: вид + классы и черты + повтор. Не сходится — причина может быть любой */
const mcSpdFits=x=>{ const b=(typeof spdSpecies==='function'?spdSpecies():null)??SPEC[C.d.info?.race?.id]?.spd??null; return b!=null&&mcSpdRec(C.d)===b+mcDueNow()+x; };
/* что v60 начислила второй раз: скорость (по снимку перед уровнем), напоминания о выборах, одинаковые бонусы с одним источником */
function mcBonDup(k){ if((C.ui.mc||[]).find(m=>m.k===k)?.bonOk) return []; const seen=new Set(); return (C.d.bonuses||[]).filter(b=>{ const r=String(b.source?.refId||''); if(!new RegExp('^multiclass:'+k+':\\d+$').test(r)) return false; const q=[r,b.source.label,b.target,b.mode,b.expr??b.value].join('|'); if(seen.has(q)) return true; seen.add(q); return false; }); }
const mcDueNow=()=>mcSpdDue(C.d,C.ui.mc,(m,n)=>m.fx!=null||mcGot(m,n));
/* скорость вписана не приложением (в «Изменить», файлом, предметом) — отличить лишнее от нужного нельзя */
const mcSpdHand=()=>{ const b=(C.d.bonuses||[]).filter(x=>x.target==='speed.walk'&&x.mode==='set').pop(); return !!b&&b.source?.kind!=='origin'; };
const mcOverTxt=kd=>{ const c=mcOwn(kd); if(!c||c.have<=c.exp) return ''; const L=/^style/.test(kd)?STYLES.concat(Object.values(STYLES_ALT)).map(x=>x[0]).filter(styleHas):(kd==='meta'?META:INV).map(x=>x[0]).filter(mcDocHas); return (/^style/.test(kd)?'боевой стиль':kd==='meta'?'метамагия':'воззвания')+': взято '+c.have+' ('+L.join(', ')+'), положено '+c.exp; };
/* sure — удвоение доказано: скорость точно равна расчётной и вписана самим приложением. Иначе (F49-2) — только показать */
function mcDup(e){ let R; if(e.v){ if(!e.dup) return null; const D=e.dup, ids=new Set(todoList().map(t=>t.id)), kn=o=>/^боевой/.test(o)?'style':/^мета/.test(o)?'meta':/^воззв/.test(o)?'inv':o; R={...D,todo:(D.todo||[]).filter(i=>ids.has(i)),over:[...new Set((D.over||[]).map(kn))].filter(mcOverTxt)};
    if(R.spd){ const now=mcSpdRec(C.d), ex=D.due!=null?D.at+mcDueNow()-D.due:null; if(now<D.at||(ex!=null&&now<ex)) R.spd=0; R.sure=!!D.sure&&now===ex&&!mcSpdHand()&&mcSpdFits(R.spd); } }
  else { if(e.fx==null||!e.sub) return null; const ev=mcEv60(e).filter(x=>!x.sub); R={spd:0,todo:[],over:[],chk:[]}; const G={};
    mcTodos(e.k).forEach(t=>{ const n=mcTodoLv(e.k,t); if(n) (G[t.kind+'|'+t.n+'|'+n]=G[t.kind+'|'+t.n+'|'+n]||[]).push([t,n]); });
    Object.values(G).forEach(g=>{ g.sort((x,y)=>x[0].need-y[0].need); const z=ev.find(x=>x.n===g[0][1]); R.todo.push(...g.slice(g.length===1&&z&&+g[0][0].L!==z.TL?0:1).map(x=>x[0].id)); });
    if(ev.length){ const F=ev[0].u, d0=mcSnap(F,'d'), dup=ev.reduce((r,x)=>r+luSpdAt(e.k,x.n),0); if(dup){ const now=mcSpdRec(C.d), dn=mcDueNow(), x=now-mcSpdRec(d0)-(dn-mcSpdDue(d0,mcSnap(F,'ui').mc,mcGot)); if(x>=dup){ R.spd=dup; R.at=now; R.due=dn; R.sure=x===dup&&!mcSpdHand()&&mcSpdFits(dup); } }
      R.over=[...new Set(ev.flatMap(x=>mcPicks(e.k,x.n).map(p=>/^style/.test(p.kind)?'style':p.kind)))].filter(mcOverTxt);
      /* оба выбора уже сделаны: сколько взято, по листу не видно — сказать, сколько положено */
      ev.forEach(x=>mcPicks(e.k,x.n).forEach(p=>{ if(['lang','bsk','exp','wexp'].includes(p.kind)&&!G[p.kind+'|'+p.n+'|'+x.n]) R.chk.push(p.n.replace(/ \([^()]*мультикласс\)$/,'')+' — на '+x.n+' уровне класса положено '+p.need); })); } }
  R.bon=mcBonDup(e.k).length; return R.spd||R.todo.length||R.bon||(R.over||[]).length||(R.chk||[]).length?R:null; }
/* перевести запись прежней версии на раздельный учёт; лист не меняется */
function mcNorm(e){ if(!e||e.v) return; const ev=mcEv60(e), dup=mcDup(e), lost=mcLost(e,ev); if(e.fx==null){ const s=[...new Set([...(e.skip||[]),...ev.map(x=>x.n)])]; if(s.length) e.skip=s; if(e.sub&&e.sfx==null&&s.length) e.sskip=s.slice(); }
  if(lost.length) e.lost=lost; if(dup) e.dup=dup; e.v=2; }
(function(){ const _m=mcApply; mcApply=function(){ const k=MCS&&MCS.k, id=C&&C.id; if(!k||!C) return _m.apply(this,arguments); const e0=(C.ui.mc||[]).find(m=>m.k===k); mcNorm(e0); const L0=e0?+e0.L:0, old=e0&&e0.fx==null;
  const R0={}; Object.values(C.d.resources||{}).forEach(r=>{ if(!r.isDeleted) R0[resK(r)]={max:rmax(r),cur:r.current}; });
  const r=_m.apply(this,arguments); try{ const e=(C.ui.mc||[]).find(m=>m.k===k); if(!e||C.id!==id||+e.L!==L0+1) return r; e.v=2;
    if(old){ /* персонаж из прежней версии: сейчас — только новый уровень, остальное — кнопкой «Добавить» */ const n=+e.L; mcResSync(e); mcClsFx(k,n); (e.skip=e.skip||[]).push(n); if(e.sub){ mcSubFx(k,e.sub,n); (e.sskip=e.sskip||[]).push(n); } } else mcFxRun(e);
    /* ПГ-5: максимум вырос (бонус владения, характеристика, уровень) — остаток растёт на столько же, как при повышении основного класса */
    Object.values(C.d.resources||{}).forEach(x=>{ const o=R0[resK(x)]; if(!o) return; const dm=rmax(x)-o.max; if(dm>0) x.current=(o.cur==null||o.cur==='')?rmax(x):Math.min(rmax(x),+o.cur+dm); });
    save(); render(); }catch(x){ console.warn('mcFx',x); } return r; }; })();
(function(){ const _s=mcSubSet; mcSubSet=function(k,sub){ const e=(C.ui.mc||[]).find(m=>m.k===k), had=!!(e&&e.sub); if(!had) mcNorm(e); const r=_s.apply(this,arguments); try{ if(e&&e.sub&&!had){ mcSubRun(e); save(); render(); if(e.sub==='land'&&!C.ui.landType) sheetAuto(()=>landPick(),500); } }catch(x){ console.warn('mcSubFx',x); } return r; }; })();
/* персонаж, взявший второй класс в прежней версии: предложить добавить недостающее (сами лист не меняем) */
function mcOldMiss(){ return (C?.ui?.mc||[]).filter(e=>CLS[e.k]&&+e.L>0&&(e.fx==null||(e.v?e.lost||[]:mcLost(e,mcEv60(e))).length)); }
function mcOldFix(k){ const e=(C.ui.mc||[]).find(m=>m.k===k); if(!e) return; mcNorm(e); const t0=todoList().length, s0=mcSpdRec(C.d);
  if(e.lost){ e.lost.forEach(n=>mcSubFx(k,e.sub,n)); delete e.lost; } if(e.fx==null) mcFxRun(e,1);
  /* прибавка скорости уже вписана вручную (в число или отдельным бонусом) — вторую не добавляем */
  let dl=mcSpdRec(C.d)-s0, kept=0; if(dl>0){ const b=spdSpecies()??SPEC[C.d.info?.race?.id]?.spd??null; if(b!=null&&mcSpdRec(C.d)-b-mcSpdDue(C.d,C.ui.mc,m=>m.fx!=null)>=dl){ luSpeedAdd(C.d,-dl); kept=dl; dl=0; } }
  save(); render(); toast('<b>'+CLASS_RU[k]+'</b>: недостающее добавлено'+(todoList().length>t0?', выборы — в «Незавершённых выборах» (сделанные раньше вручную отметьте «Не напоминать»)':'')+(dl?'. Скорость теперь '+ftN(speed())+' — если вы уже прибавляли её сами, поправьте':kept?'. Скорость не менялась: прибавка '+ftN(kept)+' уже учтена':''),8000); }
TODO_DYN.push(()=>mcOldMiss().map(e=>({id:'mcfx:'+e.k,t:CLASS_RU[e.k]+' (второй класс) взят в прежней версии приложения: могло не хватать ресурсов, постоянных заклинаний, владений и выборов',b:'<button class="btn pri" style="margin:6px 6px 0 0" onclick="event.stopPropagation();mcOldFix(\''+jsq(e.k)+'\')">Добавить недостающее</button>'})));
/* удвоенное версией v60 — убрать с подтверждением */
/* пункты, которые приложение может убрать само; on — отмечен сразу (сомнений нет) */
function mcDupItems(R){ const T=[]; const nm=t=>t.n.replace(/ \([^()]*мультикласс\)$/,'');
  if(R.spd) T.push({k:'spd',on:!!R.sure,t:'Скорость: '+(R.sure?'':'возможно, ')+'лишние '+ftN(R.spd),d:'Записано '+ftN(mcSpdRec(C.d))+', станет '+ftN(mcSpdRec(C.d)-R.spd)+'.'+(R.sure?'':' Не уверен: число могли поставить вы сами. Если '+ftN(mcSpdRec(C.d))+' — верно, не отмечайте.')});
  const td=todoList().filter(t=>R.todo.includes(t.id)); if(td.length) T.push({k:'todo',on:true,t:'Повторные напоминания: '+[...new Set(td.map(nm))].join(', '),d:'Уходит только повтор напоминания, сделанные выборы не меняются.'});
  const B=mcBonDup(R.k); if(B.length) T.push({k:'bon',on:true,t:'Повторные бонусы: '+[...new Set(B.map(b=>b.source.label))].join(', '),d:'Один такой бонус останется.'}); return T; }
const mcDupOver=R=>(R.over||[]).map(mcOverTxt).filter(Boolean), mcDupTxt=R=>mcDupItems(R).map(x=>x.t.charAt(0).toLowerCase()+x.t.slice(1));
let MCD=null; /* открытое окно: {id,k,sel} */
function mcDupFix(k){ const e=(C.ui.mc||[]).find(m=>m.k===k), R=e&&mcDup(e); MCD=null; if(!R) return; R.k=k; const T=mcDupItems(R), O=mcDupOver(R); MCD={id:C.id,k,sel:new Set(T.filter(x=>x.on).map(x=>x.k))};
  openSheet('<h3>'+CLASS_RU[k]+': что кажется лишним <button class="done alt" onclick="closeSheet()">Закрыть</button></h3>'+(T.length?'<div class="muted" style="margin:6px 0">Прежняя версия могла начислить это дважды. Уберётся только отмеченное, остальное не изменится.</div>'+T.map(x=>'<label class="chk" style="display:block;margin-top:12px"><input type="checkbox" data-k="'+x.k+'" '+(x.on?'checked':'')+' onchange="MCD.sel[this.checked?\'add\':\'delete\'](this.dataset.k)"> '+esc(x.t)+'<small class="muted" style="display:block">'+esc(x.d)+'</small></label>').join(''):'')+
   (O.length?'<div class="lvl-h">Уберите сами</div><div class="note">'+O.map(esc).join('<br>')+'. Что из этого лишнее, решаете вы: на вкладке «Умения» откройте запись и удалите её. Напоминание останется, пока взято больше положенного.</div>':'')+
   ((R.chk||[]).length?'<div class="lvl-h">Проверьте сами</div><div class="note">'+R.chk.map(esc).join('<br>')+'. Не взято ли больше — по листу не видно.</div>':'')+
   '<button class="btn pri" style="width:100%;margin-top:14px" onclick="mcDupGo()">'+(T.length?'Убрать отмеченное':'Понятно')+'</button>'); }
function mcDupGo(){ const M=MCD; MCD=null; if(!M||!C||C.id!==M.id) return closeSheet(); const k=M.k, e=(C.ui.mc||[]).find(m=>m.k===k), R=e&&mcDup(e); if(!R) return closeSheet(); R.k=k; const T=mcDupItems(R), on=x=>M.sel.has(x.k), O=mcDupOver(R);
  if(M.sel.has('spd')&&R.spd) luSpeedAdd(C.d,-R.spd); if(M.sel.has('todo')) C.ui.todo=todoList().filter(t=>!R.todo.includes(t.id));
  if(M.sel.has('bon')){ const B=new Set(mcBonDup(k)); C.d.bonuses=C.d.bonuses.filter(b=>!B.has(b)); }
  mcNorm(e); if(T.some(x=>x.k==='bon'&&!on(x))) e.bonOk=1; if(O.length) e.dup={over:R.over}; else delete e.dup; save(); render(); closeSheet();
  const nm=x=>x.t.split(':')[0].toLowerCase(), A=T.filter(on).map(nm), Z=T.filter(x=>!on(x)).map(nm);
  if(A.length||Z.length||O.length) toast('<b>'+CLASS_RU[k]+'</b>: '+[A.length?'убрано — '+A.join(', ')+(M.sel.has('spd')&&R.spd?' (скорость '+ftN(speed())+')':''):'ничего не убрано',Z.length?'оставлено по вашему выбору — '+Z.join(', '):'',O.length?'осталось лишнее — '+esc(O.join('; '))+', уберите сами в «Умениях»':''].filter(Boolean).join('. '),8000); }
TODO_DYN.push(()=>(C.ui.mc||[]).filter(e=>CLS[e.k]).map(e=>{ const R=mcDup(e); if(!R) return null; R.k=e.k; const T=mcDupTxt(R), O=mcDupOver(R), H=CLASS_RU[e.k]+' (второй класс): ';
  return {id:'mcdup:'+e.k,t:H+[T.length?'прежняя версия могла начислить часть дважды — '+T.join('; '):'',O.length?O.join('; ')+' — лишнее уберите сами в «Умениях»':'',(R.chk||[]).length?'проверьте после прежней версии: '+R.chk.join('; '):''].filter(Boolean).map((s,i)=>i?s.charAt(0).toUpperCase()+s.slice(1):s).join('. '),b:T.length||(R.chk||[]).length?'<button class="btn pri" style="margin:6px 6px 0 0" onclick="event.stopPropagation();mcDupFix(\''+jsq(e.k)+'\')">'+(T.length?'Посмотреть лишнее…':'Проверить…')+'</button>':''}; }).filter(Boolean));
/* F49-1: v61 приняла «Защиту без доспехов» за стиль «Защита» и не дала выбрать боевой стиль второго класса */
const mcStyleMiss=()=>{ const c=(C.ui.mc||[]).length?mcOwn('style'):null; if(!c||c.exp<=c.have+c.pend||!['features','traits'].some(k=>luDoc(k).content.some(x=>/^Защита /.test(String(x.content?.[0]?.content?.[0]?.text||'').trim())))) return []; return C.ui.mc.filter(e=>e.fx!=null&&FEAT_PICK_K['style'+e.k]).flatMap(e=>{ for(let n=1;n<=+e.L;n++){ const p=mcPicks(e.k,n).find(x=>/^style/.test(x.kind)); if(p) return [p]; } return []; }).slice(0,1); };
function mcStyleGo(){ const p=mcStyleMiss()[0]; if(!p) return; todoAdd(p); save(); render(); todoMulti(todoList().slice(-1)[0].id); }
TODO_DYN.push(()=>mcStyleMiss().map(p=>({id:'mcstyle:'+p.mc,t:p.t,b:'<button class="btn pri" style="margin:6px 6px 0 0" onclick="event.stopPropagation();mcStyleGo()">Выбрать</button>'})));
TODO_DYN.push(()=>lvOf('druid')>=3&&subOf('druid')==='land'&&!C.ui.landType?[{id:'land',t:'Круг земли: местность не выбрана',b:'<button class="btn pri" style="margin:6px 6px 0 0" onclick="event.stopPropagation();landPick()">Выбрать</button>'}]:[]);

/* ПГ-7: Аура рвения (Клятва славы, паладин 7): Скорость +10 футов — считается, а не записывается */
function spdGlory(){ return C&&lvOf('paladin')>=7&&subOf('paladin')==='glory'&&!(C.d.bonuses||[]).some(b=>/^speed/.test(String(b.target))&&b.mode==='set'&&!b.disabled&&/рвени|alacrity/i.test(String(b.source?.label||'')))?10:0; }
(function(){ const _f=spdFactors; spdFactors=function(){ const L=_f.apply(this,arguments); try{ if(spdGlory()) L.push({k:'glory',lab:'Аура рвения (Клятва славы 7) +10 футов',act:true,eff:''}); }catch(e){} return L; }; })();

/* ПГ-2: Жизненная сила Древа — при входе в Ярость временные хиты = уровню варвара (не складываются: остаётся большее) */
function rageTemp(){ if(!C||lvOf('barbarian')<3||subOf('barbarian')!=='worldtree'||(typeof rageHeavy==='function'&&rageHeavy())) return; const v=C.d.vitality, was=+v['hp-temp']?.value||0, n=lvOf('barbarian'); const t=n>was; if(t) v['hp-temp']={...(v['hp-temp']||{}),value:n}; save(); render(); setTimeout(()=>toast('<b>Жизненная сила Древа</b>'+(t?'Временные хиты: '+n+' (уровень варвара)':'Временных хитов уже '+was+' — это больше '+n+', осталось прежнее')),80); }
['resStep','addFx'].forEach(fn=>{ const _f=window[fn]; if(typeof _f!=='function') return; window[fn]=function(){ const was=C&&fxOn('Ярость'); const r=_f.apply(this,arguments); try{ if(C&&!was&&fxOn('Ярость')){ rageTemp(); const t=resOf('resource:subclass:travel-tree'); if(t&&!t.isDeleted&&t.current!==rmax(t)){ t.current=rmax(t); save(); } /* круг 51: раз за Ярость */ } }catch(e){ console.warn('rageTemp',e); } return r; }; });

/* ПГ-8: Неумолимая ярость (варвар 11): 0 хитов в Ярости — спасбросок Телосложения Сл 10, +5 за каждое применение до отдыха */
(function(){ const _h=hpApply; hpApply=function(k){ const F0=(C?.ui?.fx||[]).map(f=>[...f]), was=C?hp():0, on=C&&k==='d'&&was>0&&fxOn('Ярость')&&lvOf('barbarian')>=11, wf=C?.ui?.wild?.form||null; const r=_h.apply(this,arguments); try{ if(on&&hp()===0&&!isDead()){ RELR=F0.find(f=>f[0]==='Ярость'); RELW=wf&&!C.ui.wild.form?wf:null; /* F51-4 */ sheetAuto(()=>relRageAsk(),350); } }catch(e){ console.warn('relRage',e); } return r; }; })();
let RELR=null, RELW=null;
/* спасбросок бросает ещё зверь: Телосложение формы */
function relSave(){ const W=C.ui.wild; if(!RELW||!W||W.form) return saveV('con'); W.form=RELW; try{ return saveV('con'); } finally{ W.form=null; } }
function relRageAsk(){ if(!C||hp()!==0||isDead()) return; const dc=10+5*(+C.ui.relRage||0), n=2*lvOf('barbarian'); openSheet('<h3>Неумолимая ярость <button class="done alt" onclick="closeSheet()">Закрыть</button></h3><div class="note">Хиты упали до 0 в Ярости. Спасбросок Телосложения <b>Сл '+dc+'</b> (ваш '+sg(relSave())+'). Успех — хиты становятся '+n+' (удвоенный уровень варвара), Ярость'+(RELW?' и Дикий облик продолжаются':' продолжается')+'. Каждое следующее применение — Сл на 5 выше, до короткого или долгого отдыха.</div><div class="grid2" style="margin-top:10px"><button class="btn pri" onclick="relRage(1)">Успех: '+n+' хитов</button><button class="btn" onclick="relRage(0)">Провал</button></div>'); }
function relRage(ok){ if(!C) return; C.ui.relRage=(+C.ui.relRage||0)+1; if(ok&&hpRaise(2*lvOf('barbarian'),{what:'умение не поможет'})){ const F=C.ui.fx=C.ui.fx||[]; if(RELR&&!fxOn('Ярость')) F.push(RELR); if(RELW&&C.ui.wild&&!C.ui.wild.form) C.ui.wild.form=RELW; } RELR=RELW=null; save(); render(); if(typeof fxRender==='function') fxRender(); closeSheet(); toast(ok?'<b>Неумолимая ярость</b>Хиты: '+hp()+'. Следующий спасбросок — Сл '+(10+5*C.ui.relRage):'Спасбросок провален — 0 хитов, бросайте спасброски от смерти'); }

/* F47-7: погибший и зелье */
(function(){ const _p=potDrink; potDrink=function(i){ const x=C?.ui?.loot?.[i], a=arguments, me=this; if(x&&isDead()&&!/лечени/i.test(x.n||'')){ askThen('Персонаж погиб — выпить зелье он не может. Всё равно потратить «'+x.n+'»?',()=>_p.apply(me,a),{yes:'Потратить'}); return; } return _p.apply(this,arguments); }; })();
/* F47-2, F47-8: самая внешняя обёртка отдыха — погибшему отказ до любых изменений; короткий отдых при 0 хитов — предупреждение. Новые обёртки rest ставить ВЫШЕ */
(function(){ const _r=rest; rest=function(k){ if(!C) return; if(isDead()){ closeSheet(); deadToast(k==='l'?'отдых его не вернёт':'короткий отдых не поможет, ничего не потрачено'); return; }
  const z=k!=='l'&&hpMax()>0&&hp()===0; delete C.ui.relRage; const r=_r.apply(this,arguments); if(z) setTimeout(()=>toast('⚠ По правилам короткий отдых можно начать, только если есть хотя бы 1 хит (сейчас 0). Отдых отмечен, хиты не изменились.',8000),120); return r; }; })();

/* ================= Р8 круг 36, К24-2: именные магпредметы с «+N» — из данных каталога (d — кратко, ts — основа), без кода на предмет ================= */
/* основа для предметов, у которых в каталоге её нет */
const MAGP_BASE=[[/^(чёрный клинок|чёрная погибель|ледяная скорбь|испепелитель|шаламейн)/i,['Двуручный меч']],[/^волна$/i,['Трезубец']],[/^(сокрушитель|сульфурас)/i,['Боевой молот','Молот']],[/^жезл величественной мощи/i,['Булава']],[/^парные клинки/i,['Скимитар']],[/^топор /i,['Секира','Боевой топор']]];
const magStem=s=>String(s).toLowerCase().replace(/ё/g,'е').split(/[^а-яa-z]+/).filter(Boolean).map(w=>w.length>4?w.slice(0,-2):w).join(' ');
function magWpOf(n,x){ const all=WEAPONS.filter(w=>w[0]!=='Безоружный удар'), nm=all.map(w=>w[0]); const b=MAGP_BASE.find(z=>z[0].test(n)); if(b){ const r=b[1].filter(z=>nm.includes(z)); if(r.length) return r; }
  if(x.k==='посох') return ['Боевой посох']; const low=String(x.ts||'').toLowerCase().match(/\(([^)]*)\)/)?.[1]||'';
  if(low&&!/люб/.test(low)){ const r=nm.filter(w=>low.split(/,| или /).some(p=>magStem(p)===magStem(w))); const al=typeof WEAPON_ALIAS!=='undefined'?Object.entries(WEAPON_ALIAS).filter(([a])=>low.split(/,| или /).some(p=>magStem(p)===magStem(a))).map(e=>e[1]):[]; if(r.length||al.length) return [...new Set(r.concat(al))]; }
  const melee=w=>!/боеприпас/i.test(w[3]); if(/ближнего боя/.test(low)) return all.filter(melee).map(w=>w[0]);
  const t=magStem(n+' '+String(x.d||'').slice(0,60)); const own=nm.filter(w=>(' '+t+' ').includes(' '+magStem(w)+' ')); if(own.length) return own;
  if(/возвращающееся/i.test(n)) return all.filter(w=>/метательн/i.test(w[3])).map(w=>w[0]); if(/повторного выстрела|(^| )лук( |$)/i.test(n)) return all.filter(w=>!melee(w)).map(w=>w[0]);
  if(/меч|клинок/i.test(n)) return all.filter(w=>/меч|рапира|скимитар/i.test(w[0])).map(w=>w[0]); return null; }
function magArOf(x){ const low=String(x.ts||x.n).toLowerCase(); if(/^кольчуга ифритов/.test(low)) return ['chainshirt','chain']; /* F48-6 */ if(/чешуйчат/.test(low)) return ['scale']; const M=[[/полулат/,'halfplate'],[/латный|латы/,'plate'],[/кольчужная рубаха/,'chainshirt'],[/кольчуг(?!ж)/,'chain'],[/пённый кожан|паный кожан/,'studded']]; const r=/люб/.test(low)?[]:M.filter(([re])=>re.test(low)).map(e=>e[1]); return r.length?r:null; }
function magPlusCat(n){ let x=null; try{ x=typeof CATX!=='undefined'&&CATX.byName?CATX.byName[n]:null; }catch(e){} if(!x||/^боеприпас|^обмотки/i.test(n)) return null; const d=String(x.d||'');
  if(x.k==='доспех'||x.k==='щит'){ const m=d.match(/^\+(\d) к КЗ(?! против)/); return m?{kind:x.k==='щит'?'Щит':'Доспех',N:+m[1],gen:false,label:n,only:x.k==='щит'?null:magArOf(x)}:null; }
  if(!/^(оружие|посох|жезл)$/.test(x.k)) return null; const m=d.match(/\+(\d) к атаке(?:, урону| и урону)/)||d.match(/(?:боевой посох|серп|кинжал|булава|молот[^:;]*|меч[^:;]*)[:,]? ?\+(\d)(?! к (?:сл|кз))/i)||d.match(/(?:^|скимитаров-артефактов: )\+(\d),/); if(!m&&!(x.k==='оружие'&&wxOf(n))) return null; return {kind:'Оружие',N:m?+m[1]:0,gen:false,label:n,only:magWpOf(n,x),txt:d.replace(/\.$/,'')}; }
/* преимущество на инициативу и проверки, безоружный удар, вид дракона */
(function(){ const _i=initTag; initTag=function(){ let r=_i.apply(this,arguments); try{ const nw=mix2().filter(x=>x.m.init&&(!x.m.shield||shieldOn())).map(x=>x.n); if(nw.length){ const adv=(r?r.adv:[]).concat(nw), dis=r?r.dis:[]; r={adv,dis,t:dis.length?'обычно':'преим.'}; } }catch(e){} return r; }; })();
(function(){ const _m=fxRollMods; fxRollMods=function(kind,a,k){ const r=_m.apply(this,arguments); try{ if(C&&kind==='check') mix2().forEach(x=>{ if((x.m.chk||[]).includes(a)||(k&&(x.m.sk||[]).includes(k))) r.adv.push(x.n); }); }catch(e){} return r; }; })();
(function(){ const _w=wCalc; wCalc=function(w){ const R=_w.apply(this,arguments); try{ if(/^Безоружный удар/i.test(String(w?.name?.value||''))){ const f=mix2().filter(x=>x.m.fist).map(x=>[+(x.n.match(/\+\s*(\d)/)||[0,1])[1],x.n]).sort((a,b)=>b[0]-a[0])[0]; if(f){ const oa=itOff(f[1],'watk'), od=itOff(f[1],'wdmg'); if(!oa) R.atk+=f[0]; if(!od) R.dmg+='+'+f[0]; R.extra.push(f[1]+': +'+f[0]+(oa||od?(oa&&od?' уже внесён в оружие':oa?' к урону (к атаке — уже внесён)':' к атаке (к урону — уже внесён)'):' к атаке и урону')+'; урон можно сделать силовым'); } } }catch(e){} return R; }; })();
(function(){ const _r=rsAuto; rsAuto=function(){ const R=_r.apply(this,arguments); try{ mix2().filter(x=>x.m.drag).forEach(x=>{ const v=x.n.replace(/^доспех из драконьей чешуи|^dragon scale mail/i,'').toLowerCase(), k=Object.keys(RS_DRAG_RU).find(z=>v.includes(z)), t=k?RS_DRAG[RS_DRAG_RU[k]]:rsType(v); R.push({t:t||'вид урона по дракону',k:'res',src:x.n,note:t?'':'укажите дракона в названии, например «Доспех из драконьей чешуи (красный)»'}); }); }catch(e){} return R; }; })();
/* справочники и фолианты: +2 к характеристике навсегда, максимум 30 */
const MAG_BOOK=[[/^справочник быстроты действий|manual of quickness/i,'dex'],[/^справочник полезных упражнений|manual of gainful/i,'str'],[/^справочник телесного здоровья|manual of bodily/i,'con'],[/^фолиант лидерства и влияния|tome of leadership/i,'cha'],[/^фолиант понимания|tome of understanding/i,'wis'],[/^фолиант чистых мыслей|tome of clear/i,'int']];
function magBook(n){ return (MAG_BOOK.find(b=>b[0].test(String(n||'').trim()))||[])[1]||''; }
function magBookUse(i){ const x=(C.ui.loot||[])[i], a=x&&magBook(x.n); if(!a) return; const s=+(C.d.stats?.[a]?.score||10), to=Math.min(30,s+2); if(to<=s) return toast(AB_RU[a]+' уже '+s+' — максимум 30');
  askThen('Изучить «'+x.n+'» (48 часов за 6 дней или меньше)? '+AB_RU[a]+' станет '+to+' (было '+s+'). Книга теряет магию.',()=>{ C.d.stats[a]={...(C.d.stats[a]||{name:a}),score:to}; const n=x.n; { const u=(C.ui.lvlUndo||[]).slice(-1)[0]; if(u){ const at=(C.d.attunementsList||[]).find(z=>z.value===n); (u.books=u.books||[]).push({x:JSON.parse(JSON.stringify(x.qty!=null?{...x,qty:1}:x)),at:at&&!(+x.qty>1)?JSON.parse(JSON.stringify(at)):null}); } } /* F48-7: откат снимет +2 — книга вернётся */ if(x.qty!=null&&+x.qty>1) x.qty=+x.qty-1; else { C.ui.loot.splice(i,1); C.d.attunementsList=(C.d.attunementsList||[]).filter(z=>z.value!==n); } save(); render(); toast('<b>'+AB_RU[a]+' '+to+'</b>«'+esc(n)+'» изучен'); },{yes:'Изучить'}); }

/* ================= Р9 круг 37, F48-2: бонус предмета и такой же бонус, внесённый руками =================
   Ничего не вычитаем: предупреждаем и даём выключить автоматический бонус (C.ui.itemOff). Новый предмет с числом — строка в IT_AUTO или поле в MIX2. */
const IT_K={ac:['к КЗ',/^ac$/],save:['к спасброскам',/^save\./],check:['к проверкам навыков',/^skill\./],init:['к инициативе',/^initiative$/],skill:['к навыку',/^skill\./],atk:['к атаке заклинаниями',/^(spell.*(atk|attack)|attack\.spell)/i],dc:['к Сл заклинаний',/^spell.*dc|^dc/i],stat:['к характеристике',/^stat\..*score$/],pb:['к бонусу владения',/^prof(iciency)?$/],hp:['к максимуму хитов (уровень)',/^hp\.max$/],watk:['к атаке без оружия',/^attack\.weapon$/],wdmg:['к урону оружием',/^damage/]};
const itN=n=>+(String(n).match(/\+\s*(\d)/)||[0,1])[1];
const IT_AUTO=[[/плащ защиты|cloak of protection/i,{ac:1,save:1}],[/кольцо защиты(?!\s+разума)|ring of protection/i,{ac:1,save:1}],[/наручи защиты/i,{ac:2}],[/камень удачи/i,{save:1,check:1,init:1}],[/посох силы|staff of power/i,{ac:2,save:2,atk:2}],[/посох магов|staff of the magi/i,{atk:2}],[/мантия архимага|robe of the archmagi/i,{atk:2,dc:2}],[/перчатки воровства|gloves of thievery/i,{skill:5}],[/камень айун \(защита\)|ioun stone \(protection\)/i,{ac:1}],[/камень айун \(искусность\)|ioun stone \(mastery\)/i,{pb:1}],[/наручи стрельбы из лука|bracers of archery/i,{wdmg:2}]];
/* все числовые бонусы, которые действующий предмет даёт сам: [{k,v,rx}] */
function itAuto(n){ const R=[], add=(k,v,rx)=>{ if(v&&!R.some(x=>x.k===k)) R.push({k,v,rx}); }; n=String(n||'').trim(); if(!n) return R;
  IT_AUTO.forEach(([rx,o])=>{ if(rx.test(n)) Object.entries(o).forEach(([k,v])=>add(k,v,rx)); }); MIX_AB.forEach(([rx])=>{ if(rx.test(n)) add('stat',2,rx); });
  const f=FOCI.find(x=>x[0].test(n)); if(f){ add('atk',itN(n),f[0]); if(f[2]) add('dc',itN(n),f[0]); }
  MIX2.forEach(m=>{ if(!m.rx.test(n)) return; ['ac','save','atk','dc'].forEach(k=>add(k,m[k],m.rx)); if(m.skill) add('skill',Object.values(m.skill)[0],m.rx); if(m.hpLvl) add('hp',lvl(),m.rx); if(m.gs&&gsBelt().length) add('stat',4,m.rx); if(m.fist){ add('watk',itN(n),m.rx); add('wdmg',itN(n),m.rx); } }); return R; }
const itNorm=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[+\d«»"()]/g,' ').replace(/[-_:.,]/g,' ').replace(/\s+/g,' ').trim();
/* внесённое руками с тем же источником: бонусы листа и число в самом «Безоружном ударе» */
/* F49-3, F49-7: источник бонуса — тот же предмет: его название целиком, кроме него допустимы только служебные слова («бонус», «к КЗ», «спасбросок Ловкости») или уточнение после знака */
const IT_NOISE=/^(?:бонус\S*|от|к|ко|кз|сл|и|на|в|все[мх]?|предмет\S*|магическ\S*|настро\S*|класс\S*|спасброс\S*|атак\S*|урон\S*|навык\S*|проверк\S*|оруж\S*|заклинани\S*|инициатив\S*|владени\S*|хит\S*|сил[аыеу]|ловкост\S*|телосложени\S*|интеллект\S*|мудрост\S*|харизм\S*|item|bonus|to|ac|saves?|the|of)$/;
function itSame(n,s,rx){ const a=itNorm(n), b=itNorm(s), noise=r=>r.split(' ').every(w=>!w||IT_NOISE.test(w)); if(b.length<5) return false; if(a===b||itNorm(String(s).split(/[(\[:;,—–\/|]/)[0])===a) return true;
  if((' '+b+' ').includes(' '+a+' ')&&noise((' '+b+' ').replace(' '+a+' ',' ').trim())) return true; if(a.startsWith(b+' ')&&b.includes(' ')) return true;
  return [String(s),b].some(t=>rx.test(t)&&noise(itNorm(t.replace(rx,' ')))); }
/* F49-5: действует ли бонус сейчас — сравниваем числа листа с ним и без него */
const IT_SEE={ac:()=>ac(),save:()=>AB.map(saveV),check:()=>Object.keys(SKILLS).map(skillV),skill:()=>Object.keys(SKILLS).map(skillV),init:()=>init(),atk:()=>[spellAtk(),mcFocusHtml()],dc:()=>[spellDC(),mcFocusHtml()],stat:()=>AB.map(score),pb:()=>prof(),hp:()=>hpMax(),watk:()=>(C.d.weaponsList||[]).map(w=>wCalc(w).atk),wdmg:()=>(C.d.weaponsList||[]).map(w=>wCalc(w).dmg)};
const itSee=k=>JSON.stringify(IT_SEE[k]());
function itLive(n,k){ const O=C.ui.itemOff, a=itSee(k); n=String(n).trim(); try{ C.ui.itemOff={...O,[n]:{...(O?.[n]||{}),[k]:1}}; return itSee(k)!==a; } finally { if(O) C.ui.itemOff=O; else delete C.ui.itemOff; } }
function itBonLive(b,k){ const a=itSee(k), had='disabled' in b, w=b.disabled; try{ b.disabled=true; return itSee(k)!==a; } finally { if(had) b.disabled=w; else delete b.disabled; } }
const itSub=(k,t)=>k==='save'||k==='check'?String(t).replace(/^\w+\./,''):null;
function itHand(n,x){ const R=B().filter(b=>b.mode==='add'&&IT_K[x.k][1].test(String(b.target))&&[b.source?.label,b.label,b.name,b.source?.refId].some(s=>s&&itSame(n,s,x.rx))&&itBonLive(b,x.k)).map(b=>[b.target,+(b.value??evalX(bExpr(b)))||0]);
  if((x.k==='wdmg'||x.k==='watk')&&/обмотки|wraps of/i.test(n)) (C.d.weaponsList||[]).filter(w=>/^Безоружный удар/i.test(w?.name?.value||'')).forEach(w=>{ const nm=itN((w.name.value.match(/\+\s*\d/)||['+0'])[0]), hand=x.k==='watk'?(+(C.ui.wAtk||{})[w.id]||nm):(+(String(w.dmg?.value||'').match(/\]\s*\+\s*(\d+)\s*$/)||[0,nm])[1]); const own=x.k==='wdmg'&&(lvOf('monk')>0||hasStyle('Сражение без оружия')); /* урон считается заново — числа из текста нет */ if(hand===x.v&&!own) R.push(['оружие «'+w.name.value+'»',hand]); });
  return R; }
function itDup(n){ return (C?.d?.attunementsList||[]).filter(a=>a.value&&attAct(a)&&(n==null||a.value===n)).filter((a,i,L)=>L.findIndex(z=>z.value===a.value)===i).map(a=>({n:a.value,L:itAuto(a.value).filter(x=>!itOff(a.value,x.k)).map(x=>({...x,h:itHand(a.value,x).filter(h=>!itOff(a.value,x.k,itSub(x.k,h[0])))})).filter(x=>x.h.length&&itLive(a.value,x.k))})).filter(x=>x.L.length); }
/* внесены не все спасброски (навыки) — выключается только у них (F49-6) */
const itPart=x=>{ const N=x.k==='save'?AB:x.k==='check'?Object.keys(SKILLS):null; if(!N) return null; const s=[...new Set(x.h.map(h=>itSub(x.k,h[0])))].filter(z=>N.includes(z)); return s.length&&s.length<N.length?s:null; };
const itPartRu=(k,s)=>k==='save'?AB_RU[s]:SKILLS[s]?.[0]||s, itSv=x=>{ const s=itPart(x); return s?' (только '+s.map(z=>itPartRu(x.k,z)).join(', ')+')':''; };
const itTxt=D=>'«'+D.n+'»: бонус учтён дважды — '+D.L.map(x=>sg(x.v)+' '+IT_K[x.k][0]+itSv(x)).join(', ')+'. Предмет считается сам, и такой же бонус внесён в лист';
function itSet(n,k,off){ n=String(n).trim(); const O=C.ui.itemOff=C.ui.itemOff||{}; O[n]=O[n]||{}; if(off) O[n][k]=off; else delete O[n][k]; if(!Object.keys(O[n]).length) delete O[n]; if(!Object.keys(O).length) delete C.ui.itemOff; }
function itDupOff(n){ const D=itDup(n)[0]; if(!D) return; D.L.forEach(x=>{ const s=itPart(x); if(s) s.forEach(z=>itSet(n,x.k+'.'+z,2)); else itSet(n,x.k,2); }); save(); render(); toast('<b>'+esc(n)+'</b>: автоматический бонус выключен ('+D.L.map(x=>IT_K[x.k][0]+itSv(x)).join(', ')+') — считается внесённый в лист. Включить обратно: «Вещи» → нажмите на предмет',7000); }
/* ключи, выключенные из-за внесённого руками, которого в листе больше нет */
function itOrph(n,o){ return itAuto(n).flatMap(x=>{ const P=Object.keys(o).filter(k=>o[k]===2&&k.split('.')[0]===x.k); if(!P.length) return []; const H=itHand(n,x).map(h=>x.k+'.'+itSub(x.k,h[0])); return P.filter(k=>k===x.k?!H.length:!H.includes(k)); }); }
function itOn(n){ n=String(n).trim(); itOrph(n,C.ui.itemOff?.[n]||{}).forEach(k=>itSet(n,k,0)); /* F50-7: только осиротевшие */ save(); render(); toast('<b>'+esc(n)+'</b>: автоматический бонус включён'); }
function itDupToast(n){ const D=itDup(n)[0]; if(D) setTimeout(()=>toast('⚠ '+esc(itTxt(D))+'. Выключить автоматический бонус можно в «Вещах»: нажмите на предмет',9000),200); }
TODO_DYN.push(()=>itDup().map(D=>({id:'itdup:'+D.n+':'+D.L.map(x=>x.k).join('+'),t:itTxt(D)+'.',b:'<button class="btn pri" style="margin:6px 6px 0 0" data-n="'+esc(D.n)+'" onclick="event.stopPropagation();itDupOff(this.dataset.n)">Выключить автоматический бонус</button>'})));
/* автоматический выключен из-за внесённого руками, а того больше нет — бонус пропал бы молча */
TODO_DYN.push(()=>Object.entries(C.ui.itemOff||{}).filter(([n,o])=>(C.d.attunementsList||[]).some(a=>String(a.value||'').trim()===n&&attAct(a))&&itOrph(n,o).length).map(([n])=>({id:'itoff:'+n,t:'«'+n+'»: автоматический бонус выключен, а внесённого в лист больше нет — бонус предмета не считается.',b:'<button class="btn pri" style="margin:6px 6px 0 0" data-n="'+esc(n)+'" onclick="event.stopPropagation();itOn(this.dataset.n)">Включить</button>'})));
/* окно предмета: переключатели; строка в «Вещах» — отметка */
(function(){ const _e=attEdit; attEdit=function(i){ const r=_e.apply(this,arguments); try{ const a=i>=0&&C.d.attunementsList[i], L=a?itAuto(a.value):[]; if(!L.length) return r; const D=itDup(a.value)[0];
    $('attc').closest('label').insertAdjacentHTML('afterend','<div class="lvl-h">Считать автоматически</div>'+(D?'<div class="note" style="color:var(--dmgt)">⚠ '+esc(itTxt(D))+'. Снимите отметку или удалите бонус из листа.</div>':'')+L.map(x=>'<label class="chk" style="margin-top:8px;display:block"><input type="checkbox" class="itau" data-k="'+x.k+'" '+(itOff(a.value,x.k)?'':'checked')+'> '+sg(x.v)+' '+IT_K[x.k][0]+'</label>'+Object.keys(C.ui.itemOff?.[String(a.value).trim()]||{}).filter(k=>k.startsWith(x.k+'.')).map(k=>'<label class="chk" style="margin:6px 0 0 24px;display:block"><input type="checkbox" class="itau" data-k="'+esc(k)+'"> '+sg(x.v)+' '+esc(itPartRu(x.k,k.slice(x.k.length+1)))+'</label>').join('')).join('')); }catch(e){ console.warn('itAuto',e); } return r; };
  const _s=attSave; attSave=function(i){ const v=$('attn')?.value.trim(), o=i>=0?String(C.d.attunementsList[i]?.value||'').trim():null; if(v&&i>=0){ if(v!==o&&C.ui.itemOff?.[o]){ if(!C.d.attunementsList.some((z,j)=>j!==i&&String(z.value||'').trim()===o)) delete C.ui.itemOff[o]; if(!Object.keys(C.ui.itemOff).length) delete C.ui.itemOff; } else if(v===o) document.querySelectorAll('#sheet .itau').forEach(c=>{ const k=c.dataset.k, was=C.ui.itemOff?.[v]?.[k]; if(!c.checked!==!!was) itSet(v,k,c.checked?0:itDup(C.d.attunementsList[i].value)[0]?.L.some(x=>x.k===k)?2:1); }); }
    const r=_s.apply(this,arguments); if(v&&i>=0&&typeof renderHeader==='function') render(); return r; };
  const _r=attRows; attRows=function(){ let h=_r.apply(this,arguments); try{ const dup=itDup(), off=C.ui.itemOff||{}; if(!dup.length&&!Object.keys(off).length) return h; const b=document.createElement('div'); b.innerHTML=h; (C.d.attunementsList||[]).forEach((a,i)=>{ if(!a.value) return; const D=dup.some(x=>x.n===a.value), O=off[a.value.trim()]; if(!D&&!O) return; const s=b.querySelector('button.t[onclick="attEdit('+i+')"] small'); if(s) s.insertAdjacentHTML('beforeend',D?'<br><span style="color:var(--dmgt)">⚠ бонус учтён дважды — нажмите</span>':'<br>автоматический бонус выключен: '+Object.keys(O).filter(k=>IT_K[k.split('.')[0]]).map(k=>{ const [q,...s]=k.split('.'); return IT_K[q][0]+(s.length?' ('+itPartRu(q,s.join('.'))+')':''); }).join(', ')); }); h=b.innerHTML; }catch(e){ console.warn('itRows',e); } return h; }; })();

/* ===== Р11 круг 39, ПГ2-8: «Мистический арканум» колдуна (SRD 5.2.1) — по одному заклинанию 6 (11 ур.), 7 (13), 8 (15), 9 (17) круга: раз в долгий отдых без ячейки, в число подготовленных не входит, при получении уровня колдуна можно заменить ===== */
const MYST_LV=[[6,11],[7,13],[8,15],[9,17]], mystSrc=n=>'Мистический арканум ('+n+' круг)', mystRes=n=>'resource:class:arcanum-'+n;
function mystList(){ const L=C?lvOf('warlock'):0; return MYST_LV.filter(x=>L>=x[1]).map(x=>x[0]); }
function mystMax(){ return Math.max(0,...mystList()); }
const mystGot=n=>(C.lss?.spells?.granted||[]).find(g=>g.source===mystSrc(n))||null;
/* выбранное раньше вручную (обычным заклинанием этого круга) — тоже выбор: ячеек 6+ круга у колдуна нет */
const mystHand=n=>!mystGot(n)&&!bset('spellSlot.'+n)?spellState().leveled.find(s=>s.l===n)||null:null, mystHas=n=>!!mystGot(n)||!!mystHand(n);
function mystOpen(n){ const cur=mystGot(n)?.id, L=Object.values(CAT||{}).map(fromLss).filter(s=>s.l===n&&(s.cls||[]).includes('warlock')&&(srcOfficial(s)||s.id===cur)).sort((a,b)=>a.n.localeCompare(b.n,'ru'));
  openSheet('<h3>'+mystSrc(n)+' <button class="done" onclick="closeSheet()">Готово</button></h3><div class="note" style="text-align:left">Одно заклинание колдуна '+n+' круга: раз в долгий отдых без ячейки, в число подготовленных не входит. При получении уровня колдуна можно заменить.</div><div class="pick">'+L.map(s=>'<button class="'+(s.id===cur?'on':'')+'" onclick="mystSet('+n+',\''+jsq(s.id)+'\')"><b>'+(s.id===cur?'✔ ':'')+esc(s.n)+'</b><small>'+esc([s.sch,s.en].filter(Boolean).join(' · '))+'</small></button>').join('')+'</div>'); }
function mystSet(n,id){ const d=C.d, S=C.lss.spells=C.lss.spells||{}, old=mystGot(n); if(old&&old.id===id) return closeSheet();
  if(old){ S.granted=S.granted.filter(g=>g!==old); if(d.spellsInfo?.charges?.[old.id]===mystRes(n)) delete d.spellsInfo.charges[old.id]; }
  S.prepared=(S.prepared||[]).filter(x=>x!==id); S.granted=(S.granted||[]).filter(g=>!(g.id===id&&g.source==='manual')); if(!S.granted.some(g=>g.id===id)) S.granted.push({id,source:mystSrc(n)});
  if(resOf(mystRes(n))&&!resOf(mystRes(n)).isDeleted){ d.spellsInfo=d.spellsInfo||{}; (d.spellsInfo.charges=d.spellsInfo.charges||{})[id]=mystRes(n); }
  save(); render(); closeSheet(); toast('<b>'+mystSrc(n)+'</b>: '+esc(spell(id)?.n||'')); }
TODO_DYN.push(()=>mystList().filter(n=>!mystHas(n)).map(n=>({id:'arc:'+n,t:mystSrc(n)+': выберите заклинание',b:'<button class="btn pri" style="margin:6px 6px 0 0" onclick="event.stopPropagation();mystOpen('+n+')">Выбрать</button>'})));
(function(){ const _o=openSpellEdit; openSpellEdit=function(){ const r=_o.apply(this,arguments); try{ const A=C?mystList():[], q=$('sheetBody')?.querySelector('.quotas'); if(A.length&&q) q.insertAdjacentHTML('afterend','<div class="lvl-h">Мистический арканум</div>'+A.map(n=>{ const g=mystGot(n), s=g&&spell(g.id), h=s?null:mystHand(n); /* F51-8: выбранное раньше вручную */ const z=s||h; return '<div class="card res spc">'+speA(z,'a')+'<b>'+(z?esc(z.n):'Заклинание '+n+' круга: не выбрано')+'</b><small>'+(z?n+' круг · ':'')+(h?'подготовлено вручную и занимает место среди подготовленных — нажмите «Как арканум»':'раз в долгий отдых без ячейки')+'</small>'+speZ(z)+(h?'<button class="btn pri" onclick="mystSet('+n+',\''+jsq(h.id)+'\');openSpellEdit()">Как арканум</button>':'')+'<button class="btn'+(s||h?'':' pri')+'" onclick="mystOpen('+n+')">'+(s||h?'Заменить':'Выбрать')+'</button>'+speD(z,'a')+'</div>'; }).join('')); }catch(e){ console.warn('arc',e); } return r; }; })();

/* ===== Р12 круг 40 ===== */
/* F51-6: ячеек меньше, чем по таблице, — решает игрок */
/* круг 41: число ячеек, вписанное руками, заменено таблицей при повышении */
TODO_DYN.push(()=>{ const L=slotLost(); return L.length?[{id:'slotwas:'+L.map(x=>x[0]+'.'+slotWant(x[0],x[1])).join(','),t:'Повышение уровня заменило число ячеек, вписанное в лист: '+L.map(([k,b,n])=>k+' круг — было '+(slotWant(k,b)-slotPf(k))+(pactSplit()?' обычных':'')+(b.source?.label?' («'+b.source.label+'»)':'')+', по таблице '+((pactSplit()?n-pactAt(pact1(pactTab()),k):n)||'нет')).join('; ')+'.',b:'<button class="btn pri" style="margin:6px 6px 0 0" onclick="event.stopPropagation();slotBack()">Вернуть прежнее</button>'}]:[]; });
TODO_DYN.push(()=>{ const L=mcThirdLow(); if(!L.length) return []; const m=mcThirds()[0], H=(C.d.bonuses||[]).filter(slotRec).filter(b=>b.source?.kind!=='classFeature'); return [{id:'mcthird:'+L.map(x=>x.join('.')).join(','),t:'Ячейки заклинаний ('+(CLS[m.k].subs[m.sub]?.n||'')+', мультикласс): '+L.map(x=>x[0]+' круг — в листе '+x[1]+', по таблице '+x[2]).join('; ')+'.'+(H.length?' Внесено вручную: '+H.map(slotTxt).join('; ')+'.':'')+' Приложение само ничего не меняет.',b:'<button class="btn pri" style="margin:6px 6px 0 0" onclick="event.stopPropagation();mcThirdGo()">Поставить по таблице</button>'}]; });

/* К24-2: дополнительный урон именного оружия. [название, постоянный урон (показывается на плитке), условный, крит с] — SRD 5.2.1, артефакты и книги 2024 — next.dnd.su.
   Название ищется в имени оружия или в метке примечания, которую ставит «Добавить себе». Новое оружие — строка здесь. */
const WX=[
 [/жестокое оружие|vicious weapon/i,'2к6 того же вида'],[/меч ранения|sword of wounding/i,'2к6 некротич.'],[/морозный клинок|frost brand/i,'1к6 холодом'],[/клинок иссушения жизни|life-sapping blade/i,'2к4 некротич.'],[/могильный жнец|grave reaper/i,'2к8 некротич.'],[/ледяная скорбь|frostmourne/i,'2к12 холодом'],[/шаламейн|shalamayne/i,'2к12 силовым'],[/лютня громовых ударов|lute of thunderous/i,'2к8 звуком'],[/громыхающая палица|thunderous greatclub/i,'1к8 звуком','по предметам 3к8 вместо 1к8',0,'1к8'],
 [/язык пламени|flame tongue/i,'','пока пылает: +2к6 огнём'],[/убийца драконов|dragon slayer/i,'','по драконам: +3к6 того же вида'],[/убийца великанов|giant slayer/i,'','по великанам: +2к6 того же вида и спасбросок Силы Сл 15 или Опрокинут'],[/святой мститель|holy avenger/i,'','по исчадиям и нежити: +2к10 излучением'],[/булава распада|mace of disruption/i,'','по исчадиям и нежити: +2к6 излучением; осталось 25 хитов или меньше — спасбросок Мудрости Сл 15 или уничтожен'],[/солнечный клинок|sun blade/i,'','по нежити: +1к8 излучением'],
 [/булава кары|mace of smiting/i,'','по конструктам: +3 к атаке и урону вместо +1; при 20: ещё 7 дробящего (конструкту 14)'],[/топор палача|executioner.s axe/i,'','по гуманоидам: +2к8 рубящего, и столько же временных хитов вам'],[/тенеклык|shadowfang/i,'','под ночным небом: +2к6 некротического'],[/лук клятвы|oathbow/i,'','по заклятому врагу: преимущество и +3к6 колющего; по остальным — помеха'],[/дварфийский метатель|dwarven thrower/i,'','при броске: +1к8 силовым (по великанам 2к8)'],[/сокрушитель|whelm/i,'','при броске: +1к8 силовым (по великанам, конструктам и элементалям 4к8)'],
 [/чёрная погибель|ebonbane/i,'','по гуманоидам и небожителям: +3к6 некротического'],[/меч каса|sword of kas/i,'','по нежити: +2к10 рубящего',19],[/парные клинки аззинота|blades of azzinoth/i,'','по исчадиям: +2к8 психического'],[/^волна|\bwave\b/i,'','при 20: +21 некротического'],[/посох ударов|staff of striking/i,'','за каждый заряд (до 3 при попадании): +1к6 силовым'],[/посох иссушения|staff of withering/i,'','за 1 заряд: +2к10 некротического и спасбросок Телосложения Сл 15'],[/посох грома и молнии|staff of thunder and lightning/i,'','раз в сутки: +2к6 электричеством'],[/вострый меч|vorpal/i,'','при 20 отсекает голову, а если это невозможно — +30 рубящего'],[/кинжал яда|dagger of venom/i,'','раз в сутки, с ядом: спасбросок Телосложения Сл 15 или 2к10 ядом и Отравлен'],
 [/лунный клинок|moonblade/i,'','свойства от второй руны назначает Мастер: ещё +1 (всего до +3), +1к6 силового, метательное, крит на 19–20 — внесите их через «Изменить оружие»']];
/* F52-4: в названии оружия — целыми словами и не после «не»; в примечании — только отдельным предложением (так метку ставит «Добавить себе») */
function wxOf(t){ t=String(t||''); return WX.find(x=>{ const g=new RegExp(x[0].source,'gi'); let m; while((m=g.exec(t))){ const a=t.slice(0,m.index), z=t.slice(m.index+m[0].length); if(!/[а-яёa-z]$/i.test(a)&&!/^[а-яёa-z]/i.test(z)&&!/(^|[^а-яё])не\s+[«"]?$/i.test(a)) return true; } return false; })||null; }
const wxSent=n=>String(n||'').split(/[.;\n]+/).map(s=>s.replace(/\([^)]*\)|\+\s*\d+(?![\dкd])|[«»"]/g,'').trim());
function wxNote(n){ for(const s of wxSent(n)){ const x=s&&WX.find(x=>{ const m=s.match(x[0]); return m&&m.index===0&&(m[0].length===s.length||(/^[a-z]/i.test(s)&&/^( [a-z]+)*$/i.test(s.slice(m[0].length)))); }); if(x) return x; } return null; }
/* F52-2: дополнительные кости, уже вписанные в оружие руками. Сомнение — только пояснение, на плитку ничего не прибавляется */
const diceL=s=>[...String(s||'').matchAll(/(\d*)\s*[dкk]\s*(\d+)/gi)].map(m=>(+m[1]||1)+'к'+m[2]);
function wxHand(w,x){ const t=String(w?.name?.value||''), n=String(w?.notes?.value||''), D=diceL(w?.dmg?.value), ex=D.slice(1), P=s=>[...String(s).matchAll(/(\+?)\s*(\d*\s*[dкk]\s*\d+)(\s*(?:урон\S*\s+)?(?:хол|огн|звук|некр|сил|ядом|излуч|псих|электр|кисл|того же))?/gi)].filter(m=>m[1]||m[3]).flatMap(m=>diceL(m[2]));
  const c=wCat(w)||wCat({name:{value:(t.match(/\(([^)]+)\)/)||[])[1]||''}})||wCat({name:{value:t.replace(x[0],'').trim()}}), b=x[4]||diceL(c?.[1])[0]; /* F53-9: x[4] — кость самого оружия, если предмет одного вида */ if(D[0]&&b){ const [q,s]=D[0].split('к'), [q0,s0]=b.split('к'); if(s===s0&&+q>+q0) ex.push((q-q0)+'к'+s); }
  /* после метки «Добавить себе» идёт описание предмета из каталога — это не запись игрока */ let own=n; { const mk=wxSent(n).find(s=>s&&s.match(x[0])?.index===0&&wxNote(s)===x); if(mk) own=n.slice(0,n.toLowerCase().indexOf(mk.toLowerCase())); }
  return {ex,t:P(t),n:P(own)}; }
/* магические боеприпасы: число выстрелов и что они меняют */
function magAmmo(w){ const nm=String((wCat(w)||[])[0]||w.name?.value||'').toLowerCase(), kind=/арбалет/.test(nm)?'болт':/лук/.test(nm)?'стрел':/праща/.test(nm)?'пул':/трубк/.test(nm)?'игл':''; if(!kind) return []; const out={};
  [...(C.ui.loot||[]),...(C.ui.gear||[]).flatMap(g=>g.items||[])].forEach(x=>{ const m=String(x.n||'').match(/^(боеприпас|стрел|болт|пул|игл)[^+,]*\+\s*([1-3])(?!\s*,)/i); if(!m||!['боеприпас',kind].includes(m[1].toLowerCase())) return; const k=x.n; out[k]=[k,+m[2],(out[k]?.[2]||0)+(x.qty==null||x.qty===''?1:+x.qty||0)]; }); return Object.values(out).filter(x=>x[2]>0).sort((a,b)=>b[1]-a[1]); }
(function(){ const _w=wCalc; wCalc=function(w){ const R=_w.apply(this,arguments); try{ R.extra=R.extra||[]; const t=String(w?.name?.value||''), n=String(w?.notes?.value||''), x=wxOf(t)||wxNote(n);
    if(x){ const H=wxHand(w,x); if(x[1]){ const q=diceL(x[1])[0]; if(H.ex.includes(q)) R.extra.push('Дополнительный урон '+x[1]+' уже вписан в урон оружия — второй раз не прибавляется');
        else if(H.t.includes(q)||H.n.includes(q)) R.extra.push('При каждом попадании ещё '+x[1]+' — указано в '+(H.n.includes(q)?'заметке':'названии')+', прибавляйте один раз');
        else if(H.ex.length) R.extra.push('При каждом попадании ещё '+x[1]+'. В уроне уже вписаны дополнительные кости (+'+H.ex.join(', +')+'): если это они и есть, второй раз не прибавляйте');
        else { R.plus='+'+x[1]; R.extra.push('При каждом попадании ещё '+x[1]); } }
      if(x[2]){ const dd=diceL(x[2]).filter(q=>H.ex.includes(q)); R.extra.push(x[2][0].toUpperCase()+x[2].slice(1)+(dd.length?' (+'+dd[0]+' уже вписано в урон оружия — второй раз не прибавляйте)':'')); } if(x[3]){ R.crit=Math.min(R.crit||20,x[3]); R.extra.push('Крит на '+R.crit+'–20'); } }
    magAmmo(w).forEach(([k,N,q])=>R.extra.push(k+' (осталось '+q+'): атака '+sg(R.atk+N)+', урон '+diceRu(dice(R.dmg+'+'+N))+'; после попадания магия пропадает'));
  }catch(e){ console.warn('wx',e); } return R; }; })();
/* «Зелье силы великана» без вида — спросить, какого (SRD 5.2.1) */
const GIANT=[['холмового',21],['ледяного',23],['каменного',23],['огненного',25],['облачного',27],['штормового',29]];
(function(){ const _p=potDrink; potDrink=function(i){ const x=C?.ui?.loot?.[i]; if(!x||isDead()||!/^Зелье (силы\s.*великан|великаньей силы)/i.test(String(x.n))||BUFFS.some(b=>b[0]===x.n)) return _p.apply(this,arguments);
  /* F52-10: «Зелье силы великана (холмового)» — вид назван, но не так, как в каталоге */ const k=[/холм/i,/лед|мороз/i,/камен/i,/огн/i,/облач/i,/шторм/i].findIndex(r=>r.test(x.n)); if(k>=0) return potGiant(i,k);
  openSheet('<h3>'+esc(x.n)+' <button class="done alt" onclick="closeSheet()">Отмена</button></h3><div class="note" style="text-align:left">Какой это великан? От него зависит Сила на 1 час. Если ваша Сила уже не меньше — зелье не действует.</div><div class="pick">'+GIANT.map((g,j)=>'<button onclick="potGiant('+i+','+j+')"><b>'+g[0][0].toUpperCase()+g[0].slice(1)+' великана</b><small>Сила становится '+g[1]+'</small></button>').join('')+'</div>'); }; })();
function potGiant(i,j){ const L=C.ui.loot||[], x=L[i]; if(!x) return closeSheet(); const n='Зелье силы '+GIANT[j][0]+' великана'; closeSheet(); if(+x.qty>1){ x.qty=+x.qty-1; L.push({...x,n,qty:1}); potDrink(L.length-1); } else { x.n=n; potDrink(i); } }

/* ===== Р14 круг 42 ===== */
/* тексты умений у уже созданных персонажей: прежние (в том числе названия заклинаний) → новые; правленное игроком не трогается (txtMigrate сверяет текст целиком) */
(function(){ try{ const back=t=>{ let r=t; SPN_R42.forEach(([a,b])=>{ r=r.split(b).join(a); }); return r; }, M={}; TXT_R42.forEach(([a,b])=>{ M[a]=b; M[back(a)]=b; });
  const A=t=>{ if(typeof t!=='string'||!t) return; const o=back(t); if(o!==t) M[o]=t; };
  Object.values(CLS).forEach(c=>[c.f,...Object.values(c.subs||{}).map(s=>s.f)].forEach(f=>Object.values(f||{}).forEach(L=>L.forEach(x=>A(x[1]))))); Object.values(SPECIES).forEach(s=>Object.values(s||{}).forEach(L=>Array.isArray(L)&&L.forEach(x=>A(x[1])))); Object.values(SPEC).forEach(s=>[...(s.lin||[]),...(s.tr||[])].forEach(l=>{ A(l[2]); A(l[1]); }));
  FEATS.concat(BOONS).forEach(x=>{ A(x[1]); A(x[2]); }); INV.forEach(x=>A(x[2])); META.forEach(x=>A(x[1])); Object.entries(M).forEach(([a,b])=>{ if(a!==b) TXT_MIG[a]=b; });
  /* воззвания и метамагия записываются с приставкой */ const P=[[new Set(INV.map(x=>x[2])),'Воззвание: '],[new Set(META.map(x=>x[1])),'Метамагия: ']]; Object.entries(TXT_MIG).forEach(([a,b])=>P.forEach(([S,p])=>{ if(S.has(b)) TXT_MIG[p+a]=p+b; }));
  Object.values(TXT_MIG).forEach(v=>TXT_NEW.add(v)); }catch(e){ console.warn('txt42',e); } })();

/* ПГ3-3: что класс k разрешает заменить при получении уровня (SRD 5.2.1; ловкач и рыцарь — next.dnd.su) */
const SWAP_K={warlock:'inv',sorcerer:'meta',fighter:'style'}, SWAP_T={inv:'одно воззвание',meta:'один вид метамагии',style:'один боевой стиль'};
function swapSpTxt(k,L,third){ const st=k==='paladin'?'Благословенный воин':k==='ranger'?'Друидический воин':'';
  if(third) return 'При получении уровня этого класса можно заменить один заговор'+(k==='rogue'?' (кроме «Магической руки»)':'')+' и одно подготовленное заклинание.';
  if(['bard','sorcerer','warlock'].includes(k)) return 'При получении уровня можно заменить один заговор и одно подготовленное заклинание'+(k==='warlock'&&L>11?', а также одно заклинание «Мистического арканума»':'')+'.';
  if(k==='cleric'||k==='druid') return 'При получении уровня можно заменить один заговор. Подготовленные заклинания можно менять все — после каждого долгого отдыха.';
  if(k==='wizard') return 'После каждого долгого отдыха можно заменить один заговор и сменить любые подготовленные заклинания на другие из книги.';
  if(st) return 'После каждого долгого отдыха можно заменить одно подготовленное заклинание.'+(styleHas(st)?' При получении уровня — ещё и один заговор боевого стиля «'+st+'».':'');
  return ''; }
const swapSrc=kd=>kd==='style'?STYLES.map(x=>[x[0],0,x[1]]):kd==='meta'?META.map(x=>[x[0],0,x[1]]):INV;
const swapHave=kd=>swapSrc(kd).concat(kd==='style'?Object.values(STYLES_ALT).map(x=>[x[0],0,x[1]]):[]).filter(x=>kd==='style'?styleHas(x[0]):mcDocHas(x[0]));
const swapOpts=(kd,L,no)=>swapSrc(kd).filter(x=>x[1]<=L&&!(no||[]).includes(x[0])&&(kd==='style'?!styleHas(x[0]):!mcDocHas(x[0])||(kd==='inv'&&INV_MANY.includes(x[0]))));
/* воззвания, которым нужно заменяемое */
const swapNeed=(kd,n)=>kd==='inv'&&mcDocN(n)<2?INV.filter(x=>x[3]&&mcDocHas(x[0])&&(x[3].inv===n||(x[3].pact&&PACT_RU[x[3].pact]===n))).map(x=>x[0]):[];
/* v — имя переменной мастера: LV или MCS; no — выбранное на этом же уровне */
function swapHtml(k,L,v,no){ const kd=SWAP_K[k], O=v==='LV'?LV:MCS; if(!kd||!O) return ''; const H=swapHave(kd); if(!H.length) return ''; const w=O.swap=O.swap&&O.swap.k===k?O.swap:{k,from:'',to:''}, N=swapOpts(kd,L,no); if(w.from&&!H.some(x=>x[0]===w.from)) w.from=''; if(w.to&&!N.some(x=>x[0]===w.to)) w.to='';
  const go=v==='LV'?'luRender()':'mcRender()', sel=(f,A,t)=>'<select aria-label="'+t+'" style="width:100%;box-sizing:border-box;margin-top:6px" onchange="'+v+'.swap.'+f+'=this.value;const y=$(\'sheet\').scrollTop;'+go+';$(\'sheet\').scrollTop=y"><option value="">— '+t+' —</option>'+A.map(x=>'<option value="'+esc(x[0])+'"'+(w[f]===x[0]?' selected':'')+'>'+esc(x[0])+'</option>').join('')+'</select>';
  const to=N.find(x=>x[0]===w.to), nd=w.from?swapNeed(kd,w.from):[]; let q=''; if(to&&kd==='inv') try{ q=invReqMiss(to,w.from,v==='LV'); }catch(e){}
  return '<div class="card textcard" id="luswap"><b>Замена (необязательно)</b><div class="muted">На каждом новом уровне этого класса можно заменить '+SWAP_T[kd]+'.</div>'+sel('from',H,'что убрать')+(w.from?sel('to',N,'что взять вместо'):'')+(to?'<div style="margin-top:6px">'+esc(to[2])+'</div>':'')+(q?'<div style="color:var(--dmgt)">⚠ нужно: '+esc(q)+'</div>':'')+(nd.length?'<div style="color:var(--dmgt)">⚠ это требование для «'+esc(nd.join('», «'))+'» — по правилам сначала замените его</div>':'')+(w.from==='Уроки древних'?'<div class="muted">Черта происхождения, полученная от «Уроков древних», останется: после повышения лист предложит её убрать.</div>':'')+'</div>'; }
const swapOk=w=>!!(w&&w.from&&w.to);
/* убрать один блок с названием n */
function swapDrop(kd,n){ for(const key of kd==='style'?['feats','features','traits']:['features','traits','feats']){ const L=C.d.text?.[key]?.value?.data?.content||[]; for(let i=L.length-1;i>=0;i--){ const t=String(L[i].content?.[0]?.content?.[0]?.text||'').trim(); if(kd==='style'?luTtlIs(t,n):luNameNew(t)===n||luTtlIs(t.replace(/^(?:Метамагия|(?:Таинственное )?воззвание)\s*[:—–]\s*/i,''),n)){ L.splice(i,1); return true; } } } return false; }
function swapDo(w,L){ if(!swapOk(w)) return ''; const kd=SWAP_K[w.k], to=swapOpts(kd,L).find(x=>x[0]===w.to), d=C.d; if(!to||!swapHave(kd).some(x=>x[0]===w.from)||!swapDrop(kd,w.from)) return '';
  if(kd==='style'){ d.bonuses=d.bonuses||[]; if(w.from==='Оборона'&&!styleHas('Оборона')) d.bonuses=d.bonuses.filter(b=>!(b.target==='ac'&&b.source?.label==='Оборона')); luStyleAdd(d,w.to,(kind,label)=>({kind,refId:'levelup:'+L,label})); }
  else { if(kd==='inv') resInvDrop(w.from); luSpoiler('features',w.to,(kd==='inv'?'Воззвание: ':'Метамагия: ')+to[2],kd==='inv'?'Воззвание':'Метамагия'); }
  if(w.from==='Мучительный взрыв'&&C.ui.agon){ const n=mcDocN(w.from); if(n) C.ui.agon=C.ui.agon.slice(0,n); else delete C.ui.agon; }
  return '«'+w.from+'» → «'+w.to+'»'; }
(function(){ const _s=luStep; luStep=function(s){ let h=_s.apply(this,arguments); try{ const k=cls(), L=LV.L, kd=SWAP_K[k]; if(s==='feats') h=swapHtml(k,L,'LV',[...(LV.inv||[]),...(LV.meta||[]),LV.style])+h;
    if(s==='intro'&&kd&&swapHave(kd).length) h=h.replace('</ul>','<li>По желанию: заменить '+SWAP_T[kd]+' (на шаге «Новые умения»)</li></ul>'); if(s==='done'&&swapOk(LV.swap)) h=h.replace('</ul>','<li>Замена: '+esc(LV.swap.from)+' → <b>'+esc(LV.swap.to)+'</b></li></ul>'); }catch(e){ console.warn('swap',e); } return h; };
  const run=(w,id,k,L0,f,self,a)=>{ const r=f.apply(self,a); try{ if(swapOk(w)&&C&&C.id===id&&lvOf(k)===L0+1){ const t=swapDo(w,L0+1); if(t){ save(); render(); setTimeout(()=>toast('Замена: '+esc(t)),2500); } } }catch(e){ console.warn('swapDo',e); } return r; };
  const _a=luApply; luApply=function(){ const w=LV&&LV.swap?{...LV.swap}:null, k=C?cls():''; return run(w&&w.k===k?w:null,C&&C.id,k,C?clsLvl():0,_a,this,arguments); };
  const _m=mcApply; mcApply=function(){ const k=MCS&&MCS.k, w=MCS&&MCS.swap?{...MCS.swap}:null; return run(w&&w.k===k?w:null,C&&C.id,k,C&&k?lvOf(k):0,_m,this,arguments); };
  const _r=mcRender; mcRender=function(){ const r=_r.apply(this,arguments); try{ const k=MCS&&MCS.k, b=k&&$('sheetBody')?.querySelector('button[onclick="mcApply()"]'), L=k?lvOf(k):0; if(b&&L){ const th=mcCT(k,1)==='third'&&!LU_CASTER[k], t=swapSpTxt(k,L+1,th); b.insertAdjacentHTML('beforebegin',swapHtml(k,L+1,'MCS',[])+(t&&(LU_CASTER[k]||th)?'<div class="note">'+esc(t)+' Делается в «Наборе заклинаний».</div>':'')); } }catch(e){ console.warn('mcSwap',e); } return r; }; })();

/* ПГ3-4: «Мастерство заклинателя» (волшебник 18) и «Фирменные заклинания» (20). Выбор хранится как у арканума — выданным заклинанием с источником;
   если это заклинание уже выдано видом или чертой, второй записи нет, а выбор — в C.ui.wizPick {ячейка: id} (в APP_UI_KEYS и в снимке повышения) */
const WZ={m1:['Мастерство заклинателя (1 круг)',1,18],m2:['Мастерство заклинателя (2 круг)',2,18],s1:['Фирменные заклинания',3,20],s2:['Фирменные заклинания (2)',3,20]}, wzRes=k=>'resource:class:signature-'+k.slice(1);
const wzList=()=>{ const L=C?lvOf('wizard'):0; return Object.keys(WZ).filter(k=>L>=WZ[k][2]); };
function wzGot(k){ const G=C?.lss?.spells?.granted||[], g=G.find(x=>x&&x.source===WZ[k][0]); if(g) return g.id; const id=C?.ui?.wizPick?.[k]; return id&&G.some(x=>x.id===id&&x.source!=='manual')?id:null; }
const wzAct=s=>/^\s*(1\s*)?(основное\s*)?действие/i.test(String(s.t||''));
/* из чего выбирать: книга; у персонажа из файла LSS — и подготовленные заклинания волшебника, которых в книге нет */
function wzOpts(k){ const S=C.lss.spells||{}, n=WZ[k][1], no=k==='s1'?wzGot('s2'):k==='s2'?wzGot('s1'):null; return [...new Set([...(S.book||[]),...(S.prepared||[]).filter(id=>(spell(id)?.cls||[]).includes('wizard')),wzGot(k)])].filter(Boolean).map(spell).filter(s=>s&&s.l===n&&s.id!==no).sort((a,b)=>(k[0]==='m'?wzAct(b)-wzAct(a):0)||a.n.localeCompare(b.n,'ru')); }
function wzOpen(k){ const cur=wzGot(k), L=wzOpts(k), m=k[0]==='m';
  openSheet('<h3>'+(m?WZ[k][0]:'Фирменное заклинание '+k[1])+' <button class="done" onclick="closeSheet()">Готово</button></h3><div class="note" style="text-align:left">'+(m?'Заклинание '+WZ[k][1]+' круга из книги с временем накладывания «действие»: всегда подготовлено, не считается в числе подготовленных, на своём круге творится без ячейки сколько угодно раз. Заменить можно после долгого отдыха.':'Заклинание 3 круга из книги: всегда подготовлено, места не занимает, один раз творится без ячейки — снова после короткого или долгого отдыха.'+(cur?' По правилам выбор постоянный — заменить можно с разрешения мастера.':''))+'</div>'+
   (L.length?'<div class="pick">'+L.map(s=>'<button class="'+(s.id===cur?'on':'')+'" onclick="wzSet(\''+k+'\',\''+jsq(s.id)+'\')"><b>'+(s.id===cur?'✔ ':'')+esc(s.n)+'</b><small>'+esc([s.sch,s.t].filter(Boolean).join(' · '))+'</small>'+(m&&!wzAct(s)?'<small style="display:block;color:var(--dmgt)">⚠ время накладывания — не «действие», по правилам не подходит</small>':'')+'</button>').join('')+'</div>':'<div class="empty">В книге нет заклинаний '+WZ[k][1]+' круга. Сначала добавьте их в «Наборе заклинаний».<br><br><button class="btn" onclick="openSpellEdit()">Набор заклинаний</button></div>')); }
function wzSet(k,id){ const d=C.d, S=C.lss.spells=C.lss.spells||{}, old=wzGot(k), src=WZ[k][0]; if(old===id) return closeSheet(); S.book=S.book||[]; if(!S.book.includes(id)) S.book.push(id);
  if(old){ S.granted=(S.granted||[]).filter(g=>g.source!==src); if(!S.book.includes(old)) S.book.push(old); if(d.spellsInfo?.charges?.[old]===wzRes(k)) delete d.spellsInfo.charges[old]; }
  if(C.ui.wizPick){ delete C.ui.wizPick[k]; if(!Object.keys(C.ui.wizPick).length) delete C.ui.wizPick; }
  S.prepared=(S.prepared||[]).filter(x=>x!==id); C.ui.pins=(C.ui.pins||[]).filter(x=>x!==id); S.granted=(S.granted||[]).filter(g=>!(g.id===id&&g.source==='manual'));
  if(S.granted.some(g=>g.id===id)) (C.ui.wizPick=C.ui.wizPick||{})[k]=id; else S.granted.push({id,source:src});
  if(k[0]==='s'){ const R=d.resources=d.resources||{}, rid=wzRes(k), rk=resKey(d,rid), o=R[rk], name='Фирменное заклинание: '+(spell(id)?.n||''); if(o&&!o.isDeleted) o.name=name;
    else { /* общий счётчик «Фирменные заклинания 2/2» делится: каждое заклинание — один раз */ const g=resOf('resource:class:signature-spells',d), live=g&&!g.isDeleted, gc=live?(g.current==null||g.current===''?rmax(g):+g.current||0):1, cur=gc>0?1:0; R[rk]={id:rid,name,max:1,current:cur,...luResFlags(1),isLongRest:true,location:'traits',isDeleted:false}; if(live){ g.max=Math.max(0,rmax(g)-1); g.current=Math.max(0,Math.min(g.max,gc-cur)); if(!g.max) g.isDeleted=true; } }
    d.spellsInfo=d.spellsInfo||{}; (d.spellsInfo.charges=d.spellsInfo.charges||{})[id]=rid; }
  save(); render(); closeSheet(); toast('<b>'+src.replace(' (2)','')+'</b>: '+esc(spell(id)?.n||'')); }
TODO_DYN.push(()=>{ const M=wzList().filter(k=>!wzGot(k)), one=(p,t)=>{ const A=M.filter(k=>k[0]===p); return A.length?[{id:'wz:'+A.join(','),t,b:A.map(k=>'<button class="btn pri" style="margin:6px 6px 0 0" onclick="event.stopPropagation();wzOpen(\''+k+'\')">Выбрать'+(p==='m'?' '+WZ[k][1]+' круг':A.length>1?' '+k[1]+'-е':'')+'</button>').join('')}]:[]; }; return [...one('m','Мастерство заклинателя: выберите заклинания, которые творите без ячейки'),...one('s','Фирменные заклинания: выберите заклинания 3 круга')]; });
const wzRows=A=>A.map(k=>{ const id=wzGot(k), s=id&&spell(id); return '<div class="card res spc">'+speA(s,'w')+'<b>'+(s?esc(s.n):'Заклинание '+WZ[k][1]+' круга'+(k[0]==='s'?' ('+k[1]+' из 2)':'')+': не выбрано')+'</b><small>'+(s?WZ[k][1]+' круг · ':'')+(k[0]==='m'?'без ячейки сколько угодно раз':'раз в отдых без ячейки')+' · не считается в числе подготовленных</small>'+speZ(s)+'<button class="btn'+(s?'':' pri')+'" onclick="event.stopPropagation();wzOpen(\''+k+'\')">'+(s?'Заменить':'Выбрать')+'</button>'+speD(s,'w')+'</div>'; }).join('');
(function(){ const _o=openSpellEdit; openSpellEdit=function(){ const r=_o.apply(this,arguments); try{ const A=wzList(), q=$('sheetBody')?.querySelector('.quotas'); if(A.length&&q) q.insertAdjacentHTML('afterend',[['m','Мастерство заклинателя'],['s','Фирменные заклинания']].map(([p,t])=>{ const B=A.filter(k=>k[0]===p); return B.length?'<div class="lvl-h">'+t+'</div>'+wzRows(B):''; }).join('')); }catch(e){ console.warn('wz',e); } return r; };
  const _b=blkExtra; blkExtra=function(t){ let h=_b.apply(this,arguments)||''; const p=/^Мастерство заклинателя$/i.test(t)?'m':/^Фирменные заклинания$/i.test(t)?'s':''; if(p){ const A=wzList().filter(k=>k[0]===p); if(A.length) h+=wzRows(A); } return h; };
  const _f=spellFreeBtn; spellFreeBtn=function(s){ let h=_f.apply(this,arguments); try{ if(wzList().some(k=>k[0]==='m'&&wzGot(k)===s.id)) h+='<div class="muted" style="margin-top:8px">✨ «Мастерство заклинателя»: на '+s.l+' круге — без ячейки, сколько угодно раз. Ячейка нужна только для более высокого круга.</div>'; }catch(e){} return h; }; })();
/* ПГ3-8: одинаковые «Мистический арканум» различаются кругом и выбранным заклинанием (только показ) */
function blkSfx(t,body){ try{ if(/^Мистический арканум$/i.test(t)){ const n=+(String(body||'').match(/^<p>(?:Одно з|З)аклинание (\d) круга/)||[])[1]; if(!n) return ''; const s=mystGot(n)?spell(mystGot(n).id):mystHand(n); return ' ('+n+' круг)'+(s?': '+s.n:''); } }catch(e){} return ''; }

/* ПГ3-7: «Мучительный взрыв» взят несколько раз — по заговору на каждый */
function agonOpen(){ const n=mcDocN('Мучительный взрыв'); openSheet('<h3>Мучительный взрыв <button class="done" onclick="closeSheet()">Готово</button></h3><div class="note" style="text-align:left">Воззвание взято раз: '+n+'. Отметьте столько же своих заговоров колдуна, наносящих урон.</div>'+(agonPickHtml()||'<div class="empty">Нет заговоров с уроном — добавьте их в «Наборе заклинаний».</div>')); }
TODO_DYN.push(()=>{ const n=lvOf('warlock')?mcDocN('Мучительный взрыв'):0; if(n<2) return []; const h=agonIds().map(spell).filter(s=>s&&s.l===0&&s.dmg&&agonOn(s)).length; return h<n?[{id:'agon:'+n,t:'Мучительный взрыв взят раз: '+n+', а заговоров отмечено: '+h,b:'<button class="btn pri" style="margin:6px 6px 0 0" onclick="event.stopPropagation();agonOpen()">Выбрать</button>'}]:[]; });

/* круг 42: умение 10 уровня даёт заклинания всегда, а таблица выдач их не знала — дошедшим до него раньше предлагаем добавить */
const GR42=[['wizard','abjurer'],['warlock','greatoldone']];
const gr42=()=>GR42.flatMap(([k,s])=>lvOf(k)>=10&&(cls()===k?luSubKey():(C.ui.mc||[]).find(m=>m.k===k)?.sub)===s?(GRANT['sub:'+s]?.[10]||[]).map(spellByEn).filter(id=>id&&!(C.lss.spells?.granted||[]).some(g=>g.id===id)).map(id=>[id,CLS[k].subs[s].n]):[]);
function gr42Go(){ const L=gr42(); L.forEach(([id,n])=>luGrantId(id,n)); save(); render(); toast('Добавлено: '+L.map(x=>esc(spell(x[0]).n)).join(', ')); }
TODO_DYN.push(()=>{ const L=gr42(); return L.length?[{id:'gr42:'+L.map(x=>x[0]).join(','),t:'Умение подкласса «'+L[0][1]+'» (10 ур.) даёт всегда подготовленными: '+L.map(x=>spell(x[0]).n).join(', '),b:'<button class="btn pri" style="margin:6px 6px 0 0" onclick="event.stopPropagation();gr42Go()">Добавить</button>'}]:[]; });

/* ===== Р15 круг 43 ===== */
/* тексты, сверенные с next.dnd.su: прежний → новый; F54-2 — цепочки замен сводятся к последнему тексту (один заход) */
(function(){ TXT_R43.concat(TXT_R48,TXT_R49,TXT_R51,TXT_R53,TXT_R54,TXT_R55).forEach(([a,b])=>{ TXT_MIG[a]=b; }); Object.keys(TXT_MIG).forEach(k=>{ let v=TXT_MIG[k], g=0; while(TXT_MIG[v]&&TXT_MIG[v]!==v&&g++<9) v=TXT_MIG[v]; if(v===k) delete TXT_MIG[k]; else TXT_MIG[k]=v; }); Object.values(TXT_MIG).forEach(v=>TXT_NEW.add(v)); })();

/* ПГ4-3: заклинания на выбор, которые умение даёт всегда подготовленными и вне лимита. Хранение — как у «Мастерства заклинателя»: выданное заклинание с источником,
   а если его уже даёт что-то другое — C.ui.wizPick {ячейка: id}. Ячейки: d1–2, t1–3, u1–2, b1–2, r1–2 */
const CHS_AW=['cleric','druid','wizard'];
/* чьи ещё заговоры может брать персонаж кроме класса k: заговор не из их списков — точно выбор боевого стиля, даже при мультиклассе (F55-4) */
const chsCan=k=>[[cls(),0],...(C.ui.mc||[]).map(m=>[m.k,1])].map(x=>x[0]).filter(c=>c&&c!==k).map(c=>['eldritchknight','arcanetrickster'].includes(subOf(c))?'wizard':c).filter(c=>['bard','cleric','druid','sorcerer','warlock','wizard'].includes(c));
const CHS={
 d:{t:'Магические открытия',n:2,on:()=>lvOf('bard')>=6&&subOf('bard')==='lore',ok:s=>s.l<=Math.min(9,Math.ceil(lvOf('bard')/2))&&s.cls.some(c=>CHS_AW.includes(c)),rx:/^Магические открытия$/i,td:'Магические открытия (Коллегия знаний): выберите заклинания',h:()=>'Заговор или заклинание до '+Math.min(9,Math.ceil(lvOf('bard')/2))+' круга из списков жреца, друида или волшебника. С новым уровнем барда одно из двух можно заменить.'},
 t:{t:'Книга теней: заговор',n:3,on:()=>chsTome(),ok:s=>s.l===0,rx:/^Договор гримуара$/i,td:'Договор гримуара: выберите заговоры Книги теней',h:()=>'Заговор из списка любого класса. Выбор делается, когда книга появляется, — новая книга даёт выбрать заново.'},
 u:{t:'Книга теней: ритуал',n:2,on:()=>chsTome(),ok:s=>s.l===1&&s.rit,rx:/^Договор гримуара$/i,td:'Договор гримуара: выберите ритуалы Книги теней',h:()=>'Заклинание 1 круга с меткой «ритуал» из списка любого класса. Новая книга даёт выбрать заново.'},
 b:{t:'Благословенный воин',n:2,on:()=>styleHas('Благословенный воин'),ok:s=>s.l===0&&s.cls.includes('cleric'),rx:/^Боевой стиль: Благословенный воин$/i,man:'paladin',ml:'cleric',td:'Благословенный воин: выберите заговоры жреца',h:()=>'Заговор жреца; считается от Харизмы. С новым уровнем паладина один можно заменить.'},
 r:{t:'Друидический воин',n:2,on:()=>styleHas('Друидический воин'),ok:s=>s.l===0&&s.cls.includes('druid'),rx:/^Боевой стиль: Друидический воин$/i,man:'ranger',ml:'druid',td:'Друидический воин: выберите заговоры друида',h:()=>'Заговор друида; считается от Мудрости. С новым уровнем следопыта один можно заменить.'}};
const chsTome=()=>lvOf('warlock')>0&&mcDocN('Договор гримуара')>0;
const chsSrc=k=>CHS[k[0]].t+(+k[1]>1?' ('+k[1]+')':''), chsKeys=g=>Array.from({length:CHS[g].n},(_,i)=>g+(i+1));
const chsOn=g=>{ try{ return !!C&&!!CHS[g].on(); }catch(e){ return false; } };
function chsGot(k){ const G=C?.lss?.spells?.granted||[], s=chsSrc(k), g=G.find(x=>x&&x.source===s); if(g) return g.id; const id=C?.ui?.wizPick?.[k]; return id&&G.some(x=>x.id===id&&x.source!=='manual')?id:null; }
/* сколько ещё выбрать; заговоры, уже добавленные паладином или следопытом вручную, считаются сделанным выбором */
/* заговоры, добавленные вручную и засчитанные за пустые ячейки: [id…] (F55-4 — их же показывает карточка) */
function chsHand(g){ const D=CHS[g], M=chsKeys(g).filter(k=>!chsGot(k)); if(!D.man||!M.length) return []; const O=chsCan(D.man), G=(C.lss.spells?.granted||[]).map(x=>x.id); return [...new Set(C.lss.spells?.prepared||[])].filter(id=>!G.includes(id)).map(spell).filter(s=>s&&s.l===0&&(s.cls||[]).includes(D.ml)&&!O.some(c=>s.cls.includes(c))).map(s=>s.id).slice(0,M.length); }
/* круг 45 (F56-6): какая ячейка показывает какой добавленный вручную заговор */
function chsHandAt(k){ const X=chsHand(k[0]); return X[chsKeys(k[0]).filter(x=>!chsGot(x)).indexOf(k)]||null; }
function chsMiss(g){ const M=chsKeys(g).filter(k=>!chsGot(k)); return M.slice(0,Math.max(0,M.length-chsHand(g).length)); }
let CHQ='';
function chsOpen(k){ if(!C||!CHS[k[0]]) return; CHQ=''; const D=CHS[k[0]], cur=chsGot(k); openSheet('<h3>'+esc(chsSrc(k))+' <button class="done" onclick="closeSheet()">Готово</button></h3><div class="note" style="text-align:left">'+esc(D.h())+' Всегда подготовлено, '+chsOver(k[0],null)+'.'+(cur?' Сейчас: '+esc(spell(cur)?.n||'')+'.':chsHandAt(k)?' Сейчас: '+esc(spell(chsHandAt(k))?.n||'')+' (добавлен вами вручную) — новый выбор его заменит.':'')+'</div><input id="chq" placeholder="поиск по-русски или по-английски" style="width:100%;margin-bottom:8px" oninput="CHQ=this.value;chsList(\''+k+'\')"><div class="pick" id="chl"></div>'); chsList(k); }
function chsOpts(k){ const D=CHS[k[0]], cur=chsGot(k), no=chsKeys(k[0]).filter(x=>x!==k).map(chsGot), P=C.lss.spells?.prepared||[]; return Object.values(CAT||{}).map(fromLss).filter(s=>(D.ok(s)&&srcOfficial(s)||s.id===cur)&&!no.includes(s.id)).sort((a,b)=>P.includes(b.id)-P.includes(a.id)||a.l-b.l||a.n.localeCompare(b.n,'ru')); }
function chsList(k){ const el=$('chl'); if(!el) return; const q=CHQ.trim().toLowerCase(), cur=chsGot(k), P=C.lss.spells?.prepared||[], G=C.lss.spells?.granted||[], L=chsOpts(k).filter(s=>!q||(s.n+' '+s.en+' '+(s.a||[]).join(' ')).toLowerCase().includes(q));
  el.innerHTML=L.map(s=>'<button class="'+(s.id===cur?'on':'')+'" onclick="chsSet(\''+k+'\',\''+jsq(s.id)+'\')"><b>'+(s.id===cur?'✔ ':'')+esc(s.n)+'</b><small>'+esc([s.l?s.l+' круг':'заговор',s.sch,s.cls.map(c=>CLASS_RU[c]).filter(Boolean).join(', ')].filter(Boolean).join(' · '))+'</small>'+(s.id!==cur&&P.includes(s.id)?'<small style="display:block">сейчас в вашем наборе — место освободится</small>':s.id!==cur&&G.some(g=>g.id===s.id&&g.source!=='manual')?'<small style="display:block;color:var(--dmgt)">⚠ у вас уже есть всегда — выгоднее другое</small>':'')+'</button>').join('')||'<div class="empty">Ничего не найдено</div>'; }
function chsDrop(k){ const S=C.lss.spells=C.lss.spells||{}, s=chsSrc(k); S.granted=(S.granted||[]).filter(g=>g.source!==s); if(C.ui.wizPick){ delete C.ui.wizPick[k]; if(!Object.keys(C.ui.wizPick).length) delete C.ui.wizPick; } }
function chsSet(k,id){ if(!C||!CHS[k[0]]||!spell(id)) return; if(chsGot(k)===id) return closeSheet(); const hd=chsHandAt(k); undoSnap(); chsDrop(k); const S=C.lss.spells;
  S.prepared=(S.prepared||[]).filter(x=>x!==id&&x!==hd); C.ui.pins=(C.ui.pins||[]).filter(x=>x!==id&&x!==hd); S.granted=S.granted.filter(g=>!(g.id===id&&g.source==='manual'));
  if(S.granted.some(g=>g.id===id)) (C.ui.wizPick=C.ui.wizPick||{})[k]=id; else S.granted.push({id,source:chsSrc(k)});
  save(); render(); closeSheet(); toast('<b>'+esc(CHS[k[0]].t)+'</b>: '+esc(spell(id)?.n||'')+(hd&&hd!==id?' вместо «'+esc(spell(hd)?.n||'')+'»'+undoBtn():'')); }
/* источника больше нет (воззвание или стиль заменили), а заклинания остались */
const chsStale=()=>Object.keys(CHS).filter(g=>!chsOn(g)).flatMap(chsKeys).filter(k=>(C.lss.spells?.granted||[]).some(x=>x.source===chsSrc(k)));
function chsClean(){ chsStale().forEach(chsDrop); save(); render(); }
TODO_DYN.push(()=>Object.keys(CHS).filter(chsOn).flatMap(g=>{ const M=chsMiss(g); return M.length?[{id:'chs:'+g+M.length,t:CHS[g].td+' — осталось '+M.length,b:'<button class="btn pri" style="margin:6px 6px 0 0" onclick="event.stopPropagation();chsOpen(\''+M[0]+'\')">Выбрать</button>'}]:[]; }));
TODO_DYN.push(()=>{ const L=chsStale(); return L.length?[{id:'chsold:'+L.join(','),t:'Умения больше нет, а его заклинания остались: '+L.map(k=>spell(chsGot(k))?.n).filter(Boolean).join(', '),b:'<button class="btn pri" style="margin:6px 6px 0 0" onclick="event.stopPropagation();chsClean()">Убрать</button>'}]:[]; });
/* V7-4: что именно не выбрано и сверх какого числа */
const chsWhat=k=>({d:'Заговор или заклинание',u:'Ритуал 1 круга'}[k[0]]||'Заговор')+' ('+k[1]+' из '+CHS[k[0]].n+')', chsOver=(g,s)=>g==='d'&&!s?'сверх обычного числа':g==='u'||s&&s.l?'не считается в числе подготовленных':'сверх обычного числа заговоров';
const chsRows=g=>{ const X=chsHand(g).slice(); return chsKeys(g).map(k=>{ const id=chsGot(k), hd=id?null:X.shift(), s=(id||hd)&&spell(id||hd); return '<div class="card res spc">'+speA(s,'c')+'<b>'+(s?esc(s.n):chsWhat(k)+': не выбрано')+'</b><small>'+(s?(s.l?s.l+' круг':'заговор')+' · '+(g==='u'?'ритуал · ':''):'')+(hd?'добавлен вами вручную':chsOver(g,s))+'</small>'+speZ(s)+'<button class="btn'+(s?'':' pri')+'" onclick="event.stopPropagation();chsOpen(\''+k+'\')">'+(s?'Заменить':'Выбрать')+'</button>'+speD(s,'c')+'</div>'; }).join(''); };

/* Выбор варианта у умений подкласса (ПГ4-3, таблица круга 43): C.ui.subPick {ключ: значение}. re — меняется после отдыха */
const SPK_DMG=RS_TYPES.filter(t=>t!=='силовое поле');
/* спасбросок даёт основной класс — снимать его нельзя (записи v67 могли указать на него) */
const spkClsSv=a=>(CLD[cls()]?.sv||[]).includes(a);
const spkIron=()=>{ const p=C.ui.subPick?.iron; return p&&!spkClsSv(p)?p:''; };
const spkList=(A)=>({opts:()=>A,keep:x=>A.some(o=>o[0]===x)});
const spkBs=k=>{ const o=LU_OPT[k][7]; return {t:o[0],on:()=>lvOf(k)>=7,...spkList(o[1]),rx:new RegExp('^'+o[0]+'(:|$)','i'),
  got:()=>{ const x=o[1].find(b=>luHasFeat(o[0]+': '+b[0]))||o[1].find(b=>b[0]!=='Могущественные заклинания'&&luHasFeat(b[0]))||(cls()===k||!luHasFeat(o[0])?o[1].find(b=>luHasFeat(b[0])):null); return x?x[0]:''; },
  set:v=>{ const b=o[1].find(x=>x[0]===v); for(const key of ['traits','features']){ const L=C.d.text?.[key]?.value?.data?.content||[], n=L.find(z=>luTtlIs(z.content?.[0]?.content?.[0]?.text,o[0])); if(n){ n.content[0].content=[{type:'text',text:o[0]+': '+v}]; const c=n.content.find(z=>z.type==='spoilerContent'), t=plain(c||{}).trim(); if(c&&(CLS[k].f[7].some(f=>f[0]===o[0]&&f[1]===t)||!t)) c.content=[{type:'paragraph',content:[{type:'text',text:b[1]}]}]; return; } } luSpoiler('traits',o[0]+': '+v,b[1],CLASS_RU[k]+', 7 ур.'); }}; };
const SPK={
 prey:{t:'Добыча охотника',re:1,on:()=>lvOf('ranger')>=3&&subOf('ranger')==='hunter',rx:/^Добыча охотника$/i,...spkList([['Убийца колоссов','раз в ход +1к8 урона оружием цели, у которой хитов меньше максимума'],['Разрушитель орды','раз в ход — ещё одна атака тем же оружием по соседу цели (5 футов)']])},
 tactic:{t:'Оборонительная тактика',re:1,on:()=>lvOf('ranger')>=7&&subOf('ranger')==='hunter',rx:/^Оборонительная тактика$/i,...spkList([['Побег от орды','атаки по возможности по вам — с помехой'],['Защита от мультиатак','кто попал по вам, до конца хода атакует вас с помехой']])},
 elem:{t:'Родство со стихией',on:()=>lvOf('sorcerer')>=6&&subOf('sorcerer')==='draconic',rx:/^Родство со стихией$/i,...spkList(['кислота','холод','огонь','электричество','яд'].map(t=>[t,'сопротивление; +Харизма к одному броску урона заклинания этого вида']))},
 fiend:{t:'Устойчивость исчадия',re:1,on:()=>lvOf('warlock')>=10&&subOf('warlock')==='fiend',rx:/^Устойчивость исчадия$/i,...spkList(SPK_DMG.map(t=>[t,'сопротивление до нового выбора']))},
 /* F55-2, F55-3: выбор пишет владение, только если его не было; снимает — только добавленное им самим. Имеющиеся спасброски не предлагаются */
 iron:{t:'Железный разум',on:()=>lvOf('ranger')>=7&&subOf('ranger')==='gloomstalker',rx:/^Железный разум$/i,keep:x=>['wis','int','cha'].includes(x),
  opts:()=>{ const mine=spkIron(), has=a=>a!==mine&&!!C.d.saves?.[a]?.isProf; return (has('wis')?['int','cha']:['wis']).filter(a=>!has(a)).map(a=>[a,'владение спасбросками',AB_RU[a]]); },
  /* игрок уже отметил спасбросок сам — напоминания нет, но выбрать можно */ got:()=>spkIron()||((['wis','int','cha'].filter(a=>C.d.saves?.[a]?.isProf).length>(CLD[cls()]?.sv||[]).filter(a=>['wis','int','cha'].includes(a)).length)?'есть':''),
  set:(v,old)=>{ const S=C.d.saves=C.d.saves||{}; if(old&&S[old]&&!spkClsSv(old)) S[old].isProf=false; S[v]={...(S[v]||{name:v}),isProf:true}; }},
 warsk:{t:'Изучающий войну: навык',once:1,on:()=>lvOf('fighter')>=3&&subOf('fighter')==='battlemaster',rx:/^Изучающий войну$/i,keep:x=>!!SKILLS[x],opts:()=>CLD.fighter.sk.filter(k=>SKILLS[k]&&!skillP(k)).map(k=>[k,'владение навыком',SKILLS[k][0]]),set:v=>{ C.d.skills=C.d.skills||{}; C.d.skills[v]={...(C.d.skills[v]||{name:v}),isProf:Math.max(1,+C.d.skills[v]?.isProf||0)}; }},
 warto:{t:'Изучающий войну: инструменты',once:1,on:()=>lvOf('fighter')>=3&&subOf('fighter')==='battlemaster',rx:/^Изучающий войну$/i,keep:x=>TOOLS.some(t=>t[0]===x),opts:()=>luMultiOpts('art').map(([,n])=>[n,'владение инструментами']),set:v=>{ if(!toolProfHas(v)) toolProfAdd(v); }},
 bsc:spkBs('cleric'), bsd:spkBs('druid') };
const spkOn=k=>{ try{ return !!C&&!!SPK[k].on(); }catch(e){ return false; } };
const spkGot=k=>SPK[k].got?SPK[k].got():(v=>v&&SPK[k].keep(v)?v:'')(C.ui.subPick?.[k]);
const spkNm=(k,v)=>k==='iron'?AB_RU[v]||v:k==='warsk'?SKILLS[v]?.[0]||v:v;
function spkOpen(k){ const D=SPK[k], cur=spkGot(k), L=D.opts(); openSheet('<h3>'+esc(D.t)+' <button class="done" onclick="closeSheet()">Готово</button></h3><div class="note" style="text-align:left">'+(D.re?'Выберите одно. Сменить можно после короткого или долгого отдыха.':'Выберите одно. По правилам выбор постоянный.')+'</div>'+(L.length?'<div class="pick">'+L.map(o=>'<button class="'+(cur===o[0]?'on':'')+'" onclick="spkSet(\''+k+'\',\''+jsq(o[0])+'\')"><b>'+(cur===o[0]?'✔ ':'')+esc(o[2]||o[0])+'</b><small>'+esc(o[1])+'</small></button>').join('')+'</div>':'<div class="empty">Всё подходящее у вас уже есть</div>')); }
function spkSet(k,v){ const D=SPK[k]; if(!C||!D||!D.keep(v)) return; const old=C.ui.subPick?.[k]; if(spkGot(k)===v) return closeSheet(); if(D.set) D.set(v,old); if(!/^bs/.test(k)) (C.ui.subPick=C.ui.subPick||{})[k]=v; save(); render(); closeSheet(); toast('<b>'+esc(D.t)+'</b>: '+esc(spkNm(k,v))); }
TODO_DYN.push(()=>Object.keys(SPK).filter(k=>spkOn(k)&&!spkGot(k)&&SPK[k].opts().length).map(k=>({id:'spk:'+k,t:SPK[k].t+': не выбрано',b:'<button class="btn pri" style="margin:6px 6px 0 0" onclick="event.stopPropagation();spkOpen(\''+k+'\')">Выбрать</button>'})));

(function(){ const _o=openSpellEdit; openSpellEdit=function(){ const r=_o.apply(this,arguments); try{ const q=$('sheetBody')?.querySelector('.quotas'), G=C?Object.keys(CHS).filter(chsOn).filter(g=>!CHS[g].man||chsMiss(g).length||chsKeys(g).some(chsGot)):[]; if(G.length&&q) q.insertAdjacentHTML('afterend',G.map(g=>'<div class="lvl-h">'+CHS[g].t+'</div>'+chsRows(g)).join('')); }catch(e){ console.warn('chs',e); } return r; };
 const _b=blkExtra; blkExtra=function(t){ let h=_b.apply(this,arguments)||''; try{ if(!C) return h; const T=String(t||'').trim();
   Object.keys(CHS).forEach(g=>{ if(CHS[g].rx.test(T)&&chsOn(g)) h+='<div class="lvl-h">'+CHS[g].t+'</div>'+chsRows(g); });
   Object.keys(SPK).forEach(k=>{ const D=SPK[k]; if(!D.rx.test(T)||!spkOn(k)) return; const v=spkGot(k); if(v&&/^bs/.test(k)) return; const s=v&&D.opts().find(o=>o[0]===v); h+='<p>'+(D.once?esc(D.t.split(': ')[1])+': ':'')+(v?(v==='есть'?(k==='iron'?'Лишнее владение спасброском уже отмечено — если оно не от этого умения, выберите своё.':'Владение уже отмечено.'):'Сейчас: <b>'+esc(spkNm(k,v))+'</b>'+(s&&!D.once?' — '+esc(s[1]):'')+'.'):'не выбрано.')+'</p>'+(v&&D.once||v==='есть'&&!D.opts().length?'':'<button class="btn'+(v?'':' pri')+'" style="margin:6px 0" onclick="event.stopPropagation();spkOpen(\''+k+'\')">'+(v&&v!=='есть'?'Сменить':'Выбрать')+'</button>'); }); }catch(e){ console.warn('spk',e); } return h; }; })();


/* ===== Р16 круг 44 ===== */
/* Р43-3: приёмы мастера боя (PHB 2024, 20 приёмов; тексты — своими словами). Выбор — C.ui.man [название…].
   [название, англ., когда, что в плитке, текст, спасбросок, прежние названия] */
const MAN=[
 ['Активное уклонение','Evasive Footwork','бонусное действие','КЗ','Отход бонусным действием; значение кости прибавляется к вашему КЗ, пока не начнётся ваш новый ход.','',['Уклончивые движения']],
 ['Атака с выпадом','Lunging Attack','бонусное действие','урон','Рывок бонусным действием. Если прямо перед попаданием вы прошли по прямой хотя бы 5 футов, рукопашная атака этого хода получает кость к урону.','',['Длинный выпад']],
 ['Атака с манёвром','Maneuvering Attack','при попадании','урон','Кость к урону. Союзник, который вас видит или слышит, может реакцией пройти до половины своей скорости — цель не ударит его вслед.','',['Манёвренная атака']],
 ['Атака с угрозой','Menacing Attack','при попадании','урон','Кость к урону. Провал спасброска Мудрости — цель испугана, пока не закончится ваш следующий ход.','wis',['Устрашающая атака','Угрожающая атака']],
 ['Атака с финтом','Feinting Attack','бонусное действие','урон','Обманываете врага не дальше 5 футов: ближайшая атака по нему в этот ход — с преимуществом, а при попадании — кость к урону.','',['Финт','Ложный выпад','Обманная атака']],
 ['Засада','Ambush','проверка','к броску','Кость к проверке Скрытности или к инициативе. Недееспособному нельзя.','',[]],
 ['Командирский напор','Commanding Presence','проверка','к броску','Кость к проверке Выступления, Запугивания или Убеждения.','',['Командное присутствие','Командирское присутствие']],
 ['Обезоруживающая атака','Disarming Attack','при попадании','урон','Кость к урону. Провал спасброска Силы — цель роняет себе под ноги предмет, который держит; какой — решаете вы.','str',['Обезоруживающий удар']],
 ['Опрокидывающая атака','Trip Attack','при попадании','урон','Кость к урону (оружие или безоружный удар). Цель не крупнее Большой при провале спасброска Силы падает: состояние «Опрокинутый».','str',['Сбивающая атака','Подсечка']],
 ['Ответный удар','Riposte','реакция','урон','Враг промахнулся по вам в ближнем бою — бьёте в ответ реакцией; при попадании — кость к урону.','',['Рипост']],
 ['Отвлекающий удар','Distracting Strike','при попадании','урон','Кость к урону. До начала вашего следующего хода первая чужая атака по этой цели — с преимуществом.','',[]],
 ['Парирование','Parry','реакция','меньше урон','По вам попали в ближнем бою: реакцией снижаете полученный урон на кость и модификатор Силы или Ловкости.','',[]],
 ['Подмена','Bait and Switch','перемещение','КЗ','В свой ход, потратив от 5 футов движения, меняетесь местами с согласным и дееспособным существом рядом; атак вслед это не вызывает. Кость идёт к КЗ одного из вас двоих до начала вашего следующего хода.','',['Приманка и подмена','Рокировка']],
 ['Провоцирующая атака','Goading Attack','при попадании','урон','Кость к урону. Провал спасброска Мудрости — до конца вашего следующего хода атаки цели по всем остальным идут с помехой.','wis',[]],
 ['Рассекающая атака','Sweeping Attack','при попадании','второй цели','После попадания в ближнем бою смотрите на другого врага в 5 футах от первого и в вашей досягаемости: если тот же бросок пробивает и его КЗ, он получает урон, равный кости.','',['Размашистая атака']],
 ['Сплочение','Rally','бонусное действие','врем. хиты','Союзник в 30 футах, который вас видит или слышит, получает временные хиты: кость и половина вашего уровня воина.','',['Воодушевление']],
 ['Тактическая оценка','Tactical Assessment','проверка','к броску','Кость к проверке Истории, Расследования или Проницательности.','',[]],
 ['Толкающая атака','Pushing Attack','при попадании','урон','Кость к урону (оружие или безоружный удар). Цель не крупнее Большой при провале спасброска Силы отлетает от вас по прямой — до 15 футов.','str',['Толчковая атака']],
 ['Точная атака','Precision Attack','при промахе','к атаке','Промахнулись — прибавьте кость к броску атаки: промах может стать попаданием.','',[]],
 ['Удар командующего','Commander\'s Strike','вместо атаки','урон','Уступаете одну атаку своего действия «Атака» союзнику, который вас видит или слышит: он сразу бьёт реакцией, при попадании — кость к урону.','',['Удар командира']]];
const manOn=()=>{ try{ return !!C&&lvOf('fighter')>=3&&subOf('fighter')==='battlemaster'; }catch(e){ return false; } };
const manNeed=()=>{ const L=lvOf('fighter'); return L>=15?9:L>=10?7:L>=7?5:3; };
const manGot=()=>(Array.isArray(C?.ui?.man)?C.ui.man:[]).filter((n,i,A)=>MAN.some(m=>m[0]===n)&&A.indexOf(n)===i);
const manMiss=()=>manOn()?Math.max(0,manNeed()-manGot().length):0;
const manDie=()=>{ const L=lvOf('fighter'); return L>=18?12:L>=10?10:8; }, manAb=()=>mod('dex')>mod('str')?'dex':'str', manDc=()=>8+prof()+mod(manAb());
const manRes=()=>Object.values(C.d.resources||{}).find(r=>r&&!r.isDeleted&&/^Кости превосходства/i.test(String(r.name||'')));
/* приёмы, которые игрок уже записал текстом: название блока или упоминание в тексте. Одиночное слово с маленькой буквы («засада») считаем, только если рядом речь о приёмах */
function manFound(){ const E=s=>String(s||'').replace(/ё/g,'е').replace(/Ё/g,'Е'), B=[]; Object.values(C.d.text||{}).forEach(t=>(t?.value?.data?.content||[]).forEach(x=>{ try{ /* «Ответный удар» берсерка — не приём */ const own=x?.type==='spoiler'&&abOwn(blkTtl(x),x.attrs?.sourceLabel||''); if(own&&own!=='fighter') return; B.push([E(plainInl(x.content?.find(c=>c.type==='spoilerSummary')||{})),E(nodesToText([x]))+'\n'+E(nodesToText(x.content?.find(c=>c.type==='spoilerContent')?.content||[]))]); }catch(e){} })); ['notes','goals'].forEach(k=>{ if(typeof C.ui[k]==='string') B.push(['',E(C.ui[k].replace(/<[^>]+>/g,' '))]); });
  return MAN.filter(m=>[m[0],m[1],...m[6]].map(E).some(n=>{ const rx=f=>new RegExp('(^|[^А-Яа-яA-Za-z])'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![А-Яа-яA-Za-z])',f), one=!/\s/.test(n); return B.some(([t,x])=>rx(!one||/прием|превосход|мастер[а-я]* боя|маневр/i.test(t+' '+x)?'i':'').test(t+'\n'+x)); })).map(m=>m[0]); }
const manCol=m=>'к'+manDie()+(m[0]==='Парирование'?sg(mod(manAb())):m[0]==='Сплочение'?'+'+Math.floor(lvOf('fighter')/2):'');
const manSum=()=>{ const r=manRes(), B=x=>'<span style="font-weight:700;white-space:nowrap">'+x+'</span>'; return 'Кость превосходства '+B('к'+manDie())+(r?' · осталось '+B((r.current==null||r.current===''?rmax(r):+r.current)+'/'+rmax(r)):'')+' · '+B('Сл '+manDc()); };
const manWhy=()=>'Сл = 8 + бонус владения '+sg(prof())+' + '+AB_RU[manAb()]+' '+sg(mod(manAb()))+' (лучшее из Силы и Ловкости). На одну атаку — не больше одного приёма.'+(lvOf('fighter')>=15?' «Неутомимость»: раз в ход можно взять 1к8, не тратя кость.':'');
function manOpen(){ if(!C||!manOn()) return; const S=manGot(), nd=manNeed(), F=manFound().filter(n=>!S.includes(n)), y=$('sheet').classList.contains('show')&&$('manl')?$('sheet').scrollTop:0;
  openSheet('<h3>Приёмы мастера боя <button class="done" onclick="closeSheet()">Готово</button></h3><div class="card textcard"><div>'+manSum()+'</div><div class="muted" style="margin-top:4px">'+esc(manWhy())+'</div></div><div style="margin:8px 0">Выбрано: <b'+(S.length>nd?' style="color:var(--dmgt)"':'')+'>'+S.length+' из '+nd+'</b>'+(S.length>nd?' — больше, чем положено на '+lvOf('fighter')+' уровне воина':'')+'</div>'+
   (F.length?'<div class="card textcard">В ваших записях есть: <b>'+esc(F.join(', '))+'</b>. Сами записи не изменятся.<br><button class="btn pri" style="margin-top:6px" onclick="manTake()">'+(F.length>nd-S.length?'Отметьте свои в списке ниже':'Отметить найденные ('+F.length+')')+'</button></div>':'')+
   '<div class="pick" id="manl">'+MAN.map(m=>{ const on=S.includes(m[0]); return '<button class="'+(on?'on':'')+'" onclick="manTog(\''+jsq(m[0])+'\')"><b>'+(on?'✔ ':'')+esc(m[0])+'</b><small>'+esc(m[2]+(m[5]?' · спасбросок '+AB_RU[m[5]]:'')+(F.includes(m[0])?' · есть в ваших записях':''))+'</small><small style="display:block">'+esc(m[4])+'</small></button>'; }).join('')+'</div><div class="note">Приёмы изучают на 3, 7, 10 и 15 уровнях воина. Когда учите новые, один прежний можно заменить: снимите его и отметьте другой.</div>');
  if(y) $('sheet').scrollTop=y; }
function manPut(L){ if(L.length) C.ui.man=L; else delete C.ui.man; save(); render(); }
function manTog(n){ if(!manOn()||!MAN.some(m=>m[0]===n)) return; const S=manGot(), i=S.indexOf(n); if(i>=0) S.splice(i,1); else if(S.length<manNeed()) S.push(n); else return toast('Уже выбрано '+manNeed()+' — снимите один, чтобы выбрать другой'); manPut(S); manOpen(); }
/* только отметка: записи игрока не трогаем */
function manTake(){ const S=manGot(), F=manFound().filter(n=>!S.includes(n)); if(!F.length||F.length>manNeed()-S.length){ $('manl')?.scrollIntoView({block:'start'}); return; } manPut(S.concat(F)); toast('Отмечено приёмов: '+F.length); if($('sheet').classList.contains('show')) manOpen(); }
TODO_DYN.push(()=>{ const m=manMiss(); if(!m) return []; const S=manGot(), F=manFound().filter(n=>!S.includes(n)); return [{id:'man:'+manNeed(),t:'Приёмы мастера боя: выбрано '+S.length+' из '+manNeed()+(F.length?'. В ваших записях есть: '+F.join(', '):''),b:'<button class="btn pri" style="margin:6px 6px 0 0" onclick="event.stopPropagation();manOpen()">Выбрать</button>'+(F.length&&F.length<=m?'<button class="btn" style="margin:6px 6px 0 0" onclick="event.stopPropagation();manTake()">Отметить найденные</button>':'')}]; });
const manRow=m=>'<div class="attack manr" onclick="this.classList.toggle(\'open\')"><button class="name"><b>'+esc(m[0])+'</b><small>'+esc(m[2])+'</small></button><div class="val'+(m[5]?' sv':' util')+'">'+(m[5]?'Сл '+manDc()+'<small>'+AB_SH[m[5]]+'</small>':'—')+'</div><div class="val dmg">'+manCol(m)+'<small>'+esc(m[3])+'</small></div><div class="why">'+esc(m[4])+'</div></div>';
function manFight(){ const S=manGot(), r=manRes(), cur=r?(r.current==null||r.current===''?rmax(r):+r.current):0, st=(d,off,l)=>'<button class="btn" style="min-width:44px" aria-label="'+l+'"'+(off?' disabled':'')+' onclick="event.stopPropagation();resStep(\''+jsq(resK(r))+'\','+d+')">'+(d<0?'−':'+')+'</button>';
  return '<div class="card res"><div class="t"><div>'+manSum()+'</div>'+(lvOf('fighter')>=15?'<small>Неутомимость: раз в ход вместо траты кости можно бросить 1к8</small>':'')+'</div>'+(r&&r.id?st(-1,cur<=0,'Потратить кость')+st(1,cur>=rmax(r),'Вернуть кость'):'')+'</div>'+S.map(n=>manRow(MAN.find(m=>m[0]===n))).join('')+'<button class="btn'+(manMiss()?' pri':'')+'" onclick="manOpen()">'+(manMiss()?'Выбрать приёмы ('+S.length+' из '+manNeed()+')':'Изменить приёмы')+'</button>'; }
(function(){ const _rf=renderFight; renderFight=function(){ const r=_rf.apply(this,arguments); try{ const t=$('tab-fight'); if(t&&manOn()&&!t.querySelector('h2[data-k="Приёмы мастера боя"]')){ const s=[...t.querySelectorAll('h2[data-k]')].find(x=>x.dataset.k==='Оружие')?.nextElementSibling, h=sec('Приёмы мастера боя',manFight()); if(s) s.insertAdjacentHTML('afterend',h); else t.insertAdjacentHTML('beforeend',h); } }catch(e){ console.warn('man',e); } return r; };
 const _b=blkExtra; blkExtra=function(t){ let h=_b.apply(this,arguments)||''; try{ if(manOn()){ const T=String(t||'').trim(), S=manGot(); if(/^(Боевое превосходство|Превосходство в бою)(?![а-яё])/i.test(T)) h+='<p>'+manSum()+'<br><span class="muted">'+esc(manWhy())+'</span></p>'+S.map(n=>{ const m=MAN.find(x=>x[0]===n); return '<p><b>'+esc(n)+'</b> ('+esc(m[2])+'): '+esc(m[4])+'</p>'; }).join('')+'<button class="btn'+(manMiss()?' pri':'')+'" style="margin:6px 0" onclick="event.stopPropagation();manOpen()">'+(S.length?'Приёмы: '+S.length+' из '+manNeed()+' — изменить':'Выбрать приёмы')+'</button>'; else if(/^(Новые приёмы|Улучшенное (боевое )?превосходство)(?![а-яё])/i.test(T)) h+='<button class="btn'+(manMiss()?' pri':'')+'" style="margin:6px 0" onclick="event.stopPropagation();manOpen()">Приёмы: '+S.length+' из '+manNeed()+'</button>'; } }catch(e){ console.warn('man',e); } return h; }; })();

/* Р43-4: «Уроки древних» — черта происхождения. C.ui.lesson [{n — черта, fx — attrs.fxId её блока; без fx — отметка на уже записанной черте}] */
const lsTtl=b=>String(plainInl(b?.content?.find(c=>c.type==='spoilerSummary')||{})).replace(/^Черта\s*:\s*/i,'').replace(' (происхождение)','').trim();
const lsBase=n=>{ const b=luFeatBase(String(n||'').replace(/^Черта\s*:\s*/i,'')); return ({'Умелый':'Одарённый','Ремесленник':'Мастеровой'})[b]||b; };
const lsIsO=n=>ORIGIN_FEATS.some(f=>lsBase(f[0])===lsBase(n));
const lsNeed=()=>{ try{ return C&&lvOf('warlock')>=2?mcDocN('Уроки древних'):0; }catch(e){ return 0; } };
const lsBlk=()=>['feats','features','traits'].flatMap(k=>(C.d.text?.[k]?.value?.data?.content||[]).map((b,i)=>({k,i,b,t:lsTtl(b)}))).filter(x=>x.t&&lsIsO(x.t));
/* связанные с воззванием черты, которые ещё есть в листе */
function lsGot(){ const B=lsBlk(), used=new Set(); return (Array.isArray(C?.ui?.lesson)?C.ui.lesson:[]).map(e=>{ const x=B.find(b=>!used.has(b.b)&&(e.fx?b.b.attrs?.fxId===e.fx:b.t===e.n)); if(x) used.add(x.b); return x?{e,x}:null; }).filter(Boolean); }
/* черты происхождения, не объяснённые предысторией и видом «Человек», — вероятно, игрок уже добавил их сам */
function lsFree(){ const G=lsGot().map(g=>g.x.b), F=lsBlk().filter(x=>!G.includes(x.b)), bg=BG[bsBgKey(C.d.info?.background?.value)]?.[2]; const i=bg?F.findIndex(x=>lsBase(x.t)===lsBase(bg)):F.length&&C.d.info?.background?.value?0:-1; if(i>=0) F.splice(i,1); return F; }
const lsMiss=()=>Math.max(0,lsNeed()-lsGot().length), lsHint=()=>Math.max(0,lsMiss()-Math.max(0,lsFree().length-(luSpecies()==='human'?1:0)));
const lsOver=()=>Math.max(0,lsGot().length-lsNeed());
function lsOpen(){ if(!C) return; const N=lsNeed(), G=lsGot(), F=lsFree(), M=lsMiss(), O=lsOver(), H=lsBlk().map(x=>lsBase(x.t));
  openSheet('<h3>Уроки древних <button class="done" onclick="closeSheet()">Готово</button></h3><div class="note" style="text-align:left">'+(N?'Воззвание взято раз: '+N+' — столько же черт происхождения, каждый раз другая.':'Воззвания в листе больше нет.')+' Выбрано: '+G.length+'.'+(O?' Лишние черты: '+O+' — уберите.':'')+'</div>'+
   G.map((g,i)=>'<div class="card res"><div class="t"><b>'+esc(g.x.t)+'</b><small>черта от воззвания</small></div><button class="btn'+(O?' pri':'')+'" onclick="lsDrop('+i+')">Убрать</button></div>').join('')+
   (M&&F.length?'<div class="lvl-h">Уже есть в листе — отметить, что она от воззвания</div><div class="pick">'+F.map((x,i)=>'<button onclick="lsMark('+i+')"><b>'+esc(x.t)+'</b><small>ничего не добавится, только отметка</small></button>').join('')+'</div>':'')+
   (M?'<div class="lvl-h">Добавить черту с её эффектами</div><div class="pick">'+ORIGIN_FEATS.filter(f=>!H.includes(lsBase(f[0]))||/^(Одарённый|Посвящённый)/.test(f[0])&&!G.some(g=>lsBase(g.x.t)===lsBase(f[0]))&&!lsBlk().some(x=>x.t===f[0]&&f[0]!=='Одарённый')).map(f=>'<button onclick="lsAdd(\''+jsq(f[0])+'\')"><b>'+esc(f[0])+'</b><small>'+esc(f[1])+'</small></button>').join('')+'</div>':'')); }
function lsMark(i){ const x=lsFree()[i]; if(!x||!lsMiss()) return; const L=lsGot().map(g=>g.e); L.push({n:x.t,...(x.b.attrs?.fxId?{fx:x.b.attrs.fxId}:{})}); C.ui.lesson=L; save(); render(); lsMiss()?lsOpen():closeSheet(); toast('<b>Уроки древних</b>'+esc(x.t)); }
function lsAdd(n){ const f=ORIGIN_FEATS.find(x=>x[0]===n); if(!C||!f||!lsMiss()) return; const h0=hp(), m0=hpMax(), s0=lfSnap(), b=lsBase(n), keep=lsGot().map(g=>g.e); window.LF_TOOLS=[]; luSpoiler('feats',n,phbText(luFeatBase(n),f[1]),'Уроки древних'); const blk=docData('feats').content.slice(-1)[0], msg=featApply(n);
  const fx=lfDiff(b,s0,(window.LF_TOOLS||[]).splice(0)), id=ftTag(blk,fx); C.ui.lesson=keep.concat({n,fx:id});
  const k=LU_MULTI[b]; if(k) todoAdd({k:'multi',kind:k,n:b,need:3,t:'Черта «'+b+'» (Уроки древних): выбрать 3',L:lvl(),fk:id});
  const dl=hpMax()-m0; if(dl>0){ fx.hp=dl; hpRaise(h0+dl,{was:h0}); } save(); render(); closeSheet(); toast('<b>Уроки древних</b>'+esc(n)+(msg?'<br>'+esc(msg):'')); const td=k&&todoList().find(t=>t.fk===id); if(td) sheetAuto(()=>todoMulti(td.id),450); else if(/^Посвящённый/.test(n)) sheetAuto(()=>miPick(id),450); }
/* убирает черту обычным удалением: снимаются её бонусы, ресурсы, заклинания; вопрос задаёт blkDel */
function lsDrop(i){ const g=lsGot()[i]; if(g) blkDel(g.x.k,g.x.i); }
TODO_DYN.push(()=>{ const m=lsHint(), o=lsOver(), b=l=>'<button class="btn pri" style="margin:6px 6px 0 0" onclick="event.stopPropagation();lsOpen()">'+l+'</button>'; return o?[{id:'lsold:'+lsGot().map(g=>g.e.n).join(','),t:'Воззвания «Уроки древних» больше нет, а черта осталась: '+lsGot().map(g=>g.x.t).join(', '),b:b('Убрать')}]:m?[{id:'ls:'+lsNeed(),t:'Уроки древних: выберите черту происхождения'+(m>1?' — осталось '+m:''),b:b('Выбрать')}]:[]; });
(function(){ const _b=blkExtra; blkExtra=function(t){ let h=_b.apply(this,arguments)||''; try{ if(C&&/^(?:(?:Таинственное )?воззвание\s*[:—–]\s*)?Уроки древних(?![а-яё])/i.test(String(t||'').trim())&&lsNeed()){ const G=lsGot(), m=lsMiss(); h+='<p>'+(G.length?'Черта: <b>'+esc(G.map(g=>g.x.t).join(', '))+'</b>.':'Черта не выбрана.')+'</p><button class="btn'+(m?' pri':'')+'" style="margin:6px 0" onclick="event.stopPropagation();lsOpen()">'+(m?'Выбрать черту':'Черта воззвания')+'</button>'; } }catch(e){ console.warn('ls',e); } return h; }; })();

/* после повышения сразу предложить новые приёмы или черту воззвания — если окно свободно */
(function(){ const w=f=>function(){ const id=C?.id, a=manMiss(), b=lsHint(), r=f.apply(this,arguments); try{ if(C&&C.id===id){ if(manMiss()>a) sheetAuto(()=>{ if(manMiss()) manOpen(); },700); else if(lsHint()>b) sheetAuto(()=>{ if(lsHint()) lsOpen(); },700); } }catch(e){} return r; }; luApply=w(luApply); mcApply=w(mcApply); mcSubSet=w(mcSubSet); })();

/* Р43-5: «Родство со стихией» — модификатор Харизмы к одному броску урона заклинания выбранного вида.
   'tile' — прибавлено в плитке; 'one' — несколько бросков (лучи), прибавить к одному; 'if' — вид урона выбирается или меняется, прибавить, когда он совпал */
const ELEM_IF={'Chromatic Orb':0,'Sorcerous Burst':0,'Dragon\'s Breath':0,'Prismatic Spray':0,'Prismatic Wall':0,'Glyph of Warding':['кислота','холод','огонь','электричество'],'Fire Shield':['холод','огонь'],'Conjure Elemental':['холод','огонь','электричество'],'Storm of Vengeance':['кислота','холод','электричество'],'Ice Knife':['холод']};
function elemOn(s){ try{ const t=C?.ui?.subPick?.elem; if(!t||!s||s.kind==='heal'||mod('cha')<=0||!SPK.elem.on()||!SPK.elem.keep(t)) return ''; if(Object.hasOwn(ELEM_IF,s.en)) return !ELEM_IF[s.en]||ELEM_IF[s.en].includes(t)?'if':''; if(!/\d[dк]\d/.test(s.dmg||'')||!String(s.dt||'').split(/[,·+]/).some(x=>x.trim()===t)) return ''; return EVO_MULTI.has(s.en)?'one':'tile'; }catch(e){ return ''; } }
const elemWhy=s=>{ const k=elemOn(s); return k?'<br><b>'+sg(mod('cha'))+' — «Родство со стихией»</b> ('+esc(C.ui.subPick.elem)+'): модификатор Харизмы к одному броску урона'+(k==='tile'?' (уже в уроне)':k==='one'?' — добавьте сами к одному лучу':' — добавьте сами, когда урон этого вида')+'.':''; };

/* ===== Р16 круг 44, просьба пользователя: сведения о заклинании прямо в «Наборе заклинаний» и своё число ячеек ===== */
/* строка заклинания: speA — открывающий тег с названием, speZ — закрывающий, speD — раскрытое описание; p — место (одно заклинание может стоять в двух списках) */
let SPE={id:'',open:{}};
const speOn=(s,p)=>SPE.id===C.id&&!!SPE.open[p+':'+s.id];
function speA(s,p){ return s?'<button type="button" class="t spt" aria-expanded="'+speOn(s,p)+'" title="Описание" onclick="event.stopPropagation();speTog(this,\''+p+'\',\''+jsq(s.id)+'\')"><span>':'<div class="t">'; }
function speZ(s){ return s?'</span><i aria-hidden="true">▾</i></button>':'</div>'; }
function speD(s,p){ return s&&speOn(s,p)?speHtml(s):''; }
function speHtml(s){ return '<div class="pkdesc spd">'+spellInfo(s)+'</div>'; }
function speTog(b,p,id){ if(!C) return; if(SPE.id!==C.id) SPE={id:C.id,open:{}}; const k=p+':'+id, on=!SPE.open[k], c=b.closest('.card'); if(on) SPE.open[k]=1; else delete SPE.open[k]; b.setAttribute('aria-expanded',on); c.querySelector(':scope>.spd')?.remove(); if(on) c.insertAdjacentHTML('beforeend',speHtml(spell(id))); }
/* «Подготовить» и ✕ — список остаётся на месте */
{ const keep=f=>function(){ const y=$('sheet').scrollTop, r=f.apply(this,arguments); $('sheet').scrollTop=y; return r; }; togglePrep=keep(togglePrep); removeSpell=keep(removeSpell); }

/* Ячейки. Число хранится там же, где у LSS, — запись spellSlot.N, mode set; своя запись помечена refId app-slots. Таблица — mcSlots().
   C.ui.pactOwn {k,n} — свои договорные ячейки (круг, число); pactWas — они же до повышения уровня */
const slotOwn=k=>(C.d.bonuses||[]).some(b=>!b.disabled&&b.target==='spellSlot.'+k&&b.source?.refId==='app-slots');
const pactFix=v=>v&&Number.isInteger(v.k)&&v.k>=1&&v.k<=9&&Number.isInteger(v.n)&&v.n>=0&&v.n<=20?{k:v.k,n:v.n}:undefined;
const pactTable=()=>pactWl()?luSlots('warlock',pactWl())||{}:{};
function pactTab(){ const o=C?.ui?.pactOwn; return !pactWl()?{}:o?{[o.k]:o.n}:pactTable(); }
const pact1=o=>{ const k=+Object.keys(o)[0]||1; return {k,n:+o[k]||0}; };
/* сейчас в листе: договорные {k,n} и обычные {круг:число}; у чистого колдуна всё на круге договора — договорное */
function pactNow(){ if(!pactWl()) return null; const p=pact1(pactTab()), n=slots()[p.k]||0; return {k:p.k,n:pactSplit()?Math.min(n,p.n):n}; }
function regNow(){ const s=slots(), p=pactNow(), r={}; for(let k=1;k<=9;k++) r[k]=Math.max(0,(s[k]||0)-(p&&p.k===k?p.n:0)); return r; }
function regTable(){ const s=mcSlots(), p=pactTable(), r={}; for(let k=1;k<=9;k++) r[k]=Math.max(0,(+s[k]||0)-(+p[k]||0)+slotPlus(k)); return r; } /* вместе с надбавками */
const slotLine=()=>{ const s=slots(), K=Object.keys(s); return K.length?K.map(k=>k+' круг — '+s[k]).join(', '):'нет'; };
/* всего ячеек круга k = n; совпало с таблицей — запись как была от класса, иначе своя */
/* круг 45 (F56-3): надбавки (mode add — от предмета, мастера) остаются своими записями, меняется только число (mode set) */
const slotPlus=k=>+bsum('spellSlot.'+k)||0;
function slotSet(k,all){ const T=+mcSlots()[k]||0, t='spellSlot.'+k, B=C.d.bonuses=C.d.bonuses||[], n=all-slotPlus(k); if((slots()[k]||0)===all&&(n!==T||!slotOwn(k))) return; const mine=b=>b.target===t&&!b.disabled&&b.mode==='set', cl=b=>b.source?.kind==='classFeature'; let file=[]; try{ file=JSON.parse(C.lss?.data||'{}').bonuses||[]; }catch(e){} const FO=file.filter(mine);
  /* F58-8: на круге бывают и запись класса, и своя (действует последняя) — меняется только своя */ const two=L=>L.some(cl)&&L.some(b=>!cl(b)), cur=B.filter(mine), K=two(cur)||two(FO)&&cur.some(cl)?cur.filter(cl):[], L=B.filter(b=>!mine(b)||K.includes(b)); let i=B.findIndex(b=>mine(b)&&!K.includes(b)), rec=null;
  if(n===T){ if(T&&!(K.length&&bNum(K[K.length-1])===T)){ rec=FO.find(b=>cl(b)&&bNum(b)===T)||slotNew(k,T,(C.ui.mc||[]).length?'':'Ячейки'); K.forEach(b=>L.splice(L.indexOf(b),1)); i=B.findIndex(mine); } }
  else { rec=FO.find(b=>!cl(b)&&bNum(b)===n)||null; /* F57-4: число снова как в файле — и запись та же (метка, id, источник) */ if(rec&&i<0) i=file.findIndex(b=>mine(b)&&!cl(b)&&bNum(b)===n);
    rec=rec||{target:t,mode:'set',value:n,label:'Вручную, '+k+'-й круг',id:'bonus-src-manual-app-slots-'+t+'-0',source:{kind:'manual',refId:'app-slots',label:'Вручную'}}; }
  if(rec) L.splice(i<0?L.length:Math.max(Math.min(i,L.length),K.length?L.indexOf(K[K.length-1])+1:0),0,rec); C.d.bonuses=L; if(C.ui.slotWas){ delete C.ui.slotWas[k]; if(!Object.keys(C.ui.slotWas).length) delete C.ui.slotWas; } }
/* круг договора сменился — потраченные договорные переходят вместе с ним */
function pactMove(a,b){ if(a===b) return; const U=pactSplit()?C.ui.pactUsed:C.ui.slotsUsed; if(U&&+U[a]){ U[b]=(+U[b]||0)+ +U[a]; delete U[a]; } }
const slotN=v=>Math.max(0,Math.min(20,Math.round(+v)||0));
/* F56-7: число из поля — пустое не меняет ничего, лишнее урезается с пояснением; возвращает число или null */
function slotIn(v,was){ if(typeof v==='number') return v>20&&v<=was?Math.round(v):slotN(v); const x=parseFloat(String(v).replace(',','.')); if(isNaN(x)){ toast('Число не введено — осталось '+was); return null; } const n=slotN(x); if(n!==x) toast(x>20?'Не больше 20 ячеек — поставлено 20':x<0?'Меньше нуля нельзя — поставлено 0':'Только целое число — поставлено '+n); return n; }
function slotReg(k,v){ if(!C) return; const n=slotIn(v,regNow()[k]); if(n===null){ openSlots(); return; } v=n; const p=pactNow(); slotSet(k,v+(p&&p.k===k?p.n:0)); slotDone(); }
const pactT=()=>{ const t=pact1(pactTable()); if(!pactSplit()) t.n+=slotPlus(t.k); return t; }; /* у чистого колдуна надбавка на круге договора — тоже договорная */
function pactPut(k,n){ const a=pactNow(), r=regNow(), t=pactT(); if(!a) return; if(pactSplit()) pactMig(); if(k===t.k&&n===t.n) delete C.ui.pactOwn; else C.ui.pactOwn={k,n}; delete C.ui.pactWas; pactMove(a.k,k); if(a.k!==k) slotSet(a.k,r[a.k]); slotSet(k,r[k]+n); }
function slotPact(k,v){ if(!C) return; const n=slotIn(v,pactNow()?.n||0); if(n===null){ openSlots(); return; } pactPut(+k,n); slotDone(); }
function slotAll(){ if(!C) return; if(pactWl()){ const t=pactT(); pactPut(t.k,t.n); } const T=mcSlots(); for(let k=1;k<=9;k++) slotSet(k,(+T[k]||0)+slotPlus(k)); slotDone(); toast('Ячейки — по таблице'); }
function slotDone(){ save(); render(); openSlots(); }
function openSlots(){ if(!C) return; const y=$('sheet').classList.contains('show')&&/^Ячейки заклинаний/.test($('sheetBody').textContent.trim())?$('sheet').scrollTop:0; if(pactSplit()) pactMig();
  const R=regNow(), T=regTable(), p=pactNow(), t=p&&pactT(), split=pactSplit(); let any=0;
  const row=(lab,n,tb,same,set,back)=>{ if(!same) any=1; return '<div class="card slr"><div><b>'+lab+'</b><small>по таблице: '+tb+(same?'':' · <span style="color:var(--acct)">своё</span>')+'</small></div><button class="pm" aria-label="Меньше" onclick="'+set(Math.max(0,n-1))+'">−</button><input type="number" inputmode="numeric" min="0" max="20" aria-label="Число ячеек" value="'+n+'" onchange="'+set('this.value')+'"><button class="pm" aria-label="Больше" onclick="'+set(n+1)+'">+</button>'+(same?'<span></span>':'<button class="pm" title="Вернуть по таблице" aria-label="Вернуть по таблице" onclick="'+back+'">'+ic('reset','16px')+'</button>')+'</div>'; };
  let h='';
  if(p){ h+='<div class="lvl-h">Ячейки договора (колдун)</div>'+row('Число',p.n,t.n+' на '+t.k+' круге',p.n===t.n&&p.k===t.k,v=>'slotPact('+p.k+','+v+')','slotPact('+t.k+','+t.n+')')+
    '<label class="card slr" style="grid-template-columns:minmax(0,1fr) auto"><b>Круг ячеек договора</b><select style="margin:0;width:auto" onchange="slotPact(this.value,'+p.n+')">'+[1,2,3,4,5,6,7,8,9].map(k=>'<option value="'+k+'"'+(k===p.k?' selected':'')+'>'+k+' круг</option>').join('')+'</select></label><div class="note">Возвращаются после короткого отдыха.</div>'; }
  if(!p||split||Object.values(R).some(n=>n>0)) h+='<div class="lvl-h">'+(p?'Обычные ячейки':'По кругам')+'</div>'+[1,2,3,4,5,6,7,8,9].map(k=>row(k+' круг',R[k],slotPlus(k)?T[k]-slotPlus(k)+', '+sg(slotPlus(k))+' надбавка':T[k],R[k]===T[k],v=>'slotReg('+k+','+v+')','slotReg('+k+','+T[k]+')')).join('');
  openSheet('<h3>Ячейки заклинаний <button class="done" onclick="closeSheet()">Готово</button></h3><div class="note">Своё число — если ячейки дал мастер, предмет или особое правило. Потраченные ячейки остаются потраченными. При повышении уровня ячейки станут по таблице, а лист предложит вернуть ваши числа.</div>'+h+(any?'<button class="btn" style="width:100%;margin-top:8px" onclick="slotAll()">'+ic('reset','14px')+' Вернуть всё по таблице</button>':'')); $('sheet').scrollTop=y; }
/* повышение: ячейки по таблице, прежние договорные запоминаются и возвращаются вместе с числами (slotBack) */
(function(){ const _p=slotPut; slotPut=function(d,E){ const o=C.ui.pactOwn, r=_p.apply(this,arguments); if(o&&Object.values(E).some(n=>n>0)){ C.ui.pactWas=o; delete C.ui.pactOwn; const T=pactSplit()?pactTable():E; pactMove(o.k,pact1(T).k); } return r; };
  const _b=slotBack; slotBack=function(){ const w=C.ui.pactWas; if(w&&!pactSplit()&&slotLost().length){ const a=pact1(pactTab()).k; C.ui.pactOwn=w; delete C.ui.pactWas; pactMove(a,w.k); } return _b.apply(this,arguments); };
  /* потрачено больше, чем теперь ячеек: перед возвратом части ячеек лишнее не учитывается */
  const cap=f=>function(){ const s=slots(), U=C.ui.slotsUsed||{}; Object.keys(U).forEach(k=>{ if(slotOwn(k)) U[k]=Math.min(+U[k]||0,s[k]||0); }); return f.apply(this,arguments); }; arcApply=cap(arcApply); srxApply=cap(srxApply); })();

/* ===== Р26 круг 54 ===== */
/* ПГ7-4: умения, снимающие преимущество атак по вам (SRD: «Неуловимость»; PHB: «Транс упорядоченности»). «Чувство опасности» на спасбросках Ловкости считает fxRollMods */
function noAdvSrc(){ if(!C) return []; const L=[]; if(luHasFeat('Неуловимость')&&!FX_INCAP.some(fxOn)) L.push('Неуловимость'); if(fxOn('Транс упорядоченности')) L.push('Транс упорядоченности'); return L; }
(function(){ const _a=atkVsYou; atkVsYou=function(){ const r=_a.apply(this,arguments); try{ const N=r.adv.length?noAdvSrc():[]; if(N.length){ r.no='«'+N.join('», «')+'»: преимущества у атак по вам нет ('+r.adv.map(x=>x.split(' — ')[0].replace(/\s*\(.*$/,'')).join(', ')+')'; r.adv=[]; } }catch(e){ console.warn('noadv',e); } return r; };
  const _o=openAc; openAc=function(){ const r=_o.apply(this,arguments); try{ const A=atkVsYou(), h=$('sheetBody').querySelector('h3'); if(A.no&&h) h.insertAdjacentHTML('afterend','<div class="note" style="text-align:left">'+esc(A.no)+'</div>'); }catch(e){} return r; };
  /* в списке состояний — рядом с тем, что они обещают */
  const VS=['Ослеплённый','Опутанный','Ошеломлённый','Окаменевший','Парализованный','Бессознательный','Опрокинутый','Безрассудная атака'];
  const _f=fxRows; fxRows=function(){ let h=_f.apply(this,arguments); try{ const N=noAdvSrc(); [...new Set((C.ui.fx||[]).map(f=>f[0]))].forEach(n=>{ const f=C.ui.fx.find(x=>x[0]===n), L=[]; if(typeof fxImm==='function'&&fxImm(n)) return; if(N.length&&VS.includes(n)) L.push('«'+N[0]+'»: атаки по вам — без преимущества'); if(n==='Опутанный'&&lvOf('barbarian')>=2&&!FX_INCAP.some(fxOn)) L.push('«Чувство опасности»: спасброски Ловкости — обычные');
      if(L.length) h=h.split('<b>'+esc(n)+'</b><small>'+esc(f[1])).join('<b>'+esc(n)+'</b><small>'+esc(f[1])+' <span class="fxno" style="color:var(--heal)">'+esc(L.join('. '))+'</span>'); }); }catch(e){ console.warn('fxno',e); } return h; }; })();

/* «Надёжный талант» — у навыков с владением */
function relOn(k){ return !!C&&lvOf('rogue')>=7&&skillP(k)>0&&luHasFeat('Надёжный талант')&&!ovrHas('skill.'+k); }
function relTag(k){ return relOn(k)?' <small class="reltag" style="color:var(--heal);white-space:nowrap" title="Надёжный талант: выпало от 1 до 9 — считайте 10">к20 от 10</small>':''; }

/* ПГ7-1: психический клинок — настоящее оружие. Выдаётся один раз (C.ui.wGiven), удалённый игроком не возвращается */
const PSI_W=['Психический клинок','1d6','Психический','Фехтовальное, метательное (60/120 футов)','fin','simple','Отвлекающее'], PSI_ID='weapon-psiblade', PSI_RX=/^психическ(?:ий|ие) клин(?:ок|ки)/i;
const psiBlade=w=>!!w&&PSI_RX.test(String(w.name?.value||'').trim());
function psiOn(){ return !!C&&lvOf('rogue')>=3&&subOf('rogue')==='soulknife'; }
(function(){ const _c=wCat; wCat=function(w){ return psiBlade(w)?PSI_W:_c.apply(this,arguments); };
  const _h=wmHas; wmHas=function(c){ return c===PSI_W?true:_h.apply(this,arguments); };
  const _f=weaponFromCat; weaponFromCat=function(n){ if(n!==PSI_W[0]) return _f.apply(this,arguments); return {id:PSI_ID+(C&&(C.d.weaponsList||[]).some(x=>x.id===PSI_ID)?Date.now():''),name:{value:n},dmg:{value:'1d6+['+(mod('dex')>=mod('str')?'DEX':'STR')+']'},ability:mod('dex')>=mod('str')?'dex':'str',isProf:true,dmgType:{value:PSI_W[2]},notes:{value:PSI_W[3]+'. Мастерство: '+PSI_W[6]+'. После атаки исчезает'},notesVisibility:true}; }; })();
/* вторая атака — отдельной строкой, как «Удар древком» */
function psiRow(W){ const w=W.find(psiBlade); if(!w||!psiOn()) return ''; const R=wCalc(w), dm=dice(R.dmg.replace(/^\s*\d*d\d+/,'1d4'));
  return '<div class="attack" onclick="this.classList.toggle(\'open\')"><button class="name"><b>Второй клинок</b><small>Бонусное действие после атаки психическим клинком</small></button><div class="val">'+sg(R.atk)+fxAtk()+'</div><div class="val dmg">'+esc(diceRu(dm))+'<small>психический</small></div><div class="why"><b>Психические клинки</b>: в тот же ход, если другая рука свободна. Всё как у первого клинка, но кость урона 1к4.</div></div>'; }
function psiGive(){ const W=C.d.weaponsList=C.d.weaponsList||[]; if(!W.some(psiBlade)) W.push(weaponFromCat(PSI_W[0])); C.ui.wGiven=['psi']; }
const psiBlock=lu=>['traits','features'].some(z=>(C.d.text?.[z]?.value?.data?.content||[]).some(b=>b?.type==='spoiler'&&(!lu||b.attrs?.source==='levelup')&&/^Психические клинки$/i.test(luNameShow(blkTtl(b)).trim())));
/* персонажу из приложения — сам; из файла LSS — кнопкой в «Незавершённых выборах» (экспорт неизменённого не меняется) */
function psiSync(){ if(!C||!C.d||!C.ui) return 0; const got=Array.isArray(C.ui.wGiven)&&C.ui.wGiven.includes('psi'); if(psiOn()){ if(got||!psiBlock(1)) return 0; psiGive(); return 1; } if(got&&subOf('rogue')!=='soulknife'||got&&lvOf('rogue')<3){ delete C.ui.wGiven; if(Array.isArray(C.d.weaponsList)) C.d.weaponsList=C.d.weaponsList.filter(w=>w?.id!==PSI_ID); return 1; } return 0; }
TODO_DYN.push(()=>psiOn()&&!(C.ui.wGiven||[]).includes?.('psi')&&!psiBlock(1)&&!(C.d.weaponsList||[]).some(psiBlade)?[{id:'psi:blade',t:'Психического клинка нет в «Оружии»',b:'<button class="btn pri" style="margin:6px 6px 0 0" onclick="event.stopPropagation();psiGive();save();render()">Добавить</button>'}]:[]);

/* ПГ7-5: характеристика заклинаний вида (и черты) — одна на источник, C.ui.srcAb {'sp'|черта: int|wis|cha|'?'}; '?' — выбор отложен в мастере.
   У созданных раньше закрепляется действующая — в тот момент, когда рост характеристик её бы сменил (до этого в данных ничего не меняется) */
const SP_ASK=['elf','gnome','tiefling'], SRC_MEM=new WeakMap();
const srcSpec=src=>{ const l=spLss(src); return src===C.d.info?.race?.value||src==='sp'||!!l&&(l===C.d.info?.race?.id||/^(elf|gnome|tiefling|aasimar)/.test(l)); };
function srcKey(src){ return srcSpec(src)?'sp':luFeatBase(String(src||'')); }
function srcAb(g){ const k=srcKey(g.source); if(k==='sp'&&luSpecies()==='aasimar') return 'cha'; /* «Несущий свет»: всегда Харизма */ const v=C.ui.srcAb?.[k]; if(['int','wis','cha'].includes(v)) return v; const m=SRC_MEM.get(C)?.[k]; return v==='?'?'':m||''; }
const srcAbSetd=src=>{ const k=srcKey(src); return k==='sp'&&luSpecies()==='aasimar'||['int','wis','cha'].includes(C.ui.srcAb?.[k]); };
const srcAsk=g=>!!g&&!g.ab&&!!g.source&&g.source!=='manual'&&!spSrc(g.source)&&(srcSpec(g.source)||spLssFeat(g.source)||!!FEAT_SPELL[luFeatBase(g.source)]||/^Телекинетик/.test(g.source));
function srcPin(){ if(!C||!C.ui||!C.d) return; const M=SRC_MEM.get(C)||{}, b=spBest(); [...new Set((C.lss?.spells?.granted||[]).filter(srcAsk).map(g=>srcKey(g.source)))].forEach(k=>{ if(C.ui.srcAb?.[k]) return; if(!M[k]) M[k]=b; else if(M[k]!==b) (C.ui.srcAb=C.ui.srcAb||{})[k]=M[k]; }); SRC_MEM.set(C,M); }
(function(){ const _s=save; save=function(){ try{ srcPin(); }catch(e){ console.warn('srcPin',e); } return _s.apply(this,arguments); };
  const _r=render; render=function(){ try{ srcPin(); if(psiSync()) save(); }catch(e){ console.warn('r54',e); } return _r.apply(this,arguments); }; })();
/* F66-7: источник из файла LSS («srd-2024:acolyte») — словами */
const SRC_RU={acolyte:'Послушник',sage:'Мудрец',guide:'Проводник','magic-initiate-cleric':'Посвящённый в магию (Жрец)','magic-initiate-wizard':'Посвящённый в магию (Волшебник)','magic-initiate-druid':'Посвящённый в магию (Друид)'};
const srcNm=k=>{ if(k==='sp') return String(C.d.info?.race?.value||'вид'); const m=String(k).match(/^srd-2024:(.*)$/); if(!m) return k; const b=C.d.info?.background; return String(b&&b.id&&String(b.id).replace(/^srd-2024:/,'')===m[1]&&b.value||SRC_RU[m[1]]||(/^magic-initiate/.test(m[1])?'Посвящённый в магию':'черта из файла LSS')); };
function srcAbOpen(k,id){ const v=C.ui.srcAb?.[k], fix=k==='sp'&&luSpecies()==='aasimar', cur=fix?'cha':['int','wis','cha'].includes(v)?v:'';
  openSheet('<h3>Характеристика заклинаний <button class="done alt" onclick="closeSheet()">Закрыть</button></h3><div class="note" style="text-align:left">'+esc('«'+srcNm(k)+'»')+': '+(fix?'по правилам — всегда Харизма.':'выбирается один раз, действует на все заклинания отсюда и сама не меняется.')+'</div>'+(fix?'':'<div class="pick">'+['int','wis','cha'].map(a=>{ const n=spNums('-',a); return '<button class="'+(cur===a?'on':'')+'" onclick="srcAbSet(\''+jsq(k)+'\',\''+a+'\')"><b>'+(cur===a?'✔ ':'')+AB_RU[a]+' '+sg(mod(a))+'</b><small>Сл '+n.dc+' · атака '+sg(n.at)+'</small></button>'; }).join('')+'</div>')+(id&&spKs().length?'<button class="btn" style="width:100%;margin-top:8px" onclick="spAbClsOpen(\''+jsq(id)+'\')">Это заклинание — от моего класса</button>':'')); }
function srcAbSet(k,a){ if(!['int','wis','cha'].includes(a)) return; (C.ui.srcAb=C.ui.srcAb||{})[k]=a; save(); render(); closeSheet(); toast('«'+esc(srcNm(k))+'»: заклинания считаются от характеристики «'+AB_RU[a]+'»'); }
function spAbClsOpen(id){ const s=spell(id); openSheet('<h3>'+esc(s.n)+' <button class="done alt" onclick="closeSheet()">Закрыть</button></h3><div class="pick">'+spKs().map(k=>{ const a=spKAb(k), n=spNums(k,a); return '<button onclick="spAbSet(\''+jsq(id)+'\',\'cls:'+k+'\')"><b>Заклинание '+SP_GEN[k]+'</b><small>'+AB_RU[a]+' '+sg(mod(a))+' · Сл '+n.dc+' · атака '+sg(n.at)+'</small></button>'; }).join('')+'</div>'); }
TODO_DYN.push(()=>C.ui.srcAb?.sp==='?'&&SP_ASK.includes(luSpecies())?[{id:'srcab:sp',t:'Характеристика заклинаний вида («'+srcNm('sp')+'»): не выбрана',b:'<button class="btn pri" style="margin:6px 6px 0 0" onclick="event.stopPropagation();srcAbOpen(\'sp\')">Выбрать</button>'}]:[]);

/* «Ещё раз — за кость»: [счётчик, чем платить, сколько, слово]. Кнопка — когда счётчик пуст */
const REGEN=[['psychic-whispers','psi-energy',1],['psychic-veil','psi-energy',1],['rend-mind','psi-energy',3],['tk-movement','psi-energy',1],['psi-leap','psi-energy',1],['bulwark-of-force','psi-energy',1],['telekinetic-master','psi-energy',1],['know-enemy','superiority',1],['intimidating-presence','rage',1],['zealous-presence','rage',1],['dragon-wings','sorcery-points',3],['trance-of-order','sorcery-points',5],['clockwork-cavalcade','sorcery-points',7],['warping-implosion','sorcery-points',5],['beguiling-magic','bardic-inspiration',1],['innate-sorcery','sorcery-points',2,()=>lvOf('sorcerer')>=7]];
const RG_W={'bardic-inspiration':['Вдохновение','Вдохновения'],'psi-energy':['кость','кости'],superiority:['кость','кости'],rage:['Ярость','Ярости'],'sorcery-points':['очко','очка','очков']};
const RES_ALT={focus:['focus-points'],'channel-divinity':['channel-divinity-cleric','channel-divinity-paladin']}; /* F66-2: имена счётчиков в файлах LSS */
const resBy=k=>{ const L=Object.values(C?.d.resources||{}).filter(r=>r&&!r.isDeleted); for(const n of [k].concat(RES_ALT[k]||[])){ const r=L.find(r=>r.id===n||String(r.id).endsWith(':'+n)); if(r) return r; } }, resCur=r=>r.current==null||r.current===''?rmax(r):+r.current||0;
function regenOf(r){ const g=r&&REGEN.find(x=>String(r.id).endsWith(':'+x[0])&&(!x[3]||x[3]())), p=g&&resBy(g[1]); return g&&p&&rmax(r)>0&&resCur(r)<1?{r,p,n:g[2],w:g[2]+' '+(RG_W[g[1]][g[2]===1?0:g[2]<5?1:2]||RG_W[g[1]][1])}:null; }
function regenGo(id){ const g=regenOf(resOf(id)); if(!g) return; const c=resCur(g.p); if(c<g.n) return toast('Не хватает: нужно '+g.w+', осталось '+c); g.p.current=c-g.n; g.r.current=1; save(); render(); toast('<b>'+esc(resNm(g.r.name))+'</b> снова доступно · осталось '+(c-g.n)+'/'+rmax(g.p)); }
const regenBtn=(r,st)=>{ const g=regenOf(r); return g?'<button class="btn rgen" style="min-height:40px;'+(st||'')+'"'+(resCur(g.p)<g.n?' disabled':'')+' onclick="event.stopPropagation();regenGo(\''+jsq(resK(r))+'\')">Вернуть за '+g.w+'</button>':''; };
/* круг 55: «Вернуть за ячейку». [счётчик, круг от, до, условие, сколько вернётся (null — от круга не зависит, +1), только договорная, только когда пуст, подпись].
   Источники: SRD 5.2.1 (бард 5, друид 5, чародей 2, «Преданность» 20, «Исчадие» 14) и описания подклассов PHB 2024 */
const SLB=[['bardic-inspiration',1,9,()=>lvOf('bard')>=5],['wild-shape',1,9,()=>lvOf('druid')>=5,null,0,1],['mantle-of-majesty',3,9],['moonlight-step',2,9],['holy-nimbus',5,5],['living-legend',5,5],['elder-champion',5,5],['avenging-angel',5,5],['hurl-through-hell',1,9,null,null,1],['beguiling-defenses',1,9,null,null,1],['clairvoyant-combatant',1,9,null,null,1],['illusory-self',2,9],['sorcery-points',1,9,null,k=>k,0,0,'Ячейка → очки'],['arcane-ward',1,9,null,k=>2*k,0,0,'Ячейка → хиты щита (бонусное действие)']];
const slbOf=r=>{ const x=r&&!r.isDeleted&&SLB.find(x=>String(r.id).endsWith(':'+x[0])&&(!x[3]||x[3]())); return x&&rmax(r)>0&&(x[6]?resCur(r)<1:resCur(r)<rmax(r))?x:null; };
/* свободные ячейки: p — договорная */
function slbFree(x){ const sp=pactSplit(); if(sp) pactMig(); const P=pactNow(), R=regNow(), U=C.ui.slotsUsed||{}, PU=C.ui.pactUsed||{}, L=[]; for(let k=x[1];k<=x[2];k++){ if(P&&P.k===k){ const n=P.n-(+(sp?PU:U)[k]||0); if(n>0) L.push({k,p:1,n}); } if(!x[5]){ const n=R[k]-(+U[k]||0); if(n>0) L.push({k,p:0,n}); } } return L; }
const slbWhat=x=>x[7]||'Вернуть за ячейку'+(x[5]?' договора':x[2]===x[1]?' '+x[1]+' круга':x[1]>1?' '+x[1]+' круга и выше':'');
const slbBtn=(r,st)=>{ const x=slbOf(r); return x&&(Object.keys(slots()).length)?'<button class="btn slb" style="min-height:40px;'+(st||'')+'"'+(slbFree(x).length?'':' disabled')+' onclick="event.stopPropagation();slbOpen(\''+jsq(resK(r))+'\')">'+slbWhat(x)+(slbFree(x).length?'':' — нет свободной')+'</button>':''; };
function slbOpen(id){ const r=resOf(id), x=slbOf(r); if(!x) return; const L=slbFree(x); if(!L.length) return toast('Нет свободной ячейки'); if(L.length===1) return slbGo(id,L[0].k,L[0].p);
  openSheet('<h3><span>'+esc(resNm(r.name))+'</span><button class="done alt" onclick="closeSheet()">Закрыть</button></h3><div class="note">Какую ячейку потратить? Сейчас '+resCur(r)+' из '+rmax(r)+'.</div><div class="pick">'+L.map(o=>'<button onclick="slbGo(\''+jsq(id)+'\','+o.k+','+o.p+')"><b>'+o.k+' круг'+(o.p&&pactSplit()?' · договор':'')+'</b><small>свободно '+o.n+' · вернётся '+Math.min(rmax(r)-resCur(r),x[4]?x[4](o.k):1)+'</small></button>').join('')+'</div>'); }
function slbGo(id,k,p){ const r=resOf(id), x=slbOf(r), o=x&&slbFree(x).find(o=>o.k===k&&!!o.p===!!p); if(!o) return; const key=p&&pactSplit()?'pactUsed':'slotsUsed', U=C.ui[key]=C.ui[key]||{}, c=resCur(r); U[k]=(+U[k]||0)+1; r.current=Math.min(rmax(r),c+(x[4]?x[4](k):1)); save(); closeSheet(); render(); toast('<b>'+esc(resNm(r.name))+': '+r.current+'/'+rmax(r)+'</b>Потрачена ячейка '+k+' круга'+(o.n>1?', таких осталось '+(o.n-1):', таких больше нет')); }
(function(){ const _r=resRow; resRow=function(r){ return _r.apply(this,arguments)+regenBtn(r,'width:100%;margin:-2px 0 8px')+slbBtn(r,'width:100%;margin:-2px 0 8px'); }; })();
const useBtn=r=>r?regenBtn(r,'flex:0 0 auto')||(resCur(r)<1&&slbBtn(r,'flex:0 1 auto'))||'<button class="btn" style="flex:0 0 auto;min-width:44px;min-height:40px" aria-label="Потратить: '+esc(resNm(r.name))+'"'+(resCur(r)<=0?' disabled':'')+' onclick="event.stopPropagation();resStep(\''+jsq(resK(r))+'\',-1)">−1</button>':'';
(function(){ const x=BA_TAB.find(x=>x[0]==='rogue:soulknife'&&x[1]==='Клинки души'); if(x) x[5]=()=>useBtn(resBy('psi-energy')); const y=BA_TAB.find(x=>x[0]==='rogue:soulknife'&&x[1]==='Психические клинки'); if(y) y[3]=()=>{ const w=(C.d.weaponsList||[]).find(psiBlade)||weaponFromCat(PSI_W[0]), R=wCalc(w); return 'Вторая атака клинком, если другая рука свободна: '+sg(R.atk)+', урон '+diceRu(dice(R.dmg.replace(/^\s*\d*d\d+/,'1d4'))); }; })();

/* ПГ7-2, ПГ7-3: «При попадании» — что добавляют к атаке умения, черты, вид, воззвания и заклинания.
   [чьё, названия через | (как в BA_TAB), ()=>({v: кость или число, d: условие и эффект, r: ресурс, o: [[вариант, цена, спасбросок, эффект]…]}) | null]. Новое умение с эффектом при попадании — добавить сюда; IT54 сверяет таблицу с текстами CLS, черт и воззваний */
const hDc=a=>8+mod(a)+prof(), hRu=x=>String(x).replace(/^1d/,'к').replace('d','к'), hMa=()=>maDie().replace('d','к'), hSn=()=>Math.ceil(lvOf('rogue')/2), hSm=(n,a)=>n+(mod(a)?sg(mod(a)):''), hPsi=()=>'1к'+psiDie(Math.max(subOf('rogue')==='soulknife'?lvOf('rogue'):0,subOf('fighter')==='psiwarrior'?lvOf('fighter'):0));
const HIT_TAB=[
 ['rogue','Скрытая атака',()=>({v:hSn()+'к6',d:'Раз в ход, фехтовальным или дальнобойным: есть преимущество либо союзник в 5 футах от цели и у вас нет помехи'})],
 ['rogue','Хитрый удар',()=>{ const L=lvOf('rogue'), th=subOf('rogue'), O=[['Яд',1,'con','Отравлен на 1 минуту, спасбросок в конце своих ходов; нужны инструменты отравителя'+(th==='assassin'&&L>=13?'. Провал — ещё 2к6 ядом, сопротивление не действует':'')],['Подсечка',1,'dex','Опрокинут; цель не больше Большой'+(th==='arcanetrickster'&&L>=13?'; можно и второму существу в 5 футах от «Магической руки»':'')],['Отступление',1,'','пройти до половины скорости без атак по возможности']]; if(th==='thief'&&L>=9) O.push(['Скрытность',1,'','остаётесь Невидимым от Затаивания, если закончите ход за укрытием на три четверти или полным']);
   if(L>=14) O.push(['Шок',2,'con','в свой следующий ход — только перемещение, действие или бонусное действие'],['Ослепление',3,'dex','Ослеплён до конца своего следующего хода'],['Нокаут',6,'con','без сознания 1 минуту или до урона, спасбросок в конце своих ходов']); return {v:'Сл '+hDc('dex'),d:(L>=11?'До двух эффектов':'Один эффект')+', цена — кости Скрытой атаки',o:O.map(x=>[x[0],'−'+x[1]+'к6',x[2],x[3]])}; }],
 ['rogue:assassin','Ликвидация',()=>({v:'+'+lvOf('rogue'),d:'Первый раунд: к урону Скрытой атаки; преимущество против тех, кто ещё не ходил'})],
 ['rogue:assassin','Смертельный удар',()=>({v:'Сл '+hDc('dex'),d:'Первый раунд, попали Скрытой атакой: спасбросок Телосложения, провал — урон атаки вдвое'})],
 ['rogue:soulknife','Клинки души',()=>({v:'+'+hPsi(),d:'Промах психическим клинком: добавьте кость к броску. Тратится, только если попали',r:resBy('psi-energy')})],
 ['rogue:soulknife','Раздирание разума',()=>({v:'Сл '+hDc('dex'),d:'Скрытая атака клинком: спасбросок Мудрости, провал — Ошеломлён на 1 минуту, спасбросок в конце своих ходов',r:resBy('rend-mind')})],
 ['rogue','Удар удачи',()=>({v:'20',d:'Промах (или другой проваленный к20) — считайте, что выпало 20',r:resBy('stroke-of-luck')})],
 ['barbarian','Безрассудная атака',()=>({v:'преим.',d:'Решаете при первой атаке хода: атаки Силой — с преимуществом до начала вашего следующего хода, атаки по вам — тоже'})],
 ['barbarian','Жестокий удар',()=>{ const L=lvOf('barbarian'), O=[['Сильный удар','','','оттолкнуть на 15 футов и подойти к цели до половины скорости без атак по возможности'],['Подрезка сухожилий','','','скорость −15 футов до начала вашего следующего хода']]; if(L>=13) O.push(['Ошеломляющий удар','','','помеха следующему спасброску, нет атак по возможности до начала вашего следующего хода'],['Разрывающий удар','','','следующая атака другого существа по цели до начала вашего следующего хода — +5']); return {v:(L>=17?'+2':'+1')+'к10',d:'Безрассудная атака: откажитесь от преимущества в одной атаке Силой (без помехи). Попали — урон и '+(L>=17?'два разных эффекта':'эффект'),o:O}; }],
 ['barbarian:berserker','Бешенство|Исступление',()=>({v:'+'+(lvOf('barbarian')>=16?4:lvOf('barbarian')>=9?3:2)+'к6',d:'В Ярости после Безрассудной атаки: первое попадание атакой Силой в ваш ход'})],
 ['barbarian:zealot','Божественная ярость',()=>({v:'+1к6+'+Math.floor(lvOf('barbarian')/2),d:'В Ярости: первое попадание в ваш ход, некротический или излучение'})],
 ['barbarian:worldtree','Колотящее дубьё',()=>({v:'',d:'В ваш ход, тяжёлым или универсальным: ещё и «Отталкивающее» или «Опрокидывающее» сверх мастерства оружия. Досягаемость +10 футов'})],
 ['barbarian:wildheart','Сила дикой природы',()=>({v:'',d:'В Ярости с «Бараном»: рукопашное попадание — цель не больше Большой Опрокинута'})],
 ['cleric','Божественный удар',()=>lvOf('cleric')<7?null:({v:lvOf('cleric')>=14?'+2к8':'+1к8',d:'Раз в каждый ваш ход, оружием: некротический или излучение'})],
 ['cleric:war','Направленный удар',()=>({v:'+10',d:'Промахнулись — к своему броску (Проведение божественности)',r:resBy('channel-divinity')})],
 ['druid','Природный удар|Первобытный удар',()=>lvOf('druid')<7?null:({v:lvOf('druid')>=15?'+2к8':'+1к8',d:'Раз в каждый ваш ход, оружием или атакой зверя: холод, огонь, электричество или звук'})],
 ['druid:moon','Улучшенные облики Круга',()=>({v:'',d:'Атаки в Диком облике: урон на выбор — обычный или излучение'})],
 ['druid:moon','Лунный облик',()=>({v:'+2к10',d:'Раз в ход, атакой в Диком облике: излучение'})],
 ['fighter','Мастер тактики|Тактический мастер',()=>({v:'',d:'Вместо мастерства своего оружия — «Отталкивающее», «Ослабляющее» или «Замедляющее»'})],
 ['fighter','Изучающие выпады',()=>({v:'преим.',d:'Промах: следующая атака по этой цели до конца вашего следующего хода'})],
 ['fighter:champion','Улучшенные критические попадания|Улучшенный критический|Превосходные критические попадания|Улучшенный крит|Превосходный крит',()=>({v:(lvOf('fighter')>=15?'18':'19')+'–20',d:'Критическое попадание оружием и безоружным ударом'})],
 ['fighter:champion','Выдающийся атлет',()=>({v:'',d:'Сразу после критического попадания: пройти до половины скорости без атак по возможности'})],
 ['bard:lore','Непревзойдённый навык|Непревзойдённое мастерство',()=>lvOf('bard')<14?null:({v:'+1к'+(lvOf('bard')>=15?12:10),d:'Промах атакой: добавьте кость вдохновения к броску. Всё равно промах — вдохновение не тратится',r:resBy('bardic-inspiration')})],
 ['fighter:eldritchknight','Мистический удар',()=>({v:'помеха',d:'Попали оружием: следующему спасброску цели от вашего заклинания, до конца вашего следующего хода'})],
 ['fighter:psiwarrior','Псионическая сила',()=>({v:'+'+hSm(hPsi(),'int'),d:'Псионический удар: раз в ваш ход, оружием, цель в 30 футах — силовое поле, за кость'+(lvOf('fighter')>=7?'. Толчок: спасбросок Силы (Сл '+hDc('int')+'), провал — Опрокинут или сдвинут до 10 футов':''),r:resBy('psi-energy')})],
 ['monk','Ошеломляющий удар|Оглушающий удар',()=>({v:'Сл '+hDc('wis'),d:'Раз в ход, оружием монаха или безоружным ударом, 1 очко: спасбросок Телосложения. Провал — Ошеломлён до начала вашего следующего хода; успех — скорость вдвое меньше и следующая атака по цели с преимуществом',r:resBy('focus')})],
 ['monk','Усиленные удары',()=>({v:'',d:'Безоружные удары: урон на выбор — обычный или силовым полем'})],
 ['monk:openhand','Техники открытой ладони|Техника открытой ладони',()=>({v:'Сл '+hDc('wis'),d:'Попали ударом из Шквала — один эффект',o:[['Замешательство','','','нет атак по возможности до начала своего следующего хода'],['Толчок','','str','оттолкнуть до 15 футов'],['Сбить с ног','','dex','Опрокинут']]})],
 ['monk:openhand','Дрожащая ладонь',()=>({v:'10к12',d:'Безоружный удар, 4 очка: вибрации. Позже действием — спасбросок Телосложения (Сл '+hDc('wis')+'), успех — половина',r:resBy('focus')})],
 ['monk:mercy','Повреждающая рука',()=>({v:'+'+hSm(hMa(),'wis'),d:'Раз в ход, безоружный удар, 1 очко'+(lvOf('monk')>=11?' (в «Шквале ударов» — без очка, пока есть применения «Шквала исцеления и повреждения»)':'')+': некротический'+(lvOf('monk')>=6?', цель Отравлена до конца вашего следующего хода':''),r:resBy('focus')})],
 ['monk:elements','Сродство со стихиями',()=>({v:'Сл '+hDc('wis'),d:'Пока действует: урон безоружного удара стихией — спасбросок Силы, провал — сдвинуть до 10 футов'})],
 ['monk:elements','Воплощение стихий',()=>({v:'+'+hMa(),d:'Пока действует «Сродство со стихиями»: раз в ваш ход, безоружный удар — ещё урон того же вида, что у самого удара'})],
 ['paladin','Сияющие удары',()=>({v:'+1к8',d:'Каждое попадание рукопашным оружием или безоружным ударом: излучение'})],
 ['paladin:devotion','Священное оружие',()=>({v:'+'+Math.max(1,mod('cha')),d:'К броскам атаки одним рукопашным оружием на 10 минут, урон на выбор излучением; включается при действии Атака',r:resBy('channel-divinity')})],
 ['paladin:vengeance','Обет вражды',()=>({v:'преим.',d:'При действии Атака: против существа в 30 футах на 1 минуту',r:resBy('channel-divinity')})],
 ['paladin:glory','Воодушевляющий удар',()=>({v:'2к8+'+lvOf('paladin'),d:'Сразу после «Божественной кары»: временные хиты разделить между существами в 30 футах',r:resBy('channel-divinity')})],
 ['paladin:glory','Живая легенда',()=>({v:'',d:'Пока действует: раз в каждый ваш ход промах оружием — попадание'})],
 ['ranger:hunter','Добыча охотника',q=>{ const t=String(q?.t||''), a=/колосс/i.test(t), b=/орд/i.test(t); return {v:b&&!a?'':'+1к8',d:[!b||a?'Убийца колоссов: раз в ход, оружием, если у цели не все хиты':'',!a||b?'Разрушитель орды: раз в ваш ход ещё атака тем же оружием по другому существу в 5 футах от цели':''].filter(Boolean).join('. ')}; }],
 ['ranger:hunter','Добыча превосходного охотника',()=>({v:lvOf('ranger')>=20?'+1к10':'+1к6',d:'Раз в ход, ранив помеченную цель: урон «Метки охотника» ещё одному существу в 30 футах от неё'})],
 ['ranger:feywanderer','Ужасающие удары',()=>({v:lvOf('ranger')>=11?'+1к6':'+1к4',d:'Оружием, раз в ход по каждому существу: психический'})],
 ['ranger:gloomstalker','Угроза из засады|Ужасающий удар',()=>({v:lvOf('ranger')>=11?'+2к8':'+2к6',d:'Ужасающий удар: раз в ход, оружием, психический',r:resBy('dreadful-strike')})],
 ['ranger:gloomstalker','Охотничья ярость',()=>({v:'Сл '+spNums('ranger',spKAb('ranger')).dc,d:'Нанося «Ужасающий удар» — один эффект',o:[['Ещё атака','','','тем же оружием по другому существу в 5 футах от цели'],['Страх','','wis','цель и все в 10 футах от неё: Испуганы до начала вашего следующего хода']]})],
 ['warlock:fiend','Бросок через преисподнюю',()=>({v:'Сл '+spNums('warlock',spKAb('warlock')).dc,d:'Раз в ход, атакой: спасбросок Харизмы. Провал — исчезает до конца вашего следующего хода, Недееспособен, 8к10 психического (кроме исчадий)',r:resBy('hurl-through-hell')})],
 ['pick','Мистическая кара',()=>{ const l=Math.min(5,Math.ceil(lvOf('warlock')/2))||1; return {v:'+'+(l+1)+'к8',d:'Раз в ход, пактовым оружием, за ячейку договора: силовое поле, цель не больше Огромной можно Опрокинуть'}; }],
 ['pick','Пьющий жизни|Пьющий жизнь',()=>({v:'+1к6',d:'Раз в ход, пактовым оружием: некротический, психический или излучение. Можно потратить кость хитов и вылечиться'})],
 ['pick','Отталкивающий заряд|Отталкивающий взрыв',()=>({v:'',d:'Выбранный заговор попал по цели не больше Большой: оттолкнуть до 10 футов'})],
 ['feat','Мастер тяжёлого оружия|Мастер двуручного оружия|Мастер большого оружия',()=>({v:'+'+prof(),d:'Тяжёлое оружие, действие Атака в ваш ход: к урону'})],
 ['feat','Налётчик',()=>({v:'+1к8',d:'Раз в ваш ход, при действии Атака, рукопашная атака после 10 футов по прямой: урон или оттолкнуть на 10 футов (не больше чем на размер крупнее вас)'})],
 ['feat','Крушитель',()=>({v:'',d:'Дробящий урон, раз в ход: сдвинуть на 5 футов (цель не больше чем на размер крупнее вас). Критическое — атаки по цели с преимуществом до начала вашего следующего хода'})],
 ['feat','Пронзатель',()=>({v:'',d:'Колющий урон, раз в ход: перебросить одну кость. Критическое — ещё одна кость урона'})],
 ['feat','Рубака',()=>({v:'',d:'Рубящий урон, раз в ход: скорость цели −10 футов до начала вашего следующего хода. Критическое — её атаки с помехой до начала вашего следующего хода'})],
 ['feat','Мастер щита',()=>({v:'Сл '+hDc('str'),d:'Раз в каждый ваш ход, рукопашным оружием при действии Атака, щит в руке: спасбросок Силы, провал — оттолкнуть на 5 футов или Опрокинуть'})],
 ['feat','Страж|Часовой',()=>({v:'',d:'Попали атакой по возможности: скорость цели 0 до конца этого хода'})],
 ['feat','Убийца магов',()=>({v:'помеха',d:'Ранили того, кто держит концентрацию: помеха его спасброску на неё'})],
 ['feat','Отравитель',()=>({v:'2к8',d:'Оружие смазано дозой (бонусным действием): спасбросок Телосложения (Сл '+Math.max(hDc('dex'),hDc('int'))+'), провал — урон ядом и Отравлен до конца вашего следующего хода. Сл — от характеристики, повышенной чертой',r:Object.values(C?.d.resources||{}).find(r=>r&&!r.isDeleted&&/^Доз[аы] яда|^Яд отравителя/i.test(String(r.name||'')))})],
 ['feat','Борец',()=>({v:'',d:'Раз в ход, безоружный удар при действии Атака: и урон, и захват. Атаки по схваченному вами — с преимуществом'})],
 ['feat','Дебошир',()=>({v:'',d:'Раз в ход, безоружный удар при действии Атака: ещё и оттолкнуть на 5 футов'})],
 ['feat','Неистово атакующий|Неистовая атака|Дикий атакующий',()=>({v:'',d:'Раз в ход, попав оружием: бросьте кости урона дважды и возьмите любой из двух результатов'})],
 ['feat','Дар неотразимого нападения|Дар непреодолимой атаки',()=>({v:'20',d:'Выпало 20: доп. урон, равный повышенной этим даром характеристике. Дробящий, колющий и рубящий урон не замечает сопротивления'})],
 ['feat','Дар боевой удали|Дар боевого мастерства',()=>({v:'',d:'Промах — попадание. Снова — с начала вашего следующего хода'})],
 ['sp','Огненный|Огненный великан|Огненный ожог',()=>({v:'+1к10',d:'Попали и нанесли урон: огонь (Голиаф)',r:hGift()})],
 ['sp','Ледяной|Ледяной великан|Ледяной холод|Морозный иней',()=>({v:'+1к6',d:'Попали и нанесли урон: холод, скорость цели −10 футов до начала вашего следующего хода (Голиаф)',r:hGift()})],
 ['sp','Холмовой|Холмовой великан|Холмовой удар|Обрушение холма',()=>({v:'',d:'Попали и нанесли урон: цель не больше Большой Опрокинута (Голиаф)',r:hGift()})],
 ['sp','Небесное откровение',()=>lvl()<3?null:({v:'+'+prof(),d:'Во время превращения, раз в ваш ход, к урону атаки или заклинания: излучение (Крылья, Сияние) или некротический (Саван) (Аасимар)'})]
];
const hGift=()=>Object.values(C?.d.resources||{}).find(r=>r&&!r.isDeleted&&/Дар великанов|Наследие великанов|Огненный ожог|Ледяной холод|Холмовой удар|Морозный иней|Обрушение холма/.test(String(r.name||'')))||null;
/* заклинания, которые творят сразу после попадания или которые добавляют урон каждому попаданию: [чем, спасбросок и эффект]; кости и рост — из каталога */
const HIT_SP={'Divine Smite':['рукопашная','по исчадию или нежити ещё 1к8'],'Searing Smite':['рукопашная','в начале каждого хода цели — ещё столько же, затем её спасбросок Телосложения ({Сл}), успех прекращает',1],'Thunderous Smite':['рукопашная','провал — оттолкнуть на 10 футов и Опрокинуть'],'Wrathful Smite':['рукопашная','провал — Испуган'],'Shining Smite':['рукопашная','цель светится, атаки по ней с преимуществом; концентрация'],'Blinding Smite':['рукопашная','цель Ослеплена на 1 минуту; в конце каждого своего хода — спасбросок Телосложения ({Сл}), успех прекращает',1],'Staggering Smite':['рукопашная','провал — Ошеломлён до конца вашего следующего хода'],'Banishing Smite':['рукопашная','осталось 50 хитов или меньше — спасбросок Харизмы ({Сл}), провал — изгнан; концентрация'],'Ensnaring Strike':['оружие','провал — Опутан, урон в начале его ходов; концентрация'],'Hail of Thorns':['дальнобойная','цель и все в 5 футах, успех — половина'],'Lightning Arrow':['дальнобойная','вместо урона атаки (промах — половина), всем в 10 футах — ещё 2к8, спасбросок Ловкости ({Сл}), успех — половина'],"Hunter's Mark":['','каждое попадание по помеченной цели; концентрация'],'Hex':['','каждое попадание по проклятой цели; концентрация']};
const HIT_IX=(()=>{ const M=new Map(); HIT_TAB.forEach((x,i)=>x[1].split('|').forEach(n=>{ const k=baLow(n); M.set(k,(M.get(k)||[]).concat(i)); })); return M; })();
function hitOf(q){ const R=new Set(); baNames(q.t).forEach(([n,w])=>(HIT_IX.get(n)||[]).forEach(i=>{ const o=HIT_TAB[i][0], k=baKind(o); if(q.f&&k!=='feat') return; if(w==='head'?k==='feat'&&q.k!=='feats'&&!/^дар /.test(n):w&&w!==k) return; if(k==='feat'&&ftSpec(q.k,q.x)) return; if(k==='sp'&&(!w||w==='head')&&/^(?:огненный|ледяной|холмовой)$/.test(n)&&luSpecies()!=='goliath') return; if(baMine(o,q)) R.add(i); })); return [...R]; }
function hitList(){ const H=new Map(), L=[]; baTitles().filter(q=>{ const m=q.t.match(/\((\d+)\s*ур\.\)\s*$/); return !m||lvl()>=+m[1]; }).forEach(q=>hitOf(q).forEach(i=>{ if(!H.has(i)) H.set(i,q); }));
  /* выбор «Благословенных ударов» и «Ярости стихий» пишется одной строкой с названием умения */ [['cleric','Божественный удар',['Благословенные удары: Божественный удар']],['druid','Природный удар',['Ярость стихий: Природный удар','Ярость стихий: Первобытный удар']]].forEach(([k,n,A])=>{ const i=HIT_TAB.findIndex(x=>x[0]===k&&x[1].split('|')[0]===n); if(lvOf(k)>=7&&!H.has(i)&&A.some(a=>luHasFeat(a))) H.set(i,{t:n}); });
  [...H].sort((a,b)=>a[0]-b[0]).forEach(([i,q])=>{ let x=null; try{ x=HIT_TAB[i][2](q); }catch(e){ console.warn('hit',HIT_TAB[i][1],e); } if(x) L.push({n:HIT_TAB[i][1].split('|').find(n=>baLow(n)===baLow(q.t))||luNameShow(HIT_TAB[i][1].split('|')[0]),...x}); });
  try{ const st=spellState(); [...new Set([...(st.leveled||[])].map(s=>s.id||s))].map(id=>spell(id)).forEach(s=>{ const h=s&&HIT_SP[s.en]; if(!h) return; const W=spWho(s), N=spNums(W.k,W.ab), rr=lvOf('ranger'), mk=s.en==="Hunter's Mark"; L.push({n:s.n,v:'+'+diceRu(mk&&rr>=20?'1d10':s.dmg||''),d:[h[0]?({рукопашная:'Рукопашная атака',любая:'Любая атака оружием',оружие:'Атака оружием',дальнобойная:'Дальнобойная атака'})[h[0]]+', бонусным действием':'Бонусным действием',s.l+' круг'+(s.up&&!/^0/.test(s.up)?' (+'+diceRu(s.up)+' за круг выше)':''),(s.save&&!h[2]?'спасбросок '+AB_GN[s.save]+' Сл '+N.dc+': ':'')+h[1].replace('{Сл}','Сл '+N.dc)+(mk&&rr>=17?'; ваши атаки по ней с преимуществом':'')].join(' · ')}); }); }catch(e){ console.warn('hitsp',e); }
  return L; }
const AB_GN={str:'Силы',dex:'Ловкости',con:'Телосложения',int:'Интеллекта',wis:'Мудрости',cha:'Харизмы'};
function hitRow(x){ const o=x.o||[], rg=x.r?regenBtn(x.r,'margin:6px 0 2px'):''; return '<div class="row hitr" style="gap:6px;align-items:flex-start;margin:5px 0;flex-wrap:nowrap"><span style="flex:1;min-width:0"><b>'+esc(x.n)+'</b>'+(x.v?' <b class="hv" style="color:var(--link);white-space:nowrap">'+esc(x.v)+'</b>':'')+baTag(x.r)+'<br><small class="muted">'+esc(x.d)+'</small>'+
  (o.length?'<details class="hito"'+(window.HITO?.[x.n]?' open':'')+' ontoggle="(window.HITO=window.HITO||{})[\''+jsq(x.n)+'\']=this.open"><summary style="min-height:40px;display:flex;align-items:center;font-size:.76471rem">'+esc(o.map(y=>y[0]+(y[1]?' '+y[1]:'')).join(' · '))+'</summary>'+o.map(y=>'<div style="margin:4px 0"><small><b>'+esc(y[0])+(y[1]?' '+esc(y[1]):'')+'</b>'+(y[2]?' · спасбросок '+AB_GN[y[2]]:'')+' — '+(y[2]?'провал: ':'')+esc(y[3])+'</small></div>').join('')+'</details>':'')+(rg?'<br>'+rg:'')+'</span>'+(x.r&&!rg?useBtn(x.r):'')+'</div>'; }
function hitHtml(){ if(!C) return ''; const L=hitList(); return L.length?'<div class="hitbox"><div class="lvl-h">При попадании</div>'+baFold(L,'h',hitRow)+'</div>':''; }
(function(){ const _rf=renderFight; renderFight=function(){ const r=_rf.apply(this,arguments); try{ const t=$('tab-fight'); if(t&&!t.querySelector('.hitbox')){ const s=[...t.querySelectorAll('h2[data-k]')].find(x=>x.dataset.k==='Оружие')?.nextElementSibling; if(s) s.insertAdjacentHTML('beforeend',hitHtml()); } }catch(e){ console.warn('hit',e); } return r; }; })();
/* F65-8: окно закрыто, но ещё уезжает — второе нажатие двойного не срабатывает (урон, лечение, отдых, ячейки, счётчики, вопросы) */
(function(){ const s=$('sheet'); if(s) s.addEventListener('click',e=>{ if(!s.classList.contains('show')){ e.stopImmediatePropagation(); e.preventDefault(); } },true); })();

/* ---------- круг 55: ПГ8-1, ПГ8-3, ПГ8-6 ---------- */
/* сколько атак в действии «Атака». «Дополнительная атака» разных классов не складывается — берётся наибольшая; «Жаждущий клинок» — только пактовым оружием */
function atkN(){ const F=lvOf('fighter'), n=Math.max(1,F>=20?4:F>=11?3:F>=5?2:1,['barbarian','monk','paladin','ranger'].some(k=>lvOf(k)>=5)?2:1,lvOf('bard')>=6&&subOf('bard')==='valor'?2:1), W=lvOf('warlock'), h=x=>typeof luHasFeat==='function'&&luHasFeat(x);
  const p=W>=5&&h('Жаждущий клинок')?(W>=12&&h('Пожирающий клинок')?3:2):0, z=[]; if(lvOf('bard')>=6&&subOf('bard')==='valor') z.push('одну атаку можно заменить своим заговором, который творят действием'); if(F>=7&&subOf('fighter')==='eldritchknight') z.push('одну атаку можно заменить заговором волшебника'+(F>=18?', две — его заклинанием 1–2 круга':'')); return {n,p:p>n?p:0,z}; }
const atkW=n=>n+(n===1?' атака':' атаки');
function atkHtml(){ if(!C) return ''; const a=atkN(); return a.n<2&&!a.p?'':'<div class="note atkn" style="margin:0 0 8px;text-align:left"><b>Действие «Атака»: '+(a.n>1?atkW(a.n):'')+(a.p?(a.n>1?', пактовым оружием — ':'пактовым оружием — ')+atkW(a.p):'')+'</b>'+(a.z.length?'<br>'+esc(a.z.join('; ')):'')+'</div>'; }
(function(){ const _w=weaponRows; weaponRows=function(){ return atkHtml()+_w.apply(this,arguments); }; })();
/* «Верный удар»: атака и урон каждым своим оружием от заклинательной характеристики; с 5, 11 и 17 уровня — ещё 1к6, 2к6, 3к6 излучением */
function trueStrike(ab){ if(!ab||!C) return null; const L=lvl(), x=L>=17?3:L>=11?2:L>=5?1:0, O=(C.d.weaponsList||[]).filter(w=>{ const c=wCat(w), n=String(w.name?.value||''); return !/^(?:Безоружный удар|Оружие дыхания)/i.test(n)&&!(c&&c[0]==='Безоружный удар')&&!(typeof psiBlade==='function'&&psiBlade(w)); }).map(w=>{ const R=wCalc(w); return R.p&&/d\d/.test(String(R.dmg))?{n:String(w.name?.value||'Оружие'),at:R.atk-mod(R.a)+mod(ab),dm:diceRu(dice(String(R.dmg).split('['+R.a.toUpperCase()+']').join('['+ab.toUpperCase()+']')))+(x?' + '+x+'к6':'')}:null; }).filter(Boolean); return O.length?O:null; }
const handsBusy=w=>{ if(!shieldOn()) return false; const c=wCat(w); return /двуручн/i.test(c?c[3]:String(w.notes?.value||'')); };

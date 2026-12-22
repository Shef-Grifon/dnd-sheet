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
function resFor(title){ const t=resNorm(title); if(t.length<3) return null; return Object.values(C.d.resources||{}).find(r=>{ if(r.isDeleted) return false; const n=resNorm(r.name); return n===t||(n.length>5&&t.length>5&&(t.startsWith(n)||n.startsWith(t))); })||null; }
function resInline(r){ const one=r.srOne||+r.shortRestRegain; return '<span class="rinl" onclick="event.stopPropagation()" title="'+(one?'+1 за короткий, все за долгий':(r.isShortRest?'короткий':'долгий')+' отдых')+'"><span class="rest">'+(one?'☀1':r.isShortRest?'☀':'☾')+'</span><span class="pm s" onclick="resStep(\''+r.id+'\',-1)">−</span><b>'+(r.current??rmax(r))+'/'+rmax(r)+'</b><span class="pm s" onclick="resStep(\''+r.id+'\',1)">+</span></span>'; }
/* короткие «что нужно» из описания: кубики, спасбросок, дистанция, действие */
function abilChips(txt){ const t=String(txt||''); const out=[]; const ab={Силы:'Сил',Ловкости:'Лов',Телосложения:'Тел',Интеллекта:'Инт',Мудрости:'Мдр',Харизмы:'Хар'};
  (t.match(/\b\d*[кd]\d+(\s*[+\-]\s*\d+)?/g)||[]).slice(0,2).forEach(x=>out.push(x.replace(/\s/g,'').replace('d','к')));
  const sv=t.match(/спасбросок?\w*\s+(Силы|Ловкости|Телосложения|Интеллекта|Мудрости|Харизмы)/i); if(sv) out.push('спас '+ab[sv[1][0].toUpperCase()+sv[1].slice(1).toLowerCase()]);
  const dc=t.match(/Сл\s*(\d+)/); if(dc) out.push('Сл '+dc[1]);
  const rg=t.match(/(\d+)\s*фт/); if(rg) out.push(rg[1]+' фт');
  const ac=t.match(/(бонусным действием|реакцией|действием)/i); if(ac) out.push(ac[1].toLowerCase()==='действием'?'действие':ac[1].toLowerCase()==='реакцией'?'реакция':'бонусное');
  return [...new Set(out)].slice(0,4); }
/* F1-7: кубики, растущие с уровнем класса, — метка по текущему уровню, а не из текста умения */
function abilScale(ttl,chips){ const L=clsLvl(), k=cls(); let die=null;
  if(k==='rogue'&&/^(Коварная|Скрытая) атака|Sneak Attack/i.test(ttl)) die=Math.ceil(L/2)+'к6';
  else if(k==='monk'&&/^Боевые искусства|Martial Arts/i.test(ttl)) die='1к'+(L>=17?12:L>=11?10:L>=5?8:6);
  else if(k==='bard'&&/^Бардовское вдохновение|Вдохновение барда|Bardic Inspiration/i.test(ttl)) die='1к'+(L>=15?12:L>=10?10:L>=5?8:6);
  if(!die) return chips; const i=chips.findIndex(c=>/^\d*к\d+/.test(c)); const out=chips.slice(); if(i>=0) out[i]=die; else out.unshift(die); return out.slice(0,4); }
/* блок-спойлер: со встроенным счётчиком ресурса и подсказками */
blk=function(n,key,i){ const sum=n.content?.find(c=>c.type==='spoilerSummary'), con=n.content?.find(c=>c.type==='spoilerContent'); const body=(con?.content||[]).map(node).join(''); const lab=n.attrs?.sourceLabel; const ttl=plainInl(sum||{});
  const r=resFor(ttl), chips=abilScale(ttl,abilChips(plain(con||{})));
  return '<div class="card blk"><button class="head" onclick="this.parentElement.classList.toggle(\'open\')"><span class="arrow">›</span><span class="ttl"><b>'+esc(ttl)+'</b>'+(chips.length?'<small class="achips">'+chips.map(c=>'<i>'+esc(c)+'</i>').join('')+'</small>':'')+'</span>'+(r?resInline(r):'')+(typeof infoHas==='function'&&infoHas(ttl,true)?'<span class="ib" role="button" title="В справочнике" data-q="'+esc(ttl)+'" onclick="event.stopPropagation();refGo(this.dataset.q)">📖</span>':'')+(lab&&!r?'<span class="tag '+tagOf(n.attrs)+'">'+esc(lab)+'</span>':'')+'</button><div class="body">'+(body||'<p class="muted">Описания нет</p>')+blkExtra(ttl)+(key?'<button class="pen" onclick="blkEdit(\''+key+'\','+i+')">✎ Изменить</button>':'')+'</div></div>'; };
/* документ: ресурс, совпавший по названию со спойлером этого же раздела, показывается внутри спойлера (в экспорте LSS оба узла остаются) */
const _docA0=doc; doc=function(t,key){ const d=t?.value?.data; if(!key||!d?.content?.length) return _docA0(t,key);
  const merged=new Set(); d.content.forEach(n=>{ if(n.type==='spoiler'){ const r=resFor(plainInl(n.content?.find(c=>c.type==='spoilerSummary')||{})); if(r) merged.add(r.id); } });
  if(!merged.size) return _docA0(t,key);
  const vis={type:'doc',content:[]}, idx=[]; d.content.forEach((n,i)=>{ if(n.type==='resource'&&merged.has(n.attrs?.id)) return; vis.content.push(n); idx.push(i); });
  const html=_docA0({value:{data:vis}},key); // индексы блоков сдвинуты — восстанавливаем для «Изменить»
  return html.replace(/blkEdit\('([a-z]+)',(\d+)\)/g,(m,k,j)=>"blkEdit('"+k+"',"+(idx[+j]??j)+")"); };
/* редактор блока: подсказки + «Это ресурс» */
const _blkEditA0=blkEdit; blkEdit=function(key,i){ _blkEditA0(key,i); const d=docData(key), n=i>=0?d.content[i]:null, r=n?resFor(plainInl(n.content?.find(c=>c.type==='spoilerSummary')||{})):null;
  const bt=$('bt'); if(bt){ bt.setAttribute('list','abilList'); bt.setAttribute('oninput','abilPick(this.value)'); bt.insertAdjacentHTML('afterend','<datalist id="abilList">'+abilSug().map(e=>'<option value="'+esc(e.n)+'">'+esc(e.s)+'</option>').join('')+'</datalist><div class="muted" id="bsrc" style="font-size:12px;margin-top:4px">Начните вводить — подскажу умения, черты, воззвания из справочника.</div>'); }
  const rest=r?(r.srOne||+r.shortRestRegain?'one':r.isShortRest?'short':'long'):'long';
  $('bd')?.insertAdjacentHTML('afterend','<label class="chk" style="display:block;margin-top:10px"><input type="checkbox" id="bres" '+(r?'checked':'')+' onchange="$(\'bresw\').style.display=this.checked?\'\':\'none\'"> Это ресурс (счётчик − / +)</label><div id="bresw" style="'+(r?'':'display:none')+'"><div class="grid2" style="margin-top:6px"><input id="bmax" value="'+esc(r?(r.maxExpr||r.max||''):'1')+'" placeholder="макс.: 3 или [PROF] или max(1,[WIS])"><select id="brest"><option value="long"'+(rest==='long'?' selected':'')+'>☾ долгий отдых</option><option value="short"'+(rest==='short'?' selected':'')+'>☀ короткий отдых</option><option value="one"'+(rest==='one'?' selected':'')+'>☀1 +1 за короткий</option></select></div><div class="note">Максимум — число или формула: [PROF] бонус владения, [LVL] уровень, [WIS] и т. п. модификаторы.</div></div>'); };
const _blkSaveA0=blkSave; blkSave=function(key,i){ const t=$('bt').value.trim(), wantR=$('bres')?.checked, mx=($('bmax')?.value||'').trim(), rs=$('brest')?.value||'long';
  const d=docData(key), old=i>=0?d.content[i]:null, r0=old?resFor(plainInl(old.content?.find(c=>c.type==='spoilerSummary')||{})):null;
  _blkSaveA0(key,i); if(!t) return;
  C.d.resources=C.d.resources||{};
  if(wantR){ const fl=rs==='one'?{isShortRest:true,srOne:true,shortRestRegain:'1',icon:'short-rest'}:{isShortRest:rs==='short',srOne:false,shortRestRegain:undefined,icon:rs==='short'?'short-rest':'long-rest'};
    const num=/^\d+$/.test(mx), r=r0||{id:'resource:custom:'+Date.now(),location:key,isLongRest:true,isDeleted:false};
    Object.assign(r,{name:t},fl); if(num){ r.max=+mx; delete r.maxExpr; } else { r.max=null; r.maxExpr=mx||'1'; } if(r.current==null||r.current>rmax(r)) r.current=rmax(r);
    C.d.resources[r.id]=r; if(!d.content.some(n=>n.type==='resource'&&n.attrs?.id===r.id)){ const at=i>=0?i+1:d.content.length; d.content.splice(at,0,{type:'resource',attrs:{id:r.id}}); } }
  else if(r0&&r0.id.startsWith('resource:custom:')){ r0.isDeleted=true; d.content=d.content.filter(n=>!(n.type==='resource'&&n.attrs?.id===r0.id)); }
  save(); render(); };
if(typeof C!=='undefined'&&C){ try{ render(); }catch(e){ console.warn(e); } }
/* повышение уровня: если предел ресурса вырос, неистраченный остаток растёт на ту же величину (было 5/5 → стало 10/10) */
(function(){ const _ap=luApply; luApply=function(){ const R0={}; Object.values(C.d.resources||{}).forEach(r=>{ if(!r.isDeleted) R0[r.id]={max:rmax(r),cur:r.current}; });
  const out=_ap.apply(this,arguments);
  try{ Object.values(C.d.resources||{}).forEach(r=>{ const o=R0[r.id]; if(!o) return; const dm=rmax(r)-o.max; if(dm>0){ r.current=(o.cur==null||o.cur==='')?rmax(r):Math.min(rmax(r),+o.cur+dm); } /* F2-1: от остатка ДО повышения (luResAdd уже прибавлял к r.current) */ }); save(); render(); }catch(e){}
  return out; }; })();

/* Бой → Ресурсы: нажатие на ресурс показывает, что он делает (текст умения из листа, иначе из справочника) */
function resDesc(r){ const t=resNorm(r.name).replace(/\s*\[.*$/,'');
  let best=null; const T=C.d.text||{};
  const walk=n=>{ if(!n) return; if(n.type==='spoiler'){ const sum=n.content?.find(c=>c.type==='spoilerSummary'), con=n.content?.find(c=>c.type==='spoilerContent'); const s=resNorm(plainInl(sum||{})); if(s&&(s===t||s.startsWith(t)||t.startsWith(s)&&s.length>5)&&!best) best=(con?.content||[]).map(node).join(''); } (n.content||[]).forEach(walk); };
  Object.values(T).forEach(x=>walk(x?.value?.data)); if(best) return best;
  const sug=abilSug().find(x=>resNorm(x.n)===t||resNorm(x.n).startsWith(t)); if(sug) return '<p>'+esc(sug.d)+'</p><p class="muted" style="font-size:12px">Из справочника: '+esc(sug.s)+'</p>';
  const nm=r.name.replace(/\s*\[.*$/,''); const sp=typeof CAT!=='undefined'&&Object.values(CAT).map(fromLss).find(s=>s.n===nm||r.name.includes('['+s.en+']'));
  if(sp) return '<p>Бесплатное сотворение заклинания «'+esc(sp.n)+'» без ячейки; восстанавливается после отдыха.</p><p class="muted" style="font-size:12px">'+esc([sp.t,sp.r,sp.d].filter(Boolean).join(' · '))+'</p>'+(sp.html||'');
  return '<p class="muted">Описание не найдено. Его можно добавить во вкладке «Умения» — блок с тем же названием покажется здесь.</p>'; }
function resInfo(id){ const r=C.d.resources?.[id]; if(!r) return; const one=r.srOne||+r.shortRestRegain;
  openSheet('<h3><span>'+esc(r.name)+'</span><button class="done" onclick="closeSheet()">Готово</button></h3><div class="card res" style="margin-bottom:10px"><div class="t"><b>Осталось '+(r.current??rmax(r))+' из '+rmax(r)+'</b><small>'+(one?'+1 за короткий отдых, все за долгий':r.isShortRest?'восстанавливается после короткого отдыха':'восстанавливается после долгого отдыха')+'</small></div><button class="pm" onclick="resStep(\''+id+'\',-1);resInfo(\''+id+'\')">−</button><button class="pm" onclick="resStep(\''+id+'\',1);resInfo(\''+id+'\')">+</button></div><div class="card textcard">'+resDesc(r)+'</div>'+(typeof infoHas==='function'&&infoHas(r.name.replace(/\s*\[.*$/,''),true)?'<button class="btn" style="width:100%;margin-top:10px" onclick="refGo(\''+esc(r.name.replace(/\s*\[.*$/,'')).replace(/'/g,"\\'")+'\')">В справочнике</button>':'')); }
/* цена и вес оружия и доспехов (PHB 2024, сверено с next.dnd.su) */
const W_COST={"Боевой посох": [0.2, 4], "Булава": [5, 4], "Дубинка": [0.1, 4], "Кинжал": [2, 1], "Копьё": [1, 3], "Лёгкий молот": [2, 2], "Метательное копьё": [0.5, 2], "Палица": [0.2, 10], "Одноручный топор": [5, 2], "Серп": [1, 2], "Дротик": [0.05, 0], "Короткий лук": [25, 2], "Лёгкий арбалет": [25, 5], "Праща": [0.1, 0], "Алебарда": [20, 6], "Клевец": [5, 2], "Боевой молот": [15, 5], "Боевой топор": [10, 4], "Глефа": [20, 6], "Двуручный меч": [50, 6], "Длинный меч": [15, 3], "Кнут": [2, 3], "Короткий меч": [10, 2], "Молот": [10, 10], "Моргенштерн": [15, 4], "Пика": [5, 18], "Рапира": [25, 2], "Секира": [30, 7], "Скимитар": [25, 3], "Трезубец": [5, 4], "Цеп": [10, 2], "Кавалерийское копьё": [10, 6], "Духовая трубка": [10, 1], "Длинный лук": [50, 2], "Одноручный арбалет": [75, 3], "Тяжёлый арбалет": [50, 18], "Мушкет": [500, 10], "Пистоль": [250, 3], "Стёганый доспех": [5, 8], "Кожаный доспех": [10, 10], "Проклёпанный кожаный доспех": [45, 13], "Шкурный доспех": [10, 12], "Кольчужная рубаха": [50, 20], "Чешуйчатый доспех": [50, 45], "Кираса": [400, 20], "Полулаты": [750, 40], "Колечный доспех": [30, 40], "Кольчужный доспех": [75, 55], "Пластинчатый доспех": [200, 60], "Латный доспех": [1500, 65], "Щит": [10, 6]};
function costTxt(gp){ if(gp==null) return '—'; if(gp>=1) return gp.toLocaleString('ru')+' зм'; if(gp>=0.1) return Math.round(gp*10)+' см'; return Math.round(gp*100)+' мм'; }
function wtTxt(w){ return !w?'—':(w===0.25?'¼':String(w).replace('.',','))+' фнт'; }
function wCostLine(n){ const c=W_COST[n]; return c?'<p class="muted">Цена: <b>'+costTxt(c[0])+'</b> · Вес: <b>'+wtTxt(c[1])+'</b></p>':''; }
/* справочник: «Добавить себе» у оружия и доспехов (оружие — сразу в «Оружие» с атакой и уроном; доспех — в вещи, с кнопкой «Надеть») */
function refAddWeapon(n){ const x=weaponFromCat(n); if(!x) return; x.id+=Math.random().toString(36).slice(2,5); C.d.weaponsList=C.d.weaponsList||[]; C.d.weaponsList.push(x); save(); render(); toast('Добавлено в «Оружие»: '+n+(typeof wProfOk==='function'&&!wProfOk(x)?' — ⚠ нет владения':'')); }
function refAddArmor(n){ const k=n==='Щит'?'shield':Object.keys(ARMOR).find(k=>ARMOR[k][0]===n); C.ui.loot=C.ui.loot||[]; C.ui.loot.push({n,qty:1,price:W_COST[n]?W_COST[n][0]:'',ptype:'unit',note:n==='Щит'?'+2 к КЗ':'Доспех'}); save(); renderItems(); applyCollapse(); toast('Добавлено в вещи: '+n); }
function refWear(n){ if(n==='Щит'){ if(!shieldOn()) setShield(); else toast('Щит уже надет'); closeSheet(); return; } const k=Object.keys(ARMOR).find(k=>ARMOR[k][0]===n); if(k){ setArmor(k); } }
document.addEventListener('toggle',e=>{ const d=e.target; if(!(d instanceof HTMLDetailsElement)||!d.open||d.dataset.add||typeof RV==='undefined'||!RV.cfg||!d.closest('#sheet')) return; const body=d.querySelector(':scope>div'); const n=(d.querySelector('summary b')?.textContent||'').trim(); if(!body||!n) return; d.dataset.add='1'; const q=esc(n).replace(/'/g,"\\'");
  if(W_COST[n]&&/Оружие|Доспехи/.test(RV.cfg.title)) body.insertAdjacentHTML('beforeend',wCostLine(n));
  if(/Оружие/.test(RV.cfg.title)&&WEAPONS.some(w=>w[0]===n)) body.insertAdjacentHTML('beforeend','<button class="btn" onclick="refAddWeapon(\''+q+'\')">+ Добавить себе в «Оружие»</button>');
  else if(/Доспехи/.test(RV.cfg.title)&&(n==='Щит'||Object.values(ARMOR).some(a=>a[0]===n))) body.insertAdjacentHTML('beforeend','<div class="grid2"><button class="btn" onclick="refAddArmor(\''+q+'\')">+ В вещи</button><button class="btn pri" onclick="refAddArmor(\''+q+'\');refWear(\''+q+'\')">Добавить и надеть</button></div>'); },true);
/* рекомендованная стоимость магических предметов (dnd.su, ДМГ 2024) */
const MI_PRICE={"Зелье лечения":"50 зм","Зелье большого лечения":"200 зм","Зелье отличного лечения":"2000 зм","Зелье превосходного лечения":"20 000 зм","Сумка хранения":"400 зм","Плащ защиты":"400 зм","Кольцо защиты":"4 000 зм","Очки ночного зрения":"400 зм","Перчатки силы огра":"400 зм","Амулет здоровья":"4 000 зм","Головной обруч интеллекта":"400 зм","Сапоги скорости":"4 000 зм","Кольцо невидимости":"200 000 зм","Кольцо хождения по воде":"400 зм","Кольцо плавания":"400 зм","Посох лечения":"4 000 зм","Верёвка лазания":"400 зм","Камень удачи":"400 зм","Мешок фокусов":"400 зм","Сапоги левитации":"4 000 зм","Ковёр-самолёт":"40 000 зм","Пылающий меч (Огненный язык)":"4 000 зм","Морозный клинок":"40 000 зм","Святой мститель":"200 000 зм","Колчан Эхлонны":"400 зм","Зелье невидимости":"2000 зм","Зелье полёта":"20 000 зм","Зелье сопротивления":"200 зм","Наручи защиты":"4 000 зм","Плащ шарлатана":"4 000 зм","Крылатые сапоги":"400 зм","Жемчужина силы":"400 зм","Ожерелье огненных шаров":"4 000 зм","Жезл хранителя договора +1, +2, +3":"+1 — 400 зм, +2 — 4 000 зм, +3 — 40 000 зм","Неподвижный жезл":"400 зм","Камни послания":"400 зм","Шляпа маскировки":"400 зм","Адамантиновый доспех":"400 зм","Метательное копьё молний":"400 зм","Солнечный клинок":"4 000 зм","Танцующий меч":"40 000 зм","Щит стража":"400 зм","Зелье лазания":"50 зм"};
const MI_RAR_PRICE={'Обычный':'50 зм','Необычный':'400 зм','Редкий':'4 000 зм','Очень редкий':'40 000 зм','Легендарный':'200 000 зм'};
document.addEventListener('toggle',e=>{ const d=e.target; if(!(d instanceof HTMLDetailsElement)||!d.open||d.dataset.mp||typeof RV==='undefined'||!/Магические/.test(RV.cfg?.title||'')) return; const body=d.querySelector(':scope>div'); const n=(d.querySelector('summary b')?.textContent||'').trim(); if(!body||!n) return; d.dataset.mp='1';
  const p=MI_PRICE[n]||(()=>{ const m=MAGIC_ITEMS.find(x=>x[0]===n); const r=m&&rarOf(m[1]); return r&&r.length===1?MI_RAR_PRICE[r[0]]+' (по редкости)':r&&r.length>1?MI_RAR_PRICE[r[0]]+' – '+MI_RAR_PRICE[r[r.length-1]]+' (по редкости)':''; })();
  if(p) (body.querySelector('button')||body.lastChild).insertAdjacentHTML('beforebegin','<p class="muted" style="font-size:12px">Рекомендованная стоимость: <b>'+esc(p)+'</b></p>'); },true);
/* повышение уровня: умения «одно из двух» — отдельный шаг выбора; общие строки «Увеличение характеристик»/«Эпический дар» не дублируются в «Умениях» */
const LU_OPT={cleric:{7:['Благословлённые удары',[['Божественный удар','Раз в ход при попадании оружием — +1к8 урона излучением или некротической энергией.'],['Могущественные заклинания','К урону заговоров жреца добавляете модификатор Мудрости.']]]},
  druid:{7:['Ярость стихий',[['Могущественные заклинания','К урону заговоров друида добавляете модификатор Мудрости.'],['Природный удар','Раз в ход при попадании оружием или атакой зверя в Диком облике — +1к8 урона холодом, огнём или электричеством.']]]}};
LU_T.opt='Выбор умения';
(function(){ const _ch=luChoices; luChoices=function(L){ const ch=_ch(L); if(LU_OPT[cls()]?.[L]) ch.push('opt'); return ch; };
  const _st=luStep; luStep=function(s){ if(s!=='opt') return _st(s); const o=LU_OPT[cls()][LV.L]; return '<div class="muted" style="margin-bottom:8px"><b>'+esc(o[0])+'</b>: выберите один вариант.</div><div class="pick">'+o[1].map(b=>'<button class="'+(LV.opt===b[0]?'on':'')+'" onclick="LV.opt=\''+b[0]+'\';luRender()"><b>'+(LV.opt===b[0]?'✔ ':'')+esc(b[0])+'</b><small>'+esc(b[1])+'</small></button>').join('')+'</div>'; };
  const _ck=luCheck; luCheck=function(s){ if(s==='opt'&&!LV.opt) return 'Выберите вариант'; return _ck(s); };
  const _f=luFeatures; luFeatures=function(L,sub){ let r=_f(L,sub); const o=LU_OPT[cls()]?.[L]; if(o&&LV.opt){ const b=o[1].find(x=>x[0]===LV.opt); r=r.map(f=>f[0]===o[0]?[o[0]+': '+b[0],b[1],f[2]]:f); }
    const ch=luChoices(L); return r.filter(f=>!((f[0]==='Увеличение характеристик'&&ch.includes('asi'))||(f[0]==='Эпический дар'&&ch.includes('boon')))); }; })();

/* ---------- F5-2: «Добавить себе» для «Оружие/Доспех/Щит +N» — сразу в «Оружие» / надеть с бонусом ---------- */
let MAGW=null;
function magPlusOf(n){ const m=String(n).match(/^(Оружие|Доспех|Щит)\s*,?\s*\+(\d)(?!\s*,)/); if(m) return {kind:m[1],N:+m[2],gen:false}; const g=String(n).match(/^(Оружие|Доспех|Щит)\s*\+1,\s*\+2/); return g?{kind:g[1],N:1,gen:true}:null; }
function magPick(n){ const p=magPlusOf(n); if(!p) return; MAGW={n,...p,sel:''}; magRender(); }
function magRender(){ const P=MAGW; const Ns=P.gen?'<div class="lvl-h">Бонус</div><div class="seg3">'+[1,2,3].map(x=>'<button class="'+(P.N===x?'on':'')+'" onclick="MAGW.N='+x+';magRender()">+'+x+'</button>').join('')+'</div>':'';
  let body='';
  if(P.kind==='Оружие') body='<div class="lvl-h">Какое оружие</div><select id="magw" style="width:100%">'+['simple','martial'].map(g=>'<optgroup label="'+(g==='simple'?'Простое':'Воинское')+'">'+WEAPONS.filter(x=>x[5]===g&&x[0]!=='Безоружный удар').map(x=>'<option>'+x[0]+'</option>').join('')+'</optgroup>').join('')+'</select>';
  if(P.kind==='Доспех') body='<div class="lvl-h">Какой доспех</div><select id="magw" style="width:100%">'+Object.entries(ARMOR).filter(([k,a])=>a[4]).map(([k,a])=>'<option value="'+k+'">'+a[0]+'</option>').join('')+'</select>';
  openSheet('<h3>'+esc(P.n)+' <button class="done alt" onclick="closeSheet()">Позже</button></h3><div class="muted">Предмет уже в «Предметах и сокровищах». Сделать его оружием / надеть сейчас?</div>'+Ns+body+
   '<button class="btn pri" style="width:100%;margin-top:12px" onclick="magApply()">'+(P.kind==='Оружие'?'В «Оружие» (+'+P.N+' к атаке и урону)':P.kind==='Щит'?'Надеть щит (+2 и +'+P.N+' к КЗ)':'Надеть (+'+P.N+' к КЗ)')+'</button>'); }
function magApply(){ const P=MAGW, N=P.N; if(P.kind==='Оружие'){ const base=$('magw').value, x=weaponFromCat(base); if(!x) return; x.id+=Math.random().toString(36).slice(2,5); x.name={value:base+' +'+N}; x.dmg={value:String(x.dmg.value)+'+'+N}; x.notes={value:(x.notes?.value?x.notes.value+'. ':'')+'Магическое +'+N};
    C.d.weaponsList=C.d.weaponsList||[]; C.d.weaponsList.push(x); C.ui.wAtk=C.ui.wAtk||{}; C.ui.wAtk[x.id]=N; toast('В «Оружии»: '+esc(base)+' +'+N); }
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

/* ---------- F6-4: вес снаряжения и грузоподъёмность (PHB 2024: Сила × 15 фнт; Крошечный ×½, Большой ×2; голиаф — как на размер больше) ---------- */
function itemWt(n){ const k=String(n||'').trim(); if(W_COST[k]) return +W_COST[k][1]||0; const nf=typeof nomFix==='function'?nomFix(k):k; if(W_COST[nf]) return +W_COST[nf][1]||0;
  const c=typeof CATX!=='undefined'&&(CATX.byName[k]||CATX.byName[nf]); if(c&&c.w!=null) return +c.w||0; return null; }
function carryInfo(){ let tot=0, unk=0; const add=(n,q)=>{ const w=itemWt(n); if(w==null){ unk++; return; } tot+=w*(q==null?1:+q||1); };
  (C.d.weaponsList||[]).forEach(w=>{ const n=String(w.name?.value||'').replace(/\s*\+\d$/,''); if(/^(Безоружный удар|Оружие дыхания)/.test(n)) return; add(n,1); });
  const A=C.ui.armor; if(A&&A.id&&A.id!=='none') add(ARMOR[A.id][0],1); if(A&&A.shield) add('Щит',1);
  const wn=new Set((C.d.weaponsList||[]).map(w=>String(w.name?.value||'').replace(/\s*\+\d$/,'')));
  (C.ui.gear||[]).forEach(g=>(g.items||[]).forEach(x=>{ if(/^\d+\s*(зм|см|мм|эм|пм)$/.test(x.n)) return; if(wn.has(x.n)&&x.qty==null) return; if(A&&A.id&&ARMOR[A.id]&&x.n.toLowerCase()===ARMOR[A.id][0].toLowerCase()) return; add(x.n,x.qty); }));
  (C.ui.loot||[]).forEach(x=>add(x.n,x.qty));
  const co=C.d.coins||{}; const coins=COIN_ORDER.reduce((a,k)=>a+(+co[k]?.value||0),0); tot+=coins/50;
  const size=String(C.d.subInfo?.size?.value||'Средний'); let mul=/крошечн/i.test(size)?0.5:/огромн/i.test(size)?4:/большой/i.test(size)?2:1; if(luSpecies&&luSpecies()==='goliath') mul*=2;
  const cap=score('str')*15*mul; return {tot:Math.round(tot*10)/10,unk,cap,drag:cap*2,coins}; }
function carryBlock(){ try{ const I=carryInfo(); const over=I.tot>I.cap;
  return '<div class="card textcard'+(over?' over':'')+'"><b>Вес ≈ '+String(I.tot).replace('.',',')+' фнт</b> из '+I.cap+' (Сила '+score('str')+' × 15'+(I.cap!==score('str')*15?' × размер':'')+')'+(I.coins?'<br><span class="muted">монеты: '+I.coins+' шт. (50 = 1 фнт)</span>':'')+(I.unk?'<br><span class="muted">без известного веса: '+I.unk+' предм.</span>':'')+(over?'<br><span style="color:var(--dmg)">⚠ Перегруз: больше грузоподъёмности — скорость не выше 5 фт (тащить/толкать/поднимать — до '+I.drag+' фнт)</span>':'')+'</div>'; }catch(e){ return ''; } }
(function(){ const _r=renderItems; renderItems=function(){ _r.apply(this,arguments); try{ const el=$('tab-items'); if(el&&C) el.insertAdjacentHTML('beforeend',sec('Вес и грузоподъёмность',carryBlock())); }catch(e){} }; })();

/* ---------- F6-7: Магическое восстановление волшебника — выбор ячеек (сумма кругов ≤ ⌈ур/2⌉, не выше 5 круга) ---------- */
let ARC=null;
function arcOpen(){ ARC={pick:{}}; arcRender(); }
function arcRender(){ const L=clsLvl(), lim=Math.ceil(L/2), sl=slots(), used=C.ui.slotsUsed||{}; const sum=Object.entries(ARC.pick).reduce((a,[l,n])=>a+l*n,0);
  const rows=Object.keys(sl).filter(l=>+l<=5&&(+used[l]||0)>0).map(l=>{ const n=ARC.pick[l]||0; return '<div class="row" style="margin:6px 0"><span style="flex:1">'+l+' круг · потрачено '+used[l]+'</span><button class="pm" onclick="ARC.pick['+l+']=Math.max(0,(ARC.pick['+l+']||0)-1);arcRender()">−</button><span class="count">'+n+'</span><button class="pm" onclick="if(('+sum+')+'+l+'<='+lim+'&&(ARC.pick['+l+']||0)<'+(+used[l])+'){ARC.pick['+l+']=(ARC.pick['+l+']||0)+1;arcRender()}">+</button></div>'; }).join('');
  openSheet('<h3>Магическое восстановление <button class="done" onclick="arcApply()">Готово</button></h3><div class="muted">После короткого отдыха, раз в день: ячейки с суммой кругов до <b>'+lim+'</b> (½ уровня волшебника, вверх), не выше 5 круга. Выбрано: <b>'+sum+'</b>.</div>'+(rows||'<div class="empty">Потраченных ячеек 1–5 круга нет</div>')); }
function arcApply(){ const used=C.ui.slotsUsed=C.ui.slotsUsed||{}; let n=0; Object.entries(ARC.pick).forEach(([l,k])=>{ if(k){ used[l]=Math.max(0,(+used[l]||0)-k); n+=k; } });
  if(n){ const r=Object.values(C.d.resources||{}).find(r=>!r.isDeleted&&/Магическое восстановление/i.test(r.name||'')); if(r){ const c=r.current==null||r.current===''?rmax(r):+r.current; r.current=Math.max(0,c-1); } }
  ARC=null; save(); render(); closeSheet(); toast(n?'Восстановлено ячеек: '+n:'Ничего не выбрано'); }
(function(){ const _b=blkExtra; blkExtra=function(t){ let h=_b.apply(this,arguments)||''; if(/^Магическое восстановление/i.test(t)&&cls()==='wizard') h+='<button class="btn" style="margin:6px 0" onclick="event.stopPropagation();arcOpen()">↺ Вернуть ячейки</button>'; return h; }; })();

/* ---------- F6-6: «Призыв скакуна» (2024) — статблок Потустороннего скакуна по кругу ---------- */
let STEED={L:2,t:'celestial'};
const STEED_T={celestial:['Небожитель','излучением','Исцеляющее касание: бонусным действием 2к8 + круг хитов существу в 5 фт (раз в долгий отдых)'],fey:['Фея','психической энергией','Шаг фей: бонусным действием телепорт на 60 фт с всадником (раз в долгий отдых)'],fiend:['Исчадие','некротической энергией','Ужасающий взгляд: бонусным действием существо в 60 фт — спасбросок Мдр или Испуган до конца следующего хода (раз в долгий отдых)']};
function steedOpen(l){ STEED.L=Math.max(2,l||STEED.L); steedRender(); }
function steedRender(){ const L=STEED.L, T=STEED_T[STEED.t];
  openSheet('<h3>Потусторонний скакун <button class="done alt" onclick="closeSheet()">Закрыть</button></h3><div class="lvl-h">Круг ячейки</div><div class="chipw">'+[2,3,4,5,6,7,8,9].map(x=>'<button class="'+(L===x?'on':'')+'" onclick="STEED.L='+x+';steedRender()">'+x+'</button>').join('')+'</div><div class="lvl-h">Тип</div><div class="seg3">'+Object.entries(STEED_T).map(([k,v])=>'<button class="'+(STEED.t===k?'on':'')+'" onclick="STEED.t=\''+k+'\';steedRender()">'+v[0]+'</button>').join('')+'</div>'+
   '<div class="card textcard"><b>Большой '+T[0].toLowerCase()+'</b><br>КЗ <b>'+(10+L)+'</b> · Хиты <b>'+(5+10*L)+'</b> · Скорость 60 фт'+(L>=4?', полёт 60 фт':'')+'<br>Сил 18 · Лов 12 · Тел 14 · Инт 6 · Мдр 12 · Хар 8<br><b>Связь жизни</b>: когда вы восстанавливаете хиты заклинанием 1+ круга, скакун (в 5 фт) восстанавливает столько же.<br><b>Потусторонний удар</b>: рукопашная атака заклинанием '+sg(spellAtk())+', 1к8 + '+L+' урона '+T[1]+'.<br>'+T[2]+'.</div><div class="note">Ходит в ваш ход, действует по вашим командам (бонусным действием). Полёт — с 4 круга.</div>'); }
(function(){ const _s=spellCreatureBtn; spellCreatureBtn=function(s){ const en=(s.en||'').toLowerCase(); if(en==='find steed') return '<button class="btn pri" style="margin-top:6px" onclick="event.stopPropagation();steedOpen('+(s.l||2)+')">🐴 Статблок скакуна</button>'; if(en==='find familiar') return '<button class="btn pri" style="margin-top:6px" onclick="event.stopPropagation();openBest(\'fam\')">🐾 Выбрать форму фамильяра</button>'; return _s.apply(this,arguments); }; })();

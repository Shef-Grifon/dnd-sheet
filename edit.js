/* Редактирование всего листа: тексты, умения, внешность, характеристики, навыки, оружие, снаряжение, заметки, аватар. */

/* ---------- текст TipTap <-> обычный текст ---------- */
function nodesToText(arr){ return (arr||[]).map(n=>{ if(n.type==='paragraph'||n.type==='heading') return plainInl(n); if(n.type==='bulletList'||n.type==='orderedList') return (n.content||[]).map(li=>'• '+nodesToText(li.content)).join('\n'); if(n.type==='spoiler'){ const s=n.content?.find(c=>c.type==='spoilerSummary'), c=n.content?.find(c=>c.type==='spoilerContent'); return plainInl(s||{})+'\n'+nodesToText(c?.content); } return nodesToText(n.content); }).filter(x=>x!=='').join('\n\n'); }
function plainInl(n){ if(n.type==='text') return n.text; if(n.type==='formula'&&typeof fmlText==='function') return fmlText(n.attrs); if(n.type==='hardBreak') return '\n'; return (n.content||[]).map(plainInl).join(''); }
function textToParas(t){ return String(t||'').split(/\n\s*\n/).map(p=>p.trim()).filter(Boolean).map(p=>({type:'paragraph',content:p.split('\n').flatMap((l,i)=>i?[{type:'hardBreak'},{type:'text',text:l}]:[{type:'text',text:l}]).filter(x=>x.type!=='text'||x.text)})); }
function docData(key){ const T=C.d.text=C.d.text||{}; if(!T[key]?.value?.data) T[key]={value:{data:{type:'doc',content:[]}}}; return T[key].value.data; }

/* ---------- отображение документов с редактированием ---------- */
function doc(t,key){ const d=t?.value?.data; const add=key?'<button class="addbtn big" onclick="blkEdit(\''+key+'\',-1)">+ добавить</button>':'';
  if(!d||!d.content?.length||!nodesToText(d.content).trim()) return key?'<div class="empty">Пусто</div>'+(BLK_KEYS.includes(key)?add:'<button class="addbtn big" onclick="txtEdit(\''+key+'\')">✎ заполнить</button>'):'<div class="empty">Пусто</div>';
  const hasBlocks=d.content.some(c=>c.type==='spoiler'||c.type==='resource');
  if(hasBlocks) return d.content.map((n,i)=>n.type==='spoiler'?blk(n,key,i):node(n)).join('')+(key?add:'');
  return '<div class="card textcard">'+d.content.map(node).join('')+(key?'<button class="pen" onclick="txtEdit(\''+key+'\')">✎ Изменить</button>':'')+'</div>'; }
const BLK_KEYS=['traits','feats','features','equipment'];
function blk(n,key,i){ const sum=n.content?.find(c=>c.type==='spoilerSummary'), con=n.content?.find(c=>c.type==='spoilerContent'); const body=(con?.content||[]).map(node).join(''); const lab=n.attrs?.sourceLabel; const ttl=typeof luNameShow==='function'?luNameShow(plainInl(sum||{})):plainInl(sum||{});
  return '<div class="card blk"><button class="head" onclick="this.parentElement.classList.toggle(\'open\')"><span class="arrow">›</span><span class="ttl"><b>'+esc(ttl)+'</b></span>'+(typeof infoHas==='function'&&infoHas(ttl,true)?'<span class="ib" role="button" title="В справочнике" data-q="'+esc(ttl)+'" onclick="event.stopPropagation();refGo(this.dataset.q)">📖</span>':'')+(lab?'<span class="tag '+tagOf(n.attrs)+'">'+esc(lab)+'</span>':'')+'</button><div class="body">'+(body||'<p class="muted">Описания нет</p>')+blkExtra(ttl)+(key?'<button class="pen" onclick="blkEdit(\''+key+'\','+i+')">✎ Изменить</button>':'')+'</div></div>'; }
/* Мучительный взрыв (2024): + Хар к урону выбранного заговора колдуна с уроном (по умолчанию — Мистический заряд) */
function agonPickHtml(){ const S=C.lss?.spells||{}; const ids=[...new Set([...(S.prepared||[]),...(S.book||[]),...(S.granted||[]).map(g=>g.id)])]; const L=ids.map(spell).filter(s=>s&&s.l===0&&s.dmg&&s.kind!=='heal'); if(!L.length) return '';
  const cur=C.ui.agon||[]; return '<div class="muted" style="margin:6px 0 4px">Заговор, к урону которого прибавляется Харизма:</div><div class="chipw">'+L.map(s=>'<button class="'+(agonOn(s)?'on':'')+'" onclick="event.stopPropagation();agonTog(\''+s.id+'\')">'+(agonOn(s)?'✔ ':'')+esc(s.n)+'</button>').join('')+'</div>'; }
function agonTog(id){ const a=C.ui.agon=(C.ui.agon&&C.ui.agon.length?C.ui.agon:[]).slice(); const i=a.indexOf(id); if(i>=0) a.splice(i,1); else a.push(id); C.ui.agon=a; save(); render(); }
function blkExtra(t){ if(/^Мучительный взрыв|Agonizing Blast/i.test(t)) return agonPickHtml(); if(/^Посвящённый в магию/i.test(t)&&typeof miPick==='function') return '<button class="btn" style="margin:6px 0" onclick="event.stopPropagation();miPick(this.dataset.t)" data-t="'+esc(t)+'">✨ Заговоры, заклинание и характеристика</button>'; if(/Дикий облик|Wild Shape/i.test(t)&&cls()==='druid') return '<button class="btn pri" style="margin:6px 0" onclick="wildPick()">🐾 Превратиться</button> <button class="btn" style="margin:6px 0" onclick="openBest(\'wild\')">Формы</button>'; if(/Дикий спутник/i.test(t)) return '<button class="btn" style="margin:6px 0" onclick="openBest(\'pet\')">Выбрать фамильяра</button>'; return ''; }
function blkEdit(key,i){ const d=docData(key); const n=i>=0?d.content[i]:null; const sum=n?.content?.find(c=>c.type==='spoilerSummary'), con=n?.content?.find(c=>c.type==='spoilerContent');
  openSheet('<h3>'+(n?'Изменить':'Добавить')+' <button class="done" onclick="blkSave(\''+key+'\','+i+')">Сохранить</button></h3><div class="lvl-h">Название</div><input id="bt" style="width:100%" value="'+esc(n?plainInl(sum||{}):'')+'" placeholder="например, Магическое восстановление"><div class="lvl-h">Описание</div><textarea id="bd" rows="10" style="width:100%" placeholder="Своими словами, как вам удобно. Пустая строка — новый абзац.">'+esc(n?nodesToText(con?.content):'')+'</textarea>'+(n?'<button class="btn danger" style="width:100%;margin-top:10px" onclick="blkDel(\''+key+'\','+i+')">Удалить</button>':'')+'<div class="note">Форматирование (жирный текст, ссылки) при сохранении превращается в обычный текст.</div>'); }
function blkSave(key,i){ const d=docData(key), t=$('bt').value.trim(); if(!t){ toast('Введите название'); return; }
  const nn={type:'spoiler',attrs:Object.assign({open:false,source:'manual',sourceLabel:null,sourceRev:null,blockId:null,removed:false,tag:null,tone:null},i>=0?d.content[i].attrs:{}),content:[{type:'spoilerSummary',content:[{type:'text',text:t}]},{type:'spoilerContent',content:textToParas($('bd').value)}]};
  const had=['feats','features','traits'].includes(key)&&typeof luHasFeat==='function'?featKnown(t)&&luHasFeat(featKnown(t)):true;
  if(i>=0) d.content[i]=nn; else d.content.push(nn); const fx=had?'':featApply(t); save(); render(); closeSheet(); if(fx) toast(fx); }
/* F1-8: черта, вписанная вручную, даёт те же числовые бонусы, что и при повышении уровня; удалённая — перестаёт давать (featGone в index.html) */
function featKnown(t){ const n0=String(t||'').replace(/^(Черта|Боевой стиль)\s*:\s*/i,'').trim(); if(typeof luFeatBase!=='function') return ''; const n=luFeatBase(n0);
  if(typeof STYLES!=='undefined'&&STYLES.concat(Object.values(STYLES_ALT||{})).some(x=>x[0]===n)) return n;
  if(typeof FEATS!=='undefined'&&FEATS.some(x=>luFeatBase(x[0].replace(' (происхождение)',''))===n)) return n;
  if(typeof BOONS!=='undefined'&&BOONS.some(x=>x[0]===n)) return n; if(typeof ORIGIN_FEATS!=='undefined'&&ORIGIN_FEATS.some(x=>luFeatBase(x[0])===n)) return n; return ''; }
function featApply(t){ const n=featKnown(t); if(!n) return ''; const d=C.d, Bn=d.bonuses=d.bonuses||[], L=lvl(), src=(kind,label)=>({kind,refId:'manual-feat',label}), out=[];
  const raw=(tg,lab)=>Bn.some(b=>b.target===tg&&b.source?.label===lab);
  if(n==='Крепкий'){ if(!raw('hp.max','Крепкий')) Bn.push({target:'hp.max',mode:'add',expr:'2*[LVL]',source:src('feat','Крепкий')}); out.push('хиты +'+2*L); }
  else if(n==='Бдительный'){ if(!raw('initiative','Бдительный')) Bn.push({target:'initiative',mode:'add',expr:'[PROF]',source:src('feat','Бдительный')}); out.push('инициатива +'+prof()); }
  else if(n==='Оборона'){ if(!raw('ac','Оборона')) Bn.push({target:'ac',mode:'add',value:1,cond:'armor',source:src('feat','Оборона')}); out.push('КЗ +1 в доспехе'); }
  else { const spd=n==='Быстрый'||n==='Дар скорости'; C.ui.featSpd=C.ui.featSpd||{}; if(spd&&C.ui.featSpd[n]) return 'Черта «'+n+'»: скорость уже прибавлялась — проверьте её вручную';
    const nb=Bn.length; try{ luFeatEffects(d,n,L,src,{}); }catch(e){ return ''; } if(spd){ C.ui.featSpd[n]=1; out.push('скорость'); }
    if(Bn.length>nb) out.push('бонусы ('+(Bn.length-nb)+')');
    if(typeof FEAT_SK!=='undefined'&&FEAT_SK[n]||n==='Эксперт в навыке') out.push('навык черты отметьте вручную в «Навыках»'); }
  return out.length?'Черта «'+n+'»: '+out.join(', '):''; }
function blkDel(key,i){ const n0=docData(key).content[i], t=plainInl(n0?.content?.find(c=>c.type==='spoilerSummary')||{}), n=['feats','features','traits'].includes(key)?featKnown(t):'';
  const fb=n?(C.d.bonuses||[]).filter(b=>b.source?.kind==='feat'&&b.source?.label===n):[];
  if(!confirm(fb.length?'Удалить черту «'+n+'»? Её бонусы ('+fb.map(b=>({'hp.max':'хиты',ac:'КЗ',initiative:'инициатива'})[b.target]||b.target).join(', ')+') перестанут действовать.':'Удалить этот блок?')) return; const spdN=n==='Быстрый'?10:n==='Дар скорости'?30:0, spdOn=spdN&&(n0?.attrs?.source==='levelup'||C.ui.featSpd?.[n]);
  docData(key).content.splice(i,1); if(spdOn&&typeof luSpeedAdd==='function'){ luSpeedAdd(C.d,-spdN); if(C.ui.featSpd) delete C.ui.featSpd[n]; } save(); render(); closeSheet(); if(spdN) toast(spdOn?'Скорость −'+ftN(spdN)+' (черта «'+n+'» удалена)':'Если скорость от черты «'+n+'» была вписана вручную — уменьшите её в «Персонаж → Изменить»'); }
const TXT_T={personality:'Черты характера',ideals:'Идеалы',bonds:'Привязанности',flaws:'Слабости',background:'Предыстория персонажа',allies:'Союзники и организации',appearance:'Внешность',prof:'Владения и языки',attacks:'Атаки (текст)'};
function txtEdit(key){ const d=docData(key); openSheet('<h3>'+(TXT_T[key]||'Текст')+' <button class="done" onclick="txtSave(\''+key+'\')">Сохранить</button></h3><textarea id="tx" rows="12" style="width:100%">'+esc(nodesToText(d.content))+'</textarea><div class="note">Пустая строка — новый абзац.</div>'); }
function txtSave(key){ docData(key).content=textToParas($('tx').value); save(); render(); closeSheet(); }

/* ---------- «Персонаж»: основное и внешность ---------- */
function editBasics(){ const d=C.d, i=d.info, v=d.vitality||{};
  const f=(id,l,val,ph,type)=>'<span>'+l+'</span><input id="'+id+'" '+(type?'type="'+type+'" inputmode="numeric"':'')+' value="'+esc(val??'')+'" placeholder="'+(ph||'')+'">';
  openSheet('<h3>Основное <button class="done" onclick="saveBasics()">Сохранить</button></h3><div class="kv" style="padding:0">'+
   f('eName','Имя',d.name?.value)+'<span>Класс</span><select id="eCls"><option value="">—</option>'+Object.entries(CLASS_RU).map(([k,n])=>'<option value="'+k+'"'+(cls()===k?' selected':'')+'>'+n+'</option>').join('')+'</select>'+
   f('eSub','Подкласс',i.charSubclass?.value)+f('eRace','Вид',i.race?.value)+f('eSubr','Родословная',i.subrace?.value,'высший эльф, огненный великан…')+f('eBg','Предыстория',i.background?.value)+f('eAl','Мировоззрение',i.alignment?.value)+f('ePl','Игрок',i.playerName?.value)+
   f('eLvl','Уровень',lvl(),'','number')+f('eXp','Опыт',i.experience?.value??0,'','number')+f('eHp','Макс. хиты (база)',v['hp-max']?.value,'','number')+f('eSpd','Скорость, в футах',speed(),'','number')+'</div>'+
   '<div class="note">Уровень лучше повышать через «Опыт и уровень» — там по шагам добавятся хиты, умения и ячейки. Здесь — ручная правка. «Макс. хиты (база)» — без Телосложения, если оно считается автоматически ('+(typeof luConAuto==='function'&&luConAuto()?'у этого персонажа — да':'у этого персонажа — нет, вписывайте полный максимум')+').</div>'); }
function saveBasics(){ const d=C.d, i=d.info, v=d.vitality=d.vitality||{}; const g=id=>$(id).value.trim();
  d.name={...(d.name||{}),value:g('eName')||'Без имени'}; const k=g('eCls'); if(k!==cls()){ i.charClass={name:'charClass',value:CLASS_RU[k]||'',id:k}; if(HIT_DIE[k]) v['hit-die']={value:'d'+HIT_DIE[k]}; }
  i.charSubclass={...(i.charSubclass||{name:'charSubclass'}),value:g('eSub')}; i.race={...(i.race||{name:'race'}),value:g('eRace')}; i.subrace={...(i.subrace||{name:'subrace'}),value:g('eSubr')};
  i.background={...(i.background||{name:'background'}),value:g('eBg')}; i.alignment={...(i.alignment||{name:'alignment'}),value:g('eAl')}; i.playerName={...(i.playerName||{name:'playerName'}),value:g('ePl')};
  const L=Math.max(1,Math.min(20,+g('eLvl')||1)); i.level={...(i.level||{name:'level'}),value:L}; d.proficiency=Math.ceil(L/4)+1; i.experience={...(i.experience||{name:'experience'}),value:+g('eXp')||0};
  v['hp-max']={value:+g('eHp')||0}; /* круг 15: тёмное зрение считается само (abil.js senses), поле убрано */ const sp=+g('eSpd')||30; d.bonuses=(d.bonuses||[]).filter(b=>!(b.target==='speed.walk'&&b.mode==='set')); d.bonuses.push({target:'speed.walk',mode:'set',value:sp,source:{kind:'manual',refId:'manual-speed',label:'Вручную'}});
  save(); render(); closeSheet(); }
function editLooks(){ const s=C.d.subInfo=C.d.subInfo||{}; const f=(k,l)=>'<span>'+l+'</span><input id="lk_'+k+'" value="'+esc(s[k]?.value??'')+'">';
  openSheet('<h3>Внешность <button class="done" onclick="saveLooks()">Сохранить</button></h3><div class="kv" style="padding:0">'+f('age','Возраст')+f('height','Рост')+f('weight','Вес')+f('eyes','Глаза')+f('skin','Кожа')+f('hair','Волосы')+f('size','Размер')+'</div><div class="lvl-h">Описание внешности</div><textarea id="lkt" rows="6" style="width:100%">'+esc(nodesToText(docData('appearance').content))+'</textarea>'); }
function saveLooks(){ const s=C.d.subInfo=C.d.subInfo||{}; ['age','height','weight','eyes','skin','hair','size'].forEach(k=>s[k]={...(s[k]||{name:k}),value:$('lk_'+k).value.trim()}); docData('appearance').content=textToParas($('lkt').value); save(); render(); closeSheet(); }

/* ---------- характеристики, спасброски, навыки ---------- */
function editStats(){ const d=C.d; d.stats=d.stats||{}; d.saves=d.saves||{}; d.skills=d.skills||{};
  const rows=AB.map(a=>{ const base=+(d.stats[a]?.score||10), fin=score(a); return '<div class="card res"><div class="t"><b>'+AB_RU[a]+'</b><small>база '+base+(fin!==base?' · итог '+fin+(typeof scoreWhy==='function'&&scoreWhy(a).length?' ('+esc(scoreWhy(a).map(x=>x.join(' ')).join('; '))+')':''):'')+' · мод. '+sg(mod(a))+'</small></div><button class="pm" onclick="stEd(\''+a+'\',-1)">−</button><span class="count">'+base+'</span><button class="pm" onclick="stEd(\''+a+'\',1)">+</button></div>'; }).join('');
  const sv=AB.map(a=>{ const p=saveP(a), own=!!d.saves[a]?.isProf, viaB=p&&!own; return '<button class="'+(p?'on':'')+'" onclick="svEd(\''+a+'\')"'+(viaB?' disabled title="даёт класс"':'')+'><b>'+(p?'✔ ':'')+AB_RU[a]+' '+sg(saveV(a))+'</b><small>'+(viaB?'владение от класса':own?'владение (вручную)':'нет владения')+'</small></button>'; }).join('');
  const sk=Object.keys(SKILLS).sort((x,y)=>SKILLS[x][0].localeCompare(SKILLS[y][0],'ru')).map(k=>{ const p=skillP(k), own=+d.skills[k]?.isProf||0; return '<button class="'+(p?'on':'')+'" onclick="skEd(\''+k+'\')"><b>'+['○','●','◉'][p]+' '+SKILLS[k][0]+' '+sg(skillV(k))+'</b><small>'+['нет владения','владение','экспертность'][p]+(p>own?' (от класса/предыстории/черты)':'')+' · нажмите, чтобы изменить</small></button>'; }).join('');
  openSheet('<h3>Характеристики и навыки <button class="done" onclick="closeSheet()">Готово</button></h3><div class="lvl-h">Значения характеристик (база, без бонусов вида/предыстории)</div>'+rows+'<div class="lvl-h">Спасброски</div><div class="pick">'+sv+'</div><div class="lvl-h">Навыки: нет → владение → экспертность</div><div class="pick">'+sk+'</div><div class="note">Бонусы, которые дают класс, предыстория и черты, считаются сверху и вручную их не снять — только добавить. Максимум характеристики обычно 20.</div>'); }
function stEd(a,dl){ const s=C.d.stats[a]=C.d.stats[a]||{name:a,score:10}; s.score=Math.max(1,Math.min(30,(+s.score||10)+dl)); save(); render(); const y=$('sheet').scrollTop; editStats(); $('sheet').scrollTop=y; }
function svEd(a){ const s=C.d.saves[a]=C.d.saves[a]||{name:a}; s.isProf=!s.isProf; save(); render(); const y=$('sheet').scrollTop; editStats(); $('sheet').scrollTop=y; }
function skEd(k){ const s=C.d.skills[k]=C.d.skills[k]||{name:k,baseStat:SKILLS[k][1]}; s.isProf=((+s.isProf||0)+1)%3; save(); render(); const y=$('sheet').scrollTop; editStats(); $('sheet').scrollTop=y; }

/* ---------- оружие ---------- */
const WEAPONS=[
 ['Боевой посох','1d6','Дробящий','Универсальное (1d8)','str','simple','Опрокидывающее'],['Булава','1d6','Дробящий','','str','simple','Ослабляющее'],['Дубинка','1d4','Дробящий','Лёгкое','str','simple','Замедляющее'],['Кинжал','1d4','Колющий','Фехтовальное, лёгкое, метательное (20/60 футов)','fin','simple','Быстрое'],['Копьё','1d6','Колющий','Метательное (20/60 футов), универсальное (1d8)','str','simple','Ослабляющее'],['Лёгкий молот','1d4','Дробящий','Лёгкое, метательное (20/60 футов)','str','simple','Быстрое'],['Метательное копьё','1d6','Колющий','Метательное (30/120 футов)','str','simple','Замедляющее'],['Палица','1d8','Дробящий','Двуручное','str','simple','Отталкивающее'],['Одноручный топор','1d6','Рубящий','Лёгкое, метательное (20/60 футов)','str','simple','Отвлекающее'],['Серп','1d4','Рубящий','Лёгкое','str','simple','Быстрое'],
 ['Дротик','1d4','Колющий','Фехтовальное, метательное (20/60 футов)','fin','simple','Отвлекающее'],['Короткий лук','1d6','Колющий','Боеприпас (80/320 футов), двуручное','dex','simple','Отвлекающее'],['Лёгкий арбалет','1d8','Колющий','Боеприпас (80/320 футов), перезарядка, двуручное','dex','simple','Замедляющее'],['Праща','1d4','Дробящий','Боеприпас (30/120 футов)','dex','simple','Замедляющее'],
 ['Алебарда','1d10','Рубящий','Тяжёлое, досягаемость, двуручное','str','martial','Прорубающее'],['Клевец','1d8','Колющий','Универсальное (1d10)','str','martial','Ослабляющее'],['Боевой молот','1d8','Дробящий','Универсальное (1d10)','str','martial','Отталкивающее'],['Боевой топор','1d8','Рубящий','Универсальное (1d10)','str','martial','Опрокидывающее'],['Глефа','1d10','Рубящий','Тяжёлое, досягаемость, двуручное','str','martial','Секущее'],['Двуручный меч','2d6','Рубящий','Тяжёлое, двуручное','str','martial','Секущее'],['Длинный меч','1d8','Рубящий','Универсальное (1d10)','str','martial','Ослабляющее'],['Кнут','1d4','Рубящий','Фехтовальное, досягаемость','fin','martial','Замедляющее'],['Короткий меч','1d6','Колющий','Фехтовальное, лёгкое','fin','martial','Отвлекающее'],['Молот','2d6','Дробящий','Тяжёлое, двуручное','str','martial','Опрокидывающее'],['Моргенштерн','1d8','Колющий','','str','martial','Ослабляющее'],['Пика','1d10','Колющий','Тяжёлое, досягаемость, двуручное','str','martial','Отталкивающее'],['Рапира','1d8','Колющий','Фехтовальное','fin','martial','Отвлекающее'],['Секира','1d12','Рубящий','Тяжёлое, двуручное','str','martial','Прорубающее'],['Скимитар','1d6','Рубящий','Фехтовальное, лёгкое','fin','martial','Быстрое'],['Трезубец','1d8','Колющий','Метательное (20/60 футов), универсальное (1d10)','str','martial','Опрокидывающее'],['Цеп','1d8','Дробящий','','str','martial','Ослабляющее'],['Кавалерийское копьё','1d10','Колющий','Тяжёлое, досягаемость, двуручное (кроме верхом)','str','martial','Опрокидывающее'],
 ['Духовая трубка','1','Колющий','Боеприпас (25/100 футов), перезарядка','dex','martial','Отвлекающее'],['Длинный лук','1d8','Колющий','Боеприпас (150/600 футов), тяжёлое, двуручное','dex','martial','Замедляющее'],['Одноручный арбалет','1d6','Колющий','Боеприпас (30/120 футов), лёгкое, перезарядка','dex','martial','Отвлекающее'],['Тяжёлый арбалет','1d10','Колющий','Боеприпас (100/400 футов), тяжёлое, двуручное, перезарядка','dex','martial','Отталкивающее'],['Мушкет','1d12','Колющий','Боеприпас (40/120 футов), перезарядка, двуручное','dex','martial','Замедляющее'],['Пистоль','1d10','Колющий','Боеприпас (30/90 футов), перезарядка','dex','martial','Отвлекающее'],
 ['Безоружный удар','1','Дробящий','Урон 1 + Сила; вместо урона — захват или толчок','str','simple','']];
/* мастерство оружия 2024: название, англ., суть (своими словами) */
const WEAPON_MASTERY=[['Прорубающее','Cleave','Попав рукопашной атакой, раз в ход можно атаковать этим оружием второе существо в 5 футов от первой цели (урон без модификатора характеристики).'],
 ['Секущее','Graze','Если атака промахнулась, цель всё равно получает урон, равный модификатору характеристики атаки.'],
 ['Быстрое','Nick','Дополнительную атаку лёгким оружием делаете в рамках действия Атака, а не бонусным действием (раз в ход).'],
 ['Отталкивающее','Push','При попадании отталкиваете существо размером не больше Большого на 10 футов от себя.'],
 ['Ослабляющее','Sap','При попадании у цели помеха на её следующий бросок атаки до начала вашего следующего хода.'],
 ['Замедляющее','Slow','При попадании с уроном скорость цели уменьшается на 10 футов до начала вашего следующего хода.'],
 ['Опрокидывающее','Topple','При попадании цель проходит спасбросок Телосложения (Сл 8 + модификатор атаки + бонус владения) или получает состояние «Опрокинутый» (сбит с ног).'],
 ['Отвлекающее','Vex','При попадании с уроном ваша следующая атака по этой цели до конца следующего хода — с преимуществом.']];
const wmDesc=n=>(WEAPON_MASTERY.find(m=>m[0]===n)||[])[2]||'';
/* старые названия оружия (персонажи, созданные до переименования, и импорт LSS) */
const WEAPON_ALIAS={'Ручной топор':'Одноручный топор','Боевая кирка':'Клевец','Длинное копьё':'Кавалерийское копьё','Ручной арбалет':'Одноручный арбалет'};
function weaponFromCat(n){ n=WEAPON_ALIAS[n]||n; const w=WEAPONS.find(x=>x[0]===n); if(!w) return null; const ab=w[4]==='fin'?(mod('dex')>=mod('str')?'dex':'str'):w[4];
  return {id:'weapon-'+Date.now(),name:{value:w[0]},dmg:{value:w[1]+'+['+ab.toUpperCase()+']'},ability:ab,isProf:wProfOk({name:{value:w[0]},isProf:false}),dmgType:{value:w[2]},notes:{value:[w[3],w[6]?'Мастерство: '+w[6]:''].filter(Boolean).join('. ')},notesVisibility:true}; }
function editWeapon(i){ const W=C.d.weaponsList=C.d.weaponsList||[]; const w=i>=0?W[i]:null;
  const ab=w?.ability||'str', dm=String(w?.dmg?.value||'1d6+[STR]'), m=dm.match(/^\s*(\d*d?\d+)\s*(.*)$/)||[0,'1d6',''], addMod=/\[(STR|DEX|CON|INT|WIS|CHA)\]/.test(m[2]), extra=(m[2].replace(/\+?\s*\[(STR|DEX|CON|INT|WIS|CHA)\]/g,'').match(/[+\-]\s*\d+/)||[''])[0].replace(/\s/g,'');
  openSheet('<h3>'+(w?'Оружие':'Новое оружие')+' <button class="done" onclick="saveWeapon('+i+')">Сохранить</button></h3>'+
   (w?'':'<div class="lvl-h">Из списка (Книга игрока 2024)</div><select id="wcat" style="width:100%" onchange="if(this.value){ const x=weaponFromCat(this.value); $(\'wn\').value=x.name.value; $(\'wd\').value=x.dmg.value.split(\'+\')[0]; $(\'wa\').value=x.ability; $(\'wt\').value=x.dmgType.value; $(\'wo\').value=x.notes.value; $(\'wp\').checked=x.isProf; }"><option value="">— выбрать —</option>'+['simple','martial'].map(g=>'<optgroup label="'+(g==='simple'?'Простое':'Воинское')+'">'+WEAPONS.filter(x=>x[5]===g).map(x=>'<option>'+x[0]+'</option>').join('')+'</optgroup>').join('')+'</select>')+
   '<div class="kv" style="padding:0;margin-top:8px"><span>Название</span><input id="wn" value="'+esc(w?.name?.value||'')+'"><span>Кость урона</span><input id="wd" value="'+esc(m[1])+'" placeholder="1d8"><span>Характеристика</span><select id="wa">'+AB.map(a=>'<option value="'+a+'"'+(a===ab?' selected':'')+'>'+AB_RU[a]+' ('+sg(mod(a))+')</option>').join('')+'</select><span>Доп. бонус к урону</span><input id="we" value="'+esc(extra)+'" placeholder="+1 за магическое оружие"><span>Вид урона</span><input id="wt" value="'+esc(w?.dmgType?.value||'')+'" placeholder="Рубящий"><span>Бонус атаки (маг.)</span><input id="wab" type="number" inputmode="numeric" value="'+(+((C.ui.wAtk||{})[w?.id])||'')+'" placeholder="+1 у оружия +1"></div><div class="lvl-h">Заметки</div><textarea id="wo" rows="4" style="width:100%;box-sizing:border-box;min-height:88px;resize:vertical" placeholder="свойства, мастерство, что угодно" oninput="this.style.height=\'auto\';this.style.height=this.scrollHeight+\'px\'">'+esc(w?.notes?.value||'')+'</textarea>'+
   '<label class="chk" style="display:block;margin-top:8px"><input type="checkbox" id="wp" '+(!w||w.isProf?'checked':'')+'> владею этим оружием (+'+prof()+' к атаке)</label><label class="chk" style="display:block;margin-top:6px"><input type="checkbox" id="wm" '+(!w||addMod?'checked':'')+'> добавлять модификатор характеристики к урону</label>'+
   (typeof luHasFeat==='function'&&luHasFeat('Договор клинка')?'<label class="chk" style="display:block;margin-top:6px"><input type="checkbox" id="wpact" '+((w?w.pact:!(C.d.weaponsList||[]).some(x=>x.pact))?'checked':'')+'> пактовое оружие (Договор клинка: владение, Харизма вместо Силы/Ловкости)</label>':'')+
   (w?'<button class="btn danger" style="width:100%;margin-top:12px" onclick="if(confirm(\'Удалить оружие?\')){C.d.weaponsList.splice('+i+',1);save();render();closeSheet();}">Удалить оружие</button>':'')); }
function saveWeapon(i){ const W=C.d.weaponsList=C.d.weaponsList||[]; const pact=!!$('wpact')?.checked; if(pact&&['str','dex'].includes($('wa').value)&&mod('cha')>=mod($('wa').value)) $('wa').value='cha'; if(pact) $('wp').checked=true; const a=$('wa').value, e=$('we').value.replace(/\s/g,''); const dmg=($('wd').value.trim()||'1')+($('wm').checked?'+['+a.toUpperCase()+']':'')+(e?(/^[+\-]/.test(e)?e:'+'+e):'');
  const w=Object.assign(i>=0?W[i]:{id:'weapon-'+Date.now(),notesVisibility:true},{name:{value:$('wn').value.trim()||'Оружие'},dmg:{value:dmg},ability:a,isProf:$('wp').checked,dmgType:{value:$('wt').value.trim()},notes:{value:$('wo').value.trim()}}); if($('wpact')) w.pact=pact; // F1-6
  C.ui.wAtk=C.ui.wAtk||{}; const ab2=+$('wab').value||0; if(ab2) C.ui.wAtk[w.id]=ab2; else delete C.ui.wAtk[w.id];
  if(i<0) W.push(w); save(); render(); closeSheet(); }

/* ---------- снаряжение: группы, количество по желанию ---------- */
function gearInit(){ if(C.ui.gear) return C.ui.gear; const G=[]; const d=C.d.text?.equipment?.value?.data;
  (d?.content||[]).forEach(n=>{ if(n.type==='spoiler'){ const s=n.content?.find(c=>c.type==='spoilerSummary'), c=n.content?.find(c=>c.type==='spoilerContent'); const ps=c?.content||[]; const first=ps.length?plainInl(ps[0]):''; G.push({n:plainInl(s||{})||'Снаряжение',items:gearItems(first),note:ps.slice(1).map(plainInl).join('\n')}); }
   else { const t=plainInl(n).trim(); if(t){ if(!G.length||G[G.length-1].n!=='Прочее') G.push({n:'Прочее',items:[],note:''}); G[G.length-1].items.push(...gearItems(t)); } } });
  C.ui.gear=G; return G; }
/* ---------- разбор быстрого ввода: «зеркало 25зм», «2 шт зелье», «зелье — 2», «30 золотых» ---------- */
const COINRX=[['pp','пм|п\\.м\\.|pp|плат[а-яё]*'],['gp','зм|з\\.м\\.|gp|gold|зол(?:от[а-яё]*)?|з(?=\\s*$)'],['ep','эм|э\\.м\\.|ep|электр[а-яё]*|элект[а-яё]*'],['sp','см|с\\.м\\.|sp|серебр[а-яё]*|сер'],['cp','мм|м\\.м\\.|cp|медн?[а-яё]*|мед']];
const COIN_GP={pp:10,gp:1,ep:.5,sp:.1,cp:.01};
const NUM='(\\d+(?:[.,]\\d+)?)', NOTL='(?![а-яёa-z])';
function coinOf(u){ u=String(u).toLowerCase(); for(const [k,rx] of COINRX) if(new RegExp('^(?:'+rx+')$','i').test(u)) return k; return null; }
const UNIT_RX=COINRX.map(c=>c[1]).join('|');
function gearItems(t){ return splitItems(t).map(x=>x.coin?{n:x.amount+' '+COIN[x.coin][0],qty:null,price:''}:x); }
function splitItems(t){ return String(t||'').replace(/\.\s*$/,'').split(/\s*(?:[;\n]|(?<!\d),|,(?!\d)|\s\+\s)\s*/).map(x=>x.trim()).filter(Boolean).flatMap(x=>parseItem(x)||[]); }
function parseItem(x){ let n=' '+x.replace(/\s+/g,' ').trim()+' ', qty=null, price='', ptype='unit', coin=null;
  // цена: (25 зм) / 25зм / - 25 зм / по 25 зм / за 50 зм (за всё) / 25 золотых монет
  const pr=new RegExp('[\\(\\[]?\\s*(?:[-–—:=]\\s*)?(?:(по|за|цена|стоит|стоимость)\\s*)?'+NUM+'\\s*('+UNIT_RX+')\\.?'+NOTL+'(?:\\s*монет[а-яё]*)?(\\s*(?:за\\s*(?:шт(?:уку|\\.)?|1|одн[а-яё]*)|/\\s*шт\\.?|кажд[а-яё]*))?\\s*[\\)\\]]?','i');
  const m=n.match(pr);
  if(m){ const k=coinOf(m[3]); const v=parseFloat(m[2].replace(',','.')); const rest=(n.slice(0,m.index)+' '+n.slice(m.index+m[0].length)).trim();
    const wc=rest.match(/^(.+?)\s+(?:с|со|и)$/i); if(wc) return [{n:wc[1].charAt(0).toUpperCase()+wc[1].slice(1),qty:null,price:'',ptype:'unit'},{coin:k,amount:v}];
    if(!rest||/^(?:и\s+)?(?:монет[а-яё]*|деньг[а-яё]*|кошел[её]к|кошель|мешоч[а-яё]*)(?:\s+с)?$/i.test(rest)||/^(?:монет[а-яё]*|деньг[а-яё]*)\s*:?$/i.test(rest)) return {coin:k,amount:v};
    price=String(+(v*COIN_GP[k]).toFixed(2)); if(/за/i.test(m[1]||'')&&!m[4]) ptype='total'; n=' '+rest+' '; }
  n=n.trim();
  // количество в начале: 2 / 2шт / 2 шт. / 2 штуки / 2x / x2
  let q=n.match(/^(?:[x×х*]\s*)?(\d+)\s*(?:шт(?:ук[аи]?)?\.?|ед\.?|[x×х*])?\s+(.+)$/i);
  if(q&&!/^(фт|футов|фута|фут|фунт|м|см|л|кг|г|дюйм)(?![а-яё])/i.test(q[2])){ qty=+q[1]; n=q[2]; }
  else { q=n.match(/^(.+?)\s*(?:[-–—:=]\s*)?(?:[x×х*]\s*(\d+)|(\d+)\s*(?:шт(?:ук[аи]?)?\.?|ед\.?|[x×х*])|\(\s*(\d+)\s*(?:шт(?:ук[аи]?)?\.?)?\s*\)|\s(\d+))$/i);
    if(q){ if(q[5]&&/(верёвк|веревк|канат|цеп|шест|лестниц|бечёвк|бечевк)/i.test(q[1])){ n=q[1]+' ('+ftN(q[5])+')'; } /* F8-1: «верёвка 50» — длина, а не количество */ else { qty=+(q[2]||q[3]||q[4]||q[5]); n=q[1]; } } }
  n=n.replace(/^[\s\-–—:,]+|[\s\-–—:,]+$/g,''); if(!n) return null; if(qty>1) n=nomFix(n);
  return {n:n.charAt(0).toUpperCase()+n.slice(1),qty,price,ptype}; }
/* F2-4: «8 метательных копий» → «Метательное копьё», «кинжала» → «Кинжал», «стрел» → «Стрелы» (только если слова совпали с оружием целиком) */
function nomFix(n){ const t=String(n).toLowerCase().replace(/ё/g,'е').replace(/коп(ий|ья|ьями?)(?![а-яе])/g,'копье'), words=t.split(/\s+/), stem=w=>{ w=w.toLowerCase().replace(/ё/g,'е'); return w.length<=4?w:w.slice(0,Math.max(4,w.length-2)); };
  if(typeof WEAPONS!=='undefined'){ const w=WEAPONS.find(x=>{ const ws=x[0].split(' ').map(stem); return ws.length===words.length&&ws.every((y,i)=>words[i].startsWith(y)); }); if(w) return w[0]; }
  const A=[[/^стрел/,'Стрелы'],[/^болт/,'Болты'],[/^пул/,'Пули для пращи'],[/^игл/,'Иглы для трубки']]; if(words.length===1) for(const [re,v] of A) if(re.test(t)) return v; return n; }
function gearToDoc(){ const G=C.ui.gear||[]; docData('equipment').content=G.map(g=>({type:'spoiler',attrs:{open:true,source:'manual',sourceLabel:null,sourceRev:null,blockId:null,removed:false,tag:null,tone:null},content:[{type:'spoilerSummary',content:[{type:'text',text:g.n}]},{type:'spoilerContent',content:[{type:'paragraph',content:[{type:'text',text:g.items.map(x=>(x.qty!=null?x.qty+' ':'')+x.n).join(', ')||' '}]},...textToParas(g.note)]}]})); }
function gearRows(){ const G=gearInit(); C.ui.gearOpen=C.ui.gearOpen||{};
  return G.map((g,gi)=>'<div class="card blk'+(C.ui.gearOpen[gi]!==false?' open':'')+'"><button class="head" onclick="C.ui.gearOpen['+gi+']=!this.parentElement.classList.toggle(\'open\')?false:true;save()"><span class="arrow">›</span><span class="ttl"><b>'+esc(g.n)+'</b></span><span class="tag">'+g.items.length+'</span></button><div class="body">'+
    g.items.map((x,i)=>'<div class="gearrow"><button class="t" onclick="gearItem('+gi+','+i+')">'+esc(x.n)+'</button>'+(typeof infoBtn==='function'?infoBtn(x.n,'infoCard(C.ui.gear['+gi+'].items['+i+'].n)'):'')+(x.qty!=null?'<button class="pm" onclick="gearQty('+gi+','+i+',-1)">−</button><span class="count">'+x.qty+'</span><button class="pm" onclick="gearQty('+gi+','+i+',1)">+</button>':'')+'</div>').join('')+(g.note?'<p class="muted" style="font-size:12px">'+esc(g.note)+'</p>':'')+
    '<div class="grid2" style="margin-top:6px"><button class="addbtn" onclick="openBulk(\'g'+gi+'\')">+ добавить сюда</button><button class="addbtn" onclick="gearGroup('+gi+')">✎ группа</button></div></div></div>').join('')+
   '<div class="grid2" style="margin-top:6px"><button class="addbtn big" onclick="openBulk(\'g\')">+ быстро добавить списком</button><button class="addbtn big" onclick="gearGroup(-1)">+ новая группа</button></div>'; }
function gearQty(gi,i,d){ const x=C.ui.gear[gi].items[i]; x.qty=(+x.qty||0)+d; if(x.qty<=0){ C.ui.gear[gi].items.splice(i,1); toast('«'+esc(x.n)+'» — закончилось, убрано'); } gearToDoc(); save(); renderItems(); applyCollapse(); }
function gearItem(gi,i){ const g=C.ui.gear[gi], x=g.items[i];
  openSheet('<h3>Предмет <button class="done" onclick="gearItemSave('+gi+','+i+')">Сохранить</button></h3><input id="gn" style="width:100%" value="'+esc(x.n)+'"><label class="chk" style="display:block;margin-top:10px"><input type="checkbox" id="gq" '+(x.qty!=null?'checked':'')+' onchange="$(\'gqn\').disabled=!this.checked"> считать количество</label><input id="gqn" class="num" type="number" inputmode="numeric" value="'+(x.qty??1)+'" '+(x.qty==null?'disabled':'')+'><div class="lvl-h">Переместить в группу</div><select id="gg" style="width:100%">'+C.ui.gear.map((y,k)=>'<option value="'+k+'"'+(k===gi?' selected':'')+'>'+esc(y.n)+'</option>').join('')+'<option value="loot">→ Предметы и сокровища</option></select><div class="grid2" style="margin-top:12px"><button class="btn danger" onclick="C.ui.gear['+gi+'].items.splice('+i+',1);gearToDoc();save();renderItems();applyCollapse();closeSheet()">Потерян / удалить</button><button class="btn" onclick="closeSheet()">Отмена</button></div>'); }
function gearItemSave(gi,i){ const g=C.ui.gear[gi], x=g.items[i]; x.n=$('gn').value.trim()||x.n; x.qty=$('gq').checked?Math.max(1,+$('gqn').value||1):null; const to=$('gg').value;
  if(to==='loot'){ g.items.splice(i,1); (C.ui.loot=C.ui.loot||[]).push({n:x.n,qty:x.qty,price:x.price||'',ptype:'unit',note:''}); } else if(+to!==gi){ g.items.splice(i,1); C.ui.gear[+to].items.push(x); }
  gearToDoc(); save(); renderItems(); applyCollapse(); closeSheet(); }
function gearGroup(gi){ const g=gi>=0?C.ui.gear[gi]:{n:'',items:[],note:''}; openSheet('<h3>'+(gi>=0?'Группа':'Новая группа')+' <button class="done" onclick="gearGroupSave('+gi+')">Сохранить</button></h3><input id="ggn" style="width:100%" value="'+esc(g.n)+'" placeholder="например, Рюкзак, Лошадь, Тайник"><div class="lvl-h">Заметка группы</div><textarea id="ggt" rows="3" style="width:100%">'+esc(g.note||'')+'</textarea>'+(gi>=0?'<button class="btn danger" style="width:100%;margin-top:10px" onclick="if(confirm(\'Удалить группу со всеми предметами?\')){C.ui.gear.splice('+gi+',1);gearToDoc();save();renderItems();applyCollapse();closeSheet();}">Удалить группу</button>':'')); }
function gearGroupSave(gi){ const n=$('ggn').value.trim()||'Снаряжение'; if(gi>=0){ C.ui.gear[gi].n=n; C.ui.gear[gi].note=$('ggt').value.trim(); } else C.ui.gear.push({n,items:[],note:$('ggt').value.trim()}); gearToDoc(); save(); renderItems(); applyCollapse(); closeSheet(); }
/* быстрый ввод: «верёвка 50 футов, 2 факела, рубин (100 зм)» */
const BULK_HELP='Пишите как удобно — столбиком (каждый предмет с новой строки) или через запятую. Сокращения и опечатки понимаются: «зел леч», «леч зел», «веревка», «факел×10» — название и цена подставятся из каталога; если вариантов несколько — выберите из списка, не нашлось — добавится как свой предмет.<br>• <b>2 зелья лечения</b>, <b>зелье лечения 2</b>, <b>зелье — 2 шт</b>, <b>2шт зелье</b>, <b>зелье x2</b> — количество (без числа — не считается)<br>• <b>зеркало 25зм</b>, <b>зеркало (25 зм)</b>, <b>зеркало - 25 золотых</b>, <b>рубин 1 пм</b> — цена за штуку; <b>3 зелья за 100 зм</b> — цена за всё<br>• <b>30 зм</b>, <b>15 серебряных</b>, <b>12мм</b>, <b>2 платиновых</b>, <b>5 эм</b> — монеты сразу уйдут в кошелёк';
function openBulk(to){ gearInit(); openSheet('<h3>Быстро добавить <button class="done" onclick="bulkSave()">Добавить</button></h3><textarea id="bk" rows="5" style="width:100%" placeholder="В сундуке: 2 зелья лечения, серебряное зеркало 25зм, 3 факела, карта, 40 золотых, 15 серебряных"></textarea><div class="lvl-h">Предметы положить в</div><select id="bto" style="width:100%">'+C.ui.gear.map((g,k)=>'<option value="g'+k+'"'+(to==='g'+k?' selected':'')+'>Снаряжение → '+esc(g.n)+'</option>').join('')+'<option value="gnew"'+(to==='g'&&!C.ui.gear.length?' selected':'')+'>Снаряжение → новая группа «Найдено»</option><option value="loot"'+(to==='loot'?' selected':'')+'>Предметы и сокровища (можно продать)</option></select><div id="bkp" class="note">'+BULK_HELP+'</div>'); setTimeout(()=>$('bk')?.focus(),150);
  $('bk').oninput=()=>{ const L=splitItems($('bk').value); const it=L.filter(x=>!x.coin), co=L.filter(x=>x.coin);
    $('bkp').innerHTML=L.length?(it.length?'Предметы: '+it.map(x=>'<b>'+esc(x.n)+'</b>'+(x.qty!=null?' ×'+x.qty:'')+(x.price?' ('+x.price+' зм'+(x.ptype==='total'?' за всё':'/шт')+')':'')).join(', '):'')+(co.length?'<br>В кошелёк: '+co.map(x=>'<b>+'+x.amount+' '+COIN[x.coin][0]+'</b>').join(', '):''):BULK_HELP; }; }
function bulkSave(){ const L=splitItems($('bk').value); if(!L.length){ closeSheet(); return; } const to=$('bto').value; const it=L.filter(x=>!x.coin), co=L.filter(x=>x.coin);
  const cs=C.d.coins=C.d.coins||{}; co.forEach(x=>{ cs[x.coin]={...(cs[x.coin]||{}),value:(+cs[x.coin]?.value||0)+x.amount}; });
  if(it.length){ if(to==='loot'){ C.ui.loot=C.ui.loot||[]; it.forEach(x=>C.ui.loot.push({n:x.n,qty:x.qty,price:x.price,ptype:x.ptype||'unit',note:''})); }
  else { let g; if(to==='gnew'){ g={n:'Найдено',items:[],note:''}; C.ui.gear.push(g); } else g=C.ui.gear[+to.slice(1)]; it.forEach(x=>{ const e=g.items.find(y=>y.n.toLowerCase()===x.n.toLowerCase()); if(e&&e.qty!=null&&x.qty!=null) e.qty+=x.qty; else g.items.push({n:x.n,qty:x.qty,price:x.price}); }); gearToDoc(); } }
  save(); render(); closeSheet(); toast('Добавлено: '+(it.length?it.length+' предм.':'')+(co.length?(it.length?', ':'')+'монеты '+co.map(x=>'+'+x.amount+' '+COIN[x.coin][0]).join(', '):'')); }

/* ---------- быстрые заметки ---------- */
function openNotes(){ const J=C.ui.journal=C.ui.journal||[];
  openSheet('<h3>Заметки <button class="done" onclick="closeSheet()">Готово</button></h3><textarea id="jn" rows="3" style="width:100%" placeholder="Встретили трактирщика Борина, сказал, что караван ушёл на север…"></textarea><button class="btn pri" style="width:100%;margin:6px 0 10px" onclick="noteAdd()">Записать</button>'+
   (J.length?J.slice().reverse().map((n,k)=>{ const i=J.length-1-k; return '<div class="card note-e"><div class="muted" style="font-size:11px">'+esc(n.d)+'</div><div class="nt" onclick="noteEdit('+i+')">'+esc(n.t).replace(/\n/g,'<br>')+'</div></div>'; }).join(''):'<div class="empty">Пока заметок нет. Нажмите на заметку, чтобы изменить или удалить.</div>')); }
function noteAdd(){ const t=$('jn').value.trim(); if(!t) return; const d=new Date(); (C.ui.journal=C.ui.journal||[]).push({t,d:d.toLocaleDateString('ru')+' '+d.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})}); save(); renderChar(); applyCollapse(); openNotes(); }
function noteEdit(i){ const n=C.ui.journal[i]; openSheet('<h3>Заметка <button class="done" onclick="C.ui.journal['+i+'].t=$(\'je\').value;save();renderChar();applyCollapse();openNotes()">Сохранить</button></h3><textarea id="je" rows="8" style="width:100%">'+esc(n.t)+'</textarea><div class="grid2" style="margin-top:10px"><button class="btn danger" onclick="if(confirm(\'Удалить заметку?\')){C.ui.journal.splice('+i+',1);save();renderChar();applyCollapse();openNotes();}">Удалить</button><button class="btn" onclick="openNotes()">Назад</button></div>'); }
function journalHtml(){ const J=C.ui.journal||[]; return (J.length?J.slice(-5).reverse().map((n,k)=>'<div class="card note-e"><div class="muted" style="font-size:11px">'+esc(n.d)+'</div><div class="nt" onclick="noteEdit('+(J.length-1-k)+')">'+esc(n.t).replace(/\n/g,'<br>')+'</div></div>').join(''):'')+'<button class="btn pri" style="width:100%;margin-top:6px" onclick="openNotes()">📝 Заметки'+(J.length?' ('+J.length+')':'')+'</button>'; }

/* ---------- аватар с кадрированием ---------- */
let AV=null;
function loadAvatar(f){ if(!f) return; const img=new Image(); img.onload=()=>{ // храним уменьшенный оригинал, чтобы потом перекадрировать
    const M=1100, k=Math.min(1,M/Math.max(img.width,img.height)), cv=document.createElement('canvas'); cv.width=Math.round(img.width*k); cv.height=Math.round(img.height*k); cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
    URL.revokeObjectURL(img.src); const src=cv.toDataURL('image/jpeg',.85); const im2=new Image(); im2.onload=()=>{ AV={img:im2,src,z:1,x:0,y:0}; avCrop(); }; im2.src=src; };
  img.src=URL.createObjectURL(f); }
function avEdit(){ const src=C.ui.avatarSrc||C.ui.avatar; if(!src){ toast('Сначала выберите фото'); return; } const im=new Image(); im.onload=()=>{ const p=C.ui.avatarSrc?(C.ui.avatarCrop||{}):{}; AV={img:im,src,z:p.z||1,x:p.x||0,y:p.y||0}; avCrop(); }; im.src=src; }
function avCrop(){ openSheet('<h3><button class="done alt" onclick="AV=null;openAvatar()">Отмена</button> Кадрирование <button class="done" onclick="avSave()">Готово</button></h3><div class="crop" id="crop"><canvas id="avc" width="560" height="560"></canvas></div><div class="row" style="margin-top:12px;gap:10px"><button class="pm" onclick="avZoom(-0.15)">−</button><input type="range" id="avz" min="0.4" max="5" step="0.01" value="'+AV.z+'" style="flex:1" oninput="AV.z=+this.value;avDraw()"><button class="pm" onclick="avZoom(0.15)">+</button></div><div class="grid2" style="margin-top:10px"><button class="btn" onclick="AV.z=1;AV.x=0;AV.y=0;$(\'avz\').value=1;avDraw()">Сбросить</button><label class="btn">Другое фото<input type="file" accept="image/*" class="hidden" onchange="loadAvatar(this.files[0])"></label></div><div class="note">Двигайте фото пальцем, увеличивайте ползунком или двумя пальцами. В квадрат попадёт то, что видно. Ползунок влево — уменьшить и вернуть края фото.</div>');
  const el=$('avc'); const pts=new Map(); let last=null, d0=0, z0=1;
  el.onpointerdown=e=>{ pts.set(e.pointerId,{x:e.clientX,y:e.clientY}); el.setPointerCapture(e.pointerId); last={x:e.clientX,y:e.clientY}; if(pts.size===2){ const [a,b]=[...pts.values()]; d0=Math.hypot(a.x-b.x,a.y-b.y); z0=AV.z; } };
  el.onpointermove=e=>{ if(!pts.has(e.pointerId)) return; pts.set(e.pointerId,{x:e.clientX,y:e.clientY}); const k=560/el.clientWidth;
    if(pts.size===2){ const [a,b]=[...pts.values()]; const d=Math.hypot(a.x-b.x,a.y-b.y); if(d0) AV.z=Math.max(0.4,Math.min(5,z0*d/d0)); $('avz').value=AV.z; }
    else if(last){ AV.x+=(e.clientX-last.x)*k; AV.y+=(e.clientY-last.y)*k; } last={x:e.clientX,y:e.clientY}; avDraw(); };
  el.onpointerup=el.onpointercancel=e=>{ pts.delete(e.pointerId); last=null; d0=0; }; avDraw(); }
const AV_BG='#23262c';
function avZoom(d){ AV.z=Math.max(0.4,Math.min(5,AV.z+d)); $('avz').value=AV.z; avDraw(); }
function avGeom(N){ const im=AV.img, base=N/Math.min(im.width,im.height), s=base*AV.z, w=im.width*s, h=im.height*s; const k=N/560; let x=(N-w)/2+AV.x*k, y=(N-h)/2+AV.y*k; x=w>=N?Math.min(0,Math.max(N-w,x)):Math.max(0,Math.min(N-w,x)); y=h>=N?Math.min(0,Math.max(N-h,y)):Math.max(0,Math.min(N-h,y)); AV.x=(x-(N-w)/2)/k; AV.y=(y-(N-h)/2)/k; return [x,y,w,h]; }
function avDraw(){ const c=$('avc'); if(!c) return; const g=c.getContext('2d'); g.fillStyle=AV_BG; g.fillRect(0,0,560,560); const [x,y,w,h]=avGeom(560); g.drawImage(AV.img,x,y,w,h); }
function avSave(){ const N=360, cv=document.createElement('canvas'); cv.width=cv.height=N; const [x,y,w,h]=avGeom(N); const g2=cv.getContext('2d'); g2.fillStyle=AV_BG; g2.fillRect(0,0,N,N); g2.drawImage(AV.img,x,y,w,h);
  C.ui.avatar=cv.toDataURL('image/jpeg',.86); C.ui.avatarSrc=AV.src; C.ui.avatarCrop={z:AV.z,x:AV.x,y:AV.y}; AV=null;
  try{ save(); }catch(e){ C.ui.avatarSrc=null; save(); toast('Мало места на устройстве: портрет сохранён, но перекадрировать его позже не получится.'); } render(); openAvatar(); }
function openAvatar(){ const a=C.ui.avatar; openSheet('<h3>Портрет персонажа <button class="done" onclick="closeSheet()">Готово</button></h3><div style="display:flex;flex-direction:column;align-items:center;margin:6px 0 14px">'+(a?'<button class="avatar big avedit" style="background-image:url('+a+')" onclick="avEdit()"><span>✎</span></button><div class="muted" style="font-size:12px;margin-top:6px">Нажмите на портрет, чтобы перекадрировать</div>':avaHtml(C,1))+'</div><div class="grid2"><label class="btn pri">'+(a?'Другое фото':'Выбрать фото')+'<input type="file" accept="image/*" class="hidden" onchange="loadAvatar(this.files[0])"></label><button class="btn danger" onclick="C.ui.avatar=null;C.ui.avatarSrc=null;C.ui.avatarCrop=null;save();render();openAvatar()">Убрать</button></div><div class="note">Фото уменьшается и хранится только на этом устройстве.</div>'); }

/* ---------- шторка: поиск остаётся сверху ---------- */
const _openSheet=openSheet;
openSheet=function(html){ _openSheet(html); const sh=$('sheet'); sh.classList.remove('lock'); const inp=[...$('sheetBody').querySelectorAll('input[oninput]')].find(x=>x.type!=='number'&&x.type!=='range'); sh.classList.toggle('tall',!!inp); if(inp) inp.classList.add('srch'); srchTop(); };
/* поиск закрепляется сразу под шапкой (заголовок + Готово), не наезжая на неё */
function srchTop(){ const b=$('sheetBody'); if(!b) return; const h=b.querySelector('h3'); b.querySelectorAll('.srch').forEach(s=>{ const host=s.parentElement&&s.parentElement!==b?s.parentElement:s; if(host!==s){ host.style.position='sticky'; host.style.zIndex='2'; host.style.background='var(--panel)'; host.style.boxShadow='0 -8px 0 var(--panel),0 6px 10px -6px rgba(0,0,0,.5)'; s.style.position='static'; s.style.boxShadow='none'; }
  const t=h?(parseFloat(getComputedStyle(h).top)||0)+h.offsetHeight+6:-10; host.style.top=t+'px'; }); }
window.addEventListener('resize',()=>{ if($('sheet')?.classList.contains('show')) srchTop(); });

/* ---------- существа из заклинаний ---------- */
function spellCreatureBtn(s){ const en=(s.en||'').toLowerCase(); const map={'summon beast':'beast','summon fey':'fey','summon undead':'undead','summon aberration':'aberration','summon construct':'construct','summon elemental':'elemental','summon celestial':'celestial','summon fiend':'fiend','summon dragon':'dragon'};
  if(en==='find familiar') return '<button class="btn pri" style="margin-top:6px" onclick="event.stopPropagation();openBest(\'pet\')">🐾 Выбрать форму фамильяра</button>';
  if(map[en]) return '<button class="btn pri" style="margin-top:6px" onclick="event.stopPropagation();SM={k:\''+map[en]+'\',v:\'\',L:Math.max('+(s.l||2)+',SM.L||0)};openSummon()">✦ Статблок духа</button>';
  if(['polymorph','conjure animals','animal shapes','true polymorph','shapechange'].includes(en)) return '<button class="btn" style="margin-top:6px" onclick="event.stopPropagation();openBest(\'view\')">📖 Бестиарий</button>';
  return ''; }
const _render=render; render=function(){ _render(); $('fab').style.display=''; };

/* ---------- экспорт в LSS: всё, что живёт только в приложении, переносится в лист ---------- */
function lssData(){ const d=JSON.parse(JSON.stringify(C.d)), u=C.ui||{}; d.text=d.text||{};
  const sp=(t,paras,bid)=>({type:'spoiler',attrs:{open:false,source:'manual',sourceLabel:'Приложение',sourceRev:null,blockId:bid,removed:false,tag:null,tone:null},content:[{type:'spoilerSummary',content:[{type:'text',text:t}]},{type:'spoilerContent',content:paras.length?paras:[{type:'paragraph'}]}]});
  const put=(key,bid,node)=>{ if(!node&&!d.text[key]) return; /* F21-1: без пустого документа, которого нет в исходнике */ if(!d.text[key]?.value?.data) d.text[key]={value:{data:{type:'doc',content:[]}}}; const c=d.text[key].value.data.content=(d.text[key].value.data.content||[]).filter(n=>n.attrs?.blockId!==bid); if(node) c.push(node); };
  // КЗ от выбранного в приложении доспеха
  if(u.armor){ const a=armorAc(); if(a!=null){ d.vitality=d.vitality||{}; const sh=!!u.armor.shield; d.vitality.ac={value:String(a-(sh&&hasProf('shield')?2:0))}; d.vitality.shield={value:sh}; } }
  d.exhaustion=u.exh||0;
  // сокровища
  const L=u.loot||[]; put('equipment','app-loot',L.length?sp('Сокровища и добыча',L.map(x=>({type:'paragraph',content:[{type:'text',text:x.n+(x.qty!=null?' ×'+x.qty:'')+(x.price!==''&&x.price!=null?' — '+x.price+' зм'+(x.ptype==='total'?' за всё':'/шт.'):'')+(x.note?' ('+x.note+')':'')}]})),'app-loot'):null);
  // заметки, цели
  const J=u.journal||[]; const plain=t=>textToParas(t);
  put('notes-1','app-journal',J.length?sp('Журнал заметок',J.map(n=>({type:'paragraph',content:[{type:'text',text:n.d+' — '+n.t.replace(/\n/g,' ')}]})),'app-journal'):null);
  put('notes-1','app-goals',u.goals?sp('Цели и задачи',plain(u.goals),'app-goals'):null);
  put('notes-1','app-notes',u.notes?sp('Заметки',plain(u.notes),'app-notes'):null);
  Object.entries(u.ammo||{}).forEach(([k,v])=>{ const w=(d.weaponsList||[]).find(x=>x.id===k); if(!w) return; const t=String(w.notes?.value||''); w.notes={...(w.notes||{}),value:/Осталось:\s*\d+/.test(t)?t.replace(/Осталось:\s*\d+/,'Осталось: '+v):(t?t+'. ':'')+'Осталось: '+v}; });
  return d; }
function exportJson(){ const out=JSON.parse(JSON.stringify(C.lss)); out.data=JSON.stringify(lssData()); const b=new Blob([JSON.stringify(out)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=(C.d.name?.value||'персонаж')+' — Long Story Short.json'; a.click(); }

/* ---------- свой порядок и скрытие: блоки умений и разделы «Боя»/«Магии» (только в приложении) ---------- */
function blkTitle(n){ return plainInl(n.content?.find(c=>c.type==='spoilerSummary')||{}).trim(); }
function blkSorted(key,content){ const ord=C.ui.blkOrd?.[key]||[], hid=C.ui.blkHide?.[key]||[]; const items=content.map((n,i)=>({n,i,t:n.type==='spoiler'?blkTitle(n):null}));
  const rank=x=>{ const r=x.t!=null?ord.indexOf(x.t):-1; return r>=0?r:500+x.i; }; items.sort((a,b)=>rank(a)-rank(b));
  return {vis:items.filter(x=>x.t==null||!hid.includes(x.t)),hid:items.filter(x=>x.t!=null&&hid.includes(x.t))}; }
const _doc0=doc;
doc=function(t,key){ const d=t?.value?.data; if(!key||!d?.content?.some(c=>c.type==='spoiler')) return _doc0(t,key);
  const {vis,hid}=blkSorted(key,d.content); const r=x=>x.n.type==='spoiler'?blk(x.n,key,x.i):node(x.n);
  return vis.map(r).join('')+(hid.length?'<div class="muted hidnote">Скрыто блоков: '+hid.length+' — показать можно в «⚙ Настроить»</div>':'')+'<button class="addbtn big" onclick="blkEdit(\''+key+'\',-1)">+ добавить</button>'; };
function arrange(key,title){ const d=docData(key); const {vis,hid}=blkSorted(key,d.content); const all=[...vis,...hid].filter(x=>x.t!=null); const H=C.ui.blkHide?.[key]||[];
  openSheet('<h3>⚙ '+esc(title||'Порядок')+' <button class="done" onclick="closeSheet()">Готово</button></h3><div class="muted" style="margin-bottom:8px">Стрелками — выше/ниже. 👁 — показывать или скрыть блок. Это только для удобства в приложении: в файл для LSS блоки уйдут как были.</div>'+
   all.map((x,j)=>'<div class="card res arr'+(H.includes(x.t)?' off':'')+'"><div class="t"><b>'+esc(x.t)+'</b>'+(H.includes(x.t)?'<small>скрыто</small>':'')+'</div><button class="pm" onclick="arrMove(\''+key+'\','+j+',-1,\''+esc(title||'')+'\')"'+(j?'':' disabled')+'>↑</button><button class="pm" onclick="arrMove(\''+key+'\','+j+',1,\''+esc(title||'')+'\')"'+(j<all.length-1?'':' disabled')+'>↓</button><button class="pm" onclick="arrHide(\''+key+'\','+j+',\''+esc(title||'')+'\')">'+(H.includes(x.t)?'🙈':'👁')+'</button></div>').join('')+
   '<button class="btn" style="width:100%;margin-top:10px" onclick="delete C.ui.blkOrd[\''+key+'\'];delete C.ui.blkHide[\''+key+'\'];save();render();arrange(\''+key+'\',\''+esc(title||'')+'\')">Сбросить порядок</button>'); }
function arrList(key){ const d=docData(key); const {vis,hid}=blkSorted(key,d.content); return [...vis,...hid].filter(x=>x.t!=null).map(x=>x.t); }
function arrMove(key,j,dl,title){ const L=arrList(key); const k=j+dl; if(k<0||k>=L.length) return; [L[j],L[k]]=[L[k],L[j]]; (C.ui.blkOrd=C.ui.blkOrd||{})[key]=L; save(); render(); const y=$('sheet').scrollTop; arrange(key,title); $('sheet').scrollTop=y; }
function arrHide(key,j,title){ const L=arrList(key), t=L[j]; const H=(C.ui.blkHide=C.ui.blkHide||{})[key]=C.ui.blkHide[key]||[]; const i=H.indexOf(t); i<0?H.push(t):H.splice(i,1); (C.ui.blkOrd=C.ui.blkOrd||{})[key]=L; save(); render(); const y=$('sheet').scrollTop; arrange(key,title); $('sheet').scrollTop=y; }
/* разделы вкладок */
function secPairs(tab){ const el=$(tab); return [...el.children].filter(x=>x.tagName==='H2'&&x.dataset.k).map(h=>({k:h.dataset.k,h,s:h.nextElementSibling&&h.nextElementSibling.classList.contains('sec')?h.nextElementSibling:null})); }
function secOrder(tab){ const el=$(tab); if(!el||!C) return; const ord=C.ui.secOrd?.[tab]||[], hid=C.ui.secHide?.[tab]||[]; const P=secPairs(tab); if(!P.length) return;
  const anchor=document.createComment('s'); el.insertBefore(anchor,P[0].h); const rank=(p,i)=>{ const r=ord.indexOf(p.k); return r>=0?r:500+i; };
  const S=P.map((p,i)=>({p,r:rank(p,i)})).sort((a,b)=>a.r-b.r).map(x=>x.p);
  S.filter(p=>!hid.includes(p.k)).forEach(p=>{ el.insertBefore(p.h,anchor); if(p.s) el.insertBefore(p.s,anchor); });
  S.filter(p=>hid.includes(p.k)).forEach(p=>{ p.h.classList.add('sechid'); if(p.s) p.s.classList.add('sechid'); el.insertBefore(p.h,anchor); if(p.s) el.insertBefore(p.s,anchor); });
  const b=document.createElement('button'); b.className='btn secbtn'; b.style.cssText='width:100%;margin:12px 0 4px'; b.textContent='⚙ Настройка разделов'; b.onclick=()=>arrangeSecs(tab); el.insertBefore(b,anchor); anchor.remove(); }
function arrangeSecs(tab){ const keys=secKeys(tab), H=C.ui.secHide?.[tab]||[];
  openSheet('<h3>⚙ Настройка разделов <button class="done" onclick="closeSheet()">Готово</button></h3><div class="muted" style="margin-bottom:8px">Стрелками меняйте порядок, 👁 — показывать или скрыть раздел. Скрытый раздел вернуть можно здесь же.</div>'+keys.map((k,j)=>'<div class="card res arr'+(H.includes(k)?' off':'')+'"><div class="t"><b>'+esc(k)+'</b>'+(H.includes(k)?'<small>скрыто</small>':'')+'</div><button class="pm" onclick="secMove(\''+tab+'\','+j+',-1)"'+(j?'':' disabled')+'>↑</button><button class="pm" onclick="secMove(\''+tab+'\','+j+',1)"'+(j<keys.length-1?'':' disabled')+'>↓</button><button class="pm" onclick="secHide(\''+tab+'\','+j+')">'+(H.includes(k)?'🙈':'👁')+'</button></div>').join('')+'<button class="btn" style="width:100%;margin-top:10px" onclick="delete C.ui.secOrd[\''+tab+'\'];delete C.ui.secHide[\''+tab+'\'];save();render();arrangeSecs(\''+tab+'\')">Сбросить</button>'); }
function secKeys(tab){ return [...$(tab).querySelectorAll('h2[data-k]')].map(h=>h.dataset.k); }
function secMove(tab,j,dl){ const L=secKeys(tab), H=C.ui.secHide?.[tab]||[]; const V=L.filter(k=>!H.includes(k)).concat(L.filter(k=>H.includes(k))); const k=j+dl; [V[j],V[k]]=[V[k],V[j]]; (C.ui.secOrd=C.ui.secOrd||{})[tab]=V; save(); render(); const y=$('sheet').scrollTop; arrangeSecs(tab); $('sheet').scrollTop=y; }
function secHide(tab,j){ const L=secKeys(tab); const t=L[j]; const H=(C.ui.secHide=C.ui.secHide||{})[tab]=C.ui.secHide[tab]||[]; const i=H.indexOf(t); i<0?H.push(t):H.splice(i,1); (C.ui.secOrd=C.ui.secOrd||{})[tab]=L; save(); render(); const y=$('sheet').scrollTop; arrangeSecs(tab); $('sheet').scrollTop=y; }
const _applyCollapse=applyCollapse; applyCollapse=function(){ if(C){ ['tab-fight','tab-magic','tab-feats','tab-items','tab-char'].forEach(t=>{ try{ if(!$(t).querySelector(':scope>button.secbtn')) secOrder(t); }catch(e){} }); } _applyCollapse(); };
const _luRender=luRender; luRender=function(){ _luRender(); $('sheet').classList.add('lock'); };

/* ---------- набор заклинаний: сколько можно, доступные круги, фильтр по классу ---------- */
function maxCircle(){ const k=Object.keys(slots()).map(Number); return k.length?Math.max(...k):0; }
function spellQuota(){ const st=spellState(), K=cls(), L=clsLvl(), mc=maxCircle(); const book=(C.lss.spells?.book||[]).map(spell).filter(s=>s.l>0).length;
  const row=(t,have,lim,hint)=>'<div class="quota'+(lim!=null&&have>lim?' over':lim!=null&&have===lim?' full':'')+'"><span>'+t+'</span><b>'+have+(lim!=null?' / '+lim:'')+'</b>'+(hint?'<small>'+hint+'</small>':'')+'</div>';
  let h='<div class="quotas">';
  if(st.cLim!=null) h+=row('Заговоры',st.cCount,st.cLim+(C.ui.extraCantrips||0),'творятся без ячеек сколько угодно; число растёт на 4 и 10 уровнях');
  else if(st.cantrips.length) h+=row('Заговоры',st.cantrips.length,null,'все даны видом, предысторией или чертой — в лимит класса не входят');
  if(K==='wizard') h+=row('В книге заклинаний',book,6+2*(L-1),'на 1 уровне 6, затем +2 с каждым уровнем (можно и больше — найденные свитки и книги)');
  if(st.lim!=null) h+=row(K==='wizard'?'Подготовлено из книги':'Подготовлено',st.counted,st.lim,'заклинания 1+ круга, которые вы можете творить сегодня; '+(['wizard','cleric','druid'].includes(K)?'меняются после долгого отдыха':'меняются при повышении уровня (одно — после долгого отдыха)'));
  h+=row('Доступные круги',mc?'1–'+mc:'нет ячеек',null,mc?'выше '+mc+' круга вы пока творить не можете — они откроются с уровнем':'');
  return h+'</div>'; }
const _openSpellEdit=openSpellEdit; openSpellEdit=function(){ if(!C) return; _openSpellEdit(); const h=$('sheetBody').querySelector('h3'); const old=$('sheetBody').querySelector('.limit'); if(old) old.remove(); h.insertAdjacentHTML('afterend',spellQuota()); };
PK.cls=PK.cls||'mine'; PK.closed=PK.closed||{};
openPicker=function(){ if(PK.l==='all'||PK.l==null) PK.l='avail'; const K=cls();
  openSheet('<h3>Справочник'+(isWiz()?' → книга':'')+' <button class="done" onclick="openSpellEdit()">Готово</button></h3><input id="pq" placeholder="название по-русски или по-английски" style="width:100%" value="'+esc(PK.q)+'" oninput="PK.q=this.value;pickList()"><div id="pqt"></div>'+
   '<div class="grid2" style="margin:8px 0"><select onchange="PK.cls=this.value;pickList()"><option value="mine"'+(PK.cls==='mine'?' selected':'')+'>Класс: '+(CLASS_RU[K]||'мой')+'</option>'+Object.keys(CLASS_RU).filter(k=>k!==K).map(k=>'<option value="'+k+'"'+(PK.cls===k?' selected':'')+'>Класс: '+CLASS_RU[k]+'</option>').join('')+'<option value="all"'+(PK.cls==='all'?' selected':'')+'>Все классы</option></select>'+
   '<select onchange="PK.l=this.value;pickList()"><option value="avail"'+(PK.l==='avail'?' selected':'')+'>Доступные мне круги</option><option value="any"'+(PK.l==='any'?' selected':'')+'>Все круги</option>'+[0,1,2,3,4,5,6,7,8,9].map(l=>'<option value="'+l+'"'+(String(PK.l)===String(l)?' selected':'')+'>'+(l?l+' круг':'Заговоры')+'</option>').join('')+'</select></div><select style="width:100%;margin-bottom:8px" onchange="PK.src=this.value;pickList()">'+[['dnd','Источник: официальные D&D'],['*','Источник: все (вкл. не D&D)'],['phb','Книга игрока (PHB/SRD 2024)'],['FRHoF','Герои Забытых королевств'],['EFA','Эберрон: Кузница изобретателя'],['AU','Arcana Unleashed (не официальная)'],['WoW','World of Warcraft (не D&D)'],['HB','Свои']].map(([v,t])=>'<option value="'+v+'"'+((PK.src||'dnd')===v?' selected':'')+'>'+t+'</option>').join('')+'</select><div id="plist" class="pick"></div>'); pickList(); };
pickList=function(){ const S=C.lss.spells=C.lss.spells||{}; const have=new Set(isWiz()?(S.book||[]):[...(S.prepared||[]),...(mcWizOn()&&PK.cls==='wizard'?(S.book||[]):[])]); const q=PK.q.trim().toLowerCase(); const K=PK.cls==='mine'?(luThird(cls())?'wizard':cls()):PK.cls, mc=maxCircle();
  const okL=s=>PK.l==='any'?true:PK.l==='avail'?(s.l===0||s.l<=mc):s.l==+PK.l;
  let L=Object.values(CAT).map(fromLss).filter(s=>(K==='all'||!K||s.cls.includes(K))&&okL(s)&&srcOk(s)&&(!q||(s.n+' '+s.en+' '+pkNamed(s.en)).toLowerCase().includes(q))).sort((a,b)=>a.l-b.l||a.n.localeCompare(b.n,'ru'));
  const st=spellState(); $('pqt').innerHTML='<div class="muted" style="font-size:12px;margin-top:6px">'+(st.cLim!=null?'Заговоров: <b>'+st.cCount+' / '+(st.cLim+(C.ui.extraCantrips||0))+'</b> · ':'')+(isWiz()?'В книге: <b>'+(S.book||[]).map(spell).filter(s=>s.l>0).length+' / '+(6+2*(lvl()-1))+'</b> · ':st.lim!=null?'Подготовлено: <b>'+st.counted+' / '+st.lim+'</b> · ':'')+'Круги: до '+(mc||'—')+'</div>';
  PK.open=PK.open||{}; const groups={}; L.forEach(s=>(groups[s.l]=groups[s.l]||[]).push(s)); const GM=alwaysMap();
  $('plist').innerHTML=Object.keys(groups).map(Number).sort((a,b)=>a-b).map(l=>{ const g=groups[l], cl=q?false:(PK.closed[l]??(l>mc&&l!==0)); const n=g.filter(s=>have.has(s.id)||GM[s.id]).length;
    return '<button class="lvsep lvbtn" onclick="PK.closed['+l+']=!'+cl+';pickList()"><span>'+(cl?'▸ ':'▾ ')+(l===0?'Заговоры':l+' круг')+(l>mc&&l!==0?' (пока недоступен)':'')+'</span><span>'+(n?'выбрано '+n+' · ':'')+g.length+'</span></button>'+(cl?'':g.slice(0,400).map(s=>{ const al=GM[s.id], on=have.has(s.id)||!!al, op=PK.open[s.id];
      return '<div class="pkrow'+(on?' on':'')+(al?' alw':'')+(op?' op':'')+'"><button class="pkbox" '+(al?'disabled title="Уже есть всегда — '+esc(al)+'"':'onclick="togglePick(\''+s.id+'\')"')+' aria-label="Добавить"><span>'+(al?'🔒':on?'✔':'')+'</span></button><button class="pkbody" onclick="pkOpen(\''+s.id+'\')"><b>'+esc(s.n)+(s.c?' <span class="mk c">К</span>':'')+(s.rit?' <span class="mk r">Р</span>':'')+'</b><small>'+(s.l?s.l+' круг':'заговор')+' · '+esc(s.sch)+' · '+esc(s.en)+' · '+esc(srcRu(s.src))+(al?'<br><span style="color:var(--accent)">всегда — '+esc(al)+' · не входит в лимит</span>':'')+'</small>'+(op?'<div class="pkdesc">'+spellInfo(s)+'</div>':'')+'</button></div>'; }).join('')); }).join('')||'<div class="empty">Ничего не найдено</div>'; };

/* ---------- Заклинания «всегда» (вид, родословная, черта, подкласс, предыстория, воззвание) нельзя выбрать повторно ---------- */
function alwaysMap(){ const S=C?.lss?.spells||{}, m={}; (S.granted||[]).forEach(g=>{ if(!g||!g.id) return; const src=String(g.source||''); m[g.id]=src==='manual'?'закреплено вручную':src.replace(/^srd-2024:/,'').replace(/^(sub|cls|sp|lin|feat|bg):/,'')||'постоянно'; }); return m; }
(function(){ const _tp=togglePick; togglePick=function(id){ const al=alwaysMap()[id]; if(al&&!(isWiz()?C.lss.spells.book||[]:C.lss.spells.prepared||[]).includes(id)){ toast('«'+esc(spell(id)?.n||'')+'» уже есть всегда ('+esc(al)+') — повторно выбирать не нужно, в лимит не входит'); return; } return _tp.apply(this,arguments); }; })();
/* выбранное вручную, которое потом стало «всегда» (смена подкласса, черта и т. п.) */
function spDupes(){ const S=C?.lss?.spells||{}; const G=new Set((S.granted||[]).filter(g=>g.source!=='manual').map(g=>g.id)); return [...new Set([...(S.prepared||[]),...(S.book||[])])].filter(id=>G.has(id)); }
function spDupHtml(){ const D=spDupes(); if(!D.length) return ''; const M=alwaysMap();
  return '<div class="card textcard over" id="spdup">⚠ Уже даются всегда, но выбраны ещё и вручную (занимают место в лимите): '+D.map(id=>'<b>'+esc(spell(id)?.n||id)+'</b> <span class="muted">('+esc(M[id])+')</span>').join(', ')+'.<br><button class="btn pri" style="margin-top:6px" onclick="spDupFix()">Убрать из выбранных и выбрать другие</button></div>'; }
function spDupFix(){ const S=C.lss.spells, D=new Set(spDupes()); S.prepared=(S.prepared||[]).filter(x=>!D.has(x)); S.book=(S.book||[]).filter(x=>!D.has(x)); save(); renderFight(); renderMagic(); applyCollapse(); toast('Освобождено мест: '+D.size+' — выберите другие'); openSpellEdit(); }
(function(){ const _o=openSpellEdit; openSpellEdit=function(){ _o.apply(this,arguments); try{ const h=spDupHtml(); const hd=$('sheetBody')?.querySelector('h3'); if(h&&hd) hd.insertAdjacentHTML('afterend',h); }catch(e){} }; })();
function spDupToast(){ try{ if(C&&spDupes().length) toast('⚠ Часть выбранных заклинаний теперь даётся всегда — откройте «Набор заклинаний», чтобы заменить их'); }catch(e){} }
['luApply','miSave','landSet','blkSave'].forEach(n=>{ const f=window[n]; if(typeof f!=='function') return; window[n]=function(){ const before=C?spDupes().length:0; const r=f.apply(this,arguments); if(C&&spDupes().length>before) setTimeout(spDupToast,700); return r; }; });

/* ---------- Сырая разметка Foundry в текстах (&Reference[..]{X}, @UUID[..]{X}, [[/r ..]], [[/check ..]], [[/save ..]], [[/damage ..]], @item.level) → понятный текст; состояния и термины — нажимаемые ---------- */
const REF_TERM={charmed:'Очарованный',frightened:'Испуганный',invisible:'Невидимый',poisoned:'Отравленный',prone:'Опрокинутый',restrained:'Опутанный',incapacitated:'Недееспособный',grappled:'Схваченный',blinded:'Ослеплённый',deafened:'Оглохший',paralyzed:'Парализованный',petrified:'Окаменевший',stunned:'Ошеломлённый',unconscious:'Бессознательный',exhaustion:'Истощение',truesight:'Истинное зрение',blindsight:'Слепое зрение',darkvision:'Тёмное зрение',tremorsense:'Чувство вибрации',difficultterrain:'Труднопроходимая местность',heavilyobscured:'Сильно заслонённая местность',lightlyobscured:'Слабо заслонённая местность',concentration:'Концентрация',bloodied:'Ранен',cover:'Укрытие'};
const RAB={str:'Силы',dex:'Ловкости',con:'Телосложения',int:'Интеллекта',wis:'Мудрости',cha:'Харизмы'};
const RSK={acr:'Акробатика',ani:'Уход за животными',arc:'Магия',ath:'Атлетика',dec:'Обман',his:'История',ins:'Проницательность',itm:'Запугивание',inv:'Анализ',med:'Медицина',nat:'Природа',prc:'Восприятие',prf:'Выступление',per:'Убеждение',rel:'Религия',slt:'Ловкость рук',ste:'Скрытность',sur:'Выживание'};
const RDT={acid:'кислотой',cold:'холодом',fire:'огнём',lightning:'электричеством',poison:'ядом',piercing:'колющий',bludgeoning:'дробящий',slashing:'рубящий',necrotic:'некротической энергией',radiant:'излучением',psychic:'психической энергией',thunder:'звуком',force:'силовым полем'};
const FV_CACHE=new Map();
function fvDice(f){ return String(f).replace(/&lt;|&gt;|<|>/g,'').replace(/cs=?\d*/g,'').replace(/#.*$/,'').replace(/\b(\d*)d(\d+)/g,(m,a,b)=>(a||'')+'к'+b).replace(/\*/g,'×').replace(/@item\.level/g,'круг ячейки').trim(); }
function fvArgs(s){ const o={}; String(s).replace(/(\w+)=(\S+)/g,(m,k,v)=>{ o[k]=v; }); return o; }
function fvClean(h){ h=String(h||''); if(!/Reference\[|\[\[|@UUID\[|@Compendium\[|@item\.|@attributes\./.test(h)) return h; if(FV_CACHE.has(h)) return FV_CACHE.get(h); const src=h;
  const term=(key,label)=>{ const k=String(key||'').split(/\s+/)[0].toLowerCase(); const t=REF_TERM[k]||label.replace(/<[^>]+>/g,'').trim(); return '<span class="cref" data-t="'+esc(t)+'" onclick="event.stopPropagation();termPop(this)">'+label.replace(/<[^>]+>/g,'').replace(/^(?:[Нн]очно|Тёмно)(е|го|му|м) зрени/,(m0,e)=>'тёмно'+e+' зрени')+'</span>'; }; /* LSS «Ночное зрение» → термин «тёмное зрение» */
  h=h.replace(/&(?:amp;)?Reference\[([^\]]*)\]\{([\s\S]*?)\}/g,(m,k,l)=>term(k,l));
  h=h.replace(/&(?:amp;)?Reference\[([^\]]*)\]/g,(m,k)=>{ const t=REF_TERM[k.split(/\s+/)[0].toLowerCase()]||k; return term(k,t); });
  h=h.replace(/@(?:UUID|Compendium)\[[^\]]*\]\{([\s\S]*?)\}/g,(m,l)=>'<i>'+l.replace(/<[^>]+>/g,'')+'</i>').replace(/@(?:UUID|Compendium)\[([^\]]*)\]/g,(m,k)=>'<i>'+esc(k.split('.').pop())+'</i>');
  h=h.replace(/\[\[\/(check|skill|save|r|roll|damage)\s*([^\]]*)\]\](?:\{([^}]*)\})?/g,(m,cmd,a,l)=>{ const A=fvArgs(a);
    if(cmd==='check'||cmd==='skill'){ const ab=RAB[A.ability], sk=RSK[A.skill]; return 'проверку '+(ab||'')+(sk?' ('+sk+')':'')+(A.dc?(/@attributes\.spell\.dc/.test(A.dc)?' против Сл ваших заклинаний':' Сл '+A.dc):''); }
    if(cmd==='save') return 'спасбросок '+(RAB[A.ability]||'')+(A.dc?(/@attributes\.spell\.dc/.test(A.dc)?' против Сл ваших заклинаний':' Сл '+A.dc):'');
    if(cmd==='damage'){ if(l) return l; const f=a.replace(/\w+=\S+/g,'').trim(); return fvDice(f)+(A.type&&RDT[A.type]?' урона '+RDT[A.type]:' урона'); }
    const f=fvDice(a); if(l&&/%/.test(l)) return l; return f+(l?' '+l.trim():''); });
  h=h.replace(/\[\[@item\.level\s*-\s*(\d+)\]\]/g,'(круг ячейки − $1)').replace(/\[\[([^\]]*)\]\]/g,(m,x)=>fvDice(x.replace(/^\//,'')));
  h=h.replace(/@item\.level/g,'круг ячейки').replace(/@attributes\.spell\.dc/g,'Сл ваших заклинаний');
  if(FV_CACHE.size>3000) FV_CACHE.clear(); FV_CACHE.set(src,h); return h; }
(function(){ const _fl=fromLss; fromLss=function(o){ const s=_fl.apply(this,arguments); if(s&&s.html) s.html=fvClean(s.html); return s; }; })();
/* всё, что появляется в листах (справочник, каталог, бестиарий) — тоже чистится */
(function(){ const fix=n=>{ if(n.nodeType!==1) return; const t=n.innerHTML; if(/Reference\[|\[\[\/|\[\[@|@UUID\[|@Compendium\[/.test(t)){ const c=fvClean(t); if(c!==t) n.innerHTML=c; } };
  const start=()=>{ const b=document.getElementById('sheetBody'); if(!b) return; new MutationObserver(ms=>{ for(const m of ms) m.addedNodes.forEach(fix); }).observe(b,{childList:true,subtree:true}); fix(b); };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start(); })();
/* всплывающая подсказка термина: что это значит + переход в справочник */
function termPop(el){ document.getElementById('tpop')?.remove(); const q=el.dataset.t; const e=typeof infoFind==='function'?infoFind(q):null; const c=CONDS.find(x=>x[0]===q);
  const txt=c&&(!e||c[1].length>e.sh.length)?c[1]:(e?e.sh:'');
  const d=document.createElement('div'); d.id='tpop'; d.className='tpop'; d.innerHTML='<b>'+esc(e?e.t:q)+'</b>'+(txt?'<div>'+esc(txt.length>300?txt.slice(0,300)+'…':txt)+'</div>':'<div class="muted">Подробнее — в справочнике</div>')+'<button class="btn" data-q="'+esc(e?e.t:q)+'" onclick="document.getElementById(\'tpop\')?.remove();refGo(this.dataset.q)">📖 В справочнике</button>';
  document.body.appendChild(d); const r=el.getBoundingClientRect(), W=Math.min(320,innerWidth-24); d.style.width=W+'px'; d.style.left=Math.max(12,Math.min(innerWidth-W-12,r.left))+'px';
  const h=d.offsetHeight; d.style.top=(r.bottom+6+h<innerHeight?r.bottom+6:Math.max(8,r.top-h-6))+'px';
  setTimeout(()=>document.addEventListener('click',function z(ev){ if(!d.contains(ev.target)){ d.remove(); document.removeEventListener('click',z,true); } },true),0); }

/* F7-5: источник заклинания в списке выбора и фильтр по источнику */
function srcRu(src){ const b=String(src||'').split(' ')[0]; return ({PHB:'Книга игрока',SRD:'Книга игрока',FRHoF:'Герои Забытых королевств',WoW:'World of Warcraft — не D&D',EFA:'Эберрон: Кузница изобретателя',XGE:'Руководство Занатара (2014) — нет в PHB 2024',AU:'Arcana Unleashed — не официальная D&D',HB:'своё'})[b]||b||'—'; }
/* Р, круг 4 (п. 8): по умолчанию — только официальные D&D (PHB/SRD 2024 и книги WotC); «Все» и отдельные источники — явным выбором */
const SRC_OFF=['PHB','SRD','FRHoF','EFA','XGE']; // XGE — официальная книга WotC (2014), в карточке помечено «нет в PHB 2024»
function srcOk(s){ const f=PK.src||'dnd'; if(f==='*') return true; const b=String(s.src||'').split(' ')[0]; if(f==='dnd') return !b||SRC_OFF.includes(b); return f==='phb'?(b==='PHB'||b==='SRD'):b===f; }
/* условие срабатывания реакции (activation.condition) — в карточке заклинания */
(function(){ const _fl=fromLss; fromLss=function(o){ const s=_fl.apply(this,arguments); const c=o?.system?.activation?.condition; if(s&&c&&String(c).trim()) s.cond=String(c).trim(); return s; };
  const _si=spellInfo; spellInfo=function(s){ let h=_si.apply(this,arguments); if(s&&s.cond){ const t=/^реакц/i.test(s.cond)?s.cond.charAt(0).toUpperCase()+s.cond.slice(1):'Реакция: '+s.cond; h=h.replace('</div>','</div><div><b>'+esc(t)+'</b></div>'); } return h; }; })();

/* Р, круг 4: книга заклинаний волшебника вторым классом — как у основного: заклинания 1+ круга из списка волшебника идут в книгу, готовятся отдельно */
function mcWizOn(){ return !!C&&!isWiz()&&typeof lvOf==='function'&&lvOf('wizard')>0; }
function mcBookLim(){ const L=lvOf('wizard'); return 6+2*(L-1); }
(function(){ const _tp=togglePick; togglePick=function(id){ const s=spell(id); if(mcWizOn()&&PK.cls==='wizard'&&s&&s.l>0&&!alwaysMap()[id]){ const S=C.lss.spells; S.book=S.book||[]; const i=S.book.indexOf(id);
    if(i<0){ S.book.push(id); const n=S.book.map(spell).filter(x=>x&&x.l>0&&(x.cls||[]).includes('wizard')).length; if(n>mcBookLim()) toast('⚠ В книге '+n+' из '+mcBookLim()+' (волшебник '+lvOf('wizard')+' ур.) — это предупреждение, не запрет'); }
    else { S.book.splice(i,1); S.prepared=(S.prepared||[]).filter(x=>x!==id); }
    save(); renderFight(); renderMagic(); applyCollapse(); if($('plist')){ const y=$('sheet').scrollTop; pickList(); $('sheet').scrollTop=y; } return; } return _tp.apply(this,arguments); }; })();
(function(){ const _pl=pickList; pickList=function(){ const r=_pl.apply(this,arguments); try{ if((PK.src||'dnd')==='dnd'){ const q=String(PK.q||'').toLowerCase().trim(), K=PK.cls==='mine'?(luThird(cls())?'wizard':cls()):PK.cls; const n=Object.values(CAT).map(fromLss).filter(s=>!srcOk(s)&&(K==='all'||!K||(s.cls||[]).includes(K))&&(!q||(s.n+' '+s.en).toLowerCase().includes(q))).length; const b=$('plist'); if(n&&b) b.insertAdjacentHTML('beforeend','<div class="note">Ещё '+n+' из неофициальных источников (World of Warcraft, Arcana Unleashed и др.) скрыто — выберите «Источник: все» вверху.</div>'); } }catch(e){} return r; }; })();

/* К, круг 10: поиск в окне выбора заклинаний и по именным названиям (Леомунд, Тензер, Отилюк…) — таблица window.CAT_NAMED из catalog.js */
function pkNamed(en){ const N=window.CAT_NAMED; if(!N) return ''; const k=String(en||'').toLowerCase().replace(/[’`]/g,"'").trim(); return (N[k]||[]).join(' '); }
/* F11-3: бонусы удалённой черты/умения удаляются из данных (а не только перестают действовать) — иначе уходят в LSS-экспорт */
function bnFeatBlocks(){ const T=C.d.text||{}, out=[]; ['feats','features','traits'].forEach(k=>(T[k]?.value?.data?.content||[]).forEach(x=>{ const t=typeof plainInl==='function'?plainInl(x?.content?.find(c=>c.type==='spoilerSummary')||x?.content?.[0]||{}):''; if(t) out.push(t); })); return out; }
(function(){ const _d=blkDel; blkDel=function(key,i){ const n0=docData(key).content.length; const t=plainInl(docData(key).content[i]?.content?.find(c=>c.type==='spoilerSummary')||{}); const r=_d.apply(this,arguments);
  if(docData(key).content.length<n0&&['feats','features','traits'].includes(key)){ const before=(C.d.bonuses||[]).length; C.d.bonuses=(C.d.bonuses||[]).filter(b=>{ const L=String(b.source?.label||''); if(!L) return true; if(b.source?.kind==='feat') return !featGone(b); if(t&&(t===L||t.startsWith(L+' ')||t.startsWith(L+'('))&&!bnFeatBlocks().some(x=>x===L||x.startsWith(L+' ')||x.startsWith(L+'('))) return false; return true; }); if(C.d.bonuses.length!==before){ save(); render(); } } return r; }; })();
(function(){ const _l=lssData; lssData=function(){ const d=_l.apply(this,arguments); try{ if(Array.isArray(d.bonuses)) d.bonuses=d.bonuses.filter(b=>!(b.source?.kind==='feat'&&featGone(b))); Object.values(d.resources||{}).forEach(r=>{ if(r&&typeof r==='object'){ if(r.srOne&&r.shortRestRegain==null) r.shortRestRegain='1'; delete r.srOne; } }); /* F12-3: служебный srOne не выгружается; +1 за короткий отдых сохраняется в shortRestRegain */ }catch(e){} return d; }; })();

/* F13-1/F13-2: при удалении черты — снять всё, что она дала (lfUndo в levelup.js) */
(function(){ const _d=blkDel; blkDel=function(key,i){ const isF=['feats','features','traits'].includes(key); const t0=isF?plainInl(docData(key).content[i]?.content?.find(c=>c.type==='spoilerSummary')||{}):''; const n=isF?(featKnown(t0)||''):''; const n0=docData(key).content.length;
  const fid=isF?docData(key).content[i]?.attrs?.fxId:null, FX=C.ui.featFx||{}; const fk=n?(fid&&FX[fid]?fid:(FX[n]?n:null)):null; const fx=fk?FX[fk]:null; const r=_d.apply(this,arguments);
  if(n&&docData(key).content.length<n0&&(fx||!luHasFeat(n))){ const u=lfUndo(n,fk); save(); render(); if(u.done.length||u.manual.length) setTimeout(()=>toast('Черта «'+esc(n)+'» снята'+(u.done.length?': '+esc(u.done.join(', ')):'')+(u.manual.length?'<br>⚠ '+esc(u.manual.join('; ')):'')),700); }
  return r; }; })();

/* круг 6 (levelup.js todo*): напоминание и у самой черты на листе */
(function(){ const _b=blkExtra; blkExtra=function(t){ let h=_b.apply(this,arguments)||''; try{ const x=todoList().find(z=>z.k==='multi'&&String(t||'').trim().startsWith(z.n)); if(x) h+=todoBtn(x).replace('margin:6px 6px 0 0','margin:6px 0'); }catch(e){} return h; }; })();

/* F16-2 (круг 7): данные приложения, которых нет в формате LSS (мультикласс C.ui.mc, ячейки договора, кости хитов по классам и др.),
   выгружаются в data.appSheet — отдельный ключ, который LSS не использует; при импорте восстанавливаются. Основные поля LSS (класс, уровень) не меняются.
   Ключи сортируются — повторный экспорт своего экспорта совпадает байт в байт. */
/* armor не переносится: lssData уже пишет его в родные поля LSS (vitality.ac/shield) */
const APP_UI_KEYS=['agon','ammo','custom','extraCantrips','featFx','featSpd','fx','goals','hdUsed','journal','landType','lineage','loot','mc','miAutoShown','natRecUsed','notes','ovr','pactUsed','pets','pins','resMan','slotsUsed','spdOff','spellOv','todo','treasure','wAtk','wProfX','wild'];
function appSheetOut(u){ const o={}; APP_UI_KEYS.forEach(k=>{ const v=u?.[k]; if(v===undefined||v===null) return; if(Array.isArray(v)&&!v.length&&k!=='mc') return; if(typeof v==='object'&&!Array.isArray(v)&&!Object.keys(v).length) return; if(v==='') return; if(k==='wild'&&!(v.forms||[]).length&&v.form==null&&!v.used&&Object.keys(v).every(x=>['forms','form','used'].includes(x))) return; /* круг 13: пустое состояние «Дикого облика» не пишется — экспорт примеров байт в байт */ o[k]=JSON.parse(JSON.stringify(v)); }); return o; }
(function(){ const _l=lssData; lssData=function(){ const d=_l.apply(this,arguments); try{ delete d.appSheet; const ui=appSheetOut(C.ui||{}); if(Object.keys(ui).length) d.appSheet={app:'dnd-sheet',v:1,ui}; }catch(e){ console.warn('appSheet',e); } return d; }; })();
(function(){ const _i=importLss; importLss=function(obj){ const c=_i.apply(this,arguments); try{ const A=c.d&&c.d.appSheet; if(A&&A.app==='dnd-sheet'&&A.ui&&typeof A.ui==='object'){ const ui={}; APP_UI_KEYS.forEach(k=>{ if(A.ui[k]!==undefined) ui[k]=JSON.parse(JSON.stringify(A.ui[k])); }); Object.assign(c.ui,ui); /* блоки, которые lssData строит из этих данных, убираются из текста — при экспорте они создаются заново (без двойного учёта веса и заметок) */ const drop=(key,bid)=>{ const D=c.d.text?.[key]?.value?.data; if(D&&Array.isArray(D.content)) D.content=D.content.filter(n=>n?.attrs?.blockId!==bid); }; if(ui.loot) drop('equipment','app-loot'); if(ui.journal) drop('notes-1','app-journal'); if(ui.goals) drop('notes-1','app-goals'); if(ui.notes) drop('notes-1','app-notes'); Object.defineProperty(c,'appUi',{value:ui,enumerable:false,configurable:true}); } }catch(e){ console.warn('appSheet',e); } return c; }; })();

/* ---------- круг 11, п.1: потраченные ячейки в формате LSS — data.spells["level-N-slot-i"]={isChecked}, договор — data.spellsPact ----------
   импорт: число отмеченных → C.ui.slotsUsed[N] (договор при мультиклассе → C.ui.pactUsed; у чистого колдуна — slotsUsed);
   экспорт: ключи пишутся только для кругов, где ячейки потрачены или ключи уже были, остальное (slots-N и пр.) не трогается — без изменений data совпадает байт в байт */
const LSS_SLOT_RE=/^level-(\d+)-slot-(\d+)$/;
function lssSlotsRead(o){ const r={}; Object.keys(o||{}).forEach(k=>{ const m=k.match(LSS_SLOT_RE); if(m&&o[k]&&o[k].isChecked) r[m[1]]=(r[m[1]]||0)+1; }); return r; }
function lssSlotsHas(o){ return Object.keys(o||{}).some(k=>LSS_SLOT_RE.test(k)); }
function lssSlotsWrite(o,used,tot){ if(!o||typeof o!=='object') return; const ex={}; Object.keys(o).forEach(k=>{ const m=k.match(LSS_SLOT_RE); if(m) ex[m[1]]=Math.max(ex[m[1]]||0,+m[2]+1); });
  const lv=new Set([...Object.keys(ex),...Object.keys(used||{}).filter(k=>+used[k]>0)]);
  lv.forEach(N=>{ const u=+(used||{})[N]||0, n=Math.max(ex[N]||0,u>0?Math.max(u,+(tot||{})[N]||0):0); for(let i=0;i<n;i++){ const k='level-'+N+'-slot-'+i; const v=i<u; if(o[k]&&typeof o[k]==='object'){ if(o[k].isChecked!==v) o[k].isChecked=v; } else o[k]={isChecked:v}; } }); }
(function(){ const _l=lssData; lssData=function(){ const d=_l.apply(this,arguments); try{ const u=C.ui||{}; const pureWl=cls()==='warlock'&&!(u.mc||[]).length; const split=typeof pactSplit==='function'&&pactSplit();
    let tot={}; try{ tot=slots(); }catch(e){}
    if(pureWl){ if(d.spellsPact||Object.keys(u.slotsUsed||{}).some(k=>u.slotsUsed[k]>0)){ d.spellsPact=d.spellsPact||{}; lssSlotsWrite(d.spellsPact,u.slotsUsed,tot); } if(d.spells) lssSlotsWrite(d.spells,{},{}); }
    else { if(!d.spells&&Object.keys(u.slotsUsed||{}).some(k=>u.slotsUsed[k]>0)) d.spells={}; if(d.spells) lssSlotsWrite(d.spells,u.slotsUsed,split&&typeof luSlots==='function'?{}:tot); if(split||d.spellsPact) { if(split&&Object.keys(u.pactUsed||{}).some(k=>u.pactUsed[k]>0)) d.spellsPact=d.spellsPact||{}; if(d.spellsPact) lssSlotsWrite(d.spellsPact,split?u.pactUsed:{},{}); } }
    if(d.appSheet){ const A=d.appSheet; delete d.appSheet; d.appSheet=A; } /* appSheet всегда последним — порядок ключей стабилен */
  }catch(e){ console.warn('lss slots',e); } return d; }; })();
(function(){ const _i=importLss; importLss=function(obj){ const c=_i.apply(this,arguments); try{ const d=c.d||{}; if(lssSlotsHas(d.spells)||lssSlotsHas(d.spellsPact)){ const s=lssSlotsRead(d.spells), p=lssSlotsRead(d.spellsPact); const mc=(c.appUi&&c.appUi.mc)||c.ui.mc||[]; const pureWl=d.info?.charClass?.id==='warlock'&&!mc.length;
    let su=s, pu={}; if(pureWl){ su={...s}; Object.keys(p).forEach(k=>su[k]=Math.max(su[k]||0,p[k])); } else pu=p;
    c.ui.slotsUsed=su; if(Object.keys(pu).length||c.ui.pactUsed) c.ui.pactUsed=pu;
    if(c.appUi){ c.appUi.slotsUsed=su; if(Object.keys(pu).length) c.appUi.pactUsed=pu; else delete c.appUi.pactUsed; } else Object.defineProperty(c,'appUi',{value:Object.assign({slotsUsed:su},Object.keys(pu).length?{pactUsed:pu}:{}),enumerable:false,configurable:true}); } }catch(e){ console.warn('lss slots',e); } return c; }; })();

/* круг 11, п.1 (дополнение): состояния LSS — data.conditions (массив англ. ключей, только явно наложенные), истощение — data.exhaustion */
const CND_LSS={blinded:'Ослеплённый',charmed:'Очарованный',deafened:'Оглохший',frightened:'Испуганный',grappled:'Схваченный',incapacitated:'Недееспособный',invisible:'Невидимый',paralyzed:'Парализованный',petrified:'Окаменевший',poisoned:'Отравленный',prone:'Опрокинутый',restrained:'Опутанный',stunned:'Ошеломлённый',unconscious:'Бессознательный'};
function cndFromLss(c){ const arr=c.d&&c.d.conditions; if(!Array.isArray(arr)||!arr.length) return; const fx=c.ui.fx=c.ui.fx||[];
  arr.forEach(k=>{ const n=CND_LSS[k]; if(!n||fx.some(f=>f[0]===n)) return; const x=(typeof CONDS!=='undefined'?CONDS:[]).find(y=>y[0]===n); fx.push([n,x?x[1]:'','cond']); }); }
(function(){ const _imp=importLss; importLss=function(obj){ const c=_imp.apply(this,arguments); try{ if(c&&c.d){ cndFromLss(c); if(c.appUi&&c.ui.fx) c.appUi.fx=c.ui.fx; } }catch(e){} return c; }; })();
(function(){ const _ld=lssData; lssData=function(){ const d=_ld.apply(this,arguments); try{ const u=C.ui||{}, orig=C.d||{};
    if(!('exhaustion' in orig)&&!u.exh) delete d.exhaustion;
    const on=new Set((u.fx||[]).filter(f=>f[2]==='cond'||CONDS.some(y=>y[0]===f[0])).map(f=>f[0]).concat((u.fx||[]).flatMap(f=>(typeof FX_ALIAS!=='undefined'&&FX_ALIAS[f[0]]||[]).filter(n=>CONDS.some(y=>y[0]===n))))); /* круг 21, F28-4: Невидимость/Зелье невидимости → invisible */
    const src=Array.isArray(orig.conditions)?orig.conditions:null; const out=[];
    (src||[]).forEach(k=>{ const n=CND_LSS[k]; if(!n||on.has(n)) out.push(k); });
    Object.keys(CND_LSS).forEach(k=>{ if(on.has(CND_LSS[k])&&!out.includes(k)) out.push(k); });
    if(src||out.length){ if(src&&src.length===out.length&&src.every((k,i)=>k===out[i])) d.conditions=src.slice(); else d.conditions=out; }
    if('appSheet' in d){ const A=d.appSheet; delete d.appSheet; d.appSheet=A; } }catch(e){} return d; }; })();

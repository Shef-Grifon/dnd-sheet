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
/* блок-спойлер: со встроенным счётчиком ресурса и подсказками */
blk=function(n,key,i){ const sum=n.content?.find(c=>c.type==='spoilerSummary'), con=n.content?.find(c=>c.type==='spoilerContent'); const body=(con?.content||[]).map(node).join(''); const lab=n.attrs?.sourceLabel; const ttl=plainInl(sum||{});
  const r=resFor(ttl), chips=abilChips(plain(con||{}));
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

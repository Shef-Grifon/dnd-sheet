/* «Владения и языки»: выбор из списков (как в LSS), связь с доспехами/оружием/инструментами.
   Доспехи и оружие — бонусы LSS prof.armor-* / prof.weapon-* (щиты = prof.armor-label);
   инструменты и языки — текст раздела «Владения и языки» (в формате LSS: спойлеры «Языки»/«Инструменты» или строки «Инструменты: …», «Языки: …»). */
const PF_AR=[['armor-light','Лёгкие доспехи'],['armor-medium','Средние доспехи'],['armor-heavy','Тяжёлые доспехи'],['armor-label','Щиты']];
const PF_WP=[['weapon-simple','Простое оружие'],['weapon-martial','Воинское оружие']];
const PF_SRC='Владения (вручную)';
let PE=null;
function pfLangsAll(){ return ['Общий'].concat(LANGS.map(l=>l[0])).concat(LANGS_RARE.map(l=>l[0])); }
function pfToolsAll(){ return TOOLS.map(t=>t[0]); }
function pfHasText(n){ return infoProfText().includes(refNorm(n)); }
function pfGranted(t){ return B().some(b=>b.target==='prof.'+t&&b.source?.label!==PF_SRC)||(t==='armor-label'&&B().some(b=>b.target==='prof.shield')); }
function pfState(){ const s={b:{},tools:[],langs:[],wx:[...(C.ui.wProfX||[])]};
  PF_AR.concat(PF_WP).forEach(([t])=>s.b[t]=hasProf(t));
  s.tools=pfToolsAll().filter(pfHasText); s.langs=pfLangsAll().filter(pfHasText); return s; }
function pfChip(on,label,code,dis){ return '<button class="'+(on?'on':'')+'"'+(dis?' disabled title="даёт класс/вид/черта"':'')+' onclick="'+code+'">'+(on?'✔ ':'')+esc(label)+'</button>'; }
function openProfEdit(){ if(!PE) PE=pfState(); const sec=(t,h)=>'<div class="lvl-h">'+t+'</div><div class="chipw pfw">'+h+'</div>';
  const ar=PF_AR.concat(PF_WP).map(([t,l])=>{ const g=pfGranted(t); return pfChip(g||PE.b[t],l+(g?' · класс':''),"PE.b['"+t+"']=!PE.b['"+t+"'];pfRe()",g); }).join('');
  const mart=(typeof WEAPONS!=='undefined'?WEAPONS.filter(w=>w[5]==='martial'):[]).map(w=>pfChip(PE.b['weapon-martial']||PE.wx.includes(w[0]),w[0],"pfTog('wx','"+w[0]+"')",PE.b['weapon-martial'])).join('');
  const tl=pfToolsAll().map(n=>pfChip(PE.tools.includes(n),n,"pfTog('tools','"+n.replace(/'/g,"\\'")+"')")).join('');
  const lg=pfLangsAll().map(n=>pfChip(PE.langs.includes(n),n,"pfTog('langs','"+n+"')")).join('');
  openSheet('<h3>Владения и языки<button class="done" onclick="pfSave()">Готово</button></h3><div class="note" style="margin-top:0">Отмеченное с пометкой «класс» дают класс, вид или черта — снять нельзя. Владения связаны с КЗ, атаками и карточками инструментов.</div>'+
    sec('Доспехи и оружие',ar)+'<details class="pfd"><summary>Отдельные виды воинского оружия</summary><div class="chipw pfw">'+mart+'</div></details>'+sec('Инструменты',tl)+sec('Языки',lg)); }
function pfTog(k,n){ const L=PE[k], i=L.indexOf(n); if(i>=0) L.splice(i,1); else L.push(n); pfRe(); }
function pfRe(){ const y=$('sheet').scrollTop; openProfEdit(); $('sheet').scrollTop=y; }
function pfSave(){ const d=C.d; d.bonuses=(d.bonuses||[]).filter(b=>!(b.source?.label===PF_SRC&&/^prof\.(armor|weapon)-/.test(b.target)));
  Object.entries(PE.b).forEach(([t,on])=>{ if(on&&!pfGranted(t)) d.bonuses.push({target:'prof.'+t,mode:'upgrade',value:1,source:{kind:'custom',label:PF_SRC}}); });
  C.ui.wProfX=PE.wx.slice();
  pfWriteText(PE.tools,PE.langs); PE=null; save(); render(); closeSheet(); }
/* записать инструменты и языки в текст раздела, сохраняя остальное */
function pfMerge(orig,sel,all){ const toks=String(orig||'').split(/\s*,\s*/).map(t=>t.trim()).filter(t=>t&&!/^нет$/i.test(t)); const hit=t=>all.find(n=>refNorm(t).includes(refNorm(n)));
  const out=toks.filter(t=>{ const k=hit(t); return !k||sel.includes(k); }); sel.forEach(n=>{ if(!out.some(t=>hit(t)===n)) out.push(n); }); return out.join(', '); }
function pfWriteText(tools,langs){ const D=docData('prof'), cont=D.content||(D.content=[]);
  const spTxt=src=>{ const n=cont.find(n=>n.type==='spoiler'&&n.attrs?.source===src); return n?nodesToText(n.content.find(x=>x.type==='spoilerContent')?.content||[]):''; };
  const lnTxt=re=>{ const l=nodesToText(cont).split('\n').find(l=>re.test(l.trim())); return l?l.replace(/^[^:]*:\s*/,''):''; };
  const isSp=cont.some(n=>n.type==='spoiler');
  const tj=pfMerge(isSp?spTxt('tool:all'):lnTxt(/^Инструменты\s*:/i),tools,pfToolsAll()), lj=pfMerge(isSp?spTxt('language:all'):lnTxt(/^Языки\s*:/i),langs,pfLangsAll());
  const sp=src=>cont.find(n=>n.type==='spoiler'&&n.attrs?.source===src);
  const para=t=>({type:'paragraph',content:t?[{type:'text',text:t}]:[]});
  const setSp=(src,title,txt)=>{ let n=sp(src); if(!n){ n={type:'spoiler',attrs:{open:true,source:src,sourceLabel:'',sourceRev:'',blockId:'all',removed:false,tag:null,tone:null},content:[{type:'spoilerSummary',content:[{type:'text',text:title}]},{type:'spoilerContent',content:[]}]}; cont.push(n); }
    const c=n.content.find(x=>x.type==='spoilerContent'); c.content=[para(txt)]; if(n.attrs) n.attrs.sourceRev=String(txt).replace(/,\s*/g,'+')+'|rem:0'; };
  if(cont.some(n=>n.type==='spoiler')){ setSp('language:all','Языки',lj); setSp('tool:all','Инструменты',tj); return; }
  // формат приложения: строки «Доспехи: …», «Оружие: …», «Инструменты: …», «Языки: …»
  const lines=nodesToText(cont).split('\n').filter(l=>l.trim());
  const ar=PF_AR.filter(([t])=>hasProf(t)).map(([,l])=>l.replace(' доспехи','').toLowerCase()).join(', ')||'нет';
  const wp=PF_WP.filter(([t])=>hasProf(t)).map(([,l])=>l.replace(' оружие','').toLowerCase()).concat(C.ui.wProfX||[]).join(', ')||'нет';
  const keep=lines.filter(l=>!/^(Доспехи|Оружие|Инструменты|Языки)\s*:/i.test(l.trim()));
  D.content=textToParas(['Доспехи: '+ar,'Оружие: '+wp,'Инструменты: '+(tj||'нет'),'Языки: '+(lj||'Общий')].concat(keep).join('\n')); }
/* раздел на листе: сводка по владениям + кнопка изменить; текст LSS — под спойлером */
function profBlock(){ const st=pfState(); const chip=n=>'<button data-q="'+esc(n)+'" onclick="infoCard(this.dataset.q)">'+esc(n)+'</button>';
  const row=(t,arr)=>'<div class="pfrow"><span class="muted">'+t+'</span><div class="chipw">'+(arr.length?arr.map(chip).join(''):'<span class="muted">нет</span>')+'</div></div>';
  const ar=PF_AR.filter(([t])=>st.b[t]).map(([,l])=>l), wp=PF_WP.filter(([t])=>st.b[t]).map(([,l])=>l).concat(st.b['weapon-martial']?[]:st.wx), k=cls(), wq=st.b['weapon-martial']?'':k==='monk'?'Воинское: только «Лёгкое»':k==='rogue'?'Воинское: «Фехтовальное» или «Лёгкое»':''; /* ПВ-26: часть воинского оружия — как в wProfOk */
  const raw=C.d.text?.prof; return '<div class="card pfcard">'+row('Доспехи',ar)+row('Оружие',wp).replace(/<\/div><\/div>$/,wq?'<button data-q="Воинское оружие" onclick="infoCard(this.dataset.q)">'+wq+'</button></div></div>':'$&')+row('Инструменты',st.tools)+row('Языки',st.langs)+'<button class="btn" style="width:100%;margin-top:8px" onclick="PE=null;openProfEdit()">Изменить владения</button></div>'+
    (raw?.value?.data?.content?.length?'<details class="pfd"><summary>Исходный текст</summary>'+doc(raw,'prof')+'</details>':''); }
/* отдельные виды воинского оружия — в проверку владения оружием */
if(typeof wProfOk==='function'){ const _wpo=wProfOk; wProfOk=function(w){ const c=wCat(w); if(c&&(C.ui.wProfX||[]).includes(c[0])) return true; return _wpo(w); }; }
if(typeof C!=='undefined'&&C){ try{ render(); }catch(e){ console.warn(e); } }

/* F10-2: инструменты — старые/другие названия (TOOL_ALIAS из ref.js) тоже засчитываются */
(function(){ const _h=pfHasText; pfHasText=function(n){ if(_h(n)) return true; const A=typeof TOOL_ALIAS!=='undefined'?TOOL_ALIAS:{}; return Object.keys(A).some(k=>A[k]===n&&k!=='Инструменты ремесленника'&&_h(k)); }; })();

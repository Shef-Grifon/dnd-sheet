/* Единый стиль значков: линейные SVG (как луна «Отдых» и лупа «Поиск») вместо эмодзи по всему приложению. */
const ICP={
 gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
 book:'<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
 news:'<path d="M4 4h13v16H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v10a2 2 0 0 1-2 2"/><path d="M7 8h7M7 12h7M7 16h4"/>',
 pack:'<path d="M5 10a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v10a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M8 21v-6h8v6M5 13h14"/>',
 paw:'<circle cx="5.5" cy="10" r="2"/><circle cx="9.5" cy="5.5" r="2"/><circle cx="14.5" cy="5.5" r="2"/><circle cx="18.5" cy="10" r="2"/><path d="M12 11c-3 0-6 4.5-6 7a2.5 2.5 0 0 0 3.5 2.3c1.6-.7 3.4-.7 5 0A2.5 2.5 0 0 0 18 18c0-2.5-3-7-6-7z"/>',
 spark:'<path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
 dragon:'<path d="M3 20c3-1 5-4 6-8 1 3 3 4 5 4-1-2-1-4 0-6 2 1 4 1 6-1-1 4-3 7-7 8l-2 3z"/><path d="M9 12 7 5l5 4"/>',
 dice:'<path d="M12 2 21 7v10l-9 5-9-5V7z"/><path d="M12 22V12M21 7l-9 5-9-5"/><circle cx="12" cy="7" r=".8"/><circle cx="7.5" cy="14" r=".8"/><circle cx="16.5" cy="14" r=".8"/>',
 pin:'<path d="M9 3h6l-1 6 4 4H6l4-4z"/><path d="M12 13v8"/>',
 eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 eyeoff:'<path d="M3 3l18 18M10.6 5.1A9.7 9.7 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.1 4.1M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
 pen:'<path d="M17 3l4 4L8 20H4v-4z"/><path d="M14 6l4 4"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.3 3 14.7 0 18M12 3c-3 3.3-3 14.7 0 18"/>',
 orb:'<circle cx="12" cy="10" r="7"/><path d="M9 7.5a3.5 3.5 0 0 1 3-1.5"/><path d="M10.5 11.5c.8 1 2.2 1 3 0"/><path d="M7 17h10l1.5 2.5h-13z"/><path d="M4 22h16"/>',
 swords:'<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6m-3 3 4 4m-1 1 2-2"/><path d="M9.5 6.5 18 3h3v3l-3.5 8.5"/>',
 shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
 scroll:'<path d="M8 3h11a2 2 0 0 1 0 4H8"/><path d="M8 3a2 2 0 0 0-2 2v13a3 3 0 0 1-3 3h11a3 3 0 0 0 3-3V7"/><path d="M10 11h5M10 15h4"/>',
 sparkles:'<path d="M10 3l1.5 4.5L16 9l-4.5 1.5L10 15l-1.5-4.5L4 9l4.5-1.5z"/><path d="M18 13l.8 2.2L21 16l-2.2.8L18 19l-.8-2.2L15 16l2.2-.8z"/>',
 skull:'<path d="M12 3a8 8 0 0 0-8 8c0 2.6 1.3 4.4 3 5.5V20h10v-3.5c1.7-1.1 3-2.9 3-5.5a8 8 0 0 0-8-8z"/><circle cx="9" cy="11" r="1.5"/><circle cx="15" cy="11" r="1.5"/><path d="M10 20v-2M14 20v-2"/>',
 type:'<path d="M4 7V5h16v2M9 19h6M12 5v14"/>',
 note:'<path d="M5 3h10l4 4v14H5z"/><path d="M14 3v5h5M8 12h8M8 16h6"/>',
 tag:'<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.2"/>',
 ruler:'<path d="M3 17 17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
 tools:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
 coin:'<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
 mug:'<path d="M5 7h10v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M15 10h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2M5 7c0-2 2-3 5-3s5 1 5 3"/>',
 bomb:'<circle cx="10" cy="14" r="7"/><path d="M15 9l2-2M17 7l2-2 1 1M14 4l1 1M20 10l-1-1"/>',
 poison:'<path d="M9 3h6M10 3v5L5 18a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3L14 8V3"/><path d="M7.5 14h9"/>',
 leaf:'<path d="M20 4C10 4 4 9 4 16c0 1.5.4 2.8 1 4 1-5 5-9 10-10-4 2-7 6-8 10 8 1 13-5 13-16z"/>',
 castle:'<path d="M4 21V8l2 1V6h2v3l2-1V5h4v3l2 1V6h2v3l2-1v13z"/><path d="M10 21v-5a2 2 0 0 1 4 0v5"/>',
 vase:'<path d="M9 3h6M10 3c0 3-4 5-4 10s3 8 6 8 6-3 6-8-4-7-4-10"/>',
 gem:'<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M12 21 8 9l4-6 4 6z"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
 warn:'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>',
 horse:'<path d="M6 21v-6l-2-2 3-6 4-3 2 1 6 4-1 2-3-1-1 3v8"/><path d="M9 9h.01"/>',
 /* круг 11, п.5: недостающие значки в том же стиле */
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',
 up:'<path d="M12 20V5M6 11l6-6 6 6"/>',
 levelup:'<path d="M12 21V9M7 14l5-5 5 5"/><path d="M5 4h14"/>',
 down:'<path d="M12 4v15M6 13l6 6 6-6"/>',
 left:'<path d="M20 12H5M11 6l-6 6 6 6"/>',
 right:'<path d="M4 12h15M13 6l6 6-6 6"/>',
 swap:'<path d="M4 9h16M16 5l4 4-4 4M20 15H4M8 11l-4 4 4 4"/>',
 lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
 chevd:'<path d="M6 9l6 6 6-6"/>',
 chevr:'<path d="M9 6l6 6-6 6"/>',
 undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
 reset:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
 copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
 dot0:'<circle cx="12" cy="12" r="6"/>',
 dot1:'<circle cx="12" cy="12" r="6" fill="currentColor"/>',
 dot2:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4" fill="currentColor"/>',
 dna:'<path d="M7 3c0 6 10 6 10 12s-10 3-10 6M17 3c0 6-10 6-10 12s10 3 10 6"/><path d="M8.5 6.5h7M8 17.5h8M9.5 11h5"/>'
};
const ICON_MAP={'⚙':'gear','📖':'book','📰':'news','🎒':'pack','🐾':'paw','🐺':'paw','✦':'spark','🐉':'dragon','🎲':'dice','📌':'pin','👁':'eye','🙈':'eyeoff','✎':'pen','🌍':'globe','🔮':'orb','⚔':'swords','🛡':'shield','📜':'scroll','✨':'sparkles','💀':'skull','☠':'skull','🧟':'skull','🔤':'type','📝':'note','🏷':'tag','📏':'ruler','🛠':'tools','💰':'coin','🍺':'mug','💣':'bomb','🌿':'leaf','🏰':'castle','🏺':'vase','💎':'gem','🔎':'search','✔':'check','✖':'x','✕':'x','☀':'sun','☾':'moon','⚠':'warn','🐴':'horse','ⓘ':'info','⬆':'levelup','↑':'up','↓':'down','←':'left','→':'right','↔':'swap','🔒':'lock','▾':'chevd','▸':'chevr','›':'chevr','↩':'undo','↺':'reset','⧉':'copy','○':'dot0','●':'dot1','◉':'dot2','🧬':'dna'};
const ICON_TXT=new Set(['→','←','↑','↓','↔','○','●','◉','›']); /* в <option>/<title> эти знаки остаются текстом (там SVG не вставить) */
function ic(n,sz){ return '<svg class="ic" viewBox="0 0 24 24" width="'+(sz||'1.15em')+'" height="'+(sz||'1.15em')+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICP[n]||'')+'</svg>'; }
const ICON_RX=new RegExp('('+Object.keys(ICON_MAP).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')\\ufe0f?','u');
const ICON_RXG=new RegExp(ICON_RX.source,'gu');
function icSweep(root){ if(!root) return; const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>ICON_RX.test(n.nodeValue)&&!n.parentElement?.closest('textarea,script,style,svg,.noic,[contenteditable]')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
  const list=[]; while(tw.nextNode()) list.push(tw.currentNode);
  list.forEach(t=>{ const p=t.parentElement; if(!p) return;
    if(p.tagName==='OPTION'||p.tagName==='TITLE'){ const v=t.nodeValue.replace(ICON_RXG,m=>ICON_TXT.has(m.replace('\ufe0f',''))?m:'').replace(/^\s+/,''); if(v!==t.nodeValue) t.nodeValue=v; return; }
    const btn=p.closest('button,.ib,.act,[role=button]');
    // «⚙ Настроить» у заголовков разделов — только шестерёнка
    if(btn&&/^\s*⚙\s*Настроить\s*$/.test(btn.textContent)){ btn.innerHTML=ic('gear','18px'); btn.classList.add('gearonly'); btn.setAttribute('aria-label','Настроить'); btn.title='Настроить'; return; }
    // «📖 Справочник: …» — крупная книга на две строки
    if(btn&&/^\s*📖\s*Справочник/.test(btn.textContent)&&!btn.classList.contains('refbig')){ const txt=btn.textContent.replace(/^\s*📖\s*/,''); btn.classList.add('refbig'); btn.innerHTML=ic('book','30px')+'<span>'+txt.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c])+'</span>'; return; }
    const frag=document.createDocumentFragment(); String(t.nodeValue).split(ICON_RXG).forEach((part,i)=>{ if(i%2){ const s=document.createElement('span'); s.className='icw'; s.innerHTML=ic(ICON_MAP[part]); frag.appendChild(s); } else if(part&&part!=='\ufe0f') frag.appendChild(document.createTextNode(part)); });
    p.replaceChild(frag,t); }); }
/* вкладка «Магия»: ладонь с парящим магическим шаром */
(function(){ const b=document.querySelector('nav button[data-tab="magic"] svg'); if(b) b.innerHTML='<circle cx="12" cy="7.2" r="4.2"/><path d="M10.2 5.8a2.2 2.2 0 0 1 1.8-1"/><path d="M19.6 2.2l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5zM4.4 3.4l.4.9.9.4-.9.4-.4.9-.4-.9-.9-.4.9-.4z"/><path d="M2 15.5h3.5l2.8 1.8h6a1.7 1.7 0 0 1 0 3.4H8.6"/><path d="M14.3 17.3l4.4-2.4a1.6 1.6 0 0 1 2 2.4l-5.4 3.9H2"/>'; })();
const icObs=new MutationObserver(ms=>{ for(const m of ms) m.addedNodes.forEach(n=>{ if(n.nodeType===1) icSweep(n); else if(n.nodeType===3&&n.parentElement) icSweep(n.parentElement); }); });
icSweep(document.body); icObs.observe(document.body,{childList:true,subtree:true});

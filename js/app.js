(async () => {
const KEY='xmas-reading-2026';
const cal=document.getElementById('cal'),read=document.getElementById('read');
let PLAN;
try{
 const r=await fetch('data/readings.json');
 if(!r.ok)throw new Error(r.status);
 PLAN=await r.json();
}catch(e){
 read.innerHTML='<p class="err">The readings could not be loaded. If you opened this file directly, serve the folder instead (for example <code>python3 -m http.server</code>).</p>';
 return;
}
let done=new Set();
try{done=new Set(JSON.parse(localStorage.getItem(KEY)||'[]'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify([...done]))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now=new Date();
const todayDay=now.getMonth()===11&&now.getDate()<=25?now.getDate():null;
let sel=1;
const fromHash=()=>{const m=/^#day-(\d+)$/.exec(location.hash);const n=m&&+m[1];return n>=1&&n<=25?n:null};
function drawCal(){
 cal.innerHTML=PLAN.map(p=>{const c=['door'];if(p.day===todayDay)c.push('today');if(done.has(p.day))c.push('done');if(p.day===sel)c.push('sel');if(p.day===25)c.push('d25');
  return `<button class="${c.join(' ')}" data-d="${p.day}" aria-label="Day ${p.day}, ${esc(p.ref)}${done.has(p.day)?', read':''}">${p.day===25?'25 · Christmas Day':p.day}</button>`}).join('');
 const n=done.size;document.getElementById('pbar').style.width=(n/25*100)+'%';
 document.getElementById('ptext').textContent=`${n} of 25 read`;
 document.getElementById('ptoday').textContent=todayDay?`Today is Day ${todayDay}`:(now.getMonth()===11?'Merry Christmas!':'Starts December 1');
}
function drawRead(){
 const p=PLAN[sel-1],on=done.has(sel);
 const q=encodeURIComponent(p.ref.replace('–','-'));
 read.innerHTML=`<p class="sec">${esc(p.section)}</p><h2>Day ${p.day} · ${esc(p.ref)}</h2>
 <p class="date">December ${p.day}${p.day===todayDay?' · Today':''}</p>
 <div class="text"><p>${p.verses.map(([v,t])=>`<sup>${v}</sup>${esc(t)}`).join(' ')}</p></div>
 <div class="acts"><button class="b mark${on?' on':''}" id="mark" aria-pressed="${on}">${on?'✓ Read':'Mark as read'}</button>
 <a class="b" href="https://www.biblegateway.com/passage/?search=${q}&version=NIV" target="_blank" rel="noopener">Other translations ↗</a></div>
 <div class="nav"><button class="b" id="prev" ${sel===1?'disabled':''}>← Day ${Math.max(1,sel-1)}</button><button class="b" id="next" ${sel===25?'disabled':''}>Day ${Math.min(25,sel+1)} →</button></div>`;
}
function go(d,push){sel=d;drawCal();drawRead();if(push){try{history.replaceState(null,'','#day-'+d)}catch(e){location.hash='day-'+d}}}
cal.addEventListener('click',e=>{const b=e.target.closest('.door');if(!b)return;go(+b.dataset.d,true);read.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
read.addEventListener('click',e=>{const id=e.target.closest('button')?.id;
 if(id==='mark'){done.has(sel)?done.delete(sel):done.add(sel);save();go(sel)}
 else if(id==='prev'&&sel>1)go(sel-1,true);else if(id==='next'&&sel<25)go(sel+1,true)});
document.getElementById('reset').addEventListener('click',e=>{const b=e.currentTarget;if(b.dataset.c){done.clear();save();go(sel);b.textContent='Reset progress';delete b.dataset.c}else{b.dataset.c=1;b.textContent='Tap again to reset'}});
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea'))return;if(e.key==='ArrowLeft'&&sel>1)go(sel-1,true);if(e.key==='ArrowRight'&&sel<25)go(sel+1,true)});
addEventListener('hashchange',()=>{const d=fromHash();if(d&&d!==sel)go(d)});
const firstUnread=PLAN.find(p=>!done.has(p.day))?.day||25;
go(fromHash()||todayDay||firstUnread);
})();

window.addEventListener('DOMContentLoaded',function(){
const A=window.Android, $=id=>document.getElementById(id);
const inp='w-full px-3 py-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700 text-xs font-bold';
const btn='w-full py-2.5 rounded-xl bg-teal-600 text-white text-xs font-extrabold btn-press';
const box=(t,b)=>`<div class="glass-card rounded-3xl p-4 space-y-2"><h3 class="text-sm font-extrabold">${t}</h3>${b}</div>`;
const w=document.createElement('div');w.className='space-y-3';
w.innerHTML=box('রিমাইন্ডার ও নিরাপত্তা',`<button id="xN" class="${btn}">নোটিফিকেশন চালু করুন</button><label id="xBl" class="flex gap-2 text-xs font-bold"><input type="checkbox" id="xB">ফিঙ্গারপ্রিন্ট দিয়ে আনলক (আগে পিন দিন)</label>`)
+box('অটো ব্যাকআপ (সাপ্তাহিক)',`<button id="xF" class="${btn}">ফোল্ডার বেছে নিন</button><p id="xFs" class="text-[11px]"></p>`)
+box('PDF রিপোর্ট',`<input type="month" id="xM" class="${inp}"><div class="grid grid-cols-2 gap-2"><button id="xP" class="${btn}">মাসিক</button><button id="xY" class="${btn}">বার্ষিক</button></div>`)
+box('নিয়মিত লেনদেন','<div id="xR" class="space-y-1 text-xs"></div>')
+box('যাকাত ক্যালকুলেটর',`<input id="zP" type="number" class="${inp}" placeholder="আজকের ১ গ্রাম রূপার দাম (৳)"><input id="zG" type="number" class="${inp}" placeholder="সোনা/রূপা/ব্যবসার পণ্যের মূল্য (৳)"><input id="zD" type="number" class="${inp}" placeholder="পরিশোধযোগ্য ঋণ (৳)"><button id="zB" class="${btn}">হিসাব করুন</button><p id="zO" class="text-xs font-bold"></p>`);
$('aboutCard').before(w);
const native=name=>()=>A?A[name]():showToast('শুধু অ্যাপে কাজ করবে');
$('xN').onclick=native('askNotify');$('xF').onclick=native('pickFolder');

// reminders
const sync=()=>{if(A)A.syncAlarms(JSON.stringify(state.tasks.filter(x=>!x.done&&x.date&&x.time).map(x=>({id:String(x.id),title:x.title,at:new Date(x.date+'T'+x.time).getTime(),repeat:x.repeat||'once'})).concat((state.monthlyBills||[]).filter(b=>!b.paid&&b.due).map(b=>({id:'bill'+b.title,title:'বিল: '+b.title,at:new Date(b.due+'T10:00').getTime()-864e5,repeat:'once'})))))};
const save=window.saveState;window.saveState=function(){save();sync()};

// backup
window.autoBackup=force=>{if(!A)return;const last=+localStorage.getItem('lastAuto')||0;
 if((force||Date.now()-last>6048e5)&&A.backup('cashbook-auto-'+getTodayStr()+'.json',JSON.stringify(state))){localStorage.setItem('lastAuto',Date.now())}
 const l=+localStorage.getItem('lastAuto');$('xFs').textContent=l?'শেষ ব্যাকআপ: '+new Date(l).toLocaleDateString('bn-BD'):'এখনও ফোল্ডার বেছে নেওয়া হয়নি'};
window.folderOk=()=>autoBackup(true);

// fingerprint
const can=A&&A.canBio();if(!can)$('xBl').classList.add('hidden');
$('xB').checked=!!state.bio;$('xB').onchange=e=>{if(e.target.checked&&!state.pinHash){e.target.checked=false;return showToast('আগে পিন সেট করুন')}state.bio=e.target.checked;saveState()};
const fb=document.createElement('button');fb.type='button';fb.className=btn;fb.textContent='ফিঙ্গারপ্রিন্ট দিয়ে খুলুন';fb.onclick=()=>A.bio();$('unlockPinBtn').after(fb);
window.bioOk=()=>{$('pinLockScreen').classList.add('hidden');resetAutoLockTimer()};
const askBio=()=>{const on=!!(can&&state.bio&&state.pinHash);fb.classList.toggle('hidden',!on);if(on)A.bio()};
const lock=window.lockAppNow;window.lockAppNow=function(){lock();askBio()};

// recurring
const mk=(y,m)=>y+'-'+String(m).padStart(2,'0');
function runRec(){let n=0;const today=getTodayStr();(state.recurring||[]).forEach(r=>{let [y,m]=r.last.split('-').map(Number);
 for(;;){m++;if(m>12){m=1;y++}const d=mk(y,m)+'-'+String(Math.min(r.day,new Date(y,m,0).getDate())).padStart(2,'0');if(d>today)break;
  state.transactions.unshift({id:'tx_'+r.id+'_'+d,type:r.type,amount:r.amount,fee:r.fee,category:r.category,wallet:r.wallet,date:d,note:r.note});r.last=mk(y,m);n++}});
 if(n){saveState();populateMonthSelect();renderAll()}}
function listRec(){const l=state.recurring||[];$('xR').innerHTML=l.length?l.map(r=>`<div class="flex justify-between gap-2"><span>${escapeHtml(r.note||r.category)} · ৳${fmtNum(r.amount)} · প্রতি মাসের ${fmtNum(r.day)} তারিখ</span><button data-r="${r.id}" class="text-rose-500 font-bold">✕</button></div>`).join(''):'নতুন এন্ট্রির সময় "প্রতি মাসে" টিক দিন';}
$('xR').onclick=e=>{const id=e.target.dataset.r;if(!id)return;state.recurring=state.recurring.filter(r=>String(r.id)!==id);saveState();listRec()};

// receipt photo + repeat option in the entry form
const ex=document.createElement('div');ex.className='space-y-2 text-xs font-bold';
ex.innerHTML=`<label id="xEl" class="flex gap-2"><input type="checkbox" id="xE">প্রতি মাসে নিজে থেকে যোগ হবে</label><label class="block">রসিদের ছবি<input type="file" accept="image/*" id="xI" class="block w-full mt-1"></label><img id="xV" class="hidden max-h-40 rounded-xl">`;
$('txSubmitBtn').before(ex);
let db,photo=null;const rq=indexedDB.open('receipts',1);rq.onupgradeneeded=()=>rq.result.createObjectStore('p');rq.onsuccess=()=>db=rq.result;
const show=s=>{$('xV').src=s||'';$('xV').classList.toggle('hidden',!s)};
$('xI').onchange=e=>{const f=e.target.files[0];if(!f)return;const im=new Image();im.onload=()=>{const k=Math.min(1,1200/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);photo=c.toDataURL('image/jpeg',.75);show(photo)};im.src=URL.createObjectURL(f)};
const open=window.openTxModal;window.openTxModal=function(type,id){open(type,id);photo=null;$('xI').value='';$('xE').checked=false;$('xEl').classList.toggle('hidden',!!id);show();
 if(id&&db){const g=db.transaction('p').objectStore('p').get(id);g.onsuccess=()=>show(g.result)}};
const sub=window.submitTransactionModal;window.submitTransactionModal=function(){const id=$('txEditId').value,old=new Set(state.transactions.map(x=>x.id));sub();
 if(!$('txModal').classList.contains('hidden'))return;
 const tx=state.transactions.find(x=>id?x.id===id:!old.has(x.id));if(!tx)return;
 if(photo&&db)db.transaction('p','readwrite').objectStore('p').put(photo,tx.id);
 if(!id&&$('xE').checked){(state.recurring=state.recurring||[]).push({id:Date.now(),type:tx.type,amount:tx.amount,fee:tx.fee,category:tx.category,wallet:tx.wallet,note:tx.note,day:+tx.date.slice(8),last:tx.date.slice(0,7)});saveState();runRec();listRec()}};

// PDF
$('xM').value=getTodayStr().slice(0,7);
function report(key,title){if(!A)return showToast('শুধু অ্যাপে কাজ করবে');let inc=0,exp=0;const rows=state.transactions.filter(x=>(x.date||'').startsWith(key)).sort((a,b)=>a.date.localeCompare(b.date)).map(x=>{const a=+x.amount||0,f=+x.fee||0;x.type==='income'?inc+=a:exp+=a+f;return `${x.date}  |  ${x.type==='income'?(state.lang==='en'?'Income':'আয়'):(state.lang==='en'?'Expense':'ব্যয়')}  |  ${x.category}  |  ৳${a}${f?' (চার্জ ৳'+f+')':''}  ${x.note||''}`});
 (state.transfers||[]).forEach(t=>{const f=+t.fee||0;if(f&&(t.date||'').startsWith(key)){exp+=f;rows.push(`${t.date}  |  ${state.lang==='en'?'Transfer fee':'ট্রান্সফার চার্জ'}  |  ৳${f}`)}});
 A.sharePdf(JSON.stringify([(state.lang==='en'?'CashBook report: ':'ক্যাশবুক — '+title+': ')+key,state.lang==='en'?`Income: ৳${inc}    Expense: ৳${exp}    Net: ৳${inc-exp}`:`মোট আয়: ৳${inc}    মোট ব্যয়: ৳${exp}    উদ্বৃত্ত: ৳${inc-exp}`,' ',...rows]))}
$('xP').onclick=()=>report($('xM').value,'মাসিক রিপোর্ট');$('xY').onclick=()=>report($('xM').value.slice(0,4),'বার্ষিক রিপোর্ট');

// zakat
$('zB').onclick=()=>{const price=+$('zP').value;if(!price)return showToast('রূপার দাম লিখুন');
 const cash=Object.values(computeMainWalletBalances()).reduce((a,b)=>a+b,0),sav=getTotalSeparateSavings();
 const due=state.bakir.filter(b=>b.direction==='receivable').reduce((s,b)=>s+Math.max(0,b.totalAmount-(b.paidAmount||0)),0);
 const total=cash+sav+due+(+$('zG').value||0)-(+$('zD').value||0),nisab=612.36*price;
 $('zO').textContent=`যাকাতযোগ্য সম্পদ ৳${fmtNum(Math.round(total))}, নিসাব ৳${fmtNum(Math.round(nisab))}। `+(total>=nisab?`যাকাত: ৳${fmtNum(Math.round(total*.025))} (এক চন্দ্র বছর পূর্ণ হলে)`:'নিসাবের কম, যাকাত ফরজ নয়।')};

// status bar icons follow the theme
const dark=()=>A&&A.setDark(document.documentElement.classList.contains('dark'));
new MutationObserver(dark).observe(document.documentElement,{attributes:true,attributeFilter:['class']});dark();

// reset demo / all data
const rs=document.createElement('div');rs.innerHTML=box('ডেটা রিসেট',`<p class="text-[11px]">ডেমোসহ সব হিসাব, বাকি, সেভিংস, বিল, টাস্ক ও নোট মুছে শূন্য থেকে শুরু করুন।</p><button id="xZ" class="${btn}" style="background:#e11d48">সব রিসেট করে শূন্য করুন</button>`);
$('aboutCard').before(rs);
$('xZ').onclick=()=>openAppConfirm('সব ডেটা মুছবেন?','এটি আর ফেরানো যাবে না। পিন ও থিম আগের মতো থাকবে।',()=>{
 ['transactions','transfers','bakir','savingsGoals','savingsDeposits','tasks','notes','monthlyBills','recurring'].forEach(k=>state[k]=[]);
 state.categoryBudgets={};state.monthlyBudget=0;state.selectedMonth=getMonthKey();
 if(db)db.transaction('p','readwrite').objectStore('p').clear();
 saveState();populateMonthSelect();applyAppearance();renderAll();listRec();switchTab('home');showToast('সব শূন্য করা হয়েছে')});

// settings moves to the bottom menu, a notification bell takes its place
const sb=$('topSettingsBtn'),bell=document.createElement('button');bell.type='button';bell.id='xBell';
bell.className='relative h-8 px-2.5 rounded-xl glass-card flex items-center btn-press';
bell.innerHTML='<i data-lucide="bell" class="w-4 h-4"></i><span id="xBadge" class="hidden absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold text-center"></span>';
sb.before(bell);
const grid=$('mainBottomNav').firstElementChild;grid.className='max-w-md mx-auto px-1 py-1.5 grid grid-cols-6 gap-0.5';
sb.className='nav-item-btn flex flex-col items-center justify-center py-1.5 rounded-2xl text-[10px] font-bold text-slate-600 dark:text-slate-400 btn-press';
sb.querySelector('[data-lucide],svg').setAttribute('class','w-4 h-4 mb-0.5');grid.appendChild(sb);
const pm=document.createElement('div');pm.id='xNotifModal';pm.className='fixed inset-0 z-[75] hidden bg-slate-950/60 flex items-center justify-center p-4';
pm.innerHTML='<div class="glass-card w-full max-w-sm rounded-3xl p-5 space-y-2 max-h-[80vh] overflow-y-auto"><div class="flex justify-between items-center"><h3 class="text-base font-extrabold">নোটিফিকেশন</h3><button type="button" id="xNc" class="px-3 py-1 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold">বন্ধ</button></div><div id="xNl" class="space-y-2"></div></div>';
document.body.appendChild(pm);
function alerts(){const today=getTodayStr(),a=[];
 state.tasks.filter(x=>!x.done&&x.date&&x.date<=today).forEach(x=>a.push(['⏰',(x.date<today?'বাকি পড়া কাজ: ':'আজকের কাজ: ')+x.title]));
 (state.monthlyBills||[]).filter(b=>!b.paid).forEach(b=>a.push(['🧾',`বিল বাকি: ${b.title} (৳${fmtNum(b.amount)})`]));
 state.bakir.forEach(b=>{const r=b.totalAmount-(b.paidAmount||0);if(r>0&&b.dueDate&&b.dueDate<=today)a.push(['🤝',`${b.person}: ৳${fmtNum(r)} ${b.direction==='receivable'?'পাবেন':'দিতে হবে'}`])});
 const m=today.slice(0,7),spent=getMonthStats(m).expense;
 if(state.monthlyBudget>0&&spent>=state.monthlyBudget*.8)a.push(['⚠️',`মাসিক বাজেটের ${fmtNum(Math.round(spent/state.monthlyBudget*100))}% খরচ হয়েছে`]);
 window.xAlerts=a.map(x=>x[0]+x[1]);const g=JSON.parse(localStorage.getItem('gone')||'[]');return a.filter(x=>!g.includes(x[0]+x[1]))}
function badge(){const n=alerts().length;$('xBadge').textContent=fmtNum(n);$('xBadge').classList.toggle('hidden',!n)}
function openNotif(){const row=(i,t)=>`<div class="flex gap-2 p-3 rounded-2xl bg-slate-500/10 text-xs font-bold"><span>${i}</span><span>${escapeHtml(t)}</span></div>`;
 const a=alerts();$('xNl').innerHTML=(a.length?a.map(x=>row(x[0],x[1])).join(''):row('✅','এখন কোনো জরুরি বিষয় নেই'))+row('🆕','ভার্সন ৩.০-এ নতুন: টাস্ক ও নোট একসাথে, সোয়াইপ ও ব্যাক');openModal('xNotifModal')}
bell.onclick=openNotif;$('xNc').onclick=()=>closeModal('xNotifModal');
const ren=window.renderAll;window.renderAll=function(){ren();badge()};
const save2=window.saveState;window.saveState=function(){save2();badge()};
badge();refreshIcons();
if(alerts().length&&localStorage.getItem('notifDay')!==getTodayStr()){localStorage.setItem('notifDay',getTodayStr());openNotif()}

// Google Drive backup / restore
const gd=document.createElement('div');gd.innerHTML=box('Google Drive ব্যাকআপ',`<button id="xG" class="${btn}">Drive-এ ব্যাকআপ রাখুন</button><button id="xH" class="${btn}">Drive থেকে ফিরিয়ে আনুন</button><p class="text-[11px]">ফিরিয়ে আনতে ফাইল তালিকা থেকে Drive বেছে ব্যাকআপ ফাইলটি দিন।</p>`);
$('aboutCard').before(gd.firstChild);
$('xG').onclick=()=>{if(!A)return showToast('শুধু অ্যাপে কাজ করবে');if(!A.drive(JSON.stringify(state)))showToast('ব্যাকআপ পাঠানো যায়নি')};
$('xH').onclick=()=>document.querySelector('input[type=file]:not(#xI)').click();

// settings as tidy collapsible menu
const tab=$('tabSettings'),cards=[...tab.querySelectorAll('.glass-card')].slice(1);
const icon=t=>[['থিম','palette'],['বাজেট','wallet'],['পিন','lock'],['এক্সপোর্ট','database'],['রিমাইন্ডার','bell'],['Drive','hard-drive'],['অটো','cloud-upload'],['PDF','file-text'],['নিয়মিত','repeat'],['যাকাত','calculator'],['রিসেট','rotate-ccw'],['সম্পর্কে','user']].find(x=>t.includes(x[0]))?.[1]||'settings';
const rank=['palette','wallet','lock','bell','repeat','file-text','database','hard-drive','cloud-upload','calculator','rotate-ccw','user'];
cards.map(c=>{const head=c.firstElementChild,ic=icon(head.textContent);c.classList.add('set-card');head.classList.add('set-head');
 head.insertAdjacentHTML('afterbegin',`<span class="set-ico"><i data-lucide="${ic}" class="w-4 h-4"></i></span>`);
 head.insertAdjacentHTML('beforeend','<i data-lucide="chevron-right" class="set-arrow w-4 h-4"></i>');
 head.addEventListener('click',e=>{if(!e.target.closest('button,input,select,a'))c.classList.toggle('set-open')});return [rank.indexOf(ic),c]})
 .sort((a,b)=>a[0]-b[0]).forEach(x=>tab.appendChild(x[1]));
refreshIcons();

runRec();listRec();sync();autoBackup();askBio();
document.addEventListener('visibilitychange',()=>{if(!document.hidden){runRec();autoBackup()}});
});

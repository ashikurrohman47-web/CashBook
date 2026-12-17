window.addEventListener('DOMContentLoaded',()=>{
const $=i=>document.getElementById(i),A=window.Android,btn='w-full py-2.5 rounded-xl bg-teal-600 text-white text-xs font-extrabold btn-press';
const inp='w-full px-3 py-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700 text-xs font-bold';
const modal=(id,html)=>{const m=document.createElement('div');m.id=id;m.className='fixed inset-0 z-[80] hidden bg-slate-950/60 flex items-center justify-center p-4';m.innerHTML=`<div class="glass-card w-full max-w-sm rounded-3xl p-5 space-y-3">${html}</div>`;document.body.appendChild(m)};

// ledger: totals header, then bills
const lg=$('tabLedger'),sum=document.createElement('section');sum.className='prime-hero rounded-3xl p-4 text-white grid grid-cols-3 gap-2 text-center';
const bills=$('lblBillsTitle').closest('section');lg.prepend(sum,bills);
function totals(){$('homeBudgetSummary').classList.toggle('hidden',!(state.monthlyBudget>0));const bn=$('xBn');if(bn)bn.textContent=formatMoney(state.monthlyBudget||0);const m=state.selectedMonth||getTodayStr().slice(0,7),{income:i,expense:e}=getMonthStats(m);
 sum.innerHTML=[['মোট আয়',i],['মোট ব্যয়',e],['উদ্বৃত্ত',i-e]].map(x=>`<div><p class="text-[11px]">${x[0]}</p><p class="text-sm font-extrabold">${formatMoney(x[1])}</p></div>`).join('')}

// budget setter on home
modal('xBudModal',`<h3 class="text-base font-extrabold">মাসিক বাজেট (৳)</h3><input id="xBv" type="number" min="0" class="${inp}"><button id="xBs" class="${btn}">সংরক্ষণ</button><button id="xBc" class="w-full text-xs font-bold">বাতিল</button>`);
const bb=document.createElement('button');bb.type='button';bb.className=btn;bb.textContent='বাজেট সেট বা পরিবর্তন করুন';// home only shows the budget, the ledger changes it
const bc=document.createElement('section');bc.className='glass-card rounded-3xl p-4 space-y-2';
bc.innerHTML='<div class="flex justify-between text-sm font-extrabold"><span>মাসিক বাজেট</span><span id="xBn"></span></div>';bc.appendChild(bb);bills.after(bc);
bb.onclick=()=>{$('xBv').value=state.monthlyBudget||'';openModal('xBudModal')};$('xBc').onclick=()=>closeModal('xBudModal');
$('xBs').onclick=()=>{state.monthlyBudget=Math.max(0,+$('xBv').value||0);$('settingBudgetInput').value=state.monthlyBudget;saveState();renderAll();closeModal('xBudModal');showToast('মাসিক বাজেট সংরক্ষিত হয়েছে')};

// edit / delete savings entries
modal('xSavModal',`<h3 class="text-base font-extrabold">এন্ট্রি সংশোধন</h3><input id="xSa" type="number" min="0" class="${inp}"><input id="xSd" type="date" class="${inp}"><input id="xSn" class="${inp}" placeholder="নোট"><button id="xSs" class="${btn}">সংরক্ষণ</button><button id="xSx" class="w-full py-2 rounded-xl bg-rose-600 text-white text-xs font-bold">মুছে ফেলুন</button><button id="xSc" class="w-full text-xs font-bold">বাতিল</button>`);
let cur;
function marks(){[...$('savingsDepositsHistory').children].forEach((row,i)=>{const s=state.savingsDeposits[i];if(!s||row.querySelector('.xed'))return;
 row.insertAdjacentHTML('beforeend','<button type="button" class="xed ml-2 px-2 py-1 rounded-lg bg-slate-500/15 font-bold">✎</button>');
 row.lastChild.onclick=()=>{cur=s;$('xSa').value=s.amount;$('xSd').value=s.date;$('xSn').value=s.note||'';openModal('xSavModal')}})}
function apply(amount){const g=state.savingsGoals.find(x=>x.id===cur.goalId),sign=cur.kind==='withdraw'?-1:1;
 if(g){const v=(+g.saved||0)+sign*(amount-cur.amount);if(v<0){showToast('এই লক্ষ্যে পর্যাপ্ত সেভিংস নেই');return false}g.saved=v}return true}
const done=()=>{saveState();renderAll();closeModal('xSavModal')};
$('xSs').onclick=()=>{const a=+$('xSa').value;if(!(a>0))return showToast('সঠিক টাকার পরিমাণ দিন');if(!apply(a))return;cur.amount=a;cur.date=$('xSd').value||cur.date;cur.note=$('xSn').value.trim();done()};
$('xSx').onclick=()=>{if(!apply(0))return;state.savingsDeposits=state.savingsDeposits.filter(x=>x!==cur);done()};
$('xSc').onclick=()=>closeModal('xSavModal');
const rs=window.renderSavingsTab;window.renderSavingsTab=function(){rs();marks()};
const ra=window.renderAll;window.renderAll=function(){ra();totals();marks()};
const ss=window.saveState;window.saveState=function(){ss();totals()};

// tasks + notes in one place
const navN=document.querySelector('.nav-item-btn[data-tab="notes"]'),navT=document.querySelector('.nav-item-btn[data-tab="tasks"]');
navN.classList.add('hidden');navN.parentElement.className='max-w-md mx-auto px-1 py-1.5 grid grid-cols-5 gap-0.5';
['tasks','notes'].forEach(k=>{const d=document.createElement('div');d.className='grid grid-cols-2 gap-2';
 d.innerHTML=[['tasks','টাস্ক'],['notes','নোট']].map(x=>`<button type="button" data-go="${x[0]}" class="py-2 rounded-xl text-xs font-extrabold ${x[0]===k?'bg-teal-600 text-white':'glass-card'}">${x[1]}</button>`).join('');
 d.onclick=e=>{if(e.target.dataset.go)switchTab(e.target.dataset.go)};$(k==='tasks'?'tabTasks':'tabNotes').prepend(d)});

// tabs, back and swipe
const order=['home','ledger','savings','tasks','notes','settings'],hist=[];let going=false;
const sw=window.switchTab;window.switchTab=function(t){if(!going&&state.activeTab!==t)hist.push(state.activeTab);sw(t);if(t==='notes')navT.classList.add('active');if(t==='settings')$('mainBottomNav').classList.remove('hidden');window.scrollTo(0,0)};
window.appBack=()=>{if(!$('pinLockScreen').classList.contains('hidden'))return false;
 const m=[...document.querySelectorAll('[id$="Modal"]:not(.hidden)')].pop();if(m){m.id==='appConfirmModal'?closeAppConfirm(false):closeModal(m.id);return true}
 if(state.activeTab!=='home'){going=true;switchTab(hist.pop()||'home');going=false;return true}return false};
let x0,y0,ok;document.addEventListener('touchstart',e=>{const t=e.touches[0];x0=t.clientX;y0=t.clientY;ok=!e.target.closest('input,textarea,select,[id$="Modal"],#pinLockScreen,.overflow-x-auto')},{passive:true});
document.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;if(!ok||Math.abs(dx)<70||Math.abs(dy)>Math.abs(dx)/2)return;
 const n=order[order.indexOf(state.activeTab)+(dx<0?1:-1)];if(n)switchTab(n)},{passive:true});

// about sits at the top of settings, app info only
const about=$('aboutCard'),head=$('tabSettings').querySelector('.glass-card');
about.classList.remove('set-card','set-open');about.children[2].nextElementSibling.matches('p')&&about.children[3].remove();
about.querySelector('.text-teal-600')?.remove();about.querySelector('.set-head')?.classList.remove('set-head');about.querySelectorAll('.set-ico,.set-arrow').forEach(x=>x.remove());
head.classList.add('hidden');
// recurring entries removed
$('xR').closest('.glass-card').classList.add('hidden');$('xEl').classList.add('hidden');state.recurring=[];saveState();
const om=window.openTxModal;window.openTxModal=function(a,b){om(a,b);$('xEl').classList.add('hidden')};
// about: a row at the bottom that opens a full screen page
const page=document.createElement('div');page.id='xAboutModal';page.className='fixed inset-0 z-[80] hidden overflow-y-auto bg-slate-100 dark:bg-slate-950 px-4 pb-6';
page.style.paddingTop='calc(var(--sat, 0px) + 12px)';
page.innerHTML='<button type="button" id="xAb" class="mb-3 px-3 py-2 rounded-xl glass-card text-xs font-extrabold">← পেছনে</button>';
page.appendChild(about);document.body.appendChild(page);
const row=document.createElement('button');row.type='button';row.id='xAboutRow';row.className='glass-card w-full rounded-3xl p-4 flex items-center text-sm font-extrabold text-left btn-press';
row.style.gap='10px';row.innerHTML='<span class="set-ico"><i data-lucide="user" class="w-4 h-4"></i></span><span>আমার সম্পর্কে</span><i data-lucide="chevron-right" class="set-arrow w-4 h-4"></i>';
$('tabSettings').appendChild(row);refreshIcons();
row.onclick=()=>openModal('xAboutModal');$('xAb').onclick=()=>closeModal('xAboutModal');

// clearable notifications
const clr=document.createElement('button');clr.type='button';clr.className=btn;clr.textContent='সব নোটিফিকেশন মুছুন';$('xNl').after(clr);
const gone=()=>JSON.parse(localStorage.getItem('gone')||'[]');
function hide(){const g=gone(),rows=[...$('xNl').children];rows.forEach(r=>{if(g.includes(r.dataset.k||(r.dataset.k=r.textContent)))r.remove()})}
new MutationObserver(()=>{hide()}).observe($('xNl'),{childList:true});
const count=()=>{};
clr.onclick=()=>{localStorage.setItem('gone',JSON.stringify(gone().concat(window.xAlerts||[],[...$('xNl').children].map(r=>r.dataset.k||r.textContent)).slice(-200)));$('xNl').innerHTML='';saveState()};
const ss2=window.saveState;window.saveState=function(){ss2();count()};

// one-time welcome tip
modal('xTipModal',`<h3 class="text-base font-extrabold">স্বাগতম!</h3><p class="text-xs">অ্যাপে এখন যে টাকার হিসাব দেখছেন সেগুলো ডেমো। মুছে শূন্য থেকে শুরু করতে সেটিংস → ডেটা রিসেট → "সব রিসেট করে শূন্য করুন" চাপুন।</p><button id="xTg" class="${btn}">সেটিংসে যান</button><button id="xTc" class="w-full py-2 text-xs font-bold">বন্ধ করুন</button>`);
$('xTc').onclick=()=>closeModal('xTipModal');$('xTg').onclick=()=>{closeModal('xTipModal');switchTab('settings')};

going=true;switchTab('home');going=false;totals();marks();count();
if(!localStorage.getItem('tipSeen')){localStorage.setItem('tipSeen',1);closeModal('xNotifModal');openModal('xTipModal')}
});

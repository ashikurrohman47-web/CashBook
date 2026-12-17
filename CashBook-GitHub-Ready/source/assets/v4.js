window.addEventListener('DOMContentLoaded',()=>{
const $=i=>document.getElementById(i),A=window.Android,btn='w-full py-2.5 rounded-xl bg-teal-600 text-white text-xs font-extrabold btn-press';
const inp='w-full px-3 py-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700 text-xs font-bold';
const I=(id,ph,type='text')=>`<input id="${id}" type="${type}" class="${inp}" placeholder="${ph}">`,B=(t,a)=>`<button type="button" data-a="${a}" class="${btn}">${t}</button>`;
const row=(t,extra='')=>`<div class="flex justify-between items-center gap-2 p-2 rounded-xl bg-slate-500/10 text-xs font-bold"><span>${t}</span><span class="flex gap-2">${extra}</span></div>`;
const x=(a,label)=>`<button type="button" data-a="${a}" class="px-2 py-1 rounded-lg bg-teal-600 text-white">${label}</button>`;
const esc=escapeHtml,money=formatMoney,val=i=>$(i).value.trim(),num=i=>+$(i).value||0,L=k=>(state[k]=state[k]||[]);
const addTx=(type,amount,note,category,source)=>{state.transactions.unshift({id:'tx_'+Date.now(),type,amount,fee:0,category,wallet:$('txWalletSelect').options[0]?.value||'cash',date:getTodayStr(),note,source});saveState();populateMonthSelect();renderAll()};
const m=document.createElement('div');m.id='xToolModal';m.className='fixed inset-0 z-[70] hidden overflow-y-auto bg-slate-100 dark:bg-slate-950 px-4 pb-8';m.style.paddingTop='calc(var(--sat, 0px) + 12px)';
m.innerHTML='<button type="button" data-a="close" class="mb-3 px-3 py-2 rounded-xl glass-card text-xs font-extrabold">← পেছনে</button><div class="glass-card rounded-3xl p-4 space-y-2"><h3 id="xTt" class="text-base font-extrabold"></h3><div id="xTb" class="space-y-2"></div></div>';
document.body.appendChild(m);
let cur,acts={};
const T={
usd:['ডলার আয়',()=>I('u1','ডলার ($)','number')+I('u2','১ ডলার = কত টাকা','number')+`<select id="u3" class="${inp}"><option>ভিডিও এডিটিং</option><option>সার্ভে</option><option>Amazon</option><option>অন্যান্য</option></select>`+B('আয় হিসেবে যোগ করুন','usd'),()=>{$('u2').value=state.usdRate||''}],
src:['আয়ের উৎস',()=>{const s={};state.transactions.filter(t=>t.type==='income').forEach(t=>{const k=t.source||t.category;s[k]=(s[k]||0)+ +t.amount});return Object.entries(s).map(e=>row(esc(e[0]),money(e[1]))).join('')||row('কোনো আয় নেই')}],
client:['ক্লায়েন্ট পেমেন্ট',()=>I('c1','ক্লায়েন্ট বা প্রজেক্ট')+I('c2','টাকা (৳)','number')+B('যোগ করুন','cadd')+L('clients').map((c,i)=>row(`${esc(c.name)} · ${money(c.amount)}`,(c.paid?'✅':x('cpay:'+i,'পেয়েছি'))+x('cdel:'+i,'✕'))).join('')],
due:['বাকির তাগাদা',()=>state.bakir.map((b,i)=>{const r=b.totalAmount-(b.paidAmount||0);return r>0&&b.direction==='receivable'?row(`${esc(b.person)} · ${money(r)}`,x('wa:'+i,'WhatsApp')):''}).join('')||row('কোনো পাওনা নেই')],
shop:['বাজারের ফর্দ',()=>I('s1','জিনিসের নাম')+I('s2','দাম (৳)','number')+B('যোগ করুন','sadd')+L('shop').map((s,i)=>row(`${esc(s.name)} · ${money(s.price)}`,x('sbuy:'+i,'কেনা ✓')+x('sdel:'+i,'✕'))).join('')],
notes:['নোট গণনা',()=>[1000,500,200,100,50,20,10,5,2,1].map(n=>`<label class="grid grid-cols-2 items-center text-xs font-bold">৳${n}<input data-n="${n}" type="number" min="0" class="${inp}"></label>`).join('')+'<p id="nt" class="text-sm font-extrabold">মোট: ৳0</p>'],
emi:['EMI ক্যালকুলেটর',()=>I('e1','লোনের টাকা','number')+I('e2','বার্ষিক সুদ (%)','number')+I('e3','কত মাস','number')+B('হিসাব করুন','emi')+'<p id="e4" class="text-sm font-extrabold"></p>'],
cmp:['মাস তুলনা',()=>{const d=new Date(),k=o=>{const z=new Date(d.getFullYear(),d.getMonth()-o,1);return z.getFullYear()+'-'+String(z.getMonth()+1).padStart(2,'0')},s={};
 state.transactions.filter(t=>t.type==='expense').forEach(t=>[0,1].forEach(o=>{if(t.date.startsWith(k(o))){(s[t.category]=s[t.category]||[0,0])[o]+=+t.amount}}));
 return Object.entries(s).map(([c,v])=>row(esc(c),`${money(v[1])} → ${money(v[0])} ${v[0]>v[1]?'▲':'▼'}`)).join('')||row('কোনো ব্যয় নেই')}],
bill:['বিলের তারিখ',()=>(state.monthlyBills||[]).map((b,i)=>`<label class="block text-xs font-bold">${esc(b.title)}<input type="date" data-b="${i}" value="${b.due||''}" class="${inp}"></label>`).join('')||row('খাতায় আগে বিল যোগ করুন')],
torch:['টর্চ',()=>B('আলো জ্বালান / নেভান','torch')],
tasbih:['তসবিহ',()=>'<p id="tc" class="text-5xl font-extrabold text-center py-4">'+fmtNum(state.tasbih||0)+'</p>'+B('গণনা করুন','tap')+B('শূন্য করুন','tzero')],
watch:['স্টপওয়াচ',()=>'<p id="sw" class="text-5xl font-extrabold text-center py-4">00:00.0</p>'+B('চালু / থামান','swgo')+B('রিসেট','swz')],
pct:['শতকরা',()=>I('q1','সংখ্যা','number')+I('q2','শতাংশ (%)','number')+B('হিসাব করুন','pct')+'<p id="q3" class="text-lg font-extrabold"></p>'],
elec:['বিদ্যুৎ বিল',()=>I('l1','কত ইউনিট','number')+I('l2','প্রতি ইউনিটের দাম (৳)','number')+B('হিসাব করুন','elec')+'<p id="l3" class="text-lg font-extrabold"></p>'],
fuel:['জ্বালানি খরচ',()=>I('f1','দূরত্ব (কিমি)','number')+I('f2','প্রতি লিটারে কিমি','number')+I('f3','লিটারের দাম (৳)','number')+B('হিসাব করুন','fuel')+'<p id="f4" class="text-lg font-extrabold"></p>'],
unit:['ইউনিট বদল',()=>`<select id="n1" class="${inp}"><option value="0.0254,ইঞ্চি,মিটার">ইঞ্চি → মিটার</option><option value="0.3048,ফুট,মিটার">ফুট → মিটার</option><option value="1.60934,মাইল,কিমি">মাইল → কিমি</option><option value="0.453592,পাউন্ড,কেজি">পাউন্ড → কেজি</option></select>`+I('n2','পরিমাণ','number')+'<p id="n3" class="text-lg font-extrabold"></p>'],
bmi:['BMI',()=>I('h1','ওজন (কেজি)','number')+I('h2','উচ্চতা (সেমি)','number')+B('হিসাব করুন','bmi')+'<p id="h3" class="text-lg font-extrabold"></p>'],
calc:['ক্যালকুলেটর',()=>I('k1','যেমন: (250+80)*3','tel')+B('হিসাব করুন','calc')+'<p id="k2" class="text-lg font-extrabold"></p>'],
amz:['Amazon লাভ',()=>I('z1','বিক্রয় মূল্য ($)','number')+I('z2','কেনা দাম ($)','number')+I('z3','Amazon ফি ($)','number')+I('z4','শিপিং ও অন্যান্য ($)','number')+B('হিসাব করুন','amz')+'<p id="z5" class="text-sm font-extrabold"></p>'],
off:['ডিসকাউন্ট',()=>I('o1','আসল দাম (৳)','number')+I('o2','ছাড় (%)','number')+B('হিসাব করুন','off')+'<p id="o3" class="text-sm font-extrabold"></p>'],
pl:['লাভ-ক্ষতি',()=>I('p1','কেনা দাম (৳)','number')+I('p2','বিক্রয় মূল্য (৳)','number')+B('হিসাব করুন','pl')+'<p id="p3" class="text-sm font-extrabold"></p>'],
split:['বিল ভাগ',()=>I('b1','মোট বিল (৳)','number')+I('b2','কয়জন','number')+B('হিসাব করুন','split')+'<p id="b3" class="text-sm font-extrabold"></p>'],
age:['বয়স ও দিন গণনা',()=>'<label class="block text-xs font-bold">শুরুর তারিখ'+I('g1','','date')+'</label><label class="block text-xs font-bold">শেষের তারিখ'+I('g2','','date')+'</label>'+B('হিসাব করুন','age')+'<p id="g3" class="text-sm font-extrabold"></p>',()=>{$('g2').value=getTodayStr()}],
gold:['ভরি-গ্রাম',()=>I('v1','ভরি','number')+I('v2','গ্রাম','number')+'<p class="text-[11px]">১ ভরি = ১১.৬৬৪ গ্রাম</p>'],
streak:['খরচ ছাড়া দিন',()=>{const last=state.transactions.filter(t=>t.type==='expense'&&t.date<=getTodayStr()).map(t=>t.date).sort().pop();return row(last?`টানা ${fmtNum(Math.round((new Date(getTodayStr())-new Date(last))/864e5))} দিন কোনো খরচ নেই`:'কোনো খরচ লেখা হয়নি')}]};
const draw=()=>{const t=T[cur];$('xTt').textContent=t[0];$('xTb').innerHTML=t[1]();t[2]&&t[2]()};
const save=()=>{saveState();draw()};
m.onclick=e=>{const a=e.target.dataset.a;if(!a)return;const [k,i]=a.split(':');
 if(k==='close')closeModal('xToolModal');
 if(k==='usd'){const u=num('u1'),r=num('u2');if(!(u>0&&r>0))return showToast('ডলার ও রেট দিন');state.usdRate=r;addTx('income',Math.round(u*r),`$${u} × ${r}`,'ব্যবসা ও ফ্রিল্যান্স',val('u3'));showToast('হিসাব সংরক্ষিত হয়েছে');draw()}
 if(k==='cadd'){if(!val('c1')||!(num('c2')>0))return showToast('নাম ও সঠিক টাকার পরিমাণ দিন');L('clients').push({name:val('c1'),amount:num('c2')});save()}
 if(k==='cpay'){const c=state.clients[i];c.paid=1;addTx('income',c.amount,c.name,'ব্যবসা ও ফ্রিল্যান্স','ক্লায়েন্ট');draw()}
 if(k==='cdel'){state.clients.splice(i,1);save()}
 if(k==='sadd'){if(!val('s1'))return showToast('জিনিসের নাম দিন');L('shop').push({name:val('s1'),price:num('s2')});save()}
 if(k==='sbuy'){const [s]=state.shop.splice(i,1);if(s.price>0)addTx('expense',s.price,s.name,'বাজার ও খাদ্য');save()}
 if(k==='sdel'){state.shop.splice(i,1);save()}
 if(k==='wa'){const b=state.bakir[i];location.href='https://wa.me/?text='+encodeURIComponent(`${b.person}, আপনার কাছে ৳${b.totalAmount-(b.paidAmount||0)} বাকি আছে। সুবিধামতো পরিশোধ করবেন। ধন্যবাদ।`)}
 const out=(i,t)=>$(i).textContent=t;
 if(k==='calc'){const v=val('k1');let r;try{if(/^[\d+\-*\/(). ]+$/.test(v))r=Function('return ('+v+')')()}catch(e){}out('k2',isFinite(r)?'= '+Math.round(r*100)/100:'সঠিক হিসাব লিখুন')}
 if(k==='amz'){const s=num('z1'),c=num('z2')+num('z3')+num('z4'),p=s-c;out('z5',`লাভ: $${p.toFixed(2)} · মার্জিন: ${s?(p/s*100).toFixed(1):0}% · ROI: ${num('z2')?(p/num('z2')*100).toFixed(1):0}%`)}
 if(k==='off'){const p=num('o1'),d=p*num('o2')/100;out('o3',`ছাড়: ৳${Math.round(d)} · দিতে হবে: ৳${Math.round(p-d)}`)}
 if(k==='pl'){const c=num('p1'),d=num('p2')-c;out('p3',`${d>=0?'লাভ':'ক্ষতি'}: ৳${Math.abs(d)} (${c?(Math.abs(d)/c*100).toFixed(1):0}%)`)}
 if(k==='split'){const n=num('b2');out('b3',n>0?`জনপ্রতি: ৳${Math.ceil(num('b1')/n*100)/100}`:'কয়জন লিখুন')}
 if(k==='age'){let a=new Date(val('g1')),b=new Date(val('g2'));if(isNaN(a)||isNaN(b))return out('g3','দুটি তারিখ দিন');if(a>b)[a,b]=[b,a];let y=b.getFullYear()-a.getFullYear(),mo=b.getMonth()-a.getMonth(),d=b.getDate()-a.getDate();if(d<0){mo--;d+=new Date(b.getFullYear(),b.getMonth(),0).getDate()}if(mo<0){y--;mo+=12}out('g3',`${y} বছর ${mo} মাস ${d} দিন · মোট ${Math.round((b-a)/864e5)} দিন`)}
 if(k==='torch')A?A.torch():showToast('শুধু অ্যাপে কাজ করবে');
 if(k==='tap'){state.tasbih=(state.tasbih||0)+1;saveState();$('tc').textContent=fmtNum(state.tasbih)}
 if(k==='tzero'){state.tasbih=0;save()}
 if(k==='swgo'){if(tick){clearInterval(tick);tick=0}else{const from=Date.now()-ms;tick=setInterval(()=>{ms=Date.now()-from;show()},100)}}
 if(k==='swz'){clearInterval(tick);tick=0;ms=0;show()}
 if(k==='pct')out('q3',`= ${Math.round(num('q1')*num('q2'))/100}`)
 if(k==='elec')out('l3',`আনুমানিক বিল: ৳${Math.round(num('l1')*num('l2'))}`)
 if(k==='fuel'){const l=num('f2')?num('f1')/num('f2'):0;out('f4',`${l.toFixed(2)} লিটার · ৳${Math.round(l*num('f3'))}`)}
 if(k==='bmi'){const h=num('h2')/100,v=h?num('h1')/h/h:0;out('h3',v?`BMI: ${v.toFixed(1)}`:'ওজন ও উচ্চতা দিন')}
 if(k==='emi'){const p=num('e1'),r=num('e2')/1200,n=num('e3');if(!(p>0&&n>0))return showToast('সঠিক টাকার পরিমাণ দিন');const v=r?p*r/(1-Math.pow(1+r,-n)):p/n;$('e4').textContent=`মাসিক কিস্তি: ${money(Math.round(v))}, মোট: ${money(Math.round(v*n))}`}};
let tick=0,ms=0;const show=()=>{const e=$('sw');if(e)e.textContent=String(Math.floor(ms/60000)).padStart(2,'0')+':'+(ms%60000/1000).toFixed(1).padStart(4,'0')};
m.oninput=e=>{if(e.target.id==='n2'||e.target.id==='n1'){const [f,,to]=val('n1').split(',');$('n3').textContent=`${+(num('n2')*f).toFixed(3)} ${to}`}if(e.target.id==='v1')$('v2').value=+(e.target.value*11.664).toFixed(3);if(e.target.id==='v2')$('v1').value=+(e.target.value/11.664).toFixed(3);if(e.target.dataset.n)$('nt').textContent='মোট: ৳'+[...m.querySelectorAll('[data-n]')].reduce((s,f)=>s+f.dataset.n*f.value,0)};
m.onchange=e=>{const i=e.target.dataset.b;if(i!==undefined){state.monthlyBills[i].due=e.target.value;saveState()}};
// tools get their own menu
const g=document.createElement('section');g.className='glass-card rounded-3xl p-4 space-y-3';
const pg=document.createElement('div');pg.id='xTools';pg.className='fixed inset-0 z-30 hidden overflow-y-auto bg-slate-100 dark:bg-slate-950 px-4';pg.style.cssText='padding-top:calc(var(--sat, 0px) + 12px);padding-bottom:90px';
g.className='space-y-4';
const ic={usd:['dollar-sign','#10b981'],src:['pie-chart','#6366f1'],client:['briefcase','#0ea5e9'],amz:['package','#f59e0b'],due:['send','#22c55e'],shop:['shopping-cart','#ec4899'],bill:['calendar','#ef4444'],cmp:['bar-chart-3','#8b5cf6'],streak:['flame','#f97316'],notes:['banknote','#14b8a6'],calc:['calculator','#3b82f6'],emi:['landmark','#6366f1'],off:['percent','#e11d48'],pl:['trending-up','#16a34a'],split:['users','#0891b2'],age:['cake','#d946ef'],gold:['gem','#d97706']};
const groups=[['দৈনন্দিন',['torch','tasbih','watch','shop','bill','due','notes']],['হিসাব',['calc','pct','off','split','elec','fuel','emi','pl']],['রূপান্তর ও মাপ',['unit','gold','age','bmi']],['খরচ বিশ্লেষণ',['cmp','streak']]];
Object.assign(ic,{torch:['flashlight','#eab308'],tasbih:['circle-dot','#059669'],watch:['timer','#2563eb'],pct:['divide','#7c3aed'],elec:['zap','#f59e0b'],fuel:['fuel','#dc2626'],unit:['ruler','#0891b2'],bmi:['heart-pulse','#e11d48']});
g.innerHTML='<div class="flex items-center gap-3 pt-1"><span class="set-ico" style="width:44px;height:44px"><i data-lucide="wrench" class="w-5 h-5"></i></span><h2 class="text-2xl font-extrabold">টুলস</h2></div>'+groups.map(([n,l])=>`<div><p class="text-xs font-extrabold mb-2 px-1 text-slate-500">${n}</p><div class="grid grid-cols-3 gap-2">${l.map(k=>`<button type="button" data-t="${k}" class="glass-card rounded-2xl py-3 px-1 flex flex-col items-center gap-2 text-[11px] font-bold text-center btn-press"><span class="flex items-center justify-center w-10 h-10 rounded-xl" style="color:${ic[k][1]};background:${ic[k][1]}22"><i data-lucide="${ic[k][0]}" class="w-5 h-5"></i></span><span>${T[k][0]}</span></button>`).join('')}</div></div>`).join('');
g.onclick=e=>{const k=e.target.closest('[data-t]')?.dataset.t;if(k){cur=k;draw();openModal('xToolModal')}};
pg.appendChild(g);document.body.appendChild(pg);
const grid=$('mainBottomNav').firstElementChild,nb=document.createElement('button');grid.className='max-w-md mx-auto px-1 py-1.5 grid grid-cols-6 gap-0.5';
nb.type='button';nb.className='nav-item-btn flex flex-col items-center justify-center py-1.5 rounded-2xl text-[10px] font-bold text-slate-600 dark:text-slate-400 btn-press';
nb.innerHTML='<i data-lucide="wrench" class="w-4 h-4 mb-0.5"></i><span>টুলস</span>';grid.insertBefore(nb,$('topSettingsBtn'));refreshIcons();
const shut=()=>{pg.classList.add('hidden');nb.classList.remove('active')};
nb.onclick=()=>{pg.classList.remove('hidden');document.querySelectorAll('.nav-item-btn').forEach(b=>b.classList.remove('active','bg-teal-600'));nb.classList.add('active')};
const sw=window.switchTab;window.switchTab=function(t){shut();sw(t);document.querySelector(`.nav-item-btn[data-tab="${t==='notes'?'tasks':t}"]`)?.classList.add('active')};
grid.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b!==nb){shut();if(b.dataset.tab===state.activeTab)b.classList.add('active')}});
const back=window.appBack;window.appBack=()=>{if(!pg.classList.contains('hidden')&&!document.querySelector('[id$="Modal"]:not(.hidden)')){switchTab(state.activeTab);return true}return back()};
// floating add button + voice entry
const fab=(label,bottom,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.className='fixed right-4 z-30 w-12 h-12 rounded-full bg-teal-600 text-white text-2xl font-bold shadow-lg btn-press';b.style.bottom=bottom;b.onclick=fn;document.body.appendChild(b)};

window.voiceOk=s=>{const t=s.replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/,/g,''),n=t.match(/\d+(\.\d+)?/);
 openTxModal(/আয়|পেলাম|বেতন|income/.test(s.normalize('NFC'))?'income':'expense');$('txAmountInput').value=n?n[0]:'';$('txNoteInput').value=s};
// calculator in the amount field
const am=$('txAmountInput');am.type='text';am.inputMode='tel';am.placeholder='যেমন: 120+350';
const calc=()=>{const v=am.value.replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/#/g,'+');if(/^[\d+\-*\/. ]+$/.test(v))try{const r=Function('return ('+v+')')();if(isFinite(r))am.value=Math.round(r*100)/100}catch(e){}};
am.addEventListener('blur',calc);const sub=window.submitTransactionModal;window.submitTransactionModal=function(){calc();sub()};
// home screen widget
const wid=()=>A&&A.widget(formatMoney(Object.values(computeMainWalletBalances()).reduce((a,b)=>a+b,0)));
const ss=window.saveState;window.saveState=function(){ss();wid()};wid();
});

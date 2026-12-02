if(PAGE=='admin')document.documentElement.style.setProperty('--ink','#2b1b4d');

const UNITS={lab:'Laboratory / HOD',hostel:'Hall Warden',affairs:"Students' Affairs",adv:'Advancement Centre',library:'Library',sports:'Sports',bursary:'Bursary'};
const KEYS=Object.keys(UNITS),DEP={Accommodation:10000,Examination:5000,'Lab breakages':5000,"Students' Union":2000,Games:1000,Laundry:1000};
const DEPT=Object.values(DEP).reduce((a,b)=>a+b,0),SES=['2020/2021','2021/2022','2022/2023','2023/2024','2024/2025'];
const $=s=>document.querySelector(s),f=n=>'₦'+Number(n).toLocaleString(),now=()=>new Date().toLocaleDateString();
const ok=i=>['paid','cleared','waived'].includes(i.st),unitOk=(m,u)=>!S.items.some(i=>i.m==m&&i.u==u&&!ok(i));
const allOk=m=>KEYS.every(u=>unitOk(m,u)),debt=m=>S.items.filter(i=>i.m==m&&!ok(i)).reduce((a,i)=>a+i.a,0);
const L=(t,u,k)=>S.log.unshift({t,u,k,w:new Date().toLocaleString()}),uid=()=>'i'+Date.now().toString(36)+Math.floor(Math.random()*999);
const seedCodes=()=>[{c:'ADMIN-2026',n:'System Admin',u:'admin',t:now(),st:'active'},{c:'REG-DEMO-0001',n:'Demo Registrar',u:'reg',t:now(),st:'active'},{c:'LAB-DEMO-0001',n:'Demo Lab Officer',u:'lab',t:now(),st:'active'}];
let S,user=JSON.parse(sessionStorage.cl_user||'null'),q='',fs;
function seed(){const it=(m,u,d,a,st='open')=>({id:uid(),m,u,d,a,st,by:UNITS[u],t:now()});
return{students:{'BDG/20/0001':{name:'Ade Samuel',dept:'Building',sessions:SES},'CSC/20/0002':{name:'Grace Bello',dept:'Computer Science',sessions:SES},'PMT/20/0003':{name:'Tunde Ojo',dept:'Project Management Tech.',sessions:SES}},
items:[it('BDG/20/0001','lab','Broken theodolite lens',15000),it('BDG/20/0001','library','Unreturned book: Structural Analysis',2500),it('PMT/20/0003','hostel','Damaged window louvre',8000)],cert:{},final:{},log:[],codes:seedCodes()}}
function save(){localStorage.cl=JSON.stringify(S);if(fs)fs.set(JSON.parse(JSON.stringify(S)));render()}
async function sync(){if(!window.FIREBASE_CONFIG)return;
for(const s of['app','firestore'])await new Promise(r=>{const e=document.createElement('script');e.src='https://www.gstatic.com/firebasejs/10.12.2/firebase-'+s+'-compat.js';e.onload=r;document.head.appendChild(e)});
firebase.initializeApp(FIREBASE_CONFIG);fs=firebase.firestore().doc('clearease/state');
fs.onSnapshot(d=>{if(d.exists){S=d.data();S.items=S.items||[];S.log=S.log||[];S.cert=S.cert||{};S.final=S.final||{};S.codes=S.codes||seedCodes();render()}else fs.set(JSON.parse(JSON.stringify(S)))})}
// ---- actions
function doLogin(role){if(role=='s'){const m=$('#lm').value.trim().toUpperCase();if(!S.students[m])return alert('Matric number not found. Try BDG/20/0001');user={r:'s',m}}
else{const c=$('#lc').value.trim().toUpperCase(),k=S.codes.find(x=>x.c==c&&x.st=='active');if(!k)return alert('Invalid or revoked access code. Ask the admin for a new one.');
if((k.u=='admin')!=(PAGE=='admin'))return alert(PAGE=='admin'?'This page is for the admin only.':'Admins sign in on the separate admin page (admin.html).');
k.last=new Date().toLocaleString();user={r:k.u=='admin'?'a':'u',u:k.u,n:k.n,c:k.c};L(k.n+' signed in',k.u,'in')}
sessionStorage.cl_user=JSON.stringify(user);save()}
function gen(){const n=$('#gn').value.trim(),u=$('#gu').value;if(!n)return alert('Enter the full name of the staff member.');
const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=k=>Array.from({length:k},()=>A[Math.floor(Math.random()*A.length)]).join(''),c=u.toUpperCase().slice(0,4)+'-'+r(4)+'-'+r(4);
S.codes.push({c,n,u,t:now(),st:'active'});L('Admin generated an access code for '+n+' ('+(UNITS[u]||'Registrar')+')','admin','gen');save();alert('Access code for '+n+':\n\n'+c+'\n\nSend it to them privately. It works for one person only.')}
function revoke(c){const k=S.codes.find(x=>x.c==c);k.st='revoked';L('Admin revoked the access code of '+k.n,'admin','gen');save()}
function addStu(){const m=$('#sm').value.trim().toUpperCase(),n=$('#sn').value.trim();if(!m||!n)return alert('Enter a matric number and a name.');
S.students[m]={name:n,dept:$('#sd').value.trim()||'-',sessions:SES};L('Admin added student '+m,'admin','gen');save()}
function out(){user=null;sessionStorage.removeItem('cl_user');render()}
function pay(id){const i=S.items.find(x=>x.id==id);if(!confirm('DEMO PAYMENT of '+f(i.a)+' for "'+i.d+'". Pay now?'))return;
i.st='paid';i.how='Paid on portal (demo)';L('PAYMENT '+f(i.a)+' received from '+i.m+' for "'+i.d+'"',i.u,'pay');save()}
function dispute(id){const i=S.items.find(x=>x.id==id),r=prompt('Why is this charge wrong?');if(!r)return;i.st='disputed';i.note=r;L('DISPUTE by '+i.m+' on "'+i.d+'": '+r,i.u,'dsp');save()}
function clr(id){const i=S.items.find(x=>x.id==id);i.st='cleared';i.how='Returned / repaired';L(i.by+' cleared "'+i.d+'" for '+i.m,i.u,'clr');save()}
function waive(id){const i=S.items.find(x=>x.id==id);i.st='waived';i.how='Waived by Registrar';L('Registrar waived "'+i.d+'" for '+i.m,i.u,'reg');save()}
function uphold(id){const i=S.items.find(x=>x.id==id);i.st='open';i.note+=' (upheld by Registrar)';L('Registrar upheld "'+i.d+'" for '+i.m,i.u,'reg');save()}
function add(){const m=$('#fm').value,d=$('#fd').value.trim(),a=+$('#fa').value,u=user.u;if(!d||!(a>0))return alert('Enter a description and an amount.');
if(u=='bursary'){const se=$('#fs').value.trim();if(se&&!S.students[m].sessions.includes(se)){L('BLOCKED invalid fee "'+d+'" ('+se+') for '+m+': not registered that session','bursary','blk');save();return alert('Blocked: '+m+' was not registered in '+se+'. This fee is invalid and has been logged.')}}
S.items.push({id:uid(),m,u,d,a,st:'open',by:UNITS[u]+' ('+user.n+')',t:now()});L('Charge '+f(a)+' "'+d+'" added to '+m,u,'add');save()}
function bulk(){let n=0;Object.keys(S.students).forEach(m=>{if(unitOk(m,user.u)&&!S.cert[m+'|'+user.u]){S.cert[m+'|'+user.u]=now();n++}});L('Bulk clearance: '+n+' students certified',user.u,'blk2');save();alert(n+' students certified as cleared.')}
function finAll(){let n=0;Object.keys(S.students).forEach(m=>{if(allOk(m)&&!S.final[m]){S.final[m]={d:now(),ref:'FUTA/CLR/'+new Date().getFullYear()+'/'+Math.floor(1000+Math.random()*9000)};n++}});
L('Registrar bulk-cleared '+n+' students','reg','reg');save();alert(n+' students given final clearance.')}
// ---- views
const badge=(c,t)=>'<span class="stamp '+c+'">'+t+'</span>';
const stl={open:'<b class=r>Owing</b>',paid:'<b class=g>Paid</b>',cleared:'<b class=g>Cleared</b>',waived:'<b class=g>Waived</b>',disputed:'<b class=a>Disputed</b>'};
function row(i,w){return'<div class=it>'+i.d+' · '+f(i.a)+' · '+stl[i.st]+'<br><small>Added by '+i.by+' on '+i.t+(i.how?' · '+i.how:'')+(i.note?' · Note: '+i.note:'')+'</small><br>'+
(w=='s'&&i.st=='open'?'<button onclick="pay(\''+i.id+'\')">Pay now (demo)</button><button class=w onclick="dispute(\''+i.id+'\')">This is wrong</button>':'')+
(w=='u'&&(i.st=='open')?'<button onclick="clr(\''+i.id+'\')">Mark returned / repaired</button>':'')+'</div>'}
function stu(){const m=user.m,s=S.students[m],n=KEYS.filter(u=>unitOk(m,u)).length,F=S.final[m],tot=n+(F?1:0);
return'<h2>'+s.name+'</h2><p class=m>'+m+' · '+s.dept+'</p><div class=bar><i style="width:'+tot/8*100+'%"></i></div><p><b>'+tot+' of 8</b> clearance points done</p>'+
KEYS.map(u=>{const c=unitOk(m,u);return'<div class="card '+(c?'ok':'no')+'">'+badge(c?'g':'r',c?'CLEARED':'NOT CLEARED')+'<b>'+UNITS[u]+'</b>'+(c&&S.cert[m+'|'+u]?'<br><small>Certified '+S.cert[m+'|'+u]+'</small>':'')+S.items.filter(i=>i.m==m&&i.u==u).map(i=>row(i,'s')).join('')+'</div>'}).join('')+
'<div class="card '+(F?'ok':'no')+'">'+badge(F?'g':allOk(m)?'a':'r',F?'CLEARED':allOk(m)?'WITH REGISTRAR':'LOCKED')+'<b>Registrar (final)</b><br><small>'+(F?'Ref '+F.ref:'Opens when all 7 units above are cleared.')+'</small></div>'+
'<div class=card><b>Refund estimate (Bursary)</b><table>'+Object.entries(DEP).map(([k,v])=>'<tr><td>'+k+' deposit</td><td>'+f(v)+'</td></tr>').join('')+'<tr><td>Outstanding debts</td><td>− '+f(debt(m))+'</td></tr><tr><td><b>'+(DEPT-debt(m)>=0?'Refund':'To pay')+'</b></td><td><b>'+f(Math.abs(DEPT-debt(m)))+'</b></td></tr></table></div>'+
(F?'<button onclick="print()">Print clearance form</button><div class=sheet><h3>Federal University of Technology, Akure<br>Certificate of Clearance</h3><p>'+s.name+' ('+m+'), '+s.dept+', is cleared by all units:</p><table>'+KEYS.map(u=>'<tr><td>'+UNITS[u]+'</td><td>Cleared</td></tr>').join('')+'<tr><td>Registrar</td><td>Cleared '+F.d+'</td></tr></table><p>Refund: <b>'+f(DEPT-debt(m))+'</b><br>Reference: <b>'+F.ref+'</b></p></div>':'')}
function staff(){const u=user.u,Q=q.toUpperCase(),ms=Object.keys(S.students).filter(m=>m.includes(Q)||S.students[m].name.toUpperCase().includes(Q)),B=u=='bursary';
return'<h2>'+UNITS[u]+'</h2><p class=m>Signed in as '+user.n+'</p><button onclick="bulk()">Certify all students with no issues</button>'+
'<div class=card><b>Add a charge</b><select id=fm>'+Object.keys(S.students).map(m=>'<option>'+m+'</option>').join('')+'</select><input id=fd placeholder="What happened? e.g. Broken beaker"><input id=fa type=number placeholder="Amount (₦)">'+(B?'<input id=fs placeholder="School fee session, e.g. 2025/2026 (optional)">':'')+'<button onclick="add()">Add charge</button></div>'+
'<input placeholder="Search by matric or name, then press Enter" value="'+q+'" onchange="q=this.value;render()">'+
ms.map(m=>{const c=unitOk(m,u);return'<div class="card '+(c?'ok':'no')+'">'+badge(c?'g':'r',c?'CLEARED':'OWING')+'<b>'+S.students[m].name+'</b> <small>'+m+'</small>'+S.items.filter(i=>i.m==m&&i.u==u).map(i=>row(i,'u')).join('')+(B?'<br><small>Refund: '+f(DEPT-debt(m))+'</small>':'')+'</div>'}).join('')+
'<div class=card><b>Payments received here</b>'+(S.log.filter(x=>x.k=='pay'&&x.u==u).slice(0,6).map(x=>'<div class=it>'+x.t+'<br><small>'+x.w+'</small></div>').join('')||'<br><small>None yet.</small>')+'</div>'}
function reg(){const ms=Object.keys(S.students),el=ms.filter(m=>allOk(m)&&!S.final[m]),done=ms.filter(m=>S.final[m]).length,ds=S.items.filter(i=>i.st=='disputed');
return'<h2>Registrar</h2><p class=m>Signed in as '+user.n+'</p><div class=card><b>Ready for final clearance: '+el.length+'</b><br><small>Cleared by all 7 units. Students who finish at the other units later will show up here on their own.</small><br><button onclick="finAll()"'+(el.length?'':' disabled')+'>Bulk clear all '+el.length+' students</button><table>'+el.slice(0,20).map(m=>'<tr><td>'+S.students[m].name+'</td><td><small>'+m+'</small></td></tr>').join('')+'</table>'+(el.length>20?'<small>and '+(el.length-20)+' more</small>':'')+'</div>'+
'<div class=card><b>Summary</b><br>Finally cleared: '+done+'<br>Still waiting on a unit: '+(ms.length-done-el.length)+'</div>'+
'<div class=card><b>Disputed charges</b>'+(ds.map(i=>'<div class=it>'+i.m+': '+i.d+' ('+f(i.a)+') by '+i.by+'<br><small>Student says: '+i.note+'</small><br><button onclick="waive(\''+i.id+'\')">Waive charge</button><button class=w onclick="uphold(\''+i.id+'\')">Uphold charge</button></div>').join('')||'<br><small>No disputes.</small>')+'</div>'+
'<div class=card><b>Audit log</b> <small>(cannot be edited)</small>'+S.log.slice(0,15).map(x=>'<div class=it>'+x.t+'<br><small>'+x.w+'</small></div>').join('')+'</div>'}
function adm(){return'<h2>Admin panel</h2><p class=m>Create and control staff access</p><div class=card><b>Generate a unique access code</b><input id=gn placeholder="Full name of staff member"><select id=gu>'+KEYS.map(u=>'<option value='+u+'>'+UNITS[u]+'</option>').join('')+'<option value=reg>Registrar</option></select><button onclick="gen()">Generate code</button></div>'+
'<div class=card><b>Access codes</b>'+(S.codes.filter(x=>x.u!='admin').map(k=>'<div class=it><b>'+k.c+'</b> '+(k.st=='active'?'<b class=g>Active</b>':'<b class=r>Revoked</b>')+'<br><small>'+k.n+' · '+(UNITS[k.u]||'Registrar')+' · created '+k.t+(k.last?' · last used '+k.last:'')+'</small>'+(k.st=='active'?'<br><button class=d onclick="revoke(\''+k.c+'\')">Revoke</button>':'')+'</div>').join(''))+'</div>'+
'<div class=card><b>Add a student (demo data)</b><input id=sm placeholder="Matric number"><input id=sn placeholder="Full name"><input id=sd placeholder="Department"><button onclick="addStu()">Add student</button></div>'+
'<div class=card><b>Audit log</b>'+S.log.slice(0,15).map(x=>'<div class=it>'+x.t+'<br><small>'+x.w+'</small></div>').join('')+'</div>'}
function login(){if(PAGE=='admin')return'<h2>Admin sign in</h2><p class=m>Only the system administrator can open this page.</p><div class=card><b>Admin code</b><input id=lc type=password placeholder="Admin code"><button onclick="doLogin(\'u\')">Open admin panel</button></div>';return'<h2>Staff clearance portal</h2><p class=m>Each staff member signs in with their own access code from the admin.</p>'+
'<div class=card><b>Staff access code</b><input id=lc placeholder="Your access code" autocapitalize=characters><button onclick="doLogin(\'u\')">Open my portal</button></div>'+
'<div class=card><b>Student view (preview)</b><br><small>Students see this inside the FUTA portal, not here. It is shown for the demo.</small><input id=lm list=dl placeholder="Matric number, e.g. BDG/20/0001"><datalist id=dl>'+Object.keys(S.students).map(m=>'<option>'+m+'</option>').join('')+'</datalist><button class=w onclick="doLogin(\'s\')">Preview student view</button></div>'+
'<button class=w onclick="if(confirm(\'Reset all demo data?\')){S=seed();save()}">Reset demo data</button>'}
function render(){if(user&&(user.r=='a')!=(PAGE=='admin')){user=null;sessionStorage.removeItem('cl_user')}
if(user&&user.c){const k=S.codes.find(x=>x.c==user.c);if(!k||k.st!='active'){user=null;sessionStorage.removeItem('cl_user')}}
$('#app').innerHTML='<header><b>'+(PAGE=='admin'?'ClearEase Admin':'ClearEase')+'</b>'+(user?'<button class=w onclick="out()">Log out</button>':'<small style=color:#cfe>FUTA Clearance</small>')+'</header><main>'+(!user?login():user.r=='s'?stu():user.r=='a'?adm():user.u=='reg'?reg():staff())+'</main>'}
S=JSON.parse(localStorage.cl||'null')||seed();S.codes=S.codes||seedCodes();S.items=S.items||[];S.log=S.log||[];render();sync();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');

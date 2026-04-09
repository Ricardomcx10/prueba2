/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   Ã†THER â€” CINEMATIC APP LOGIC
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */

let mx = 0, my = 0;
document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

// â•â• BRIDGE: Three.js engine (bg.js) controla el fondo â•â•
// Ocultar canvas heredado
const _oc = document.getElementById('c'); if (_oc) _oc.style.display = 'none';

// Sincronizar warp con Three.js
window._warpTarget = 1;  // empezar en calma (bg.js arranca con warp alto)

// Parallax 3D Bento
document.addEventListener('mousemove', (e) => {
  const nx = (e.clientX / innerWidth) - 0.5, ny = (e.clientY / innerHeight) - 0.5;
  document.querySelectorAll('.hcard').forEach(c => {
    c.style.transform = `perspective(1000px) rotateX(${ny * -7}deg) rotateY(${nx * 7}deg)`;
  });
});
document.addEventListener('mouseleave', () => {
  document.querySelectorAll('.hcard').forEach(c => { c.style.transform = ''; });
});


const $ = id => document.getElementById(id);
const toast = (msg, ico = '✦') => {
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<span style="font-size:16px">${ico}</span><span>${msg}</span>`;
  $('toasts').appendChild(t);
  setTimeout(() => t.remove(), 3200);
};

const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

// â•â• USER DATABASE (localStorage) â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function getUsers() { return JSON.parse(localStorage.getItem('aether-users') || '[]'); }
function saveUsers(u) { localStorage.setItem('aether-users', JSON.stringify(u)); }
function findUser(email) { return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase()); }

// â•â• AUTH STATE â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
let currentUser = null;
let activeTab = 'login';

function showMsg(txt, type = 'err') {
  const el = $('auth-msg');
  el.className = 'auth-msg show ' + type;
  el.innerHTML = `<span>${type === 'err' ? 'âš ' : 'âœ“'}</span><span>${txt}</span>`;
  setTimeout(() => { el.className = 'auth-msg'; }, 4000);
}

function switchTab(tab) {
  activeTab = tab;
  const ind = $('tab-ind');
  $('tb-login').classList.toggle('active', tab === 'login');
  $('tb-reg').classList.toggle('active', tab === 'register');
  $('f-login').classList.toggle('hidden', tab !== 'login');
  $('f-reg').classList.toggle('hidden', tab !== 'register');
  ind.classList.toggle('right', tab === 'register');
  $('auth-msg').className = 'auth-msg';
}

function toggleEye(id, btn) {
  const inp = $(id);
  inp.type = inp.type === 'password' ? 'text' : 'password';
  btn.textContent = inp.type === 'password' ? 'ðŸ‘' : 'ðŸ™ˆ';
}

function checkStrength(v) {
  let s = 0;
  if (v.length >= 6) s++;
  if (v.length >= 10) s++;
  if (/[A-Z]/.test(v)) s++;
  if (/[0-9]/.test(v)) s++;
  if (/[^A-Za-z0-9]/.test(v)) s++;
  const bar = $('str-bar'), lbl = $('str-lbl');
  const cols = ['#f87171','#fb923c','#fbbf24','#34d399','#00fff2'];
  const labels = ['Muy dÃ©bil','DÃ©bil','Regular','Buena','Excelente'];
  bar.style.width = (s * 20) + '%';
  bar.style.background = cols[s - 1] || '#f87171';
  lbl.textContent = s ? labels[s - 1] : 'Introduce una contraseÃ±a';
  lbl.style.color = cols[s - 1] || 'var(--muted)';
}

function doLogin(e) {
  e.preventDefault();
  const email = $('lin-email').value.trim();
  const pass = $('lin-pass').value;
  const user = findUser(email);
  if (!user) {
    showMsg('No encontramos esta cuenta en el sistema. Â¿Deseas <strong>crearla ahora</strong>?', 'err');
    setTimeout(() => switchTab('register'), 2800);
    return;
  }
  if (user.password !== btoa(pass)) { showMsg('ContraseÃ±a incorrecta.', 'err'); return; }
  showMsg('Â¡Bienvenido, ' + user.name + '!', 'ok');
  setTimeout(() => launchDash(user), 900);
}

function doRegister(e) {
  e.preventDefault();
  const name = $('rin-name').value.trim();
  const email = $('rin-email').value.trim();
  const pass = $('rin-pass').value;
  if (findUser(email)) { showMsg('Ya existe. Inicia sesiÃ³n.', 'err'); setTimeout(() => switchTab('login'), 2200); return; }
  if (pass !== $('rin-conf').value) { showMsg('ContraseÃ±as no coinciden.', 'err'); return; }
  if (pass.length < 6) { showMsg('MÃ­nimo 6 caracteres.', 'err'); return; }
  const users = getUsers();
  const newUser = { name, email, password: btoa(pass), created: new Date().toISOString() };
  users.push(newUser); saveUsers(users);
  showMsg('Â¡Cuenta creada exitosamente!', 'ok');
  setTimeout(() => launchDash(newUser), 900);
}

// QUICK ACCESS (social mock)
function quickAccess(provider) {
  const u = { name: 'Usuario ' + provider, email: provider.toLowerCase() + '@social.com', password: '', created: new Date().toISOString() };
  launchDash(u);
}

function launchDash(user) {
  currentUser = user;
  localStorage.setItem('aether-session', user.email);
  const authEl = $('auth');
  authEl.style.transition = 'opacity .6s ease, transform .6s ease';
  authEl.style.opacity = '0'; authEl.style.transform = 'scale(1.04) translateY(-20px)';
  
  warpTarget = 40; warpSpeed = 10;
  
  setTimeout(() => {
    authEl.classList.add('hidden');
    const dash = $('dash');
    dash.classList.remove('hidden');
    dash.classList.add('dash-warp-in');
    setTimeout(() => { dash.classList.remove('dash-warp-in'); }, 1600);
    setTimeout(() => { warpTarget = 1; }, 500);
    initDash(user);
  }, 620);
}

$('btn-logout').addEventListener('click', () => {
  localStorage.removeItem('aether-session');
  currentUser = null;
  const dash = $('dash');
  dash.style.transition = 'opacity .5s ease'; dash.style.opacity = '0';
  setTimeout(() => {
    dash.classList.add('hidden'); dash.style.opacity = '';
    const auth = $('auth');
    auth.classList.remove('hidden'); auth.style.opacity = '0'; auth.style.transform = 'scale(.97)';
    auth.style.transition = 'opacity .5s ease, transform .5s ease';
    requestAnimationFrame(() => { auth.style.opacity = '1'; auth.style.transform = 'none'; });
    $('f-login').reset(); $('f-reg').reset();
  }, 520);
});

// â•â• DASHBOARD INIT â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function initDash(user) {
  const av = $('avatar-btn');
  if (av) { av.textContent = user.name.charAt(0).toUpperCase(); }
  initNav(); initClock(); startClock();
  fetchWeather($('city-in').value);
  initPomodoro();
  initNotes();
  renderTodos();
  loadQuote();
  initThemes();
  initExtraWidgets();
  initCmdPal();
  updateStats();
}

function switchAppStr(secId) {
  document.querySelectorAll('.sbn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.dsec').forEach(s => s.classList.remove('active'));
  const b = document.querySelector(`.sbn[data-s="${secId}"]`);
  if (b) b.classList.add('active');
  const sc = $('s-' + secId);
  if (sc) sc.classList.add('active');
}

function initNav() {
  document.querySelectorAll('.sbn[data-s]').forEach(btn => {
    btn.addEventListener('click', () => switchAppStr(btn.dataset.s));
  });
  const zenBtn = $('btn-zen');
  if (zenBtn) zenBtn.addEventListener('click', toggleZen);
}

// â•â• CLOCK â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
const DAYS_ES = ['Domingo','Lunes','Martes','MiÃ©rcoles','Jueves','Viernes','SÃ¡bado'];
const MONTHS_ES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

function initClock() { updateClock(); }
function startClock() { setInterval(updateClock, 1000); }

function updateClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2,'0');
  const m = String(now.getMinutes()).padStart(2,'0');
  const s = String(now.getSeconds()).padStart(2,'0');
  const day = DAYS_ES[now.getDay()];
  const month = MONTHS_ES[now.getMonth()];

  if ($('live-clock')) $('live-clock').textContent = h + ':' + m;
  if ($('big-clock')) {
    $('big-clock').childNodes[0].textContent = h + ':' + m + ':';
    $('clock-s').textContent = s;
  }
  if ($('clock-date')) $('clock-date').textContent = `${day}, ${now.getDate()} de ${month} de ${now.getFullYear()}`;

  const hr = now.getHours();
  const name = currentUser ? currentUser.name.split(' ')[0] : '';
  const greeting = hr < 12 ? `â˜€ï¸ Buenos dÃ­as, ${name}` : hr < 18 ? `ðŸŒ¤ Buenas tardes, ${name}` : `ðŸŒ™ Buenas noches, ${name}`;
  if ($('tbar-greet')) $('tbar-greet').textContent = greeting;
  if ($('tbar-date')) $('tbar-date').textContent = `${day}, ${now.getDate()} de ${month}`;

  const elapsed = hr*3600 + now.getMinutes()*60 + now.getSeconds();
  const pct = Math.floor((elapsed/86400)*100);
  if ($('dprog')) $('dprog').style.width = pct + '%';
  if ($('dpct')) $('dpct').textContent = pct + '%';

  const d2 = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const dn = d2.getUTCDay() || 7;
  d2.setUTCDate(d2.getUTCDate() + 4 - dn);
  const ys = new Date(Date.UTC(d2.getUTCFullYear(),0,1));
  const wk = Math.ceil((((d2-ys)/86400000)+1)/7);
  if ($('wk-badge')) $('wk-badge').textContent = `Semana ${wk}`;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local';
  if ($('tz-badge')) $('tz-badge').textContent = tz.split('/').pop().replace(/_/g,' ');
  
  // Dual clock
  if ($('dual-badge')) {
    try {
      const db = new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Tokyo',hour:'2-digit',minute:'2-digit',hour12:false}).format(now);
      $('dual-badge').textContent = `TYO: ${db}`;
    }catch(e){}
  }
}

// â•â• WEATHER â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
const W_IC = {0:'â˜€ï¸',1:'ðŸŒ¤ï¸',2:'â›…',3:'â˜ï¸',45:'ðŸŒ«ï¸',48:'ðŸŒ«ï¸',51:'ðŸŒ¦ï¸',53:'ðŸŒ¦ï¸',55:'ðŸŒ§ï¸',61:'ðŸŒ§ï¸',63:'ðŸŒ§ï¸',65:'ðŸŒ§ï¸',71:'â„ï¸',73:'â„ï¸',75:'â„ï¸',80:'ðŸŒ¦ï¸',81:'ðŸŒ§ï¸',82:'â›ˆï¸',95:'â›ˆï¸'};
const W_TX = {0:'Despejado',1:'Mayormente despejado',2:'Parcialmente nublado',3:'Nublado',45:'Niebla',48:'Niebla',51:'Llovizna',53:'Llovizna moderada',55:'Llovizna densa',61:'Lluvia ligera',63:'Lluvia',65:'Lluvia fuerte',71:'Nevada',73:'Nevada',75:'Nevada fuerte',80:'Chubascos',81:'Chubascos',82:'Tormenta',95:'Tormenta'};

async function fetchWeather(city) {
  try {
    if ($('wdesc')) $('wdesc').textContent = 'Buscandoâ€¦';
    const g = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=es&format=json`)).json();
    if (!g.results?.length) { toast('Ciudad no encontrada', 'ðŸ”'); return; }
    const {latitude:lat, longitude:lon, name, country} = g.results[0];
    const w = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,visibility&wind_speed_unit=kmh&timezone=auto`)).json();
    const c = w.current;
    if ($('wemoji')) $('wemoji').textContent = W_IC[c.weather_code] || 'ðŸŒ¡ï¸';
    if ($('wtemp')) $('wtemp').textContent = Math.round(c.temperature_2m);
    if ($('wdesc')) $('wdesc').textContent = W_TX[c.weather_code] || 'â€”';
    if ($('wcity')) $('wcity').textContent = `ðŸ“ ${name}, ${country}`;
    if ($('whum')) $('whum').textContent = c.relative_humidity_2m + '%';
    if ($('wwind')) $('wwind').textContent = c.wind_speed_10m + ' km/h';
    if ($('wfeel')) $('wfeel').textContent = Math.round(c.apparent_temperature) + 'Â°C';
    if ($('wvis')) $('wvis').textContent = c.visibility ? (c.visibility/1000).toFixed(0)+' km' : 'â€”';
  } catch { toast('No se pudo obtener el clima', 'âš¡'); }
}
if ($('wgo')) $('wgo').addEventListener('click', () => { const v=$('city-in').value.trim(); if(v)fetchWeather(v); });
if ($('city-in')) $('city-in').addEventListener('keydown', e => { if(e.key==='Enter'){const v=e.target.value.trim();if(v)fetchWeather(v);}});

// â•â• POMODORO â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
const PMODES = { w:{d:25*60,l:'FOCO'}, s:{d:5*60,l:'DESCANSO'}, l:{d:15*60,l:'LARGO'} };
let pm = 'w', pr = PMODES.w.d, prun = false, piv = null, psess = 0;
const CIRC_S = 364.4, CIRC_B = 628.3;

function renderPomo() {
  const tot = PMODES[pm].d, pct = pr / tot;
  const mm = String(Math.floor(pr/60)).padStart(2,'0');
  const ss = String(pr%60).padStart(2,'0');
  const disp = mm+':'+ss;
  if ($('ring-time')) $('ring-time').textContent = disp;
  if ($('ring-arc')) $('ring-arc').style.strokeDashoffset = CIRC_S*(1-pct);
  if ($('big-time')) $('big-time').textContent = disp;
  if ($('big-arc')) $('big-arc').style.strokeDashoffset = CIRC_B*(1-pct);
}

function setPomoMode(mode) {
  pm = mode; pr = PMODES[mode].d; prun = false; clearInterval(piv);
  ['w','s','l'].forEach(k => {
    const pms = $('pm-'+k), fts = $('ft-'+k);
    if (pms) pms.classList.toggle('active', k===mode);
    if (fts) fts.classList.toggle('active', k===mode);
  });
  if ($('ring-mode')) $('ring-mode').textContent = PMODES[mode].l;
  if ($('big-mode')) $('big-mode').textContent = PMODES[mode].l;
  [$('pb-t'),$('fbt-t')].forEach(b => { if(b) b.textContent='â–¶'; });
  renderPomo();
}

function tickPomo() {
  if (pr <= 0) {
    clearInterval(piv); prun = false;
    [$('pb-t'),$('fbt-t')].forEach(b => { if(b) b.textContent='â–¶'; });
    const snd = $('snd-pomo'); if(snd) { snd.currentTime=0; snd.play().catch(()=>{}); }
    if (pm==='w') { psess++; updateStats(); toast('Â¡SesiÃ³n completada!', 'ðŸ…'); }
    else toast('Â¡Descanso terminado!', 'â°');
    return;
  }
  pr--; renderPomo();
}

function togglePomo() {
  if (prun) { clearInterval(piv); prun=false; [$('pb-t'),$('fbt-t')].forEach(b=>{if(b)b.textContent='â–¶';}); }
  else { piv=setInterval(tickPomo,1000); prun=true; [$('pb-t'),$('fbt-t')].forEach(b=>{if(b)b.textContent='â¸';}); }
}

function initPomodoro() {
  [$('pb-t'),$('fbt-t')].forEach(b => { if(b) b.addEventListener('click', togglePomo); });
  [$('pb-r'),$('fbt-r')].forEach(b => { if(b) b.addEventListener('click', ()=>setPomoMode(pm)); });
  [$('pb-s'),$('fbt-s')].forEach(b => { if(b) b.addEventListener('click', ()=>setPomoMode(pm==='w'?'s':'w')); });
  ['w','s','l'].forEach(k => {
    const pm_el = $('pm-'+k), ft_el = $('ft-'+k);
    if (pm_el) pm_el.addEventListener('click', () => setPomoMode(k));
    if (ft_el) ft_el.addEventListener('click', () => {
      document.querySelectorAll('.ftab').forEach(b=>b.classList.remove('active'));
      ft_el.classList.add('active');
      setPomoMode(k);
    });
  });
  renderPomo();
}

// â•â• NOTES â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
let notes = JSON.parse(localStorage.getItem('aether-n')||'{"General":""}');
let activeNote = 'General';

function renderNoteTabs() {
  const c = $('ntabs-row'); if(!c) return;
  c.innerHTML = '';
  Object.keys(notes).forEach(key => {
    const b = document.createElement('button');
    b.className = 'ntab' + (key===activeNote?' active':'');
    b.innerHTML = `<span>${key}</span>${key!=='General'?`<span class="ntab-x" data-k="${key}">Ã—</span>`:''}`;
    b.addEventListener('click', e => {
      if (e.target.classList.contains('ntab-x')) {
        if (!confirm(`Â¿Eliminar la nota "${e.target.dataset.k}"?`)) return;
        delete notes[e.target.dataset.k];
        if (activeNote===e.target.dataset.k) activeNote='General';
        saveNotes(); renderNoteTabs(); loadNote(); return;
      }
      activeNote=key; renderNoteTabs(); loadNote();
    });
    c.appendChild(b);
  });
  const add = document.createElement('button');
  add.className='ntab'; add.style.borderStyle='dashed'; add.textContent='+ Nueva';
  add.addEventListener('click', () => {
    const n = prompt('Nombre de la nueva nota:');
    if (n && n.trim() && !notes[n.trim()]) {
      notes[n.trim()]=''; activeNote=n.trim(); saveNotes(); renderNoteTabs(); loadNote();
    }
  });
  c.appendChild(add);
}

function loadNote() {
  const ta = $('note-area'); if(!ta) return;
  ta.value = notes[activeNote] || '';
  updateCharCount();
}
function saveNotes() { localStorage.setItem('aether-n',JSON.stringify(notes)); updateStats(); }
function updateCharCount() { const ta=$('note-area'); if(ta&&$('nchar')) $('nchar').textContent = ta.value.length+' caracteres'; }

function initNotes() {
  renderNoteTabs(); loadNote();
  const ta = $('note-area');
  if (ta) ta.addEventListener('input', () => { notes[activeNote]=ta.value; updateCharCount(); });
  const ns = $('nsave'); const nc = $('ncopy'); const nd = $('ndl');
  if (ns) ns.addEventListener('click', () => { saveNotes(); toast('Nota guardada âœ“', 'âœŽ'); });
  if (nc) nc.addEventListener('click', () => { navigator.clipboard.writeText($('note-area').value).then(()=>toast('Copiado al portapapeles','ðŸ“‹')); });
  if (nd) nd.addEventListener('click', () => {
    const blob = new Blob([$('note-area').value],{type:'text/plain'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `aether-nota-${activeNote}-${Date.now()}.txt`; a.click();
    toast('Nota descargada','â¬‡');
  });
}

// â•â• TODOS & CONFETTI â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
let todos = JSON.parse(localStorage.getItem('aether-t')||'[]');
let tfilter = 'all';
const PDOTS = ['p0','p1','p2'];

function saveTodos() { localStorage.setItem('aether-t',JSON.stringify(todos)); updateStats(); }

function triggerConfetti() {
  const cvs = $('confetti-cvs'); if(!cvs) return;
  const ctx2 = cvs.getContext('2d');
  cvs.width = window.innerWidth; cvs.height = window.innerHeight;
  const p = [];
  for(let i=0;i<100;i++) {
    p.push({
      x: cvs.width/2, y: cvs.height,
      vx: (Math.random()-0.5)*15, vy: -(Math.random()*15+10),
      size: Math.random()*8+4,
      color: `hsl(${Math.random()*360},100%,60%)`
    });
  }
  let frame = 0;
  function drw() {
    ctx2.clearRect(0,0,cvs.width,cvs.height);
    let alive = false;
    p.forEach(pt => {
      pt.x+=pt.vx; pt.y+=pt.vy; pt.vy+=0.4;
      if (pt.y < cvs.height) alive=true;
      ctx2.fillStyle=pt.color; ctx2.fillRect(pt.x, pt.y, pt.size, pt.size);
    });
    if(alive && frame < 180) { frame++; requestAnimationFrame(drw); }
    else { ctx2.clearRect(0,0,cvs.width,cvs.height); }
  }
  drw();
}

function renderTodos() {
  const list = $('tlist'); if(!list) return;
  list.innerHTML = '';
  const filtered = todos.filter(t => tfilter==='all' ? true : tfilter==='done' ? t.done : !t.done);
  if (!filtered.length) {
    list.innerHTML = `<div style="text-align:center;color:var(--muted);padding:28px;font-size:13px;opacity:.6;">Sin tareas ${tfilter==='done'?'completadas':tfilter==='active'?'activas':''} âœ¨</div>`;
  }
  filtered.forEach(todo => {
    const ri = todos.indexOf(todo);
    const el = document.createElement('div');
    el.className = 'titem' + (todo.done?' done':'');
    el.innerHTML = `
      <div class="pdot ${PDOTS[todo.priority||0]}" data-i="${ri}"></div>
      <div class="tchk" data-i="${ri}">${todo.done?'âœ“':''}</div>
      <span class="ttxt">${esc(todo.text)}</span>
      <button class="tdel" data-i="${ri}">Ã—</button>`;
    el.querySelector('.tchk').addEventListener('click', e => {
      const i = +e.currentTarget.dataset.i; 
      todos[i].done=!todos[i].done; 
      if (todos[i].done && todos.filter(t=>!t.done).length===0) triggerConfetti();
      saveTodos(); renderTodos();
    });
    el.querySelector('.ttxt').addEventListener('click', e => {
      const i = +el.querySelector('.tchk').dataset.i; todos[i].done=!todos[i].done; saveTodos(); renderTodos();
    });
    el.querySelector('.tdel').addEventListener('click', e => {
      const i = +e.currentTarget.dataset.i; todos.splice(i,1); saveTodos(); renderTodos();
    });
    el.querySelector('.pdot').addEventListener('click', e => {
      const i = +e.currentTarget.dataset.i;
      todos[i].priority = ((todos[i].priority||0)+1)%3; saveTodos(); renderTodos();
    });
    list.appendChild(el);
    el.style.animationDelay = filtered.indexOf(todo)*40+'ms';
  });
  const done = todos.filter(t=>t.done).length;
  const pend = todos.length - done;
  if ($('tstat')) $('tstat').textContent = `${pend} pendiente${pend!==1?'s':''} Â· ${done} completada${done!==1?'s':''}`;
}

function addTodo() {
  const v = $('tinput').value.trim(); if(!v) return;
  const p = parseInt($('tprio').value)||0;
  todos.unshift({text:v, done:false, priority:p, id:Date.now()});
  $('tinput').value = ''; saveTodos(); renderTodos();
}

if ($('tadd')) $('tadd').addEventListener('click', addTodo);
if ($('tinput')) $('tinput').addEventListener('keydown', e => { if(e.key==='Enter') addTodo(); });
if ($('tclear')) $('tclear').addEventListener('click', () => { todos=todos.filter(t=>!t.done); saveTodos(); renderTodos(); toast('Tareas limpiadas','ðŸ—‘'); });

['tf-all','tf-act','tf-done'].forEach((id,i) => {
  const el = $(id); if(!el) return;
  el.addEventListener('click', () => {
    tfilter = ['all','active','done'][i];
    document.querySelectorAll('.tfilt').forEach(b=>b.classList.remove('active'));
    el.classList.add('active'); renderTodos();
  });
});

// â•â• STATS â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function animateNum(el, target) {
  const start = parseInt(el.textContent)||0;
  if (start===target) return;
  const dur = 600, step = 16, inc = (target - start) / (dur/step);
  let cur2 = start;
  const iv = setInterval(() => {
    cur2 += inc;
    if ((inc>0&&cur2>=target)||(inc<0&&cur2<=target)) { cur2=target; clearInterval(iv); }
    el.textContent = Math.round(cur2);
  }, step);
}

function updateStats() {
  const pend = todos.filter(t=>!t.done).length;
  const done = todos.filter(t=>t.done).length;
  const nc = Object.values(notes).filter(n=>n.trim().length>0).length;
  [['st-pending',pend],['st-done',done],['st-notes',nc],['st-sess',psess]].forEach(([id,val]) => {
    const el = $(id); if(!el) return;
    const n = el.querySelector('.st-n'); if(n) animateNum(n, val);
  });
  if ($('pomo-sess')) $('pomo-sess').textContent = 'Sesiones: ' + psess;
  if ($('fsess')) $('fsess').innerHTML = 'Sesiones completadas: <strong>' + psess + '</strong>';
}

// â•â• EXPERIENCIA PREMIUM (Nuevos Widgets y Efectos) â•â•

function initThemes() {
  const sel = $('theme-sel'); if(!sel) return;
  const sT = localStorage.getItem('aether-theme') || 'default';
  document.documentElement.dataset.theme = sT;
  sel.value = sT;
  sel.addEventListener('change', () => {
    document.documentElement.dataset.theme = sel.value;
    localStorage.setItem('aether-theme', sel.value);
  });
}

function initExtraWidgets() {
  // Goal
  const gIn = $('goal-in');
  if (gIn) {
    gIn.value = localStorage.getItem('aether-goal') || '';
    gIn.addEventListener('input', () => localStorage.setItem('aether-goal', gIn.value));
  }
  
  // Lofi
  const btn = $('lofi-play'), vol = $('lofi-vol'), snd = $('snd-lofi'), vis=$('lofi-vis');
  let isPlay = false;
  if (btn && snd) {
    btn.addEventListener('click', () => {
      if(isPlay) { snd.pause(); btn.innerHTML='â–¶'; vis?.classList.remove('playing'); }
      else { snd.play().catch(()=>{}); btn.innerHTML='â¸'; vis?.classList.add('playing'); }
      isPlay = !isPlay;
    });
    vol?.addEventListener('input', () => { snd.volume = vol.value; });
  }

  // Journal
  let cM = localStorage.getItem('aether-mood') || 'ðŸ˜';
  document.querySelectorAll('.mood-b').forEach(b => {
    if(b.dataset.m === cM) b.classList.add('active');
    b.addEventListener('click', () => {
      document.querySelectorAll('.mood-b').forEach(bb=>bb.classList.remove('active'));
      b.classList.add('active'); cM = b.dataset.m; localStorage.setItem('aether-mood', cM);
    });
  });
  const ja = $('j-area'), js = $('j-save');
  if(ja) ja.value = localStorage.getItem('aether-jin') || '';
  if(ja) ja.addEventListener('input', () => localStorage.setItem('aether-jin', ja.value));
  if(js) js.addEventListener('click', () => toast('Entrada de diario guardada','ðŸ’­'));

  // Quick Links
  let lks = JSON.parse(localStorage.getItem('aether-links')||'[{"n":"GitHub","u":"https://github.com"}]');
  const lr = $('links-wrap'), la=$('add-link');
  function rL() {
    if(!lr) return;
    lr.innerHTML='';
    lks.forEach((lk,i) => {
      const a = document.createElement('a'); a.className='link-b'; a.href=lk.u; a.target='_blank';
      a.innerHTML = `${esc(lk.n)}`;
      a.addEventListener('contextmenu', e=>{ e.preventDefault(); if(confirm('Â¿Borrar link?')){ lks.splice(i,1); localStorage.setItem('aether-links',JSON.stringify(lks)); rL();} });
      lr.appendChild(a);
    });
  }
  rL();
  if(la) la.addEventListener('click', ()=>{
    const n = prompt('Nombre del enlace:'); if(!n) return;
    let u = prompt('URL:'); if(!u) return;
    if(!u.startsWith('http')) u='https://'+u;
    lks.push({n,u}); localStorage.setItem('aether-links',JSON.stringify(lks)); rL();
  });

  // Export
  const be = $('btn-export');
  if(be) be.addEventListener('click', ()=>{ window.print(); });
}

// â•â• ZEN MODE â•â•
function toggleZen() {
  document.body.classList.toggle('zen-mode');
  if (document.body.classList.contains('zen-mode')) {
    switchAppStr('home'); // Ensure we are on home to see the big timer via CSS overrides
    toast('Modo Zen activado. Esc para salir.', 'â˜¯');
  }
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (document.body.classList.contains('zen-mode')) toggleZen();
    if (!$('cmd-pal').classList.contains('hidden')) toggleCmd();
  }
});

// â•â• COMMAND PALETTE â•â•
const CMD_DB = [
  {k:'home', l:'Ir a Inicio', i:'âŠž'}, {k:'focus', l:'Ir a Temporizador', i:'â—Ž'},
  {k:'notes', l:'Ir a Notas', i:'âœŽ'}, {k:'tasks', l:'Ir a Tareas', i:'âœ“'},
  {k:'zen', l:'Modo Zen', i:'â˜¯'}, {k:'lofi', l:'Reproducir/Pausar Focus Player', i:'ðŸŽµ'},
  {k:'t_void', l:'Tema: Void', i:'ðŸŒŒ'}, {k:'t_ocean', l:'Tema: Ocean', i:'ðŸŒŠ'},
  {k:'t_sakura', l:'Tema: Sakura', i:'ðŸŒ¸'}, {k:'t_inferno', l:'Tema: Inferno', i:'ðŸ”¥'}
];

function toggleCmd() {
  const p = $('cmd-pal'); if(!p) return;
  p.classList.toggle('hidden');
  if(!p.classList.contains('hidden')){ $('cmd-in').value=''; rCmd(''); $('cmd-in').focus(); }
}

document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); toggleCmd(); }
});
if($('cmd-bg')) $('cmd-bg').addEventListener('click', toggleCmd);

function rCmd(q) {
  const cl = $('cmd-list'); if(!cl) return;
  cl.innerHTML = '';
  const f = CMD_DB.filter(c => c.l.toLowerCase().includes(q.toLowerCase()));
  if(!f.length) { cl.innerHTML='<div style="padding:10px;color:var(--muted);text-align:center;">Sin resultados</div>'; return; }
  f.forEach((c, i) => {
    const d = document.createElement('div');
    d.className = 'cmd-item' + (i===0?' active':'');
    d.innerHTML = `<span>${c.i} &nbsp; ${c.l}</span><span class="cmd-k">â†µ</span>`;
    d.addEventListener('click', () => actCmd(c.k));
    d.addEventListener('mouseenter', () => {
      document.querySelectorAll('.cmd-item').forEach(x=>x.classList.remove('active'));
      d.classList.add('active');
    });
    cl.appendChild(d);
  });
}

if($('cmd-in')){
  $('cmd-in').addEventListener('input', e => rCmd(e.target.value));
  $('cmd-in').addEventListener('keydown', e => {
    const items = document.querySelectorAll('.cmd-item');
    if(!items.length) return;
    let idx = Array.from(items).findIndex(x=>x.classList.contains('active'));
    if (e.key === 'ArrowDown') { e.preventDefault(); items[idx]?.classList.remove('active'); idx=(idx+1)%items.length; items[idx].classList.add('active'); items[idx].scrollIntoView({block:'nearest'}); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); items[idx]?.classList.remove('active'); idx=(idx-1+items.length)%items.length; items[idx].classList.add('active'); items[idx].scrollIntoView({block:'nearest'}); }
    else if (e.key === 'Enter' && idx>=0) { e.preventDefault(); items[idx].click(); }
  });
}

function actCmd(k) {
  toggleCmd();
  if (['home','focus','notes','tasks'].includes(k)) switchAppStr(k);
  else if (k==='zen') toggleZen();
  else if (k==='lofi') $('lofi-play')?.click();
  else if (k.startsWith('t_')) {
    const v = k.split('_')[1];
    if($('theme-sel')) { $('theme-sel').value = v; $('theme-sel').dispatchEvent(new Event('change')); }
  }
}


// â•â• QUOTES â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
const QS = [
  {t:"La simplicidad es la mÃ¡xima sofisticaciÃ³n.",a:"Leonardo da Vinci"},
  {t:"El tiempo es el recurso mÃ¡s valioso. Una vez perdido, no regresa.",a:"Benjamin Franklin"},
  {t:"Tu tiempo es limitado. No lo desperdicies.",a:"Steve Jobs"},
  {t:"El Ã©xito es la suma de pequeÃ±os esfuerzos repetidos dÃ­a tras dÃ­a.",a:"Robert Collier"}
];
let qi = 0;
function showQuote(idx) {
  const qt = $('q-text'), qa = $('q-auth'); if(!qt) return;
  qt.style.opacity='0'; qt.style.transform='translateY(8px)';
  setTimeout(() => {
    qt.textContent = QS[idx].t; qa.textContent = 'â€” ' + QS[idx].a;
    qt.style.transition='all .4s ease'; qt.style.opacity='1'; qt.style.transform='none';
  }, 200);
}
function loadQuote() {
  const doy = Math.floor((new Date()-new Date(new Date().getFullYear(),0,0))/86400000);
  qi = doy % QS.length; showQuote(qi);
}
if ($('q-next')) $('q-next').addEventListener('click', () => { qi=(qi+1)%QS.length; showQuote(qi); });

// â•â• RIPPLE EFFECT ON BUTTONS â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
document.addEventListener('click', e => {
  const t = e.target.closest('button, .soc-btn, .acta, .cirb');
  if (!t) return;
  const r = document.createElement('span');
  const rect = t.getBoundingClientRect();
  r.style.cssText = `position:absolute;width:8px;height:8px;border-radius:50%;pointer-events:none;
    background:rgba(0,255,242,.6);left:${e.clientX-rect.left-4}px;top:${e.clientY-rect.top-4}px;
    transform:scale(0);animation:ripple .5s ease;z-index:99;`;
  if (getComputedStyle(t).position==='static') t.style.position='relative';
  t.appendChild(r);
  setTimeout(()=>r.remove(), 550);
});
const rippleStyle = document.createElement('style');
rippleStyle.textContent = '@keyframes ripple{to{transform:scale(20);opacity:0;}}';
document.head.appendChild(rippleStyle);

// â•â• 3D TILT ON CARDS â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
document.querySelectorAll('.hcard,.auth-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    if(window.innerWidth < 768) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(800px) rotateY(${x*4}deg) rotateX(${-y*4}deg) translateY(-2px)`;
  });
  card.addEventListener('mouseleave', () => { card.style.transform=''; });
});

// â•â• MAR AI CHATBOT (SUPERIOR INTELLIGENCE) â•â•â•â•â•â•â•â•â•â•â•â•
const marBtn = $('mar-ai-btn'); const marWin = $('mar-ai-win'); const marCls = $('mar-close');
const marBdy = $('mar-body'); const marIn = $('mar-in'); const marSnd = $('mar-send');

// Changed localstorage key to v2 to reset history for new schema
let marHist = JSON.parse(localStorage.getItem('aether-mar-v2')||'[]');

function toggleMar() { 
  marWin.classList.toggle('hidden'); 
  if(!marWin.classList.contains('hidden')){ 
    marIn.focus(); setTimeout(()=>marBdy.scrollTop=marBdy.scrollHeight,50); 
  } 
}
if(marBtn) marBtn.addEventListener('click', toggleMar);
if(marCls) marCls.addEventListener('click', toggleMar);

// Basic Markdown parser for AI responses (bold, code blocks, line breaks)
function parseGemiMd(text) {
  let safe = esc(text);
  safe = safe.replace(/```(\w*)\n([\s\S]*?)```/g, '<pre style="background:rgba(0,0,0,0.4);border:1px solid rgba(255,255,255,0.1);padding:10px;border-radius:8px;overflow-x:auto;margin:8px 0;"><code>$2</code></pre>');
  safe = safe.replace(/```([\s\S]*?)```/g, '<pre style="background:rgba(0,0,0,0.4);border:1px solid rgba(255,255,255,0.1);padding:10px;border-radius:8px;overflow-x:auto;margin:8px 0;"><code>$1</code></pre>');
  safe = safe.replace(/`([^`]+)`/g, '<code style="background:rgba(255,255,255,0.15);padding:2px 4px;border-radius:4px;color:var(--c1)">$1</code>');
  safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong style="color:#fff">$1</strong>');
  safe = safe.replace(/\*([^*]+)\*/g, '<i>$1</i>');
  return safe.replace(/\n/g, '<br>');
}

let isTyping = false;
function typeText(el, text, callback) {
  let i = 0; isTyping = true;
  function t() {
    if (i < text.length) {
      i += 2;
      el.innerHTML = parseGemiMd(text.slice(0, i)) + '<span class="cursor-blink">â–ˆ</span>';
      marBdy.scrollTop = marBdy.scrollHeight;
      requestAnimationFrame(t);
    } else {
      el.innerHTML = parseGemiMd(text);
      isTyping = false;
      if (callback) callback();
      marBdy.scrollTop = marBdy.scrollHeight;
    }
  }
  t();
}

function renderMar() {
  if(!marBdy) return;
  marBdy.innerHTML = marHist.length ? '' : '<div style="text-align:center;color:var(--muted);font-size:12px;margin-top:20px;font-family:\'JetBrains Mono\',monospace;">TERMINAL MAR // Enlace bio-digital listo. âœ¨</div>';
  marHist.forEach(m => {
    const d = document.createElement('div'); 
    d.className = 'mar-msg ' + (m.role==='user'?'usr':'ai');
    if (m.role === 'assistant' && m.typing) {
      marBdy.appendChild(d);
      typeText(d, m.content, () => {
        delete m.typing;
        localStorage.setItem('aether-mar-v2', JSON.stringify(marHist));
      });
    } else {
      d.innerHTML = m.role==='user' ? esc(m.content) : parseGemiMd(m.content);
      marBdy.appendChild(d);
    }
  });
  marBdy.scrollTop = marBdy.scrollHeight;
}
window.addEventListener('DOMContentLoaded', () => { 
  renderMar(); 
  
  // Auto-login if session exists
  const sess = localStorage.getItem('aether-session');
  if (sess) {
    let u = findUser(sess);
    if (!u && sess.includes('@social.com')) u = { name: 'Usuario', email: sess, password: '' };
    if (u) {
      $('auth').classList.add('hidden');
      $('dash').classList.remove('hidden');
      currentUser = u;
      initDash(u);
    }
  }
});

async function sendMar() {
  const v = marIn.value.trim(); if(!v) return;
  marIn.value = '';
  marHist.push({role:'user', content:v}); renderMar();

  // Flujo Inteligente: AutenticaciÃ³n por primera vez
  let apiKey = localStorage.getItem('aether-gemini-key');
  if (v.startsWith('AIza') && v.length > 30) {
    localStorage.setItem('aether-gemini-key', v);
    marHist.push({role:'assistant', content:"[sys_msg]: Â¡Enlace global con Gemini restablecido! Inteligencia operativa al 100%.", typing: true});
    localStorage.setItem('aether-mar-v2', JSON.stringify(marHist)); renderMar();
    return;
  }
  if (!apiKey) {
    marHist.push({role:'assistant', content:"ERROR 401 // Acceso Denegado.\n\nRequiere **Clave API Gemini Gratuita**.\n1. Visita [Google AI Studio](https://aistudio.google.com/app/apikey).\n2. Pega tu clave en este terminal para desbloquear funciones superiores.", typing: true});
    localStorage.setItem('aether-mar-v2', JSON.stringify(marHist)); renderMar();
    return;
  }
  
  const ld = document.createElement('div'); ld.className='mar-msg ai'; 
  ld.innerHTML='<span style="opacity:0.6;font-style:italic">Procesando...</span>'; 
  marBdy.appendChild(ld); marBdy.scrollTop=marBdy.scrollHeight;

  // MÃºltiples filtros para asegurar estructura perfecta para Gemini API
  let cleanHist = marHist.filter(m => !m.content.includes("Clave API") && !m.content.startsWith("AIza") && !m.content.includes("Â¡Enlace global") && !m.content.includes("Hubo un error") && !m.content.includes("Error: "));
  
  // Limitar historial para no sobrecargar
  cleanHist = cleanHist.slice(-6);

  // Gemini exige roles alternados, agrupamos los consecutivos
  let validContents = [];
  for(let i=0; i<cleanHist.length; i++){
      let roleToPush = cleanHist[i].role === 'assistant' ? 'model' : 'user';
      if(validContents.length > 0 && validContents[validContents.length-1].role === roleToPush){
          validContents[validContents.length-1].parts[0].text += "\n" + cleanHist[i].content;
      } else {
          validContents.push({ role: roleToPush, parts: [{ text: cleanHist[i].content }] });
      }
  }

  // Gemini requiere que el primer rol siempre sea 'user'
  if(validContents.length === 0 || validContents[0].role !== 'user') {
      validContents.unshift({ role: 'user', parts: [{ text: 'Hola MAR' }] });
  }

  // Pre-adjuntamos el "System Prompt" en el primer mensaje garantizando soporte 100% en v1beta sin fallas estructurales
  const sysPrompt = "INSTRUCCIONES DE SISTEMA: Eres Mar AI, asistente inteligente de Ã†ther. ActÃºas con la lÃ³gica de Gemini/GPT-4. Regla 1: Ajusta la longitud. Respuestas a saludos DEBEN ser cortas de 1 sola lÃ­nea amigable. Temas complejos DEBEN ser sÃºper desarrollados. Regla 2: Usa markdown fluido. Regla 3: No uses prefijos antes de hablar.\n\n-----\n";
  validContents[0].parts[0].text = sysPrompt + validContents[0].parts[0].text;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey.trim()}`;
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: validContents })
    });
    
    // Convertir a texto para mejor depuraciÃ³n antes del JSON
    const textRes = await r.text();
    let data;
    try { data = JSON.parse(textRes); } catch(err) { throw new Error("CORS o Servidor No Disponible"); }

    if(!r.ok) {
        throw new Error(data.error?.message || `HTTP ${r.status}`);
    }
    
    if (!data.candidates || data.candidates.length === 0) {
        throw new Error(data.promptFeedback?.blockReason ? `Aviso de Seguridad: ${data.promptFeedback.blockReason}` : 'Respuesta vacÃ­a del servidor');
    }

    let txt = data.candidates[0].content.parts[0].text;
    ld.remove();
    marHist.push({role:'assistant', content:txt.trim(), typing: true});
  } catch(e) {
    ld.remove(); 
    if (e.message.toLowerCase().includes("api key") || e.message.includes("API_KEY_INVALID")) {
        marHist.push({role:'assistant', content:"Error: La Clave API proporcionada no es vÃ¡lida o expirÃ³. Por favor ingresa una clave API nueva.", typing: true});
        localStorage.removeItem('aether-gemini-key');
    } else {
        marHist.push({role:'assistant', content:`Hubo un error conectando con la red: **${e.message}** ðŸ“¡`, typing: true});
    }
  }
  localStorage.setItem('aether-mar-v2', JSON.stringify(marHist)); renderMar();
}

if(marSnd) marSnd.addEventListener('click', sendMar);
if(marIn) marIn.addEventListener('keydown', e => { if(e.key==='Enter') sendMar(); });


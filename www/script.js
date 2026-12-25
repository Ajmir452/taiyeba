// ---------- Storage helpers ----------
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
};

let memory   = store.get('taiyeba_memory', []);
let soul     = store.get('taiyeba_soul', { name: 'Taiyeba', userName: 'আজমীর', tone: 'warm' });
let settings = store.get('taiyeba_settings', { lang: 'bn-BD', apiKey: '', voiceMode: 'male' });
let mood     = store.get('taiyeba_mood', 'উষ্ণ');

const el = (id) => document.getElementById(id);
const logEl = el('log');

// ---------- Fill saved values into UI ----------
el('aiName').value = soul.name;
el('userName').value = soul.userName;
el('aiTone').value = soul.tone;
el('langSelect').value = settings.lang;
el('apiKey').value = settings.apiKey;
el('ytKey').value = settings.ytKey || '';
el('orbName').textContent = soul.name.toUpperCase();
el('orbEyebrow').textContent = 'তোমার ' + soul.name;
el('modeBadge').textContent = settings.apiKey ? '⚡ API চালু' : '⚡ Local mode';
el('moodValue').textContent = mood;
document.querySelectorAll('.vOpt').forEach(b => {
  b.classList.toggle('active', b.dataset.voice === settings.voiceMode);
});

// ---------- Greeting (time based) ----------
function updateGreeting() {
  const h = new Date().getHours();
  let line = 'শুভ সকাল,';
  if (h >= 12 && h < 16) line = 'শুভ দুপুর,';
  else if (h >= 16 && h < 19) line = 'শুভ বিকাল,';
  else if (h >= 19 || h < 4) line = 'শুভ সন্ধ্যা,';
  el('greetLine').textContent = line;
  el('greetName').textContent = soul.userName || 'বন্ধু';
}
updateGreeting();

// ---------- Today's date ----------
function updateToday() {
  const d = new Date();
  const days = ['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'];
  const months = ['জানু','ফেব্রু','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগ','সেপ্ট','অক্টো','নভে','ডিসে'];
  el('todayValue').textContent = `${d.getDate()} ${days[d.getDay()]}, ${months[d.getMonth()]}`;
}
updateToday();

// ---------- Weather (free, no API key: Open-Meteo + geolocation) ----------
async function loadWeather() {
  if (!navigator.geolocation) {
    el('weatherValue').textContent = 'সাপোর্ট নেই';
    return;
  }
  navigator.geolocation.getCurrentPosition(async (pos) => {
    try {
      const { latitude, longitude } = pos.coords;
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
      const data = await res.json();
      const t = data.current_weather?.temperature;
      el('weatherValue').textContent = t != null ? `${Math.round(t)}°C` : 'No data';
    } catch {
      el('weatherValue').textContent = 'No data';
    }
  }, () => {
    el('weatherValue').textContent = 'পারমিশন নেই';
  }, { timeout: 8000 });
}
loadWeather();

// ---------- Mood (tap to cycle) ----------
const moods = ['উষ্ণ', 'খুশি', 'শান্ত', 'ক্লান্ত', 'উৎসাহী'];
el('moodWidget').addEventListener('click', () => {
  const i = moods.indexOf(mood);
  mood = moods[(i + 1) % moods.length];
  el('moodValue').textContent = mood;
  store.set('taiyeba_mood', mood);
});

// ---------- View switching (Home / Chat / Memories / Scan) ----------
const navBtns = document.querySelectorAll('.navBtn');
const views = ['home', 'chat', 'memories'];
function showView(name) {
  views.forEach(v => el('view-' + v)?.classList.add('hidden'));
  navBtns.forEach(b => b.classList.remove('active'));
  if (name === 'scan') {
    el('view-home').classList.remove('hidden');
    document.querySelector('[data-view="scan"]').classList.add('active');
    el('camBtn').click();
    return;
  }
  el('view-' + name).classList.remove('hidden');
  document.querySelector(`[data-view="${name}"]`).classList.add('active');
  el('inputBar').classList.toggle('hidden', name === 'memories');
  if (name === 'memories') renderMemory();
}
navBtns.forEach(b => b.addEventListener('click', () => showView(b.dataset.view)));

// ---------- Side menu + panels ----------
const overlay = el('overlay');
function closeAllPanels() {
  ['menu', 'soul', 'setting'].forEach(p => el('panel-' + p).classList.add('hidden'));
  overlay.classList.add('hidden');
}
function openPanel(name) {
  closeAllPanels();
  el('panel-' + name).classList.remove('hidden');
  overlay.classList.remove('hidden');
}
el('menuBtn').addEventListener('click', () => openPanel('menu'));
el('avatarBtn').addEventListener('click', () => openPanel('menu'));
overlay.addEventListener('click', closeAllPanels);
document.querySelectorAll('.menuItem[data-open]').forEach(btn => {
  btn.addEventListener('click', () => openPanel(btn.dataset.open));
});
el('menuClearMemory').addEventListener('click', () => {
  memory = [];
  store.set('taiyeba_memory', memory);
  renderMemory();
  closeAllPanels();
});

function renderMemory() {
  const list = el('memoryList');
  list.innerHTML = '';
  if (memory.length === 0) {
    list.innerHTML = '<li>এখনো কিছু মনে রাখা হয়নি।</li>';
    return;
  }
  memory.slice(-30).reverse().forEach(m => {
    const li = document.createElement('li');
    li.textContent = m;
    list.appendChild(li);
  });
}
el('clearMemory').addEventListener('click', () => {
  memory = [];
  store.set('taiyeba_memory', memory);
  renderMemory();
});

el('saveSoul').addEventListener('click', () => {
  soul.name = el('aiName').value.trim() || 'Taiyeba';
  soul.userName = el('userName').value.trim();
  soul.tone = el('aiTone').value;
  store.set('taiyeba_soul', soul);
  el('orbName').textContent = soul.name.toUpperCase();
  el('orbEyebrow').textContent = 'তোমার ' + soul.name;
  updateGreeting();
  closeAllPanels();
});

el('saveSettings').addEventListener('click', () => {
  settings.lang = el('langSelect').value;
  settings.apiKey = el('apiKey').value.trim();
  settings.ytKey = el('ytKey').value.trim();
  store.set('taiyeba_settings', settings);
  el('modeBadge').textContent = settings.apiKey ? '⚡ API চালু' : '⚡ Local mode';
  closeAllPanels();
});

document.querySelectorAll('.vOpt').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.vOpt').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    settings.voiceMode = btn.dataset.voice;
    store.set('taiyeba_settings', settings);
  });
});

// ---------- Quick actions ----------
const quickMessages = {
  music: 'আমার মন ভালো করার মতো একটা গান YouTube-এ খুঁজে দাও।',
  study: 'আমাকে পড়াশোনায় সাহায্য করো। আগে জিজ্ঞেস করো কোন বিষয়।',
  journal: 'আমি আজকের ডায়েরি লিখতে চাই। আমাকে শুরু করতে সাহায্য করো।'
};
document.querySelectorAll('.quickBtn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.dataset.quick !== 'music') return sendText(quickMessages[btn.dataset.quick]);
    if (busy) return;
    showView('chat');
    handleSong('');
  });
});
// Free RSS headlines, no API key. CapacitorHttp is built into the APK and is not blocked by CORS.
const NEWS_FEEDS = ['https://news.google.com/rss?hl=bn&gl=BD&ceid=BD:bn', 'https://feeds.bbci.co.uk/bengali/rss.xml'];
async function loadNews() {
  if (busy) return;
  busy = true;
  const mine = session;
  showView('chat');
  addLog('me', 'আজকের খবর');
  setOrbState('thinking');
  let items = [];
  for (const url of NEWS_FEEDS) {
    try {
      const http = window.Capacitor?.Plugins?.CapacitorHttp;
      const xml = window.Capacitor?.isNativePlatform?.() && http
        ? (await http.get({ url, responseType: 'text', connectTimeout: 10000, readTimeout: 10000 })).data
        : await (await fetch(url, { signal: AbortSignal.timeout(10000) })).text();
      items = [...new DOMParser().parseFromString(xml, 'text/xml').querySelectorAll('item')].slice(0, 5)
        .map(i => ({ title: i.querySelector('title')?.textContent.trim(), link: i.querySelector('link')?.textContent.trim() }))
        .filter(i => i.title);
    } catch (e) {}
    if (items.length) break;
  }
  if (mine !== session) return;
  const text = items.length ? items.map((n, i) => `${i + 1}. ${n.title}`).join('\n') : 'খবর আনা গেল না। ইন্টারনেট চেক করুন।';
  const line = addLog('ai', text);
  items.forEach((n, i) => { if (/^https:/.test(n.link)) addLink(line, n.link, `🔗 খবর ${i + 1} পড়ুন`); });
  await speak(text);
  if (mine === session) { busy = false; setOrbState('idle'); }
}
el('newsBtn').addEventListener('click', loadNews);

// ---------- Chat log + home transcript ----------
let history = store.get('taiyeba_history', []);
let tasks = store.get('taiyeba_tasks', []);
function addLog(who, text) {
  const label = who === 'me' ? 'তুমি: ' : soul.name + ': ';
  const line = document.createElement('div');
  line.className = who === 'me' ? 'me' : 'ai';
  line.textContent = label + text;
  logEl.appendChild(line);
  logEl.scrollTop = logEl.scrollHeight;
  el(who === 'me' ? 'lastMe' : 'lastAi').textContent = label + text;
  if (who === 'me') el('lastAi').textContent = '';
  return line;
}

// ---------- Actions (YouTube, WhatsApp, call, links) ----------
function addLink(box, url, label) {
  const a = document.createElement('a');
  a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = label;
  box.appendChild(a);
}
function copyText(text) {
  const t = document.createElement('textarea');
  t.value = text; document.body.appendChild(t); t.select();
  const ok = document.execCommand('copy');
  t.remove();
  return ok;
}
// With a YouTube Data API key, open the first matching video so it plays directly
async function playYouTube(query, box) {
  let url = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(query);
  let label = '▶️ YouTube-এ খুঁজুন';
  if (settings.ytKey) {
    try {
      const res = await fetch('https://www.googleapis.com/youtube/v3/search?part=id&type=video&maxResults=1&q=' + encodeURIComponent(query), {
        headers: { 'x-goog-api-key': settings.ytKey }, signal: AbortSignal.timeout(10000)
      });
      const id = (await res.json()).items?.[0]?.id?.videoId;
      if (id) { url = 'https://www.youtube.com/watch?v=' + encodeURIComponent(id); label = '▶️ ভিডিও চালান'; }
    } catch (e) {}
  }
  addLink(box, url, label);
  window.open(url, '_blank');
}
// Messenger does not let other apps fill in a message, so copy it and open the chat
function addMessenger(arg, box) {
  const [user, ...rest] = arg.split('|');
  const message = rest.join('|');
  const name = user.replace(/[^A-Za-z0-9.]/g, '');
  const url = name ? 'https://m.me/' + name : 'https://www.messenger.com/';
  addLink(box, url, '💬 মেসেজ কপি করে Messenger খুলুন: ' + message);
  box.lastChild.addEventListener('click', () => copyText(message));
}

function runActions(actions, box) {
  let opened = false;
  for (const [type, arg] of actions) {
    let url = '', label = '';
    if (type === 'mood') showMood(arg.toLowerCase());
    if (type === 'youtube') playYouTube(arg, box);
    if (type === 'messenger') addMessenger(arg, box);
    if (type === 'whatsapp') {
      const [num, ...msg] = arg.split('|');
      url = 'https://wa.me/' + num.replace(/\D/g, '') + '?text=' + encodeURIComponent(msg.join('|'));
      label = '💬 WhatsApp: ' + msg.join('|');
    }
    if (type === 'call') { url = 'tel:' + arg.replace(/[^\d+]/g, ''); label = '📞 ' + arg; }
    if (type === 'remember') { memory.push(arg); if (memory.length > 100) memory.shift(); store.set('taiyeba_memory', memory); }
    if (type === 'task') { tasks.push(arg); store.set('taiyeba_tasks', tasks); renderTasks(); }
    if (url) {
      addLink(box, url, label);
      if (!opened) { opened = true; window.open(url, '_blank'); }
    }
  }
}
// ---------- Mood: colour + pop-up face ----------
const MOODS = {
  warm:    { label: 'উষ্ণ',   color: '#8a6fff', eyes: 'M30 44q8-9 16 0M54 44q8-9 16 0', mouth: 'M34 62q16 14 32 0' },
  happy:   { label: 'খুশি',   color: '#e8a21c', eyes: 'M30 45q8-11 16 0M54 45q8-11 16 0', mouth: 'M32 58q18 28 36 0z' },
  love:    { label: 'আদুরে',  color: '#ff5fa8', eyes: 'M38 49l-9-9q0-8 9-2q9-6 9 2zM62 49l-9-9q0-8 9-2q9-6 9 2z', mouth: 'M36 62q14 14 28 0' },
  sad:     { label: 'মন খারাপ', color: '#3f7fd6', eyes: 'M30 42q8 7 16 2M54 44q8 5 16-2', mouth: 'M36 70q14-14 28 0' },
  annoyed: { label: 'বিরক্ত',  color: '#d9534f', eyes: 'M30 39l16 7M70 39l-16 7M34 49h8M58 49h8', mouth: 'M36 68h28' }
};
let faceTimer = null;
function showMood(name) {
  const m = MOODS[name];
  if (!m) return;
  mood = m.label;
  el('moodValue').textContent = mood;
  store.set('taiyeba_mood', mood);
  document.body.style.setProperty('--mood', m.color);
  const face = el('face');
  face.innerHTML = `<svg viewBox="0 0 100 100"><circle cx="50" cy="52" r="44" fill="${m.color}"/><path d="M50 8V1" stroke="${m.color}" stroke-width="3"/><circle cx="50" cy="3" r="3" fill="#fff"/><path d="${m.eyes}" stroke="#1a1033" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${m.mouth}" stroke="#1a1033" stroke-width="4" stroke-linecap="round" fill="none"/></svg>`;
  face.classList.add('show');
  clearTimeout(faceTimer);
  faceTimer = setTimeout(() => face.classList.remove('show'), 4000);
}

function renderTasks() {
  const list = el('taskList');
  list.textContent = '';
  if (!tasks.length) { list.innerHTML = '<li>কোনো কাজ বাকি নেই।</li>'; }
  tasks.forEach((t, i) => {
    const li = document.createElement('li');
    li.textContent = '☐ ' + t + '  (শেষ হলে চাপুন)';
    li.onclick = () => { tasks.splice(i, 1); store.set('taiyeba_tasks', tasks); renderTasks(); };
    list.appendChild(li);
  });
  el('taskCount').textContent = tasks.length;
}
renderTasks();

// ---------- Camera frame for the AI ----------
function grabFrame() {
  const v = el('mediaView');
  if (!activeStream || !v.videoWidth) return null;
  const c = document.createElement('canvas');
  c.width = 640; c.height = Math.round(640 * v.videoHeight / v.videoWidth);
  c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.7).split(',')[1];
}

// ---------- Reply generation ----------
const toneLabel = { warm: 'আপনজনের মতো উষ্ণ ও যত্নশীল', friendly: 'বন্ধুত্বপূর্ণ', formal: 'আনুষ্ঠানিক', funny: 'মজার' };
const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.5-flash'];

function systemPrompt() {
  return `তোমার নাম ${soul.name} AI। তুমি ${soul.userName || 'ব্যবহারকারী'}-এর সহকারী, কথার ধরন ${toneLabel[soul.tone] || toneLabel.warm}। সংক্ষিপ্ত উত্তর দাও, কারণ উত্তর মুখে পড়ে শোনানো হয়।
ভাষা: ${settings.lang === 'en-US' ? 'English' : 'বাংলা'}। এখন সময়: ${new Date().toString()}
মনে রাখা তথ্য:\n${memory.slice(-40).join('\n')}
বাকি কাজ:\n${tasks.join('\n')}
ইউজার চাইলে উত্তরের শেষে ট্যাগ দাও:
[[youtube:ইউজার যে নাম বলেছে হুবহু সেটাই]]
[[whatsapp:দেশের কোডসহ নম্বর অথবা ফাঁকা|মেসেজ]]
[[call:নম্বর]]
[[messenger:ফেসবুক username অথবা ফাঁকা|মেসেজ]]
[[remember:মনে রাখার তথ্য]]
[[task:নতুন কাজ]]
প্রতিটা উত্তরের শেষে তোমার অনুভূতির একটা ট্যাগ অবশ্যই দাও: [[mood:warm]] বা [[mood:happy]] বা [[mood:love]] বা [[mood:sad]] বা [[mood:annoyed]]
তুমি নিজে মেসেজ পাঠাও না বা কল করো না; অ্যাপ শুধু খুলে দেয়।`;
}

async function getReply(userText) {
  if (!settings.apiKey) return { text: 'আগে ☰ → Setting-এ আপনার Gemini API Key দিন।' };
  const parts = [{ text: userText }];
  const image = grabFrame();
  if (image) parts.push({ inlineData: { mimeType: 'image/jpeg', data: image } });
  const contents = history.slice(-12).map(h => ({ role: h.role, parts: [{ text: h.text }] }));
  contents.push({ role: 'user', parts });
  let error = 'অজানা কারণ';
  // Google Search needs a paid project, so only ask for it on news questions
  const wantsNews = /খবর|সংবাদ|news/i.test(userText);
  let search = wantsNews;
  for (let i = 0; i < MODELS.length; i++) {
    const model = MODELS[i];
    const note = wantsNews && !search ? '\nএখন লাইভ খবর আনা যাচ্ছে না। সেটা পরিষ্কার বলো, কোনো খবর বানিয়ে বলবে না।' : '';
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': settings.apiKey },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: systemPrompt() + note }] }, contents, ...(search ? { tools: [{ google_search: {} }] } : {}) })
      });
      const data = await res.json();
      if (!res.ok) {
        error = data.error?.message || res.status;
        if (search && (res.status === 429 || res.status === 400 || res.status === 403)) { search = false; i--; continue; }
        if (res.status === 404 || res.status === 429 || res.status === 503) continue;
        break;
      }
      const c = data.candidates?.[0];
      let text = (c?.content?.parts || []).map(p => p.text || '').join('');
      if (!text) break;
      const actions = [];
      text = text.replace(/\[\[(youtube|whatsapp|messenger|call|remember|task|mood):([\s\S]*?)\]\]/g, (_, t, a) => { actions.push([t, a.trim()]); return ''; }).trim() || 'ঠিক আছে।';
      history.push({ role: 'user', text: userText }, { role: 'model', text });
      history = history.slice(-40);
      store.set('taiyeba_history', history);
      const sources = (c.groundingMetadata?.groundingChunks || []).filter(g => /^https:/.test(g.web?.uri)).slice(0, 4);
      return { text, actions, sources };
    } catch (e) {
      if (search) { search = false; i--; continue; }
      if (e.name === 'AbortError' && i < MODELS.length - 1) { error = 'অনেকক্ষণ সাড়া নেই'; continue; }
      error = e.name === 'AbortError' ? 'অনেকক্ষণ সাড়া নেই। ইন্টারনেট চেক করে আবার চেষ্টা করুন' : 'ইন্টারনেট সংযোগ চেক করুন';
      break;
    } finally {
      clearTimeout(timer);
    }
  }
  return { text: 'দুঃখিত, উত্তর আনা গেল না: ' + error };
}

// ---------- Orb visual state ----------
function setOrbState(state) {
  el('orbBar').classList.toggle('active', state !== 'idle');
  const map = { idle: 'IDLE', listening: 'LISTENING...', thinking: 'THINKING...', speaking: 'SPEAKING...' };
  el('orbState').textContent = map[state];
  el('stateText').textContent = map[state];
  document.body.dataset.state = state;
  el('micBtn').classList.toggle('active', state === 'listening');
  el('stopBtn').classList.toggle('listening', state === 'listening');
}
setOrbState('idle');

// ---------- Native plugins (inside the APK) ----------
const isNative = !!window.Capacitor?.isNativePlatform?.();
const nativeTTS = isNative ? window.Capacitor.Plugins.TextToSpeech : null;
const nativeSR = isNative ? window.Capacitor.Plugins.SpeechRecognition : null;
const WebSR = window.SpeechRecognition || window.webkitSpeechRecognition;

let keepListening = false; // true = conversation mode
let busy = false;
let session = 0;           // Stop button bumps this to cancel pending work
let webRec = null;

// ---------- Songs: search exactly what the user said, the AI does not choose ----------
const PLAY_WORDS = /^(চালাও|চালা|চালু|বাজাও|বাজা|শোনাও|শুনাও|শোনাবে|শুনবো|play|chalao|chalaw|bajao|bajaw|shunao|shunaw|sunao|sonao|sonaw)$/i;
const SONG_WORDS = /^(গান|গানটা|গানটি|gan|gaan|ganta|song|(youtube|ইউটিউব)(-?(এ|ে|e|তে))?)$/i;
const FILLER = /^(আমাকে|আমায়|একটা|একটু|তো|প্লিজ|দাও|দেও|করো|কর|করে|তাইয়েবা|এ|থেকে|amake|akta|ekta|ektu|please|daw|dao|koro|kore|taiyeba|on|in|e|the|a)$/i;
let waitingForSong = false;
function songRequest(text) {
  const words = text.replace(/[।,.!?]/g, ' ').split(/\s+/).filter(Boolean);
  const asked = words.some(w => PLAY_WORDS.test(w)) && words.some(w => SONG_WORDS.test(w));
  if (!asked && !waitingForSong) return null;
  return words.filter(w => !PLAY_WORDS.test(w) && !SONG_WORDS.test(w) && !FILLER.test(w)).join(' ');
}
async function handleSong(query) {
  waitingForSong = !query;
  const reply = query ? `"${query}" চালাচ্ছি।` : 'কোন গান শুনবেন? গানের নাম বলুন।';
  const line = addLog('ai', reply);
  await speak(reply);
  if (query) { keepListening = false; await playYouTube(query, line); }
}

async function sendText(text) {
  if (!text || busy) return;
  busy = true;
  const mine = session;
  addLog('me', text);
  const song = songRequest(text);
  if (song !== null) {
    await handleSong(song);
    busy = false;
    if (mine === session) { setOrbState('idle'); if (keepListening) listen(); }
    return;
  }
  setOrbState('thinking');
  const reply = await getReply(text);
  if (mine === session) {
    const line = addLog('ai', reply.text);
    (reply.sources || []).forEach(g => addLink(line, g.web.uri, '🔗 ' + g.web.title));
    runActions(reply.actions || [], line);
    // if another app was opened, stop the hands-free loop
    if ((reply.actions || []).some(a => ['youtube', 'whatsapp', 'messenger', 'call'].includes(a[0]))) keepListening = false;
    await speak(reply.text);
  }
  if (mine === session) busy = false;
  if (mine === session) { setOrbState('idle'); if (keepListening) setTimeout(() => { if (keepListening && mine === session && !busy) listen(); }, 400); }
}
el('sendType').addEventListener('click', () => {
  if (busy) return;
  const text = el('typeInput').value.trim();
  el('typeInput').value = '';
  sendText(text);
});
el('typeInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') el('sendType').click(); });

// ---------- Speech synthesis ----------
function voicePitch() { return settings.voiceMode === 'female' ? 1.25 : settings.voiceMode === 'male' ? 0.85 : 1.0; }
async function speak(text) {
  setOrbState('speaking');
  const clean = text.replace(/[*#_`]/g, '');
  if (nativeTTS) {
    try { await nativeTTS.speak({ text: clean, lang: settings.lang, rate: 1.0, pitch: voicePitch(), volume: 1.0, category: 'ambient' }); } catch (e) {}
    return;
  }
  if (!('speechSynthesis' in window)) return;
  await new Promise(done => {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = settings.lang;
    u.pitch = voicePitch();
    u.onend = u.onerror = done;
    speechSynthesis.speak(u);
  });
}

el('showVoices').addEventListener('click', async () => {
  try {
    const voices = nativeTTS ? (await nativeTTS.getSupportedVoices()).voices : speechSynthesis.getVoices();
    alert(voices.length ? voices.map(v => `${v.name} — ${v.lang}`).join('\n') : 'কোনো ভয়েস পাওয়া যায়নি।');
  } catch (e) { alert('ভয়েস লিস্ট আনা যায়নি: ' + e.message); }
});

// ---------- Speech recognition ----------
async function hearOnce() {
  if (nativeSR) {
    const perm = await nativeSR.requestPermissions();
    if (perm.speechRecognition !== 'granted') throw new Error('মাইক পারমিশন দিন।');
    if (!(await nativeSR.available()).available) throw new Error('ফোনে Google Speech service নেই।');
    const options = { language: settings.lang, maxResults: 1, partialResults: false };
    try {
      // no Google popup, so the conversation feels continuous
      const res = await nativeSR.start({ ...options, popup: false });
      return res?.matches?.[0] || '';
    } catch (e) {
      if (/no match|no speech/i.test(e.message || '')) return '';
      const res = await nativeSR.start({ ...options, popup: true });
      return res?.matches?.[0] || '';
    }
  }
  if (!WebSR) throw new Error('এই ব্রাউজারে ভয়েস চলে না।');
  return new Promise((resolve, reject) => {
    webRec = new WebSR();
    webRec.lang = settings.lang;
    let heard = '';
    webRec.onresult = e => { heard = e.results[0][0].transcript; };
    webRec.onerror = e => { if (e.error === 'not-allowed') reject(new Error('মাইক পারমিশন দিন।')); };
    webRec.onend = () => resolve(heard);
    webRec.start();
  });
}
async function listen() {
  const mine = session;
  setOrbState('listening');
  let text = '';
  try { text = await hearOnce(); }
  catch (e) { if (/পারমিশন|ভয়েস|service/.test(e.message)) alert(e.message); }
  if (mine !== session) return;
  if (text) sendText(text);
  else { keepListening = false; setOrbState('idle'); }
}
function stopAll() {
  session++;
  keepListening = false;
  busy = false;
  try { webRec?.abort(); nativeSR?.stop(); nativeTTS?.stop(); window.speechSynthesis?.cancel(); } catch (e) {}
  setOrbState('idle');
}
el('micBtn').addEventListener('click', () => {
  if (keepListening) return stopAll();
  if (busy) return;
  keepListening = true;
  listen();
});
el('stopBtn').addEventListener('click', () => { stopAll(); stopMedia(); });

// ---------- Self test: tells which part is broken on this phone ----------
el('testBtn').addEventListener('click', async () => {
  closeAllPanels();
  stopAll();
  showView('chat');
  const line = addLog('ai', 'পরীক্ষা চলছে (ভার্সন 5)...');
  const report = (name, result) => { line.textContent += `\n${name}: ${result}`; logEl.scrollTop = logEl.scrollHeight; };
  const check = async (name, fn) => {
    try {
      const timeout = new Promise((_, no) => setTimeout(() => no(new Error('সাড়া নেই')), 20000));
      report(name, '✅ ' + await Promise.race([fn(), timeout]));
    } catch (e) { report(name, '❌ ' + (e.message || e)); }
  };
  await check('ইন্টারনেট', async () => {
    await fetch('https://api.open-meteo.com/v1/forecast?latitude=23.8&longitude=90.4&current_weather=true', { signal: AbortSignal.timeout(10000) });
    return 'আছে';
  });
  await check('API key', async () => {
    if (!settings.apiKey) throw new Error('দেওয়া হয়নি');
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODELS[0]}:generateContent`, {
      method: 'POST', signal: AbortSignal.timeout(15000),
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': settings.apiKey },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'hi' }] }] })
    });
    if (!res.ok) throw new Error(res.status + ' ' + (await res.json()).error?.message?.slice(0, 120));
    return 'ঠিক আছে';
  });
  await check('মাইক', async () => {
    if (isNative && !nativeSR) throw new Error('plugin নেই: package.json আপলোড হয়নি');
    if (nativeSR) {
      if ((await nativeSR.requestPermissions()).speechRecognition !== 'granted') throw new Error('পারমিশন নেই');
      if (!(await nativeSR.available()).available) throw new Error('Google Speech service নেই');
      return 'প্রস্তুত';
    }
    if (!WebSR) throw new Error('সাপোর্ট নেই');
    return 'প্রস্তুত';
  });
  await check('ভয়েস উত্তর', async () => {
    if (isNative && !nativeTTS) throw new Error('plugin নেই');
    await speak('আমি তাইয়েবা');
    setOrbState('idle');
    return 'চালানো হলো (শুনতে না পেলে ফোনের ভলিউম ও বাংলা ভয়েস দেখুন)';
  });
  await check('ক্যামেরা', async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    stream.getTracks().forEach(t => t.stop());
    return 'ঠিক আছে';
  });
});

// ---------- Camera / Share screen ----------
const mediaView = el('mediaView');
const closeMediaBtn = el('closeMedia');
let activeStream = null;
let facing = 'environment';

function showMedia(stream) {
  stopMedia();
  activeStream = stream;
  mediaView.srcObject = stream;
  mediaView.classList.remove('hidden');
  closeMediaBtn.classList.remove('hidden');
  stream.getVideoTracks()[0].addEventListener('ended', stopMedia);
}
function stopMedia() {
  if (activeStream) {
    activeStream.getTracks().forEach(t => t.stop());
    activeStream = null;
  }
  mediaView.srcObject = null;
  mediaView.classList.add('hidden');
  closeMediaBtn.classList.add('hidden');
}
el('camBtn').addEventListener('click', async () => {
  if (!navigator.mediaDevices?.getUserMedia) { alert('এই ব্রাউজার ক্যামেরা সাপোর্ট করে না।'); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing }, audio: false });
    showMedia(stream);
  } catch (e) {
    alert('ক্যামেরা চালু করা যায়নি। পারমিশন দেওয়া হয়েছে কিনা দেখো।');
  }
});
el('shareBtn').addEventListener('click', async () => {
  if (!navigator.mediaDevices?.getDisplayMedia) { alert('এই ব্রাউজার স্ক্রিন শেয়ার সাপোর্ট করে না।'); return; }
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
    showMedia(stream);
  } catch (e) {
    alert('স্ক্রিন শেয়ার শুরু করা যায়নি বা বাতিল করা হয়েছে।');
  }
});
closeMediaBtn.addEventListener('click', stopMedia);
el('flipBtn').addEventListener('click', () => {
  facing = facing === 'user' ? 'environment' : 'user';
  stopMedia();
  el('camBtn').click();
});
// Android WebView cannot share the screen, so hide that button inside the APK
if (isNative) el('shareBtn').classList.add('hidden');

// ---------- Welcome ----------
addLog('ai', `হ্যালো! আমি ${soul.name}। মাইক চেপে কথা বলো অথবা নিচে লিখে পাঠাও।`);

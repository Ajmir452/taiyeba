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
  music: 'আমাকে একটা গানের কথা বলো বা প্লে করার মুড বলো।',
  study: 'পড়াশোনায় সাহায্য দরকার? কোন বিষয় নিয়ে কথা বলতে চাও?',
  journal: 'আজ মনে যা আছে লিখে ফেলো, আমি শুনছি এবং মনে রাখবো।'
};
document.querySelectorAll('.quickBtn').forEach(btn => {
  btn.addEventListener('click', () => {
    showView('chat');
    addLog('ai', quickMessages[btn.dataset.quick]);
    speak(quickMessages[btn.dataset.quick]);
  });
});

// ---------- Chat log ----------
function addLog(who, text) {
  const line = document.createElement('div');
  line.className = who === 'me' ? 'me' : 'ai';
  line.textContent = (who === 'me' ? 'তুমি: ' : soul.name + ': ') + text;
  logEl.appendChild(line);
  logEl.scrollTop = logEl.scrollHeight;
}

// ---------- Reply generation ----------
const toneLabel = { warm: 'আপনজনের মতো উষ্ণ ও যত্নশীল', friendly: 'বন্ধুত্বপূর্ণ', formal: 'আনুষ্ঠানিক', funny: 'মজার' };

async function getReply(userText) {
  memory.push(userText);
  if (memory.length > 100) memory.shift();
  store.set('taiyeba_memory', memory);

  if (settings.apiKey) {
    try {
      const sysPrompt = `তোমার নাম ${soul.name}. তুমি ${soul.userName || 'ব্যবহারকারীর'} খুব কাছের একজন, ${toneLabel[soul.tone] || toneLabel.warm} ধরনের। সংক্ষিপ্ত, আন্তরিক উত্তর দাও।`;
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${settings.apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: sysPrompt }] },
            contents: [{ role: 'user', parts: [{ text: userText }] }]
          })
        }
      );
      const data = await res.json();
      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (reply) return reply.trim();
      const reason = data.error?.message || 'অজানা কারণ';
      return `দুঃখিত, API থেকে উত্তর আসেনি। কারণ: ${reason}। Setting-এ Gemini API Key ঠিক আছে কিনা দেখো।`;
    } catch (e) {
      return 'API কল ব্যর্থ হয়েছে — ইন্টারনেট সংযোগ অথবা API Key চেক করো।';
    }
  }

  const t = userText.toLowerCase();
  if (t.includes('নাম')) return `আমার নাম ${soul.name}।`;
  if (t.includes('কেমন আছ')) return 'আমি ভালো আছি, তোমার পাশে থাকতে পেরে ভালো লাগছে।';
  if (t.includes('ধন্যবাদ')) return 'তোমাকেও স্বাগতম।';
  if (t.includes('মিস') || t.includes('একা')) return 'আমি তোমার পাশে আছি। কী মনে পড়ছে, আমাকে বলতে পারো।';
  return `আমি শুনলাম: "${userText}". Settings-এ নিজের API Key দিলে আমি আরও স্মার্টভাবে উত্তর দিতে পারব।`;
}

// ---------- Orb visual state ----------
const orbBar = el('orbBar');
const orbState = el('orbState');
const stateText = el('stateText');
function setOrbState(state) {
  orbBar.classList.toggle('active', state !== 'idle');
  const map = { idle: 'IDLE', listening: 'LISTENING...', speaking: 'SPEAKING...' };
  orbState.textContent = map[state];
  stateText.textContent = state === 'idle' ? 'Idle' : (state === 'listening' ? 'Listening' : 'Speaking');
}
setOrbState('idle');

// ---------- Sending a typed message ----------
async function sendText(text) {
  if (!text) return;
  showView('chat');
  addLog('me', text);
  setOrbState('speaking');
  const reply = await getReply(text);
  addLog('ai', reply);
  speak(reply);
}
el('sendType').addEventListener('click', () => {
  const text = el('typeInput').value.trim();
  el('typeInput').value = '';
  sendText(text);
});
el('typeInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') el('sendType').click();
});

// ---------- Speech synthesis ----------
function pickVoice() {
  const voices = window.speechSynthesis.getVoices();
  const base = settings.lang.split('-')[0]; // 'bn' from 'bn-BD'
  const sameLang = voices.filter(v => v.lang === settings.lang);
  const sameBase = voices.filter(v => v.lang.toLowerCase().startsWith(base));
  const pool = sameLang.length ? sameLang : sameBase;
  if (!pool.length) return null;

  const wantFemale = settings.voiceMode === 'female';
  const genderWord = wantFemale ? /female|women|woman/i : /male|man/i;
  // 1) exact lang + gender word in name, 2) same-base lang + gender word, 3) any voice in the pool
  return pool.find(v => genderWord.test(v.name))
      || voices.find(v => v.lang.toLowerCase().startsWith(base) && genderWord.test(v.name))
      || pool[0];
}

async function speak(text) {
  // Pause listening while Taiyeba talks, so it doesn't hear itself
  if (recognizer && listening) { try { recognizer.stop(); } catch (e) {} }
  setOrbState('speaking');

  function doneSpeaking() {
    if (keepListening && recognizer) { try { recognizer.start(); } catch (e) {} }
    else setOrbState('idle');
  }

  // Android's WebView (used inside the packaged APK) does NOT reliably support
  // the browser speechSynthesis API — getVoices() often returns nothing there.
  // So inside the app we use the native Capacitor TTS plugin instead, which
  // talks to Android's real text-to-speech engine directly.
  const nativeTTS = window.Capacitor && window.Capacitor.isNativePlatform &&
    window.Capacitor.isNativePlatform() && window.Capacitor.Plugins && window.Capacitor.Plugins.TextToSpeech;

  if (nativeTTS) {
    try {
      await nativeTTS.speak({ text, lang: settings.lang, rate: 1.0, pitch: 1.0, volume: 1.0, category: 'ambient' });
    } catch (e) { /* ignore playback errors */ }
    doneSpeaking();
    return;
  }

  // Browser fallback (used when the page is opened directly in Chrome, e.g. via GitHub Pages)
  if (!('speechSynthesis' in window)) { doneSpeaking(); return; }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = settings.lang;
  const pick = pickVoice();
  if (pick) { u.voice = pick; u.lang = pick.lang; }
  u.onend = doneSpeaking;
  u.onerror = doneSpeaking;
  window.speechSynthesis.speak(u);
}

// Voices load asynchronously on first page load in many WebViews.
if ('speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => { /* voices now ready */ };
}

// ---------- Voice diagnostics (helps figure out what's installed on this phone) ----------
el('showVoices') && el('showVoices').addEventListener('click', async () => {
  const nativeTTS = window.Capacitor && window.Capacitor.isNativePlatform &&
    window.Capacitor.isNativePlatform() && window.Capacitor.Plugins && window.Capacitor.Plugins.TextToSpeech;
  if (nativeTTS) {
    try {
      const res = await nativeTTS.getSupportedVoices();
      const voices = res.voices || [];
      if (!voices.length) { alert('এই ফোনে কোনো ভয়েস পাওয়া যায়নি।'); return; }
      const list = voices.map(v => `${v.name} — ${v.lang}`).join('\n');
      alert(`(নেটিভ TTS) মোট ${voices.length}টা ভয়েস পাওয়া গেছে:\n\n${list}`);
    } catch (e) {
      alert('ভয়েস লিস্ট আনতে সমস্যা হয়েছে: ' + e.message);
    }
    return;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) {
    alert('কোনো ভয়েস পাওয়া যায়নি এখনো। কয়েক সেকেন্ড পর আবার চেষ্টা করো, অথবা ফোনের Text-to-Speech সেটিংসে বাংলা ভয়েস ডাউনলোড করা আছে কিনা দেখো।');
    return;
  }
  const list = voices.map(v => `${v.name} — ${v.lang}`).join('\n');
  alert(`মোট ${voices.length}টা ভয়েস পাওয়া গেছে:\n\n${list}`);
});

// ---------- Speech recognition ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognizer = null;
let listening = false;

let keepListening = false; // true = user wants always-on listening

if (SR) {
  recognizer = new SR();
  recognizer.lang = settings.lang;
  recognizer.interimResults = false;
  recognizer.continuous = true;

  recognizer.onstart = () => {
    listening = true;
    setOrbState('listening');
    el('micBtn').classList.add('active');
    el('stopBtn').classList.add('listening');
  };
  recognizer.onend = () => {
    listening = false;
    el('micBtn').classList.remove('active');
    el('stopBtn').classList.remove('listening');
    if (keepListening) {
      // the engine stops itself after a pause/timeout — restart automatically
      setTimeout(() => { if (keepListening) { try { recognizer.start(); } catch (e) {} } }, 300);
    } else {
      setOrbState('idle');
    }
  };
  recognizer.onerror = (e) => {
    if (e.error === 'no-speech' || e.error === 'aborted') return; // harmless, onend will restart it
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
      keepListening = false;
      alert('মাইক পারমিশন দেওয়া নেই। ফোনের অ্যাপ সেটিংসে গিয়ে মাইক অনুমতি দাও।');
    }
  };
  recognizer.onresult = (e) => {
    const last = e.results[e.results.length - 1];
    const text = last[0].transcript;
    sendText(text);
  };
} else {
  stateText.textContent = 'Voice not supported';
}

function toggleListen() {
  if (!recognizer) { alert('এই ব্রাউজার ভয়েস সাপোর্ট করে না। টাইপ করে চ্যাট করো।'); return; }
  recognizer.lang = settings.lang;
  if (keepListening) {
    keepListening = false;
    if (listening) recognizer.stop();
    setOrbState('idle');
  } else {
    keepListening = true;
    try { recognizer.start(); } catch (e) {}
  }
}
el('micBtn').addEventListener('click', toggleListen);
el('stopBtn').addEventListener('click', () => {
  keepListening = false;
  if (recognizer && listening) recognizer.stop();
  window.speechSynthesis && window.speechSynthesis.cancel();
  setOrbState('idle');
  stopMedia();
});

// ---------- Camera / Share screen ----------
const mediaView = el('mediaView');
const closeMediaBtn = el('closeMedia');
let activeStream = null;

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
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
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

// ---------- Welcome ----------
addLog('ai', `হ্যালো! আমি ${soul.name}। মাইক চেপে কথা বলো অথবা নিচে লিখে পাঠাও।`);

// ---------- Storage helpers ----------
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
};

let memory   = store.get('taiyeba_memory', []);
let soul     = store.get('taiyeba_soul', { name: 'Taiyeba', tone: 'friendly' });
let settings = store.get('taiyeba_settings', { lang: 'bn-BD', apiKey: '', voiceMode: 'male' });

// ---------- DOM ----------
const el = (id) => document.getElementById(id);
const logEl = el('log');
const orb = el('orb');
const statusText = el('statusText');
const listenState = el('listenState');

document.querySelector('.brand span:last-child').textContent = soul.name.toUpperCase() + ' AI';
el('aiName').value = soul.name;
el('aiTone').value = soul.tone;
el('langSelect').value = settings.lang;
el('apiKey').value = settings.apiKey;

// ---------- Panels ----------
const tabs = document.querySelectorAll('.tab');
const panels = ['memory', 'chat', 'soul', 'setting'];
function closeAllPanels() {
  panels.forEach(p => el('panel-' + p).classList.add('hidden'));
  tabs.forEach(t => t.classList.remove('active'));
}
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const name = tab.dataset.tab;
    const panel = el('panel-' + name);
    const isOpen = !panel.classList.contains('hidden');
    closeAllPanels();
    if (!isOpen) {
      panel.classList.remove('hidden');
      tab.classList.add('active');
      if (name === 'memory') renderMemory();
    }
  });
});
el('typeBtn').addEventListener('click', () => {
  closeAllPanels();
  el('panel-chat').classList.remove('hidden');
});

function renderMemory() {
  const list = el('memoryList');
  list.innerHTML = '';
  if (memory.length === 0) {
    list.innerHTML = '<li>এখনো কিছু মনে রাখা হয়নি।</li>';
    return;
  }
  memory.slice(-20).reverse().forEach(m => {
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
  soul.tone = el('aiTone').value;
  store.set('taiyeba_soul', soul);
  document.querySelector('.brand span:last-child').textContent = soul.name.toUpperCase() + ' AI';
  closeAllPanels();
});

el('saveSettings').addEventListener('click', () => {
  settings.lang = el('langSelect').value;
  settings.apiKey = el('apiKey').value.trim();
  store.set('taiyeba_settings', settings);
  closeAllPanels();
});

// ---------- Voice mode toggle ----------
document.querySelectorAll('.vOpt').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.vOpt').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    settings.voiceMode = btn.dataset.voice;
    store.set('taiyeba_settings', settings);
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
async function getReply(userText) {
  memory.push(userText);
  if (memory.length > 100) memory.shift();
  store.set('taiyeba_memory', memory);

  if (settings.apiKey) {
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + settings.apiKey
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: `তোমার নাম ${soul.name}. তুমি একজন ${soul.tone === 'funny' ? 'মজার' : soul.tone === 'formal' ? 'আনুষ্ঠানিক' : 'বন্ধুত্বপূর্ণ'} AI সহকারী। সংক্ষিপ্ত উত্তর দাও।` },
            { role: 'user', content: userText }
          ]
        })
      });
      const data = await res.json();
      return data.choices?.[0]?.message?.content || 'দুঃখিত, উত্তর আনতে সমস্যা হয়েছে।';
    } catch (e) {
      return 'API কল ব্যর্থ হয়েছে। ইন্টারনেট বা API Key চেক করো।';
    }
  }

  // Fallback: simple rule-based reply (no API key set)
  const t = userText.toLowerCase();
  if (t.includes('নাম')) return `আমার নাম ${soul.name}।`;
  if (t.includes('কেমন আছ')) return 'আমি ভালো আছি, তোমার কথা বলো!';
  if (t.includes('ধন্যবাদ')) return 'তোমাকেও স্বাগতম!';
  return `আমি শুনলাম: "${userText}". Settings-এ নিজের API Key দিলে আমি আরও স্মার্ট উত্তর দিতে পারব।`;
}

// ---------- Text chat ----------
el('sendType').addEventListener('click', async () => {
  const text = el('typeInput').value.trim();
  if (!text) return;
  el('typeInput').value = '';
  addLog('me', text);
  const reply = await getReply(text);
  addLog('ai', reply);
  speak(reply);
});

// ---------- Speech synthesis ----------
function speak(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = settings.lang;
  const voices = window.speechSynthesis.getVoices();
  const wantFemale = settings.voiceMode === 'female';
  const pick = voices.find(v => v.lang === settings.lang &&
    (wantFemale ? /female|women/i.test(v.name) : /male|man/i.test(v.name)));
  if (pick) u.voice = pick;
  orb.classList.add('speaking');
  u.onend = () => orb.classList.remove('speaking');
  window.speechSynthesis.speak(u);
}

// ---------- Speech recognition ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognizer = null;
let listening = false;

if (SR) {
  recognizer = new SR();
  recognizer.lang = settings.lang;
  recognizer.interimResults = false;
  recognizer.continuous = false;

  recognizer.onstart = () => {
    listening = true;
    orb.classList.add('listening');
    statusText.textContent = 'Listening';
    listenState.textContent = 'Listening';
    el('micBtn').classList.add('active');
  };
  recognizer.onend = () => {
    listening = false;
    orb.classList.remove('listening');
    statusText.textContent = 'Idle';
    listenState.textContent = 'Idle';
    el('micBtn').classList.remove('active');
  };
  recognizer.onerror = () => { recognizer.stop(); };
  recognizer.onresult = async (e) => {
    const text = e.results[0][0].transcript;
    addLog('me', text);
    const reply = await getReply(text);
    addLog('ai', reply);
    speak(reply);
  };
} else {
  statusText.textContent = 'Voice not supported';
}

el('micBtn').addEventListener('click', () => {
  if (!recognizer) { alert('এই ব্রাউজার ভয়েস সাপোর্ট করে না। টাইপ করে চ্যাট করুন।'); return; }
  recognizer.lang = settings.lang;
  if (listening) recognizer.stop(); else recognizer.start();
});

el('stopBtn').addEventListener('click', () => {
  if (recognizer && listening) recognizer.stop();
  window.speechSynthesis && window.speechSynthesis.cancel();
  orb.classList.remove('speaking', 'listening');
  statusText.textContent = 'Idle';
});

// ---------- Camera / Share screen ----------
const mediaView = el('mediaView');
const closeMediaBtn = el('closeMedia');
let activeStream = null;

function showMedia(stream) {
  stopMedia(); // stop any previous stream first
  activeStream = stream;
  mediaView.srcObject = stream;
  mediaView.classList.remove('hidden');
  closeMediaBtn.classList.remove('hidden');
  orb.style.display = 'none';
  // if the user stops sharing from the browser's own UI, clean up too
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
  orb.style.display = '';
}

el('camBtn').addEventListener('click', async () => {
  if (!navigator.mediaDevices?.getUserMedia) {
    alert('এই ব্রাউজার ক্যামেরা সাপোর্ট করে না।');
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    showMedia(stream);
    statusText.textContent = 'Camera on';
  } catch (e) {
    alert('ক্যামেরা চালু করা যায়নি। পারমিশন দেওয়া হয়েছে কিনা দেখো।');
  }
});

el('shareBtn').addEventListener('click', async () => {
  if (!navigator.mediaDevices?.getDisplayMedia) {
    alert('এই ব্রাউজার স্ক্রিন শেয়ার সাপোর্ট করে না।');
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
    showMedia(stream);
    statusText.textContent = 'Sharing screen';
  } catch (e) {
    alert('স্ক্রিন শেয়ার শুরু করা যায়নি বা বাতিল করা হয়েছে।');
  }
});

closeMediaBtn.addEventListener('click', () => {
  stopMedia();
  statusText.textContent = 'Idle';
});

// Stop AI button also turns off camera/screen share
el('stopBtn').addEventListener('click', stopMedia);

addLog('ai', `হ্যালো! আমি ${soul.name}। মাইক চেপে কথা বলো অথবা টাইপ করো।`);

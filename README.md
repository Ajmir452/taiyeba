# Taiyeba AI — GitHub দিয়ে অটোমেটিক APK বিল্ড

এই রিপোতে পুশ করলেই **GitHub Actions** নিজে থেকে APK বানিয়ে দেবে — তোমার কম্পিউটারে Android Studio বা কিছু ইনস্টল করার দরকার নেই।

## ফাইল গঠন
```
www/                        ← তোমার আসল অ্যাপ (HTML/CSS/JS)
resources/                  ← অ্যাপ আইকন (icon-only.png, icon-foreground.png, icon-background.png)
capacitor.config.json       ← Capacitor কনফিগ
package.json                ← Capacitor ডিপেন্ডেন্সি
scripts/patch_android.py    ← ক্যামেরা/মাইক পারমিশন ও WebView পারমিশন হ্যান্ডলিং যোগ করে
.github/workflows/build-apk.yml ← অটো-বিল্ড ওয়ার্কফ্লো
```

## ধাপে ধাপে
1. GitHub-এ নতুন একটা রিপো বানাও (যেমন `taiyeba-ai`)।
2. এই পুরো ফোল্ডারের সবকিছু (সব ফাইল + `.github` ফোল্ডার, `www`, `resources` ফোল্ডারসহ) রিপোতে পুশ করো।
   ```
   git init
   git add .
   git commit -m "Taiyeba AI"
   git branch -M main
   git remote add origin https://github.com/<তোমার-ইউজারনেম>/taiyeba-ai.git
   git push -u origin main
   ```
3. GitHub রিপোর **Actions** ট্যাবে যাও — "Build Android APK" ওয়ার্কফ্লো নিজে থেকে চলা শুরু করবে (কয়েক মিনিট লাগবে)।
4. বিল্ড শেষ হলে, সেই রানের নিচে **Artifacts** সেকশনে `taiyeba-ai-debug-apk` নামে একটা ZIP পাবে — ডাউনলোড করে আনজিপ করলে `app-debug.apk` পাবে। সেটা ফোনে ইনস্টল করলেই অ্যাপ চলবে (Unknown sources/Install unknown apps পারমিশন দিতে হতে পারে)।

## কী কী কাজ করে
- মাইক দিয়ে কথা বলা ও AI-এর ভয়েস উত্তর (Web Speech API)
- টেক্সট চ্যাট, মেমরি, Soul (পার্সোনালিটি) ও Settings প্যানেল
- Live camera — `patch_android.py` ক্যামেরা/মাইক পারমিশন ও WebView permission grant যোগ করে দেয়, তাই APK-তেও কাজ করবে
- নিজের **ফ্রি Google Gemini API key** দিলে real AI উত্তর

### ফ্রি Gemini API Key কীভাবে পাবে
1. ব্রাউজারে যাও: https://aistudio.google.com
2. Google অ্যাকাউন্ট দিয়ে সাইন ইন করো (কোনো কার্ড/টাকা লাগবে না)।
3. "Get API key" → "Create API key" চাপো, একটা key (শুরু হবে `AIza...` দিয়ে) পাবে।
4. Taiyeba অ্যাপে ☰ → Setting → "Gemini API Key" ঘরে সেটা পেস্ট করে সংরক্ষণ করো।

ফ্রি টিয়ারে প্রতিদিন একটা সীমা থাকে (মোটামুটি প্রতি মিনিটে ১৫টা আর দিনে প্রায় দেড় হাজার রিকোয়েস্ট), সাধারণ ব্যবহারে এটা যথেষ্ট।

## অ্যাপ আইকন
`resources/` ফোল্ডারে তিনটা ছবি দেওয়া আছে — `icon-only.png`, `icon-foreground.png`, `icon-background.png` (Taiyeba-থিমের orb + রিং ডিজাইন)। ওয়ার্কফ্লোতে "Generate app icons from resources/" ধাপ এগুলো থেকে অটোমেটিক সব সাইজের Android আইকন (adaptive icon-সহ) বানিয়ে দেবে। নিজের মতো বদলাতে চাইলে এই তিনটা PNG (কমপক্ষে 1024x1024) রিপ্লেস করে দিলেই পরের বিল্ডে নতুন আইকন বসে যাবে। মনে রেখো ফাইলের নাম ঠিক এই তিনটাই হতে হবে — নাম ভুল হলে টুলটা ছবি চিনবে না আর ডিফল্ট Capacitor আইকন বসে যাবে।

## Female ভয়েস কাজ না করলে
অনেক ফোনে বাংলা (bn-BD)-এর জন্য সিস্টেমে একটাই ডিফল্ট ভয়েস থাকে, আলাদা ছেলে/মেয়ে ভয়েস থাকে না — তাই Setting-এ Female চাপলেও গলার স্বর বদলায় না। ঠিক করতে:
1. ফোনের **Settings → System → Languages & input → Text-to-speech output** এ যাও।
2. **Google Text-to-Speech Engine** সিলেক্ট করে, Settings (⚙) → **Install voice data**-এ গিয়ে Bengali/বাংলা ভাষার ভয়েস ডাউনলোড করো (একাধিক voice option থাকলে সব ডাউনলোড করে নাও)।
3. অ্যাপে ☰ → Setting → "📋 এই ফোনে কী কী ভয়েস আছে দেখাও" বাটনে চাপলে, এই ফোনে আসলে কী কী ভয়েস ইনস্টল করা আছে তার তালিকা দেখাবে — বাংলার জন্য একাধিক ভয়েস থাকলে Female/Male টগল কাজ করবে, না থাকলে করবে না (এটা ফোনের TTS ইঞ্জিনের সীমাবদ্ধতা, অ্যাপের কোডের সমস্যা না)।
4. ইংরেজিতে (ভাষা English করে) সাধারণত বেশি ভয়েস অপশন পাওয়া যায়, পরীক্ষা করে দেখতে পারো।

## সীমাবদ্ধতা
- **Share screen** (`getDisplayMedia`) সাধারণ Android WebView-তে সাপোর্টেড না, তাই APK-তে এই বাটন কাজ নাও করতে পারে (ব্রাউজারে/GitHub Pages লিংকে ঠিকই কাজ করবে)। চাইলে পরে একটা native স্ক্রিন-রেকর্ডিং প্লাগিন (যেমন Capacitor community plugin) যোগ করে এটা সমাধান করা যাবে।
- এই ওয়ার্কফ্লো **debug APK** বানায় (টেস্টের জন্য ঠিক আছে)। Play Store-এ দিতে হলে পরে সাইনিং কী দিয়ে release বিল্ড বানাতে হবে — দরকার হলে বলো, সেই workflow-ও বানিয়ে দেব।

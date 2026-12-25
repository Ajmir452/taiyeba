# Taiyeba AI — GitHub দিয়ে অটোমেটিক APK বিল্ড

এই রিপোতে পুশ করলেই **GitHub Actions** নিজে থেকে APK বানিয়ে দেবে — তোমার কম্পিউটারে Android Studio বা কিছু ইনস্টল করার দরকার নেই।

## ফাইল গঠন
```
www/                     ← তোমার আসল অ্যাপ (HTML/CSS/JS)
capacitor.config.json    ← Capacitor কনফিগ
package.json             ← Capacitor ডিপেন্ডেন্সি
scripts/patch_android.py ← ক্যামেরা/মাইক পারমিশন ও WebView পারমিশন হ্যান্ডলিং যোগ করে
.github/workflows/build-apk.yml ← অটো-বিল্ড ওয়ার্কফ্লো
```

## ধাপে ধাপে
1. GitHub-এ নতুন একটা রিপো বানাও (যেমন `taiyeba-ai`)।
2. এই পুরো ফোল্ডারের সবকিছু (সব ফাইল + `.github` ফোল্ডার, `www` ফোল্ডারসহ) রিপোতে পুশ করো।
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
- নিজের OpenAI API key দিলে real AI উত্তর

## অ্যাপ আইকন
`resources/` ফোল্ডারে তিনটা ছবি দেওয়া আছে — `icon.png`, `icon-foreground.png`, `icon-background.png` (Taiyeba-থিমের orb + রিং ডিজাইন)। ওয়ার্কফ্লোতে "Generate app icons from resources/" ধাপ এগুলো থেকে অটোমেটিক সব সাইজের Android আইকন (adaptive icon-সহ) বানিয়ে দেবে — তোমাকে আলাদা করে কিছু করতে হবে না। নিজের মতো বদলাতে চাইলে এই তিনটা PNG (1024x1024) রিপ্লেস করে দিলেই পরের বিল্ডে নতুন আইকন বসে যাবে।

## সীমাবদ্ধতা
- **Share screen** (`getDisplayMedia`) সাধারণ Android WebView-তে সাপোর্টেড না, তাই APK-তে এই বাটন কাজ নাও করতে পারে (ব্রাউজারে/GitHub Pages লিংকে ঠিকই কাজ করবে)। চাইলে পরে একটা native স্ক্রিন-রেকর্ডিং প্লাগিন (যেমন Capacitor community plugin) যোগ করে এটা সমাধান করা যাবে।
- এই ওয়ার্কফ্লো **debug APK** বানায় (টেস্টের জন্য ঠিক আছে)। Play Store-এ দিতে হলে পরে সাইনিং কী দিয়ে release বিল্ড বানাতে হবে — দরকার হলে বলো, সেই workflow-ও বানিয়ে দেব।

# Taiyeba AI

একটা সাধারণ ভয়েস + চ্যাট AI অ্যাসিস্ট্যান্ট ওয়েব অ্যাপ (HTML/CSS/JS)। ব্রাউজারের Web Speech API দিয়ে কথা শোনে ও উত্তর বলে। Settings-এ নিজের OpenAI API key দিলে real AI উত্তর দেবে, না দিলে সাধারণ নিয়ম-ভিত্তিক উত্তর দেবে।

## ফাইল
- `index.html` — UI
- `style.css` — ডিজাইন
- `script.js` — ভয়েস, চ্যাট, মেমরি, সেটিংস লজিক

## GitHub-এ আপলোড
1. GitHub-এ নতুন রিপো বানাও (যেমন `taiyeba-ai`)।
2. এই তিনটা ফাইল (`index.html`, `style.css`, `script.js`) রিপোতে আপলোড করো।
3. Settings → Pages থেকে GitHub Pages চালু করো (branch: main, folder: /root)। কিছুক্ষণ পর একটা লিংক পাবে যেখানে অ্যাপটা লাইভ চলবে — সেই লিংক ব্রাউজারে ওপেন করে পরীক্ষা করে নাও (মাইক পারমিশন দিতে হবে)।

## APK বানানোর উপায় (যেকোনো একটা)
GitHub Pages লিংক রেডি হলে, এটাকে APK বানানোর কয়েকটা সহজ পদ্ধতি:

1. **PWABuilder** (সবচেয়ে সহজ) — https://www.pwabuilder.com এ গিয়ে তোমার GitHub Pages লিংক দাও → "Package for stores" → Android বেছে নিয়ে APK ডাউনলোড করো।
2. **Median.co / Appilix / WebIntoApp** — এগুলো যেকোনো ওয়েবসাইটকে WebView-wrapped APK বানিয়ে দেয়; শুধু লিংক বসালেই হয়।
3. **Capacitor** (নিজে কোড করে বানাতে চাইলে) — `npm install @capacitor/core @capacitor/cli`, তারপর `npx cap init`, `npx cap add android`, এরপর Android Studio দিয়ে বিল্ড করে APK বের করো।

## মনে রাখার বিষয়
- মাইক/ক্যামেরা/স্ক্রিন-শেয়ার ফিচার শুধু HTTPS-এ (GitHub Pages HTTPS দেয়, তাই সমস্যা হবে না) এবং Chrome/WebView-তে ভালো কাজ করে। APK-তে WebView wrapper ক্যামেরা/মাইক পারমিশন ঠিকভাবে পাস করে কিনা, তা ব্যবহৃত টুল (PWABuilder/Median ইত্যাদি) এর সেটিংসে ক্যামেরা ও মাইক্রোফোন পারমিশন চালু আছে কিনা চেক করে নিও।
- API key ব্রাউজারের localStorage-এ সেভ হয় — এটা শুধু ওই ডিভাইসেই থাকে, কোথাও পাঠানো হয় না (সরাসরি OpenAI-তে যায়)।
- Live camera বাটনে ফ্রন্ট/ব্যাক ক্যামেরার ভিডিও অর্বের জায়গায় দেখাবে, আর Share screen বাটনে ডিভাইসের স্ক্রিন শেয়ার শুরু হবে (ব্রাউজার নিজে থেকে কোনটা শেয়ার করতে চাও জিজ্ঞেস করবে)। ✕ বাটনে চাপ দিলে বা Stop AI চাপলে বন্ধ হয়ে যাবে।

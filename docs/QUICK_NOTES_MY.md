# Tomo + Nomo — Quick Notes

> **တစ်ကြောင်းတည်း မှတ်ရန်**
> - **Tomo** = မွေးရက် + နာမည်ကနေ မြန်မာလို ဖတ်စာထုတ်ပေးတဲ့ AI ဂိမ်း
> - **Nomo** = သူငယ်ချင်း/စုံတွဲ ၂ ယောက် Wi-Fi ပေါ်မှာ အချင်းချင်း ခန့်မှန်းကစားတဲ့ Quiz ဂိမ်း

---

## 10-Second Recap (အမြန်ပြန်ရွတ်ရန်)

- **Stack:** React + Vite + Node/Vercel + Gemini + Socket.IO
- **Patterns:** Shared Handler · Fallback · BFF Proxy · Cache · FSM
- **UI:** Dual Palette (Orange vs Aqua) · Arcade Tactile · Myanmar Typography · Honest UX
- **Core:** 5 Pillars (Neutral-50) + AI Quality Gate + Nomo Quiz Loop
- **Content:** 2 Modes × 3 Tones + 8 Offline Topics + 180 Gen-Z Questions

---

## 1. Tech Stack *(ဘာတွေနဲ့ ဆောက်ထားလဲ)*

- **Frontend:** React 18, React Router 7, Vite 5, Tailwind CSS 3, Framer Motion
- **ဂြိုဟ်တွက်စက်:** `astronomy-engine` *(မွေးရက်အလိုက် ဂြိုဟ်နေရာတွက်)*
- **AI & Server:** Node.js 22+, Vercel Function (`/api/reading`), **Gemini 3.1 Flash-Lite** *(Structured JSON)*
- **Multiplayer (Nomo):** Express 5 + Socket.IO 4 *(Local Wi-Fi LAN play)*
- **Browser APIs:** HTML5 Canvas *(PNG ကတ်ထုတ်)* + Web Audio *(နောက်ခံတေးဂီတ & SFX)*
- **Testing:** `node --test` (14 suites), ESLint, `@vercel/analytics`

---

## 2. Design Patterns *(ကုဒ်ဖွဲ့စည်းပုံ)*

- **Shared Handler (တစ်ခုရေး၊ သုံးနေရာသုံး):**
  AI server handler တစ်ခုတည်းကို Vercel, Vite Dev, Express ၃ ခုလုံးမှာ ပြန်သုံးတယ်။
- **Fallback + Circuit Breaker (AI ပျက်ရင် မရပ်သွားအောင်):**
  Gemini error/429 ဖြစ်ရင် အသင့်ပါ Built-in ဇာတ်လမ်းကို အလိုအလျောက် ပြောင်းပြတယ်။
- **BFF Security Proxy (Key ကို ဖွက်ထား):**
  Gemini API Key ကို server မှာပဲ သိမ်းပြီး same-origin check + rate limit ထိန်းတယ်။
- **Singleflight + Cache (ထပ်မခေါ်အောင် ချွေတာ):**
  Input တူရင် ၁၀ မိနစ်အတွင်း Gemini ကို ထပ်မခေါ်ဘဲ သိမ်းထားတာ ပြန်ပေးတယ်။
- **Server-Authoritative FSM (Nomo ဂိမ်းစည်းကမ်း):**
  `waiting` → `selecting` → `playing` → `results` အဆင့် ၄ ဆင့်ကို Server ကပဲ ထိန်းတယ်။
- **Cancellation Guard:**
  `AbortController` + request ID နဲ့ Cancel / နောက်ကျမှပြန်လာတဲ့ response တွေကို ကာကွယ်တယ်။

---

## 3. UI Theory *(ဒီဇိုင်းသဘောတရား)*

- **ကမ္ဘာ ၂ ခု အရောင်ခွဲ (Dual Palette):**
  - **Tomo:** အနက် + လိမ္မော် *(နွေးထွေး၊ ညဘက်/ဗေဒင် vibe)*
  - **Nomo:** အပြာ + စိမ်းပြာ + သံပရာစိမ်း *(တက်ကြွ၊ ဂိမ်းဆိုင် vibe)*
- **Arcade Tactile Feeling:**
  3D အရိပ် + ထောင့်ချိုးဒီဇိုင်းတွေကြောင့် တကယ့်ခလုတ် နှိပ်ရသလို ခံစားရစေတယ်။
- **မြန်မာစာ ဖတ်ရလွယ်အောင်:**
  `Padauk` / `Pyidaungsu` font + စာကြောင်းအကွာအဝေး ကျယ်ကျယ် (`line-height 1.8–2.0`) ထားတယ်။
- **Progressive Disclosure:**
  တွက်ချက်ပုံအသေးစိတ်ကို expandable section ထဲထည့်ထားလို့ မျက်နှာပြင် မရှုပ်ဘူး။
- **Honest Waiting UX:**
  % အတုမပြဘဲ animation + 25s ကျော်ရင် နှစ်သိမ့်စာ + Cancel ခလုတ်ပေးထားတယ်။
- **Mobile & Accessibility:**
  ဖုန်းမှာ Zoom မဖြစ်အောင် 16px input၊ touch-friendly ခလုတ်၊ reduced-motion နဲ့ `inert` modal backdrop ပါတယ်။

---

## 4. Core Theory *(တွက်ချက်မှုနှင့် အလုပ်လုပ်ပုံ)*

### Tomo Neutral-50 Engine
- ဖျော်ဖြေရေးဂိမ်းပါ *(တကယ့်အနာဂတ်ဟောတာ မဟုတ်)*။
- **Order-Symmetric:** လူ ၁ နဲ့ ၂ နေရာလဲလည်း ရမှတ်တူတယ်။
- **5 Pillars** *(အားလုံး 50 မှတ်ကနေ စပြီး အပေါင်း/အနုတ် တွက်)*:
  1. **Western (Friends 20% / Couple 28%):** နေ/လ + Couple မှာ သောကြာ/အင်္ဂါ
  2. **Mahabote (22% / 22%):** မွေးနေ့ မိတ်/ရန် + မဟာဘုတ်အိမ် (`Year − 638`)
  3. **Chinese Animal (24% / 18%):** ၁၂ နှစ်စက်ဝန်း *(Feb 4 cutoff)*
  4. **5 Elements (18% / 18%):** အထောက်အပံ့ (+25) / တူ (+10) / ထိန်းချုပ် (−25)
  5. **Numerology (16% / 14%):** Life Path *(11, 22, 33 ချန်)* + Name number

### AI Quality Gate
- မွေးရက်အတိအကျ (Raw DOB) ကို Gemini ဆီ မပို့ဘူး။
- ပြန်လာတဲ့စာက မြန်မာစာမှန်လား၊ structure ပြည့်လား၊ Friends မှာ အချစ်စကားမပါဘူးလား စစ်ပြီး မမှန်ရင် ၁ ခါပဲ repair လုပ်တယ်။

### Nomo Quiz Loop
- မေးခွန်း 180 ထဲက 60 ကျပန်းရွေး → ကိုယ့်အကြောင်းရွေး → သူ့အကြောင်းခန့်မှန်း → ၂ ယောက်လုံးပြီးမှ အဖြေတိုက်။
- Wi-Fi ပြတ်ရင် `resumeToken` နဲ့ ၂ မိနစ်အတွင်း ပြန်ချိတ်နိုင်တယ်။

---

## 5. Content Info *(အကြောင်းအရာများ)*

### Tomo ဖတ်စာ ၁ ပုဒ် ဖွဲ့စည်းပုံ
- ခေါင်းစဉ် + `/100` ရမှတ် *(လိုက်ဖက်မှု ရမှတ်)*
- တစ်ယောက်ချင်းအကြောင်း *(၄ ပိုင်းစီ)*
- ၂ ယောက်အတူရှိပုံ *(၃ ပိုဒ်)*
- အားသာချက် ၃ ခု + ညှိယူစရာ ၃ ခု
- အပိတ်အကြံပြုချက် *(၂ ပိုဒ်)*

### 2 Modes × 3 Tones
- **Mode *(အကြောင်းအရာ + အမှတ်အလေးချိန် ပြောင်း)*:**
  - `Friends` (သူငယ်ချင်း — no romance)
  - `Couple` (စုံတွဲ)
- **Tone *(ရေးဟန်ပဲ ပြောင်း)*:**
  - `Sweet` (နူးညံ့)
  - `Playful` (စနောက်)
  - `Mystic` (ကဗျာဆန်)

### Built-in & Nomo Content
- **Tomo Offline Stories:** နေ့စဉ်ဘဝ ခေါင်းစဉ် ၈ မျိုး × ရမှတ်အဆင့် ၃ ဆင့် (`<40`, `40–74`, `≥75`)
- **Nomo Question Bank (180 ခု):** မြန်မာ Gen-Z vibe ၄ မျိုး — *အစားအသောက်၊ အချစ်/Crush၊ Social/TikTok၊ သူငယ်ချင်း Roast* (၄၅ ခုစီ)
- **Transparency:** AI / Cached / Built-in / Fallback တံဆိပ်ပြထားပြီး၊ မွေးချိန်မပါလို့ ခန့်မှန်းချက်ဖြစ်ကြောင်း `Birth chart notes` မှာ ရှင်းပြထားတယ်။

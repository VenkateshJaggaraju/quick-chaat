# 🤖 QuickChaat AI Assistant

![React](https://img.shields.io/badge/React-TypeScript-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-20.6%2B-339933?logo=nodedotjs&logoColor=white)
![Gemini](https://img.shields.io/badge/AI-Gemini-8E75B2)
![Tavily](https://img.shields.io/badge/Web_Search-Tavily-FF6B35)

A chat popup for customers, restaurant owners and delivery partners.

---

## 🟦 1. Project structure

```
React/
├── quick-chaat/                 # React app
│   ├── .env.local               # backend address (local only)
│   ├── vite.config.ts           # forwards /api/chat to port 5000
│   └── src/
│       ├── App.tsx              # contains <ChatBot />
│       └── components/
│           ├── ChatBot.tsx
│           ├── ChatBot.css
│           └── appData.ts
└── chat-server/                 # AI server
    ├── server.js
    └── .env                     # secret keys
```

## 🟪 2. Get the API keys

| Key | Where | Steps |
|---|---|---|
| 💜 Gemini | https://aistudio.google.com/apikey | Sign in → **Create API key** → copy |
| 🧡 Tavily | https://app.tavily.com | Sign up → **API Keys** → copy (starts with `tvly-`) |

> [!CAUTION]
> 🔴 Never put keys in React code, screenshots, chat messages or GitHub.
> If a key is exposed, delete it and create a new one.

## 🟩 3. Install the AI server (first time only)

```powershell
cd ..\chat-server
npm init -y
npm pkg set type=module
npm i express
```

## 🟨 4. Run the AI server

Open a terminal in `chat-server` and use **one** option.

**Option A: type the keys in the terminal** (needed again in each new terminal)

```powershell
$env:TAVILY_API_KEY="your_tavily_key"
$env:GEMINI_API_KEY="your_gemini_key"
node server.js
```

**Option B: save the keys in a file** ✅ recommended

Create `chat-server/.env`:

```
GEMINI_API_KEY=your_gemini_key
TAVILY_API_KEY=your_tavily_key
```

Then run:

```powershell
node --env-file=.env server.js
```

Add `.env` to `.gitignore` if this folder goes into Git.

🟢 Success looks like: `Chat server on http://localhost:5000`

## 🟧 5. Run the React app

Start the QuickChaat backend first. Then open a **second** terminal in `quick-chaat`:

```powershell
npm run dev
```

Open http://localhost:5173. The chat appears at the bottom right.

## 💬 6. Questions to try

| User | Ask |
|---|---|
| 🛒 Customer | "What's in my cart?" · "Items below ₹100" |
| 🍽️ Restaurant owner | "Show my menu" · "Show my latest reviews" |
| 🛵 Delivery partner | "What's my average rating?" |
| 🌐 Anyone | "Best restaurants near Marathahalli" |

## 🟥 7. Troubleshooting

| Problem | What to do |
|---|---|
| `Set GEMINI_API_KEY first` | Set the key again, or use Option B |
| `no reply` in the chat | Check that the AI server is running |
| `aborted due to timeout` | Check the internet, firewall or office Wi-Fi |
| `429` | The free limit is used up; try later |
| `Cannot reach the server` on login | This is the QuickChaat backend, not the AI server. Check that it is running and check `VITE_API_URL` |
| `Another Vite dev process` | `taskkill /PID <number> /F` with the number shown |

## ⚠️ 8. Before going live

- [ ] Get the client's approval to send cart, order and review data to Google, and search words to Tavily
- [ ] Use a paid AI plan for real customer data
- [ ] Add user authentication and stronger rate limits to the AI server
- [ ] Forward `/api/chat` to the AI server on the hosting service (the Vite proxy is for development only)
- [ ] Add real shop timings and refund rules in `server.js` (`SHOP_INFO`)

> [!NOTE]
> 🔵 The assistant only reads information. It cannot place orders, change the cart or edit menus.

# HireMind AI 🚀
### Intelligent Interview Preparation & Career Readiness Platform

> A production-ready SaaS platform with Gemini AI, scikit-learn ML, FastAPI backend, React 19 frontend, and MongoDB.

![HireMind AI](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)
![Python](https://img.shields.io/badge/Python-3.10%2B-blue)
![React](https://img.shields.io/badge/React-19-61dafb)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🎯 **AI Resume Analyzer** | ATS score, skill gap, grammar check, role fit via Gemini + TF-IDF |
| 🎤 **Mock Interview Engine** | AI-generated questions, voice input, per-answer scoring |
| 📊 **Career Dashboard** | Score history charts, streak tracker, readiness score |
| 🗺️ **Roadmap Generator** | Personalized weekly plans by Gemini AI |
| 🔍 **Skill Gap Detector** | ML-powered gap analysis with resources |
| 🏆 **Leaderboard** | Global ranking by average score |
| ⚡ **Daily Challenge** | One question per day with AI scoring |
| 🤖 **AI Career Coach** | Gemini-powered chat career advisor |
| 🛡️ **Admin Panel** | User management, question bank, audit logs |
| 📧 **Email Notifications** | Welcome, reset, report emails via Resend |
| 🎙️ **Voice Input** | Browser Web Speech API for interview answers |

## 🧠 AI/ML Stack

- **Google Gemini 2.0 Flash** — Resume analysis, question generation, answer evaluation, coaching
- **TF-IDF Similarity** (scikit-learn) — Resume vs job description matching
- **Sentiment Analysis** — Interview answer confidence scoring
- **Readiness Score Predictor** — Weighted ML model from multiple signals
- **Recommendation Engine** — Skill gap → learning resources
- **ATS Keyword Scoring** — Role-specific keyword analysis

---

## 🗂️ Project Structure

```
HireMind AI/
├── client/                    # React 19 + TypeScript + Vite + Tailwind
│   ├── src/
│   │   ├── api/client.ts      # Axios API clients
│   │   ├── contexts/          # Auth + Theme context
│   │   ├── pages/             # All 14 pages
│   │   └── components/        # Layout + UI components
│   └── vite.config.ts
│
├── server/                    # Python FastAPI
│   ├── main.py                # App entry + CORS + routes
│   ├── app/
│   │   ├── api/               # auth, resume, interview, roadmap, analytics, admin, coach
│   │   ├── core/              # config, security (JWT + bcrypt)
│   │   ├── db/                # MongoDB Motor async client
│   │   ├── models/            # Pydantic schemas
│   │   └── services/          # ai, ml, email, file_parser, report
│   └── requirements.txt
│
├── .env.example
└── README.md
```

---

## ⚡ Quick Start (Local)

### Prerequisites
- Python 3.10+
- Node.js 18+
- MongoDB Compass (local) OR MongoDB Atlas URI

### 1. Clone & Setup

```bash
git clone <your-repo-url>
cd "HireMind AI"
```

### 2. Backend Setup

```bash
cd server
pip install -r requirements.txt
copy .env.example .env    # Windows
# Edit .env with your keys
python -m uvicorn main:app --reload --port 8000
```

### 3. Frontend Setup

```bash
cd client
npm install
npm run dev
```

Open **http://localhost:5173** 🎉

---

## 🔑 Environment Variables

Create `server/.env` from `.env.example`:

```env
MONGO_URI=mongodb://localhost:27017/hiremind
JWT_SECRET=your_super_secret_jwt_key_change_this
GEMINI_API_KEY=your_gemini_api_key_here
RESEND_API_KEY=your_resend_api_key_here
FRONTEND_URL=http://localhost:5173
PORT=8000
```

### Getting API Keys

| Key | Where to Get | Free Tier |
|-----|-------------|-----------|
| `GEMINI_API_KEY` | [aistudio.google.com](https://aistudio.google.com) | ✅ Yes |
| `RESEND_API_KEY` | [resend.com](https://resend.com) | ✅ 3000 emails/mo |
| `MONGO_URI` | [mongodb.com/atlas](https://mongodb.com/atlas) | ✅ 512MB free |

> **Note:** If `GEMINI_API_KEY` is not set, the app runs in **mock mode** — all AI features return realistic sample data so you can test everything without a key.

---

## 🚀 Deployment

### Frontend → Vercel

```bash
cd client
npm run build
# Push to GitHub, connect to Vercel
# Set VITE_API_URL=https://your-backend.onrender.com/api/v1
```

### Backend → Render

1. Create a new **Web Service** on [render.com](https://render.com)
2. Connect your GitHub repo
3. Set:
   - **Root Directory**: `server`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. Add environment variables from `.env`

### Database → MongoDB Atlas

1. Create free cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Get connection string
3. Set `MONGO_URI=mongodb+srv://...` in Render environment

---

## 🔐 Security

- JWT HS256 tokens (7-day expiry)
- bcrypt password hashing (12 rounds)
- Protected routes (client + server)
- Role-based access (user / admin)
- Rate limiting on AI endpoints
- CORS whitelist configuration
- All secrets in `.env` — never hardcoded

---

## 📊 MongoDB Collections

| Collection | Purpose |
|-----------|---------|
| `users` | Auth, profile, stats |
| `resumes` | Uploaded resumes + analysis |
| `interviews` | Session questions + scored answers |
| `analytics` | Score history, interview counts |
| `roadmaps` | Generated learning plans |
| `admin_logs` | Admin action audit trail |
| `question_bank` | Company interview question packs |

---

## 🛠️ API Documentation

After starting the backend, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

---

## 🧪 Admin Setup

1. Register an account normally
2. In MongoDB Compass, find your user in the `users` collection
3. Change `role: "user"` → `role: "admin"`
4. The Admin Panel link appears in the sidebar automatically

To seed the question bank with company packs (Google/Amazon/TCS/Infosys):
- Login as admin → Admin Panel → Stats → Click **"Seed Question Bank"**

---

## 📱 Pages

| Route | Page |
|-------|------|
| `/` | Landing page |
| `/login` | Sign in |
| `/register` | Create account |
| `/dashboard` | Career analytics dashboard |
| `/resume` | AI resume analyzer |
| `/interview/setup` | Configure mock interview |
| `/interview/session/:id` | Live interview (+ voice) |
| `/interview/results/:id` | Scored results |
| `/skills` | Skill gap detector |
| `/roadmap` | AI roadmap generator |
| `/leaderboard` | Global rankings |
| `/challenge` | Daily challenge |
| `/coach` | AI career coach chat |
| `/profile` | User profile |
| `/admin` | Admin panel (admin only) |

---

Built with ❤️ using React 19, FastAPI, MongoDB, and Google Gemini AI.

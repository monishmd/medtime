# MediTime – Medication Reminder App

Simple, deployable medication reminder web app.

## Features
- User registration/login (JWT)
- Add reminders with time + optional repeat days
- Browser notifications + sound alert
- Responsive UI with Tailwind
- Node.js + Express + MongoDB Atlas backend

## Tech Stack
- Frontend: HTML, Tailwind CSS, Vanilla JavaScript
- Backend: Node.js, Express.js
- DB: MongoDB Atlas
- Auth: JWT
- Hosting: Any Node host (Render/Railway), static served by Express

---

## Local Setup

1) **Install prerequisites**
   - Node.js 18+
   - A MongoDB Atlas connection string

2) **Clone & install**
```bash
git clone <your_repo_url_or_skip_until_after_init>
cd meditime
npm install
```

3) **Configure environment**
```bash
cp .env.example .env
# Edit .env and set MONGO_URI and JWT_SECRET
```

4) **Run**
```bash
npm start
# open http://localhost:8080
```

---

## API (quick overview)
- `POST /api/auth/register` {name?, email, password} -> {token, user}
- `POST /api/auth/login` {email, password} -> {token, user}
- `GET /api/reminders` (auth) -> [Reminder]
- `POST /api/reminders` (auth) -> Reminder
- `PUT /api/reminders/:id` (auth) -> Reminder
- `DELETE /api/reminders/:id` (auth) -> { ok: true }

Reminder object fields:
```json
{
  "_id": "...",
  "userId": "...",
  "name": "Paracetamol",
  "dosage": "1 tablet",
  "time": "08:30",               // 24h HH:MM
  "repeatDays": [1,3,5],         // optional, 0-6 as Sun-Sat
  "active": true
}
```

---

## Deploy (quick pointers)
- Create a free MongoDB Atlas cluster and get the connection string.
- Deploy on Render/Railway:
  - New Web Service → Connect your repo → Set environment variables: `MONGO_URI`, `JWT_SECRET`, `PORT=8080`.
  - Build command: `npm install`
  - Start command: `npm start`

---

## Add to Git (Step-by-step)

**A) Initialize and first commit**
```bash
cd meditime
git init
git add .
git commit -m "feat: initial MediTime app"
```

**B) Create a new repo (GitHub) and push**
```bash
# On GitHub: create an empty repository named 'meditime'
# Then set the remote and push:
git branch -M main
git remote add origin https://github.com/<your-username>/meditime.git
git push -u origin main
```

*(If using GitLab/Bitbucket, replace the remote URL accordingly.)*

**C) Update later**
```bash
# make changes...
git add -A
git commit -m "fix: improve reminder UI"
git push
```

---

## Notes
- Browser notifications require permission; click "Enable Notifications" in the UI.
- Alerts trigger when the current time matches reminder `HH:MM` and (if set) the current weekday is in `repeatDays`.
- For production push notifications (works even when tab is closed), integrate a push service like OneSignal.
```

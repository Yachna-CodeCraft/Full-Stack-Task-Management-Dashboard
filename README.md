# ✦ Full-Stack Task Management Dashboard

A beginner-friendly full-stack project with **React**, **FastAPI**, and **MongoDB**.
Everything fits in **one centered card** — no sidebar, no routing, no extra pages.

---

## 📁 Structure

```
Full-Stack Task Management Dashboard/
├── backend/
│   ├── main.py              # FastAPI entry point + CORS
│   ├── database.py          # MongoDB connection
│   ├── config.py            # JWT secret & settings
│   ├── requirements.txt
│   ├── routes/
│   │   ├── auth.py          # POST /register, POST /login
│   │   └── tasks.py         # GET/POST/PUT/DELETE /tasks
│   └── utils/
│       └── jwt_utils.py     # Token create/verify + auth dependency
│
└── frontend/
    ├── package.json
    ├── public/index.html
    └── src/
        ├── index.js         # React entry
        ├── App.js           # ALL UI — Auth + TaskManager in one file
        └── styles.css       # All styles
```

---

## ⚙️ Setup

### Backend
```bash
cd backend
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Swagger docs → http://localhost:8000/docs

### Frontend
```bash
cd frontend
npm install
npm start
```
App → http://localhost:3000

> Make sure MongoDB is running: `mongod` (local) or use Atlas URI in `database.py`

---

## 🔌 API Endpoints

| Method | URL                  | Auth | Purpose           |
|--------|----------------------|------|-------------------|
| POST   | /api/auth/register   | –    | Create account    |
| POST   | /api/auth/login      | –    | Login → get token |
| GET    | /api/tasks/          | JWT  | Get all tasks     |
| POST   | /api/tasks/          | JWT  | Create task       |
| PUT    | /api/tasks/{id}      | JWT  | Edit/toggle task  |
| DELETE | /api/tasks/{id}      | JWT  | Delete task       |

---

## 💡 How It Works (Interview-Ready Explanation)

1. **Register/Login** → backend returns a JWT token
2. Token saved in `localStorage`, attached to every API call via Axios interceptor
3. React uses `useState` to track `user` — if `user` is null, show Auth; if set, show TaskManager
4. `onLogout` clears localStorage and sets `user` back to null → auth screen re-appears
5. All task operations hit the FastAPI backend, which verifies the JWT and filters tasks by `user_id`

# EduBattle — Study by Competing

Real-time educational game: Team A vs Team B answer questions; correct answers move a tug-of-war bar. First team to reach their side wins.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Socket.io-client, plain CSS
- **Backend:** Node.js, Express, TypeScript, Socket.io
- **Database:** MongoDB, Mongoose

## Prerequisites

- Node.js 18+
- MongoDB running locally on `mongodb://127.0.0.1:27017`

## Setup & Run

### 1. Database

Ensure MongoDB is running. Create database (optional; Mongoose will create it):

```bash
# If using local MongoDB, start it (e.g. brew services start mongodb-community)
```

### 2. Backend

```bash
cd backend
npm install
npm run seed
npm run dev
```

Server runs at **http://localhost:3001**.

### 3. Frontend

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

App runs at **http://localhost:5173**.

## How to Play

1. Open **http://localhost:5173** in a browser tab.
2. Enter username, Class (1–10), Subject, Chapter → **Join Battle**.
3. Open a **second tab** (or another browser), same URL. Use the same **Class, Subject, Chapter** and a different username → **Join Battle**.
4. When 2+ players are in the same room, the game starts. Bots fill the room up to 4 players (2 per team) if needed.
5. Answer questions within 10 seconds. Each correct answer moves the tug bar toward your team. Range: -100 (Team B) to +100 (Team A).
6. After each question, an explanation is shown. After the match, see scores and the explanation review list.

## Project Structure

```
EduBattle/
├── backend/
│   └── src/
│       ├── server.ts
│       ├── socket.ts
│       ├── seed.ts
│       ├── models/Question.ts
│       └── game/gameManager.ts
├── frontend/
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── socket.ts
│       ├── pages/Join.tsx
│       ├── pages/Game.tsx
│       └── components/TugBar.tsx
└── README.md
```

## Seed Data

- **Class 6 → Maths → Lines & Angles:** 10 questions (run `npm run seed` in `backend`).

## Commands Summary

| Command        | Where    | Purpose              |
|----------------|----------|----------------------|
| `npm run dev`  | backend  | Start API + Socket   |
| `npm run seed` | backend  | Seed questions       |
| `npm run dev`  | frontend | Start Vite dev server|

No auth, no JWT, no external UI libs. Simple username join only.

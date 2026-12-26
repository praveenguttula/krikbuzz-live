# 🏏 Krikbuzz Live

### Real-Time Cricket Scoring and Interactive Fan Engagement Platform

Krikbuzz Live is a full-stack cricket application built using the MERN stack. It provides live ball-by-ball score updates, real-time commentary, wicket notifications, fan chat, match predictions, leaderboards and match-related question answering.

## 🌐 Live Demo

- **Frontend:** https://krikbuzz-live-seven-xi.vercel.app
- **Backend API:** https://krikbuzz-live-api-737k.onrender.com
- **GitHub Repository:** https://github.com/praveenguttula/krikbuzz-live

## ✨ Features

### 1. User Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected API routes.

### 2. Live Cricket Scoreboard
- Real-time match score updates.
- Automatic ball simulator.
- Ball-by-ball score tracking.
- Live innings information.

### 3. WebSocket Integration
- Real-time ball delivery updates.
- Automatic reconnection.
- Missed-ball replay after reconnection.
- Duplicate delivery prevention using sequence numbers.

### 4. Ball-by-Ball Commentary
- Automatic cricket commentary for deliveries.
- Commentary stored in MongoDB.
- Live commentary updates.

### 5. Wicket Notifications
- Real-time wicket alerts.
- Displays batsman and bowler information.
- Clears previous innings notifications when a new innings begins.

### 6. Match Predictions
- Predict runs for an upcoming over.
- Prediction categories: 0–5, 6–10 and 11+.
- Prevents duplicate predictions.
- Automatic prediction scoring.

### 7. Leaderboard
- Displays player rankings.
- Tracks total points.
- Shows prediction performance.

### 8. Fan Chat
- Real-time fan messaging.
- Persistent chat history.
- Rate limiting.
- AI-based message moderation.

### 9. Ask Match
- Ask questions about the current match.
- Retrieves answers using stored match information.
- Provides score, wickets, overs, run rate and team information.

### 10. Innings Summary
- Automatically generates innings summaries.
- Top batter highlights.
- Best bowler highlights.
- Key match moments.
- Stores summaries in MongoDB.

### 11. Responsive Design
- Mobile-friendly interface.
- Responsive dashboard.
- Real-time updates without manual page refresh.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| Real-time Communication | WebSocket |
| API Communication | Axios, REST API |
| Security | Express Rate Limit, AI Moderation |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

## 🏗️ Project Architecture

```text
Krikbuzz Live
│
├── client/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       └── App.jsx
│
├── server/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── services/
│   ├── config/
│   └── server.js
│
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account
- Git

### 1. Clone Repository

```bash
git clone https://github.com/praveenguttula/krikbuzz-live.git
cd krikbuzz-live
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the server directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
NODE_ENV=development
OPENAI_API_KEY=your_openai_api_key
```

The OpenAI key is used for AI-based message moderation.

Start the backend:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env.local` file:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local development URL displayed by Vite.

## 🔌 Important API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health check |
| POST | `/api/auth/signup` | User registration |
| POST | `/api/auth/login` | User login |
| GET | `/api/matches` | Get matches |
| GET | `/api/matches/:id/balls` | Get ball history |
| POST | `/api/matches/:id/predictions` | Submit prediction |
| GET | `/api/matches/:id/leaderboard` | Get leaderboard |
| POST | `/api/matches/:id/chat` | Send chat message |
| GET | `/api/matches/:id/chat` | Get chat history |
| POST | `/api/matches/:id/ask` | Ask match-related questions |

### WebSocket Endpoint

```text
/ws?matchId=demo&since=0
```

The WebSocket connection provides real-time ball updates, chat messages and wicket notifications.

## 🗄️ Database

MongoDB Atlas is used for persistent data storage.

Important collections include:

- Users
- Matches
- Balls
- Predictions
- Chat Messages
- Innings Summaries

## 🚀 Deployment

| Component | Platform |
|---|---|
| React Frontend | Vercel |
| Node.js Backend | Render |
| Database | MongoDB Atlas |

## 🔐 Security

- Password hashing with bcrypt.
- JWT authentication.
- Protected API endpoints.
- Chat rate limiting.
- AI-based chat moderation.
- Environment variables for sensitive credentials.
- `.env` files excluded from Git.

Never commit API keys, passwords or environment files to GitHub.

## 🎯 Project Objective

The objective of Krikbuzz Live is to demonstrate a real-time cricket platform combining full-stack development, persistent database storage, WebSocket communication, authentication, interactive predictions and fan engagement.

## 👨‍💻 Developer

**Project:** Krikbuzz Live  
**Category:** Full Stack Development  
**Technology:** MERN Stack  
**Frontend:** React.js  
**Backend:** Node.js and Express.js  
**Database:** MongoDB

---

*Built as a full-stack development project for the India AI Open Round 2 challenge.*


## 🧪 Evaluator Testing Guide

### Accessing the Application

Live Application: https://krikbuzz-live-seven-xi.vercel.app

Evaluators can create an account using the Sign Up option or log in using credentials shared through the competition's approved private channel.

### Feature Testing

| Feature | Implementation Status |
|---|---|
| User registration | Implemented |
| User login and JWT authentication | Implemented |
| Live cricket scoreboard | Implemented |
| Automatic ball simulator | Implemented |
| WebSocket live updates | Implemented |
| WebSocket reconnection and replay | Implemented and tested |
| Ball-by-ball commentary | Implemented (rule-based) |
| Wicket notifications | Implemented |
| Fan chat | Implemented |
| Chat persistence | Implemented |
| AI chat moderation | Implemented |
| Over predictions | Implemented |
| Duplicate prediction protection | Implemented |
| Automatic prediction scoring | Implemented |
| Live leaderboard | Implemented |
| Ask Match | Implemented (database-driven) |
| Automatic innings summaries | Implemented |
| Responsive mobile interface | Implemented |

### AI Usage Log

**OpenAI Moderation API**
- Used to moderate fan chat messages.
- Checks submitted messages before they are stored and broadcast.
- Flagged messages are rejected.

**AI-assisted Development**
- AI assistance was used during development for code guidance, debugging, architecture planning, documentation and testing support.
- Generated code and suggestions were reviewed and tested during implementation.

**Automated Application Logic**
- Ball-by-ball commentary uses rule-based cricket descriptions.
- Ask Match retrieves stored match information using predefined question patterns.
- Innings summaries are generated using stored ball records and match statistics.

These automated features do not currently use a generative LLM for commentary or Ask Match.

### Testing Summary

The following production checks were performed:

- Authentication and registration.
- Fan chat and persistent messages.
- Chat moderation.
- Prediction submission and duplicate prevention.
- Leaderboard retrieval.
- Ask Match responses.
- Automatic scoreboard and commentary updates.
- Wicket notifications.
- Innings summary persistence.
- Mobile responsiveness.
- WebSocket connection and reconnection.
- Missed-ball replay after reconnection.
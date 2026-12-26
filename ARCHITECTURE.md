# Krikbuzz Live – System Architecture

## 1. Project Overview

Krikbuzz Live is a full-stack, real-time cricket scoring and fan engagement platform developed using the MERN stack.

The application provides live cricket scores, ball-by-ball updates, WebSocket communication, fan chat, predictions, leaderboards, wicket notifications and innings summaries.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT, bcryptjs |
| Real-time communication | WebSocket (ws) |
| API communication | REST API, Axios |
| Chat moderation | OpenAI Moderation API |
| Frontend hosting | Vercel |
| Backend hosting | Render |
| Version control | Git, GitHub |

## 3. System Architecture Diagram

```mermaid
flowchart TD
    U[Users / Fans]
    F[React Frontend - Vercel]
    A[Express REST API - Render]
    W[WebSocket Server]
    S[Ball Simulator]
    C[Controllers and Services]
    D[(MongoDB Atlas)]
    AI[OpenAI Moderation API]

    U --> F
    F --> A
    F <--> W
    A --> C
    C <--> D
    S --> D
    S --> W
    C --> AI
    W --> F
```

## 4. Frontend Architecture

The frontend is developed using React.js and Vite.

Main components include:

- App.jsx – Main application component and state management.
- Header.jsx – Application header and authentication controls.
- Login.jsx – User login interface.
- Scoreboard.jsx – Displays current match information.
- BallFeed.jsx – Displays ball-by-ball updates and wicket notifications.
- FanChat.jsx – Real-time fan messaging.
- AskMatch.jsx – Match-related question interface.
- Prediction.jsx – Over prediction and leaderboard interface.

The frontend communicates with the backend using REST APIs and WebSocket connections.

The API base URL is centrally managed through:

`client/src/services/api.js`

## 5. Backend Architecture

The backend uses Node.js and Express.js.

Main directories:

- controllers/ – Handles application request logic.
- models/ – Defines MongoDB schemas.
- routes/ – Defines API endpoints.
- middleware/ – Authentication and access control.
- services/ – Business logic and real-time functionality.
- config/ – Configuration management.

The backend is responsible for authentication, match data, predictions, fan chat, moderation, scoring and WebSocket communication.

## 6. Database Design

MongoDB Atlas provides persistent storage.

Main collections:

| Collection | Purpose |
|---|---|
| Users | User accounts and authentication information |
| Matches | Match information and current score |
| Balls | Ball-by-ball delivery records |
| Predictions | User predictions and scoring |
| ChatMessages | Persistent fan chat messages |
| InningsSummaries | Stored innings summaries and highlights |

Important database design decisions:

- User email addresses are unique.
- Passwords are stored as bcrypt hashes.
- Ball records use match ID, innings and sequence numbers.
- Predictions use a compound unique index to prevent duplicate predictions for the same user, match and over.
- Innings summaries use match ID and innings as a unique combination.

## 7. Authentication and Security

Authentication uses JSON Web Tokens (JWT).

Registration:
1. Accepts user information.
2. Hashes the password using bcrypt.
3. Stores the user in MongoDB.

Login:
1. Validates the email and password.
2. Generates a JWT token.
3. Returns the token and user information.

Protected routes validate the JWT using authentication middleware.

Additional security features:

- Password hashing.
- Protected API routes.
- Role-based access control.
- Chat rate limiting.
- OpenAI-based chat moderation.
- Environment variables for sensitive credentials.
- Git ignore rules for local environment files.

## 8. Real-Time Communication

WebSocket communication provides real-time updates without requiring continuous page refreshes.

Connection endpoint:

`/ws?matchId=demo&since=0`

Main functionality:

- Broadcasts new ball deliveries.
- Broadcasts chat messages.
- Sends wicket notifications.
- Supports reconnection.
- Replays missed deliveries using sequence numbers.
- Prevents duplicate delivery transmission.

The WebSocket service maintains client connection state and handles replay and live message delivery.

## 9. Ball Simulator

The backend contains an automatic cricket ball simulator.

Responsibilities:

1. Generates cricket deliveries.
2. Calculates runs and wickets.
3. Updates match information.
4. Creates ball records.
5. Generates rule-based commentary.
6. Broadcasts ball updates.
7. Triggers wicket notifications.
8. Scores completed-over predictions.
9. Generates innings summaries.
10. Starts the next innings when the current innings finishes.

The simulator generates deliveries approximately every three seconds.

## 10. Prediction System

Users predict the total runs scored in an over.

Available prediction categories:

- 0–5 runs
- 6–10 runs
- 11+ runs

Prediction functionality:

- Authenticated prediction submission.
- Prevents duplicate predictions.
- Stores predictions in MongoDB.
- Automatically evaluates completed-over predictions.
- Awards points for correct or adjacent predictions.
- Displays leaderboard rankings.

Scoring:

- Exact prediction: 10 points.
- Adjacent prediction: 3 points.

## 11. Fan Chat and Moderation

Fan Chat provides real-time communication between users.

Features:

- Authenticated message submission.
- Persistent message history.
- WebSocket message broadcasting.
- Rate limiting.
- OpenAI Moderation API integration.

The moderation service checks submitted messages before they are stored and broadcast.

## 12. AI and Automated Features

The project uses OpenAI's Moderation API for checking potentially abusive chat messages.

Other automated features include:

- Rule-based ball-by-ball commentary.
- Database-driven Ask Match responses.
- Automatic innings summaries.
- Automatic prediction scoring.

Ask Match retrieves current match information from MongoDB and generates answers using predefined question patterns.

Commentary and Ask Match currently use rule-based/database logic rather than a generative LLM.

## 13. API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health check |
| POST | `/api/auth/signup` | User registration |
| POST | `/api/auth/login` | User login |
| GET | `/api/matches` | Retrieve matches |
| GET | `/api/matches/:id/balls` | Retrieve ball history |
| POST | `/api/matches/:id/predictions` | Submit prediction |
| GET | `/api/matches/:id/predictions/me` | Retrieve user's prediction |
| GET | `/api/matches/:id/prediction-status` | Retrieve prediction status |
| GET | `/api/matches/:id/leaderboard` | Retrieve leaderboard |
| POST | `/api/matches/:id/chat` | Send chat message |
| GET | `/api/matches/:id/chat` | Retrieve chat history |
| POST | `/api/matches/:id/ask` | Ask match-related questions |

WebSocket:

`/ws?matchId=demo&since=0`

## 14. Deployment Architecture

| Component | Platform |
|---|---|
| React frontend | Vercel |
| Node.js backend | Render |
| Database | MongoDB Atlas |
| Source code | GitHub |

Production URLs:

Frontend:
https://krikbuzz-live-seven-xi.vercel.app

Backend:
https://krikbuzz-live-api-737k.onrender.com

GitHub:
https://github.com/praveenguttula/krikbuzz-live

## 15. Design Decisions and Trade-offs

### MongoDB Atlas
Selected for flexible document storage and easy integration with Mongoose.

### WebSocket
Selected for low-latency, bidirectional communication and real-time match updates.

### JWT Authentication
Selected for stateless authentication and protected API access.

### Centralized API Configuration
Frontend API URLs are managed centrally to simplify development and production deployment.

### Rule-Based Commentary
Provides immediate cricket commentary without depending on an external LLM API for every delivery.

### Database-Driven Ask Match
Uses stored match data to answer supported questions without inventing match statistics.

### Automated Simulator
Allows continuous testing and demonstration of real-time features without requiring a live external cricket data provider.

## 16. Current Limitations

- Match data is generated by a simulator rather than a live external cricket data provider.
- Commentary uses rule-based generation.
- Ask Match supports predefined match-related question patterns rather than unrestricted natural-language reasoning.
- Application availability depends on the hosting platform and database service.

## 17. Conclusion

Krikbuzz Live demonstrates full-stack development using React.js, Node.js, Express.js and MongoDB.

It combines real-time communication, persistent data storage, authentication, interactive fan engagement and automated cricket match functionality in a responsive web application.
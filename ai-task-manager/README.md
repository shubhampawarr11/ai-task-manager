# AI-Powered Task Manager - Minimal Reference Implementation

This is a **minimal** but working scaffold for the Full Stack Developer Internship assessment.

## What is included
- Backend: Node.js + Express, PostgreSQL, JWT auth, basic task CRUD, mock "AI" suggestions endpoint.
- Frontend: Next.js app with simple UI to register/login, create tasks, request mock suggestions.
- Dockerized: `docker-compose up --build` runs Postgres + backend + frontend.
- Presentation: A short PPTX placeholder (`presentation.pptx`) included in the root.
- Zip created for submission.

## How to run (locally)
1. Copy `.env.example` contents into `backend/.env` and adjust if necessary.
2. From project root run:
   ```
   docker-compose up --build
   ```
3. Frontend: http://localhost:3000
   Backend API: http://localhost:4000/api

## Notes and limitations
- The AI suggest-subtasks endpoint is mocked. Replace with real AI provider by calling the provider inside `backend/src/routes/tasks.js` `/suggest` route and set `AI_PROVIDER_API_KEY`.
- Passwords are hashed with bcrypt, JWT used for auth.
- For a full submission add tests, linter, CI, and a recorded Loom video.

## Deliverables for recruitment
- GitHub repo: Place the project in a repo with a clear commit history and branching.
- Presentation: `presentation.pptx` included (placeholder).
- Loom video: Record a short demo and include link in the repo/README.

Good luck!

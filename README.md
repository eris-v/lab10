# CourseHub Studio — Lab 10 (Docker, Railway & GitHub Actions)

Standalone Express.js + MongoDB (Mongoose) Course Management app structured in an MVC (`src/`) layout with a dark-mode dashboard frontend (`client/`), Docker + Docker Compose configs, Jest/Supertest tests, and GitHub Actions CI.

## Layout

```text
lab10-courses-deploy/
├── .github/workflows/ci.yml
├── src/
│   ├── config/database.js
│   ├── controllers/courseController.js
│   ├── middleware/requestLogger.js
│   ├── models/courseModel.js
│   ├── routes/courseRoutes.js
│   ├── app.js
│   └── server.js
├── client/
│   ├── index.html
│   ├── styles.css
│   └── main.js
├── tests/health.test.js
├── Dockerfile
├── .dockerignore
├── compose.yaml
└── package.json
```

## Run Locally

```bash
npm install
npm test
npm start
```

Open `http://localhost:5000` (health check at `http://localhost:5000/api/health`).

## Docker & Docker Compose

```bash
# Single container
docker build -t course-hub .
docker run --env-file .env -p 5000:5000 course-hub

# Backend + MongoDB together
docker compose up --build
```

## Railway Deployment Notes

- Push this folder as its own GitHub repository (root directory is `/`).
- Add `MONGO_URI` in Railway **Variables** (using the Neferu MongoDB Atlas URI or Railway's MongoDB service).
- Generate a public domain under **Settings → Networking** and enable **Wait for CI** under **Settings**.

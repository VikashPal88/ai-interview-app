# AI Job Preparation

AI Job Preparation is a full-stack interview preparation app. Users can register, log in, upload a resume PDF or provide a self-description, paste a target job description, and generate an AI-powered interview report with:

- A job match score
- Technical interview questions with answer guidance
- Behavioral interview questions with answer guidance
- Skill gaps
- A day-wise preparation plan
- A generated resume PDF based on the saved interview report

## Tech Stack

- Frontend: React, Vite, React Router, Sass, Axios
- Backend: Node.js, Express, MongoDB, Mongoose
- Auth: JWT stored in HTTP-only cookies
- AI: Google GenAI
- PDF: pdf-parse and Puppeteer

## Project Structure

```text
.
+-- backend/     # Express API, MongoDB models, auth, AI services
`-- frontend/    # React + Vite client
```

## Prerequisites

Install these before running the project:

- Node.js
- npm
- MongoDB connection string
- Google GenAI API key

## Environment Variables

Create a `.env` file inside `backend/`:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GOOGLE_GENAI_API_KEY=your_google_genai_api_key
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
```

Optional frontend `.env` inside `frontend/`:

```env
VITE_API_BASE_URL=http://localhost:5000
```

## Installation

Install backend dependencies:

```bash
cd backend
npm install
```

Install frontend dependencies:

```bash
cd ../frontend
npm install
```

## Running Locally

Start the backend API from the `backend/` folder:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

Start the frontend from the `frontend/` folder in another terminal:

```bash
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

## Useful Scripts

Backend:

```bash
npm run dev
```

Frontend:

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

## Notes

- The frontend API base URL defaults to `http://localhost:5000`.
- The backend CORS origin is currently set to `http://localhost:5173`.
- Keep `.env` files out of Git. Use `.env.example` if you want to share required variable names without secrets.

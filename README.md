# Movie Magic

Movie Magic is a full-stack final project built with Flask, SQLite, React, Firebase Authentication, and the TMDb API. Users can browse trending content, search movies and TV shows, view details, save favorites, manage a profile, and write reviews.

## Project Structure

```text
backend/   Flask API, SQLite models, TMDb proxy, Firebase token verification
frontend/  React + Vite app
```

## 1. Backend Setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Edit `backend/.env` and add:

```text
TMDB_API_KEY=your_tmdb_api_key
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_CREDENTIALS_PATH=/absolute/path/to/firebase-service-account.json
```

Run the Flask API:

```bash
flask --app run.py run --debug
```

The API runs at `http://127.0.0.1:5000/api`.

## 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
```

Edit `frontend/.env` and add your Firebase web app settings:

```text
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_APP_ID=...
```

Run the React app:

```bash
npm run dev
```

Open `http://localhost:5173`.

## Main Features

- Search by title, content type, genre, and release year.
- Browse trending, popular movie, popular TV, and upcoming movie sections.
- View summaries, TMDb ratings, cast, crew, and YouTube trailers.
- Register or sign in with Firebase Authentication.
- Save and remove favorite movies and shows.
- Write, update, and delete personal reviews stored in SQLite.
- Update profile display name and alert preferences.

## Notes

- Opening `frontend/index.html` directly will not work because React uses Vite module loading and routing.
- The backend creates the SQLite database automatically when Flask starts.
- Favorite and review routes require a Firebase ID token from a signed-in frontend user.

# wd_endterm_flashcards: English Flashcards

A web app for learning English words with flip cards.

- **Guests** flip through random cards from the built-in dictionary.
- **Registered users** also add their own words, mark every card as "Guessed" or "Didn't guess", and see their history: which words they were shown, how many times, and how many times they guessed or missed each one.

Stack: React (Vite, React Router) on the frontend, Django REST Framework on the backend, PostgreSQL with the Django ORM. Everything runs with Docker Compose.

## Run with Docker

```bash
docker compose up --build
```

- App: http://localhost:3000
- API: http://localhost:8000/api/
- Swagger UI: http://localhost:8000/swagger/

A `.env` file is optional. Without one, Compose uses the defaults from `compose.yaml`. To override them, run `cp .env.example .env` and edit the values.

On start the backend runs `python manage.py migrate`. This creates the tables and loads seed data: 5 categories and 25 built-in words. No user accounts are seeded. Sign up in the app to get one.
To reset the database, run `docker compose down -v` and then `docker compose up --build`.

## Run without Docker

Without `DB_HOST` set, the backend uses a local SQLite file instead of PostgreSQL.

Backend (http://localhost:8000):

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate            # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
set DJANGO_SECRET_KEY=dev         # macOS/Linux: export DJANGO_SECRET_KEY=dev
set DEBUG=True
python manage.py migrate
python manage.py runserver
```

Frontend (http://localhost:5173, the dev server forwards `/api` to the backend):

```bash
cd frontend
npm install
npm run dev
```

## Project structure

```
backend/
  flashcards_project/   settings, root URLs
  accounts/             signup, login, logout, current user
  cards/                models, random card, words, answers, history
frontend/
  src/api/              all HTTP calls (separated from UI)
  src/context/          logged-in user and token
  src/hooks/            query parameters in the URL
  src/components/       navbar, flip card, pagination, protected route
  src/pages/            one file per page
  nginx.conf            serves the built app, forwards /api/ to the backend
postman/                Postman collection
compose.yaml            db + backend + frontend
```

## Guest vs. user

| Feature | Guest | Logged in |
|---|---|---|
| Random flip cards, filter by category | built-in words | built-in + own words |
| Mark a card as guessed / not guessed | no | yes, saved to history |
| My words page: browse, search, sort, add, edit, delete own words | no | yes |
| History page: times shown, guessed, not guessed per word | no | yes |

The pages `/words`, `/words/new`, `/words/:id/edit` and `/history` redirect guests to `/login`. After login the user goes back to the page they asked for.

## Data model

| Model | Fields |
|---|---|
| **User** (Django built-in) | `id`, `username` (unique), `email`, `password` (hashed) |
| **Category** | `id`, `name` (unique) |
| **Word** | `id`, `word`, `translation`, `example`, `category_id` → Category, `owner_id` → User (empty for built-in words), `created_at` |
| **Attempt** | `id`, `user_id` → User, `word_id` → Word, `correct` (true/false), `created_at` |

Relationships (all one-to-many):

- **Category 1 → N Word.** A category cannot be deleted while it has words.
- **User 1 → N Word.** A user owns the words they added. Built-in words have no owner.
- **User 1 → N Attempt** and **Word 1 → N Attempt.** One attempt is one shown card and the answer. Deleting a word deletes its attempts.

## Authentication

Token authentication. Signup and login return a token. Send it with every protected request:

```
Authorization: Token <token>
```

Logout deletes the token on the server, so it stops working immediately.

## Endpoints

All bodies are JSON. Send `Content-Type: application/json` with POST, PUT and PATCH.
In the "Auth" column, **public** means it works without a token. **token** means it needs `Authorization: Token ...` and returns `401` without one.

### Account

| # | Method | URL | Auth | Body | Response |
|---|---|---|---|---|---|
| 1 | POST | `/api/auth/signup/` | public | `{"username": "alice", "email": "a@mail.com", "password": "secret123"}`. `email` is optional, password at least 6 characters | `201`, `{"token": "...", "user": {...}}` |
| 2 | POST | `/api/auth/login/` | public | `{"username": "alice", "password": "secret123"}` | `200`, `{"token": "...", "user": {...}}` |
| 3 | POST | `/api/auth/logout/` | token | – | `204`, token deleted |
| 4 | GET | `/api/auth/me/` | token | – | `200`, current user |

User response: `{"id": 1, "username": "alice", "email": "a@mail.com", "date_joined": "2026-12-19T10:00:00Z"}`

### Cards

| # | Method | URL | Auth | Query parameters | Response |
|---|---|---|---|---|---|
| 5 | GET | `/api/categories/` | public | – | `200`, list of categories (not paginated) |
| 6 | GET | `/api/cards/random/` | public | `category` (id), `exclude` (word id to skip, the card shown right before) | `200`, one random card. Guests get built-in words only, users also get their own. `404` if no card matches |

Card response: `{"id": 3, "word": "horse", "translation": "лошадь", "example": "She rides a horse every weekend.", "category": "Animals"}`

### Words

| # | Method | URL | Auth | Parameters / body | Response |
|---|---|---|---|---|---|
| 7 | GET | `/api/words/` | token | Query: `category`, `mine`, `search`, `ordering`, `page`, `page_size` (see below) | `200`, paginated built-in words + own words |
| 8 | POST | `/api/words/` | token | Word body (see below) | `201`, created word, owner = current user |
| 9 | GET | `/api/words/{id}/` | token | – | `200`, word |
| 10 | PUT | `/api/words/{id}/` | token, owner only | Full word body | `200`, updated word |
| 11 | PATCH | `/api/words/{id}/` | token, owner only | Any of the fields | `200`, updated word |
| 12 | DELETE | `/api/words/{id}/` | token, owner only | – | `204`, no body |

Query parameters of `GET /api/words/`:

| Parameter | Example | Meaning |
|---|---|---|
| `category` | `?category=2` | Only words in this category |
| `mine` | `?mine=true` / `?mine=false` | Only my words / only built-in words |
| `search` | `?search=dog` | Matches `word` or `translation` |
| `ordering` | `?ordering=-created_at` | `word` or `created_at`, `-` for descending. Default `word` |
| `page`, `page_size` | `?page=2&page_size=20` | 10 per page by default, at most 50 |

Word body:

```json
{ "word": "umbrella", "translation": "зонт", "example": "Take an umbrella, it is raining.", "category_id": 3 }
```

Word response:

```json
{ "id": 26, "word": "umbrella", "translation": "зонт", "example": "Take an umbrella, it is raining.",
  "category_id": 3, "category": "Travel", "is_mine": true, "created_at": "2026-12-19T10:00:00Z" }
```

Paginated responses (words and history) have this shape:

```json
{ "count": 26, "next": "http://localhost:8000/api/words/?page=2", "previous": null, "results": [ ... ] }
```

### Answers and history

| # | Method | URL | Auth | Parameters / body | Response |
|---|---|---|---|---|---|
| 13 | POST | `/api/attempts/` | token | `{"word_id": 3, "correct": true}`. Sent when the user presses "Guessed" (`true`) or "Didn't guess" (`false`) | `201`, saved attempt |
| 14 | GET | `/api/history/` | token | Query: `search`, `ordering` (`word`, `shown`, `guessed`, `not_guessed`, `last_seen`, default `-last_seen`), `page`, `page_size` | `200`, paginated, one row per word the user was shown |

Attempt response: `{"id": 1, "word_id": 3, "word": "horse", "translation": "лошадь", "correct": true, "created_at": "2026-12-19T10:00:00Z"}`

History row:

```json
{ "id": 3, "word": "horse", "translation": "лошадь", "shown": 5, "guessed": 4, "not_guessed": 1, "last_seen": "2026-12-19T10:00:00Z" }
```

## Validation and errors

| Status | When | Example body |
|---|---|---|
| `400` | Missing or blank field, password shorter than 6, username taken, wrong username or password, duplicate word for the same user, unknown `category_id` or `word_id`, `category`/`exclude` not a number, malformed JSON | `{"word": ["You already have this word."]}` |
| `401` | No token or invalid token on a protected endpoint | `{"detail": "Authentication credentials were not provided."}` |
| `403` | Editing or deleting a built-in word | `{"detail": "You can only edit or delete your own words."}` |
| `404` | Word does not exist or belongs to another user, page out of range, no random card in the category | `{"detail": "No Word matches the given query."}` |
| `405` | Method not supported on this URL, e.g. DELETE `/api/categories/` | `{"detail": "Method \"DELETE\" not allowed."}` |

Other users' words are never visible, so requests for them return `404`, not `403`.

## Frontend routes

Filters, search, sorting and the page number are stored in the URL query string, so a page reload keeps them.

| Route | Page | Login |
|---|---|---|
| `/?category=2` | Random flip card with category filter | no |
| `/login`, `/signup` | Forms | no |
| `/words?search=&category=&mine=&ordering=&page=` | Word list with filters, edit and delete on own words | yes |
| `/words/new`, `/words/:id/edit` | Word form | yes |
| `/history?search=&ordering=&page=` | Per-word results | yes |

## Postman

Import `postman/Flashcards.postman_collection.json` and run it top to bottom with the Collection Runner (the backend must be running on `http://localhost:8000`, change `base_url` otherwise). The collection:

1. calls the public endpoints as a guest and checks that protected ones return `401`;
2. signs up a new user with a random username, logs in and saves the token in the `token` variable;
3. creates, lists, filters, edits and deletes a word, and checks the `400`, `403` and `404` cases;
4. saves answers and checks the history counts;
5. deletes the test word and logs out.

Every request name starts with the expected status code, and every request has a test for it.

# 🎬 CineAI – AI Movie Recommendation System

A full-stack cinematic web app with AI-powered movie recommendations, 3D animations, and user authentication.

**Built by Vinayak ❤️**

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Run the Application

```bash
python app.py
```

### 3. Open in Browser

```
http://localhost:5000
```

---

## 🛠️ Tech Stack

| Layer        | Technology                         |
|-------------|-------------------------------------|
| Frontend     | HTML5, CSS3, JavaScript, Three.js, GSAP |
| Backend      | Python Flask (REST API)             |
| Database     | SQLite (auto-created on first run)  |
| ML           | scikit-learn, TF-IDF, Cosine Similarity |
| 3D Effects   | Three.js particles + ring geometry  |

---

## 🌟 Features

- **3D Landing Page** — Particle background with rotating rings
- **20+ Trending Movies** — Top-rated films displayed as 3D cards
- **Mood-Based Recommendations** — Happy, Sad, Romantic, Excited, Relaxed, Motivated
- **Genre Browser** — Action, Comedy, Romance, Sci-Fi, Thriller, Drama, Animation, Horror
- **Movie Details** — Poster, cast, overview, embedded YouTube trailer
- **ML Recommendations** — Content-based filtering with TF-IDF + Cosine Similarity
- **Movie Search** — Search by title, actor, or genre
- **AI Chatbot** — Floating chatbot for movie suggestions
- **User Auth** — Signup, Login, Forgot Password with validation

---

## 🗂️ Project Structure

```
ai-movie-app/
├── app.py                    # Flask application & API routes
├── requirements.txt          # Python dependencies
├── database/
│   ├── init_db.py            # SQLite setup + 125+ movies seeded
│   └── movies.db             # Auto-generated database
├── ml/
│   └── recommender.py        # TF-IDF + Cosine Similarity engine
├── static/
│   ├── css/style.css         # Full cinematic dark theme
│   └── js/
│       ├── three-bg.js       # Three.js particle/ring animation
│       └── main.js           # All frontend logic
└── templates/
    ├── index.html            # Main landing page
    ├── login.html            # Login page
    ├── signup.html           # Signup page
    ├── forgot_password.html  # Password reset page
    └── movie_detail.html     # Individual movie page
```

---

## 🔌 API Endpoints

| Method | Endpoint                 | Description                  |
|--------|--------------------------|------------------------------|
| GET    | `/api/movies/trending`   | Top-rated movies             |
| GET    | `/api/movies/mood/<mood>`| Movies by mood tag           |
| GET    | `/api/movies/genre/<g>`  | Movies by genre              |
| GET    | `/api/movie/<id>`        | Movie detail + similar films |
| GET    | `/api/search?q=query`    | Search movies                |
| POST   | `/api/signup`            | Register user                |
| POST   | `/api/login`             | Authenticate user            |
| POST   | `/api/forgot-password`   | Reset password               |
| POST   | `/api/chatbot`           | AI chatbot query             |
| GET    | `/api/session`           | Get current session          |
| POST   | `/api/logout`            | Log out user                 |

---

## 🤖 Machine Learning

The recommendation engine uses **content-based filtering**:

1. Movie metadata (genre, overview, cast, mood tags) is combined into text
2. **TF-IDF Vectorizer** converts text to numerical feature vectors
3. **Cosine Similarity** finds the most similar movies to a selected film
4. Falls back to rating-based ranking if ML libraries are unavailable

---

## 🎨 UI Highlights

- Dark cinematic theme with `#e50914` red accent
- Three.js particles + wireframe torus rings
- 3D CSS hover effects on movie cards
- Bebas Neue display font + Inter body font
- Smooth GSAP-ready CSS animations
- Responsive design for mobile/desktop

---

## 👤 Default Test User

You can register any account via `/signup`. No pre-seeded users.

---

*Built with ❤️ by Vinayak*

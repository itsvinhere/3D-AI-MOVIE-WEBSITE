# 🎬 AI Movie Recommendation System (3D Web Application)

A **Full-Stack 3D AI Movie Recommendation Website** that suggests movies based on **user mood using Machine Learning**.
The platform includes **3D interactive UI, real-time movie data, AI chatbot, authentication system, and ML-based recommendations**.

The website is designed like a **cinematic streaming platform similar to Netflix**, featuring **interactive 3D movie cards, smooth animations, and modern UI effects**.

---

# 🚀 Features

### 🎥 Trending Movies

* Displays **20+ top rated movies from IMDb** on the landing page.
* Each movie card shows:

  * Movie Poster
  * Title
  * IMDb Rating
  * Genre
* Cards have **3D hover effects**.

---

### 🎭 Mood-Based Movie Recommendation

Users can choose a mood and receive **movie suggestions generated using Machine Learning**.

Supported moods:

* Happy
* Sad
* Romantic
* Excited
* Relaxed
* Motivational

Each mood contains **at least 20 movie recommendations**.

---

### 🎬 Movie Details Page

When a user clicks a movie card, the system shows:

* Movie Poster
* Title
* Rating
* Genre
* Release Year
* Overview

Additional sections:

**Cast Information**

Shows actors involved in the movie.

**Trailer Section**

Displays the **official YouTube trailer**.

---

### 🔍 Movie Search

Users can search movies by:

* Movie title
* Actor name
* Genre

Results appear instantly as **3D movie cards**.

---

### 🤖 AI Chatbot

A built-in **AI chatbot assistant** helps users discover movies.

Example queries:

* Suggest action movies
* Best romantic movies
* Movies like Interstellar
* Recommend movies based on mood

The chatbot fetches movie suggestions from backend APIs.

---

### 🔐 User Authentication System

The platform includes a secure authentication system.

#### Signup

Users register with:

* Name
* Email
* Password

Validation:

If the email already exists, the system shows:

**"User already registered"**

---

#### Login

Users log in using:

* Email
* Password

If credentials are incorrect:

**"Invalid email or password"**

---

#### Forgot Password

Users can reset their password.

Steps:

1. Enter registered email
2. System verifies email
3. Allow password reset

If email does not exist:

**"User not registered"**

---

# 🧠 Machine Learning Recommendation System

The project uses a **Content-Based Filtering algorithm**.

### Technologies Used

* Pandas
* NumPy
* Scikit-learn

### Method

1. Convert movie descriptions into vectors using **TF-IDF Vectorizer**.
2. Calculate similarity between movies using **Cosine Similarity**.
3. Recommend movies similar to the selected movie or mood.

---

# 🗄 Database Design

Two main tables are used.

## Users Table

| Field      | Description           |
| ---------- | --------------------- |
| user_id    | Unique user ID        |
| name       | User name             |
| email      | User email            |
| password   | Encrypted password    |
| created_at | Account creation date |

---

## Movies Table

| Field        | Description       |
| ------------ | ----------------- |
| movie_id     | Unique movie ID   |
| title        | Movie title       |
| genre        | Movie genre       |
| overview     | Movie description |
| rating       | IMDb rating       |
| release_year | Release year      |
| poster_url   | Poster image      |
| trailer_url  | YouTube trailer   |
| cast         | Actors list       |
| mood_tag     | Mood category     |

The database contains **hundreds of movies**, ensuring **at least 20 movies for each mood and genre**.

---

# ⚙️ Backend APIs

### Movie APIs

GET /movies/trending
Returns 20+ top rated movies.

GET /movies/mood/<mood>
Returns movies based on mood.

GET /movies/genre/<genre>
Returns movies by genre.

GET /movie/<id>
Returns movie details.

---

### Search API

GET /search?q=movie_name

Returns matching movies.

---

### Authentication APIs

POST /signup
Registers new user.

POST /login
Authenticates user.

POST /forgot-password
Resets user password.

---

### Chatbot API

POST /chatbot

Processes chatbot messages and returns movie recommendations.

---

# 🎨 UI Design

The website uses a **modern cinematic design**.

UI features include:

* 3D interactive movie cards
* Particle background
* Smooth animations
* Neon glow buttons
* Dark cinematic theme

Built using **Three.js for 3D rendering**.

---

# 🛠 Technology Stack

### Frontend

* HTML5
* CSS3
* JavaScript
* Three.js
* GSAP

### Backend

* Python Flask

### Database

* SQLite / MongoDB

### Machine Learning

* Pandas
* NumPy
* Scikit-learn

### APIs

* TMDB API
* OMDB API

---

# 📌 Expected User Flow

1. User opens the 3D movie website
2. Landing page displays **20+ top rated movies**
3. User clicks a movie to see **cast and trailer**
4. User selects a mood to get **20 recommended movies**
5. User searches movies
6. User interacts with the **AI chatbot**
7. User can **create account, login, and reset password**

---

# 💡 Project Purpose

This project demonstrates:

* Full-Stack Web Development
* Machine Learning Recommendation Systems
* REST API Development
* 3D Web Interface using Three.js
* AI Chatbot Integration

It is suitable for:

* MCA Final Year Project
* Machine Learning Portfolio
* Backend Developer Portfolio

---

# 👨‍💻 Developer

**Built by Vinayak ❤️**

from flask import Flask, render_template, request, jsonify, session, redirect, url_for
from flask_cors import CORS
import sqlite3
import hashlib
import os
import json
import re
from datetime import datetime
from ml.recommender import MovieRecommender

app = Flask(__name__)
app.secret_key = 'ai_movie_secret_2024_vinayak'
CORS(app)

recommender = MovieRecommender()

DB_PATH = 'database/movies.db'

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

# ─────────────────────────────────────────────
# PAGES
# ─────────────────────────────────────────────

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/login')
def login_page():
    return render_template('login.html')

@app.route('/signup')
def signup_page():
    return render_template('signup.html')

@app.route('/forgot-password')
def forgot_password_page():
    return render_template('forgot_password.html')

@app.route('/movie/<int:movie_id>')
def movie_detail(movie_id):
    return render_template('movie_detail.html', movie_id=movie_id)

# ─────────────────────────────────────────────
# AUTH APIs
# ─────────────────────────────────────────────

@app.route('/api/signup', methods=['POST'])
def signup():
    data = request.get_json()
    name = data.get('name', '').strip()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    confirm = data.get('confirm_password', '')

    if not all([name, email, password, confirm]):
        return jsonify({'success': False, 'message': 'All fields are required'}), 400
    if password != confirm:
        return jsonify({'success': False, 'message': 'Passwords do not match'}), 400
    if len(password) < 6:
        return jsonify({'success': False, 'message': 'Password must be at least 6 characters'}), 400

    conn = get_db()
    existing = conn.execute('SELECT * FROM users WHERE email=?', (email,)).fetchone()
    if existing:
        conn.close()
        return jsonify({'success': False, 'message': 'User already registered'}), 409

    conn.execute('INSERT INTO users (name, email, password, created_at) VALUES (?,?,?,?)',
                 (name, email, hash_password(password), datetime.now().isoformat()))
    conn.commit()
    conn.close()
    return jsonify({'success': True, 'message': 'Account created successfully!'})

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    conn = get_db()
    user = conn.execute('SELECT * FROM users WHERE email=? AND password=?',
                        (email, hash_password(password))).fetchone()
    conn.close()

    if user:
        session['user_id'] = user['user_id']
        session['user_name'] = user['name']
        return jsonify({'success': True, 'message': 'Login successful!', 'name': user['name']})
    return jsonify({'success': False, 'message': 'Invalid email or password'}), 401

@app.route('/api/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'success': True})

@app.route('/api/forgot-password', methods=['POST'])
def forgot_password():
    data = request.get_json()
    email = data.get('email', '').strip().lower()
    new_password = data.get('new_password', '')
    confirm = data.get('confirm_password', '')

    conn = get_db()
    user = conn.execute('SELECT * FROM users WHERE email=?', (email,)).fetchone()
    if not user:
        conn.close()
        return jsonify({'success': False, 'message': 'User not registered'}), 404

    if new_password:
        if new_password != confirm:
            conn.close()
            return jsonify({'success': False, 'message': 'Passwords do not match'}), 400
        conn.execute('UPDATE users SET password=? WHERE email=?', (hash_password(new_password), email))
        conn.commit()
        conn.close()
        return jsonify({'success': True, 'message': 'Password reset successfully!'})

    conn.close()
    return jsonify({'success': True, 'message': 'Email verified', 'verified': True})

# ─────────────────────────────────────────────
# MOVIE APIs
# ─────────────────────────────────────────────

@app.route('/api/movies/trending')
def trending():
    conn = get_db()
    movies = conn.execute('SELECT * FROM movies ORDER BY rating DESC LIMIT 24').fetchall()
    conn.close()
    return jsonify([dict(m) for m in movies])

@app.route('/api/movies/mood/<mood>')
def by_mood(mood):
    conn = get_db()
    movies = conn.execute('SELECT * FROM movies WHERE mood_tag LIKE ? ORDER BY rating DESC LIMIT 24',
                          (f'%{mood}%',)).fetchall()
    conn.close()
    return jsonify([dict(m) for m in movies])

@app.route('/api/movies/genre/<genre>')
def by_genre(genre):
    conn = get_db()
    movies = conn.execute('SELECT * FROM movies WHERE genre LIKE ? ORDER BY rating DESC LIMIT 24',
                          (f'%{genre}%',)).fetchall()
    conn.close()
    return jsonify([dict(m) for m in movies])

@app.route('/api/movie/<int:movie_id>')
def movie_detail_api(movie_id):
    conn = get_db()
    movie = conn.execute('SELECT * FROM movies WHERE movie_id=?', (movie_id,)).fetchone()
    conn.close()
    if not movie:
        return jsonify({'error': 'Movie not found'}), 404
    m = dict(movie)
    similar = recommender.get_similar(movie_id, n=8)
    m['similar'] = similar
    return jsonify(m)

@app.route('/api/search')
def search():
    q = request.args.get('q', '').strip()
    if not q:
        return jsonify([])
    conn = get_db()
    movies = conn.execute(
        "SELECT * FROM movies WHERE title LIKE ? OR genre LIKE ? OR cast LIKE ? LIMIT 20",
        (f'%{q}%', f'%{q}%', f'%{q}%')
    ).fetchall()
    conn.close()
    return jsonify([dict(m) for m in movies])

@app.route('/api/chatbot', methods=['POST'])
def chatbot():
    data = request.get_json()
    message = data.get('message', '').lower().strip()

    conn = get_db()
    movies = []
    reply = ''

    mood_map = {
        'happy': 'happy', 'sad': 'sad', 'romantic': 'romantic',
        'excited': 'excited', 'relaxed': 'relaxed', 'motivat': 'motivational'
    }
    genre_map = {
        'action': 'Action', 'comedy': 'Comedy', 'romance': 'Romance',
        'sci-fi': 'Sci-Fi', 'thriller': 'Thriller', 'drama': 'Drama',
        'horror': 'Horror', 'animation': 'Animation'
    }

    for kw, mood in mood_map.items():
        if kw in message:
            movies = conn.execute('SELECT * FROM movies WHERE mood_tag LIKE ? ORDER BY rating DESC LIMIT 8',
                                  (f'%{mood}%',)).fetchall()
            reply = f"Here are some great {mood} movies for you! 🎬"
            break

    if not movies:
        for kw, genre in genre_map.items():
            if kw in message:
                movies = conn.execute('SELECT * FROM movies WHERE genre LIKE ? ORDER BY rating DESC LIMIT 8',
                                      (f'%{genre}%',)).fetchall()
                reply = f"Top {genre} movies picked just for you! 🍿"
                break

    if not movies:
        words = re.findall(r'\b[A-Z][a-z]+\b', data.get('message', ''))
        for w in words:
            movies = conn.execute('SELECT * FROM movies WHERE title LIKE ? LIMIT 1', (f'%{w}%',)).fetchall()
            if movies:
                similar = recommender.get_similar(movies[0]['movie_id'], n=6)
                conn.close()
                return jsonify({'reply': f'Movies similar to {movies[0]["title"]}! 🎥', 'movies': similar})

    if not movies:
        movies = conn.execute('SELECT * FROM movies ORDER BY rating DESC LIMIT 8').fetchall()
        reply = "Here are some highly-rated movies you might enjoy! ⭐"

    conn.close()
    return jsonify({'reply': reply, 'movies': [dict(m) for m in movies]})

@app.route('/api/session')
def get_session():
    if 'user_id' in session:
        return jsonify({'logged_in': True, 'name': session.get('user_name')})
    return jsonify({'logged_in': False})

if __name__ == '__main__':
    from database.init_db import init_database
    init_database()
    recommender.fit()
    app.run(debug=True, port=5000)

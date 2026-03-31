import sqlite3
import os

try:
    import numpy as np
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.metrics.pairwise import cosine_similarity
    ML_AVAILABLE = True
except ImportError:
    ML_AVAILABLE = False

DB_PATH = 'database/movies.db'

class MovieRecommender:
    def __init__(self):
        self.movies = []
        self.tfidf_matrix = None
        self.vectorizer = None
        self.id_to_idx = {}

    def fit(self):
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        self.movies = [dict(r) for r in conn.execute('SELECT * FROM movies').fetchall()]
        conn.close()

        self.id_to_idx = {m['movie_id']: i for i, m in enumerate(self.movies)}

        if not ML_AVAILABLE or not self.movies:
            return

        corpus = []
        for m in self.movies:
            text = ' '.join(filter(None, [
                m.get('genre', ''),
                m.get('overview', ''),
                m.get('cast', ''),
                m.get('mood_tag', ''),
                m.get('title', '')
            ]))
            corpus.append(text)

        self.vectorizer = TfidfVectorizer(stop_words='english', max_features=5000)
        self.tfidf_matrix = self.vectorizer.fit_transform(corpus)

    def get_similar(self, movie_id, n=8):
        if movie_id not in self.id_to_idx:
            return self._fallback(n)

        idx = self.id_to_idx[movie_id]

        if ML_AVAILABLE and self.tfidf_matrix is not None:
            scores = cosine_similarity(self.tfidf_matrix[idx], self.tfidf_matrix).flatten()
            scores[idx] = 0
            top = scores.argsort()[-n:][::-1]
            return [self.movies[i] for i in top]

        return self._fallback(n, exclude=movie_id)

    def _fallback(self, n, exclude=None):
        result = [m for m in self.movies if m['movie_id'] != exclude]
        result.sort(key=lambda x: x.get('rating', 0), reverse=True)
        return result[:n]

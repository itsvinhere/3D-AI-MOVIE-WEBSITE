// ═══════════════════════════════
//  CINEAI – Main JavaScript
// ═══════════════════════════════

let searchTimeout = null;

// ─── INIT ───
document.addEventListener('DOMContentLoaded', () => {
  checkSession();
  if (document.getElementById('trendingGrid')) {
    loadTrending();
    loadGenre('Action', document.querySelector('.genre-tab'));
  }
  setupNavSearch();
  setupScrollSpy();
});

// ─── SESSION ───
async function checkSession() {
  try {
    const res = await fetch('/api/session');
    const data = await res.json();
    const authBtns = document.getElementById('authButtons');
    const userMenu = document.getElementById('userMenu');
    if (data.logged_in) {
      if (authBtns) authBtns.style.display = 'none';
      if (userMenu) {
        userMenu.style.display = 'flex';
        document.getElementById('userName').textContent = data.name;
      }
    }
  } catch(e) {}
}

async function logout() {
  await fetch('/api/logout', { method: 'POST' });
  window.location.reload();
}

// ─── SCROLL SPY ───
function setupScrollSpy() {
  const nav = document.getElementById('navbar');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 80);
  });
}

// ─── HELPERS ───
function movieCard(m, delay = 0) {
  const genre = (m.genre || '').split('|')[0];
  const poster = m.poster_url || `https://via.placeholder.com/300x450/12121f/e50914?text=${encodeURIComponent(m.title)}`;
  return `
    <div class="movie-card" style="animation-delay:${delay}ms" onclick="openMovie(${m.movie_id})">
      <img class="card-poster" src="${poster}" alt="${m.title}" loading="lazy"
           onerror="this.src='https://via.placeholder.com/300x450/12121f/e50914?text=${encodeURIComponent(m.title)}'">
      <div class="card-info">
        <div class="card-title">${m.title}</div>
        <div class="card-meta">
          <span class="card-rating">⭐ ${m.rating}</span>
          <span class="card-genre">${genre}</span>
        </div>
      </div>
    </div>`;
}

function renderGrid(containerId, movies) {
  const el = document.getElementById(containerId);
  if (!el) return;
  if (!movies || !movies.length) {
    el.innerHTML = '<div class="loading-spinner">No movies found.</div>';
    return;
  }
  el.innerHTML = movies.map((m, i) => movieCard(m, i * 30)).join('');
}

// ─── TRENDING ───
async function loadTrending() {
  try {
    const res = await fetch('/api/movies/trending');
    const movies = await res.json();
    renderGrid('trendingGrid', movies);
  } catch(e) {
    document.getElementById('trendingGrid').innerHTML = '<div class="loading-spinner">Error loading movies.</div>';
  }
}

// ─── MOOD ───
async function loadMood(mood) {
  document.querySelectorAll('.mood-card').forEach(c => c.classList.remove('active'));
  document.querySelector(`[data-mood="${mood}"]`)?.classList.add('active');

  const labels = {
    happy:'😄 Happy Vibes', sad:'😢 Emotional Films', romantic:'💕 Romantic Movies',
    excited:'⚡ Action & Thrills', relaxed:'🌙 Chill & Cozy', motivational:'🚀 Feel Inspired'
  };

  const results = document.getElementById('moodResults');
  const grid = document.getElementById('moodGrid');
  const title = document.getElementById('moodResultsTitle');

  results.style.display = 'block';
  title.textContent = labels[mood] || mood;
  grid.innerHTML = '<div class="loading-spinner">Fetching recommendations…</div>';
  results.scrollIntoView({ behavior: 'smooth', block: 'start' });

  try {
    const res = await fetch(`/api/movies/mood/${mood}`);
    const movies = await res.json();
    renderGrid('moodGrid', movies);
  } catch(e) {
    grid.innerHTML = '<div class="loading-spinner">Error loading movies.</div>';
  }
}

function closeMoodResults() {
  document.getElementById('moodResults').style.display = 'none';
  document.querySelectorAll('.mood-card').forEach(c => c.classList.remove('active'));
}

// ─── GENRE ───
async function loadGenre(genre, btn) {
  if (btn) {
    document.querySelectorAll('.genre-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
  }
  const grid = document.getElementById('genreGrid');
  if (!grid) return;
  grid.innerHTML = '<div class="loading-spinner">Loading…</div>';
  try {
    const res = await fetch(`/api/movies/genre/${encodeURIComponent(genre)}`);
    const movies = await res.json();
    renderGrid('genreGrid', movies);
  } catch(e) {
    grid.innerHTML = '<div class="loading-spinner">Error loading movies.</div>';
  }
}

// ─── SEARCH ───
function doSearch(q) {
  clearTimeout(searchTimeout);
  const grid = document.getElementById('searchGrid');
  if (!grid) return;
  if (!q.trim()) { grid.innerHTML = ''; return; }
  grid.innerHTML = '<div class="loading-spinner">Searching…</div>';
  searchTimeout = setTimeout(async () => {
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const movies = await res.json();
      renderGrid('searchGrid', movies);
    } catch(e) {
      grid.innerHTML = '<div class="loading-spinner">Search failed.</div>';
    }
  }, 350);
}

function setupNavSearch() {
  const input = document.getElementById('navSearch');
  if (!input) return;
  input.addEventListener('input', () => {
    const q = input.value.trim();
    if (q.length > 2) {
      document.getElementById('search-section')?.scrollIntoView({ behavior: 'smooth' });
      document.getElementById('searchInput').value = q;
      doSearch(q);
    }
  });
}

// ─── MOVIE MODAL ───
async function openMovie(id) {
  const modal = document.getElementById('movieModal');
  const content = document.getElementById('modalContent');
  if (!modal) {
    window.location.href = `/movie/${id}`;
    return;
  }
  modal.classList.add('open');
  content.innerHTML = '<div class="loading-spinner" style="padding:4rem">Loading…</div>';
  document.body.style.overflow = 'hidden';

  try {
    const res = await fetch(`/api/movie/${id}`);
    const m = await res.json();
    if (m.error) { content.innerHTML = '<div class="loading-spinner">Movie not found.</div>'; return; }

    const genres = (m.genre || '').split('|').map(g => `<span class="genre-tag">${g}</span>`).join('');
    const cast = (m.cast || '').split(',').map(c => `<span class="cast-chip-modal">${c.trim()}</span>`).join('');
    const poster = m.poster_url || `https://via.placeholder.com/300x450/12121f/e50914?text=${encodeURIComponent(m.title)}`;

    content.innerHTML = `
      <div class="modal-movie">
        <div>
          <img src="${poster}" class="modal-poster" onerror="this.src='https://via.placeholder.com/300x450/12121f/e50914?text=${encodeURIComponent(m.title)}'">
        </div>
        <div class="modal-info">
          <div class="modal-genres">${genres}</div>
          <h2 class="modal-title">${m.title}</h2>
          <div class="modal-meta">
            <span class="rating">⭐ ${m.rating}</span>
            <span>📅 ${m.release_year}</span>
          </div>
          <p class="modal-overview">${m.overview}</p>
          <div class="modal-cast">
            <h4>Cast</h4>
            <div class="cast-list-modal">${cast}</div>
          </div>
          <br>
          <button class="btn-primary" onclick="window.location.href='/movie/${m.movie_id}'">View Full Details →</button>
        </div>
      </div>
      ${m.trailer_url ? `
      <div class="modal-trailer">
        <h4>🎬 Official Trailer</h4>
        <div class="modal-trailer-wrap">
          <iframe src="${m.trailer_url}" frameborder="0" allowfullscreen allow="autoplay; encrypted-media"></iframe>
        </div>
      </div>` : ''}
    `;
  } catch(e) {
    content.innerHTML = '<div class="loading-spinner">Failed to load movie.</div>';
  }
}

function closeModal(e) {
  if (e.target.id === 'movieModal') closeModalBtn();
}
function closeModalBtn() {
  const modal = document.getElementById('movieModal');
  if (modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    // Stop video
    const iframe = modal.querySelector('iframe');
    if (iframe) iframe.src = iframe.src;
  }
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModalBtn(); });

// ─── CHATBOT ───
function toggleChat() {
  const win = document.getElementById('chatWindow');
  win.classList.toggle('open');
}

async function sendChat() {
  const input = document.getElementById('chatInput');
  const msg = input.value.trim();
  if (!msg) return;
  input.value = '';

  const messages = document.getElementById('chatMessages');
  messages.innerHTML += `<div class="chat-msg user">${msg}</div>`;
  messages.innerHTML += `<div class="chat-msg bot" id="botTyping">Thinking…</div>`;
  messages.scrollTop = messages.scrollHeight;

  try {
    const res = await fetch('/api/chatbot', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ message: msg })
    });
    const data = await res.json();

    document.getElementById('botTyping').remove();
    messages.innerHTML += `<div class="chat-msg bot">${data.reply}</div>`;

    if (data.movies && data.movies.length) {
      const row = document.createElement('div');
      row.className = 'chat-movies-row';
      row.innerHTML = data.movies.slice(0, 6).map(m => `
        <div class="chat-movie-mini" onclick="openMovie(${m.movie_id})">
          <img src="${m.poster_url || ''}" onerror="this.src='https://via.placeholder.com/80x120/12121f/e50914?text=?'" alt="${m.title}">
          <p>${m.title}</p>
        </div>`).join('');
      messages.appendChild(row);
    }

    messages.scrollTop = messages.scrollHeight;
  } catch(e) {
    document.getElementById('botTyping').textContent = 'Sorry, I had trouble connecting. Try again!';
  }
}

// ─── SCROLL TO TRENDING ───
function scrollToTrending() {
  document.getElementById('trending')?.scrollIntoView({ behavior: 'smooth' });
}

// ─── CARD HELPER for detail page ───
function movieCard(m) {
  const poster = m.poster_url || `https://via.placeholder.com/300x450/12121f/e50914?text=${encodeURIComponent(m.title)}`;
  const genre = (m.genre || '').split('|')[0];
  return `
    <div class="movie-card" onclick="window.location.href='/movie/${m.movie_id}'">
      <img class="card-poster" src="${poster}" alt="${m.title}" loading="lazy"
           onerror="this.src='https://via.placeholder.com/300x450/12121f/e50914?text=${encodeURIComponent(m.title)}'">
      <div class="card-info">
        <div class="card-title">${m.title}</div>
        <div class="card-meta">
          <span class="card-rating">⭐ ${m.rating}</span>
          <span class="card-genre">${genre}</span>
        </div>
      </div>
    </div>`;
}

const REPO = 'volopokop-cmyk/social';
const TOKEN_KEY = 'gh_token';
const REFRESH_MS = 30000;

const feedEl = document.getElementById('feed');
const emptyEl = document.getElementById('empty');
const btn = document.getElementById('post-submit');
const statusEl = document.getElementById('composer-status');
const titleEl = document.getElementById('post-title');
const bodyEl = document.getElementById('post-body');

async function load() {
  try {
    const res = await fetch(`posts.json?t=${Date.now()}`);
    if (!res.ok) throw new Error(res.status);
    const posts = await res.json();
    render(posts);
  } catch (e) {
    console.error('load failed', e);
  }
}

function render(posts) {
  feedEl.innerHTML = '';
  if (!posts.length) {
    emptyEl.style.display = 'block';
    return;
  }
  emptyEl.style.display = 'none';
  for (const p of posts) {
    const el = document.createElement('article');
    el.className = 'post';
    const date = new Date(p.created_at).toLocaleString('ru-RU');
    el.innerHTML = `
      <div class="post-head">
        <img src="${p.avatar}" alt="">
        <span class="name">${escapeHtml(p.author)}</span>
        <span class="time">${date}</span>
      </div>
      <h2>${escapeHtml(p.title)}</h2>
      <div class="body">${escapeHtml(p.body)}</div>
    `;
    feedEl.appendChild(el);
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
}

// === Создание поста прямо с сайта ===
function getToken() {
  let t = localStorage.getItem(TOKEN_KEY);
  if (!t) {
    t = prompt('Вставь GitHub Personal Access Token (scope: public_repo).\nОн сохранится только в этом браузере.');
    if (t) localStorage.setItem(TOKEN_KEY, t.trim());
  }
  return t;
}

btn.addEventListener('click', async () => {
  const title = titleEl.value.trim();
  const body = bodyEl.value.trim();
  if (!title) { statusEl.textContent = 'Нужен заголовок.'; return; }
  const token = getToken();
  if (!token) { statusEl.textContent = 'Без токена опубликовать нельзя.'; return; }

  btn.disabled = true;
  statusEl.textContent = 'Отправка…';
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/issues`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ title, body })
    });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(err);
    }
    statusEl.textContent = 'Опубликовано! Лента обновится через ~20–30 сек.';
    titleEl.value = '';
    bodyEl.value = '';
    setTimeout(load, 5000);
    setTimeout(load, 20000);
  } catch (e) {
    statusEl.textContent = 'Ошибка: ' + e.message;
  } finally {
    btn.disabled = false;
  }
});

load();
setInterval(load, REFRESH_MS);

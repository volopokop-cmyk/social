(function () {
  'use strict';

  const app = document.getElementById('app');

  // Репозиторий определяется из URL Pages: https://<owner>.github.io/<repo>/
  const hostParts = location.hostname.split('.');
  const owner = hostParts[0];
  const repo = location.pathname.split('/').filter(Boolean)[0];
  const REPO = repo ? owner + '/' + repo : null;

  const newPostBtn = document.getElementById('new-post-btn');
  if (REPO) {
    newPostBtn.href = 'https://github.com/' + REPO + '/issues/new';
  } else {
    newPostBtn.style.display = 'none';
  }

  let posts = [];

  function timeAgo(iso) {
    const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) return 'только что';
    const m = Math.floor(s / 60);
    if (m < 60) return m + ' мин назад';
    const h = Math.floor(m / 60);
    if (h < 24) return h + ' ч назад';
    const d = Math.floor(h / 24);
    if (d < 30) return d + ' дн назад';
    return new Date(iso).toLocaleDateString('ru-RU');
  }

  async function load() {
    try {
      const res = await fetch('posts.json?ts=' + Date.now());
      if (!res.ok) throw new Error('posts.json не найден — проверь, что Actions отработал');
      const data = await res.json();
      posts = data.posts || [];
    } catch (e) {
      app.innerHTML = '<div class="card error">⚠️ Не удалось загрузить ленту: ' + e.message + '</div>';
      return;
    }
    route();
  }

  window.addEventListener('hashchange', route);

  function route() {
    const m = (location.hash || '').match(/^#\/post\/(\d+)/);
    if (m) renderPost(+m[1]);
    else renderFeed();
    window.scrollTo(0, 0);
  }

  function postCard(p, full) {
    const title = full
      ? '<h1 class="post-title">' + p.title + '</h1>'
      : '<h2 class="post-title"><a href="#/post/' + p.number + '">' + p.title + '</a></h2>';
    const comments = full ? '' : '<a href="#/post/' + p.number + '">💬 ' + p.comments.length + '</a>';
    return '' +
      '<div class="post-head">' +
        '<img class="avatar" src="' + p.avatar + '" alt="">' +
        '<div><div class="author">' + p.author + '</div>' +
        '<div class="date">' + timeAgo(p.created_at) + '</div></div>' +
      '</div>' +
      title +
      '<div class="post-body">' + p.body_html + '</div>' +
      '<div class="post-foot">' + comments +
        '<a href="' + p.url + '" target="_blank" rel="noopener">открыть на GitHub ↗</a>' +
      '</div>';
  }

  function renderFeed() {
    document.title = 'Моя соцсеть';
    if (!posts.length) {
      app.innerHTML = '<div class="card empty">Пока нет постов. Нажми «+ Новый пост», чтобы создать первый!</div>';
      return;
    }
    app.innerHTML = posts.map(function (p) {
      return '<article class="card post">' + postCard(p, false) + '</article>';
    }).join('');
  }

  function renderPost(number) {
    const p = posts.find(function (x) { return x.number === number; });
    if (!p) { location.hash = '#/'; return; }
    document.title = p.title + ' — Моя соцсеть';
    const commentsHtml = p.comments.length
      ? p.comments.map(function (c) {
          return '<div class="comment">' +
            '<img class="avatar small" src="' + c.avatar + '" alt="">' +
            '<div><div><b>' + c.author + '</b> <span class="date">' + timeAgo(c.created_at) + '</span></div>' +
            '<div class="post-body">' + c.body_html + '</div></div>' +
          '</div>';
        }).join('')
      : '<div class="empty">Комментариев пока нет</div>';
    app.innerHTML =
      '<a class="back" href="#/">← Назад к ленте</a>' +
      '<article class="card post">' + postCard(p, true) + '</article>' +
      '<section class="card">' +
        '<h3>Комментарии (' + p.comments.length + ')</h3>' +
        commentsHtml +
        '<p><a class="btn" href="' + p.url + '" target="_blank" rel="noopener">Написать комментарий на GitHub</a></p>' +
      '</section>';
  }

  load();
})();

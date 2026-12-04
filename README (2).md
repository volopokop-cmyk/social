# Моя соцсеть (GitHub Pages + Actions)

Мини-соцсеть без бэкенда и базы данных:

- **GitHub Issues** = посты (комментарии к Issue = комментарии к посту)
- **GitHub Actions** = бэкенд: при каждом новом Issue/комментарии собирает `posts.json`
- **GitHub Pages** = фронтенд: статический сайт

## Запуск (5 минут)

1. Создай на GitHub **публичный** репозиторий, например `social`.
2. Загрузи в него файлы из этого архива (через «upload files» или git push).
3. **Settings → Pages → Source** выбери **GitHub Actions**.
4. **Settings → Actions → General → Workflow permissions** → поставь **Read and write**.
5. Сделай любой коммит (или нажми Actions → Собрать и опубликовать → Run workflow) —
   сайт соберётся и появится по адресу `https://<твой-логин>.github.io/social/`.

## Как постить

- **Новый пост:** кнопка «+ Новый пост» на сайте (откроется создание Issue) или вкладка Issues → New issue.
  Поддерживается Markdown: картинки, код, списки.
- **Комментарий:** комментарий к Issue на GitHub.
- **Удалить пост из ленты:** закрыть Issue.
- Постить могут все, у кого есть доступ к Issues репозитория (для личного блога
  ограничь права в Settings → Collaborators, либо сделай репозиторий private
  и настрой доступ через GitHub Teams).

## Как это работает

```
Ты создаёшь Issue ──► Actions запускается ──► build.py читает Issues
──► пишет posts.json ──► сайт публикуется на Pages
```

Лента на сайте просто читает `posts.json`.

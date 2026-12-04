#!/usr/bin/env python3
"""Собирает posts.json из открытых Issues репозитория.

Пост = Issue, комментарий = комментарий к Issue.
Закрытые Issues исчезают из ленты.
"""
import json
import os
from datetime import datetime, timezone

import markdown
import requests

TOKEN = os.environ["GITHUB_TOKEN"]
REPO = os.environ["REPO"]
API = f"https://api.github.com/repos/{REPO}"
HEADERS = {
    "Authorization": f"Bearer {TOKEN}",
    "Accept": "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
}

md = markdown.Markdown(extensions=["fenced_code", "tables", "nl2br"])


def render(text: str) -> str:
    md.reset()
    return md.convert(text or "")


def get_all(url: str) -> list:
    items, page = [], 1
    while True:
        r = requests.get(url, headers=HEADERS, params={"per_page": 100, "page": page})
        r.raise_for_status()
        batch = r.json()
        if not batch:
            break
        items.extend(batch)
        page += 1
    return items


def main():
    posts = []
    for issue in get_all(f"{API}/issues"):
        if "pull_request" in issue:
            continue  # это PR, а не пост
        posts.append({
            "number": issue["number"],
            "title": issue["title"],
            "author": issue["user"]["login"],
            "avatar": issue["user"]["avatar_url"],
            "url": issue["html_url"],
            "created_at": issue["created_at"],
            "labels": [l["name"] for l in issue["labels"]],
            "body_html": render(issue["body"]),
            "comments": [
                {
                    "author": c["user"]["login"],
                    "avatar": c["user"]["avatar_url"],
                    "created_at": c["created_at"],
                    "body_html": render(c["body"]),
                }
                for c in get_all(issue["comments_url"])
            ],
        })

    posts.sort(key=lambda p: p["created_at"], reverse=True)
    data = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "posts": posts,
    }
    with open("posts.json", "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"posts.json собран: {len(posts)} постов")


if __name__ == "__main__":
    main()

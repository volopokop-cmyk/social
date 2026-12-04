#!/usr/bin/env python3
"""Собирает posts.json из открытых Issues репозитория.

Пост = Issue, комментарий = комментарий к Issue.
Закрытые Issues исчезают из ленты.
"""
import json, os, urllib.request

REPO = "volopokop-cmyk/social"
TOKEN = os.environ.get("GITHUB_TOKEN", "")

def fetch_issues():
    issues = []
    page = 1
    while True:
        url = f"https://api.github.com/repos/{REPO}/issues?state=open&per_page=100&page={page}"
        req = urllib.request.Request(url)
        req.add_header("Accept", "application/vnd.github+json")
        if TOKEN:
            req.add_header("Authorization", f"Bearer {TOKEN}")
        with urllib.request.urlopen(req) as r:
            data = json.load(r)
        if not data:
            break
        for it in data:
            if "pull_request" in it:
                continue
            issues.append({
                "id": it["number"],
                "title": it["title"],
                "body": it.get("body") or "",
                "author": it["user"]["login"],
                "avatar": it["user"]["avatar_url"],
                "created_at": it["created_at"],
                "url": it["html_url"],
            })
        if len(data) < 100:
            break
        page += 1
    return issues

def main():
    issues = fetch_issues()
    with open("posts.json", "w", encoding="utf-8") as f:
        json.dump(issues, f, ensure_ascii=False, indent=2)
    print(f"Wrote {len(issues)} posts")

if __name__ == "__main__":
    main()

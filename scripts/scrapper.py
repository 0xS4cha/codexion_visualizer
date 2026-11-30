#!/usr/bin/env python3

import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

API = "https://api.github.com"
OUTPUT = os.environ.get("USERS_OUTPUT", "../src/assets/users.json")
MIN_INTERVAL = {"repositories": 2.5, "code": 7.0}
MAX_ATTEMPTS = 4
MAX_WAIT = 90

QUERIES = [
    ('"codexion-visualizer.sacha-dev.me" in:readme', "repositories"),
    ("codexion-visualizer sacha-dev in:readme", "repositories"),
    ('"codexion-visualizer.sacha-dev.me" filename:README', "code"),
]

_last_call: dict[str, float] = {}


class GitHubError(RuntimeError):
    pass


def _throttle(endpoint: str) -> None:
    wait = _last_call.get(endpoint, 0) + MIN_INTERVAL[endpoint] - time.monotonic()
    if wait > 0:
        time.sleep(wait)
    _last_call[endpoint] = time.monotonic()


def _retry_delay(err: urllib.error.HTTPError, attempt: int) -> float | None:
    if err.code not in (403, 429):
        return None
    headers = err.headers
    retry_after = headers.get("Retry-After")
    if retry_after and retry_after.isdigit():
        return float(retry_after) + 1
    if headers.get("X-RateLimit-Remaining") == "0" and headers.get("X-RateLimit-Reset"):
        return max(1.0, float(headers["X-RateLimit-Reset"]) - time.time() + 1)
    body = getattr(err, "body", "")
    if "rate limit" in body.lower():
        return 60.0 * attempt
    return None


def github_get(endpoint: str, params: dict, token: str) -> dict:
    url = f"{API}/search/{endpoint}?{urllib.parse.urlencode(params)}"
    req = urllib.request.Request(
        url,
        headers={
            "Accept": "application/vnd.github+json",
            "Authorization": f"Bearer {token}",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "codexion-visualizer-users-refresh",
        },
    )

    for attempt in range(1, MAX_ATTEMPTS + 1):
        _throttle(endpoint)
        try:
            with urllib.request.urlopen(req, timeout=30) as response:
                return json.loads(response.read())
        except urllib.error.HTTPError as err:
            err.body = err.read().decode("utf-8", "replace")[:500]
            delay = _retry_delay(err, attempt)
            limit_info = (
                f"remaining={err.headers.get('X-RateLimit-Remaining')} "
                f"reset={err.headers.get('X-RateLimit-Reset')} "
                f"resource={err.headers.get('X-RateLimit-Resource')}"
            )
            if delay is None or attempt == MAX_ATTEMPTS:
                raise GitHubError(f"HTTP {err.code} on {url} ({limit_info}): {err.body}") from err
            delay = min(delay, MAX_WAIT)
            print(f"  rate limited (HTTP {err.code}, {limit_info}), retrying in {delay:.0f}s "
                  f"[{attempt}/{MAX_ATTEMPTS - 1}]")
            time.sleep(delay)
        except urllib.error.URLError as err:
            if attempt == MAX_ATTEMPTS:
                raise GitHubError(f"Network error on {url}: {err.reason}") from err
            time.sleep(5 * attempt)

    raise GitHubError(f"Gave up on {url}")


def run_query(query: str, endpoint: str, token: str) -> list[dict]:
    repos = []
    page = 1
    while True:
        response = github_get(endpoint, {"q": query, "per_page": 100, "page": page}, token)
        items = response.get("items", [])
        print(f"Query [{query}] ({endpoint}): page={page}, "
              f"total_count={response.get('total_count')}, items={len(items)}")
        repos.extend(item["repository"] if endpoint == "code" else item for item in items)
        if len(items) < 100 or page * 100 >= 1000:
            return repos
        page += 1


def load_previous(path: str) -> list[dict]:
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        return data if isinstance(data, list) else []
    except (OSError, json.JSONDecodeError):
        return []


def main() -> int:
    actions_token = os.environ.get("GITHUB_TOKEN")
    search_token = os.environ.get("USERS_SEARCH_TOKEN") or actions_token
    if not search_token:
        print("GITHUB_TOKEN is not set", file=sys.stderr)
        return 1

    users: dict[str, dict] = {}
    failures: list[str] = []

    for query, endpoint in QUERIES:
        try:
            repos = run_query(query, endpoint, search_token)
        except GitHubError as err:
            print(f"::warning::Query [{query}] failed: {err}")
            failures.append(query)
            continue
        for repo in repos:
            url = repo["html_url"]
            if url not in users:
                users[url] = {
                    "username": repo["owner"]["login"],
                    "avatar_url": repo["owner"]["avatar_url"],
                    "url": url,
                }
                print(f"  + {url}")

    if len(failures) == len(QUERIES):
        print("::error::Every search query failed, users.json left untouched.")
        return 1

    previous = load_previous(OUTPUT)

    if failures:
        kept = 0
        for user in previous:
            if user.get("url") and user["url"] not in users:
                users[user["url"]] = user
                kept += 1
        print(f"::warning::{len(failures)} query(ies) failed, kept {kept} previously known users.")

    result = sorted(users.values(), key=lambda u: u["username"].lower())
    print(f"Found {len(result)} users (previously {len(previous)})")

    if previous and len(result) < len(previous) * 0.8:
        print(f"::error::User count dropped from {len(previous)} to {len(result)} (>20%). "
              "Refusing to overwrite users.json.")
        return 1

    with open(OUTPUT, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(f"Wrote {OUTPUT}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

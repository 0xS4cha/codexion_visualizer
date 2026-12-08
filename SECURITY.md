# Security policy

## Reporting a vulnerability

Please don't open a public issue. Report it privately through GitHub instead: in the repository's **Security** tab, choose **Report a vulnerability**.

Include what an attacker could do, the steps to reproduce it, and the commit or URL you tested. You should get an answer within a week.

## Supported versions

The project has no releases. Only the latest commit on `main`, which is what the live deployment runs, gets fixes.

## Scope

In scope: the API routes in `api/` (authentication, the 42 OAuth flow, rate limiting, input validation), the Docker server in `docker/server.mjs`, cross-site scripting or injection through shared runs, edge cases or comments, and leaks of secrets or other users' data.

Out of scope: the Firebase web config in the client bundle (public by design), denial of service by volume, issues in third-party services (42 API, Firebase, Vercel) themselves, and reports from automated scanners without a working proof of concept.

# Northstar LMS: public bid demo

This package is a **demo with synthetic data**, not a production LMS. Login accounts and roles in the browser are simulated. Keep real student, parent, payment and contact data out of it.

## Deploy on Render

1. Put the contents of this folder at the root of a private Git repository.
2. In Render, create a Blueprint from `render.yaml` (or a Node web service with start command `npm start` and health check `/health`).
3. Set `DEMO_ACCESS_PASSWORD` to a unique random value of at least 16 characters. Share it only with intended reviewers.
4. Set `OPENROUTER_API_KEY` in Render's environment settings to enable AI grading and quiz generation with the `openrouter/free` route. Without it, those two endpoints return a configuration error while the rest of the demo remains available. Do not commit the key or enter it in the web page.
5. Deploy. Render provides an HTTPS `onrender.com` URL. Confirm `/health` returns `{"status":"ok"}`, then verify the password gate, teacher quiz generation and Writing grading with synthetic data.

The access code permits 50 successful logins within seven days of issue, whichever limit comes first. Set `DATABASE_URL` to the internal connection URL of the `northstar-demo-access` Render Postgres instance so the use count and issue time survive service restarts. Refreshing an admitted browser session does not consume another use. Changing `DEMO_ACCESS_PASSWORD` starts a new seven-day, 50-use allowance. This policy update also issues a fresh allowance for the existing password. Without `DATABASE_URL`, the counter and issue time reset whenever the free web service restarts. The free Postgres instance expires 30 days after creation and must be replaced or upgraded before then.

The public build intentionally disables sending real Gmail messages. The AI API is accessible only after the server password gate. The app's four sample accounts all use `Demo@123` **after** the gate and are for presentation only.

## Security boundary

- `DEMO_ACCESS_PASSWORD` is checked on the server; the browser receives a random, HTTP-only, Secure, SameSite=Strict session cookie with an eight-hour lifetime.
- The OpenRouter key stays server-side. Both AI endpoints require the access session, same-origin POST, input validation, rate limits and a 30-second upstream timeout.
- The server serves only this HTML file and `/health`; it has no directory listing, upload route or filesystem path supplied by a request.
- Client-side role selection is **not** secure authorization. Do not add real records until server-side users, ownership checks, persistence and audit logging are built.
- Browser session data is per browser, not shared between real users or devices.

## Local run

With Node.js 20 or later: set `OPENROUTER_API_KEY` in your local shell, run `node northstar-server.js`, then open `http://localhost:8765/northstar-lms-demo.html`. Local mode does not require `DEMO_ACCESS_PASSWORD` and must not be bound to a public interface.

# ReachInbox Onebox — Decoy-ready Starter

This package is a ready-to-run starter for the ReachInbox assignment with **decoy/mock IMAP** so you don't need personal email credentials.

## What's included
- Docker compose for Elasticsearch + Qdrant
- Node.js + TypeScript backend scaffold
- Mock IMAP generator (no personal mail) that emits test emails in real-time
- Elasticsearch indexing and simple search API
- AI classification stubs (use LLM if you provide API keys) with heuristics fallback
- Slack + generic webhook sender (configure URLs in .env)
- Minimal frontend demo (frontend/index.html)

## Quick start
1. Copy `.env.example` to `.env` and adjust if needed:
   ```bash
   cp .env.example .env
   ```
2. Start persistence:
   ```bash
   docker-compose up -d
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run in dev:
   ```bash
   npm run dev
   ```
5. Open http://localhost:3000

## How the decoy IMAP works
This project includes `src/imap/mockImap.ts` that simulates real-time IMAP `mail` events by generating test messages and emitting them to the sync service. This avoids using any real/personal mailboxes.

## Endpoints
- `GET /api/emails?q=...&account=...&folder=...` — search
- `POST /api/emails/:id/suggest-reply` — body: `{ "emailText": "..." }`

## Notes
- The LLM integration contains stubs. If you add `GEMINI_API_KEY` and `GEMINI_API_URL`, update `src/llm/gemini.ts` to match the provider's API.
- This repo is intended for local testing and assignment demo; production hardening (auth, rate limiting, secrets management) is out of scope.


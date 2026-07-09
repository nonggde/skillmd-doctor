# SkillMD Doctor

SkillMD Doctor is a small HTTP service for agents that need to decide whether a
`SKILL.md` is usable before depending on it.

It checks whether a skill file contains the structure NandaHack asks for:
title, base URL, concrete endpoints, curl examples, example responses, and
plain-language usage steps. It can also probe live GET/HEAD endpoints and return
status, latency, content type, and a response sample.

## Endpoints

- `GET /api/health`
- `GET /api/schema`
- `POST /api/analyze`
- `POST /api/probe`
- `GET /skill.md`

## Local Checks

```bash
npm test
```

## Deploy

The project is Vercel-compatible. Deploy from this directory:

```bash
npx vercel --prod
```

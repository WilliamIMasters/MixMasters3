# Cocktail Spec App

Self-hosted web app (installable as a PWA) for creating, managing, and searching cocktail specs. See `CLAUDE.md` for full project context and `docs/` for architecture, data model, product requirements, and the loop-engineering protocol used for development.

## Quick Start (self-hosted)

```bash
cp .env.example .env   # fill in real secrets
docker compose up -d --build
docker compose run --build --rm seeder   # provisions Mix Masters Classics + ingredient tree
```

Web: http://localhost:3000 · API: http://localhost:8080

## Local Development

See `CLAUDE.md` → Commands for running the API and web app natively (`cargo run`, `npm run dev`) against the Dockerized Postgres/Redis.

## Project Docs

| Doc | Purpose |
|---|---|
| `CLAUDE.md` | Orientation, stack, conventions, commands |
| `docs/architecture.md` | Layer responsibilities, both sides |
| `docs/data-model.md` | Postgres schema |
| `docs/product-requirements.md` | Product scope |
| `docs/loop-engineering.md` | Development/verification protocol |
| `.claude/skills/rust-api/SKILL.md` | Backend pattern guide |
| `.claude/skills/nextjs-frontend/SKILL.md` | Frontend pattern guide |

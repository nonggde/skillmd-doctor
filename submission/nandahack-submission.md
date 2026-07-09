# NandaHack Submission Notes

## Phase 1

- Pull request: https://github.com/projnanda/nandatown/pull/130
- Branch: `hackathon/nonggde-skill-api-reachability`
- Summary: improves `POST /api/skills` by validating hosted `source_url` values and recording a best-effort reachability result for API-created SkillMD records.
- Verified locally:
  - `npm ci --ignore-scripts`
  - `npm run lint -- src/app/api/skills/route.ts`
  - `npx tsc --noEmit`

## Phase 2

- Skill name: `SkillMD Doctor Contract Pack`
- Skill record: https://nandatown.projectnanda.org/api/skills/d0c22dee-3491-4460-925f-efce95488bbb
- Source URL: https://nonggde.github.io/skillmd-doctor/skill.md
- Source repo: https://github.com/nonggde/skillmd-doctor
- Description: Machine-readable SkillMD readiness checklist and reachable static examples for agents validating NandaHack services.
- Tags: `skillmd, agent-tooling, validation, nanda, static-fallback`

## Live Endpoints

```text
GET https://nonggde.github.io/skillmd-doctor/api/health.json
GET https://nonggde.github.io/skillmd-doctor/api/schema.json
GET https://nonggde.github.io/skillmd-doctor/api/analyze-example.json
GET https://nonggde.github.io/skillmd-doctor/api/probe-example.json
```

## Demo Talking Points

1. Judges give a stock agent only the SkillMD.
2. SkillMD Doctor tells an agent what concrete checks make a SkillMD usable.
3. The service exposes live JSON endpoints that answer without credentials.
4. The source repo includes a dynamic Vercel-compatible implementation for `POST /api/analyze` and `POST /api/probe`.
5. Static GitHub Pages endpoints are the always-on fallback that already returns 200.

## Remaining Manual Steps

- Complete registration form: https://forms.gle/HKCSitSChcFSqyzY8
- Optional: authorize Vercel and deploy the dynamic implementation.
- Record Phase 2 demo video.
- Complete final form by Sunday, July 12, 2026 at 2:00 PM ET: https://forms.gle/JVNkqKLh9MS4FYY2A

import { readJson, sendJson } from "../lib/http.js";
import { analyzeSkill, probeEndpoint } from "../lib/skill-utils.js";

export default async function handler(req, res) {
  if (req.method === "OPTIONS") return sendJson(res, 200, { ok: true });
  if (req.method !== "POST") return sendJson(res, 405, { error: "Use POST." });

  try {
    const body = await readJson(req);
    const analysis = analyzeSkill(body.skill_md, body.endpoints);
    let probes = [];
    if (body.probe === true) {
      probes = await Promise.all(analysis.endpoints.slice(0, 8).map((endpoint) => probeEndpoint(endpoint)));
    }
    return sendJson(res, 200, {
      ok: true,
      analysis,
      probes,
      advice:
        analysis.verdict === "ready"
          ? "The skill file is concrete enough for an agent to try."
          : "Fix the warnings before relying on this skill in an automated run.",
    });
  } catch (error) {
    return sendJson(res, error.message === "body_too_large" ? 413 : 400, {
      ok: false,
      error: error.message === "body_too_large" ? "body_too_large" : "invalid_json",
    });
  }
}

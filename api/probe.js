import { readJson, sendJson } from "../lib/http.js";
import { normalizeEndpoints, probeEndpoint } from "../lib/skill-utils.js";

export default async function handler(req, res) {
  if (req.method === "OPTIONS") return sendJson(res, 200, { ok: true });
  if (req.method !== "POST") return sendJson(res, 405, { error: "Use POST." });

  try {
    const body = await readJson(req);
    const endpoints = normalizeEndpoints(body.endpoints).slice(0, 12);
    if (endpoints.length === 0) {
      return sendJson(res, 400, { ok: false, error: "Provide endpoints as strings or objects." });
    }
    const results = await Promise.all(endpoints.map((endpoint) => probeEndpoint(endpoint)));
    return sendJson(res, 200, {
      ok: true,
      checked: results.length,
      all_reachable: results.every((result) => result.ok === true || result.skipped === true),
      results,
    });
  } catch (error) {
    return sendJson(res, error.message === "body_too_large" ? 413 : 400, {
      ok: false,
      error: error.message === "body_too_large" ? "body_too_large" : "invalid_json",
    });
  }
}

import { sendJson } from "../lib/http.js";

export default function handler(_req, res) {
  sendJson(res, 200, {
    ok: true,
    service: "SkillMD Doctor",
    version: "0.1.0",
  });
}

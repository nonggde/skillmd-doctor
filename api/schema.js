import { sendJson } from "../lib/http.js";

export default function handler(_req, res) {
  sendJson(res, 200, {
    service: "SkillMD Doctor",
    endpoints: [
      {
        method: "POST",
        path: "/api/analyze",
        body: {
          skill_md: "Markdown text to analyze",
          endpoints: ["GET https://example.com/api/health"],
          probe: false,
        },
      },
      {
        method: "POST",
        path: "/api/probe",
        body: {
          endpoints: ["GET https://example.com/api/health"],
        },
      },
      {
        method: "GET",
        path: "/api/health",
      },
    ],
  });
}

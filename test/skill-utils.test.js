import assert from "node:assert/strict";
import { test } from "node:test";

import { analyzeSkill, isBlockedTarget, parseEndpointLine } from "../lib/skill-utils.js";

test("parses endpoint lines", () => {
  assert.deepEqual(parseEndpointLine("GET https://example.com/api/health"), {
    method: "GET",
    url: "https://example.com/api/health",
  });
});

test("scores a concrete skill as ready", () => {
  const result = analyzeSkill(`# Demo

Base URL:
https://example.com

GET https://example.com/api/health

Example curl:

\`\`\`bash
curl -s https://example.com/api/health
\`\`\`

Example response:

\`\`\`json
{"ok": true}
\`\`\`

1. Call health.
`);
  assert.equal(result.verdict, "ready");
  assert.equal(result.warnings.length, 0);
});

test("blocks loopback and private targets", () => {
  assert.equal(isBlockedTarget("http://127.0.0.1:3000").blocked, true);
  assert.equal(isBlockedTarget("https://example.com").blocked, false);
});

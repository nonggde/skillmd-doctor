const BLOCKED_HOSTS = new Set(["localhost", "metadata.google.internal"]);

function stripTrailingPunctuation(value) {
  return value.replace(/[),.;]+$/g, "");
}

export function parseEndpointLine(line) {
  const match = line
    .trim()
    .match(/^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+(https?:\/\/\S+)/i);
  if (!match) return null;
  return {
    method: match[1].toUpperCase(),
    url: stripTrailingPunctuation(match[2]),
  };
}

export function extractEndpoints(text) {
  const endpoints = [];
  for (const line of text.split(/\r?\n/)) {
    const endpoint = parseEndpointLine(line.replace(/^[-*]\s+/, ""));
    if (endpoint) endpoints.push(endpoint);
  }
  return endpoints;
}

export function normalizeEndpoint(value) {
  if (typeof value === "string") {
    const parsed = parseEndpointLine(value);
    if (parsed) return parsed;
    if (/^https?:\/\//i.test(value.trim())) {
      return { method: "GET", url: stripTrailingPunctuation(value.trim()) };
    }
  }
  if (value && typeof value === "object") {
    const method = String(value.method || "GET").toUpperCase();
    const url = String(value.url || "").trim();
    if (/^https?:\/\//i.test(url)) return { method, url: stripTrailingPunctuation(url) };
  }
  return null;
}

export function normalizeEndpoints(values) {
  if (!Array.isArray(values)) return [];
  return values.map(normalizeEndpoint).filter(Boolean);
}

export function analyzeSkill(text, declaredEndpoints = []) {
  const content = String(text || "");
  const endpoints = [...extractEndpoints(content), ...normalizeEndpoints(declaredEndpoints)];
  const baseUrlMatch = content.match(/(?:base url|base_url)\s*:?\s*(https?:\/\/[^\s)]+)/i);
  const standaloneUrlMatch = content.match(/^\s*(https?:\/\/[^\s)]+)\s*$/m);
  const curlCount = (content.match(/\bcurl\b/gi) || []).length;
  const responseMarkers = (content.match(/example response|response:|```json/gi) || []).length;

  const checks = {
    has_title: /^#\s+\S+/m.test(content),
    has_base_url: Boolean(baseUrlMatch || standaloneUrlMatch),
    endpoint_count: endpoints.length,
    has_endpoint: endpoints.length > 0,
    curl_example_count: curlCount,
    has_curl_example: curlCount > 0,
    has_example_response: responseMarkers > 0,
    has_usage_steps: /^\s*\d+\.\s+\S+/m.test(content),
  };

  const weights = [
    [checks.has_title, 15],
    [checks.has_base_url, 15],
    [checks.has_endpoint, 20],
    [checks.has_curl_example, 20],
    [checks.has_example_response, 20],
    [checks.has_usage_steps, 10],
  ];
  const score = weights.reduce((total, [ok, points]) => total + (ok ? points : 0), 0);
  const warnings = [];
  if (!checks.has_title) warnings.push("Add a single top-level '# Service Name' title.");
  if (!checks.has_base_url) warnings.push("Put the base URL on its own line or label it 'Base URL'.");
  if (!checks.has_endpoint) warnings.push("List at least one endpoint as 'METHOD https://...'.");
  if (!checks.has_curl_example) warnings.push("Include a real curl command for each endpoint.");
  if (!checks.has_example_response) warnings.push("Include at least one concrete example response.");
  if (!checks.has_usage_steps) warnings.push("Add numbered steps telling an agent how to use the service.");

  return {
    score,
    checks,
    endpoints,
    warnings,
    verdict: score >= 85 ? "ready" : score >= 60 ? "needs-polish" : "not-ready",
  };
}

export function isBlockedTarget(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { blocked: true, reason: "invalid_url" };
  }
  if (!["http:", "https:"].includes(parsed.protocol)) {
    return { blocked: true, reason: "unsupported_protocol" };
  }
  const host = parsed.hostname.toLowerCase();
  if (BLOCKED_HOSTS.has(host) || host.endsWith(".local")) {
    return { blocked: true, reason: "blocked_hostname" };
  }
  if (
    /^127\./.test(host) ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^169\.254\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
    host === "0.0.0.0" ||
    host === "::1"
  ) {
    return { blocked: true, reason: "private_or_loopback_ip" };
  }
  return { blocked: false, reason: null };
}

export async function probeEndpoint(endpoint, timeoutMs = 6000) {
  const normalized = normalizeEndpoint(endpoint);
  if (!normalized) return { ok: false, error: "invalid_endpoint" };

  const blocked = isBlockedTarget(normalized.url);
  if (blocked.blocked) {
    return { ...normalized, ok: false, error: blocked.reason };
  }

  const probeMethod = normalized.method === "HEAD" ? "HEAD" : "GET";
  if (!["GET", "HEAD"].includes(normalized.method)) {
    return {
      ...normalized,
      ok: null,
      skipped: true,
      reason: "Only GET and HEAD are probed to avoid side effects.",
    };
  }

  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(normalized.url, {
      method: probeMethod,
      redirect: "follow",
      signal: controller.signal,
      headers: { "user-agent": "SkillMD-Doctor/0.1" },
    });
    const contentType = response.headers.get("content-type") || "";
    let sample = "";
    if (probeMethod === "GET") {
      sample = (await response.text()).slice(0, 500);
    }
    return {
      ...normalized,
      ok: response.ok,
      status: response.status,
      latency_ms: Date.now() - started,
      content_type: contentType,
      sample,
    };
  } catch (error) {
    return {
      ...normalized,
      ok: false,
      latency_ms: Date.now() - started,
      error: error.name === "AbortError" ? "timeout" : "fetch_failed",
    };
  } finally {
    clearTimeout(timer);
  }
}

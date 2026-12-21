// PostHog Logs for the Pages Functions: a tiny OTLP/HTTP (JSON) log exporter built on fetch, since
// the Workers runtime has no Node OpenTelemetry SDK. Only lines written through `opsLog` below are
// exported; the app's console.* output is untouched and is NOT sent to PostHog.
// Missing config = silent no-op in production, one warning elsewhere. Never throws, never blocks:
// delivery is handed to waitUntil, so the answer to the customer does not wait on PostHog.
// Never pass secrets, request bodies or customer data as attributes.

export interface PostHogLogsEnv {
  POSTHOG_PROJECT_TOKEN?: string; // public phc_ project token
  POSTHOG_HOST?: string; // ingestion host, e.g. https://us.i.posthog.com
  DEV_BYPASS?: string; // only ever set in .dev.vars; used here to tell dev from production
}

export type LogLevel = "INFO" | "WARN" | "ERROR";
export type LogAttrs = Record<string, string | number | boolean>;

const SEVERITY: Record<LogLevel, number> = { INFO: 9, WARN: 13, ERROR: 17 };
const TIMEOUT_MS = 3000;
const SERVICE = "lentespuravida-functions";
let warnedMissing = false;

function attrValue(v: string | number | boolean) {
  if (typeof v === "boolean") return { boolValue: v };
  if (typeof v === "number") return Number.isInteger(v) ? { intValue: String(v) } : { doubleValue: v };
  return { stringValue: v };
}

async function send(token: string, host: string, level: LogLevel, body: string, attrs: LogAttrs) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const payload = {
      resourceLogs: [
        {
          resource: { attributes: [{ key: "service.name", value: { stringValue: SERVICE } }] },
          scopeLogs: [
            {
              scope: { name: "order-api" },
              logRecords: [
                {
                  timeUnixNano: `${Date.now()}000000`,
                  severityNumber: SEVERITY[level],
                  severityText: level,
                  body: { stringValue: body },
                  attributes: Object.entries(attrs).map(([key, value]) => ({ key, value: attrValue(value) })),
                },
              ],
            },
          ],
        },
      ],
    };
    await fetch(`${host.replace(/\/+$/, "")}/i/v1/logs`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
      signal: ctl.signal,
    });
  } catch {
    // Log delivery must never affect the app.
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Emits one purpose-written log line to PostHog Logs and returns immediately. Delivery runs in the
 * background through `waitUntil` (the Pages Function context's), so nothing waits on PostHog.
 */
export function opsLog(
  env: PostHogLogsEnv,
  waitUntil: (p: Promise<unknown>) => void,
  level: LogLevel,
  body: string,
  attrs: LogAttrs = {},
): void {
  try {
    const token = env.POSTHOG_PROJECT_TOKEN;
    const host = env.POSTHOG_HOST;
    if (!token || !host) {
      if (env.DEV_BYPASS && !warnedMissing) {
        warnedMissing = true;
        const missing = !token ? "POSTHOG_PROJECT_TOKEN" : "POSTHOG_HOST";
        console.warn(
          `${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`,
        );
      }
      return;
    }
    waitUntil(send(token, host, level, body, attrs));
  } catch {
    // never throws
  }
}

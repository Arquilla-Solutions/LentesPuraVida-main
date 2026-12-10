// Worker bindings, read with `import { env } from "cloudflare:workers"` in server code only.
// Minimal D1 types (the full @cloudflare/workers-types clash with the DOM lib in this tsconfig).

  interface D1Result<T = Record<string, unknown>> { results: T[]; success: boolean; meta: Record<string, unknown> }
  interface D1PreparedStatement {
    bind(...values: unknown[]): D1PreparedStatement;
    first<T = Record<string, unknown>>(column?: string): Promise<T | null>;
    all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
    run(): Promise<D1Result>;
  }
  interface D1Database {
    prepare(query: string): D1PreparedStatement;
    batch(statements: D1PreparedStatement[]): Promise<D1Result[]>;
  }
  type AppEnv = import("./lib/server/access.ts").AccessEnv & {
    DB: D1Database;
    TURNSTILE_SECRET?: string;
    RATE_SALT?: string;
    RATE_LIMIT_ORDERS?: string;
    META_CAPI_TOKEN?: string;
    META_TEST_EVENT_CODE?: string;
    TURNSTILE_SITE_KEY?: string;
    RESEND_API_KEY?: string;
    ORDER_EMAIL_FROM?: string;
    ORDER_EMAIL_TO?: string;
  };

declare module "cloudflare:workers" {
  export const env: AppEnv;
}


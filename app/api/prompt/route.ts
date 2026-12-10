import { validateInput } from "@/lib/prompt";
import { configuration, produce, ProviderError } from "@/lib/server";
export const runtime = "nodejs";
export const maxDuration = 30;
const buckets = new Map<string, { count: number; until: number }>();

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  // Hosted live inference requires an operator token; a public demo remains free.
  if (
    (process.env.VERCEL || process.env.NODE_ENV === "production") &&
    configuration().source === "ai"
  ) {
    const token = process.env.AI_ACCESS_TOKEN;
    if (!token || request.headers.get("authorization") !== `Bearer ${token}`)
      return Response.json(
        {
          error:
            "Live inference is protected. Use the public demo or authorized access.",
        },
        { status: 403, headers },
      );
  }
  const origin = request.headers.get("origin");
  const expectedHost = request.headers.get("host") || new URL(request.url).host;
  let sameOrigin = !origin;
  try {
    if (origin) {
      const parsed = new URL(origin);
      sameOrigin =
        ["https:", "http:"].includes(parsed.protocol) &&
        parsed.host === expectedHost;
    }
  } catch {
    sameOrigin = false;
  }
  if (!sameOrigin)
    return Response.json(
      { error: "Cross-origin requests are not accepted." },
      { status: 403, headers },
    );
  if (!request.headers.get("content-type")?.includes("application/json"))
    return Response.json(
      { error: "Use JSON for prompt requests." },
      { status: 415, headers },
    );
  if (Number(request.headers.get("content-length") || 0) > 40000)
    return Response.json(
      { error: "Request is too large." },
      { status: 413, headers },
    );
  const now = Date.now();
  for (const [key, item] of buckets) if (item.until < now) buckets.delete(key);
  const key =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const bucket = buckets.get(key) || { count: 0, until: now + 60000 };
  if (bucket.count >= 10 || buckets.size >= 5000)
    return Response.json(
      { error: "Too many requests. Wait a minute and try again." },
      { status: 429, headers: { ...headers, "Retry-After": "60" } },
    );
  bucket.count++;
  buckets.set(key, bucket);
  let data;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 40000)
      return Response.json(
        { error: "Request is too large." },
        { status: 413, headers },
      );
    data = validateInput(JSON.parse(raw));
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof SyntaxError
            ? "Invalid JSON request."
            : error instanceof Error
              ? error.message
              : "Invalid request.",
      },
      { status: 400, headers },
    );
  }
  try {
    return Response.json(await produce(data, request.signal), { headers });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof ProviderError
            ? error.message
            : "The request could not be completed. Please retry.",
      },
      { status: error instanceof ProviderError ? error.status : 500, headers },
    );
  }
}

import test from "node:test";
import assert from "node:assert/strict";
import { POST } from "../app/api/prompt/route";
const data = {
  input: "Write a clear project plan and include verification.",
  operation: "generate",
  mode: "quick",
  target: "Generic chat",
  model: "demo",
};
function request(
  body: string,
  ip: string,
  headers: Record<string, string> = {},
) {
  return new Request("http://localhost/api/prompt", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": ip,
      ...headers,
    },
    body,
  });
}
test("API validates JSON, content type, origin, size and rate limits", async () => {
  assert.equal((await POST(request("{", "invalid"))).status, 400);
  assert.equal(
    (
      await POST(
        request("{", "proxy", {
          host: "127.0.0.1:3001",
          origin: "http://127.0.0.1:3001",
        }),
      )
    ).status,
    400,
  );
  assert.equal(
    (await POST(request(JSON.stringify({ ...data, input: "" }), "empty")))
      .status,
    400,
  );
  assert.equal(
    (await POST(request("{}", "type", { "Content-Type": "text/plain" })))
      .status,
    415,
  );
  assert.equal(
    (
      await POST(
        request("{}", "origin", { origin: "https://attacker.invalid" }),
      )
    ).status,
    403,
  );
  assert.equal((await POST(request("x".repeat(40001), "large"))).status, 413);
  for (let i = 0; i < 10; i++) await POST(request("{", "limit"));
  const limited = await POST(request("{", "limit"));
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get("Retry-After"), "60");
});

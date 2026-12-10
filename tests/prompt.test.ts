import test from "node:test";
import assert from "node:assert/strict";
import {
  auditPrompt,
  demoResult,
  parseHistory,
  validateInput,
  type PromptInput,
} from "../lib/prompt";
import { assemble, configuration, produce, ProviderError } from "../lib/server";
const input: PromptInput = {
  input:
    "Write a project plan for a CSV export. Preserve the API. Verify with npm test.",
  operation: "generate",
  mode: "pro",
  target: "Codex",
  model: "demo",
};
const live = {
  AI_MODE: "live",
  AI_API_KEY: "test-secret-not-real",
  AI_MODEL: "test-model",
};

test("validation rejects missing, oversized and unsupported selections", () => {
  for (const bad of [
    null,
    {},
    { ...input, input: "short" },
    { ...input, input: "a".repeat(8001) },
    { ...input, operation: "execute" },
    { ...input, mode: "paid" },
    { ...input, target: "unknown" },
  ])
    assert.throws(() => validateInput(bad));
  assert.deepEqual(validateInput(input), input);
});
test("missing credentials are honest demo; explicit live is unavailable", async () => {
  assert.equal(configuration({}).source, "demo");
  assert.equal((await produce(input, undefined, {})).source, "demo");
  assert.equal(configuration({ AI_MODE: "live" }).ready, false);
  await assert.rejects(
    produce(input, undefined, { AI_MODE: "live" }),
    (e: Error) => e instanceof ProviderError && e.status === 503,
  );
});
test("demo optimization preserves exact source, all depths differ and audit is labeled", () => {
  const original =
    "Keep every API value, use file.ts, no auth changes, run npm test.\nNever delete the original.";
  const outputs = ["quick", "pro", "deep"].map((mode) =>
    demoResult({
      ...input,
      input: original,
      operation: "optimize",
      mode: mode as PromptInput["mode"],
    }),
  );
  assert.equal(new Set(outputs.map((o) => o.text)).size, 3);
  for (const output of outputs) {
    assert.ok(output.text.includes(original));
    assert.equal(output.source, "demo");
  }
  assert.match(
    demoResult({ ...input, operation: "audit" }).text,
    /lexical checklist, not an AI assessment/,
  );
});
test("audit checklist is deterministic and bounded", () => {
  assert.deepEqual(auditPrompt(input.input), auditPrompt(input.input));
  assert.equal(auditPrompt(input.input).length, 8);
  assert.ok(
    auditPrompt(input.input).every((m) => m.score === 0 || m.score === 100),
  );
});
test("prompt assembly loads only selected operation and relevant context", async () => {
  const result = await assemble({
    ...input,
    input: "Translate the text to French.",
    target: "Generic chat",
    operation: "optimize",
  });
  assert.deepEqual(result.modules, [
    "contracts",
    "optimize",
    "targets/generic-chat",
  ]);
  assert.ok(!result.modules.includes("coding"));
  assert.match(result.system, /verification or manual-review/);
});
test("live transport receives server auth and returns actual usage without key", async () => {
  const transport: typeof fetch = async (_url, init) => {
    assert.equal(
      (init?.headers as Record<string, string>).Authorization,
      "Bearer test-secret-not-real",
    );
    const request = JSON.parse(String(init?.body));
    assert.equal(request.model, "test-model");
    assert.equal(request.max_completion_tokens, 1200);
    return Response.json({
      choices: [{ message: { content: "A real mocked response" } }],
      usage: { prompt_tokens: 10, completion_tokens: 7 },
    });
  };
  const result = await produce(
    { ...input, model: "test-model" },
    undefined,
    live,
    transport,
  );
  assert.equal(result.source, "ai");
  assert.deepEqual(result.usage, { input: 10, output: 7 });
  assert.ok(!JSON.stringify(result).includes("test-secret"));
});
test("provider errors never downgrade into demo or expose response bodies", async () => {
  for (const status of [401, 429, 500]) {
    await assert.rejects(
      produce(
        { ...input, model: "test-model" },
        undefined,
        live,
        async () => new Response("sensitive-provider-detail", { status }),
      ),
      (e: Error) =>
        e instanceof ProviderError &&
        !e.message.includes("sensitive-provider-detail"),
    );
  }
  for (const result of [
    new Response("not JSON"),
    Response.json({ choices: [] }),
    Response.json({ choices: [{ message: { content: "" } }] }),
  ]) {
    await assert.rejects(
      produce(
        { ...input, model: "test-model" },
        undefined,
        live,
        async () => result,
      ),
      ProviderError,
    );
  }
  await assert.rejects(
    produce({ ...input, model: "test-model" }, undefined, live, async () => {
      throw new Error("network");
    }),
    (e: Error) => e instanceof ProviderError && e.status === 504,
  );
  await assert.rejects(
    produce({ ...input, model: "unlisted" }, undefined, live),
    /unavailable/,
  );
});
test("corrupt local history cannot break the workspace", () => {
  for (const raw of ["oops", "null", "{}", "[null]", '[{"id":"bad"}]'])
    assert.deepEqual(parseHistory(raw), []);
});

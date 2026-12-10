import test from "node:test";
import assert from "node:assert/strict";
import { catalog, selectModel } from "../lib/providers";
const env = {
  GEMINI_API_KEY: "test",
  GEMINI_MODEL: "verified-g",
  OPENAI_API_KEY: "test",
  OPENAI_MODEL: "verified-o",
  DEFAULT_AI_PROVIDER: "gemini",
  AI_ROUTE_DEEP: "openai:verified-o",
};
test("routing is allowlisted, configurable and never fans out", () => {
  assert.equal(catalog(env).length, 2);
  assert.equal(selectModel(env, "auto", "quick")?.provider, "gemini");
  assert.equal(selectModel(env, "auto", "deep")?.provider, "openai");
  assert.equal(
    selectModel(env, "openai:verified-o", "quick")?.model,
    "verified-o",
  );
  assert.equal(selectModel(env, "unknown", "pro"), undefined);
  assert.equal(catalog({ GROQ_MODEL: "unconfigured" }).length, 0);
});

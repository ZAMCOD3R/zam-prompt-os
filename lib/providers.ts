export type Env = Record<string, string | undefined>;
export const endpoints = {
  openai: "https://api.openai.com/v1",
  gemini: "https://generativelanguage.googleapis.com/v1beta/openai",
  groq: "https://api.groq.com/openai/v1",
} as const;
export function catalog(env: Env) {
  return Object.entries(endpoints).flatMap(([provider, base]) => {
    const prefix = provider.toUpperCase();
    const key = env[`${prefix}_API_KEY`];
    return (env[`${prefix}_MODELS`] || env[`${prefix}_MODEL`] || "")
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean)
      .flatMap((model) =>
        key ? [{ id: `${provider}:${model}`, provider, model, base, key }] : [],
      );
  });
}
export function selectModel(env: Env, requested: string, mode: string) {
  const models = catalog(env);
  const configured = env[`AI_ROUTE_${mode.toUpperCase()}`];
  const preferred = env.DEFAULT_AI_PROVIDER;
  return (
    models.find(
      (m) => m.id === (requested === "auto" ? configured : requested),
    ) ||
    (requested === "auto"
      ? models.find((m) => m.provider === preferred) || models[0]
      : undefined)
  );
}

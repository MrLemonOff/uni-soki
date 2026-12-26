export const PROVIDER_INFO = {
  google: { name: "Google", keyUrl: "https://aistudio.google.com/apikey", free: true, adult: true, maxTokens: 16000 },
  groq: { name: "Groq", keyUrl: "https://console.groq.com/keys", free: true, maxTokens: 2048 },
  openrouter: { name: "OpenRouter", keyUrl: "https://openrouter.ai/keys", free: true, maxTokens: 8000 },
};

export const PROVIDERS = Object.keys(PROVIDER_INFO);

export const MODELS = [
  { id: "gemini-hydrogen", name: "Gemini 4 Hydrogen", provider: "google", model: "gemini-4-hydrogen", price: "free", vision: true },
  { id: "gemini-flash", name: "Gemini 3.8 Flash", provider: "google", model: "gemini-3.8-flash", price: "free", vision: true },
  { id: "gemini-flash-lite", name: "Gemini 3.5 Flash-Lite", provider: "google", model: "gemini-3.5-flash-lite", price: "free", vision: true },
  { id: "groq-gpt-oss", name: "GPT-OSS 120B", provider: "groq", model: "openai/gpt-oss-120b", price: "free", vision: false },
  { id: "groq-qwen", name: "Qwen 3.8 27B", provider: "groq", model: "qwen/qwen3.8-27b", price: "free", vision: false },
  { id: "or-auto", name: "Free Router", provider: "openrouter", model: "openrouter/free", price: "free", vision: true },
  { id: "or-gemma", name: "Gemma 4 31B", provider: "openrouter", model: "google/gemma-4-31b-it:free", price: "free", vision: true },
  { id: "or-glm", name: "GLM 5.3", provider: "openrouter", model: "z-ai/glm-5.3:free", price: "free", vision: false },
];

export const CATALOG = Object.fromEntries(MODELS.map((m) => [m.id, m]));

export const ALIASES = { "gemini-argon": "gemini-hydrogen", "gemini-carbon": "gemini-hydrogen", "gemini-neon": "gemini-hydrogen" };

export const TEST_MODELS = { google: "gemini-3.5-flash-lite", groq: "openai/gpt-oss-20b", openrouter: "openrouter/free" };

export const DEFAULT_CHOICE = "or-auto";

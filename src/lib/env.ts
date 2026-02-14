type EnvKey = "MONGODB_URI" | "AUTH_SECRET" | "NEXT_PUBLIC_APP_NAME";

export function getEnv(key: EnvKey, fallback?: string) {
  const value = process.env[key] ?? fallback;
  if (!value) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return value;
}

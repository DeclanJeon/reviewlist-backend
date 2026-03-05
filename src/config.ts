import "dotenv/config";

type EnvConfig = {
  port: number;
  supabaseUrl: string;
  supabaseServiceRoleKey: string;
  frontendOrigin: string;
};

const required = (value: string | undefined, key: string): string => {
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

export const getEnvConfig = (): EnvConfig => {
  const port = Number(process.env.PORT ?? 7500);
  return {
    port,
    supabaseUrl: required(process.env.SUPABASE_URL, "SUPABASE_URL"),
    supabaseServiceRoleKey: required(
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      "SUPABASE_SERVICE_ROLE_KEY",
    ),
    frontendOrigin: process.env.FRONTEND_ORIGIN ?? "http://localhost:6500",
  };
};

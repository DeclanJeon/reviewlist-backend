import { Provider } from "@nestjs/common";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { getEnvConfig } from "../config";

export const SUPABASE_CLIENT = Symbol("SUPABASE_CLIENT");

export const supabaseProvider: Provider<SupabaseClient> = {
  provide: SUPABASE_CLIENT,
  useFactory: () => {
    const config = getEnvConfig();

    return createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  },
};

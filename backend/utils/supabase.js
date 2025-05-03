import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config();

// Create a Supabase client with the service role key for admin operations
const supabaseClient = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

// Create a Supabase client with the anon key for public operations
const supabasePublicClient = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export { supabaseClient, supabasePublicClient };

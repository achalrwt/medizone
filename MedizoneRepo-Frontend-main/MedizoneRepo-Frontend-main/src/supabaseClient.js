// frontend/src/supabaseClient.js
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://dmfczmglftmqcmvqiifv.supabase.co";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "sb_publishable_0HSBaH11TdvH_mBvTz6qMg_aYZJiNRd";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

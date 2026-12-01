// frontend/src/supabaseClient.js
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://jxpcqexllpimzdadmnjc.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp4cGNxZXhsbHBpbXpkYWRtbmpjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM1MTQwNTgsImV4cCI6MjA2OTA5MDA1OH0.bjC08-OrFZWN2vw1RAxIK8ba-XQmwqXNwQwPLxGG6fo";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

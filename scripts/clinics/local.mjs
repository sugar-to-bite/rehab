import process from "node:process";
import { createClient } from "@supabase/supabase-js";
import assert from "node:assert/strict";

export const demo = process.env.SUPABASE_URL === "http://127.0.0.1:58421";
if (!demo) assert.equal(process.env.SUPABASE_URL, "http://127.0.0.1:58321");
if (demo) assert.ok(["start.mjs","test-demo.mjs","test-permissions.mjs"].includes(process.argv[1].split(/[\\/]/).pop()));
export const admin = createClient(process.env.SUPABASE_URL, process.env.S8_SERVICE, {
  auth: { persistSession: false, autoRefreshToken: false },
});
export const origin = demo ? "http://127.0.0.1:3119" : "http://127.0.0.1:3109";
export const mailpit = demo ? "http://127.0.0.1:58424/api/v1" : "http://127.0.0.1:58324/api/v1";
export function checked({ data, error }) {
  if (error) throw new Error(error.message);
  return data;
}

import process from "node:process";

/** @type {import('next').NextConfig} */
const nextConfig = process.env.SUPABASE_URL === "http://127.0.0.1:58421"
  ? { distDir: ".next-demo", devIndicators: false }
  : process.env.SUPABASE_URL === "http://127.0.0.1:58321"
    ? { devIndicators: false } : {};

export default nextConfig;

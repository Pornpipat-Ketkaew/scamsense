import type { NextConfig } from "next";
const config: NextConfig = { poweredByHeader: false, serverExternalPackages: ["@electric-sql/pglite", "drizzle-kit"] };
export default config;

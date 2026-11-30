import type { NextConfig } from "next";
const nextConfig: NextConfig = {
 outputFileTracingIncludes: {
  "/api/shop/reading": ["./vendor/oh-my-saju-r37/**/*","./vendor/undon-skills-20261129/sources/**/*"],
  "/api/shop/live": ["./vendor/undon-skills-20261129/sources/**/*"],
  "/api/internal/candidate-trials": ["./vendor/undon-skills-20261129/sources/**/*"],
  "/api/saju": ["./vendor/oh-my-saju/**/*"],
 },
};
export default nextConfig;

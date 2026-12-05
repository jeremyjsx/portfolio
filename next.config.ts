import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // /md/* reads content/ at request time for paths not prerendered.
  outputFileTracingIncludes: {
    "/md/[[...path]]": ["./content/**/*"],
  },
};

export default nextConfig;

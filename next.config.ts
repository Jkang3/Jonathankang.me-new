import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The section was briefly called Highlights, so links to its old addresses still work.
  redirects: async () => [{ source: '/highlights/:slug(threads-communities|community-champions|trends-redesign)', destination: '/work/:slug', permanent: true }],
};

export default nextConfig;

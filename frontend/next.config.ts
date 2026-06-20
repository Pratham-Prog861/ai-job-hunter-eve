import type { NextConfig } from "next";
import { withEve } from "eve/next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    // Allows external file imports if needed
    serverActions: {
      bodySizeLimit: "4mb"
    }
  }
};

export default withEve(nextConfig, {
  eveRoot: "../agent"
});

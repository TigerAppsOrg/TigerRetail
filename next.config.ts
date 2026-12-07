import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  // the round "N" badge sat on top of the filter sidebar's Clear all button;
  // compile and runtime errors still show without it
  devIndicators: false,
  // No home page for now: the store opens on everything (ALL). Query params pass through.
  async redirects() {
    return [
      { source: "/", destination: "/browse", permanent: false },
      { source: "/settings", destination: "/profile", permanent: false }, // settings grew into the profile page
      { source: "/basket", destination: "/cart", permanent: false }, // the basket was renamed the shopping cart
    ];
  },
  // Photo search (lib/semantic) runs CLIP through onnxruntime-node, which
  // loads its native binding by a computed path that Next's tracer can't
  // follow. Ship it explicitly: Linux ARM64 only, matching the Graviton EC2
  // instance (deploy/package.sh); other platforms run from node_modules.
  // onnxruntime-node require()s onnxruntime-common, whose CommonJS build the
  // tracer also missed (it shipped only the ESM one): the first deploy then
  // failed every page that imports lib/data. Ship both builds.
  outputFileTracingIncludes: {
    "/**": [
      "./node_modules/onnxruntime-node/package.json",
      "./node_modules/onnxruntime-node/dist/**/*",
      "./node_modules/onnxruntime-node/bin/napi-v6/linux/arm64/**/*",
      "./node_modules/onnxruntime-common/package.json",
      "./node_modules/onnxruntime-common/dist/**/*",
    ],
  },
  experimental: {
    // a sell batch posts every item's photos in one Server Action. Photos are
    // downscaled in the browser first (~0.3–0.6 MB each), so 25 MB is ~40 photos.
    serverActions: { bodySizeLimit: "25mb" },
  },
};

export default nextConfig;

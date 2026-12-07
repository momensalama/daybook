/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  images: { unoptimized: true },
  webpack(config, { isServer }) {
    if (isServer && process.env.DAYBOOK_WORKERS_BUILD === "1") {
      const path = require("node:path");
      config.resolve.alias["../app/generated/prisma$"] = path.resolve(__dirname, "app/generated/prisma/workers/client.ts");
      config.externals.push(({ context, request }, callback) => {
        if (request?.endsWith("query_compiler_bg.wasm?module")) {
          return callback(null, "import " + path.resolve(context, request.slice(0, -7)));
        }
        callback();
      });
    }
    return config;
  },
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
};

module.exports = nextConfig;

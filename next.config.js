/** @type {import('next').NextConfig} */
const configuredBackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL?.trim();
const production = process.env.NODE_ENV === "production";

if (production && !configuredBackendUrl) {
  throw new Error("NEXT_PUBLIC_BACKEND_URL must be configured for production builds");
}

let backendUrl = "http://localhost:5000";

if (configuredBackendUrl) {
  let parsedBackendUrl;
  try {
    parsedBackendUrl = new URL(configuredBackendUrl);
  } catch {
    throw new Error("NEXT_PUBLIC_BACKEND_URL must be a valid backend origin");
  }
  const backendPath = parsedBackendUrl.pathname.replace(/\/+$/, "");
  if (
    (backendPath !== "" && backendPath !== "/api") ||
    parsedBackendUrl.search ||
    parsedBackendUrl.hash ||
    parsedBackendUrl.username ||
    parsedBackendUrl.password
  ) {
    throw new Error("NEXT_PUBLIC_BACKEND_URL must be a backend origin, optionally ending in /api");
  }
  const isLoopback = ["localhost", "127.0.0.1", "[::1]"].includes(parsedBackendUrl.hostname);
  if (production && parsedBackendUrl.protocol !== "https:" && !isLoopback) {
    throw new Error("NEXT_PUBLIC_BACKEND_URL must use HTTPS in production");
  }
  backendUrl = parsedBackendUrl.origin;
}

const nextConfig = {
  compiler: {
    removeConsole: {
      exclude: ["error", "warn"],
    },
  },
  async rewrites() {
    return {
      afterFiles: [
        {
          source: "/api/:path*",
          destination: `${backendUrl}/api/:path*`,
        },
      ],
    };
  },
};

module.exports = nextConfig;

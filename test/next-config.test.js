const nextConfig = module.require("../next.config.js");

describe("Next.js API rewrite", () => {
  test("runs API rewrites after local filesystem routes", async () => {
    const rewrites = await nextConfig.rewrites();

    expect(rewrites.afterFiles).toEqual([
      expect.objectContaining({
        source: "/api/:path*",
        destination: expect.stringMatching(/\/api\/:path\*$/),
      }),
    ]);
    expect(rewrites.beforeFiles).toBeUndefined();
  });

  test("requires an HTTPS backend origin in production", () => {
    const originalNodeEnv = process.env.NODE_ENV;
    const originalBackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    process.env.NODE_ENV = "production";
    delete process.env.NEXT_PUBLIC_BACKEND_URL;

    try {
      expect(() => {
        jest.isolateModules(() => require("../next.config.js"));
      }).toThrow("NEXT_PUBLIC_BACKEND_URL must be configured for production builds");
    } finally {
      if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = originalNodeEnv;
      if (originalBackendUrl === undefined) delete process.env.NEXT_PUBLIC_BACKEND_URL;
      else process.env.NEXT_PUBLIC_BACKEND_URL = originalBackendUrl;
    }
  });

  test("normalizes the configured production backend to its origin", async () => {
    const originalNodeEnv = process.env.NODE_ENV;
    const originalBackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    process.env.NODE_ENV = "production";
    process.env.NEXT_PUBLIC_BACKEND_URL = "https://backend.example.com/api";

    try {
      let config;
      jest.isolateModules(() => {
        config = require("../next.config.js");
      });
      const rewrites = await config.rewrites();
      expect(rewrites.afterFiles[0].destination).toBe(
        "https://backend.example.com/api/:path*"
      );
    } finally {
      if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = originalNodeEnv;
      if (originalBackendUrl === undefined) delete process.env.NEXT_PUBLIC_BACKEND_URL;
      else process.env.NEXT_PUBLIC_BACKEND_URL = originalBackendUrl;
    }
  });
});

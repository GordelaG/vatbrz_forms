const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/vatbrz_forms";
const basePath = rawBasePath === "/" ? "" : rawBasePath.replace(/\/+$/, "");

/** @type {import("next").NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  ...(basePath ? { basePath } : {}),
  images: {
    unoptimized: true,
  },
  experimental: {
    globalNotFound: true,
  },
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;

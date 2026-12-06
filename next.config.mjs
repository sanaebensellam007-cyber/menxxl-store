/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "d8j0ntlcm91z4.cloudfront.net" }, { protocol: "https", hostname: "d2ol7oe51mr4n9.cloudfront.net" }],
    minimumCacheTTL: 2678400,
  },
  async redirects() {
    return [
      // Old brand domain: every menxxl.com URL moves to the same path on wearunfelt.com.
      { source: "/:path*", has: [{ type: "host", value: "(www\\.)?menxxl\\.com" }], destination: "https://wearunfelt.com/:path*", permanent: true },
      { source: "/products/coolmesh-sport-boxer", destination: "/products/airmesh-boxer", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(self \"https://js.stripe.com\")" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        ],
      },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};
export default nextConfig;

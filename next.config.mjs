const arenaOrigin = process.env.ARENA_URL || "http://127.0.0.1:3301";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(self), display-capture=(self), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/((?!api/messages/files).*)", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'" }] },
    ];
  },
  reactStrictMode: true,
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  devIndicators: false,
  experimental: { reactDebugChannel: false },
  async rewrites() {
    return [{ source: "/arena-app/:path*", destination: `${arenaOrigin}/:path*` }];
  },
};

export default nextConfig;

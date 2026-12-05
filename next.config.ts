import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // The shop no longer sells online: the old cart and order addresses lead to the quote request.
  async redirects() {
    return [
      { source: "/:locale(fr|ar)/panier", destination: "/:locale/devis", permanent: true },
      { source: "/:locale(fr|ar)/commande/:path*", destination: "/:locale/devis", permanent: true },
      { source: "/:locale(fr|ar)/commande", destination: "/:locale/devis", permanent: true },
    ];
  },
};

export default nextConfig;

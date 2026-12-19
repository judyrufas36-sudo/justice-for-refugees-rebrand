import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", "localhost", "192.168.100.153"],
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/background.html", destination: "/about", permanent: true },
      { source: "/blog.html", destination: "/blog", permanent: true },
      { source: "/gender-violence-article.html", destination: "/blog", permanent: true },
      { source: "/gallary.html", destination: "/gallery", permanent: true },
      {
        source: "/justice-for-refugee-networks-organization-arua.html",
        destination: "/areas/arua",
        permanent: true,
      },
      {
        source: "/justice-for-refugee-networks-organization-adjumani.html",
        destination: "/areas/adjumani",
        permanent: true,
      },
      {
        source: "/justice-for-refugee-networks-organization-arua-adjumani.html",
        destination: "/areas",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;

/** @type {import('next').NextConfig} */
const configuredBackendUrl = process.env.BACKEND_URL
  || process.env.NEXT_PUBLIC_API_URL
  || "http://localhost:5000";
const backendUrl = configuredBackendUrl
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

const nextConfig = {
  reactStrictMode: true,
  devIndicators: false, // no Next.js badge in the corner (it shows up in screen recordings)
  async rewrites() {
    return [
      // pretty public profile links: /@shivani
      { source: "/@:username", destination: "/u/:username" },
      {
        source: "/api/:path*",
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;

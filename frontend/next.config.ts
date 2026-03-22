/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb', // increase to 10 MB (adjust as needed)
    },
  },
  images: {
    domains: ["res.cloudinary.com"], // allow Cloudinary images
  },
};

module.exports = nextConfig;

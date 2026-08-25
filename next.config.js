/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    resolveAlias: {
      "@": "./", // يخبر Turbopack أن '@' يشير إلى المجلد الجذري للمشروع
    },
  },
};

module.exports = nextConfig;

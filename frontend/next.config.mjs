/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config) => {
    config.watchOptions = {
      ...config.watchOptions,
      // On ignore le dossier backend et les fichiers de BDD (sqlite, json, logs)
      ignored: [
        '**/backend/**',
        '**/*.sqlite',
        '**/*.sqlite-journal',
        '**/database/**',
        '**/node_modules/**'
      ],
    };
    return config;
  },
};

export default nextConfig;

module.exports = {
  agentRules: false,
  typescript: { ignoreBuildErrors: true },
  experimental: {
    externalDir: true,
    // keep next dev from writing an AGENTS.md
    agentUpgrade: false,
  },
  turbopack: {},
  webpack: (config) => {
    config.module.rules.push({
      test: /\.m?js$/,
      type: "javascript/auto",
      resolve: {
        fullySpecified: false,
      },
    })
    return config
  },
}

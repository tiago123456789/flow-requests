const path = require("path");

module.exports = {
  entry: "./src/index.ts",
  mode: "production",
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: "ts-loader",
        exclude: /node_modules/,
      },
    ],
  },
  // The browser bundle is only used for getConfig(). LangChain (and the MCP
  // adapter's Node-only stdio transport) is needed only by execute(), which
  // runs in Deno from dist/deno-bundle.js, so keep it out of this bundle.
  externals: [/^langchain(\/.*)?$/, /^@langchain\//],
  resolve: {
    extensions: [".ts", ".js"],
  },
  output: {
    filename: "bundle.js",
    path: path.resolve(__dirname, "dist"),
    library: "AiAgentNode",
    libraryTarget: "umd",
    // execute() (the only place using the native import() of npm:postgres)
    // never runs in the browser; this lets webpack keep that runtime import.
    environment: {
      dynamicImport: true,
    },
  },
};

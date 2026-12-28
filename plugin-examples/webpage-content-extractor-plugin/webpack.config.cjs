const path = require("path");

module.exports = {
  entry: "./src/index.ts",
  mode: "production",
  module: {
    rules: [
      {
        test: /\.ts$/,
        // Without ES modules, TypeScript would turn import() into require().
        use: { loader: "ts-loader", options: { compilerOptions: { module: "esnext", moduleResolution: "bundler" } } },
        exclude: /node_modules/,
      },
    ],
  },
  resolve: {
    extensions: [".ts", ".js"],
  },
  output: {
    filename: "bundle.js",
    path: path.resolve(__dirname, "dist"),
    library: "WebpageContentExtractorPlugin",
    libraryTarget: "umd",
    // Keeps imports of server-only libraries as native imports.
    environment: { dynamicImport: true },
  },
};

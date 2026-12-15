import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
execFileSync(
  "node_modules/.bin/tailwindcss",
  ["-i", "src/theme.css", "-o", "public/style.css", "--minify"],
  { stdio: "inherit" },
);
const font = readFileSync(
  "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
).toString("base64");
writeFileSync(
  "public/style.css",
  "@font-face{font-family:Inter;src:url(data:font/woff2;base64," +
    font +
    ') format("woff2");font-weight:100 900;font-display:swap}' +
    readFileSync("public/style.css", "utf8"),
);
await build({
  entryPoints: ["src/main.jsx"],
  bundle: true,
  minify: true,
  outfile: "public/app.js",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
});

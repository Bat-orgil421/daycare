/* eslint-disable @typescript-eslint/no-require-imports */
const { compile } = require("@tailwindcss/node");
const { Scanner } = require("@tailwindcss/oxide");
const fs = require("fs");
const path = require("path");

async function buildCSS() {
  const cwd = __dirname;
  const scanner = new Scanner({
    sources: [{ base: cwd, pattern: "**/*", negated: false }],
  });
  const candidates = scanner.scan();

  const baseInput = `
@import "tailwindcss";

:root {
  --font-sans: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}

body {
  font-family: var(--font-sans);
}
`;

  const compiled = await compile(baseInput, {
    base: cwd,
    from: path.resolve(cwd, "app/globals.css"),
    onDependency: () => {},
  });

  const fullCss = compiled.build(candidates);
  fs.writeFileSync(path.resolve(cwd, "app/globals.css"), fullCss, "utf8");
  console.log(`Successfully generated app/globals.css (${fullCss.length} bytes, ${candidates.length} candidates)`);
}

buildCSS().catch(console.error);

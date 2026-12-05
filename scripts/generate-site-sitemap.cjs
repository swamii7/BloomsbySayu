// Rebuild the sitemap from the real catalog whenever the storefront is built.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
const root = path.resolve(__dirname, "../artifacts/bloomsbysayu");
function load(relativePath) {
  const context = {
    exports: {},
    require: (specifier) => specifier === "./garlands"
      ? load("src/data/garlands.ts")
      : { img: (name) => name },
  };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(root, relativePath), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText, context);
  return context.exports;
}
const { products, categories } = load("src/data/products.ts");
const { searchSite } = load("src/data/search.ts");
const escapeXml = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const routes = [...new Set([
  ...searchSite.pages.map((page) => page.path),
  ...categories.filter((c) => products.some((p) => p.category === c.slug))
    .map((c) => `/shop?c=${encodeURIComponent(c.slug)}`),
  ...products.map((p) => `/product/${p.id}`),
])];
const xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
  + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + routes.map((route) => `  <url><loc>${escapeXml(searchSite.origin + route)}</loc></url>`).join("\n")
  + "\n</urlset>\n";
fs.writeFileSync(path.join(root, "public/sitemap.xml"), xml);
console.log(`Generated sitemap with ${routes.length} public pages on ${searchSite.origin}.`);

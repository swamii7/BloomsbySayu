// Render soft studio shadows from transparent originals, never by redrawing flowers.
// Run after adding a matching PNG in attached_assets/white-background-cutouts/.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const vm = require("node:vm");
const { execFileSync } = require("node:child_process");
const ts = require("typescript");
const frontViews = require("./product-front-views.json");

const imageDir = "artifacts/bloomsbysayu/public/images";
const cutoutDir = "attached_assets/white-background-cutouts";
function loadCatalogFile(name) {
  const catalog = fs.readFileSync(`artifacts/bloomsbysayu/src/data/${name}.ts`, "utf8");
  const context = {
    exports: {},
    require: (specifier) => specifier === "./garlands"
      ? loadCatalogFile("garlands")
      : { img: (file) => file },
  };
  vm.runInNewContext(ts.transpileModule(catalog, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText, context);
  return context.exports;
}
const { products, categories } = loadCatalogFile("products");
const names = [...new Set([
  ...products.flatMap((p) => [p.image, ...(p.gallery || [])]),
  ...categories.flatMap((c) => c.image ? [c.image] : []),
].map((name) => name.replace(/-(?:upright|white|shadow)\.webp$/, "")))];
const magick = (...args) => execFileSync("magick", args, { encoding: "utf8" }).trim();

// Validate every source before producing any outputs.
for (const name of names) {
  for (const file of [frontViews[name]?.source || `${cutoutDir}/${name}.png`]) {
    if (!fs.existsSync(file)) throw new Error(`Missing original: ${file}`);
  }
}
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "blooms-shadows-"));
try {
  for (const name of names) {
    // Use the same upright portrait frame for every product and gallery image.
    const width = 1200;
    const height = 1500;
    const adjustment = frontViews[name] || {};
    const transform = [];
    if (adjustment.rotate) transform.push("-rotate", String(adjustment.rotate));
    if (adjustment.verticalShear) {
      // Level the nameplate without regenerating any lettering or sacred symbols.
      transform.push("-distort", "AffineProjection", `1,${adjustment.verticalShear},0,1,0,0`);
    }
    const subject = path.join(temp, "subject.png");
    magick(adjustment.source || `${cutoutDir}/${name}.png`,
      "-background", "none", ...transform, "-trim", "+repage", "-resize",
      `${Math.round(width * 0.90)}x${Math.round(height * 0.88)}`,
      "-gravity", "center", "-background", "none", "-extent", `${width}x${height}`, subject);
    const bounds = magick(subject, "-alpha", "extract", "-threshold", "20%",
      "-format", "%@", "info:").match(/(\d+)x(\d+)\+(\d+)\+(\d+)/);
    if (!bounds) throw new Error(`Cannot locate product: ${name}`);
    const [, bw, bh, bx, by] = bounds.map(Number);
    const cx = bx + bw / 2 + width * 0.025;
    const cy = Math.min(by + bh + height * 0.004, height * 0.966);
    const rx = Math.min(bw * 0.24, width * 0.22);
    const ry = Math.max(4, height * 0.009);
    const floor = path.join(temp, "floor.png");
    magick("-size", `${width}x${height}`, "xc:none", "-fill", "rgba(38,30,34,0.17)",
      "-draw", `ellipse ${cx},${cy} ${rx},${ry} 0,360`,
      "-blur", `0x${Math.max(4, height * 0.008)}`, floor);
    // The original subject stays on top, so shadows never darken or recolour it.
    magick("-size", `${width}x${height}`, "xc:white", floor, "-composite",
      subject, "-composite", "-alpha", "off", "-quality", "92",
      `${imageDir}/${name}-upright.webp`);
    console.log(`Rendered ${name}-upright.webp`);
  }
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
console.log(`Finished ${names.length} unique catalog photos.`);

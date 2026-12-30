// Portada "El taller de Astro": todo cabe en la mesa, nada se encima y los datos quedan dentro de la pantalla.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
function load(file) {
  const { outputText } = ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  const loaded = { exports: {} };
  const localRequire = name => name.startsWith(".") ? load(path.join(path.dirname(file), `${name}.ts`)) : require(name);
  vm.runInThisContext(`(function(require,module,exports){${outputText}\n})`, { filename: file })(localRequire, loaded, loaded.exports);
  return loaded.exports;
}
const { tools } = load("components/support/workshop/tools.ts");
const { cameras, fanAt, laptopSpot, mat, spots, tipAt, views } = load("components/support/workshop/bench-layout.ts");
const { project } = load("components/support/workshop/poses.ts");

assert.deepEqual(tools.map(tool => tool.id).sort(), Object.keys(spots).sort());
assert.equal(tools.length, 7);
for (const { name, use } of tools) assert.ok(name && use.endsWith(".") && use.length < 50, name);

/** Esquinas de un rectángulo girado sobre la mesa. */
const corners = ([w, d], { at, turn }) => {
  const a = (turn * Math.PI) / 180;
  return [[-w, -d], [w, -d], [w, d], [-w, d]].map(([x, z]) => [at[0] + (x * Math.cos(a) + z * Math.sin(a)) / 2, at[2] + (-x * Math.sin(a) + z * Math.cos(a)) / 2]);
};
/** Dos rectángulos se enciman si ninguna de sus orillas los separa. */
const overlap = (one, two) => ![one, two].some(shape => shape.some(([x, z], index) => {
  const [nx, nz] = shape[(index + 1) % 4], axis = [nz - z, x - nx];
  const range = other => { const values = other.map(([px, pz]) => px * axis[0] + pz * axis[1]); return [Math.min(...values), Math.max(...values)]; };
  const [a, b] = [range(one), range(two)];
  return a[1] <= b[0] || b[1] <= a[0];
}));

for (const view of views) {
  const size = laptopSpot[view].size ?? 1;
  const flat = Object.entries(spots).filter(([id]) => id !== "lampara").map(([id, spot]) => [id, corners(spot.size, spot[view])]);
  const pieces = [["laptop", corners([60 * size, 40 * size], laptopSpot[view])], ...flat];
  for (const [id, shape] of pieces) for (const [x, z] of shape) assert.ok(Math.abs(x) <= mat[view][0] / 2 && Math.abs(z) <= mat[view][1] / 2, `${id} cabe en el tapete (${view})`);
  pieces.forEach(([id, shape], index) => pieces.slice(index + 1).forEach(([other, second]) => assert.ok(!overlap(shape, second), `${id} no se encima con ${other} (${view})`)));

  const [x, , z] = spots.lampara[view].at;
  assert.ok(Math.abs(x) + 4.5 <= mat[view][0] / 2 && Math.abs(z) + 4.5 <= mat[view][1] / 2, `La base de la lámpara se apoya completa en el tapete (${view})`);
  const fan = project(fanAt(view), cameras[view]);
  assert.ok(Object.values(fan).every(Number.isFinite), "La línea guía sale del ventilador");
  const half = view === "wide" ? 46 : 19.5, tip = view === "wide" ? 10.5 : 10.4;
  for (const { id } of tools) assert.ok(Math.abs(tipAt(id, view).x) + tip <= half, `El dato de ${id} cabe en la pantalla (${view})`);
}

const hero = fs.readFileSync("components/support/workshop/hero.tsx", "utf8");
const page = fs.readFileSync("app/soporte-tecnico/page.tsx", "utf8");
assert.ok(page.includes("<Hero />") && hero.includes('id="inicio"'));
assert.ok(hero.includes('href="#problemas">Elegir mi falla') && fs.readFileSync("components/support/workshop/symptom.tsx", "utf8").includes('id="problemas"'));
assert.ok(hero.indexOf("<h1>") < hero.indexOf("<Bench />"), "El texto va antes que la mesa");
assert.ok(fs.existsSync("public/brand/astro-tecnico.webp"));
console.log("Portada de soporte: siete herramientas sin encimarse, lámpara apoyada, datos dentro de la pantalla y enlaces correctos.");

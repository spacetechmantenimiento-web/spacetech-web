import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";

const source = fs.readFileSync("components/home/site-data.ts", "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
});
const loaded = { exports: {} };
vm.runInThisContext(`(function(require,module,exports){${outputText}\n})`)(createRequire(import.meta.url), loaded, loaded.exports);
const { serviceGroups } = loaded.exports;

assert.deepEqual(serviceGroups.map(group => group.eyebrow), ["01 / TECH CARE", "02 / DIGITAL", "03 / BUSINESS SYSTEMS"]);
assert.deepEqual(serviceGroups.map(group => group.needs.length), [6, 5, 5]);
assert.equal(new Set(serviceGroups.map(group => group.id)).size, 3);
for (const group of serviceGroups) {
  assert.ok(group.descriptor.length > 20);
  assert.ok(group.title.length > 20);
  assert.ok(group.description.length > 60);
  assert.ok(group.cta.length > 15);
  assert.ok(group.items.length >= 5);
  assert.equal(new Set(group.needs.map(need => need.label)).size, group.needs.length);
  assert.equal(new Set(group.needs.map(need => need.focus)).size, group.needs.length);
  for (const need of group.needs) assert.ok(need.label && need.icon && need.focus);
  if (group.href.startsWith("/")) assert.ok(fs.existsSync(`app${group.href}/page.tsx`), `${group.href} must exist`);
  else assert.equal(group.href, "#contacto", "Unimplemented service pages keep the existing contact destination");
}
assert.equal(serviceGroups[0].href, "/soporte-tecnico");
assert.ok(serviceGroups[0].items.some(item => item.includes("recuperación")));
assert.ok(serviceGroups[0].items.some(item => item.includes("cobertura")));
console.log("Services: three brands, 16 needs, retained details and valid destinations passed.");

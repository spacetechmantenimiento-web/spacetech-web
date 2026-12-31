// Carga un módulo TypeScript (y lo que importa con ruta relativa; los íconos no hacen falta) para probar sus funciones puras.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";

export function load(file) {
  const { outputText } = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
  });
  const loaded = { exports: {} };
  const require = name => name === "lucide-react" ? {} : load(`${path.join(path.dirname(file), name)}.ts`);
  vm.runInThisContext(`(function(require,module,exports){${outputText}\n})`, { filename: file })(require, loaded, loaded.exports);
  return loaded.exports;
}

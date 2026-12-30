// Soluciones: comprueba que las cuatro escenas sean una toma continua, reversible, con textos y enlaces correctos.
import assert from "node:assert/strict";
import fs from "node:fs";
import { load } from "./load-ts.mjs";

const { sampleSolutions, sampleCaptions, stepAt, stageOf, cablePoint } = load("components/home/solutions/choreography.ts");
const { solutions, HOLDS } = load("components/home/solutions/solutions-data.ts");
const SAMPLES = 4000;

// 1. Entre dos posiciones vecinas del scroll nada cambia de golpe, ni en computadora ni en celular.
const numbers = (value, path = "") => typeof value === "number" ? [[path, value]]
  : value && typeof value === "object" ? Object.entries(value).flatMap(([key, item]) => numbers(item, `${path}.${key}`)) : [];
const limit = path => path === ".active" ? 1.01 : /\.(rx|ry)$/.test(path) ? 6 : /\.(x|y|z|desk)$/.test(path) ? 1.8 : 0.09;
for (const wide of [true, false]) {
  let previous = new Map(numbers(sampleSolutions(0, wide)));
  for (let index = 1; index <= SAMPLES; index++) {
    const pose = sampleSolutions(index / SAMPLES, wide);
    const next = new Map(numbers(pose));
    for (const [path, value] of next) {
      assert.ok(Number.isFinite(value), `${path} es válido`);
      assert.ok(Math.abs(value - previous.get(path)) < limit(path), `${path} salta en ${index / SAMPLES}: ${previous.get(path)} -> ${value}`);
    }
    previous = next;
    // 2. El monitor nunca desaparece: se ve de frente o ya se volvió "Inventario".
    const monitor = pose.bodies[3];
    assert.ok(Math.cos(monitor.ry * Math.PI / 180) > 0 ? monitor.frontVisible : monitor.backVisible, `El monitor sigue ahí en ${index / SAMPLES}`);
    if (index / SAMPLES > 0.566) for (const body of pose.bodies) assert.ok(body.frontVisible || body.backVisible, `${body.id} no desaparece`);
  }
  for (const outside of [-1, 2]) assert.deepEqual(sampleSolutions(outside, wide), sampleSolutions(outside < 0 ? 0 : 1, wide));

  // 3. Cada escena llega completa a su mejor momento.
  const [pos, web, software, flow] = HOLDS.map(p => sampleSolutions(p, wide));
  assert.ok(pos.power === 1 && pos.sold === 1 && pos.print === 1 && pos.printer.visible && pos.computer.visible, "Venta cobrada y ticket impreso");
  assert.ok(web.browser === 1 && web.blocks.every(({ built }) => built === 1) && web.phone.visible && web.phone.scale === 1, "Página armada y en el celular");
  assert.ok(software.blueprint && software.bodies.slice(0, 3).every(body => body.frontVisible && body.scale === 1 && Math.abs(body.ry) < 1e-9), "Las tres capas ya se separaron");
  assert.ok(flow.active === 2 && flow.bodies.every(body => body.ry === 180), "Los cuatro pasos están de frente");
  const end = sampleSolutions(1, wide);
  assert.ok(end.flow === 1 && end.active === 3, "El pulso llega a Inventario");
  end.bodies.forEach((body, index) => assert.deepEqual([body.x, body.y, body.z].map(value => +value.toFixed(6)), [...stageOf(wide).nodes[index]]));
  assert.ok(sampleSolutions(0, wide, 0).power === 0 && sampleSolutions(0, wide, 1).power === 1, "La pantalla enciende al llegar");
}
// La PC es una sola caja cerrada: con la torre completa de Tech Care, Safari tapaba el monitor con un panel.
const equipment = fs.readFileSync("components/home/solutions/equipment.tsx", "utf8");
assert.ok(!equipment.includes("workshop/tower"), "La escena usa su propia torre");
assert.equal(equipment.match(/function Computer\(\)[\s\S]*?\n}/)[0].match(/<Box/g).length, 1, "La torre es una sola caja");
// La impresora libra la orilla de la mesa antes de bajar: no la atraviesa.
for (const [wide, edge, depth] of [[true, 24, 17], [false, 14, 12]]) for (let index = 0; index <= SAMPLES; index++) {
  const { printer } = sampleSolutions(index / SAMPLES, wide);
  if (printer.visible && printer.y > 0.05) assert.ok(printer.z - depth / 2 >= edge, `La impresora toca la mesa en ${index / SAMPLES}`);
}
assert.deepEqual([cablePoint(0), cablePoint(1)], [{ x: 155, y: 310 }, { x: 885, y: 90 }]);

// 4. Los textos se leen de uno en uno y el nombre resaltado corresponde.
for (let index = 0; index <= SAMPLES; index++) assert.ok(sampleCaptions(index / SAMPLES).filter(value => value === 0).length <= 1);
HOLDS.forEach((p, index) => { assert.equal(sampleCaptions(p)[index], 0); assert.equal(stepAt(p), index); });

// 5. Mensajes aprobados, cada botón con su propio WhatsApp y sin precios.
assert.deepEqual(solutions.map(({ cta }) => cta), ["Quiero mi punto de venta", "Quiero mi página", "Platicar mi idea", "Automatizar mi proceso"]);
assert.equal(new Set(solutions.map(({ href }) => href)).size, 4);
for (const { href, text } of solutions) {
  const url = new URL(href);
  assert.equal(url.origin + url.pathname, "https://wa.me/525655745468");
  assert.ok(url.searchParams.get("text").startsWith("Hola SpaceTech"));
  assert.ok(text.endsWith("."));
}
const folder = "components/home/solutions";
const source = fs.readdirSync(folder).filter(file => file.endsWith(".tsx")).map(file => fs.readFileSync(`${folder}/${file}`, "utf8")).join("\n");
assert.ok(!/\$\s?\d|\bMXN\b|\bpesos\b/i.test(source), "No se publican precios");
assert.ok((source.match(/Demostración/g) ?? []).length >= 5, "Cada escena lleva la etiqueta Demostración");

// 6. Recorrido máximo de 4 pantallas (2.5 en celular), versión quieta y enlace para saltar.
const css = fs.readFileSync(`${folder}/solutions.module.css`, "utf8");
assert.deepEqual([...css.matchAll(/\.track \{[^}]*height: (\d+)svh/g)].map(match => Number(match[1])), [350, 450, 500]);
assert.match(css.slice(css.indexOf("prefers-reduced-motion: reduce")), /\.track \{ display: none/);
assert.ok(source.includes("StillEquipment") && source.includes("Saltar animación") && source.includes("Saltar a Proyectos"));
const page = fs.readFileSync("components/landing-page.tsx", "utf8");
assert.ok(page.indexOf("<Solutions />") > page.indexOf("<Launch />") && page.indexOf("<Solutions />") < page.indexOf("<ProjectsSection />"));
console.log(`Soluciones: ${SAMPLES} posiciones sin saltos en 2 composiciones, cuatro escenas completas, textos, enlaces y recorrido correctos.`);

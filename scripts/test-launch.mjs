// Pieza protagonista: comprueba que la película sea una toma continua, reversible y que el cruce cubra la pantalla.
import assert from "node:assert/strict";
import fs from "node:fs";
import { load } from "./load-ts.mjs";

const film = load("components/home/film/choreography.ts");
const { sampleFilm, sampleCaptions, sceneAt, stepAt, crossingOf, INSIDE, HOLDS, VISOR, ASTRO_ZOOM, pieceIds } = film;
const { visorShape } = load("components/home/film/visor-shape.ts");
const layouts = [{ wide: true, spread: 0 }, { wide: false, spread: 0 }, { wide: false, spread: 14 }];
const SAMPLES = 4000;

// 1. Una sola toma: entre dos posiciones vecinas del scroll ninguna medida cambia de golpe.
const numbers = (value, path = "") => typeof value === "number" ? [[path, value]]
  : value && typeof value === "object" ? Object.entries(value).flatMap(([key, item]) => numbers(item, `${path}.${key}`)) : [];
const limit = path => /\.(rx|ry|rz)$/.test(path) ? 7 : /\.(x|y|z|w|h|screen|data|flow)$/.test(path) ? 1.6 : 0.09;
for (const layout of layouts) {
  let previous = new Map(numbers(sampleFilm(0, layout)));
  for (let index = 1; index <= SAMPLES; index++) {
    const pose = new Map(numbers(sampleFilm(index / SAMPLES, layout)));
    for (const [path, value] of pose) {
      assert.ok(Number.isFinite(value), `${path} es válido`);
      assert.ok(Math.abs(value - previous.get(path)) < limit(path), `${path} salta en ${index / SAMPLES}: ${previous.get(path)} -> ${value}`);
    }
    previous = pose;
  }
  for (const outside of [-1, 2]) assert.deepEqual(sampleFilm(outside, layout), sampleFilm(outside < 0 ? 0 : 1, layout));

  // 2. Nada se apaga: cada pieza se ve por delante o por detrás, y se cambia de cara estando de canto.
  const shown = pieceIds.filter(id => layout.wide || id !== "cotizaciones");
  for (let index = 0; index <= SAMPLES; index++) {
    const p = index / SAMPLES;
    for (const piece of sampleFilm(p, layout).pieces.filter(({ id }) => shown.includes(id))) {
      if (p < 0.56) assert.ok(Math.cos(piece.ry * Math.PI / 180) > 0 ? piece.frontVisible : piece.backVisible, `${piece.id} no desaparece en ${p}`);
      if (piece.id === "inventario" && p >= 0.56) assert.ok(piece.backVisible, "Inventario llega hasta la laptop");
    }
  }
  const [, design, , publish] = HOLDS.map(p => sampleFilm(p, layout));
  design.pieces.forEach(piece => assert.ok(Math.abs(piece.ry) === 180 && piece.rx === 0 && piece.rz === 0, `${piece.id} aterriza plano`));
  assert.equal(design.paint, 0);
  assert.equal(design.draw, 1);
  assert.equal(publish.rig.rx + publish.rig.rz, 0, "La laptop queda de frente");
  // Astro nace detrás de la laptop, no en el borde de la pantalla.
  const born = Array.from({ length: SAMPLES }, (_, index) => sampleFilm(index / SAMPLES, layout)).find(pose => pose.host.visible);
  assert.ok(Math.abs(born.host.x) < 12 && born.host.z < -10 && born.host.scale < 0.8, "Astro aparece oculto tras la laptop");
  assert.ok(publish.toast === 1 && publish.sold === 1 && publish.host.visible && publish.phone.visible);
}

// 3. Al terminar el cruce, el interior ya cubre la pantalla y Astro nunca se amplía de más.
const viewports = [[320, 568], [390, 664], [390, 844], [430, 932], [768, 1024], [1024, 768], [1280, 700], [1440, 900], [1920, 1080], [3440, 1440]];
for (const [width, height] of viewports) {
  const cover = height + (width < 640 ? 90 : 0); // barra del navegador que aparece y desaparece
  const { astro, growth, zoom } = crossingOf({ width, height, cover, wide: width >= 1100 }, 1);
  assert.ok(astro * zoom <= 763 * ASTRO_ZOOM + 1e-6, `${width}x${height}: Astro no se ve borroso`);
  const scale = astro * growth;
  for (const [x, y] of [[0, 0], [width, 0], [0, cover], [width, cover]]) {
    let within = false;
    for (let a = 0, b = visorShape.length - 1; a < visorShape.length; b = a++) {
      const [ax, ay] = [width / 2 + visorShape[a][0] * scale, height / 2 + visorShape[a][1] * scale];
      const [bx, by] = [width / 2 + visorShape[b][0] * scale, height / 2 + visorShape[b][1] * scale];
      if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) within = !within;
    }
    assert.ok(within, `${width}x${height}: el interior cubre la esquina ${x},${y}`);
  }
}
assert.ok(VISOR.rx > 0.27 && VISOR.rx < 0.3);

// 4. Los cuatro pasos se leen de uno en uno y el nombre resaltado corresponde.
for (let index = 0; index <= SAMPLES; index++) {
  const values = sampleCaptions(index / SAMPLES);
  assert.ok(values.every(value => [-1, 0, 1].includes(value)), "Un título se lee completo o no está");
  assert.ok(values.filter(value => value === 0).length <= 1, "Nunca se enciman dos textos");
}
HOLDS.forEach((p, index) => {
  assert.equal(Math.abs(sampleCaptions(p)[index]), 0, `El paso ${index + 1} es legible`);
  assert.equal(stepAt(p), index);
});
assert.equal(sampleFilm(INSIDE, layouts[0]).flood, 1);
assert.deepEqual([0, .15, .5, 1].map(sceneAt), ["portada", "cruce", "dentro", "final"]);

// 5. Recorrido máximo: 4 pantallas en escritorio y 2.5 en celular; con movimiento reducido no hay escena fija.
const css = fs.readFileSync("components/home/launch/launch.module.css", "utf8");
const travel = [...css.matchAll(/height: (\d+)svh;/g)].map(match => Number(match[1])).filter(value => value > 100);
assert.deepEqual(travel, [350, 450, 500]);
const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
assert.match(reduced, /\.launch \{ height: auto/);
assert.match(reduced, /\.inside[^{]*\{ display: none/);
assert.ok(!fs.existsSync("app/borrador"), "La ruta temporal /borrador ya no existe");

// 6. El menú lleva a secciones que existen (Proyectos y Soporte los revisa test-home-sections) y ya nadie enlaza a #soluciones.
const files = fs.globSync("{app,components}/**/*.{ts,tsx}").filter(file => !/scroll-story|cinematic-journey/.test(file));
const source = files.map(file => fs.readFileSync(file, "utf8")).join("\n");
assert.ok(!source.includes("#soluciones"));
for (const id of ["servicios", "nosotros", "contacto"]) {
  assert.ok(source.includes(`href: "#${id}"`), `El menú incluye #${id}`);
  assert.ok(source.includes(`id="${id}"`), `Existe la sección #${id}`);
}
console.log(`Launch: ${SAMPLES} posiciones sin saltos en ${layouts.length} composiciones, ${viewports.length} pantallas cubiertas, textos, recorrido y menú correctos.`);

// Final del inicio: escenas cortas continuas y reversibles, textos y datos aprobados, enlaces que existen y Proyectos con su bandera.
import assert from "node:assert/strict";
import fs from "node:fs";
import { load } from "./load-ts.mjs";

const { floorAngle, baseEdge, dashes, ORBIT, routes, sampleAbout, sampleFarewell, sampleVisit, trails, views } = load("components/home/sections/choreography.ts");
const read = file => fs.readFileSync(file, "utf8");
const folder = "components/home/sections";
const SAMPLES = 3000;

// 1. Entre dos posiciones vecinas del scroll nada cambia de golpe, y fuera del recorrido se queda quieto.
const numbers = (value, path = "") => typeof value === "number" ? [[path, value]]
  : value && typeof value === "object" ? Object.entries(value).flatMap(([key, item]) => numbers(item, `${path}.${key}`)) : [];
const limit = path => path === ".lit" ? 1.01 : /\.(turn|lean)$/.test(path) ? 1 : /\.(x|y|z|drop|hop)$/.test(path) ? 0.6 : 0.03;
for (const [name, sample] of Object.entries({ sampleAbout, sampleVisit, sampleFarewell })) for (const view of views) {
  let previous = new Map(numbers(sample(0, view)));
  for (let index = 1; index <= SAMPLES; index++) {
    const next = new Map(numbers(sample(index / SAMPLES, view)));
    for (const [path, value] of next) {
      assert.ok(Number.isFinite(value), `${name}${path} es válido`);
      assert.ok(Math.abs(value - previous.get(path)) < limit(path), `${name}${path} salta en ${index / SAMPLES} (${view}): ${previous.get(path)} -> ${value}`);
    }
    previous = next;
  }
  for (const outside of [-1, 2]) assert.deepEqual(sample(outside, view), sample(outside < 0 ? 0 : 1, view));
}

// 2. Cada historia empieza vacía y termina completa.
for (const view of views) {
  const [start, end] = [0, 1].map(p => sampleAbout(p, view));
  assert.ok(start.modules.every(({ show, line }) => show === 0 && line === 0) && start.astro.show === 0);
  assert.ok(end.lit === 4 && end.modules.every(({ show, line, x, z }) => show === 1 && line === 1 && Math.abs(Math.hypot(x, z) - ORBIT) < 1e-9) && end.astro.show === 1 && Math.abs(end.astro.scale - 1) < 1e-9);
  for (let index = 0; index <= SAMPLES; index++) {
    const { modules, astro } = sampleAbout(index / SAMPLES, view);
    modules.forEach(({ line }, order) => { if (order && line) assert.equal(modules[order - 1].line, 1, "Se conectan de uno en uno"); });
    if (astro.show) assert.ok(modules.every(({ line }) => line === 1), "Astro aparece al final");
  }
  for (let index = 0; index < 4; index++) assert.ok(baseEdge(floorAngle(index, view)) < 20 && baseEdge(floorAngle(index, view)) > 13, "La conexión nace en la orilla del negocio");

  const arrived = sampleVisit(1, view);
  assert.ok(sampleVisit(0, view).card === 0 && arrived.card === 1 && arrived.route === 1 && arrived.pin.show === 1 && Math.abs(arrived.pin.drop) < 1e-9 && arrived.astro.hop === 0);
  for (let index = 0; index <= SAMPLES; index++) { const { card, astro } = sampleVisit(index / SAMPLES, view); if (card) assert.equal(astro.hop, 0, "La tarjeta aparece cuando Astro ya llegó"); }
  const door = routes[view].at(1);
  assert.deepEqual([door.x, door.y], [8, 19], "La ruta llega a la puerta");

  const line = dashes(routes[view].length, 3, 3.2).split(" ").map(Number);
  assert.ok(dashes(0, 3, 3.2) === "0 9999" && line.every(Number.isFinite) && line.slice(0, -1).reduce((sum, value) => sum + value, 0) <= routes[view].length + 0.01, "Las rayas no pasan del final de la ruta");

  const landed = sampleFarewell(1, view);
  assert.ok(landed.trail === 1 && [landed.rocket.x, landed.rocket.y, landed.rocket.turn].every(value => Math.abs(value) < 1e-9), "El cohete termina en su lugar, junto a los botones");
  const from = trails[view].at(0), to = trails[view].at(1);
  assert.ok(to.x > from.x && to.y < from.y, "El cohete sube");
}

// 3. Ninguna escena retiene más de una pantalla y media; en celular no retiene y con menos movimiento todo queda quieto y completo.
const holds = ["about", "visit", "farewell"].map(name => Number(read(`${folder}/${name}.module.css`).match(/--hold: (\d+)svh/)[1]));
assert.ok(holds.every(hold => hold > 0 && hold <= 150), holds.join());
const shared = read(`${folder}/shared.module.css`);
assert.match(shared, /@media \(min-width: 1100px\) and \(min-height: 600px\) and \(prefers-reduced-motion: no-preference\) \{\s*\.track/);
assert.equal((read(`${folder}/use-short-scene.ts`).match(/prefers-reduced-motion: reduce/g) ?? []).length, 2);

// 4. Textos y datos aprobados, y los textos vienen en el HTML (no en los dibujos que se descargan después).
const [care, about, visit, farewell, actions] = ["care", "about", "visit", "farewell", "visit-actions"].map(name => read(`${folder}/${name}.tsx`));
assert.ok(care.includes("También cuidamos tus equipos."));
for (const text of ["Tu departamento tecnológico externo.", "Soporte continuo", "Asesoría tecnológica", "Desarrollo digital", "Seguimiento personalizado", "Hablar de mi negocio"]) assert.ok(about.includes(text), text);
for (const text of ["Visítanos en nuestra oficina.", "Eje 1 Nte. 135", "Moctezuma 2da Secc, Venustiano Carranza, 15530, CDMX", "Lunes a viernes", "9:00 a 19:00", "Únicamente con cita previa", "Agendar cita", "Cómo llegar"]) assert.ok(visit.includes(text), text);
for (const text of ["Copiar dirección", "Dirección copiada", "No se pudo copiar", "Ver mapa", "Cargando el mapa", "Abrir en Google Maps"]) assert.ok(actions.includes(text), text);
for (const text of ["Pongamos tu tecnología en órbita.", "Hablar con SpaceTech", "Enviar correo", "mailto:contacto@spacetech.com.mx"]) assert.ok(farewell.includes(text), text);
for (const file of [care, about, visit, farewell]) assert.ok(!file.startsWith('"use client"'), "Los textos se escriben en el servidor");
assert.ok(actions.includes('(state === "loading" || state === "ready") && <iframe'), "El mapa solo se pide al tocar el botón");
const { businessWhatsappUrl, mostrarProyectos, navItems } = load("components/home/site-data.ts");
assert.equal(new URL(businessWhatsappUrl).pathname, "/525655745468");
const all = fs.readdirSync(folder).filter(file => file.endsWith(".tsx")).map(file => read(`${folder}/${file}`)).join("\n");
assert.ok(!/\$\s?\d|\bMXN\b|\bpesos\b|testimonio/i.test(all), "Sin precios ni testimonios");

// 5. Las tres tarjetas llegan a secciones que existen en Soporte.
const support = fs.globSync("{app/soporte-tecnico,components/support/workshop}/**/*.tsx").map(read).join("\n");
const links = [...care.matchAll(/href: "([^"]+)"/g)].map(match => match[1]);
assert.deepEqual(links, ["/soporte-tecnico", "/soporte-tecnico#pc-a-tu-medida", "/soporte-tecnico#a-domicilio"]);
for (const link of links.slice(1)) assert.ok(support.includes(`id="${link.split("#")[1]}"`), link);

// 6. Orden del inicio, menú solo con secciones visibles y Proyectos oculto por su bandera.
const page = read("components/landing-page.tsx");
const order = ["<Launch />", "<Solutions />", "{mostrarProyectos && <ProjectsSection />}", "<Care />", "<About />", "<Visit />", "<Farewell />", "<Footer />"].map(tag => page.indexOf(tag));
assert.ok(order.every((position, index) => position > (order[index - 1] ?? 0)), "Orden del inicio");
assert.deepEqual(navItems.map(({ label }) => label), mostrarProyectos ? ["Soluciones", "Proyectos", "Soporte y PC", "Nosotros", "Contacto"] : ["Soluciones", "Soporte y PC", "Nosotros", "Contacto"]);
assert.equal(navItems.find(({ label }) => label === "Soporte y PC").href, "/soporte-tecnico");
assert.ok(!read("components/home/launch/launch.tsx").includes("#proyectos"));
assert.ok(read("components/home/solutions/solutions.tsx").includes("mostrarProyectos"));
console.log(`Final del inicio: ${SAMPLES} posiciones sin saltos en 3 escenas y 2 composiciones; textos, datos, enlaces, menú y bandera de Proyectos correctos.`);

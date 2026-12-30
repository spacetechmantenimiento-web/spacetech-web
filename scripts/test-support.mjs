import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
function loadTypeScript(file) {
  const source = fs.readFileSync(file, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
  });
  const loadedModule = { exports: {} };
  const localRequire = name => name.startsWith("@/") ? loadTypeScript(path.resolve(name.slice(2) + ".ts"))
    : name.startsWith(".") ? loadTypeScript(path.join(path.dirname(file), `${name}.ts`)) : require(name);
  vm.runInThisContext(`(function(require,module,exports){${outputText}\n})`, { filename: file })(localRequire, loadedModule, loadedModule.exports);
  return loadedModule.exports;
}

const data = loadTypeScript("components/support/support-data.ts");
const { whatsappUrl } = loadTypeScript("components/home/site-data.ts");
const phone = new URL(whatsappUrl).pathname;
const unicodeMessage = "Hola SpaceTech, necesito diagnóstico, RAM y respaldo. ¿Agendamos?";
assert.equal(new URL(data.supportWhatsapp(unicodeMessage)).searchParams.get("text"), unicodeMessage);
const messages = [data.diagnosticUrl, data.homeServiceUrl, data.businessUrl,
  ...data.supportProblems.map(problem => data.supportWhatsapp(`Hola SpaceTech, ${problem.message}. Quiero solicitar un diagnóstico.`)),
  ...data.pcPurposes.map(purpose => data.supportWhatsapp(`Hola SpaceTech, quiero cotizar una PC personalizada para ${purpose.name.toLowerCase()}.`))];
for (const link of messages) {
  const url = new URL(link);
  assert.equal(url.origin, "https://wa.me");
  assert.equal(url.pathname, phone);
  assert.ok(url.searchParams.get("text")?.startsWith("Hola SpaceTech"));
}
assert.equal(data.devices.length, 5);
assert.equal(data.supportServices.length, 5);
assert.equal(data.pcPurposes.length, 5);
assert.equal(data.supportSteps.length, 5);
assert.equal(data.supportFaq.length, 9);
assert.equal(data.supportProblems.length, 8);
assert.equal(new Set(data.supportProblems.map(problem => problem.title)).size, 8);
assert.equal(new Set(data.supportNavigation.map(item => item.href)).size, 4);

const { getSupportPhotos } = loadTypeScript("components/support/support-media.ts");
for (const photo of Object.values(getSupportPhotos())) {
  if (photo !== null) assert.ok(fs.existsSync(path.join(process.cwd(), "public", photo)));
}
const { default: sitemap } = loadTypeScript("app/sitemap.ts");
assert.ok(sitemap().some(entry => entry.url === "https://www.spacetech.com.mx/soporte-tecnico"));
assert.equal(sitemap().length, 2, "Only the home and implemented support route are published");

// "¿Qué le pasa a tu equipo?": ocho fallas, cada una con piezas que revisar y su propio mensaje.
const { symptoms, partNames } = loadTypeScript("components/support/symptoms.ts");
assert.deepEqual(symptoms.map(symptom => symptom.title), data.supportProblems.map(problem => problem.title));
assert.equal(new Set(symptoms.map(symptom => symptom.href)).size, 8, "Cada falla lleva su propio mensaje de WhatsApp");
for (const { title, text, parts, href } of symptoms) {
  const url = new URL(href);
  assert.equal(url.pathname, phone);
  assert.ok(text.length < 125 && parts.length > 0 && parts.every(part => partNames[part]), title);
}
assert.ok(symptoms.find(symptom => symptom.title === "No enciende").text.startsWith("Puede ser el cargador o la fuente, la batería o la tarjeta madre."));

// Poses de las fallas y de los cinco servicios: solo se levanta lo que se nombra.
const poses = loadTypeScript("components/support/workshop/poses.ts");
assert.equal(poses.servicePoses.length, data.supportServices.length);
for (const wide of [true, false]) {
  for (const { parts } of symptoms) {
    assert.ok(Object.values(poses.symptomPose(parts, wide).parts).some(part => part.lit));
    assert.equal(poses.symptomTags(parts, partNames, wide).length, parts.length);
  }
  assert.ok(Object.values(poses.symptomPose([], wide).parts).every(part => !part.lit), "Sin elegir nada, la laptop está cerrada");
}

// Película "Del síntoma a la solución": sin saltos, reversible y sin piezas que se atraviesen.
const film = loadTypeScript("components/support/workshop/repair-choreography.ts");
assert.deepEqual(film.repairSteps.map(step => step.name), ["Revisamos", "Te proponemos", "Reparamos", "Verificamos"]);
const FRAMES = 2000;
for (const wide of [true, false]) {
  let before = null;
  for (let step = 0; step <= FRAMES; step++) {
    const now = film.sampleRepair(step / FRAMES, wide);
    const { battery, board, cpu, fan, ssd, ram2 } = now.parts;
    const top = Math.min(...[battery, board, cpu, fan, ssd, ram2].map(part => part.at[1]));
    if (battery.show && now.deck.shown > 0) assert.ok(now.deck.y < top - 1.5, `El teclado no toca las piezas (${step / FRAMES})`);
    for (const value of [now.deck.shown, now.beam.shown, now.proposal, now.verified, now.press, now.astro.shown, now.dust]) assert.ok(value >= 0 && value <= 1);
    const flat = [...Object.values(now.camera), now.deck.y, ...now.lid.at, ...Object.values(now.parts).flatMap(part => part.at)];
    assert.ok(flat.every(Number.isFinite));
    if (before) flat.forEach((value, index) => assert.ok(Math.abs(value - before[index]) < 2.4, `Salto en ${step / FRAMES} (${index})`));
    before = flat;
  }
  assert.deepEqual(film.sampleRepair(0.6, wide), film.sampleRepair(0.6, wide), "Igual al bajar que al subir");
  const [review, offer, repair, done] = film.repairSteps.map(step => film.sampleRepair(step.hold, wide));
  assert.ok(review.astro.shown === 1 && review.tags[0], "Revisamos: Astro observa");
  assert.ok(offer.proposal === 1 && offer.parts.fan.lit && offer.parts.ssd.lit && offer.parts.ram2.lit, "Te proponemos: propuesta y piezas a la vista");
  assert.ok(repair.tags[2] && repair.dust > 0, "Reparamos: piezas identificadas");
  assert.ok(done.verified === 1 && done.deck.shown === 1 && !done.parts.fan.show, "Verificamos: laptop cerrada");
}
for (const { hold } of film.repairSteps) assert.equal(film.repairCaptions(hold).filter(state => state === 0).length, 1);
assert.deepEqual(film.repairSteps.map(step => film.repairStepAt(step.hold)), [0, 1, 2, 3]);

// "Donde lo necesites": cuatro lugares, cada uno con su mensaje, y el menú lleva a secciones que existen.
const { places } = loadTypeScript("components/support/workshop/place-data.ts");
assert.deepEqual(places.map(place => place.id), ["domicilio", "oficina", "negocios", "reacondicionados"]);
assert.equal(new Set(places.map(place => place.href)).size, 4, "Cada lugar lleva su propio mensaje de WhatsApp");
for (const { text, href, name } of places) assert.ok(new URL(href).pathname === phone && text.length < 95, name);
const read = file => fs.readFileSync(file, "utf8");
const folder = "components/support/workshop";
const workshop = fs.readdirSync(folder).filter(file => file.endsWith(".tsx")).map(file => read(path.join(folder, file))).join("\n");
for (const { href } of data.supportNavigation) assert.ok(workshop.includes(`id="${href.slice(1)}"`), `El menú lleva a ${href}`);
// Las advertencias siguen a la vista.
assert.ok(read(`${folder}/where.tsx`).includes("Cobertura sujeta a confirmación"));
assert.ok(read(`${folder}/services.tsx`).includes("no puede garantizarse") && read(`${folder}/services.tsx`).includes("el costo se definen después del diagnóstico"));
assert.ok(read(`${folder}/closing.tsx`).includes("Haz que tu equipo vuelva a estar en órbita."));

// Película "Tu PC, pieza por pieza": cada pieza llega por fuera, entra por el costado abierto y no atraviesa nada.
const pc = loadTypeScript("components/support/workshop/pc-choreography.ts");
const { homes } = loadTypeScript("components/support/workshop/tower-homes.ts");
const { pcParts, pcHighlights } = loadTypeScript("components/support/workshop/pc-parts.ts");
assert.deepEqual(pcParts.slice(1).map(part => part.id), pc.looseParts, "Las piezas entran en el orden de la lista");
assert.ok(data.pcPurposes.every(({ id }) => pcHighlights[id]?.length > 0), "Cada uso destaca sus piezas");
assert.ok(pcParts.every(({ name, text }) => name && text.endsWith(".") && text.length < 50));

/** Caja que ocupa una pieza, aunque venga girada. */
const boxOf = (part, { at, turn }) => {
  const [low, high] = pc.bounds[part], [a, b, c] = turn.map(value => value * Math.PI / 180);
  const points = [0, 1, 2, 3, 4, 5, 6, 7].map(bits => {
    let [x, y, z] = [0, 1, 2].map(axis => (bits >> axis & 1 ? high : low)[axis]);
    [x, y] = [x * Math.cos(c) - y * Math.sin(c), x * Math.sin(c) + y * Math.cos(c)];
    [x, z] = [x * Math.cos(b) + z * Math.sin(b), -x * Math.sin(b) + z * Math.cos(b)];
    [y, z] = [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
    return [x + at[0], y + at[1], z + at[2]];
  });
  return [0, 1, 2].map(axis => [Math.min(...points.map(point => point[axis])), Math.max(...points.map(point => point[axis]))]);
};
const SLACK = 0.12;
const touches = (one, two) => one.every(([low, high], axis) => low < two[axis][1] - SLACK && high > two[axis][0] + SLACK);
const BUILD_FRAMES = 6000;
for (const wide of [true, false]) {
  let before = null;
  for (let step = 0; step <= BUILD_FRAMES; step++) {
    const p = step / BUILD_FRAMES, now = pc.sampleBuild(p, wide);
    const shown = pc.looseParts.filter(part => now.parts[part].show).map(part => [part, boxOf(part, now.parts[part])]);
    shown.forEach(([part, box], index) => {
      shown.slice(index + 1).forEach(([other, second]) => assert.ok(!touches(box, second), `${part} atraviesa ${other} en ${p} (${wide})`));
      if (part === "glass") return assert.ok(box[2][0] >= pc.OPENING - SLACK, "El cristal cierra por fuera");
      // Al cruzar el marco cabe en el hueco, y adentro no toca paredes ni piso.
      if (box[2][0] < pc.OPENING) assert.ok(box[0][0] > -21.8 && box[0][1] < 21.8 && box[1][0] > -48.8 && box[1][1] < (box[2][1] > 10.6 ? -1.7 : -0.9), `${part} roza el gabinete en ${p} (${wide})`);
      assert.ok(box[2][0] > -10.6, `${part} atraviesa el fondo en ${p}`);
    });
    const flat = [...Object.values(now.camera), ...pc.looseParts.flatMap(part => [...now.parts[part].at])];
    assert.ok(flat.every(Number.isFinite));
    if (before) flat.forEach((value, index) => assert.ok(Math.abs(value - before[index]) < 1.6, `Salto en el armado: ${p} (${index})`));
    before = flat;
  }
  assert.deepEqual(pc.sampleBuild(0.5, wide), pc.sampleBuild(0.5, wide), "Se arma y se desarma igual");
  const done = pc.sampleBuild(1, wide);
  for (const part of pc.looseParts) assert.deepEqual([...done.parts[part].at].map(value => +value.toFixed(6)), [...homes[part]], `${part} termina en su lugar`);
  assert.ok(done.fans && done.lights && !done.flash);
  // En computadora, a la altura del texto, el gabinete nunca llega a él.
  if (wide) for (const hold of pc.holds) for (let y = 0; y >= -50; y -= 2) for (const z of [-11, 11]) {
    const edge = poses.project([-23, y, z], pc.sampleBuild(hold, true).camera);
    if (Math.abs(edge.y) < 16) assert.ok(edge.x > -46, `El gabinete libra el texto en ${hold}: ${edge.x}`);
  }
}
assert.ok(!pc.sampleBuild(pc.FANS_ON - 0.001, true).fans && pc.sampleBuild(pc.FANS_ON, true).fans, "Los ventiladores arrancan al encajar la fuente");
assert.ok(pc.LIGHTS_ON > pc.contactOf(7) && pc.LIGHTS_ON < pc.CHOOSER, "Enciende después de poner el cristal");
assert.deepEqual(pc.holds.map(pc.captionAt), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
assert.equal(pc.captionAt(1), 10);
console.log("Soporte: ocho fallas, cinco servicios, cuatro lugares, dos películas sin saltos ni piezas que se atraviesen, enlaces de WhatsApp, contenido y sitemap correctos.");

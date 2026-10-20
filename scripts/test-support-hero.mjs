import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const file = "components/support/desktop-diagnostic-orbit.ts";
const { outputText } = ts.transpileModule(fs.readFileSync(file, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
});
const loaded = { exports: {} };
vm.runInThisContext(`(function(module,exports){${outputText}\n})`, { filename: file })(loaded, loaded.exports);
const { diagnosticOrbitLegs, diagnosticOrbitZones, sampleDiagnosticOrbit: sample, advanceDiagnosticOrbit: advance } = loaded.exports;

assert.equal(diagnosticOrbitLegs.length, 6);
assert.deepEqual(diagnosticOrbitZones.map(zone => zone.id), ["ram", "ssd", "system", "hardware", "cooling"]);
assert.equal(sample(0).phase, "pending");
assert.equal(sample(1).phase, "stable");
assert.equal(sample(1).stability, 1);
assert.ok(sample(1).zones.every(zone => zone.status === "stable" && zone.complete === 1));
assert.equal(sample(.12).front, 0);
assert.equal(sample(.25).front, 1);
assert.equal(sample(.44).front, 0);
assert.equal(sample(.52).front, 1);

let previous = sample(0);
for (let index = 0; index <= 10000; index++) {
  const pose = sample(index / 10000);
  for (const key of ["travel", "stability", "front", "dock", "orbOpacity"]) {
    assert.ok(Number.isFinite(pose[key]) && pose[key] >= 0 && pose[key] <= 1, `${key} must be bounded`);
  }
  assert.ok(pose.stability >= previous.stability);
  pose.zones.forEach((zone, zoneIndex) => {
    assert.ok(zone.complete >= previous.zones[zoneIndex].complete);
    assert.ok(zone.active >= 0 && zone.active <= 1);
    if (zone.complete > 0 && zoneIndex > 0) assert.equal(pose.zones[zoneIndex - 1].complete, 1);
  });
  previous = pose;
}

diagnosticOrbitZones.forEach((zone, index) => {
  const dwell = sample((zone.arrival + zone.settled) / 2);
  assert.equal(dwell.leg, index);
  assert.equal(dwell.travel, 1, "The nucleus pauses at each diagnostic marker");
  assert.equal(dwell.zones[index].active, 1);
});
assert.ok(advance(.1, 16, .7, 14000) > advance(.1, 16, 0, 14000));
assert.ok(advance(.5, 16, 0, 14000) >= .5, "Scrolling back never restores the problem state");
assert.ok(advance(0, 10000, 1, 14000) < .03, "A delayed frame or fast scroll cannot skip the story");
let progress = 0;
for (let frame = 0; frame < 1000; frame++) progress = advance(progress, 16, 0, 14000);
assert.equal(progress, 1, "The narrative completes without scrolling");
assert.equal(advance(1, 16, 0, 14000), 1);
console.log("Support hero: ordered diagnostic zones, orbital dwell, depth, monotonic scroll and final stability passed.");

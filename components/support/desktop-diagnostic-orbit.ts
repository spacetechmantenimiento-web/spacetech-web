export const diagnosticOrbitLegs = [
  { start: .08, end: .24, path: "M690 300C718 118 394 40 186 153C97 201 82 312 164 347" },
  { start: .28, end: .33, path: "M164 347C113 344 112 413 164 398" },
  { start: .37, end: .51, path: "M164 398C353 528 749 333 615 181" },
  { start: .55, end: .64, path: "M615 181C533 117 427 180 382 282" },
  { start: .68, end: .78, path: "M382 282C467 274 540 360 568 468" },
  { start: .82, end: .94, path: "M568 468C665 560 278 565 382 282" }
] as const;

export const diagnosticOrbitRoute = diagnosticOrbitLegs.map(leg => leg.path).join(" ");

export const diagnosticOrbitZones = [
  { id: "ram", arrival: .24, settled: .28, link: "M164 347C253 355 266 282 382 282" },
  { id: "ssd", arrival: .33, settled: .37, link: "M164 398C253 410 296 330 382 282" },
  { id: "system", arrival: .51, settled: .55, link: "M615 181C531 175 454 228 382 282" },
  { id: "hardware", arrival: .64, settled: .68, link: "M382 282L342 266L302 282" },
  { id: "cooling", arrival: .78, settled: .82, link: "M568 468C547 387 455 337 382 282" }
] as const;

const unit = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => { const t = unit(value); return t * t * (3 - 2 * t); };

export function sampleDiagnosticOrbit(value: number) {
  const progress = unit(value);
  let leg = diagnosticOrbitLegs.length - 1;
  let travel = 1;
  for (let index = 0; index < diagnosticOrbitLegs.length; index++) {
    const segment = diagnosticOrbitLegs[index];
    if (progress <= segment.end) {
      if (progress < segment.start && index > 0) { leg = index - 1; travel = 1; }
      else { leg = index; travel = smooth((progress - segment.start) / (segment.end - segment.start)); }
      break;
    }
  }
  const zones = diagnosticOrbitZones.map(zone => {
    const complete = smooth((progress - zone.arrival) / (zone.settled - zone.arrival));
    const active = smooth((progress - zone.arrival + .035) / .035) * (1 - smooth((progress - zone.settled) / .025));
    return { id: zone.id, complete, active, scan: unit((progress - zone.arrival) / (zone.settled - zone.arrival)), status: complete === 1 ? "stable" : active > .01 ? "scanning" : "pending" };
  });
  let front = smooth((progress - .14) / .06);
  if (progress >= .4 && progress < .44) front = 1 - smooth((progress - .4) / .04);
  else if (progress >= .44 && progress < .49) front = smooth((progress - .44) / .05);
  else if (progress >= .49) front = 1;
  const stability = zones.reduce((total, zone) => total + zone.complete, 0) / zones.length;
  const dock = smooth((progress - .94) / .06);
  const phase = progress < .08 ? "pending" : progress < .2 ? "entering" : progress < .82 ? "diagnosing" : progress < 1 ? "stabilizing" : "stable";
  return { progress, leg, travel, zones, stability, front, dock, phase, orbOpacity: smooth((progress - .055) / .035) * (1 - dock * .6) };
}

export function advanceDiagnosticOrbit(current: number, elapsed: number, scroll: number, duration: number) {
  const delta = Math.max(0, Math.min(64, elapsed));
  const automatic = current + delta / duration;
  const target = unit(scroll / .85);
  // Scrub forward without undoing resolved zones or skipping the route on a fast scroll.
  const scrub = current + Math.min(Math.max(0, target - current) * (1 - Math.exp(-delta / 350)), delta / 2400);
  return unit(Math.max(current, automatic, scrub));
}

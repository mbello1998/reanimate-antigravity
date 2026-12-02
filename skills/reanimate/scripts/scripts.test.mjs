import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, parseTime, parseSize, parseRect, pad, num } from "./lib.ts";

const HERE = dirname(fileURLToPath(import.meta.url));

test("lib: parseArgs handles flags, key=value, and positionals", () => {
  const out = parseArgs(["filmstrip", "--fps", "30", "--every=2", "--flag"]);
  assert.deepEqual(out._, ["filmstrip"]);
  assert.equal(out.fps, "30");
  assert.equal(out.every, "2");
  assert.equal(out.flag, true);
});

test("lib: parseTime parses ms, mm:ss, and seconds", () => {
  assert.equal(parseTime("1500ms"), 1.5);
  assert.equal(parseTime("1:23.5"), 83.5);
  assert.equal(parseTime("12.5s"), 12.5);
  assert.equal(parseTime("5"), 5);
  assert.equal(parseTime(undefined), undefined);
});

test("lib: parseSize and parseRect parse valid geometry and reject invalid input", () => {
  assert.deepEqual(parseSize("1440x900", { width: 800, height: 600 }), { width: 1440, height: 900 });
  assert.throws(() => parseSize("bad", { width: 800, height: 600 }), /bad size/);
  assert.deepEqual(parseRect("10,20,300,400"), { x: 10, y: 20, width: 300, height: 400 });
  assert.throws(() => parseRect("10,20,300"), /bad rect/);
});

test("lib: pad and num helpers", () => {
  assert.equal(pad(7), "0007");
  assert.equal(pad(42, 3), "042");
  assert.equal(num("15", 10), 15);
  assert.equal(num(undefined, 10), 10);
  assert.equal(num("nope", 10), 10);
});

test("easing.ts: fits a linear series cleanly", () => {
  const series = JSON.stringify([
    [0, 0],
    [100, 10],
    [200, 20],
    [300, 30],
    [400, 40],
  ]);
  const r = spawnSync(process.execPath, [join(HERE, "easing.ts"), "--series", series], {
    encoding: "utf8",
    timeout: 15_000,
  });
  assert.equal(r.status, 0, r.stderr);
  const parsed = JSON.parse(r.stdout);
  assert.equal(parsed.visibleDurationMs, 400);
  assert.equal(parsed.bestFits[0].name, "linear");
});

for (const script of ["capture.ts", "compare.ts", "easing.ts", "frames.ts", "gl.ts", "sheet.ts"]) {
  test(`CLI --help exits 0 for ${script}`, () => {
    const r = spawnSync(process.execPath, [join(HERE, script), "--help"], {
      encoding: "utf8",
      timeout: 15_000,
    });
    assert.equal(r.status, 0, `${script} failed: ${r.stderr}`);
    assert.ok(r.stdout.trim().length > 0, `${script} printed empty help`);
  });
}

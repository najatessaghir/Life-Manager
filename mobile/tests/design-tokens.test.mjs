import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/constants/design-tokens.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 } });
const { palette, pageAccents, clampProgress, pageFromPath } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);

function luminance(hex) {
  const rgb = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255)
    .map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
}
function contrast(a, b) {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test('body and secondary copy maintain AA contrast on base surfaces', () => {
  for (const ink of [palette.ink, palette.muted]) {
    for (const surface of [palette.canvas, palette.surface]) assert.ok(contrast(ink, surface) >= 4.5);
  }
});

test('all page accent labels pass AA on pastel controls and gradient stops', () => {
  for (const [page, accent] of Object.entries(pageAccents)) {
    for (const surface of [accent.soft, accent.pastel, ...accent.action, ...accent.gradient]) {
      assert.ok(contrast(accent.strong, surface) >= 4.5, `${page}: ${contrast(accent.strong, surface).toFixed(2)}`);
    }
    for (const surface of accent.gradient) assert.ok(contrast(palette.muted, surface) >= 4.5, `${page} secondary text`);
  }
});

test('progress rendering handles empty, full, invalid, and out-of-range values', () => {
  assert.deepEqual([0, 100, -10, 120, NaN, Infinity, 42.5].map(clampProgress), [0, 100, 0, 100, 0, 0, 42.5]);
});

test('navigation selects the page identity with a safe fallback', () => {
  for (const page of Object.keys(pageAccents)) assert.equal(pageFromPath(`/${page}`), page);
  assert.equal(pageFromPath('/planner/task'), 'planner');
  assert.equal(pageFromPath('/'), 'today');
  assert.equal(pageFromPath('/unknown'), 'today');
  assert.equal(pageFromPath('/constructor'), 'today');
});

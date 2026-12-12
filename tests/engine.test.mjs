import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const htmlPath = path.resolve(__dirname, '..', 'Uncertainty_Calc.html');
const html = fs.readFileSync(htmlPath, 'utf8');

const match = html.match(/<script id="uncertainty-engine">([\s\S]*?)<\/script>/);
assert.ok(match, 'Could not find <script id="uncertainty-engine"> in Uncertainty_Calc.html');

const sandbox = { module: { exports: {} }, Math, Number, Array, Object, String, Error, RegExp };
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.runInNewContext(match[1], sandbox);
const E = sandbox.module.exports;

test('parseStrictInt rejects floats and trailing chars', () => {
  assert.equal(E.parseStrictInt('5'), 5);
  assert.equal(E.parseStrictInt(' 12 '), 12);
  assert.ok(Number.isNaN(E.parseStrictInt('5.5')));
  assert.ok(Number.isNaN(E.parseStrictInt('5abc')));
  assert.ok(Number.isNaN(E.parseStrictInt('')));
});

test('computeAType rejects fewer than 2 values and computes exact Bessel uA', () => {
  assert.throws(() => E.computeAType([1.23]), /至少需要 2 个/);
  const res = E.computeAType([10, 12, 14, 16]);
  assert.equal(res.n, 4);
  assert.equal(res.mean, 13);
  assert.ok(Math.abs(res.s - Math.sqrt(20 / 3)) < 1e-12);
  assert.ok(Math.abs(res.uA - res.s / 2) < 1e-12);
});

test('computeAType Grubbs and 3sigma outlier detection + t-factor', () => {
  const resG = E.computeAType([1.00, 1.01, 0.99, 1.00, 1.01, 2.50], { outlierMode: 'grubbs', tMode: '0.95' });
  assert.deepEqual(Array.from(resG.outlierIndices), [5]);
  assert.equal(resG.tFactor, 2.57); // df = 5, p = 0.95
  assert.ok(Math.abs(resG.uA - 2.57 * resG.uA_raw) < 1e-12);
});

test('computeBType supports distributions and rejects negative delta', () => {
  assert.throws(() => E.computeBType(-0.1, 'rect'), /非负数/);
  assert.ok(Math.abs(E.computeBType(0.3, 'rect').uB - 0.3 / Math.sqrt(3)) < 1e-12);
  assert.ok(Math.abs(E.computeBType(0.3, 'tri').uB - 0.3 / Math.sqrt(6)) < 1e-12);
  assert.ok(Math.abs(E.computeBType(0.3, 'norm3').uB - 0.1) < 1e-12);
  assert.ok(Math.abs(E.computeBType(0.4, 'custom', 2).uB - 0.2) < 1e-12);
});

test('formatAlignedResult rounds uncertainty and aligns measurement digits', () => {
  const r1 = E.formatAlignedResult(1.23456, 0.0142, { sigFigs: 'auto', roundRule: 'ceil' });
  assert.equal(r1.text, '1.235 ± 0.015'); // leading digit 1 -> 2 sig figs, ceil -> 0.015

  const r2 = E.formatAlignedResult(9.8123, 0.042, { sigFigs: 'auto', roundRule: 'ceil' });
  assert.equal(r2.text, '9.81 ± 0.05'); // leading digit 4 -> 1 sig fig, ceil -> 0.05

  const r3 = E.formatAlignedResult(9.8123, 0.042, { sigFigs: 'auto', roundRule: 'even' });
  assert.equal(r3.text, '9.81 ± 0.04');
});

test('computePowerSynthesis handles negative coeff without negative u_i or u_i/|x_i|', () => {
  const res = E.computePowerSynthesis([
    { name: 'm', x: 10, uA: 0.3, uB: 0.4, coeff: 1 },
    { name: 'V', x: 2, uA: 0.1, uB: 0, coeff: -2 }
  ], 5, 2);
  assert.ok(Math.abs(res.rows[0].ui - 0.5) < 1e-12);
  assert.ok(res.rows[1].ui > 0);
  assert.ok(res.rows[1].rawRel > 0);
  assert.ok(res.rows[1].weightedRel > 0);
  const expectedRel = Math.sqrt((0.5 / 10) ** 2 + (2 * 0.1 / 2) ** 2);
  assert.ok(Math.abs(res.uc - 5 * expectedRel) < 1e-12);
  assert.ok(Math.abs(res.U - 2 * res.uc) < 1e-12);
  const sumPct = res.rows[0].contribPct + res.rows[1].contribPct;
  assert.ok(Math.abs(sumPct - 100) < 1e-9);
});

test('parseFormula & computeFormulaSynthesis match analytical derivatives', () => {
  // 透镜公式 f = 1 / (1/u + 1/v) = uv/(u+v), ∂f/∂u = (v/(u+v))^2, ∂f/∂v = (u/(u+v))^2
  const u = 0.25, v = 0.375;
  const res = E.computeFormulaSynthesis('1 / (1/u + 1/v)', [
    { name: 'u', x: u, uA: 0.001, uB: 0, coeff: 1 },
    { name: 'v', x: v, uA: 0.002, uB: 0, coeff: 1 }
  ], 1);
  const fExpected = 1 / (1 / u + 1 / v);
  const dfdu = (v / (u + v)) ** 2;
  const dfdv = (u / (u + v)) ** 2;
  assert.ok(Math.abs(res.fVal - fExpected) < 1e-12);
  assert.ok(Math.abs(res.rows[0].partial - dfdu) < 1e-8);
  assert.ok(Math.abs(res.rows[1].partial - dfdv) < 1e-8);
  const ucExpected = Math.sqrt((dfdu * 0.001) ** 2 + (dfdv * 0.002) ** 2);
  assert.ok(Math.abs(res.uc - ucExpected) < 1e-10);

  // 三棱镜折射率 n = sin((A + dm)/2) / sin(A/2)
  const A = Math.PI / 3, dm = 0.892;
  const resPrism = E.computeFormulaSynthesis('sin((A + dm)/2) / sin(A/2)', [
    { name: 'A', x: A, uA: 0.0002, uB: 0, coeff: 1 },
    { name: 'dm', x: dm, uA: 0.0003, uB: 0, coeff: 1 }
  ], 1);
  assert.ok(Math.abs(resPrism.fVal - Math.sin((A + dm) / 2) / Math.sin(A / 2)) < 1e-12);
  const dndm = 0.5 * Math.cos((A + dm) / 2) / Math.sin(A / 2);
  assert.ok(Math.abs(resPrism.rows[1].partial - dndm) < 1e-8);
});

test('computeSuccessiveDiff calculates exact paired differences', () => {
  const res = E.computeSuccessiveDiff([1, 2, 3, 4, 5, 6], 0);
  assert.equal(res.m, 3);
  assert.equal(res.meanDiff, 3);
  assert.equal(res.stepMean, 1);
  assert.equal(res.uADiff, 0);
  assert.throws(() => E.computeSuccessiveDiff([1, 2, 3], 0), /偶数/);
});

test('computeLinearRegression matches exact slope, intercept, r, uk, ub', () => {
  const res = E.computeLinearRegression([
    { x: 1, y: 3 },
    { x: 2, y: 5 },
    { x: 3, y: 7 },
    { x: 4, y: 9 }
  ]);
  assert.ok(Math.abs(res.k - 2) < 1e-12);
  assert.ok(Math.abs(res.b - 1) < 1e-12);
  assert.ok(Math.abs(res.r - 1) < 1e-12);
  assert.ok(Math.abs(res.uk) < 1e-12);
  assert.ok(Math.abs(res.ub) < 1e-12);
});

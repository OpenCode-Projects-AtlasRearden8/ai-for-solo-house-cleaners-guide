import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const CleanQuote = require("../site/assets/quote.js");

describe("Quote calculator", () => {
  test("calculates basic quote correctly", () => {
    const result = CleanQuote.calculateQuote({
      baseHours: 5.5,
      extraHours: 1.0,
      hourlyRate: 50,
      supplies: 15,
      travel: 10,
      other: 0,
      addOns: 0,
      contingencyPct: 10,
      roundTo: 5,
    });
    assert.equal(result.hours, 6.5);
    assert.equal(result.labor, 325);
    assert.equal(result.directCosts, 25);
    assert.equal(result.subtotal, 350);
    assert.equal(result.buffer, 35);
    assert.equal(result.rawQuote, 385);
    assert.equal(result.quote, 385); // 385 rounds to 385 (already multiple of 5)
    assert.equal(result.effectiveHourly, 59.23);
  });

  test("rounds quote up to nearest step", () => {
    // 383 with roundTo=5 -> 385
    let result = CleanQuote.calculateQuote({
      baseHours: 5.5,
      extraHours: 1.0,
      hourlyRate: 50,
      supplies: 15,
      travel: 8,
      other: 0,
      addOns: 0,
      contingencyPct: 10,
      roundTo: 5,
    });
    // labor=325, direct=23, subtotal=348, buffer=34.8->34.8, raw=382.8->382.8, round to 5 = 385
    assert.equal(result.quote, 385);
  });

  test("rounds quote up to $10 step", () => {
    const result = CleanQuote.calculateQuote({
      baseHours: 5.5,
      extraHours: 1.0,
      hourlyRate: 50,
      supplies: 15,
      travel: 10,
      other: 0,
      addOns: 0,
      contingencyPct: 10,
      roundTo: 10,
    });
    // 385 rounds up to 390
    assert.equal(result.quote, 390);
  });

  test("roundTo=0 gives exact cents", () => {
    const result = CleanQuote.calculateQuote({
      baseHours: 1,
      extraHours: 0,
      hourlyRate: 50,
      supplies: 0,
      travel: 0,
      other: 0,
      addOns: 0,
      contingencyPct: 0,
      roundTo: 0,
    });
    assert.equal(result.quote, 50);
  });

  test("handles zero hours gracefully", () => {
    const result = CleanQuote.calculateQuote({
      baseHours: 0,
      extraHours: 0,
      hourlyRate: 50,
      supplies: 25,
      travel: 10,
      other: 0,
      addOns: 0,
      contingencyPct: 10,
      roundTo: 5,
    });
    assert.equal(result.hours, 0);
    assert.equal(result.labor, 0);
    assert.equal(result.directCosts, 35);
    assert.equal(result.subtotal, 35);
    assert.equal(result.buffer, 3.5); // (0+35)*0.1
    assert.equal(result.rawQuote, 38.5);
    assert.equal(result.quote, 40);
    assert.equal(result.effectiveHourly, 0);
  });

  test("handles negative/negative-like inputs as zero", () => {
    const result = CleanQuote.calculateQuote({
      baseHours: -1,
      extraHours: "abc",
      hourlyRate: null,
      supplies: undefined,
      travel: NaN,
      other: -5,
      addOns: 0,
      contingencyPct: 10,
      roundTo: 5,
    });
    assert.equal(result.hours, 0);
    assert.equal(result.labor, 0);
    assert.equal(result.directCosts, 0);
    assert.equal(result.subtotal, 0);
    assert.equal(result.buffer, 0);
    assert.equal(result.rawQuote, 0);
    assert.equal(result.quote, 0);
    assert.equal(result.effectiveHourly, 0);
  });

  test("addOns are included in subtotal but not in cushion calculation", () => {
    const result = CleanQuote.calculateQuote({
      baseHours: 4,
      extraHours: 0,
      hourlyRate: 50,
      supplies: 10,
      travel: 5,
      other: 0,
      addOns: 100,
      contingencyPct: 10,
      roundTo: 1,
    });
    // labor=200, direct=15, subtotal=200+15+100=315
    // cushion = (200+15)*0.1 = 21.5
    // raw = 315+21.5 = 336.5
    assert.equal(result.labor, 200);
    assert.equal(result.directCosts, 15);
    assert.equal(result.subtotal, 315);
    assert.equal(result.buffer, 21.5);
    assert.equal(result.rawQuote, 336.5);
  });

  test("formats money correctly", () => {
    assert.equal(CleanQuote.formatMoney(0), "$0.00");
    assert.equal(CleanQuote.formatMoney(416), "$416.00");
    assert.equal(CleanQuote.formatMoney(416.5), "$416.50");
    assert.equal(CleanQuote.formatMoney(12345.67), "$12,345.67");
    assert.equal(CleanQuote.formatMoney(-50), "-$50.00");
  });

  test("formats hours correctly", () => {
    assert.equal(CleanQuote.formatHours(0), "0 hr");
    assert.equal(CleanQuote.formatHours(1), "1 hr");
    assert.equal(CleanQuote.formatHours(1.5), "1.5 hr");
    assert.equal(CleanQuote.formatHours(2.0), "2 hr");
    assert.equal(CleanQuote.formatHours(3.25), "3.25 hr");
  });

  test("roundUpTo utility works", () => {
    assert.equal(CleanQuote.roundUpTo(0, 5), 0);
    assert.equal(CleanQuote.roundUpTo(1, 5), 5);
    assert.equal(CleanQuote.roundUpTo(5, 5), 5);
    assert.equal(CleanQuote.roundUpTo(6, 5), 10);
    assert.equal(CleanQuote.roundUpTo(10.01, 1), 11);
    assert.equal(CleanQuote.roundUpTo(10, 0), 10); // step 0 returns exact
    assert.equal(CleanQuote.roundUpTo(-1, 5), 0); // negative step treated as 0
  });
});
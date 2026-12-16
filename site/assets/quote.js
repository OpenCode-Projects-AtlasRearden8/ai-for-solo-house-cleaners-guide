(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CleanQuote = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function toAmount(value) {
    var number = Number(value);
    if (!Number.isFinite(number) || number < 0) return 0;
    return number;
  }

  function roundCents(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  function roundUpTo(value, step) {
    if (!(step > 0)) return roundCents(value);
    var rounded = Math.ceil((value - 1e-9) / step) * step;
    return roundCents(rounded === 0 ? 0 : rounded);
  }

  function calculateQuote(input) {
    var values = input || {};
    var baseHours = toAmount(values.baseHours);
    var extraHours = toAmount(values.extraHours);
    var hourlyRate = toAmount(values.hourlyRate);
    var supplies = toAmount(values.supplies);
    var travel = toAmount(values.travel);
    var other = toAmount(values.other);
    var addOns = toAmount(values.addOns);
    var contingencyPct = toAmount(values.contingencyPct);
    var roundTo = toAmount(values.roundTo);

    var hours = roundCents(baseHours + extraHours);
    var labor = roundCents(hours * hourlyRate);
    var directCosts = roundCents(supplies + travel + other);
    var subtotal = roundCents(labor + directCosts + addOns);
    var buffer = roundCents((labor + directCosts) * (contingencyPct / 100));
    var rawQuote = roundCents(subtotal + buffer);
    var quote = roundUpTo(rawQuote, roundTo);
    var effectiveHourly = hours > 0 ? roundCents(quote / hours) : 0;

    return {
      hours: hours,
      labor: labor,
      directCosts: directCosts,
      subtotal: subtotal,
      buffer: buffer,
      rawQuote: rawQuote,
      quote: quote,
      effectiveHourly: effectiveHourly
    };
  }

  function formatMoney(value) {
    var amount = Number(value);
    if (!Number.isFinite(amount)) amount = 0;
    var negative = amount < 0;
    var fixed = Math.abs(amount).toFixed(2);
    var parts = fixed.split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (negative ? "-$" : "$") + parts[0] + "." + parts[1];
  }

  function formatHours(value) {
    var hours = Number(value);
    if (!Number.isFinite(hours)) hours = 0;
    var text = hours.toFixed(2);
    if (text.indexOf(".") !== -1) text = text.replace(/\.?0+$/, "");
    return (text === "" ? "0" : text) + " hr";
  }

  return {
    calculateQuote: calculateQuote,
    formatHours: formatHours,
    formatMoney: formatMoney,
    roundUpTo: roundUpTo
  };
});

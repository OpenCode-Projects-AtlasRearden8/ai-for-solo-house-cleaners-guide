(function () {
  "use strict";

  function copyWithFallback(text) {
    var field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.top = "-1000px";
    field.style.left = "-1000px";
    document.body.appendChild(field);
    field.select();
    var copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }
    document.body.removeChild(field);
    return copied;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () {
          return true;
        },
        function () {
          return copyWithFallback(text);
        }
      );
    }
    return Promise.resolve(copyWithFallback(text));
  }

  function addCopyButtons() {
    var blocks = document.querySelectorAll(".prose pre");
    Array.prototype.forEach.call(blocks, function (block) {
      if (block.querySelector(".copy-button")) return;
      var code = block.querySelector("code");
      if (!code) return;

      var button = document.createElement("button");
      button.type = "button";
      button.className = "copy-button";
      button.textContent = "Copy";
      button.setAttribute("aria-label", "Copy this prompt or example");

      button.addEventListener("click", function () {
        copyText(code.textContent).then(function (copied) {
          button.textContent = copied ? "Copied" : "Select and copy";
          button.classList.toggle("is-copied", copied);
          window.setTimeout(function () {
            button.textContent = "Copy";
            button.classList.remove("is-copied");
          }, 1800);
        });
      });

      block.appendChild(button);
    });
  }

  function addPrintButtons() {
    var buttons = document.querySelectorAll("[data-print]");
    Array.prototype.forEach.call(buttons, function (button) {
      button.addEventListener("click", function () {
        window.print();
      });
    });
  }

  function addChecklistResets() {
    var buttons = document.querySelectorAll("[data-clear-checks]");
    Array.prototype.forEach.call(buttons, function (button) {
      button.addEventListener("click", function () {
        var selector = button.getAttribute("data-clear-checks");
        var scope = selector ? document.querySelector(selector) : document;
        if (!scope) return;
        var boxes = scope.querySelectorAll('input[type="checkbox"]');
        Array.prototype.forEach.call(boxes, function (box) {
          box.checked = false;
        });
        button.textContent = "Ticks cleared";
        window.setTimeout(function () {
          button.textContent = "Clear all ticks";
        }, 1600);
      });
    });
  }

  function valueOf(form, name) {
    var field = form.elements.namedItem(name);
    return field ? field.value : "";
  }

  function setText(id, text) {
    var element = document.getElementById(id);
    if (element) element.textContent = text;
  }

  function setupQuoteCalculator() {
    var form = document.querySelector("[data-quote-form]");
    if (!form || !window.CleanQuote) return;

    var calculator = window.CleanQuote;

    function update() {
      var result = calculator.calculateQuote({
        baseHours: valueOf(form, "baseHours"),
        extraHours: valueOf(form, "extraHours"),
        hourlyRate: valueOf(form, "hourlyRate"),
        supplies: valueOf(form, "supplies"),
        travel: valueOf(form, "travel"),
        other: valueOf(form, "other"),
        addOns: valueOf(form, "addOns"),
        contingencyPct: valueOf(form, "contingencyPct"),
        roundTo: valueOf(form, "roundTo")
      });

      var rate = Number(valueOf(form, "hourlyRate"));
      rate = Number.isFinite(rate) && rate > 0 ? rate : 0;

      setText("resultHours", calculator.formatHours(result.hours));
      setText("resultLabor", calculator.formatMoney(result.labor));
      setText("resultDirect", calculator.formatMoney(result.directCosts));
      setText("resultSubtotal", calculator.formatMoney(result.subtotal));
      setText("resultBuffer", calculator.formatMoney(result.buffer));
      setText("resultQuote", calculator.formatMoney(result.quote));
      setText("resultEffective", calculator.formatMoney(result.effectiveHourly));

      var note = document.getElementById("rateNote");
      if (!note) return;

      note.classList.remove("is-good");

      if (result.rawQuote <= 0) {
        note.textContent =
          "Add your hours, rate, and costs to see a suggested quote. You can also print the sheet blank and show the arithmetic by hand on page 2.";
      } else if (result.hours <= 0) {
        note.textContent =
          "Add labor hours to check the effective hourly rate. The suggested quote currently includes only your entered charges.";
      } else if (rate <= 0) {
        note.textContent =
          "Add a target hourly rate to compare it with the effective hourly rate.";
      } else {
        note.classList.add("is-good");
        note.textContent =
          "This quote works out to " +
          calculator.formatMoney(result.effectiveHourly) +
          " per hour, including costs and cushion. That is at or above your " +
          calculator.formatMoney(rate) +
          " target.";
      }
    }

    form.addEventListener("input", update);
    form.addEventListener("change", update);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      update();
    });
    update();
  }

  addCopyButtons();
  addPrintButtons();
  addChecklistResets();
  setupQuoteCalculator();
})();

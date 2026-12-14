/* AI automation savings calculator. Runs fully in the browser; nothing is sent anywhere. */
(function () {
  "use strict";
  var form = document.getElementById("calc-form");
  if (!form) return;

  var DEFAULT_COST = { INR: 30000, USD: 4000 };
  var LOCALE = { INR: "en-IN", USD: "en-US" };
  var HOURS_PER_DAY = 8;

  function $(id) { return document.getElementById(id); }
  var el = {
    people: $("calc-people"), hours: $("calc-hours"), days: $("calc-days"), cost: $("calc-cost"),
    share: $("calc-share"), shareValue: $("calc-share-value"), build: $("calc-build"), running: $("calc-running"),
    costSymbol: $("calc-cost-symbol"), note: $("calc-note"), cta: $("calc-cta"),
    hoursOut: $("out-hours"), hoursSub: $("out-hours-sub"), costMonth: $("out-cost-month"), costYear: $("out-cost-year"),
    saveMonth: $("out-save-month"), saveYear: $("out-save-year"), fte: $("out-fte"), fteSub: $("out-fte-sub"),
    payback: $("out-payback"), paybackSub: $("out-payback-sub"), netYear: $("out-net-year"), netYearSub: $("out-net-year-sub")
  };

  // Empty, non-numeric or negative input counts as 0; optional fields return null when empty.
  function num(input, max) {
    var v = parseFloat(input.value);
    if (!isFinite(v) || v < 0) v = 0;
    if (max !== undefined && v > max) v = max;
    return v;
  }
  function optional(input) {
    if (input.value.trim() === "") return null;
    var v = parseFloat(input.value);
    return isFinite(v) && v > 0 ? v : null;
  }
  function currency() {
    var c = form.querySelector('input[name="currency"]:checked');
    return c && c.value === "USD" ? "USD" : "INR";
  }

  function calculate(inp) {
    var taskHours = inp.people * inp.hours * inp.days;
    var hoursFreed = taskHours * inp.share;
    var dayShare = inp.hours / HOURS_PER_DAY;
    var costMonth = inp.people * inp.cost * dayShare;
    var grossSaving = costMonth * inp.share;
    var running = inp.running || 0;
    var saveMonth = grossSaving - running;
    var fullTimeHours = HOURS_PER_DAY * inp.days;
    var r = {
      taskHours: taskHours, hoursFreed: hoursFreed, costMonth: costMonth, costYear: costMonth * 12,
      saveMonth: saveMonth, saveYear: saveMonth * 12,
      fte: fullTimeHours > 0 ? hoursFreed / fullTimeHours : 0,
      payback: null, netYear: null
    };
    if (inp.build !== null && saveMonth > 0) r.payback = inp.build / saveMonth;
    if (inp.build !== null || inp.running !== null) r.netYear = saveMonth * 12 - (inp.build || 0);
    return r;
  }

  function update() {
    var cur = currency();
    var locale = LOCALE[cur];
    var money = new Intl.NumberFormat(locale, { style: "currency", currency: cur, maximumFractionDigits: 0 });
    var dec1 = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
    var dec2 = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });

    var inp = {
      people: num(el.people), hours: num(el.hours, HOURS_PER_DAY), days: num(el.days, 31), cost: num(el.cost),
      share: num(el.share, 90) / 100, build: optional(el.build), running: optional(el.running)
    };
    var r = calculate(inp);

    el.shareValue.textContent = Math.round(inp.share * 100) + "%";
    el.hoursOut.textContent = dec1.format(r.hoursFreed) + " hours";
    el.hoursSub.textContent = "of " + dec1.format(r.taskHours) + " hours spent on the task";
    el.costMonth.textContent = money.format(r.costMonth) + " / month";
    el.costYear.textContent = money.format(r.costYear) + " / year";
    el.saveMonth.textContent = money.format(r.saveMonth) + " / month";
    el.saveYear.textContent = money.format(r.saveYear) + " / year" + (inp.running !== null ? ", after running cost" : "");
    el.fte.textContent = dec2.format(r.fte);
    el.fteSub.textContent = "based on 8 hours × " + dec1.format(inp.days) + " working days";

    if (inp.build === null) {
      el.payback.textContent = "Add a build cost";
      el.paybackSub.textContent = "months for the saving to cover the build";
    } else if (r.payback === null) {
      el.payback.textContent = "No payback";
      el.paybackSub.textContent = "the monthly saving does not cover the running cost";
    } else {
      el.payback.textContent = dec1.format(r.payback) + (r.payback === 1 ? " month" : " months");
      el.paybackSub.textContent = "for the saving to cover the build cost";
    }
    if (r.netYear === null) {
      el.netYear.textContent = "Add build or running cost";
    } else {
      el.netYear.textContent = money.format(r.netYear);
    }
    el.netYearSub.textContent = "yearly saving minus build and running costs";
    el.payback.classList.toggle("is-empty", inp.build === null);
    el.netYear.classList.toggle("is-empty", r.netYear === null);

    var notes = [];
    if (inp.people === 0 || inp.hours === 0 || inp.days === 0) notes.push("Enter people, hours and working days above zero to see a saving.");
    else if (inp.cost === 0) notes.push("Enter a monthly cost per person to see the money saved.");
    if (parseFloat(el.hours.value) > HOURS_PER_DAY) notes.push("Hours per day are capped at 8, a full working day.");
    if (inp.share === 0) notes.push("The automation share is 0%, so there is no saving.");
    el.note.textContent = notes.join(" ");
    Array.prototype.forEach.call(document.querySelectorAll(".calc-tile"), function (t) {
      var v = t.textContent;
      if (t.getAttribute("data-v") !== null && t.getAttribute("data-v") !== v) {
        t.classList.remove("calc-bump"); void t.offsetWidth; t.classList.add("calc-bump");
      }
      t.setAttribute("data-v", v);
    });

    var body = [
      "Hi StaneAI,", "",
      "I used your AI automation savings calculator. My numbers:",
      "People doing the task: " + inp.people,
      "Hours per person per day: " + inp.hours,
      "Working days per month: " + inp.days,
      "Monthly cost per person: " + money.format(inp.cost),
      "Share automation can take over: " + Math.round(inp.share * 100) + "%",
      "Build cost estimate: " + (inp.build !== null ? money.format(inp.build) : "not given"),
      "Monthly running cost: " + (inp.running !== null ? money.format(inp.running) : "not given"), "",
      "Estimated saving: " + money.format(r.saveMonth) + " per month, " + money.format(r.saveYear) + " per year.", "",
      "The task is: "
    ].join("\n");
    el.cta.href = "mailto:contact@staneai.in?subject=" + encodeURIComponent("Automation savings estimate") + "&body=" + encodeURIComponent(body);
  }

  form.addEventListener("submit", function (e) { e.preventDefault(); });
  form.addEventListener("input", update);
  form.addEventListener("change", function (e) {
    if (e.target.name === "currency") {
      var cur = currency();
      var other = cur === "USD" ? "INR" : "USD";
      // Swap the cost default only if the user has not typed their own number.
      if (el.cost.value === "" || parseFloat(el.cost.value) === DEFAULT_COST[other]) el.cost.value = DEFAULT_COST[cur];
      el.costSymbol.textContent = cur === "USD" ? "$" : "₹";
    }
    update();
  });
  update();
})();
